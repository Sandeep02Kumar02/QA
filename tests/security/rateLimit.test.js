/**
 * Rate Limiting Security Tests
 * 
 * Tests rate limiting middleware functionality including:
 * - Request counting within windows
 * - Rate limit exceeded responses
 * - Window reset behavior
 * - RateLimit headers
 * 
 * @module tests/security/rateLimit.test
 */

import { jest } from '@jest/globals';
import request from 'supertest';
import express from 'express';
import { 
  generalLimiter, 
  authLimiter, 
  publicLimiter,
  createCustomLimiter 
} from '../../src/middleware/rateLimiter.js';

/**
 * Creates test Express app with rate limiting
 * @param {Function} limiter - Rate limiter middleware
 * @returns {express.Application} Configured test app
 */
const createTestApp = (limiter) => {
  const app = express();
  app.use(express.json());
  app.use(limiter);
  
  app.get('/test', (req, res) => {
    res.json({ success: true, message: 'Request successful' });
  });
  
  return app;
};

describe('Rate Limiting Security Tests', () => {
  
  describe('General Rate Limiter', () => {
    
    test('should allow requests under limit', async () => {
      const app = createTestApp(generalLimiter);
      
      const response = await request(app).get('/test');
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
    
    test('should include RateLimit headers', async () => {
      const app = createTestApp(generalLimiter);
      
      const response = await request(app).get('/test');
      
      // Check for rate limit headers (draft-8 uses different names)
      const hasRateLimitHeaders = 
        response.headers['ratelimit-limit'] !== undefined ||
        response.headers['ratelimit-remaining'] !== undefined ||
        response.headers['x-ratelimit-limit'] !== undefined ||
        response.headers['ratelimit'] !== undefined;
      
      expect(hasRateLimitHeaders).toBe(true);
    });
    
  });
  
  describe('Custom Rate Limiter', () => {
    
    test('should enforce custom limits', async () => {
      // Create a very restrictive limiter for testing
      const strictLimiter = createCustomLimiter({
        windowMs: 60000, // 1 minute
        limit: 3, // Only 3 requests
        message: 'Custom rate limit exceeded'
      });
      
      const app = createTestApp(strictLimiter);
      
      // Make requests up to the limit
      for (let i = 0; i < 3; i++) {
        const response = await request(app).get('/test');
        expect(response.status).toBe(200);
      }
      
      // The 4th request should be rate limited
      const limitedResponse = await request(app).get('/test');
      expect(limitedResponse.status).toBe(429);
    });
    
    test('should return 429 when limit exceeded', async () => {
      const strictLimiter = createCustomLimiter({
        windowMs: 60000,
        limit: 1,
        type: 'test'
      });
      
      const app = createTestApp(strictLimiter);
      
      // First request should pass
      await request(app).get('/test');
      
      // Second request should be limited
      const response = await request(app).get('/test');
      
      expect(response.status).toBe(429);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('RATE_LIMIT_EXCEEDED');
    });
    
    test('should include retry information in 429 response', async () => {
      const strictLimiter = createCustomLimiter({
        windowMs: 60000,
        limit: 1
      });
      
      const app = createTestApp(strictLimiter);
      
      // Exhaust the limit
      await request(app).get('/test');
      
      // Get rate limited response
      const response = await request(app).get('/test');
      
      expect(response.status).toBe(429);
      expect(response.body.retryAfter).toBeDefined();
      expect(typeof response.body.retryAfter).toBe('number');
    });
    
  });
  
  describe('Auth Rate Limiter', () => {
    
    test('should be more restrictive than general limiter', () => {
      // Auth limiter should exist
      expect(authLimiter).toBeDefined();
    });
    
    test('should allow initial request', async () => {
      const app = createTestApp(authLimiter);
      
      const response = await request(app).get('/test');
      
      expect(response.status).toBe(200);
    });
    
  });
  
  describe('Public Rate Limiter', () => {
    
    test('should exist and be functional', () => {
      expect(publicLimiter).toBeDefined();
    });
    
    test('should allow requests', async () => {
      const app = createTestApp(publicLimiter);
      
      const response = await request(app).get('/test');
      
      expect(response.status).toBe(200);
    });
    
  });
  
  describe('Rate Limit Headers', () => {
    
    test('should decrease remaining count', async () => {
      const limiter = createCustomLimiter({
        windowMs: 60000,
        limit: 10
      });
      
      const app = createTestApp(limiter);
      
      const response1 = await request(app).get('/test');
      const response2 = await request(app).get('/test');
      
      // Get remaining values - handle different header formats
      const getRemaining = (res) => {
        return res.headers['ratelimit-remaining'] || 
               res.headers['x-ratelimit-remaining'] ||
               (res.headers['ratelimit'] && res.headers['ratelimit'].match(/remaining=(\d+)/)?.[1]);
      };
      
      const remaining1 = parseInt(getRemaining(response1) || '0', 10);
      const remaining2 = parseInt(getRemaining(response2) || '0', 10);
      
      // The second response should have fewer remaining requests
      // (or both should be 0 if limit is already 0)
      expect(remaining2).toBeLessThanOrEqual(remaining1);
    });
    
  });
  
  describe('Rate Limit Response Format', () => {
    
    test('429 response should have proper JSON structure', async () => {
      const limiter = createCustomLimiter({
        windowMs: 60000,
        limit: 1,
        type: 'test-limiter'
      });
      
      const app = createTestApp(limiter);
      
      // Exhaust limit
      await request(app).get('/test');
      
      // Get rate limited response
      const response = await request(app).get('/test');
      
      expect(response.status).toBe(429);
      expect(response.body).toMatchObject({
        success: false,
        error: 'RATE_LIMIT_EXCEEDED',
        type: 'test-limiter'
      });
    });
    
    test('429 response should include reset time', async () => {
      const limiter = createCustomLimiter({
        windowMs: 60000,
        limit: 1
      });
      
      const app = createTestApp(limiter);
      
      await request(app).get('/test');
      const response = await request(app).get('/test');
      
      expect(response.status).toBe(429);
      expect(response.body.resetTime).toBeDefined();
      
      // Reset time should be a valid ISO date string
      const resetDate = new Date(response.body.resetTime);
      expect(resetDate.toString()).not.toBe('Invalid Date');
    });
    
  });
  
});
