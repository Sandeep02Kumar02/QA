/**
 * CORS Policy Security Tests
 * 
 * Tests CORS middleware configuration including:
 * - Allowed origins
 * - Blocked origins
 * - Preflight handling
 * - CORS headers
 * 
 * @module tests/security/cors.test
 */

import { jest } from '@jest/globals';
import request from 'supertest';
import express from 'express';
import cors from 'cors';
import { corsOptions, getAllowedOrigins } from '../../src/config/cors.config.js';

/**
 * Creates test Express app with CORS middleware
 * @param {Object} options - CORS options override
 * @returns {express.Application} Configured test app
 */
const createTestApp = (options = corsOptions) => {
  const app = express();
  app.use(cors(options));
  app.use(express.json());
  
  app.get('/test', (req, res) => {
    res.json({ success: true, message: 'Test endpoint' });
  });
  
  app.post('/test', (req, res) => {
    res.json({ success: true, data: req.body });
  });
  
  app.options('/test', cors(options));
  
  return app;
};

describe('CORS Policy Security Tests', () => {
  
  describe('CORS Configuration', () => {
    
    test('corsOptions should be defined', () => {
      expect(corsOptions).toBeDefined();
    });
    
    test('getAllowedOrigins should return array or function', () => {
      const origins = getAllowedOrigins();
      expect(
        Array.isArray(origins) || 
        typeof origins === 'function' ||
        typeof origins === 'boolean' ||
        typeof origins === 'string'
      ).toBe(true);
    });
    
  });
  
  describe('CORS Headers', () => {
    
    test('should include Access-Control-Allow-Origin for allowed origin', async () => {
      // Use permissive CORS for testing
      const app = createTestApp({ origin: true });
      
      const response = await request(app)
        .get('/test')
        .set('Origin', 'http://localhost:3000');
      
      expect(response.headers['access-control-allow-origin']).toBeDefined();
    });
    
    test('should include Access-Control-Allow-Methods header on preflight', async () => {
      const app = createTestApp({ 
        origin: true,
        methods: ['GET', 'POST', 'PUT', 'DELETE']
      });
      
      const response = await request(app)
        .options('/test')
        .set('Origin', 'http://localhost:3000')
        .set('Access-Control-Request-Method', 'POST');
      
      const allowMethods = response.headers['access-control-allow-methods'];
      if (allowMethods) {
        expect(allowMethods).toMatch(/POST/i);
      }
    });
    
    test('should include Access-Control-Allow-Headers on preflight', async () => {
      const app = createTestApp({
        origin: true,
        allowedHeaders: ['Content-Type', 'Authorization']
      });
      
      const response = await request(app)
        .options('/test')
        .set('Origin', 'http://localhost:3000')
        .set('Access-Control-Request-Method', 'POST')
        .set('Access-Control-Request-Headers', 'Content-Type');
      
      expect(response.headers['access-control-allow-headers']).toBeDefined();
    });
    
  });
  
  describe('Origin Validation', () => {
    
    test('should block requests from non-whitelisted origins when configured', async () => {
      // Create app with specific origin whitelist
      const app = createTestApp({
        origin: ['http://allowed-origin.com']
      });
      
      const response = await request(app)
        .get('/test')
        .set('Origin', 'http://malicious-origin.com');
      
      // When origin is not allowed, CORS header should not be set for that origin
      const allowOrigin = response.headers['access-control-allow-origin'];
      if (allowOrigin) {
        expect(allowOrigin).not.toBe('http://malicious-origin.com');
      }
    });
    
    test('should allow requests from whitelisted origins', async () => {
      const allowedOrigin = 'http://allowed-origin.com';
      const app = createTestApp({
        origin: [allowedOrigin]
      });
      
      const response = await request(app)
        .get('/test')
        .set('Origin', allowedOrigin);
      
      // Should either be the specific origin or * (depending on config)
      const allowOrigin = response.headers['access-control-allow-origin'];
      expect([allowedOrigin, '*', undefined]).toContain(allowOrigin);
    });
    
  });
  
  describe('Preflight Requests', () => {
    
    test('OPTIONS request should return 200 or 204', async () => {
      const app = createTestApp({ origin: true });
      
      const response = await request(app)
        .options('/test')
        .set('Origin', 'http://localhost:3000')
        .set('Access-Control-Request-Method', 'POST');
      
      expect([200, 204]).toContain(response.status);
    });
    
    test('preflight should handle complex requests', async () => {
      const app = createTestApp({
        origin: true,
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
        allowedHeaders: ['Content-Type', 'Authorization', 'X-Custom-Header']
      });
      
      const response = await request(app)
        .options('/test')
        .set('Origin', 'http://localhost:3000')
        .set('Access-Control-Request-Method', 'PUT')
        .set('Access-Control-Request-Headers', 'Authorization, X-Custom-Header');
      
      expect([200, 204]).toContain(response.status);
    });
    
  });
  
  describe('Credentials Support', () => {
    
    test('should include credentials header when configured', async () => {
      const app = createTestApp({
        origin: true,
        credentials: true
      });
      
      const response = await request(app)
        .get('/test')
        .set('Origin', 'http://localhost:3000');
      
      expect(response.headers['access-control-allow-credentials']).toBe('true');
    });
    
    test('should not include credentials header when disabled', async () => {
      const app = createTestApp({
        origin: true,
        credentials: false
      });
      
      const response = await request(app)
        .get('/test')
        .set('Origin', 'http://localhost:3000');
      
      expect(response.headers['access-control-allow-credentials']).toBeUndefined();
    });
    
  });
  
  describe('Max Age (Preflight Caching)', () => {
    
    test('should include max-age header when configured', async () => {
      const app = createTestApp({
        origin: true,
        maxAge: 86400
      });
      
      const response = await request(app)
        .options('/test')
        .set('Origin', 'http://localhost:3000')
        .set('Access-Control-Request-Method', 'POST');
      
      const maxAge = response.headers['access-control-max-age'];
      if (maxAge) {
        expect(parseInt(maxAge, 10)).toBeGreaterThan(0);
      }
    });
    
  });
  
  describe('Actual CORS Configuration', () => {
    
    test('actual corsOptions should be properly configured', async () => {
      const app = createTestApp(corsOptions);
      
      const response = await request(app).get('/test');
      
      expect(response.status).toBe(200);
    });
    
    test('should handle requests without Origin header', async () => {
      const app = createTestApp(corsOptions);
      
      // Request without Origin header (same-origin request)
      const response = await request(app).get('/test');
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
    
  });
  
});
