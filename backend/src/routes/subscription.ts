import { Router } from 'express';
import { SubscriptionController } from '../controllers/subscriptionController';
import { authMiddleware } from '../middleware/auth';

const router = Router();
const subscriptionController = new SubscriptionController();

// All subscription routes require authentication
router.use(authMiddleware);

// Subscription management
router.get('/plans', subscriptionController.getPlans);
router.get('/current', subscriptionController.getCurrentSubscription);
router.post('/upgrade', subscriptionController.upgradeSubscription);
router.post('/cancel', subscriptionController.cancelSubscription);

// Payment and billing
router.post('/create-payment-intent', subscriptionController.createPaymentIntent);
router.post('/confirm-payment', subscriptionController.confirmPayment);
router.get('/billing-history', subscriptionController.getBillingHistory);

export default router;