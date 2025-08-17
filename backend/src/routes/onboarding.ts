import { Router } from 'express';
import { OnboardingController } from '../controllers/onboardingController';
import { authMiddleware } from '../middleware/auth';

const router = Router();
const onboardingController = new OnboardingController();

// All onboarding routes require authentication
router.use(authMiddleware);

// Onboarding flow
router.get('/current-step', onboardingController.getCurrentStep);
router.post('/step/:stepNumber', onboardingController.updateStep);
router.post('/complete', onboardingController.completeOnboarding);

// Wali involvement
router.post('/wali-setup', onboardingController.setupWaliInvolvement);
router.post('/wali-notify', onboardingController.notifyWali);
router.get('/wali-status', onboardingController.getWaliStatus);

export default router;