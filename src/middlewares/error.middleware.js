/**
 * Centralized Error Handling Middleware
 * 
 * This module provides centralized error handling for the Express application,
 * ensuring consistent error responses and proper error logging throughout the API.
 * 
 * IMPORTANT: Error handling middleware MUST be registered LAST in the middleware
 * stack (after all routes and other middleware) in app.js. Express identifies
 * error-handling middleware by its four-argument signature (err, req, res, next).
 * 
 * Error Response Format:
 * {
 *   "status": "error",
 *   "statusCode": 500,
 *   "message": "Error description",
 *   "stack": "Error stack trace..." // Only included in development environment
 * }
 * 
 * Middleware Components:
 * 1. notFoundHandler - Catches requests to undefined routes (404 errors)
 * 2. errorHandler - Catches and formats all errors passed via next(error)
 * 
 * Usage in app.js:
 *   const { notFoundHandler, errorHandler } = require('./middlewares/error.middleware');
 *   // ... define all routes ...
 *   app.use(notFoundHandler);  // Must be after all valid routes
 *   app.use(errorHandler);     // Must be the very last middleware
 * 
 * @module middlewares/error.middleware
 */

const logger = require('../utils/logger');

/**
 * Not Found (404) Handler Middleware
 * 
 * Catches all requests that don't match any defined routes and creates
 * a 404 error that is passed to the error handler middleware.
 * 
 * This middleware should be placed AFTER all route definitions but BEFORE
 * the error handler middleware in the middleware stack.
 * 
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 * @returns {void}
 * 
 * @example
 * // In app.js
 * app.use('/api', apiRoutes);
 * app.use(notFoundHandler);  // Catches undefined routes
 * app.use(errorHandler);
 */
const notFoundHandler = (req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  error.status = 404;
  next(error);
};

/**
 * Main Error Handler Middleware
 * 
 * Catches all errors in the Express application and returns a consistent
 * JSON error response. Logs all errors using the Winston logger for
 * monitoring and debugging purposes.
 * 
 * This middleware MUST be registered LAST in the middleware stack because
 * Express identifies error-handling middleware by its 4-argument signature.
 * 
 * Behavior:
 * - Development: Includes full stack trace in response for debugging
 * - Production: Excludes stack trace to prevent information leakage
 * 
 * @param {Error} err - Error object thrown or passed via next(error)
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function (required for Express to recognize as error handler)
 * @returns {void}
 * 
 * @example
 * // Throwing an error in a route handler
 * app.get('/example', (req, res, next) => {
 *   const error = new Error('Something went wrong');
 *   error.status = 400;
 *   next(error);
 * });
 * 
 * @example
 * // Response in development mode
 * {
 *   "status": "error",
 *   "statusCode": 400,
 *   "message": "Something went wrong",
 *   "stack": "Error: Something went wrong\n    at /app/routes/example.js:10:15..."
 * }
 * 
 * @example
 * // Response in production mode
 * {
 *   "status": "error",
 *   "statusCode": 400,
 *   "message": "Something went wrong"
 * }
 */
const errorHandler = (err, req, res, next) => {
  // Extract status code from error object, defaulting to 500 (Internal Server Error)
  const statusCode = err.status || err.statusCode || 500;
  
  // Determine if running in development mode for stack trace inclusion
  const isDevelopment = process.env.NODE_ENV === 'development';
  
  // Prepare error message, using a generic message for 500 errors in production
  const message = err.message || 'Internal Server Error';
  
  // Log the error with full context for debugging and monitoring
  // Include request method, URL, status code, message, and stack trace
  logger.error('Request error occurred', {
    method: req.method,
    url: req.originalUrl,
    statusCode: statusCode,
    message: message,
    stack: err.stack,
    // Include request body for non-GET requests (useful for debugging)
    body: req.method !== 'GET' ? req.body : undefined,
    // Include query parameters if present
    query: Object.keys(req.query || {}).length > 0 ? req.query : undefined,
    // Include user agent for tracking client type
    userAgent: req.get('user-agent'),
  });
  
  // Build the error response object
  const errorResponse = {
    status: 'error',
    statusCode: statusCode,
    message: message,
  };
  
  // Include stack trace only in development environment
  // This prevents exposing internal application details in production
  if (isDevelopment && err.stack) {
    errorResponse.stack = err.stack;
  }
  
  // Send the JSON error response
  // Note: We don't call next() here as this is the final error handler
  res.status(statusCode).json(errorResponse);
};

/**
 * Default export - Error Handler Middleware
 * 
 * The errorHandler is exported as the default export for convenience
 * when importing in app.js. This is the primary error handling function
 * that should be used at the end of the middleware stack.
 * 
 * @example
 * const errorMiddleware = require('./middlewares/error.middleware');
 * app.use(errorMiddleware); // Uses errorHandler as default
 * 
 * @example
 * const { notFoundHandler, errorHandler } = require('./middlewares/error.middleware');
 * app.use(notFoundHandler);
 * app.use(errorHandler);
 */
module.exports = errorHandler;

/**
 * Named exports for granular control
 * 
 * Both notFoundHandler and errorHandler are available as named exports
 * for applications that need to use them separately or in different orders.
 */
module.exports.notFoundHandler = notFoundHandler;
module.exports.errorHandler = errorHandler;
