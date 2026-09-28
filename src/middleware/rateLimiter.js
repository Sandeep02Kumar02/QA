/**
 * Rate Limiting Middleware Factory
 *
 * Provides preconfigured limiters for different endpoint types, plus a factory
 * for custom limiters, that protect API endpoints from DoS and brute force
 * attacks using express-rate-limit. With the handler this module supplies and
 * a store that reports `resetTime` (as the default MemoryStore does), a limiter
 * answers an exceeded limit with an HTTP 429 JSON envelope built by
 * `createRateLimitHandler`: a shared base of `success`, `message`, `error`,
 * `type`, `retryAfter`, and `resetTime`, plus profile-specific fields placed
 * between `retryAfter` and `resetTime`. `generalLimiter` and
 * `createCustomLimiter` limiters add `limit` and `remaining`, `authLimiter`
 * adds `suggestion`, and `publicLimiter` adds neither. A `handler` passed to
 * `createCustomLimiter` replaces this envelope, and a store that reports no
 * `resetTime` sends the request to the error-handling middleware instead (see
 * `createRateLimitHandler`).
 *
 * Security Features:
 * - IP-based request throttling
 * - Draft-8 RateLimit headers for client feedback
 * - HTTP 429 responses when limits exceeded
 * - Multiple limiter profiles for different security requirements
 * - Factory function for custom limiters
 *
 * @module middleware/rateLimiter
 * @see https://www.npmjs.com/package/express-rate-limit
 */

import { rateLimit } from 'express-rate-limit';
import {
  rateLimitConfig,
  authLimiterConfig,
  publicLimiterConfig
} from '../config/rateLimit.config.js';

/**
 * Builds a limiter `handler` that responds with the HTTP 429 JSON envelope.
 *
 * The envelope fields, in order, are `success` (always false), `message`,
 * `error`, `type`, `retryAfter` (whole seconds until the window resets, at
 * least 1), the optional profile fields, and `resetTime` (ISO 8601). The
 * optional fields are `limit` and `remaining` from `req.rateLimit` when
 * `includeQuota` is true, and `suggestion` when one is given.
 *
 * The limiter's store must report a `resetTime` from `increment`, as the
 * default MemoryStore does. For a store that reports none, `retryAfter` falls
 * back to 1, but converting `resetTime` throws a RangeError before the
 * envelope is sent. express-rate-limit forwards that error to `next(error)`,
 * so the error-handling middleware answers instead of this handler (HTTP 500
 * from `errorHandler` in this application).
 *
 * @param {object} envelope - Profile-specific envelope fields; any other property is ignored
 * @param {string} envelope.message - Human-readable explanation
 * @param {string} envelope.error - Machine-readable error code
 * @param {string} envelope.type - Limiter profile identifier
 * @param {boolean} [envelope.includeQuota=false] - Whether to add `limit` and `remaining`
 * @param {string} [envelope.suggestion] - Remediation hint added as `suggestion`
 * @returns {Function} express-rate-limit handler with signature (req, res)
 *
 * @example
 * // Envelope fields from a profile config's `message` object, as authLimiter
 * // and publicLimiter use; that object's `retryAfter` hint is ignored.
 * rateLimit({
 *   ...publicLimiterConfig,
 *   handler: createRateLimitHandler(publicLimiterConfig.message)
 * });
 */
const createRateLimitHandler = ({ message, error, type, includeQuota = false, suggestion }) => (req, res) => {
  const info = req.rateLimit;
  const retryAfter = Math.ceil((info.resetTime - Date.now()) / 1000);

  res.status(429).json({
    success: false,
    message,
    error,
    type,
    // A ternary rather than Math.max so a NaN retryAfter also becomes 1. A
    // store without resetTime still fails: the resetTime conversion below
    // throws a RangeError.
    retryAfter: retryAfter > 0 ? retryAfter : 1,
    ...(includeQuota ? { limit: info.limit, remaining: info.remaining } : {}),
    ...(suggestion ? { suggestion } : {}),
    resetTime: new Date(info.resetTime).toISOString()
  });
};

/**
 * General Rate Limiter
 *
 * Standard API limiter for most endpoints, built from `rateLimitConfig`.
 * Configured for 100 requests per 15-minute window in production,
 * or higher limits in development for easier testing. Its 429 envelope
 * includes `limit` and `remaining`; its fields are set here because
 * `rateLimitConfig.message` carries different `message` text.
 *
 * @example
 * // Apply to all routes
 * app.use(generalLimiter);
 *
 * // Apply to specific route
 * app.get('/api/data', generalLimiter, dataController.getData);
 *
 * @type {Function} Express middleware
 */
export const generalLimiter = rateLimit({
  ...rateLimitConfig,
  handler: createRateLimitHandler({
    message: 'Too many requests, please try again later.',
    error: 'RATE_LIMIT_EXCEEDED',
    type: 'general',
    includeQuota: true
  })
});

/**
 * Authentication Rate Limiter
 *
 * Stricter limiter for authentication endpoints to prevent brute force attacks,
 * built from `authLimiterConfig`. Configured for 5 requests per 15-minute
 * window in production (50 in development) to significantly limit credential
 * stuffing and password guessing attempts. Its 429 envelope takes `message`,
 * `error`, `type`, and the password-reset `suggestion` from
 * `authLimiterConfig.message`.
 *
 * Use this on:
 * - /auth/login
 * - /auth/register
 * - /auth/forgot-password
 * - /auth/reset-password
 *
 * @example
 * app.post('/auth/login', authLimiter, authController.login);
 * app.post('/auth/register', authLimiter, authController.register);
 *
 * @type {Function} Express middleware
 */
export const authLimiter = rateLimit({
  ...authLimiterConfig,
  handler: createRateLimitHandler(authLimiterConfig.message)
});

/**
 * Public Endpoint Rate Limiter
 *
 * Moderate limiter for public-facing endpoints, built from
 * `publicLimiterConfig`. Configured for 30 requests per minute in production
 * (300 in development) to balance accessibility with protection against
 * automated abuse. Its 429 envelope takes `message`, `error`, and `type` from
 * `publicLimiterConfig.message`.
 *
 * Use this on:
 * - Health check endpoints
 * - Public API routes
 * - Documentation endpoints
 *
 * @example
 * app.get('/api/public/info', publicLimiter, infoController.getInfo);
 *
 * @type {Function} Express middleware
 */
export const publicLimiter = rateLimit({
  ...publicLimiterConfig,
  handler: createRateLimitHandler(publicLimiterConfig.message)
});

/**
 * Custom Rate Limiter Factory
 *
 * Creates a limiter with custom configuration options. Use this when you need
 * a limiter with specific settings that don't match the preconfigured limiters.
 * Unless `handler` is overridden, its 429 envelope has the general limiter's
 * shape, with the caller's `message` and `type`.
 *
 * Any other express-rate-limit option (for example `keyGenerator` or `store`)
 * is passed through and overrides the defaults set here, including `handler`.
 * No keyGenerator is set by default, so express-rate-limit's IPv6-aware one
 * applies. Unless `handler` is also overridden, a passed `store` must report a
 * `resetTime` from `increment`, as the default MemoryStore does; for a store
 * that reports none, the 429 handler throws a RangeError while building the
 * envelope and the request is answered by the error-handling middleware
 * instead (see `createRateLimitHandler`).
 *
 * @example
 * // Create a limiter with custom settings
 * const customLimiter = createCustomLimiter({
 *   windowMs: 5 * 60 * 1000, // 5 minutes
 *   limit: 20, // 20 requests per window
 *   message: 'Custom rate limit exceeded'
 * });
 *
 * app.get('/api/special', customLimiter, specialController.handle);
 *
 * @param {object} options - Rate limit configuration options
 * @param {number} [options.windowMs=900000] - Time window in milliseconds (default: 15 minutes)
 * @param {number} [options.limit=100] - Maximum requests per window
 * @param {string} [options.message='Too many requests'] - `message` field of the 429 envelope
 * @param {string} [options.type='custom'] - `type` field of the 429 envelope
 * @param {Function} [options.keyGenerator] - Custom function to extract client identifier
 * @param {Function} [options.skip] - Function to skip rate limiting for certain requests;
 *   when omitted or falsy, the general limiter's skip helper is used
 * @returns {Function} Express middleware function
 */
export const createCustomLimiter = (options = {}) => {
  const {
    windowMs = 15 * 60 * 1000,
    limit = 100,
    message = 'Too many requests',
    type = 'custom',
    skip: customSkip,
    ...restOptions
  } = options;

  return rateLimit({
    windowMs,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: createRateLimitHandler({ message, error: 'RATE_LIMIT_EXCEEDED', type, includeQuota: true }),
    ...restOptions,
    skip: customSkip || rateLimitConfig.skip
  });
};

export default {
  generalLimiter,
  authLimiter,
  publicLimiter,
  createCustomLimiter
};
