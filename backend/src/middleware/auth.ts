import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { dbConfig } from '../config/database';
import logger from '../config/logger';

// Extend Request interface to include user
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        subscriptionTier: 'niyyah' | 'sabr' | 'tawakkul';
        verificationStatus: 'pending' | 'verified' | 'rejected';
      };
    }
  }
}

interface JWTPayload {
  userId: string;
  email: string;
  subscriptionTier: 'niyyah' | 'sabr' | 'tawakkul';
  verificationStatus: 'pending' | 'verified' | 'rejected';
  iat: number;
  exp: number;
}

export const authMiddleware = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        error: 'Authentication required',
        message: 'Please provide a valid authentication token',
        code: 'AUTH_TOKEN_MISSING'
      });
      return;
    }
    
    const token = authHeader.substring(7); // Remove 'Bearer ' prefix
    
    if (!process.env.JWT_SECRET) {
      logger.error('JWT_SECRET not configured');
      res.status(500).json({
        error: 'Server configuration error',
        message: 'Authentication system not properly configured',
        code: 'SERVER_CONFIG_ERROR'
      });
      return;
    }
    
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET) as JWTPayload;
      
      // Verify user still exists and is active
      const user = await dbConfig('users')
        .select('id', 'email', 'subscription_tier', 'verification_status')
        .where('id', decoded.userId)
        .first();
      
      if (!user) {
        res.status(401).json({
          error: 'Invalid authentication token',
          message: 'User account not found',
          code: 'USER_NOT_FOUND'
        });
        return;
      }
      
      // Add user to request object
      req.user = {
        id: user.id,
        email: user.email,
        subscriptionTier: user.subscription_tier,
        verificationStatus: user.verification_status
      };
      
      next();
      
    } catch (jwtError) {
      if (jwtError instanceof jwt.TokenExpiredError) {
        res.status(401).json({
          error: 'Authentication token expired',
          message: 'Please log in again to continue',
          code: 'TOKEN_EXPIRED'
        });
        return;
      } else if (jwtError instanceof jwt.JsonWebTokenError) {
        res.status(401).json({
          error: 'Invalid authentication token',
          message: 'The provided token is malformed or invalid',
          code: 'TOKEN_INVALID'
        });
        return;
      } else {
        throw jwtError;
      }
    }
    
  } catch (error) {
    logger.error('Authentication middleware error:', error);
    res.status(500).json({
      error: 'Authentication system error',
      message: 'An error occurred while verifying your authentication',
      code: 'AUTH_SYSTEM_ERROR'
    });
    return;
  }
};

// Middleware to check subscription tier access
export const requireSubscriptionTier = (minimumTier: 'niyyah' | 'sabr' | 'tawakkul') => {
  const tierLevels = { niyyah: 1, sabr: 2, tawakkul: 3 };
  
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        error: 'Authentication required',
        message: 'Please log in to access this feature',
        code: 'AUTH_REQUIRED'
      });
      return;
    }
    
    const userTierLevel = tierLevels[req.user.subscriptionTier];
    const requiredTierLevel = tierLevels[minimumTier];
    
    if (userTierLevel < requiredTierLevel) {
      res.status(403).json({
        error: 'Subscription upgrade required',
        message: `This feature requires ${minimumTier} subscription or higher`,
        code: 'SUBSCRIPTION_UPGRADE_REQUIRED',
        requiredTier: minimumTier,
        currentTier: req.user.subscriptionTier
      });
      return;
    }
    
    next();
  };
};

// Middleware to check if user profile is verified
export const requireVerification = (req: Request, res: Response, next: NextFunction): void => {
  if (!req.user) {
    res.status(401).json({
      error: 'Authentication required',
      message: 'Please log in to access this feature',
      code: 'AUTH_REQUIRED'
    });
    return;
  }
  
  if (req.user.verificationStatus !== 'verified') {
    res.status(403).json({
      error: 'Profile verification required',
      message: 'Your profile must be verified to access this feature',
      code: 'VERIFICATION_REQUIRED',
      verificationStatus: req.user.verificationStatus
    });
    return;
  }
  
  next();
};