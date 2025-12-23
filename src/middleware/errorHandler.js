/**
 * Centralized Error Handling Middleware
 * 
 * Provides security-conscious error responses that prevent sensitive information
 * leakage in production while providing detailed debugging information in development.
 * 
 * Security Features:
 * - Generic error messages in production to prevent information disclosure
 * - Full error details logged server-side for debugging
 * - Handles validation, rate limiting, CORS, and operational errors
 * - Consistent JSON error response format
 * 
 * @module middleware/errorHandler
 */

/**
 * Determines if the application is running in production mode
 * @type {boolean}
 */
const isProduction = process.env.NODE_ENV === 'production';

/**
 * Formats the error response based on error type and environment
 * 
 * @param {Error} err - The error object
 * @param {object} req - Express request object
 * @returns {object} Formatted error response object
 */
const formatErrorResponse = (err, req) => {
  const baseResponse = {
    success: false,
    message: 'An unexpected error occurred',
    timestamp: new Date().toISOString(),
    path: req.path,
    method: req.method
  };

  // Handle validation errors from express-validator
  if (err.array && typeof err.array === 'function') {
    return {
      ...baseResponse,
      message: 'Validation failed',
      errors: err.array()
    };
  }

  // Handle validation errors with errors array
  if (err.errors && Array.isArray(err.errors)) {
    return {
      ...baseResponse,
      message: err.message || 'Validation failed',
      errors: err.errors
    };
  }

  // Handle rate limit errors
  if (err.status === 429 || err.statusCode === 429 || err.type === 'rate_limit') {
    return {
      ...baseResponse,
      message: err.message || 'Too many requests',
      error: 'RATE_LIMIT_EXCEEDED',
      retryAfter: err.retryAfter
    };
  }

  // Handle CORS errors
  if (err.message && err.message.toLowerCase().includes('cors')) {
    return {
      ...baseResponse,
      message: 'Cross-Origin Request Blocked',
      error: 'CORS_ERROR'
    };
  }

  // Handle operational/known errors
  if (err.isOperational) {
    return {
      ...baseResponse,
      message: err.message,
      error: err.code || 'OPERATIONAL_ERROR'
    };
  }

  // Handle specific HTTP errors
  if (err.status || err.statusCode) {
    const status = err.status || err.statusCode;
    const httpErrors = {
      400: 'Bad Request',
      401: 'Unauthorized',
      403: 'Forbidden',
      404: 'Not Found',
      405: 'Method Not Allowed',
      408: 'Request Timeout',
      409: 'Conflict',
      422: 'Unprocessable Entity',
      500: 'Internal Server Error',
      502: 'Bad Gateway',
      503: 'Service Unavailable'
    };

    return {
      ...baseResponse,
      message: isProduction ? (httpErrors[status] || 'An error occurred') : (err.message || httpErrors[status]),
      error: err.code || `HTTP_${status}`
    };
  }

  // In development, include more details
  if (!isProduction) {
    return {
      ...baseResponse,
      message: err.message || 'An unexpected error occurred',
      error: err.name || 'Error',
      stack: err.stack
    };
  }

  // Default production error response (sanitized)
  return baseResponse;
};

/**
 * Logs error details for debugging and security auditing
 * 
 * @param {Error} err - The error object
 * @param {object} req - Express request object
 */
const logError = (err, req) => {
  const errorLog = {
    timestamp: new Date().toISOString(),
    error: {
      name: err.name,
      message: err.message,
      stack: err.stack,
      code: err.code,
      status: err.status || err.statusCode
    },
    request: {
      method: req.method,
      url: req.originalUrl || req.url,
      path: req.path,
      query: req.query,
      ip: req.ip || req.connection?.remoteAddress,
      userAgent: req.headers['user-agent'],
      contentType: req.headers['content-type'],
      origin: req.headers.origin
    }
  };

  // In production, log to error stream for monitoring systems
  console.error('[ERROR]', JSON.stringify(errorLog, null, 2));
};

/**
 * Centralized Error Handler Middleware
 * 
 * Express error handling middleware that processes all errors in the application.
 * Must be registered LAST in the middleware stack to catch all errors.
 * 
 * Features:
 * - Security-conscious responses (no stack traces or internal details in production)
 * - Consistent JSON error format
 * - Comprehensive error logging
 * - Support for various error types (validation, rate limit, CORS, operational)
 * 
 * @example
 * // Register as last middleware
 * app.use(errorHandler);
 * 
 * @param {Error} err - The error object
 * @param {object} req - Express request object
 * @param {object} res - Express response object
 * @param {Function} next - Express next function
 */
const errorHandler = (err, req, res, next) => {
  // Log error for debugging and auditing
  logError(err, req);

  // Determine HTTP status code
  let statusCode = err.status || err.statusCode || 500;
  
  // Ensure status code is valid
  if (statusCode < 100 || statusCode > 599) {
    statusCode = 500;
  }

  // Prevent information leakage for 5xx errors in production
  if (isProduction && statusCode >= 500) {
    statusCode = 500;
  }

  // Set response headers
  res.setHeader('Content-Type', 'application/json');
  
  // Remove potentially sensitive headers
  res.removeHeader('X-Powered-By');

  // Format and send error response
  const errorResponse = formatErrorResponse(err, req);

  // Send response
  res.status(statusCode).json(errorResponse);
};

/**
 * Not Found Error Handler
 * 
 * Middleware to handle 404 errors for routes that don't exist.
 * Should be registered after all route handlers but before the error handler.
 * 
 * @example
 * // Register after routes, before error handler
 * app.use('/api', routes);
 * app.use(notFoundHandler);
 * app.use(errorHandler);
 * 
 * @param {object} req - Express request object
 * @param {object} res - Express response object
 * @param {Function} next - Express next function
 */
export const notFoundHandler = (req, res, next) => {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  error.status = 404;
  error.isOperational = true;
  next(error);
};

/**
 * Async Handler Wrapper
 * 
 * Wraps async route handlers to automatically catch and forward errors.
 * Eliminates the need for try-catch blocks in every async handler.
 * 
 * @example
 * // Wrap async route handlers
 * app.get('/api/data', asyncHandler(async (req, res) => {
 *   const data = await fetchData();
 *   res.json(data);
 * }));
 * 
 * @param {Function} fn - Async route handler function
 * @returns {Function} Wrapped handler that catches errors
 */
export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

/**
 * Creates an operational error with status code
 * 
 * @example
 * throw createError(400, 'Invalid input data');
 * throw createError(404, 'Resource not found');
 * 
 * @param {number} status - HTTP status code
 * @param {string} message - Error message
 * @param {string} [code] - Optional error code
 * @returns {Error} Error object with status and isOperational flag
 */
export const createError = (status, message, code = null) => {
  const error = new Error(message);
  error.status = status;
  error.isOperational = true;
  if (code) {
    error.code = code;
  }
  return error;
};

// Default export
export default errorHandler;
