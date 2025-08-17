import { Server as SocketIOServer } from 'socket.io';
import { Server as HTTPServer } from 'http';
import jwt from 'jsonwebtoken';
import { dbConfig } from '../config/database';
import logger from '../config/logger';

interface AuthenticatedSocket {
  userId: string;
  email: string;
  subscriptionTier: string;
}

declare module 'socket.io' {
  interface Socket {
    user?: AuthenticatedSocket;
  }
}

export class SocketService {
  private io: SocketIOServer;
  private connectedUsers: Map<string, string> = new Map(); // userId -> socketId

  constructor(server: HTTPServer) {
    this.io = new SocketIOServer(server, {
      cors: {
        origin: process.env.NODE_ENV === 'production' 
          ? process.env.FRONTEND_URL 
          : 'http://localhost:3000',
        methods: ['GET', 'POST'],
        credentials: true
      }
    });

    this.setupAuthMiddleware();
    this.setupEventHandlers();
  }

  private setupAuthMiddleware() {
    this.io.use(async (socket, next) => {
      try {
        const token = socket.handshake.auth.token;
        
        if (!token) {
          return next(new Error('Authentication token required'));
        }

        if (!process.env.JWT_SECRET) {
          return next(new Error('Server configuration error'));
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET) as any;
        
        // Verify user exists and is active
        const user = await dbConfig('users')
          .select('id', 'email', 'subscription_tier', 'verification_status')
          .where('id', decoded.userId)
          .first();

        if (!user) {
          return next(new Error('User not found'));
        }

        socket.user = {
          userId: user.id,
          email: user.email,
          subscriptionTier: user.subscription_tier
        };

        next();
      } catch (error) {
        logger.error('Socket authentication error:', error);
        next(new Error('Authentication failed'));
      }
    });
  }

  private setupEventHandlers() {
    this.io.on('connection', (socket) => {
      if (!socket.user) {
        socket.disconnect();
        return;
      }

      const userId = socket.user.userId;
      this.connectedUsers.set(userId, socket.id);

      logger.info('User connected via socket', { userId, socketId: socket.id });

      // Join user to their personal room for notifications
      socket.join(`user:${userId}`);

      // Handle joining conversation rooms
      socket.on('join_conversation', (conversationId: string) => {
        this.handleJoinConversation(socket, conversationId);
      });

      // Handle leaving conversation rooms
      socket.on('leave_conversation', (conversationId: string) => {
        socket.leave(`conversation:${conversationId}`);
      });

      // Handle sending messages
      socket.on('send_message', (data) => {
        this.handleSendMessage(socket, data);
      });

      // Handle typing indicators
      socket.on('typing_start', (data) => {
        this.handleTypingStart(socket, data);
      });

      socket.on('typing_stop', (data) => {
        this.handleTypingStop(socket, data);
      });

      // Handle user status updates
      socket.on('update_status', (status: 'online' | 'away' | 'offline') => {
        this.handleStatusUpdate(socket, status);
      });

      // Handle disconnect
      socket.on('disconnect', () => {
        this.handleDisconnect(socket);
      });
    });
  }

  private async handleJoinConversation(socket: any, conversationId: string) {
    try {
      const userId = socket.user.userId;

      // Verify user is part of the conversation
      const conversation = await dbConfig('conversations')
        .where('id', conversationId)
        .where(function() {
          this.where('user1_id', userId)
              .orWhere('user2_id', userId);
        })
        .first();

      if (!conversation) {
        socket.emit('error', { message: 'Conversation not found' });
        return;
      }

      socket.join(`conversation:${conversationId}`);
      
      // Mark messages as read when joining conversation
      await dbConfig('messages')
        .where('conversation_id', conversationId)
        .where('sender_id', '!=', userId)
        .where('is_read', false)
        .update({
          is_read: true,
          read_at: new Date()
        });

      // Notify other users in conversation about read status
      socket.to(`conversation:${conversationId}`).emit('messages_read', {
        conversationId,
        readBy: userId
      });

    } catch (error) {
      logger.error('Join conversation error:', error);
      socket.emit('error', { message: 'Failed to join conversation' });
    }
  }

  private async handleSendMessage(socket: any, data: any) {
    try {
      const userId = socket.user.userId;
      const { conversationId, content, messageType = 'text' } = data;

      if (!content || content.trim().length === 0) {
        socket.emit('error', { message: 'Message content is required' });
        return;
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
        socket.emit('error', { message: 'Conversation not found' });
        return;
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

      // Update conversation
      await dbConfig('conversations')
        .where('id', conversationId)
        .update({
          last_message_at: new Date(),
          last_message_preview: content.trim().substring(0, 100),
          updated_at: new Date()
        });

      // Get sender info
      const sender = await dbConfig('users')
        .select('id', 'first_name')
        .where('id', userId)
        .first();

      const messageData = {
        id: messageId,
        ...message,
        sender_name: sender?.first_name
      };

      // Emit to conversation room
      this.io.to(`conversation:${conversationId}`).emit('new_message', messageData);

      // Send notification to offline users
      const otherUserId = conversation.user1_id === userId ? conversation.user2_id : conversation.user1_id;
      if (!this.connectedUsers.has(otherUserId)) {
        // In production, send push notification
        logger.info('Send push notification', { to: otherUserId, message: messageData });
      }

    } catch (error) {
      logger.error('Send message via socket error:', error);
      socket.emit('error', { message: 'Failed to send message' });
    }
  }

  private handleTypingStart(socket: any, data: any) {
    const { conversationId } = data;
    const userId = socket.user.userId;

    socket.to(`conversation:${conversationId}`).emit('user_typing', {
      userId,
      typing: true
    });
  }

  private handleTypingStop(socket: any, data: any) {
    const { conversationId } = data;
    const userId = socket.user.userId;

    socket.to(`conversation:${conversationId}`).emit('user_typing', {
      userId,
      typing: false
    });
  }

  private handleStatusUpdate(socket: any, status: 'online' | 'away' | 'offline') {
    const userId = socket.user.userId;
    
    // Broadcast status to user's contacts
    socket.broadcast.emit('user_status_change', {
      userId,
      status
    });
  }

  private handleDisconnect(socket: any) {
    if (socket.user) {
      const userId = socket.user.userId;
      this.connectedUsers.delete(userId);
      
      logger.info('User disconnected from socket', { userId, socketId: socket.id });

      // Broadcast offline status
      socket.broadcast.emit('user_status_change', {
        userId,
        status: 'offline'
      });
    }
  }

  // Public methods for sending notifications
  public sendNotificationToUser(userId: string, notification: any) {
    const socketId = this.connectedUsers.get(userId);
    if (socketId) {
      this.io.to(socketId).emit('notification', notification);
    }
  }

  public sendNotificationToConversation(conversationId: string, notification: any) {
    this.io.to(`conversation:${conversationId}`).emit('notification', notification);
  }

  public getConnectedUsers(): string[] {
    return Array.from(this.connectedUsers.keys());
  }

  public isUserOnline(userId: string): boolean {
    return this.connectedUsers.has(userId);
  }
}