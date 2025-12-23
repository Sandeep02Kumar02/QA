/**
 * Rate Limiting Middleware Factory
 * 
 * Provides preconfigured rate limiters for different endpoint types to protect
 * API endpoints from DoS and brute force attacks using express-rate-limit.
 * 
 * Security Features:
 * - IP-based request throttling
 * - Draft-8 RateLimit headers for client feedback
 * - HTTP 429 responses when limits exceeded
 * - Multiple limiter profiles for different security requirements
 * - Factory function for custom rate limiters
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
 * Custom response handler for rate limit exceeded events
 * Returns a JSON response with rate limit information
 * 
 * @param {object} req - Express request object
 * @param {object} res - Express response object
 * @param {string} type - Type of rate limiter (general, auth, public)
 */
const handleRateLimitExceeded = (req, res, type = 'general') => {
  const retryAfter = Math.ceil((req.rateLimit.resetTime - Date.now()) / 1000);
  
  res.status(429).json({
    success: false,
    message: 'Too many requests, please try again later.',
    error: 'RATE_LIMIT_EXCEEDED',
    type: type,
    retryAfter: retryAfter > 0 ? retryAfter : 1,
    limit: req.rateLimit.limit,
    remaining: req.rateLimit.remaining,
    resetTime: new Date(req.rateLimit.resetTime).toISOString()
  });
};

/**
 * General Rate Limiter
 * 
 * Standard API rate limiter for most endpoints.
 * Configured for 100 requests per 15-minute window in production,
 * or higher limits in development for easier testing.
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
  handler: (req, res) => handleRateLimitExceeded(req, res, 'general')
});

/**
 * Authentication Rate Limiter
 * 
 * Stricter rate limiter for authentication endpoints to prevent brute force attacks.
 * Configured for 5 requests per 15-minute window to significantly limit
 * credential stuffing and password guessing attempts.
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
  handler: (req, res) => {
    const retryAfter = Math.ceil((req.rateLimit.resetTime - Date.now()) / 1000);
    
    res.status(429).json({
      success: false,
      message: 'Too many authentication attempts. Please try again later.',
      error: 'AUTH_RATE_LIMIT_EXCEEDED',
      type: 'authentication',
      retryAfter: retryAfter > 0 ? retryAfter : 1,
      suggestion: 'If you forgot your password, please use the password reset feature.',
      resetTime: new Date(req.rateLimit.resetTime).toISOString()
    });
  }
});

/**
 * Public Endpoint Rate Limiter
 * 
 * Moderate rate limiter for public-facing endpoints.
 * Configured for 30 requests per minute to balance accessibility
 * with protection against automated abuse.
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
  handler: (req, res) => {
    const retryAfter = Math.ceil((req.rateLimit.resetTime - Date.now()) / 1000);
    
    res.status(429).json({
      success: false,
      message: 'Too many requests from this IP. Please slow down.',
      error: 'PUBLIC_RATE_LIMIT_EXCEEDED',
      type: 'public',
      retryAfter: retryAfter > 0 ? retryAfter : 1,
      resetTime: new Date(req.rateLimit.resetTime).toISOString()
    });
  }
});

/**
 * Custom Rate Limiter Factory
 * 
 * Creates a rate limiter with custom configuration options.
 * Use this when you need a rate limiter with specific settings
 * that don't match the preconfigured limiters.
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
 * @param {string} [options.message='Too many requests'] - Custom error message
 * @param {string} [options.type='custom'] - Limiter type identifier
 * @param {Function} [options.keyGenerator] - Custom function to extract client identifier
 * @param {Function} [options.skip] - Function to skip rate limiting for certain requests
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

  // Build config object - only include skip if provided
  // Note: We don't set a custom keyGenerator to use express-rate-limit's
  // default IPv6-aware implementation
  const config = {
    windowMs,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (req, res) => {
      const retryAfter = Math.ceil((req.rateLimit.resetTime - Date.now()) / 1000);
      
      res.status(429).json({
        success: false,
        message: message,
        error: 'RATE_LIMIT_EXCEEDED',
        type: type,
        retryAfter: retryAfter > 0 ? retryAfter : 1,
        limit: req.rateLimit.limit,
        remaining: req.rateLimit.remaining,
        resetTime: new Date(req.rateLimit.resetTime).toISOString()
      });
    },
    ...restOptions
  };
  
  // Add skip function if provided
  if (customSkip || rateLimitConfig.skip) {
    config.skip = customSkip || rateLimitConfig.skip;
  }

  return rateLimit(config);
};

// Default export for convenience
export default {
  generalLimiter,
  authLimiter,
  publicLimiter,
  createCustomLimiter
};
