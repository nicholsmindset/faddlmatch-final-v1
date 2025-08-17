import { Router } from 'express';
import { StripeController } from '../controllers/stripeController';
import { authMiddleware } from '../middleware/auth';
import express from 'express';

const router = Router();
const stripeController = new StripeController();

// Webhook endpoint (no auth middleware - Stripe verifies with signature)
router.post('/webhook', express.raw({ type: 'application/json' }), stripeController.handleWebhook);

// All other routes require authentication
router.use(authMiddleware);

// Subscription management
router.post('/create-checkout-session', stripeController.createCheckoutSession);
router.post('/create-portal-session', stripeController.createPortalSession);
router.get('/subscription-status', stripeController.getSubscriptionStatus);

export default router;