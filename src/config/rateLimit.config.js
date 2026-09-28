/**
 * Rate Limiting Configuration Module
 *
 * Provides the option objects for the express-rate-limit limiter profiles that
 * protect API endpoints from brute force attacks, DoS attacks, and abuse. The
 * HTTP 429 envelope each profile sends is built by its limiter in
 * `src/middleware/rateLimiter.js`.
 *
 * Security Features:
 * - Draft-8 RateLimit headers for client feedback; legacy X-RateLimit-* headers disabled
 * - Environment-aware defaults (development vs production)
 * - Multiple limiter profiles for different endpoint types
 * - Client keying by express-rate-limit's default keyGenerator, which handles
 *   IPv6 addresses and honours the Express 'trust proxy' setting (X-Forwarded-For
 *   is parsed only behind a trusted proxy), so no custom keyGenerator is defined
 * - Whitelist capability for trusted sources via RATE_LIMIT_WHITELIST
 *
 * @module config/rateLimit.config
 * @see https://www.npmjs.com/package/express-rate-limit
 */

/**
 * Whether NODE_ENV is exactly 'development', evaluated once at module load.
 * Any other value, including unset and 'test', selects the production limits.
 *
 * @type {boolean}
 */
const isDevelopment = process.env.NODE_ENV === 'development';

/**
 * One minute in milliseconds.
 *
 * @type {number}
 */
const ONE_MINUTE_MS = 60 * 1000;

/**
 * Fifteen minutes in milliseconds.
 *
 * @type {number}
 */
const FIFTEEN_MINUTES_MS = 15 * ONE_MINUTE_MS;

/**
 * Default general window: 1 minute in development for easier testing,
 * 15 minutes otherwise. RATE_LIMIT_WINDOW_MS overrides it.
 *
 * @type {number}
 */
const DEFAULT_WINDOW_MS = isDevelopment ? ONE_MINUTE_MS : FIFTEEN_MINUTES_MS;

/**
 * Default general request limit per window: 1000 in development for easier
 * testing, 100 otherwise. RATE_LIMIT_MAX overrides it.
 *
 * @type {number}
 */
const DEFAULT_LIMIT = isDevelopment ? 1000 : 100;

/**
 * `retryAfter` hint carried by every profile's `message` object.
 *
 * @type {string}
 */
const RETRY_AFTER_HINT = 'See Retry-After header for wait time in seconds';

/**
 * Request paths the skip helper exempts from rate limiting (health checks),
 * compared against `req.path`.
 *
 * @type {string[]}
 */
const HEALTH_CHECK_PATHS = ['/health', '/healthz', '/ready'];

/**
 * Client addresses (`req.ip`) the skip helper exempts in development.
 *
 * @type {string[]}
 */
const LOOPBACK_IPS = ['127.0.0.1', '::1', 'localhost'];

/**
 * Reads an environment variable as a positive base-10 integer.
 *
 * @param {string} name - Environment variable name
 * @param {number} fallback - Value used when the variable is unset, empty,
 *   non-numeric, zero, or negative
 * @returns {number} The `parseInt` result when it is greater than 0, otherwise `fallback`
 *
 * @example
 * // RATE_LIMIT_MAX=250 -> 250; RATE_LIMIT_MAX=abc or 0 -> 100
 * readPositiveIntEnv('RATE_LIMIT_MAX', 100);
 */
const readPositiveIntEnv = (name, fallback) => {
  const parsed = parseInt(process.env[name], 10);
  // NaN (unset, empty, or non-numeric input) fails the comparison too.
  return parsed > 0 ? parsed : fallback;
};

/**
 * Skip helper that exempts a request from rate limiting.
 *
 * A request is skipped when its path is a health check path, when its client
 * IP is a loopback address in development, or when its client IP is listed
 * in RATE_LIMIT_WHITELIST (comma-separated, entries trimmed, read on every
 * call). The client IP is Express's `req.ip`, which handles IPv6 and the
 * 'trust proxy' setting. It is read only when an IP check can apply
 * (development, or a non-empty RATE_LIMIT_WHITELIST).
 *
 * @param {object} req - Express request object
 * @returns {boolean} True to skip rate limiting, false to apply it
 */
const skip = (req) => {
  if (HEALTH_CHECK_PATHS.includes(req.path)) {
    return true;
  }

  if (isDevelopment && LOOPBACK_IPS.includes(req.ip)) {
    return true;
  }

  const whitelist = process.env.RATE_LIMIT_WHITELIST;
  if (!whitelist) {
    return false;
  }
  return whitelist.split(',').map((ip) => ip.trim()).includes(req.ip);
};

/**
 * General API Rate Limiter Configuration
 *
 * Options for `generalLimiter`, the standard limiter for API endpoints:
 * 100 requests per 15-minute window in production, or 1000 requests per
 * 1-minute window in development. Window and limit are read once at module
 * load and accept positive integers only.
 *
 * `message` is the response express-rate-limit's default handler would send;
 * the limiters in `src/middleware/rateLimiter.js` supply their own `handler`,
 * so it is not the envelope they return.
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
 * @property {object} message - Default-handler response for rate-limited requests
 * @property {Function} skip - Exempts health checks, development loopback clients, and whitelisted IPs
 */
export const rateLimitConfig = {
  windowMs: readPositiveIntEnv('RATE_LIMIT_WINDOW_MS', DEFAULT_WINDOW_MS),
  limit: readPositiveIntEnv('RATE_LIMIT_MAX', DEFAULT_LIMIT),
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    message: 'Too many requests',
    error: 'RATE_LIMIT_EXCEEDED',
    type: 'general',
    retryAfter: RETRY_AFTER_HINT
  },
  skip
};

/**
 * Authentication Endpoint Rate Limiter Configuration
 *
 * Options for `authLimiter`: stricter limits for login, password reset, and
 * registration endpoints. 5 requests per 15-minute window in production
 * (50 in development); the long window significantly limits credential
 * stuffing and brute force attempts.
 *
 * @type {object}
 * @property {number} windowMs - 15 minutes (900000ms)
 * @property {number} limit - 5 requests maximum (50 in development)
 * @property {string} standardHeaders - RateLimit header standard ('draft-8')
 * @property {boolean} legacyHeaders - Disable legacy headers
 * @property {object} message - Default-handler response for rate-limited auth requests
 */
export const authLimiterConfig = {
  windowMs: FIFTEEN_MINUTES_MS,
  limit: isDevelopment ? 50 : 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    message: 'Too many authentication attempts. Please try again later.',
    error: 'AUTH_RATE_LIMIT_EXCEEDED',
    type: 'authentication',
    retryAfter: RETRY_AFTER_HINT,
    suggestion: 'If you forgot your password, please use the password reset feature.'
  }
};

/**
 * Public Endpoint Rate Limiter Configuration
 *
 * Options for `publicLimiter`: moderate limits for public-facing endpoints
 * that don't require authentication. 30 requests per 1-minute window in
 * production (300 in development); the short window allows quick recovery
 * while still preventing automated abuse.
 *
 * @type {object}
 * @property {number} windowMs - 1 minute (60000ms)
 * @property {number} limit - 30 requests maximum (300 in development)
 * @property {string} standardHeaders - RateLimit header standard ('draft-8')
 * @property {boolean} legacyHeaders - Disable legacy headers
 * @property {object} message - Default-handler response for rate-limited public requests
 */
export const publicLimiterConfig = {
  windowMs: ONE_MINUTE_MS,
  limit: isDevelopment ? 300 : 30,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    message: 'Too many requests from this IP. Please slow down.',
    error: 'PUBLIC_RATE_LIMIT_EXCEEDED',
    type: 'public',
    retryAfter: RETRY_AFTER_HINT
  }
};
