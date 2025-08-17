import { Request, Response } from 'express';
import { dbConfig } from '../config/database';
import logger from '../config/logger';
import { 
  createValidationError, 
  createNotFoundError, 
  createForbiddenError 
} from '../middleware/errorHandler';

export class MessagingController {
  // Get user's conversations
  async getConversations(req: Request, res: Response) {
    try {
      const userId = req.user!.id;
      const { page = 1, limit = 20 } = req.query;

      const offset = (parseInt(page as string) - 1) * parseInt(limit as string);

      const conversations = await dbConfig('conversations')
        .join('users as other_user', function() {
          this.on(function() {
            this.on('conversations.user1_id', '=', 'other_user.id')
                .andOn('conversations.user2_id', '=', dbConfig.raw('?', [userId]));
          }).orOn(function() {
            this.on('conversations.user2_id', '=', 'other_user.id')
                .andOn('conversations.user1_id', '=', dbConfig.raw('?', [userId]));
          });
        })
        .leftJoin('user_photos', function() {
          this.on('other_user.id', '=', 'user_photos.user_id')
              .andOn('user_photos.is_primary', '=', dbConfig.raw('true'));
        })
        .select(
          'conversations.id',
          'conversations.last_message_at',
          'conversations.last_message_preview',
          'conversations.is_archived',
          'other_user.id as other_user_id',
          'other_user.first_name',
          'user_photos.photo_url',
          'user_photos.is_blurred'
        )
        .where(function() {
          this.where('conversations.user1_id', userId)
              .orWhere('conversations.user2_id', userId);
        })
        .where('conversations.is_archived', false)
        .orderBy('conversations.last_message_at', 'desc')
        .limit(parseInt(limit as string))
        .offset(offset);

      res.json({
        message: 'Conversations retrieved successfully',
        conversations,
        pagination: {
          page: parseInt(page as string),
          limit: parseInt(limit as string),
          hasMore: conversations.length === parseInt(limit as string)
        }
      });

    } catch (error) {
      logger.error('Get conversations error:', error);
      throw error;
    }
  }

  // Create a new conversation
  async createConversation(req: Request, res: Response) {
    try {
      const userId = req.user!.id;
      const { userId: otherUserId } = req.params;

      if (userId === otherUserId) {
        throw createValidationError('Cannot create conversation with yourself');
      }

      // Check if users are matched
      const match = await dbConfig('matches')
        .where(function() {
          this.where({ user1_id: userId, user2_id: otherUserId })
              .orWhere({ user1_id: otherUserId, user2_id: userId });
        })
        .where('is_active', true)
        .first();

      if (!match) {
        throw createForbiddenError('You can only message users you have matched with');
      }

      // Check if conversation already exists
      let conversation = await dbConfig('conversations')
        .where(function() {
          this.where({ user1_id: userId, user2_id: otherUserId })
              .orWhere({ user1_id: otherUserId, user2_id: userId });
        })
        .first();

      if (!conversation) {
        // Create new conversation
        const [conversationId] = await dbConfig('conversations').insert({
          user1_id: userId < otherUserId! ? userId : otherUserId!,
          user2_id: userId < otherUserId! ? otherUserId! : userId,
          created_at: new Date(),
          updated_at: new Date()
        });

        conversation = { id: conversationId };
      }

      res.json({
        message: 'Conversation ready',
        conversation: {
          id: conversation.id
        },
        islamicMessage: 'May Allah bless your communication with wisdom and understanding'
      });

    } catch (error) {
      logger.error('Create conversation error:', error);
      throw error;
    }
  }

  // Get messages in a conversation
  async getMessages(req: Request, res: Response) {
    try {
      const userId = req.user!.id;
      const { conversationId } = req.params;
      const { page = 1, limit = 50 } = req.query;

      // Verify user is part of the conversation
      const conversation = await dbConfig('conversations')
        .where('id', conversationId)
        .where(function() {
          this.where('user1_id', userId)
              .orWhere('user2_id', userId);
        })
        .first();

      if (!conversation) {
        throw createNotFoundError('Conversation');
      }

      const offset = (parseInt(page as string) - 1) * parseInt(limit as string);

      const messages = await dbConfig('messages')
        .join('users', 'messages.sender_id', 'users.id')
        .select(
          'messages.id',
          'messages.content',
          'messages.message_type',
          'messages.is_read',
          'messages.read_at',
          'messages.sent_at',
          'users.id as sender_id',
          'users.first_name as sender_name'
        )
        .where('messages.conversation_id', conversationId)
        .orderBy('messages.sent_at', 'desc')
        .limit(parseInt(limit as string))
        .offset(offset);

      res.json({
        message: 'Messages retrieved successfully',
        messages: messages.reverse(), // Show oldest first
        pagination: {
          page: parseInt(page as string),
          limit: parseInt(limit as string),
          hasMore: messages.length === parseInt(limit as string)
        }
      });

    } catch (error) {
      logger.error('Get messages error:', error);
      throw error;
    }
  }

  // Send a message
  async sendMessage(req: Request, res: Response) {
    try {
      const userId = req.user!.id;
      const { conversationId } = req.params;
      const { content, messageType = 'text' } = req.body;

      if (!content || content.trim().length === 0) {
        throw createValidationError('Message content is required');
      }

      // Verify user is part of the conversation
      const conversation = await dbConfig('conversations')
        .where('id', conversationId)
        .where(function() {
          this.where('user1_id', userId)
              .orWhere('user2_id', userId);
        })
        .first();

      if (!conversation) {
        throw createNotFoundError('Conversation');
      }

      // Create message
      const message = {
        conversation_id: conversationId,
        sender_id: userId,
        content: content.trim(),
        message_type: messageType,
        sent_at: new Date()
      };

      const [messageId] = await dbConfig('messages').insert(message);

      // Update conversation with last message info
      await dbConfig('conversations')
        .where('id', conversationId)
        .update({
          last_message_at: new Date(),
          last_message_preview: content.trim().substring(0, 100),
          updated_at: new Date()
        });

      logger.info('Message sent', { messageId, conversationId, userId });

      res.json({
        message: 'Message sent successfully',
        messageData: {
          id: messageId,
          ...message
        },
        islamicMessage: 'May Allah bless your words with wisdom and kindness'
      });

    } catch (error) {
      logger.error('Send message error:', error);
      throw error;
    }
  }

  // Mark message as read
  async markAsRead(req: Request, res: Response) {
    try {
      const userId = req.user!.id;
      const { messageId } = req.params;

      // Find the message and verify the user should be able to mark it as read
      const message = await dbConfig('messages')
        .join('conversations', 'messages.conversation_id', 'conversations.id')
        .select('messages.id', 'messages.sender_id', 'messages.is_read')
        .where('messages.id', messageId)
        .where(function() {
          this.where('conversations.user1_id', userId)
              .orWhere('conversations.user2_id', userId);
        })
        .where('messages.sender_id', '!=', userId) // Can't mark own messages as read
        .first();

      if (!message) {
        throw createNotFoundError('Message');
      }

      if (message.is_read) {
        res.json({
          message: 'Message already marked as read'
        });
        return;
      }

      // Mark as read
      await dbConfig('messages')
        .where('id', messageId)
        .update({
          is_read: true,
          read_at: new Date()
        });

      res.json({
        message: 'Message marked as read successfully'
      });

    } catch (error) {
      logger.error('Mark as read error:', error);
      throw error;
    }
  }
}