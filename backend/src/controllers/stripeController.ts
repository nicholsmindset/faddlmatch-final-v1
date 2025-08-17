import { Request, Response } from 'express';
import { stripe, SUBSCRIPTION_PLANS, createStripeCustomer, createCheckoutSession, createPortalSession, STRIPE_WEBHOOK_EVENTS } from '../config/stripe';
import { supabase } from '../config/supabase';
import logger from '../config/logger';
import { 
  createValidationError, 
  createNotFoundError,
  createInternalError 
} from '../middleware/errorHandler';

export class StripeController {
  // Create Stripe checkout session for subscription
  async createCheckoutSession(req: Request, res: Response) {
    try {
      const userId = req.user!.id;
      const { planId } = req.body;

      if (!planId || !SUBSCRIPTION_PLANS[planId as keyof typeof SUBSCRIPTION_PLANS]) {
        throw createValidationError('Invalid subscription plan');
      }

      const plan = SUBSCRIPTION_PLANS[planId as keyof typeof SUBSCRIPTION_PLANS];

      if (plan.id === 'niyyah') {
        throw createValidationError('Free plan does not require payment');
      }

      if (!plan.stripePriceId) {
        throw createInternalError('Stripe price ID not configured for this plan');
      }

      // Get or create user
      const { data: user, error: userError } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single();

      if (userError) throw userError;

      // Get or create Stripe customer
      let stripeCustomerId = user.stripe_customer_id;
      
      if (!stripeCustomerId) {
        const customer = await createStripeCustomer({
          id: user.id,
          email: user.email,
          firstName: user.first_name,
          lastName: user.last_name
        });

        stripeCustomerId = customer.id;

        // Update user with Stripe customer ID
        await supabase
          .from('users')
          .update({ stripe_customer_id: stripeCustomerId })
          .eq('id', userId);
      }

      // Create checkout session
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
      const session = await createCheckoutSession({
        customerId: stripeCustomerId,
        priceId: plan.stripePriceId!,
        userId,
        planId: plan.id,
        successUrl: `${frontendUrl}/dashboard?session_id={CHECKOUT_SESSION_ID}&success=true`,
        cancelUrl: `${frontendUrl}/pricing?canceled=true`
      });

      logger.info('Checkout session created', { userId, planId, sessionId: session.id });

      res.json({
        message: 'Checkout session created successfully',
        sessionId: session.id,
        url: session.url,
        islamicMessage: `Barakallahu feek! You are upgrading to ${plan.name} (${plan.arabicName}). May Allah bless this investment in your future.`
      });

    } catch (error) {
      logger.error('Create checkout session error:', error);
      throw error;
    }
  }

  // Create Stripe customer portal session
  async createPortalSession(req: Request, res: Response) {
    try {
      const userId = req.user!.id;

      const { data: user, error: userError } = await supabase
        .from('users')
        .select('stripe_customer_id')
        .eq('id', userId)
        .single();

      if (userError) throw userError;

      if (!user.stripe_customer_id) {
        throw createValidationError('No subscription found');
      }

      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
      const session = await createPortalSession(
        user.stripe_customer_id,
        `${frontendUrl}/dashboard`
      );

      res.json({
        message: 'Portal session created successfully',
        url: session.url
      });

    } catch (error) {
      logger.error('Create portal session error:', error);
      throw error;
    }
  }

  // Get subscription status
  async getSubscriptionStatus(req: Request, res: Response) {
    try {
      const userId = req.user!.id;

      const { data: subscription, error } = await supabase
        .from('user_subscriptions')
        .select('*')
        .eq('user_id', userId)
        .eq('status', 'active')
        .single();

      if (error && error.code !== 'PGRST116') throw error;

      const { data: user } = await supabase
        .from('users')
        .select('subscription_tier')
        .eq('id', userId)
        .single();

      const currentPlan = SUBSCRIPTION_PLANS[user?.subscription_tier as keyof typeof SUBSCRIPTION_PLANS] || SUBSCRIPTION_PLANS.niyyah;

      res.json({
        message: 'Subscription status retrieved successfully',
        subscription: subscription || null,
        currentPlan,
        hasActiveSubscription: !!subscription,
        islamicMessage: `You are currently on the ${currentPlan.name} (${currentPlan.arabicName}) plan. ${currentPlan.islamicMessage}`
      });

    } catch (error) {
      logger.error('Get subscription status error:', error);
      throw error;
    }
  }

  // Handle Stripe webhooks
  async handleWebhook(req: Request, res: Response) {
    const sig = req.headers['stripe-signature'] as string;
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    if (!webhookSecret) {
      logger.error('Stripe webhook secret not configured');
      return res.status(500).send('Webhook secret not configured');
    }

    let event;

    try {
      event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
    } catch (err: any) {
      logger.error('Webhook signature verification failed:', err.message);
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    try {
      switch (event.type) {
        case STRIPE_WEBHOOK_EVENTS.CHECKOUT_COMPLETED:
          await this.handleCheckoutCompleted(event.data.object);
          break;

        case STRIPE_WEBHOOK_EVENTS.SUBSCRIPTION_CREATED:
          await this.handleSubscriptionCreated(event.data.object);
          break;

        case STRIPE_WEBHOOK_EVENTS.SUBSCRIPTION_UPDATED:
          await this.handleSubscriptionUpdated(event.data.object);
          break;

        case STRIPE_WEBHOOK_EVENTS.SUBSCRIPTION_DELETED:
          await this.handleSubscriptionDeleted(event.data.object);
          break;

        case STRIPE_WEBHOOK_EVENTS.INVOICE_PAID:
          await this.handleInvoicePaid(event.data.object);
          break;

        case STRIPE_WEBHOOK_EVENTS.INVOICE_FAILED:
          await this.handleInvoiceFailed(event.data.object);
          break;

        default:
          logger.info('Unhandled webhook event type:', event.type);
      }

      res.json({ received: true });
    } catch (error) {
      logger.error('Webhook handler error:', error);
      res.status(500).send('Webhook handler failed');
    }
  }

  // Webhook handlers
  private async handleCheckoutCompleted(session: any) {
    const userId = session.metadata?.userId;
    const planId = session.metadata?.planId;

    if (!userId || !planId) {
      logger.error('Missing metadata in checkout session:', session.id);
      return;
    }

    // Update user subscription tier
    await supabase
      .from('users')
      .update({ 
        subscription_tier: planId,
        stripe_customer_id: session.customer
      })
      .eq('id', userId);

    logger.info('Checkout completed - user upgraded', { userId, planId });
  }

  private async handleSubscriptionCreated(subscription: any) {
    const userId = subscription.metadata?.userId;
    const planId = subscription.metadata?.planId;

    if (!userId || !planId) {
      logger.error('Missing metadata in subscription:', subscription.id);
      return;
    }

    // Create subscription record
    await supabase
      .from('user_subscriptions')
      .insert({
        user_id: userId,
        plan_id: planId,
        stripe_subscription_id: subscription.id,
        stripe_customer_id: subscription.customer,
        status: subscription.status,
        current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
        current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
        amount: subscription.items.data[0]?.price?.unit_amount / 100,
        currency: subscription.items.data[0]?.price?.currency?.toUpperCase()
      });

    logger.info('Subscription created', { userId, subscriptionId: subscription.id });
  }

  private async handleSubscriptionUpdated(subscription: any) {
    // Update subscription record
    await supabase
      .from('user_subscriptions')
      .update({
        status: subscription.status,
        current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
        current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
        cancel_at_period_end: subscription.cancel_at_period_end,
        updated_at: new Date().toISOString()
      })
      .eq('stripe_subscription_id', subscription.id);

    logger.info('Subscription updated', { subscriptionId: subscription.id });
  }

  private async handleSubscriptionDeleted(subscription: any) {
    // Update user back to free tier
    const { data: userSub } = await supabase
      .from('user_subscriptions')
      .select('user_id')
      .eq('stripe_subscription_id', subscription.id)
      .single();

    if (userSub) {
      await supabase
        .from('users')
        .update({ subscription_tier: 'niyyah' })
        .eq('id', userSub.user_id);

      await supabase
        .from('user_subscriptions')
        .update({ status: 'cancelled' })
        .eq('stripe_subscription_id', subscription.id);
    }

    logger.info('Subscription deleted', { subscriptionId: subscription.id });
  }

  private async handleInvoicePaid(invoice: any) {
    const customerId = invoice.customer;
    
    // Get user by customer ID
    const { data: user } = await supabase
      .from('users')
      .select('id')
      .eq('stripe_customer_id', customerId)
      .single();

    if (user) {
      // Create billing history record
      await supabase
        .from('billing_history')
        .insert({
          user_id: user.id,
          amount: invoice.amount_paid / 100,
          currency: invoice.currency.toUpperCase(),
          description: invoice.description || 'Subscription payment',
          status: 'completed',
          stripe_invoice_id: invoice.id
        });
    }

    logger.info('Invoice paid', { invoiceId: invoice.id });
  }

  private async handleInvoiceFailed(invoice: any) {
    const customerId = invoice.customer;
    
    // Get user by customer ID
    const { data: user } = await supabase
      .from('users')
      .select('id')
      .eq('stripe_customer_id', customerId)
      .single();

    if (user) {
      // Create billing history record
      await supabase
        .from('billing_history')
        .insert({
          user_id: user.id,
          amount: invoice.amount_due / 100,
          currency: invoice.currency.toUpperCase(),
          description: invoice.description || 'Failed subscription payment',
          status: 'failed',
          stripe_invoice_id: invoice.id
        });
    }

    logger.info('Invoice payment failed', { invoiceId: invoice.id });
  }
}