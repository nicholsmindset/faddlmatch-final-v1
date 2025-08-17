import { Router } from 'express';
import { MessagingController } from '../controllers/messagingController';
import { authMiddleware, requireVerification } from '../middleware/auth';

const router = Router();
const messagingController = new MessagingController();

// All messaging routes require authentication and verification
router.use(authMiddleware);
router.use(requireVerification);

// Conversation routes
router.get('/conversations', messagingController.getConversations);
router.post('/conversations/:userId', messagingController.createConversation);
router.get('/conversations/:conversationId/messages', messagingController.getMessages);
router.post('/conversations/:conversationId/messages', messagingController.sendMessage);
router.post('/messages/:messageId/read', messagingController.markAsRead);

export default router;