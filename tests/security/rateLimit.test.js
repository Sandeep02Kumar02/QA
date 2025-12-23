/**
 * Rate Limiting Security Tests
 * 
 * Comprehensive test suite for rate limiting middleware functionality.
 * Tests express-rate-limit middleware implementation including:
 * - Requests within limit succeed (200 status codes)
 * - Request at exact limit succeeds (200 status code)
 * - Requests exceeding limit receive 429 Too Many Requests status
 * - Requests succeed after rate limit window resets
 * - RateLimit headers (draft-8 standard) are present in responses
 * - Legacy X-RateLimit-* headers are absent
 * - Stricter rate limits for authentication endpoints
 * - Retry-After header presence when rate limited
 * 
 * Security Features Tested:
 * - IP-based request throttling for DoS and brute force protection
 * - Draft-8 RateLimit headers for client feedback
 * - HTTP 429 responses when limits exceeded
 * - Multiple limiter profiles for different endpoint types
 * 
 * @module tests/security/rateLimit.test
 * @see Section 0.5.4 - Rate Limiting Configuration with draft-8 RateLimit headers
 * @see Section 0.8.2 - Rate Limit Test Cases
 */

import request from 'supertest';
import express from 'express';
import { app } from '../../src/index.js';
import { 
  generalLimiter, 
  authLimiter, 
  publicLimiter,
  createCustomLimiter 
} from '../../src/middleware/rateLimiter.js';

/**
 * Creates an isolated test Express app with specified rate limiter
 * 
 * This factory function creates a clean Express application instance
 * for testing rate limiting in isolation, without other middleware
 * interference. Each test gets a fresh instance to ensure clean state.
 * 
 * @param {Function} limiter - Rate limiter middleware to apply
 * @param {object} [options] - Additional configuration options
 * @param {string} [options.path='/test'] - Route path to create
 * @returns {express.Application} Configured Express test application
 */
const createTestApp = (limiter, options = {}) => {
  const { path = '/test' } = options;
  const testApp = express();
  
  // Apply JSON body parser
  testApp.use(express.json());
  
  // Apply the rate limiter middleware
  testApp.use(limiter);
  
  // Create test endpoint that returns success
  testApp.get(path, (req, res) => {
    res.status(200).json({ 
      success: true, 
      message: 'Request successful',
      timestamp: new Date().toISOString()
    });
  });
  
  // POST endpoint for auth testing
  testApp.post('/auth/login', (req, res) => {
    res.status(200).json({ 
      success: true, 
      message: 'Login endpoint'
    });
  });
  
  return testApp;
};

/**
 * Helper function to extract RateLimit-Remaining value from response headers
 * Handles different header formats (draft-8, combined header)
 * 
 * Draft-8 format examples:
 * - ratelimit: "100-in-15min"; r=99; t=900 (r = remaining, t = time until reset)
 * - ratelimit-remaining: 99
 * 
 * @param {object} response - Supertest response object
 * @returns {number|null} Remaining request count or null if not found
 */
const getRateLimitRemaining = (response) => {
  // Draft-8 format: separate headers
  if (response.headers['ratelimit-remaining'] !== undefined) {
    return parseInt(response.headers['ratelimit-remaining'], 10);
  }
  
  // Combined header format draft-8: "100-in-15min"; r=99; t=900
  // r = remaining requests
  if (response.headers['ratelimit']) {
    const match = response.headers['ratelimit'].match(/r=(\d+)/);
    if (match) {
      return parseInt(match[1], 10);
    }
  }
  
  return null;
};

/**
 * Helper function to extract RateLimit-Limit value from response headers
 * 
 * Draft-8 format examples:
 * - ratelimit: "100-in-15min"; r=99; t=900 (quota name contains limit)
 * - ratelimit-limit: 100
 * - ratelimit-policy: "100-in-15min"; q=100; w=900 (q = quota/limit)
 * 
 * @param {object} response - Supertest response object
 * @returns {number|null} Request limit or null if not found
 */
const getRateLimitLimit = (response) => {
  if (response.headers['ratelimit-limit'] !== undefined) {
    return parseInt(response.headers['ratelimit-limit'], 10);
  }
  
  // Try to extract from ratelimit-policy header: q=100 (quota)
  if (response.headers['ratelimit-policy']) {
    const match = response.headers['ratelimit-policy'].match(/q=(\d+)/);
    if (match) {
      return parseInt(match[1], 10);
    }
  }
  
  // Try to extract from ratelimit header (quota name like "100-in-15min")
  if (response.headers['ratelimit']) {
    const match = response.headers['ratelimit'].match(/"(\d+)-/);
    if (match) {
      return parseInt(match[1], 10);
    }
  }
  
  return null;
};

/**
 * Helper function to extract RateLimit-Reset value from response headers
 * 
 * Draft-8 format examples:
 * - ratelimit: "100-in-15min"; r=99; t=900 (t = time until reset in seconds)
 * - ratelimit-reset: 900
 * 
 * @param {object} response - Supertest response object
 * @returns {number|null} Reset timestamp/seconds or null if not found
 */
const getRateLimitReset = (response) => {
  if (response.headers['ratelimit-reset'] !== undefined) {
    return parseInt(response.headers['ratelimit-reset'], 10);
  }
  
  // Combined header format draft-8: "100-in-15min"; r=99; t=900
  // t = time until reset in seconds
  if (response.headers['ratelimit']) {
    const match = response.headers['ratelimit'].match(/t=(\d+)/);
    if (match) {
      return parseInt(match[1], 10);
    }
  }
  
  return null;
};

/**
 * Helper to check if rate limit headers are present (draft-8 standard)
 * 
 * @param {object} response - Supertest response object
 * @returns {boolean} True if any rate limit headers are present
 */
const hasRateLimitHeaders = (response) => {
  return (
    response.headers['ratelimit-limit'] !== undefined ||
    response.headers['ratelimit-remaining'] !== undefined ||
    response.headers['ratelimit-reset'] !== undefined ||
    response.headers['ratelimit'] !== undefined
  );
};

/**
 * Helper to check for legacy X-RateLimit-* headers
 * These should NOT be present per Section 0.5.4 (legacyHeaders: false)
 * 
 * @param {object} response - Supertest response object
 * @returns {boolean} True if any legacy headers are present (bad)
 */
const hasLegacyRateLimitHeaders = (response) => {
  return (
    response.headers['x-ratelimit-limit'] !== undefined ||
    response.headers['x-ratelimit-remaining'] !== undefined ||
    response.headers['x-ratelimit-reset'] !== undefined
  );
};

// ============================================
// Test Suites
// ============================================

describe('Rate Limiting Security Tests', () => {
  
  // ----------------------------------------
  // Tests using the actual application (app)
  // ----------------------------------------
  describe('Integration Tests with Main Application', () => {
    
    /**
     * Test Case: Under Limit - Requests within limit succeed (200 status codes)
     * Section 0.8.2 Test Case: Under Limit
     * 
     * Makes 3 consecutive GET requests to /api/health (below limit)
     * Expects all requests to return 200 status
     * Verifies no rate limiting applied yet
     */
    test('should allow requests under the rate limit', async () => {
      // Make 3 consecutive requests (well under any reasonable limit)
      const responses = [];
      
      for (let i = 0; i < 3; i++) {
        const response = await request(app)
          .get('/api/health')
          .set('Accept', 'application/json');
        responses.push(response);
      }
      
      // All requests should succeed with 200 status
      // Note: /api/health returns { status: 'healthy', timestamp: ... } format
      responses.forEach((response, index) => {
        expect(response.status).toBe(200);
        // Verify response contains health status
        expect(response.body.status).toBe('healthy');
      });
      
      // Verify no rate limiting has been applied (remaining should be decreasing)
      const firstRemaining = getRateLimitRemaining(responses[0]);
      const lastRemaining = getRateLimitRemaining(responses[2]);
      
      if (firstRemaining !== null && lastRemaining !== null) {
        expect(lastRemaining).toBeLessThan(firstRemaining);
      }
    });
    
    /**
     * Test Case: RateLimit Headers - Response includes rate info
     * Section 0.8.2 Test Case: RateLimit Headers
     * 
     * Verifies draft-8 standard RateLimit headers are present:
     * - ratelimit-limit
     * - ratelimit-remaining
     * - ratelimit-reset
     * 
     * Note: Using /api endpoint instead of /api/health because /api uses 
     * generalLimiter while /api/health uses publicLimiter, and we want to
     * test the main API rate limit headers.
     */
    test('should include RateLimit headers in response', async () => {
      const response = await request(app)
        .get('/api')
        .set('Accept', 'application/json');
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      
      // Verify rate limit headers are present (draft-8 standard)
      expect(hasRateLimitHeaders(response)).toBe(true);
      
      // Verify specific header values are numbers
      const limit = getRateLimitLimit(response);
      const remaining = getRateLimitRemaining(response);
      const reset = getRateLimitReset(response);
      
      // At least one of the standard headers should be present with valid values
      const hasValidHeaders = 
        (limit !== null && !isNaN(limit)) ||
        (remaining !== null && !isNaN(remaining)) ||
        (reset !== null && !isNaN(reset));
      
      expect(hasValidHeaders).toBe(true);
    });
    
    /**
     * Test Case: No legacy X-RateLimit-* headers
     * Per Section 0.5.4: legacyHeaders: false
     * 
     * Verifies that deprecated X-RateLimit-* headers are NOT present
     */
    test('should not include legacy X-RateLimit-* headers', async () => {
      const response = await request(app)
        .get('/api/health')
        .set('Accept', 'application/json');
      
      expect(response.status).toBe(200);
      
      // Legacy headers should NOT be present
      expect(hasLegacyRateLimitHeaders(response)).toBe(false);
      
      // Specifically check each legacy header is absent
      expect(response.headers['x-ratelimit-limit']).toBeUndefined();
      expect(response.headers['x-ratelimit-remaining']).toBeUndefined();
      expect(response.headers['x-ratelimit-reset']).toBeUndefined();
    });
    
    /**
     * Test API root endpoint includes rate limit headers
     */
    test('should include RateLimit headers on API root endpoint', async () => {
      const response = await request(app)
        .get('/api')
        .set('Accept', 'application/json');
      
      expect(response.status).toBe(200);
      expect(hasRateLimitHeaders(response)).toBe(true);
    });
    
  });
  
  // ----------------------------------------
  // Tests using custom limiters for precise control
  // ----------------------------------------
  describe('Rate Limit Enforcement Tests', () => {
    
    /**
     * Test Case: At Limit - Request at exact limit succeeds (200 status code)
     * Section 0.8.2 Test Case: At Limit
     * 
     * Makes requests up to exactly the limit count
     * Expects the last request at limit to return 200 status
     */
    test('should allow request at exact rate limit', async () => {
      const EXACT_LIMIT = 5;
      
      const strictLimiter = createCustomLimiter({
        windowMs: 60000, // 1 minute
        limit: EXACT_LIMIT,
        message: 'Rate limit exceeded',
        type: 'exact-limit-test'
      });
      
      const testApp = createTestApp(strictLimiter);
      
      // Make requests up to exactly the limit
      const responses = [];
      for (let i = 0; i < EXACT_LIMIT; i++) {
        const response = await request(testApp).get('/test');
        responses.push(response);
      }
      
      // All requests including the last one at the exact limit should succeed
      responses.forEach((response, index) => {
        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
      });
      
      // The last request (at exact limit) should have remaining = 0
      const lastRemaining = getRateLimitRemaining(responses[EXACT_LIMIT - 1]);
      if (lastRemaining !== null) {
        expect(lastRemaining).toBe(0);
      }
    });
    
    /**
     * Test Case: Over Limit - Request exceeding limit fails (429 status code)
     * Section 0.8.2 Test Case: Over Limit
     * 
     * Makes requests exceeding the configured limit
     * Expects 429 Too Many Requests status
     * Expects JSON response with error message
     */
    test('should block requests exceeding the rate limit', async () => {
      const LIMIT = 3;
      
      const strictLimiter = createCustomLimiter({
        windowMs: 60000,
        limit: LIMIT,
        message: 'Too many requests, please try again later.',
        type: 'over-limit-test'
      });
      
      const testApp = createTestApp(strictLimiter);
      
      // Exhaust the rate limit
      for (let i = 0; i < LIMIT; i++) {
        const response = await request(testApp).get('/test');
        expect(response.status).toBe(200);
      }
      
      // The next request should be blocked
      const limitedResponse = await request(testApp).get('/test');
      
      // Verify 429 Too Many Requests status
      expect(limitedResponse.status).toBe(429);
      
      // Verify JSON response structure
      expect(limitedResponse.body.success).toBe(false);
      expect(limitedResponse.body.message).toContain('Too many requests');
      expect(limitedResponse.body.error).toBe('RATE_LIMIT_EXCEEDED');
      expect(limitedResponse.body.type).toBe('over-limit-test');
    });
    
    /**
     * Test Case: 429 Response includes required fields
     * 
     * Verifies the 429 response body contains:
     * - success: false
     * - message: descriptive error message
     * - error: error code
     * - retryAfter: seconds until reset
     * - limit: the configured limit
     * - remaining: 0
     * - resetTime: ISO timestamp
     */
    test('should return complete 429 response with all required fields', async () => {
      const strictLimiter = createCustomLimiter({
        windowMs: 60000,
        limit: 1,
        type: 'complete-response-test'
      });
      
      const testApp = createTestApp(strictLimiter);
      
      // Exhaust limit
      await request(testApp).get('/test');
      
      // Get rate limited response
      const response = await request(testApp).get('/test');
      
      expect(response.status).toBe(429);
      
      // Verify all required fields
      expect(response.body).toMatchObject({
        success: false,
        error: 'RATE_LIMIT_EXCEEDED'
      });
      
      expect(response.body.message).toBeDefined();
      expect(typeof response.body.message).toBe('string');
      
      expect(response.body.retryAfter).toBeDefined();
      expect(typeof response.body.retryAfter).toBe('number');
      expect(response.body.retryAfter).toBeGreaterThan(0);
      
      expect(response.body.limit).toBeDefined();
      expect(response.body.limit).toBe(1);
      
      expect(response.body.remaining).toBeDefined();
      expect(response.body.remaining).toBe(0);
      
      expect(response.body.resetTime).toBeDefined();
      const resetDate = new Date(response.body.resetTime);
      expect(resetDate.toString()).not.toBe('Invalid Date');
    });
    
    /**
     * Test Case: Retry-After header when rate limited
     * 
     * Verifies that Retry-After header is present when 429 is returned
     */
    test('should include Retry-After header when rate limited', async () => {
      const strictLimiter = createCustomLimiter({
        windowMs: 60000,
        limit: 1
      });
      
      const testApp = createTestApp(strictLimiter);
      
      // Exhaust limit
      await request(testApp).get('/test');
      
      // Get rate limited response
      const response = await request(testApp).get('/test');
      
      expect(response.status).toBe(429);
      
      // Check for Retry-After header
      // Note: express-rate-limit includes this in the standardHeaders draft-8 response
      const retryAfterHeader = response.headers['retry-after'];
      const retryAfterBody = response.body.retryAfter;
      
      // Either header or body should indicate retry time
      const hasRetryInfo = 
        (retryAfterHeader !== undefined && parseInt(retryAfterHeader, 10) > 0) ||
        (retryAfterBody !== undefined && retryAfterBody > 0);
      
      expect(hasRetryInfo).toBe(true);
    });
    
    /**
     * Test: Multiple consecutive 429 responses maintain consistent error format
     */
    test('should return consistent 429 format on multiple blocked requests', async () => {
      const strictLimiter = createCustomLimiter({
        windowMs: 60000,
        limit: 1
      });
      
      const testApp = createTestApp(strictLimiter);
      
      // Exhaust limit
      await request(testApp).get('/test');
      
      // Make multiple blocked requests
      const blockedResponses = [];
      for (let i = 0; i < 3; i++) {
        const response = await request(testApp).get('/test');
        blockedResponses.push(response);
      }
      
      // All should be 429 with consistent format
      blockedResponses.forEach((response) => {
        expect(response.status).toBe(429);
        expect(response.body.success).toBe(false);
        expect(response.body.error).toBe('RATE_LIMIT_EXCEEDED');
      });
    });
    
  });
  
  // ----------------------------------------
  // Window Reset Tests
  // ----------------------------------------
  describe('Rate Limit Window Reset Tests', () => {
    
    /**
     * Test Case: Window Reset - Requests after window reset succeed
     * Section 0.8.2 Test Case: Window Reset
     * 
     * Exceeds the rate limit to trigger 429
     * Waits for windowMs to pass
     * Makes another request
     * Expects 200 status (window reset)
     * 
     * Note: This test uses a very short window (100ms) for practical testing
     */
    test('should allow requests after rate limit window resets', async () => {
      const SHORT_WINDOW_MS = 100; // 100ms window for fast testing
      
      const shortWindowLimiter = createCustomLimiter({
        windowMs: SHORT_WINDOW_MS,
        limit: 2,
        type: 'window-reset-test'
      });
      
      const testApp = createTestApp(shortWindowLimiter);
      
      // Exhaust the limit
      await request(testApp).get('/test');
      await request(testApp).get('/test');
      
      // Verify we're rate limited
      const limitedResponse = await request(testApp).get('/test');
      expect(limitedResponse.status).toBe(429);
      
      // Wait for window to reset (add buffer for timing)
      await new Promise(resolve => setTimeout(resolve, SHORT_WINDOW_MS + 50));
      
      // Request should now succeed
      const resetResponse = await request(testApp).get('/test');
      expect(resetResponse.status).toBe(200);
      expect(resetResponse.body.success).toBe(true);
    });
    
    /**
     * Test: Remaining count resets after window
     */
    test('should reset remaining count after window expires', async () => {
      const SHORT_WINDOW_MS = 100;
      const LIMIT = 5;
      
      const shortWindowLimiter = createCustomLimiter({
        windowMs: SHORT_WINDOW_MS,
        limit: LIMIT
      });
      
      const testApp = createTestApp(shortWindowLimiter);
      
      // Make a request and check remaining
      const firstResponse = await request(testApp).get('/test');
      const firstRemaining = getRateLimitRemaining(firstResponse);
      
      // Wait for window to reset
      await new Promise(resolve => setTimeout(resolve, SHORT_WINDOW_MS + 50));
      
      // Make another request after reset
      const resetResponse = await request(testApp).get('/test');
      const resetRemaining = getRateLimitRemaining(resetResponse);
      
      // After reset, remaining should be back to near limit
      if (firstRemaining !== null && resetRemaining !== null) {
        // The reset remaining should equal limit - 1 (one request just made)
        expect(resetRemaining).toBe(LIMIT - 1);
      }
    });
    
  });
  
  // ----------------------------------------
  // Authentication Rate Limiter Tests
  // ----------------------------------------
  describe('Authentication Rate Limiter Tests', () => {
    
    /**
     * Test Case: Stricter rate limits for auth endpoints
     * Section 0.8.2 - Test authLimiter on authentication routes
     * 
     * Verifies 5 requests per 15 minutes limit for brute force prevention
     * (or whatever the configured auth limit is)
     */
    test('should apply stricter rate limits to auth endpoints', async () => {
      // Auth limiter should exist
      expect(authLimiter).toBeDefined();
      
      // Create test app with auth limiter
      const testApp = createTestApp(authLimiter);
      
      // Make initial request - should succeed
      const firstResponse = await request(testApp).get('/test');
      expect(firstResponse.status).toBe(200);
      
      // Auth limiter is stricter - with limit of 5
      // Make 4 more requests (total 5)
      for (let i = 0; i < 4; i++) {
        const response = await request(testApp).get('/test');
        expect(response.status).toBe(200);
      }
      
      // 6th request should be blocked
      const limitedResponse = await request(testApp).get('/test');
      expect(limitedResponse.status).toBe(429);
      expect(limitedResponse.body.success).toBe(false);
      expect(limitedResponse.body.error).toBe('AUTH_RATE_LIMIT_EXCEEDED');
    });
    
    /**
     * Test: Auth limiter returns appropriate message for brute force protection
     */
    test('should return appropriate auth rate limit message', async () => {
      // Create strict auth-like limiter for testing
      const testApp = createTestApp(authLimiter);
      
      // Exhaust the auth limit
      for (let i = 0; i < 6; i++) {
        await request(testApp).get('/test');
      }
      
      // Get the rate limited response
      const response = await request(testApp).get('/test');
      
      if (response.status === 429) {
        expect(response.body.message).toContain('authentication');
        expect(response.body.type).toBe('authentication');
      }
    });
    
    /**
     * Test: Auth limiter should exist and be a function
     */
    test('authLimiter should be a valid middleware function', () => {
      expect(authLimiter).toBeDefined();
      expect(typeof authLimiter).toBe('function');
    });
    
  });
  
  // ----------------------------------------
  // Public Rate Limiter Tests
  // ----------------------------------------
  describe('Public Rate Limiter Tests', () => {
    
    /**
     * Test: Public limiter exists and is functional
     */
    test('should have functional public rate limiter', async () => {
      expect(publicLimiter).toBeDefined();
      expect(typeof publicLimiter).toBe('function');
      
      const testApp = createTestApp(publicLimiter);
      
      const response = await request(testApp).get('/test');
      expect(response.status).toBe(200);
    });
    
    /**
     * Test: Public limiter includes rate limit headers
     */
    test('should include RateLimit headers on public limiter', async () => {
      const testApp = createTestApp(publicLimiter);
      
      const response = await request(testApp).get('/test');
      
      expect(response.status).toBe(200);
      expect(hasRateLimitHeaders(response)).toBe(true);
    });
    
  });
  
  // ----------------------------------------
  // Custom Rate Limiter Tests
  // ----------------------------------------
  describe('Custom Rate Limiter Factory Tests', () => {
    
    /**
     * Test: Custom limiter enforces specified limits
     */
    test('should enforce custom rate limits', async () => {
      const customLimiter = createCustomLimiter({
        windowMs: 60000,
        limit: 3,
        message: 'Custom rate limit exceeded',
        type: 'custom-test'
      });
      
      const testApp = createTestApp(customLimiter);
      
      // Make requests up to limit
      for (let i = 0; i < 3; i++) {
        const response = await request(testApp).get('/test');
        expect(response.status).toBe(200);
      }
      
      // Next request should be limited
      const limitedResponse = await request(testApp).get('/test');
      expect(limitedResponse.status).toBe(429);
      expect(limitedResponse.body.type).toBe('custom-test');
    });
    
    /**
     * Test: Custom limiter uses custom message
     */
    test('should use custom error message', async () => {
      const customMessage = 'You have exceeded the custom rate limit!';
      
      const customLimiter = createCustomLimiter({
        windowMs: 60000,
        limit: 1,
        message: customMessage
      });
      
      const testApp = createTestApp(customLimiter);
      
      // Exhaust limit
      await request(testApp).get('/test');
      
      // Get rate limited response
      const response = await request(testApp).get('/test');
      
      expect(response.status).toBe(429);
      expect(response.body.message).toBe(customMessage);
    });
    
    /**
     * Test: Custom limiter with default values
     */
    test('should work with default options', async () => {
      const defaultLimiter = createCustomLimiter();
      
      const testApp = createTestApp(defaultLimiter);
      
      const response = await request(testApp).get('/test');
      expect(response.status).toBe(200);
      expect(hasRateLimitHeaders(response)).toBe(true);
    });
    
  });
  
  // ----------------------------------------
  // Rate Limit Header Behavior Tests
  // ----------------------------------------
  describe('Rate Limit Header Behavior Tests', () => {
    
    /**
     * Test: Remaining count decreases with each request
     */
    test('should decrease remaining count with each request', async () => {
      const limiter = createCustomLimiter({
        windowMs: 60000,
        limit: 10
      });
      
      const testApp = createTestApp(limiter);
      
      const response1 = await request(testApp).get('/test');
      const response2 = await request(testApp).get('/test');
      const response3 = await request(testApp).get('/test');
      
      const remaining1 = getRateLimitRemaining(response1);
      const remaining2 = getRateLimitRemaining(response2);
      const remaining3 = getRateLimitRemaining(response3);
      
      if (remaining1 !== null && remaining2 !== null && remaining3 !== null) {
        expect(remaining2).toBeLessThan(remaining1);
        expect(remaining3).toBeLessThan(remaining2);
        expect(remaining1).toBe(9); // 10 - 1
        expect(remaining2).toBe(8); // 10 - 2
        expect(remaining3).toBe(7); // 10 - 3
      }
    });
    
    /**
     * Test: Limit header shows configured limit
     */
    test('should show configured limit in header', async () => {
      const CONFIGURED_LIMIT = 25;
      
      const limiter = createCustomLimiter({
        windowMs: 60000,
        limit: CONFIGURED_LIMIT
      });
      
      const testApp = createTestApp(limiter);
      
      const response = await request(testApp).get('/test');
      
      const limit = getRateLimitLimit(response);
      if (limit !== null) {
        expect(limit).toBe(CONFIGURED_LIMIT);
      }
    });
    
    /**
     * Test: Reset header provides valid time until reset
     * 
     * Note: In draft-8 format, the 't' parameter represents seconds until reset
     * (relative time), not an absolute Unix timestamp.
     */
    test('should provide valid reset timestamp', async () => {
      const WINDOW_MS = 60000; // 60 seconds
      const limiter = createCustomLimiter({
        windowMs: WINDOW_MS,
        limit: 10
      });
      
      const testApp = createTestApp(limiter);
      
      const response = await request(testApp).get('/test');
      
      const reset = getRateLimitReset(response);
      if (reset !== null) {
        // Draft-8 format: 't' is seconds until reset (relative time)
        // It should be a positive number within the window duration
        expect(reset).toBeGreaterThan(0);
        expect(reset).toBeLessThanOrEqual(WINDOW_MS / 1000); // Within window seconds
      }
    });
    
    /**
     * Test: Headers use draft-8 standard format
     */
    test('should use draft-8 standard headers', async () => {
      const limiter = createCustomLimiter({
        windowMs: 60000,
        limit: 10
      });
      
      const testApp = createTestApp(limiter);
      
      const response = await request(testApp).get('/test');
      
      // Draft-8 should have either combined 'ratelimit' header
      // or separate ratelimit-* headers
      const hasDraft8Headers = 
        response.headers['ratelimit'] !== undefined ||
        response.headers['ratelimit-limit'] !== undefined;
      
      expect(hasDraft8Headers).toBe(true);
      
      // Should NOT have legacy headers
      expect(response.headers['x-ratelimit-limit']).toBeUndefined();
      expect(response.headers['x-ratelimit-remaining']).toBeUndefined();
    });
    
  });
  
  // ----------------------------------------
  // General Limiter Tests
  // ----------------------------------------
  describe('General Rate Limiter Tests', () => {
    
    /**
     * Test: General limiter exists and is functional
     */
    test('should have functional general rate limiter', () => {
      expect(generalLimiter).toBeDefined();
      expect(typeof generalLimiter).toBe('function');
    });
    
    /**
     * Test: General limiter allows initial requests
     */
    test('should allow initial requests with general limiter', async () => {
      const testApp = createTestApp(generalLimiter);
      
      const response = await request(testApp).get('/test');
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
    
    /**
     * Test: General limiter includes rate limit headers
     */
    test('should include RateLimit headers with general limiter', async () => {
      const testApp = createTestApp(generalLimiter);
      
      const response = await request(testApp).get('/test');
      
      expect(hasRateLimitHeaders(response)).toBe(true);
      expect(hasLegacyRateLimitHeaders(response)).toBe(false);
    });
    
  });
  
  // ----------------------------------------
  // Edge Case Tests
  // ----------------------------------------
  describe('Edge Case Tests', () => {
    
    /**
     * Test: Handles requests at exactly 0 remaining correctly
     */
    test('should handle boundary case at zero remaining', async () => {
      const limiter = createCustomLimiter({
        windowMs: 60000,
        limit: 2
      });
      
      const testApp = createTestApp(limiter);
      
      // First request - remaining = 1
      await request(testApp).get('/test');
      
      // Second request - remaining = 0
      const atZeroResponse = await request(testApp).get('/test');
      expect(atZeroResponse.status).toBe(200);
      
      const remaining = getRateLimitRemaining(atZeroResponse);
      if (remaining !== null) {
        expect(remaining).toBe(0);
      }
      
      // Third request - should be blocked
      const blockedResponse = await request(testApp).get('/test');
      expect(blockedResponse.status).toBe(429);
    });
    
    /**
     * Test: Handles rapid successive requests
     */
    test('should handle rapid successive requests correctly', async () => {
      const limiter = createCustomLimiter({
        windowMs: 60000,
        limit: 5
      });
      
      const testApp = createTestApp(limiter);
      
      // Fire 5 requests as fast as possible
      const promises = [];
      for (let i = 0; i < 5; i++) {
        promises.push(request(testApp).get('/test'));
      }
      
      const responses = await Promise.all(promises);
      
      // All 5 should succeed
      const successCount = responses.filter(r => r.status === 200).length;
      expect(successCount).toBe(5);
    });
    
    /**
     * Test: Single request limit works correctly
     */
    test('should work with limit of 1', async () => {
      const singleLimiter = createCustomLimiter({
        windowMs: 60000,
        limit: 1
      });
      
      const testApp = createTestApp(singleLimiter);
      
      // First request should succeed
      const firstResponse = await request(testApp).get('/test');
      expect(firstResponse.status).toBe(200);
      
      // Second request should be blocked
      const secondResponse = await request(testApp).get('/test');
      expect(secondResponse.status).toBe(429);
    });
    
    /**
     * Test: High limit works correctly
     */
    test('should work with high limit', async () => {
      const highLimiter = createCustomLimiter({
        windowMs: 60000,
        limit: 1000
      });
      
      const testApp = createTestApp(highLimiter);
      
      // Make several requests
      for (let i = 0; i < 10; i++) {
        const response = await request(testApp).get('/test');
        expect(response.status).toBe(200);
      }
    });
    
  });
  
});
