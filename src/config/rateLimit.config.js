/**
 * Rate Limiting Configuration Module
 * 
 * Provides configuration objects for express-rate-limit middleware to protect
 * API endpoints from brute force attacks, DoS attacks, and abuse.
 * 
 * Security Features:
 * - Draft-8 RateLimit headers for client feedback
 * - Environment-aware defaults (development vs production)
 * - Multiple rate limit profiles for different endpoint types
 * - Custom IP extraction for proxy environments
 * - Whitelist capability for trusted sources
 * 
 * @module config/rateLimit.config
 * @see https://www.npmjs.com/package/express-rate-limit
 */

/**
 * Determines if the application is running in development mode
 * @type {boolean}
 */
const isDevelopment = process.env.NODE_ENV === 'development';

/**
 * Default window duration in milliseconds
 * Development: 1 minute for easier testing
 * Production: 15 minutes for standard protection
 * Can be overridden via RATE_LIMIT_WINDOW_MS environment variable
 * @type {number}
 */
const DEFAULT_WINDOW_MS = isDevelopment ? 60 * 1000 : 15 * 60 * 1000;

/**
 * Default request limit per window
 * Development: 1000 requests for easier testing
 * Production: 100 requests for protection
 * Can be overridden via RATE_LIMIT_MAX environment variable
 * @type {number}
 */
const DEFAULT_LIMIT = isDevelopment ? 1000 : 100;

/**
 * Parses window duration from environment variable
 * Falls back to default based on environment
 * @returns {number} Window duration in milliseconds
 */
const getWindowMs = () => {
  const envValue = process.env.RATE_LIMIT_WINDOW_MS;
  if (envValue) {
    const parsed = parseInt(envValue, 10);
    if (!isNaN(parsed) && parsed > 0) {
      return parsed;
    }
  }
  return DEFAULT_WINDOW_MS;
};

/**
 * Parses request limit from environment variable
 * Falls back to default based on environment
 * @returns {number} Maximum requests per window
 */
const getLimit = () => {
  const envValue = process.env.RATE_LIMIT_MAX;
  if (envValue) {
    const parsed = parseInt(envValue, 10);
    if (!isNaN(parsed) && parsed > 0) {
      return parsed;
    }
  }
  return DEFAULT_LIMIT;
};

/**
 * Custom key generator function for extracting client IP address
 * Handles various proxy configurations and forwarded headers
 * 
 * @param {object} req - Express request object
 * @returns {string} Client IP address for rate limiting
 */
const keyGenerator = (req) => {
  // Check for forwarded IP (when behind a proxy/load balancer)
  // TRUST_PROXY must be enabled in Express for this to work securely
  const forwardedFor = req.headers['x-forwarded-for'];
  if (forwardedFor) {
    // x-forwarded-for may contain multiple IPs, take the first (client IP)
    const ips = forwardedFor.split(',').map(ip => ip.trim());
    return ips[0];
  }
  
  // Check for real IP header (used by some proxies like Nginx)
  const realIp = req.headers['x-real-ip'];
  if (realIp) {
    return realIp;
  }
  
  // Fall back to direct connection IP
  return req.ip || req.connection?.remoteAddress || 'unknown';
};

/**
 * Skip function to whitelist certain requests from rate limiting
 * Can be used to whitelist health checks, internal services, or trusted IPs
 * 
 * @param {object} req - Express request object
 * @returns {boolean} True to skip rate limiting, false to apply it
 */
const skip = (req) => {
  // Skip health check endpoints to prevent monitoring issues
  if (req.path === '/health' || req.path === '/healthz' || req.path === '/ready') {
    return true;
  }
  
  // Skip requests from localhost in development mode
  if (isDevelopment) {
    const clientIp = keyGenerator(req);
    if (clientIp === '127.0.0.1' || clientIp === '::1' || clientIp === 'localhost') {
      return true;
    }
  }
  
  // Check for whitelisted IPs from environment variable
  const whitelistedIps = process.env.RATE_LIMIT_WHITELIST;
  if (whitelistedIps) {
    const whitelist = whitelistedIps.split(',').map(ip => ip.trim());
    const clientIp = keyGenerator(req);
    if (whitelist.includes(clientIp)) {
      return true;
    }
  }
  
  return false;
};

/**
 * Creates a standardized rate limit message response
 * 
 * @param {string} type - The type of rate limiter (general, auth, public)
 * @returns {object} Message configuration for rate limit responses
 */
const createRateLimitMessage = (type = 'general') => ({
  message: 'Too many requests',
  error: 'RATE_LIMIT_EXCEEDED',
  type: type,
  retryAfter: 'See Retry-After header for wait time in seconds'
});

/**
 * General API Rate Limiter Configuration
 * 
 * Default rate limiting settings for standard API endpoints.
 * Configured for 100 requests per 15-minute window in production,
 * or 1000 requests per 1-minute window in development.
 * 
 * Environment Variables:
 * - RATE_LIMIT_WINDOW_MS: Window duration in milliseconds
 * - RATE_LIMIT_MAX: Maximum requests per window
 * - RATE_LIMIT_WHITELIST: Comma-separated list of whitelisted IPs
 * 
 * @type {object}
 * @property {number} windowMs - Time window in milliseconds
 * @property {number} limit - Maximum requests per window
 * @property {string} standardHeaders - RateLimit header standard ('draft-8')
 * @property {boolean} legacyHeaders - Disable legacy X-RateLimit-* headers
 * @property {object} message - Custom response for rate-limited requests
 * @property {Function} keyGenerator - Function to extract client identifier
 * @property {Function} skip - Function to whitelist certain requests
 */
export const rateLimitConfig = {
  /**
   * Time window for rate limiting in milliseconds
   * Default: 15 minutes (production) or 1 minute (development)
   */
  windowMs: getWindowMs(),
  
  /**
   * Maximum number of requests allowed within the window
   * Default: 100 (production) or 1000 (development)
   */
  limit: getLimit(),
  
  /**
   * Use draft-8 standard RateLimit headers
   * Provides RateLimit-Limit, RateLimit-Remaining, RateLimit-Reset headers
   */
  standardHeaders: 'draft-8',
  
  /**
   * Disable legacy X-RateLimit-* headers
   * These headers are non-standard and deprecated
   */
  legacyHeaders: false,
  
  /**
   * Custom JSON response when rate limit is exceeded
   * Returns HTTP 429 Too Many Requests
   */
  message: createRateLimitMessage('general'),
  
  /**
   * Custom function to extract client identifier for rate limiting
   * Handles proxy environments and forwarded headers
   */
  keyGenerator: keyGenerator,
  
  /**
   * Function to skip rate limiting for certain requests
   * Whitelists health checks and optionally localhost in development
   */
  skip: skip
};

/**
 * Authentication Endpoint Rate Limiter Configuration
 * 
 * Stricter rate limiting for authentication-related endpoints to prevent
 * brute force attacks on login, password reset, and registration endpoints.
 * 
 * Settings: 5 requests per 15-minute window
 * This significantly limits credential stuffing and brute force attempts.
 * 
 * @type {object}
 * @property {number} windowMs - 15 minutes (900000ms)
 * @property {number} limit - 5 requests maximum
 * @property {string} standardHeaders - RateLimit header standard ('draft-8')
 * @property {boolean} legacyHeaders - Disable legacy headers
 * @property {object} message - Custom response for rate-limited auth requests
 */
export const authLimiterConfig = {
  /**
   * Time window for authentication rate limiting: 15 minutes
   * Longer window to effectively prevent brute force attacks
   */
  windowMs: 15 * 60 * 1000,
  
  /**
   * Very strict limit of 5 requests per window
   * Prevents credential stuffing and brute force attacks
   */
  limit: isDevelopment ? 50 : 5,
  
  /**
   * Use draft-8 standard RateLimit headers
   */
  standardHeaders: 'draft-8',
  
  /**
   * Disable legacy X-RateLimit-* headers
   */
  legacyHeaders: false,
  
  /**
   * Custom response for rate-limited authentication attempts
   * Provides clear feedback about the security measure
   */
  message: {
    message: 'Too many authentication attempts. Please try again later.',
    error: 'AUTH_RATE_LIMIT_EXCEEDED',
    type: 'authentication',
    retryAfter: 'See Retry-After header for wait time in seconds',
    suggestion: 'If you forgot your password, please use the password reset feature.'
  }
};

/**
 * Public Endpoint Rate Limiter Configuration
 * 
 * Moderate rate limiting for public-facing endpoints that don't require
 * authentication. Provides DoS prevention while allowing reasonable access.
 * 
 * Settings: 30 requests per 1-minute window
 * Balances accessibility with protection against automated abuse.
 * 
 * @type {object}
 * @property {number} windowMs - 1 minute (60000ms)
 * @property {number} limit - 30 requests maximum
 * @property {string} standardHeaders - RateLimit header standard ('draft-8')
 * @property {boolean} legacyHeaders - Disable legacy headers
 * @property {object} message - Custom response for rate-limited public requests
 */
export const publicLimiterConfig = {
  /**
   * Time window for public endpoint rate limiting: 1 minute
   * Shorter window for quicker recovery while still preventing abuse
   */
  windowMs: 60 * 1000,
  
  /**
   * Moderate limit of 30 requests per minute
   * Allows legitimate usage while preventing DoS attacks
   */
  limit: isDevelopment ? 300 : 30,
  
  /**
   * Use draft-8 standard RateLimit headers
   */
  standardHeaders: 'draft-8',
  
  /**
   * Disable legacy X-RateLimit-* headers
   */
  legacyHeaders: false,
  
  /**
   * Custom response for rate-limited public endpoint requests
   */
  message: {
    message: 'Too many requests from this IP. Please slow down.',
    error: 'PUBLIC_RATE_LIMIT_EXCEEDED',
    type: 'public',
    retryAfter: 'See Retry-After header for wait time in seconds'
  }
};
