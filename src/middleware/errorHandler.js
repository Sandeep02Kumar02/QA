/**
 * Centralized Error Handling Middleware
 *
 * Logs every error server-side in full and answers with a JSON error envelope.
 * Outside production, an error of no recognized category is answered with its
 * own message, name and stack; production responses never include a stack trace
 * but are only partly sanitized (see "Production exposure" below).
 *
 * Security Features:
 * - No stack traces in production responses
 * - In production, errors outside the validation, rate-limit, CORS and operational
 *   categories get the status reason phrase or a generic message instead of their own
 * - Status normalization: codes outside 100–599 become 500, and in production every
 *   5xx becomes 500
 * - Full error details logged server-side for debugging
 * - Handles validation, rate limiting, CORS, and operational errors
 * - Consistent JSON error response format, except for a status that coerces to NaN
 *   (see `resolveStatusCode`)
 *
 * Production exposure: normalization changes only the HTTP status, never the body.
 * In every environment, production included, the first matching
 * `formatErrorResponse` rule passes these caller-controlled values through:
 * - rule 2 (`errors` array): that array, and `message` when non-empty
 * - rule 3 (rate limit): `message` when non-empty; `error` is always
 *   'RATE_LIMIT_EXCEEDED', never the error's own `code`
 * - rule 5 (operational: `createError`, `notFoundHandler`): `message` as is, and
 *   `code` when truthy
 * - rule 6 (error with a status): `code` when truthy
 * An error matched by an earlier rule never reaches a later one, so, for
 * example, an operational error whose message mentions CORS gets the fixed CORS
 * envelope. Never put secrets or internal details in these properties.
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
 * In production a code without an entry falls back to 'An error occurred'.
 * Outside production a phrase is used only when `err.message` is empty, and a
 * code without an entry then leaves `message` undefined, so the key is omitted
 * from the JSON body.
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
 * Neither property is validated: `err.status` is returned when truthy, otherwise
 * `err.statusCode` as it is (`undefined`, `null`, `0`, a string or any other
 * value), so callers cannot assume a number.
 *
 * @param {Error} err - The error object
 * @returns {*} The truthy `status`, otherwise the raw `statusCode`
 */
const getErrorStatus = (err) => err.status || err.statusCode;

/**
 * Formats the error response based on error type and environment.
 *
 * Every envelope's keys start with `success`, `message`, `timestamp`, `path` and
 * `method`, in that order. The first matching rule decides the rest:
 * 1. express-validator result (`err.array()`): `message: 'Validation failed'` and `errors`
 * 2. `err.errors` array: `message` (default 'Validation failed') and `errors`
 * 3. Rate limit (`status` or `statusCode` 429, or `type: 'rate_limit'`): `message` (default 'Too many requests'),
 *    `error: 'RATE_LIMIT_EXCEEDED'` and `retryAfter`
 * 4. Message mentioning CORS (any case): `message: 'Cross-Origin Request Blocked'` and `error: 'CORS_ERROR'`
 * 5. Operational error (`isOperational`): `err.message` with no default, and `error: err.code || 'OPERATIONAL_ERROR'`
 * 6. Error with a status: in production the `HTTP_STATUS_TEXT` phrase (or 'An error occurred'), otherwise
 *    `err.message` or, when that is empty, the phrase, which is undefined for a status without an entry;
 *    `error: err.code || 'HTTP_<status>'`
 * 7. Non-production: `err.message` (or the base message), `error: err.name || 'Error'` and `stack`
 * 8. Production: the base envelope with its generic message
 *
 * Rules 1–5 build the same envelope in every environment, production included; only rules 6–8
 * depend on it.
 *
 * JSON serialization drops keys whose value is `undefined`, so a listed key can be absent from the
 * body: `message` under rule 5 when `err.message` is undefined (e.g. a plain object passed to `next`)
 * and under rule 6 outside production when `err.message` is empty and the status has no phrase
 * (e.g. 418); `errors` under rule 1 when `err.array()` returns undefined; `retryAfter` under rule 3
 * when `err.retryAfter` is unset; and `stack` under rule 7 when the error has none.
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
 * status line does not reveal which server failure occurred.
 *
 * This normalizes the status only. The body comes from `formatErrorResponse`,
 * whose first matching rule may pass the error's own `message` or `code`
 * through in production too (see "Production exposure" in the module
 * description), whatever status is picked here.
 *
 * The error's status is not type-checked. The range checks compare it after
 * numeric coercion, so a truthy non-number they do not reject is returned
 * unchanged: a numeric string such as '404', which Express 4 accepts with a
 * deprecation warning, or a value that coerces to NaN such as 'abc' or `{}`,
 * which fails every comparison. Node rejects a NaN-coercing status when the
 * response is written, so Express's default handler answers with its own 500
 * page instead of the JSON envelope. In production a string coercing to
 * 500–599 still becomes the number 500.
 *
 * @param {Error} err - The error object
 * @returns {*} The response status code: a number in 100–599 when the error's
 *   status is a number or absent, otherwise possibly the unvalidated non-number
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
 * - No stack traces in production responses. Production replaces the message
 *   only of errors outside the validation, rate-limit, CORS and operational
 *   categories; the rule that matches first may still pass the error's own
 *   `message` or truthy `code` through (see "Production exposure" in the module
 *   description)
 * - HTTP status normalization via `resolveStatusCode`, which never alters the body
 * - Consistent JSON error format, except for a status that coerces to NaN (see
 *   `resolveStatusCode`)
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
const errorHandler = (err, req, res, next) => {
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
 * It forwards an operational 404 error without a `code`, carrying the message
 * `Route not found: <METHOD> <originalUrl>`. The error handler answers with
 * `error: 'OPERATIONAL_ERROR'` and that message, unless the message contains
 * 'cors' in any case, which the path or query string can supply (e.g.
 * `GET /api/cors`). The earlier CORS rule then sends the fixed CORS envelope
 * (`error: 'CORS_ERROR'`, message 'Cross-Origin Request Blocked'), and the
 * status stays 404 (see the rule precedence note in the module description).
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
 * Production is no exception: only the HTTP status is normalized there (every
 * 5xx becomes 500), while `message` and `code` reach the client unchanged, so
 * neither may carry secrets or internal details.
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
