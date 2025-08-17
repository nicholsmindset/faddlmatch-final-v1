import { Router } from 'express';
import { ProfileController } from '../controllers/profileController';
import { authMiddleware, requireVerification } from '../middleware/auth';

const router = Router();
const profileController = new ProfileController();

// All profile routes require authentication
router.use(authMiddleware);

// Profile routes
router.get('/me', profileController.getMyProfile);
router.put('/me', profileController.updateMyProfile);
router.post('/upload-photo', profileController.uploadPhoto);
router.delete('/photo/:photoId', profileController.deletePhoto);

// Profile completion and verification
router.post('/complete', profileController.completeProfile);
router.post('/submit-for-verification', profileController.submitForVerification);

// Browse profiles (requires verification)
router.get('/browse', requireVerification, profileController.browseProfiles);
router.get('/:userId', requireVerification, profileController.getProfile);

export default router;