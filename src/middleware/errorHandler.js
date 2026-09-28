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
 * @see https://expressjs.com/en/guide/error-handling.html
 */

/**
 * Determines if the application is running in production mode.
 * Read once, when the module is loaded.
 *
 * @type {boolean}
 */
const isProduction = process.env.NODE_ENV === 'production';

/**
 * Reason phrases for the HTTP status codes that error envelopes name.
 * Codes without an entry fall back to a generic message.
 *
 * @type {Object<number, string>}
 */
const HTTP_STATUS_TEXT = {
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

/**
 * Reads the HTTP status an error carries, preferring `status` over `statusCode`.
 *
 * @param {Error} err - The error object
 * @returns {number|undefined} The status code, or a falsy value when neither property is set
 */
const getErrorStatus = (err) => err.status || err.statusCode;

/**
 * Formats the error response based on error type and environment.
 *
 * Every envelope starts with `success`, `message`, `timestamp`, `path` and
 * `method`. The first matching rule decides the rest:
 * 1. express-validator result (`err.array()`): `message: 'Validation failed'` and `errors`
 * 2. `err.errors` array: `message` (default 'Validation failed') and `errors`
 * 3. Rate limit (`status` or `statusCode` 429, or `type: 'rate_limit'`): `message` (default 'Too many requests'),
 *    `error: 'RATE_LIMIT_EXCEEDED'` and `retryAfter`
 * 4. Message mentioning CORS (any case): `message: 'Cross-Origin Request Blocked'` and `error: 'CORS_ERROR'`
 * 5. Operational error (`isOperational`): `err.message` and `error: err.code || 'OPERATIONAL_ERROR'`
 * 6. Error with a status: in production the `HTTP_STATUS_TEXT` phrase (or 'An error occurred'), otherwise
 *    `err.message` (or the phrase); `error: err.code || 'HTTP_<status>'`
 * 7. Non-production: `err.message` (or the base message), `error: err.name || 'Error'` and `stack`
 * 8. Production: the base envelope with its generic message
 *
 * Rules 1, 2 and 6 read the tested property in the guard (rules 1 and 2 test truthiness and type
 * with separate reads) and again when building the envelope. These reads are deliberately separate:
 * merging them changes the envelope for errors whose `array`, `errors`, `status` or `statusCode`
 * is a getter, including exposing `err.message` in production.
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

  if (err.array && typeof err.array === 'function') {
    return {
      ...baseResponse,
      message: 'Validation failed',
      errors: err.array()
    };
  }

  if (err.errors && Array.isArray(err.errors)) {
    return {
      ...baseResponse,
      message: err.message || 'Validation failed',
      errors: err.errors
    };
  }

  if (err.status === 429 || err.statusCode === 429 || err.type === 'rate_limit') {
    return {
      ...baseResponse,
      message: err.message || 'Too many requests',
      error: 'RATE_LIMIT_EXCEEDED',
      retryAfter: err.retryAfter
    };
  }

  if (err.message && err.message.toLowerCase().includes('cors')) {
    return {
      ...baseResponse,
      message: 'Cross-Origin Request Blocked',
      error: 'CORS_ERROR'
    };
  }

  if (err.isOperational) {
    return {
      ...baseResponse,
      message: err.message,
      error: err.code || 'OPERATIONAL_ERROR'
    };
  }

  if (getErrorStatus(err)) {
    const status = getErrorStatus(err);
    return {
      ...baseResponse,
      message: isProduction ? (HTTP_STATUS_TEXT[status] || 'An error occurred') : (err.message || HTTP_STATUS_TEXT[status]),
      error: err.code || `HTTP_${status}`
    };
  }

  if (!isProduction) {
    return {
      ...baseResponse,
      message: err.message || 'An unexpected error occurred',
      error: err.name || 'Error',
      stack: err.stack
    };
  }

  return baseResponse;
};

/**
 * Logs error details for debugging and security auditing.
 *
 * Makes a single `console.error` call in every environment: the `[ERROR]` tag
 * followed by the record below as pretty-printed JSON, so monitoring systems
 * reading stderr receive the full error and request context.
 *
 * @param {Error} err - The error object
 * @param {object} req - Express request object
 * @returns {void}
 */
const logError = (err, req) => {
  const errorLog = {
    timestamp: new Date().toISOString(),
    error: {
      name: err.name,
      message: err.message,
      stack: err.stack,
      code: err.code,
      status: getErrorStatus(err)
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

  console.error('[ERROR]', JSON.stringify(errorLog, null, 2));
};

/**
 * Picks the HTTP status code for an error response.
 *
 * Starts from the error's own status (500 when it has none), replaces codes
 * outside 100–599 with 500, and in production reports every 5xx as 500 so the
 * exact server failure is not disclosed.
 *
 * @param {Error} err - The error object
 * @returns {number} The response status code
 */
const resolveStatusCode = (err) => {
  const statusCode = getErrorStatus(err) || 500;
  const outOfRange = statusCode < 100 || statusCode > 599;

  return outOfRange || (isProduction && statusCode >= 500) ? 500 : statusCode;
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
 * The error is logged first; the envelope is built before the status is set on
 * the response.
 *
 * @example
 * // Register as last middleware
 * app.use(errorHandler);
 *
 * @param {Error} err - The error object
 * @param {object} req - Express request object
 * @param {object} res - Express response object
 * @param {Function} next - Express next function; unused, but Express only treats middleware that declares four parameters as an error handler
 * @returns {void}
 */
const errorHandler = (err, req, res, next) => { // eslint-disable-line no-unused-vars
  logError(err, req);

  const statusCode = resolveStatusCode(err);

  res.setHeader('Content-Type', 'application/json');
  // Express sets X-Powered-By unless the app disables it, so strip it for every app using this handler.
  res.removeHeader('X-Powered-By');

  const errorResponse = formatErrorResponse(err, req);
  res.status(statusCode).json(errorResponse);
};

/**
 * Not Found Error Handler
 *
 * Middleware to handle 404 errors for routes that don't exist.
 * Should be registered after all route handlers but before the error handler.
 *
 * It forwards an operational 404 error without a `code`, so the error handler
 * responds with `error: 'OPERATIONAL_ERROR'` and the message
 * `Route not found: <METHOD> <originalUrl>`.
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
 * @returns {void}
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
 * A rejected promise is passed to `next`, which routes it to the error handler.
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
 * Creates an operational error with status code.
 *
 * The error handler reports an operational error's own message and `code`
 * (or `OPERATIONAL_ERROR`) in every environment, unless an earlier
 * `formatErrorResponse` rule (validation, rate limit, CORS) matches first.
 *
 * @example
 * throw createError(400, 'Invalid input data');
 * throw createError(404, 'Resource not found');
 *
 * @param {number} status - HTTP status code
 * @param {string} message - Error message
 * @param {string} [code=null] - Optional error code, set on the error only when truthy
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

export default errorHandler;
