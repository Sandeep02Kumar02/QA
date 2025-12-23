/**
 * CORS Configuration Module
 * 
 * Provides Cross-Origin Resource Sharing (CORS) middleware configuration for
 * the Express application. Implements environment-aware origin validation,
 * configurable allowed methods, headers, and preflight caching.
 * 
 * Security Features:
 * - Environment-configurable origin whitelist via CORS_ALLOWED_ORIGINS
 * - Strict origin validation in production
 * - Flexible localhost support in development
 * - Credentials support for authenticated requests
 * - Preflight request caching for performance
 * 
 * @module config/cors.config
 * @see {@link https://www.npmjs.com/package/cors} - cors middleware documentation
 */

/**
 * Determines if the current environment is development mode.
 * Checks NODE_ENV environment variable, defaulting to development if not set.
 * 
 * @returns {boolean} True if running in development mode
 */
const isDevelopment = () => {
  return process.env.NODE_ENV !== 'production';
};

/**
 * Default allowed origins for development environment.
 * These origins are permitted when CORS_ALLOWED_ORIGINS is not configured
 * and the application is running in development mode.
 * 
 * Includes common local development server ports:
 * - localhost:3000 - Express server default
 * - localhost:5173 - Vite dev server default
 * - localhost:5174 - Vite alternate port
 * - localhost:8080 - Common alternative port
 * - 127.0.0.1 variants for all above ports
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
 * Parses the CORS_ALLOWED_ORIGINS environment variable into an array of allowed origins.
 * The environment variable should contain a comma-separated list of origins.
 * 
 * @returns {string[]} Array of allowed origin URLs, trimmed of whitespace
 * 
 * @example
 * // Environment variable: CORS_ALLOWED_ORIGINS=https://example.com,https://app.example.com
 * // Returns: ['https://example.com', 'https://app.example.com']
 */
const parseAllowedOrigins = () => {
  const envOrigins = process.env.CORS_ALLOWED_ORIGINS;
  
  if (!envOrigins || envOrigins.trim() === '') {
    return [];
  }
  
  return envOrigins
    .split(',')
    .map(origin => origin.trim())
    .filter(origin => origin.length > 0);
};

/**
 * Gets the complete list of allowed origins based on environment and configuration.
 * 
 * In development mode:
 * - Returns configured origins plus default development origins
 * - Allows localhost and 127.0.0.1 on common development ports
 * 
 * In production mode:
 * - Returns only explicitly configured origins from CORS_ALLOWED_ORIGINS
 * - Empty configuration results in blocking all cross-origin requests
 * 
 * @returns {string[]} Array of all allowed origin URLs
 */
const getAllowedOrigins = () => {
  const configuredOrigins = parseAllowedOrigins();
  
  if (isDevelopment()) {
    // In development, combine configured origins with defaults
    // Use Set to avoid duplicates
    const allOrigins = new Set([...configuredOrigins, ...DEFAULT_DEV_ORIGINS]);
    return Array.from(allOrigins);
  }
  
  // In production, only use explicitly configured origins
  return configuredOrigins;
};

/**
 * Origin validation callback function for CORS middleware.
 * 
 * This function is called by the cors middleware for each incoming request
 * to determine if the request's origin should be allowed.
 * 
 * Validation Logic:
 * 1. Requests without an origin header (same-origin, server-to-server, Postman, etc.)
 *    are allowed by default for API usability
 * 2. Origins in the whitelist are allowed
 * 3. All other origins are rejected with a CORS error
 * 
 * @param {string|undefined} origin - The origin of the incoming request
 * @param {Function} callback - Callback function with signature (error, allowOrigin)
 * 
 * @example
 * // Allowed origin
 * originValidator('https://example.com', callback);
 * // callback(null, true) is called
 * 
 * @example
 * // Blocked origin
 * originValidator('https://malicious-site.com', callback);
 * // callback(new Error('Not allowed by CORS')) is called
 */
const originValidator = (origin, callback) => {
  const allowedOrigins = getAllowedOrigins();
  
  // Allow requests with no origin (same-origin requests, non-browser clients,
  // server-to-server communication, mobile apps, Postman, curl, etc.)
  // This is safe because CORS is a browser-enforced security mechanism
  if (!origin) {
    return callback(null, true);
  }
  
  // Check if the origin is in the allowed list
  if (allowedOrigins.includes(origin)) {
    return callback(null, true);
  }
  
  // In development mode, also allow any localhost origin for flexibility
  // This handles cases like dynamically assigned ports
  if (isDevelopment()) {
    const localhostPattern = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
    if (localhostPattern.test(origin)) {
      return callback(null, true);
    }
  }
  
  // Origin not in whitelist - reject the request
  const errorMessage = `Origin '${origin}' is not allowed by CORS policy`;
  return callback(new Error(errorMessage), false);
};

/**
 * CORS middleware configuration options.
 * 
 * This configuration object is passed directly to the cors middleware
 * to configure Cross-Origin Resource Sharing behavior for the application.
 * 
 * Security Considerations:
 * - origin: Uses dynamic validation function for flexible, secure origin checking
 * - methods: Restricts to standard REST methods only
 * - allowedHeaders: Limits to essential headers for API communication
 * - credentials: Enabled to support authenticated requests with cookies/tokens
 * - maxAge: Caches preflight responses to reduce OPTIONS request overhead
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
  /**
   * Origin validation function.
   * Determines which origins are allowed to make cross-origin requests.
   * Uses the originValidator function for dynamic whitelist checking.
   */
  origin: originValidator,
  
  /**
   * Allowed HTTP methods for cross-origin requests.
   * Includes standard REST API methods: GET, POST, PUT, DELETE, PATCH.
   * OPTIONS is handled automatically by the CORS middleware for preflight.
   */
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  
  /**
   * Allowed request headers for cross-origin requests.
   * - Content-Type: Required for JSON API requests
   * - Authorization: Required for Bearer token authentication
   * Additional headers can be added here if needed by the API.
   */
  allowedHeaders: ['Content-Type', 'Authorization'],
  
  /**
   * Enable credentials support.
   * When true, allows cross-origin requests to include:
   * - Cookies
   * - Authorization headers
   * - TLS client certificates
   * 
   * Important: When credentials is true, origin cannot be '*'
   * (wildcard), which is why we use a validation function.
   */
  credentials: true,
  
  /**
   * Preflight cache duration in seconds (24 hours).
   * Browser caches the preflight OPTIONS response for this duration,
   * reducing the number of preflight requests needed.
   * 86400 seconds = 24 hours
   */
  maxAge: 86400,
  
  /**
   * HTTP status code for successful OPTIONS requests.
   * 200 is used instead of 204 for better compatibility with
   * legacy browsers that may have issues with 204 No Content.
   */
  optionsSuccessStatus: 200
};

/**
 * Utility function to get the current list of allowed origins.
 * Useful for debugging and logging purposes.
 * 
 * @returns {string[]} Array of currently allowed origin URLs
 * 
 * @example
 * import { getConfiguredOrigins, getAllowedOrigins } from './cors.config.js';
 * console.log('Allowed origins:', getConfiguredOrigins());
 */
export const getConfiguredOrigins = () => {
  return getAllowedOrigins();
};

/**
 * Exported version of getAllowedOrigins for external use.
 * Returns all allowed origins based on current environment.
 * 
 * @returns {string[]} Array of allowed origin URLs
 */
export { getAllowedOrigins };

/**
 * Utility function to check if a specific origin is allowed.
 * Can be used for custom validation or logging purposes.
 * 
 * @param {string} origin - The origin URL to check
 * @returns {boolean} True if the origin is allowed
 * 
 * @example
 * import { isOriginAllowed } from './cors.config.js';
 * if (isOriginAllowed('https://example.com')) {
 *   console.log('Origin is whitelisted');
 * }
 */
export const isOriginAllowed = (origin) => {
  if (!origin) {
    return true; // No origin means same-origin or non-browser client
  }
  
  const allowedOrigins = getAllowedOrigins();
  
  if (allowedOrigins.includes(origin)) {
    return true;
  }
  
  // Check localhost pattern in development
  if (isDevelopment()) {
    const localhostPattern = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
    return localhostPattern.test(origin);
  }
  
  return false;
};
