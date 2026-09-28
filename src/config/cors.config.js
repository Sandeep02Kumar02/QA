/**
 * CORS Configuration Module
 *
 * Provides Cross-Origin Resource Sharing (CORS) middleware configuration for
 * the Express application. Implements environment-aware origin validation,
 * configurable allowed methods, headers, and preflight caching.
 *
 * Security Features:
 * - Environment-configurable origin allowlist via CORS_ALLOWED_ORIGINS
 * - Strict origin validation in production
 * - Flexible localhost support in development
 * - Credentials support for authenticated requests
 * - Preflight request caching for performance
 *
 * @module config/cors.config
 * @see {@link https://www.npmjs.com/package/cors} - cors middleware documentation
 */

/**
 * Determines whether the origin policy runs in development mode.
 * True unless NODE_ENV is 'production', so unset, 'test', and any other value
 * count as development. Evaluated on every call.
 *
 * @returns {boolean} True unless NODE_ENV is 'production'
 */
const isDevelopment = () => process.env.NODE_ENV !== 'production';

/**
 * Default allowed origins for development environment.
 * In development they are always allowed, after any CORS_ALLOWED_ORIGINS
 * entries; production never uses them.
 *
 * Includes common local development server ports:
 * - localhost:3000 - Express server default
 * - localhost:5173 - Vite dev server default
 * - localhost:5174 - Vite alternate port
 * - localhost:8080 - Common alternative port
 * - 127.0.0.1 variants for all above ports
 *
 * @type {string[]}
 */
const DEFAULT_DEV_ORIGINS = [
  'http://localhost:3000',
  'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:8080',
  'http://127.0.0.1:3000',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:5174',
  'http://127.0.0.1:8080'
];

/**
 * Matches any http or https origin on localhost or 127.0.0.1, with or without
 * a port. Allowed in development to cover dynamically assigned ports.
 *
 * @type {RegExp}
 */
const LOCALHOST_ORIGIN_PATTERN = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

/**
 * Parses the CORS_ALLOWED_ORIGINS environment variable into an array of allowed origins.
 * The environment variable should contain a comma-separated list of origins.
 *
 * @returns {string[]} Allowed origin URLs, trimmed of whitespace, with empty entries dropped
 *
 * @example
 * // Environment variable: CORS_ALLOWED_ORIGINS=https://example.com,https://app.example.com
 * // Returns: ['https://example.com', 'https://app.example.com']
 */
const parseAllowedOrigins = () => (process.env.CORS_ALLOWED_ORIGINS ?? '')
  .split(',')
  .map((origin) => origin.trim())
  .filter((origin) => origin.length > 0);

/**
 * Gets the complete list of allowed origins based on environment and configuration.
 *
 * In development mode:
 * - Returns configured origins followed by the default development origins,
 *   without duplicates
 *
 * In production mode:
 * - Returns only explicitly configured origins from CORS_ALLOWED_ORIGINS
 * - Empty configuration results in blocking all cross-origin requests
 *
 * @returns {string[]} Array of all allowed origin URLs
 */
export const getAllowedOrigins = () => {
  const configuredOrigins = parseAllowedOrigins();

  // A Set drops duplicates while keeping first-seen order.
  return isDevelopment()
    ? [...new Set([...configuredOrigins, ...DEFAULT_DEV_ORIGINS])]
    : configuredOrigins;
};

/**
 * Checks whether a specific origin is allowed. This is the single origin
 * policy: the cors middleware applies it through `originValidator`, and it
 * can be called directly for custom validation or logging.
 *
 * Validation Logic:
 * 1. Requests without an origin (same-origin requests, non-browser clients such
 *    as curl or Postman, server-to-server calls) are allowed for API usability;
 *    this is safe because CORS is a browser-enforced mechanism
 * 2. Origins returned by `getAllowedOrigins` are allowed
 * 3. In development, any origin matching LOCALHOST_ORIGIN_PATTERN is allowed
 * 4. All other origins are rejected
 *
 * @param {string|undefined} origin - The origin URL to check
 * @returns {boolean} True if the origin is allowed
 *
 * @example
 * import { isOriginAllowed } from './cors.config.js';
 * if (isOriginAllowed('https://example.com')) {
 *   console.log('Origin is allowlisted');
 * }
 */
export const isOriginAllowed = (origin) => {
  if (!origin) {
    return true;
  }
  if (getAllowedOrigins().includes(origin)) {
    return true;
  }
  return isDevelopment() && LOCALHOST_ORIGIN_PATTERN.test(origin);
};

/**
 * Origin validation callback function for CORS middleware.
 *
 * The cors middleware calls it for each incoming request. It allows the origin
 * when `isOriginAllowed` does; otherwise it passes an Error whose message
 * mentions CORS, which `errorHandler` reports as a CORS_ERROR.
 *
 * @param {string|undefined} origin - The origin of the incoming request
 * @param {Function} callback - Callback function with signature (error, allowOrigin)
 * @returns {*} The callback's return value
 *
 * @example
 * // Allowed origin
 * originValidator('https://example.com', callback);
 * // callback(null, true) is called
 *
 * @example
 * // Blocked origin
 * originValidator('https://malicious-site.com', callback);
 * // callback(new Error("Origin 'https://malicious-site.com' is not allowed by CORS policy"), false) is called
 */
const originValidator = (origin, callback) => {
  if (isOriginAllowed(origin)) {
    return callback(null, true);
  }
  return callback(new Error(`Origin '${origin}' is not allowed by CORS policy`), false);
};

/**
 * CORS middleware configuration options.
 *
 * This configuration object is passed directly to the cors middleware
 * to configure Cross-Origin Resource Sharing behavior for the application.
 *
 * Security Considerations:
 * - origin: Uses dynamic validation function for flexible, secure origin checking;
 *   a function is required because credentials rule out the '*' wildcard
 * - methods: Restricts to standard REST methods only; the middleware answers
 *   OPTIONS preflight requests itself
 * - allowedHeaders: Limits to essential headers for API communication
 *   (Content-Type for JSON bodies, Authorization for Bearer tokens)
 * - credentials: Enabled to support authenticated requests with cookies,
 *   Authorization headers, and TLS client certificates
 * - maxAge: Caches preflight responses for 24 hours to reduce OPTIONS request overhead
 * - optionsSuccessStatus: 200 instead of 204 for legacy browsers that mishandle 204 No Content
 *
 * @type {Object}
 * @property {Function} origin - Dynamic origin validation function
 * @property {string[]} methods - Array of allowed HTTP methods
 * @property {string[]} allowedHeaders - Array of allowed request headers
 * @property {boolean} credentials - Whether to allow credentials (cookies, auth headers)
 * @property {number} maxAge - Preflight response cache duration in seconds
 * @property {number} optionsSuccessStatus - HTTP status for successful OPTIONS requests
 *
 * @see {@link https://expressjs.com/en/resources/middleware/cors.html} - Express CORS docs
 */
export const corsOptions = {
  origin: originValidator,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
  maxAge: 86400,
  optionsSuccessStatus: 200
};

/**
 * Utility function to get the current list of allowed origins.
 * Useful for debugging and logging purposes; same result as `getAllowedOrigins`.
 *
 * @returns {string[]} Array of currently allowed origin URLs
 *
 * @example
 * import { getConfiguredOrigins, getAllowedOrigins } from './cors.config.js';
 * console.log('Allowed origins:', getConfiguredOrigins());
 */
export const getConfiguredOrigins = () => getAllowedOrigins();
