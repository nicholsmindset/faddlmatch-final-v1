import Stripe from 'stripe';

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('STRIPE_SECRET_KEY is required');
}

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2024-06-20',
});

export const SUBSCRIPTION_PLANS = {
  niyyah: {
    id: 'niyyah',
    name: 'Niyyah',
    arabicName: 'نية',
    price: 0,
    currency: 'sgd',
    interval: 'month',
    stripePriceId: null, // Free tier
    features: [
      '1 profile photo (blurred)',
      '3 connection requests per day',
      'Basic profile creation',
      'Islamic calendar integration',
      'Prayer time reminders'
    ],
    islamicMessage: 'Begin your journey with pure intention (Niyyah). May Allah bless your search.'
  },
  sabr: {
    id: 'sabr',
    name: 'Sabr',
    arabicName: 'صبر',
    price: 18,
    currency: 'sgd',
    interval: 'month',
    stripePriceId: process.env.STRIPE_SABR_PRICE_ID,
    features: [
      '5 profile photos (clear)',
      '10 connection requests per day',
      'Advanced matching algorithm',
      'AI-powered compatibility analysis',
      'Favorites list',
      'Priority support',
      'Read receipts'
    ],
    islamicMessage: 'Practice patience (Sabr) in your search. Allah\'s timing is perfect.',
    isPopular: true
  },
  tawakkul: {
    id: 'tawakkul',
    name: 'Tawakkul',
    arabicName: 'توكل',
    price: 23,
    currency: 'sgd',
    interval: 'month',
    stripePriceId: process.env.STRIPE_TAWAKKUL_PRICE_ID,
    features: [
      '10 profile photos (clear)',
      '25 connection requests per day',
      'Premium AI matching algorithm',
      'Detailed AI compatibility reports',
      'Unlimited favorites',
      'Wali involvement features',
      'Advanced privacy controls',
      'Monthly Islamic relationship guidance',
      'Premium customer support'
    ],
    islamicMessage: 'Trust in Allah (Tawakkul) while taking the means. He will guide you to your destined partner.'
  }
} as const;

export type SubscriptionPlanId = keyof typeof SUBSCRIPTION_PLANS;

// Stripe webhook event types we care about
export const STRIPE_WEBHOOK_EVENTS = {
  CHECKOUT_COMPLETED: 'checkout.session.completed',
  SUBSCRIPTION_CREATED: 'customer.subscription.created',
  SUBSCRIPTION_UPDATED: 'customer.subscription.updated',
  SUBSCRIPTION_DELETED: 'customer.subscription.deleted',
  INVOICE_PAID: 'invoice.payment_succeeded',
  INVOICE_FAILED: 'invoice.payment_failed',
} as const;

// Helper function to create Stripe customer
export const createStripeCustomer = async (user: { id: string; email: string; firstName: string; lastName: string }) => {
  return await stripe.customers.create({
    email: user.email,
    name: `${user.firstName} ${user.lastName}`,
    metadata: {
      userId: user.id,
      source: 'faddl-app'
    }
  });
};

// Helper function to create checkout session
export const createCheckoutSession = async (params: {
  customerId: string;
  priceId: string;
  userId: string;
  planId: SubscriptionPlanId;
  successUrl: string;
  cancelUrl: string;
}) => {
  const { customerId, priceId, userId, planId, successUrl, cancelUrl } = params;

  return await stripe.checkout.sessions.create({
    customer: customerId,
    payment_method_types: ['card'],
    mode: 'subscription',
    line_items: [
      {
        price: priceId,
        quantity: 1,
      },
    ],
    success_url: successUrl,
    cancel_url: cancelUrl,
    metadata: {
      userId,
      planId,
    },
    subscription_data: {
      metadata: {
        userId,
        planId,
      },
    },
    allow_promotion_codes: true,
    billing_address_collection: 'required',
  });
};

// Helper function to create portal session
export const createPortalSession = async (customerId: string, returnUrl: string) => {
  return await stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: returnUrl,
  });
};