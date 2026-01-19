/**
 * Error Handling Middleware
 * 
 * Centralized error handling for the Express application.
 * Provides consistent error responses and logging across all routes.
 * 
 * IMPORTANT: This middleware MUST be registered LAST in the middleware
 * stack (after all routes) to catch errors from the entire request pipeline.
 * 
 * Features:
 * - Catches all errors and formats consistent JSON responses
 * - Logs errors with full context using Winston
 * - Shows stack traces only in development mode
 * - Handles 404 Not Found errors
 * 
 * Error Response Format:
 * {
 *   "status": "error",
 *   "statusCode": 500,
 *   "message": "Error message",
 *   "stack": "..." // Only in development
 * }
 * 
 * @module middlewares/error.middleware
 */

'use strict';

const logger = require('../utils/logger');

/**
 * Check if running in development mode
 */
const isDevelopment = process.env.NODE_ENV === 'development';

/**
 * 404 Not Found Handler
 * 
 * Catches requests that don't match any defined routes and creates
 * a 404 error to be handled by the main error handler.
 * 
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
const notFoundHandler = (req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  error.status = 404;
  next(error);
};

/**
 * Main Error Handler
 * 
 * Catches all errors from the application and returns consistent
 * JSON error responses. Logs error details using Winston.
 * 
 * Express identifies this as an error handler by the 4-parameter signature.
 * 
 * @param {Error} err - Error object
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function (required for signature)
 */
const errorHandler = (err, req, res, next) => {
  // Determine status code
  const statusCode = err.status || err.statusCode || 500;
  
  // Determine error message
  const message = err.message || 'Internal Server Error';
  
  // Log the error with context
  logger.error('Error occurred', {
    statusCode,
    message,
    method: req.method,
    url: req.originalUrl,
    stack: err.stack,
    userAgent: req.get('User-Agent'),
    ip: req.ip
  });
  
  // Build error response
  const errorResponse = {
    status: 'error',
    statusCode,
    message
  };
  
  // Include stack trace only in development
  if (isDevelopment && err.stack) {
    errorResponse.stack = err.stack;
  }
  
  // Send JSON error response
  res.status(statusCode).json(errorResponse);
};

/**
 * Combined error middleware export
 * Includes both 404 handler and main error handler
 */
module.exports = {
  notFoundHandler,
  errorHandler
};
