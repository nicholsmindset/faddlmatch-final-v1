import { Request, Response } from 'express';
import { dbConfig } from '../config/database';
import logger from '../config/logger';
import { 
  createValidationError, 
  createNotFoundError, 
  createForbiddenError 
} from '../middleware/errorHandler';

interface SubscriptionPlan {
  id: string;
  name: string;
  arabicName: string;
  price: number;
  currency: string;
  interval: string;
  features: string[];
  islamicMessage: string;
  isPopular?: boolean;
}

const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: 'niyyah',
    name: 'Niyyah',
    arabicName: 'نية',
    price: 0,
    currency: 'SGD',
    interval: 'month',
    features: [
      '1 profile photo (blurred)',
      '3 connection requests per day',
      'Basic profile creation',
      'Islamic calendar integration',
      'Prayer time reminders'
    ],
    islamicMessage: 'Begin your journey with pure intention (Niyyah). May Allah bless your search.'
  },
  {
    id: 'sabr',
    name: 'Sabr',
    arabicName: 'صبر',
    price: 18,
    currency: 'SGD',
    interval: 'month',
    features: [
      '5 profile photos (clear)',
      '10 connection requests per day',
      'Advanced matching algorithm',
      'Compatibility analysis',
      'Favorites list',
      'Priority support',
      'Read receipts'
    ],
    islamicMessage: 'Practice patience (Sabr) in your search. Allah\'s timing is perfect.',
    isPopular: true
  },
  {
    id: 'tawakkul',
    name: 'Tawakkul',
    arabicName: 'توكل',
    price: 23,
    currency: 'SGD',
    interval: 'month',
    features: [
      '10 profile photos (clear)',
      '25 connection requests per day',
      'Premium matching algorithm',
      'Detailed compatibility reports',
      'Unlimited favorites',
      'Wali involvement features',
      'Advanced privacy controls',
      'Monthly Islamic relationship guidance',
      'Premium customer support'
    ],
    islamicMessage: 'Trust in Allah (Tawakkul) while taking the means. He will guide you to your destined partner.'
  }
];

export class SubscriptionController {
  // Get available subscription plans
  async getPlans(req: Request, res: Response) {
    try {
      const currentTier = req.user!.subscriptionTier;

      res.json({
        message: 'Subscription plans retrieved successfully',
        plans: SUBSCRIPTION_PLANS.map(plan => ({
          ...plan,
          isCurrent: plan.id === currentTier,
          canUpgrade: this.canUpgrade(currentTier, plan.id)
        })),
        currentPlan: currentTier,
        islamicGuidance: 'Choose the plan that best serves your journey to find a righteous spouse. Remember, Allah provides for those who trust in Him.'
      });

    } catch (error) {
      logger.error('Get plans error:', error);
      throw error;
    }
  }

  // Get current subscription details
  async getCurrentSubscription(req: Request, res: Response) {
    try {
      const userId = req.user!.id;

      // Get user subscription details
      const subscription = await dbConfig('user_subscriptions')
        .where('user_id', userId)
        .where('status', 'active')
        .first();

      const currentPlan = SUBSCRIPTION_PLANS.find(plan => plan.id === req.user!.subscriptionTier);

      res.json({
        message: 'Current subscription retrieved successfully',
        subscription: {
          plan: currentPlan,
          status: subscription?.status || 'active',
          currentPeriodStart: subscription?.current_period_start,
          currentPeriodEnd: subscription?.current_period_end,
          cancelAtPeriodEnd: subscription?.cancel_at_period_end || false,
          isFreeTier: req.user!.subscriptionTier === 'niyyah'
        },
        usage: await this.getCurrentUsage(userId),
        islamicMessage: `You are currently on the ${currentPlan?.name} (${currentPlan?.arabicName}) plan. May Allah bless your journey.`
      });

    } catch (error) {
      logger.error('Get current subscription error:', error);
      throw error;
    }
  }

  // Upgrade subscription
  async upgradeSubscription(req: Request, res: Response) {
    try {
      const userId = req.user!.id;
      const { planId, paymentMethodId } = req.body;

      if (!planId || !paymentMethodId) {
        throw createValidationError('Plan ID and payment method are required');
      }

      const newPlan = SUBSCRIPTION_PLANS.find(plan => plan.id === planId);
      if (!newPlan) {
        throw createNotFoundError('Subscription plan');
      }

      const currentTier = req.user!.subscriptionTier;
      if (!this.canUpgrade(currentTier, planId)) {
        throw createForbiddenError('Cannot downgrade to a lower tier plan');
      }

      if (planId === currentTier) {
        throw createValidationError('You are already on this subscription plan');
      }

      // For MVP, we'll simulate the payment process
      // In production, integrate with Stripe or other payment processor

      // Update user subscription
      await dbConfig.transaction(async (trx) => {
        // Update user tier
        await trx('users')
          .where('id', userId)
          .update({
            subscription_tier: planId,
            updated_at: new Date()
          });

        // Create or update subscription record
        const existingSubscription = await trx('user_subscriptions')
          .where('user_id', userId)
          .first();

        const subscriptionData = {
          user_id: userId,
          plan_id: planId,
          status: 'active',
          current_period_start: new Date(),
          current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
          amount: newPlan.price,
          currency: newPlan.currency,
          updated_at: new Date()
        };

        if (existingSubscription) {
          await trx('user_subscriptions')
            .where('user_id', userId)
            .update(subscriptionData);
        } else {
          await trx('user_subscriptions').insert({
            ...subscriptionData,
            created_at: new Date()
          });
        }

        // Create billing record
        await trx('billing_history').insert({
          user_id: userId,
          amount: newPlan.price,
          currency: newPlan.currency,
          description: `Upgrade to ${newPlan.name} plan`,
          status: 'completed',
          payment_method_id: paymentMethodId,
          created_at: new Date()
        });
      });

      logger.info('Subscription upgraded successfully', { userId, from: currentTier, to: planId });

      res.json({
        message: 'Subscription upgraded successfully',
        newPlan,
        islamicMessage: `Alhamdulillah! You have upgraded to ${newPlan.name} (${newPlan.arabicName}). May Allah bless your enhanced journey to find your perfect match.`
      });

    } catch (error) {
      logger.error('Upgrade subscription error:', error);
      throw error;
    }
  }

  // Cancel subscription
  async cancelSubscription(req: Request, res: Response) {
    try {
      const userId = req.user!.id;

      if (req.user!.subscriptionTier === 'niyyah') {
        throw createValidationError('Cannot cancel a free subscription');
      }

      // Mark subscription for cancellation at period end
      await dbConfig('user_subscriptions')
        .where('user_id', userId)
        .update({
          cancel_at_period_end: true,
          updated_at: new Date()
        });

      logger.info('Subscription cancelled', { userId });

      res.json({
        message: 'Subscription cancelled successfully',
        note: 'Your subscription will remain active until the end of your current billing period',
        islamicMessage: 'We understand your decision. May Allah guide you on your path and grant you what is best for you.'
      });

    } catch (error) {
      logger.error('Cancel subscription error:', error);
      throw error;
    }
  }

  // Create payment intent (for future Stripe integration)
  async createPaymentIntent(req: Request, res: Response) {
    try {
      const { planId } = req.body;

      if (!planId) {
        throw createValidationError('Plan ID is required');
      }

      const plan = SUBSCRIPTION_PLANS.find(p => p.id === planId);
      if (!plan) {
        throw createNotFoundError('Subscription plan');
      }

      // For MVP, return a mock payment intent
      const paymentIntent = {
        id: `pi_mock_${Date.now()}`,
        clientSecret: `pi_mock_${Date.now()}_secret_mock`,
        amount: plan.price * 100, // Amount in cents
        currency: plan.currency.toLowerCase()
      };

      res.json({
        message: 'Payment intent created successfully',
        paymentIntent,
        plan
      });

    } catch (error) {
      logger.error('Create payment intent error:', error);
      throw error;
    }
  }

  // Confirm payment
  async confirmPayment(req: Request, res: Response) {
    try {
      const { paymentIntentId, planId } = req.body;

      if (!paymentIntentId || !planId) {
        throw createValidationError('Payment intent ID and plan ID are required');
      }

      // For MVP, simulate successful payment confirmation
      // In production, verify with payment processor

      res.json({
        message: 'Payment confirmed successfully',
        status: 'succeeded',
        islamicMessage: 'Barakallahu feek! Your payment has been processed. May Allah bless this investment in your future.'
      });

    } catch (error) {
      logger.error('Confirm payment error:', error);
      throw error;
    }
  }

  // Get billing history
  async getBillingHistory(req: Request, res: Response) {
    try {
      const userId = req.user!.id;
      const { page = 1, limit = 10 } = req.query;

      const offset = (parseInt(page as string) - 1) * parseInt(limit as string);

      const billingHistory = await dbConfig('billing_history')
        .where('user_id', userId)
        .orderBy('created_at', 'desc')
        .limit(parseInt(limit as string))
        .offset(offset);

      res.json({
        message: 'Billing history retrieved successfully',
        history: billingHistory,
        pagination: {
          page: parseInt(page as string),
          limit: parseInt(limit as string),
          hasMore: billingHistory.length === parseInt(limit as string)
        }
      });

    } catch (error) {
      logger.error('Get billing history error:', error);
      throw error;
    }
  }

  // Helper methods
  private canUpgrade(currentTier: string, targetTier: string): boolean {
    const tierLevels = { niyyah: 1, sabr: 2, tawakkul: 3 };
    return tierLevels[targetTier as keyof typeof tierLevels] > tierLevels[currentTier as keyof typeof tierLevels];
  }

  private async getCurrentUsage(userId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const [connectionRequests, photos] = await Promise.all([
      dbConfig('connection_requests')
        .where('requester_id', userId)
        .where('created_at', '>=', today)
        .where('created_at', '<', tomorrow)
        .count('id as count')
        .first(),
      dbConfig('user_photos')
        .where('user_id', userId)
        .count('id as count')
        .first()
    ]);

    return {
      connectionRequestsToday: connectionRequests?.count || 0,
      totalPhotos: photos?.count || 0
    };
  }
}