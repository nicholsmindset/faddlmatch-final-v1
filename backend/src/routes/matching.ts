import { Router } from 'express';
import { MatchingController } from '../controllers/matchingController';
import { authMiddleware, requireVerification, requireSubscriptionTier } from '../middleware/auth';

const router = Router();
const matchingController = new MatchingController();

// All matching routes require authentication and verification
router.use(authMiddleware);
router.use(requireVerification);

// Connection requests
router.post('/connect/:userId', matchingController.sendConnectionRequest);
router.get('/requests/received', matchingController.getReceivedRequests);
router.get('/requests/sent', matchingController.getSentRequests);
router.post('/requests/:requestId/respond', matchingController.respondToRequest);

// Matches
router.get('/matches', matchingController.getMatches);
router.get('/compatibility/:userId', requireSubscriptionTier('sabr'), matchingController.getCompatibility);

// Favorites (Sabr+ feature)
router.post('/favorites/:userId', requireSubscriptionTier('sabr'), matchingController.addToFavorites);
router.delete('/favorites/:userId', requireSubscriptionTier('sabr'), matchingController.removeFromFavorites);
router.get('/favorites', requireSubscriptionTier('sabr'), matchingController.getFavorites);

export default router;