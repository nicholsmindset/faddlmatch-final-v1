import { Request, Response, NextFunction } from 'express';
import logger from '../config/logger';

interface IAppError extends Error {
  statusCode?: number;
  code?: string;
  isOperational?: boolean;
}

export const errorHandler = (
  error: IAppError,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // Log error details
  logger.error('Error occurred:', {
    message: error.message,
    stack: error.stack,
    statusCode: error.statusCode,
    code: error.code,
    url: req.url,
    method: req.method,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    userId: req.user?.id
  });

  // Default error response
  let statusCode = error.statusCode || 500;
  let message = error.message || 'Internal server error';
  let code = error.code || 'INTERNAL_ERROR';

  // Handle specific error types
  if (error.name === 'ValidationError') {
    statusCode = 400;
    code = 'VALIDATION_ERROR';
    message = 'Invalid input data provided';
  } else if (error.name === 'CastError') {
    statusCode = 400;
    code = 'INVALID_ID';
    message = 'Invalid ID format provided';
  } else if (error.name === 'MongoError' || error.name === 'MongoServerError') {
    statusCode = 500;
    code = 'DATABASE_ERROR';
    message = 'Database operation failed';
  } else if (error.name === 'JsonWebTokenError') {
    statusCode = 401;
    code = 'TOKEN_INVALID';
    message = 'Invalid authentication token';
  } else if (error.name === 'TokenExpiredError') {
    statusCode = 401;
    code = 'TOKEN_EXPIRED';
    message = 'Authentication token has expired';
  }

  // PostgreSQL specific errors
  if (error.code === '23505') { // Unique constraint violation
    statusCode = 409;
    code = 'DUPLICATE_ENTRY';
    message = 'A record with this information already exists';
  } else if (error.code === '23503') { // Foreign key constraint violation
    statusCode = 400;
    code = 'REFERENCE_ERROR';
    message = 'Referenced record does not exist';
  } else if (error.code === '23502') { // Not null constraint violation
    statusCode = 400;
    code = 'MISSING_REQUIRED_FIELD';
    message = 'Required field is missing';
  }

  // Don't expose internal error details in production
  if (process.env.NODE_ENV === 'production' && statusCode === 500) {
    message = 'An unexpected error occurred. Please try again later.';
  }

  // Send error response
  res.status(statusCode).json({
    error: message,
    code,
    timestamp: new Date().toISOString(),
    ...(process.env.NODE_ENV === 'development' && {
      stack: error.stack,
      details: error
    })
  });
};

// Create custom error class
export class AppError extends Error {
  statusCode: number;
  code: string;
  isOperational: boolean;

  constructor(message: string, statusCode: number, code: string) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

// Common error creators
export const createValidationError = (message: string) => 
  new AppError(message, 400, 'VALIDATION_ERROR');

export const createNotFoundError = (resource: string) => 
  new AppError(`${resource} not found`, 404, 'NOT_FOUND');

export const createUnauthorizedError = (message = 'Authentication required') => 
  new AppError(message, 401, 'UNAUTHORIZED');

export const createForbiddenError = (message = 'Access denied') => 
  new AppError(message, 403, 'FORBIDDEN');

export const createConflictError = (message: string) => 
  new AppError(message, 409, 'CONFLICT');

export const createInternalError = (message = 'Internal server error') => 
  new AppError(message, 500, 'INTERNAL_ERROR');