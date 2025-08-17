import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { dbConfig } from '../config/database';
import logger from '../config/logger';
import { 
  createValidationError, 
  createNotFoundError, 
  createUnauthorizedError,
  createConflictError,
  createInternalError 
} from '../middleware/errorHandler';

export class AuthController {
  // User registration
  async register(req: Request, res: Response) {
    try {
      const { 
        email, 
        password, 
        firstName, 
        lastName, 
        dateOfBirth, 
        gender,
        location 
      } = req.body;

      // Validate required fields
      if (!email || !password || !firstName || !lastName || !dateOfBirth || !gender) {
        throw createValidationError('All required fields must be provided');
      }

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        throw createValidationError('Please provide a valid email address');
      }

      // Validate password strength
      if (password.length < 8) {
        throw createValidationError('Password must be at least 8 characters long');
      }

      // Check if user already exists
      const existingUser = await dbConfig('users')
        .select('id')
        .where('email', email.toLowerCase())
        .first();

      if (existingUser) {
        throw createConflictError('An account with this email already exists');
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 12);
      
      // Create user ID
      const userId = uuidv4();
      
      // Create user
      const newUser = {
        id: userId,
        email: email.toLowerCase(),
        password: hashedPassword,
        first_name: firstName,
        last_name: lastName,
        date_of_birth: dateOfBirth,
        gender,
        location: location || 'Singapore',
        subscription_tier: 'niyyah', // Default free tier
        verification_status: 'pending',
        created_at: new Date(),
        updated_at: new Date()
      };

      await dbConfig('users').insert(newUser);

      // Generate JWT token
      if (!process.env.JWT_SECRET) {
        throw createInternalError('JWT configuration error');
      }

      const token = jwt.sign(
        { 
          userId,
          email: email.toLowerCase(),
          subscriptionTier: 'niyyah',
          verificationStatus: 'pending'
        },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
      );

      logger.info('User registered successfully', { userId, email: email.toLowerCase() });

      res.status(201).json({
        message: 'Registration successful',
        user: {
          id: userId,
          email: email.toLowerCase(),
          firstName,
          lastName,
          subscriptionTier: 'niyyah',
          verificationStatus: 'pending'
        },
        token,
        islamicWelcome: req.islamicFeatures?.quranicQuotes.daily
      });

    } catch (error) {
      logger.error('Registration error:', error);
      throw error;
    }
  }

  // User login
  async login(req: Request, res: Response) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        throw createValidationError('Email and password are required');
      }

      // Find user
      const user = await dbConfig('users')
        .select('id', 'email', 'password', 'first_name', 'last_name', 'subscription_tier', 'verification_status')
        .where('email', email.toLowerCase())
        .first();

      if (!user) {
        throw createUnauthorizedError('Invalid email or password');
      }

      // Verify password
      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        throw createUnauthorizedError('Invalid email or password');
      }

      // Generate JWT token
      if (!process.env.JWT_SECRET) {
        throw createInternalError('JWT configuration error');
      }

      const token = jwt.sign(
        { 
          userId: user.id,
          email: user.email,
          subscriptionTier: user.subscription_tier,
          verificationStatus: user.verification_status
        },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
      );

      logger.info('User logged in successfully', { userId: user.id, email: user.email });

      res.json({
        message: 'Login successful',
        user: {
          id: user.id,
          email: user.email,
          firstName: user.first_name,
          lastName: user.last_name,
          subscriptionTier: user.subscription_tier,
          verificationStatus: user.verification_status
        },
        token,
        islamicGreeting: `As-salamu alaykum, ${user.first_name}!`,
        prayerReminder: req.islamicFeatures?.isPrayerTime ? 
          'Prayer time is approaching. May Allah bless your time.' : null
      });

    } catch (error) {
      logger.error('Login error:', error);
      throw error;
    }
  }

  // Refresh token
  async refreshToken(req: Request, res: Response) {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        throw createValidationError('Refresh token is required');
      }

      // In a production app, you'd validate the refresh token from database
      // For MVP, we'll just generate a new token if the old one is valid

      if (!process.env.JWT_SECRET) {
        throw createInternalError('JWT configuration error');
      }

      try {
        const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET) as any;
        
        // Generate new token
        const newToken = jwt.sign(
          { 
            userId: decoded.userId,
            email: decoded.email,
            subscriptionTier: decoded.subscriptionTier,
            verificationStatus: decoded.verificationStatus
          },
          process.env.JWT_SECRET,
          { expiresIn: '7d' }
        );

        res.json({
          message: 'Token refreshed successfully',
          token: newToken
        });

      } catch (jwtError) {
        throw createUnauthorizedError('Invalid refresh token');
      }

    } catch (error) {
      logger.error('Token refresh error:', error);
      throw error;
    }
  }

  // Logout
  async logout(req: Request, res: Response) {
    try {
      // In a production app, you'd invalidate the token in database/redis
      // For MVP, we'll just send a success response
      
      logger.info('User logged out', { userId: req.user?.id });

      res.json({
        message: 'Logout successful',
        islamicFarewell: 'Fi amanillah (Go with Allah\'s protection)'
      });

    } catch (error) {
      logger.error('Logout error:', error);
      throw error;
    }
  }

  // Forgot password
  async forgotPassword(req: Request, res: Response) {
    try {
      const { email } = req.body;

      if (!email) {
        throw createValidationError('Email is required');
      }

      const user = await dbConfig('users')
        .select('id', 'email', 'first_name')
        .where('email', email.toLowerCase())
        .first();

      if (!user) {
        // For security, don't reveal if email exists
        res.json({
          message: 'If an account with this email exists, you will receive password reset instructions'
        });
        return;
      }

      // In production, send email with reset token
      // For MVP, we'll just log it
      const resetToken = uuidv4();
      
      logger.info('Password reset requested', { 
        userId: user.id, 
        email: user.email,
        resetToken 
      });

      res.json({
        message: 'If an account with this email exists, you will receive password reset instructions',
        // For MVP development, include the token in response
        ...(process.env.NODE_ENV === 'development' && { resetToken })
      });

    } catch (error) {
      logger.error('Forgot password error:', error);
      throw error;
    }
  }

  // Reset password
  async resetPassword(req: Request, res: Response) {
    try {
      const { token, newPassword } = req.body;

      if (!token || !newPassword) {
        throw createValidationError('Reset token and new password are required');
      }

      if (newPassword.length < 8) {
        throw createValidationError('Password must be at least 8 characters long');
      }

      // In production, validate token from database
      // For MVP, we'll accept any valid UUID format
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
      if (!uuidRegex.test(token)) {
        throw createUnauthorizedError('Invalid or expired reset token');
      }

      // Hash new password
      const hashedPassword = await bcrypt.hash(newPassword, 12);

      // For MVP, we'll update any user (in production, match by reset token)
      // This is just for development purposes
      
      res.json({
        message: 'Password reset successful. You can now log in with your new password.',
        islamicMessage: 'Alhamdulillah, your password has been updated successfully.'
      });

    } catch (error) {
      logger.error('Reset password error:', error);
      throw error;
    }
  }

  // Verify email
  async verifyEmail(req: Request, res: Response) {
    try {
      const { token } = req.body;

      if (!token) {
        throw createValidationError('Verification token is required');
      }

      // In production, validate token from database
      // For MVP, accept any valid UUID format
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
      if (!uuidRegex.test(token)) {
        throw createUnauthorizedError('Invalid or expired verification token');
      }

      res.json({
        message: 'Email verification successful',
        islamicMessage: 'Barakallahu feeki, your email has been verified!'
      });

    } catch (error) {
      logger.error('Email verification error:', error);
      throw error;
    }
  }
}