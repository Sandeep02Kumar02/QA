/**
 * Security Headers Tests
 * 
 * Verifies that helmet.js security headers are properly configured.
 * Tests CSP, X-Frame-Options, HSTS, and other security headers.
 * 
 * @module tests/security/headers.test
 */

import { jest } from '@jest/globals';
import request from 'supertest';
import express from 'express';
import helmet from 'helmet';
import { helmetConfig } from '../../src/config/helmet.config.js';

/**
 * Creates test Express app with helmet middleware
 * @returns {express.Application} Configured test app
 */
const createTestApp = () => {
  const app = express();
  app.use(helmet(helmetConfig));
  
  app.get('/test', (req, res) => {
    res.json({ success: true, message: 'Test endpoint' });
  });
  
  return app;
};

describe('Security Headers Tests', () => {
  let app;
  
  beforeAll(() => {
    app = createTestApp();
  });
  
  describe('Content-Security-Policy Header', () => {
    
    test('CSP header should be present', async () => {
      const response = await request(app).get('/test');
      
      expect(response.headers['content-security-policy']).toBeDefined();
    });
    
    test('CSP should include default-src directive', async () => {
      const response = await request(app).get('/test');
      const csp = response.headers['content-security-policy'];
      
      expect(csp).toMatch(/default-src/);
    });
    
  });
  
  describe('X-Frame-Options Header', () => {
    
    test('X-Frame-Options header should be present', async () => {
      const response = await request(app).get('/test');
      
      // Either X-Frame-Options or CSP frame-ancestors should be set
      const hasXFrameOptions = response.headers['x-frame-options'] !== undefined;
      const csp = response.headers['content-security-policy'];
      const hasFrameAncestors = csp && csp.includes('frame-ancestors');
      
      expect(hasXFrameOptions || hasFrameAncestors).toBe(true);
    });
    
    test('X-Frame-Options should be SAMEORIGIN or DENY', async () => {
      const response = await request(app).get('/test');
      const xFrameOptions = response.headers['x-frame-options'];
      
      if (xFrameOptions) {
        expect(['SAMEORIGIN', 'DENY']).toContain(xFrameOptions);
      }
    });
    
  });
  
  describe('X-Content-Type-Options Header', () => {
    
    test('X-Content-Type-Options should be present', async () => {
      const response = await request(app).get('/test');
      
      expect(response.headers['x-content-type-options']).toBeDefined();
    });
    
    test('X-Content-Type-Options should be nosniff', async () => {
      const response = await request(app).get('/test');
      
      expect(response.headers['x-content-type-options']).toBe('nosniff');
    });
    
  });
  
  describe('Strict-Transport-Security Header', () => {
    
    test('HSTS header should be present', async () => {
      const response = await request(app).get('/test');
      
      expect(response.headers['strict-transport-security']).toBeDefined();
    });
    
    test('HSTS max-age should be at least 31536000 (1 year)', async () => {
      const response = await request(app).get('/test');
      const hsts = response.headers['strict-transport-security'];
      
      if (hsts) {
        const maxAgeMatch = hsts.match(/max-age=(\d+)/);
        if (maxAgeMatch) {
          const maxAge = parseInt(maxAgeMatch[1], 10);
          expect(maxAge).toBeGreaterThanOrEqual(31536000);
        }
      }
    });
    
  });
  
  describe('X-Powered-By Header', () => {
    
    test('X-Powered-By header should NOT be present', async () => {
      const response = await request(app).get('/test');
      
      expect(response.headers['x-powered-by']).toBeUndefined();
    });
    
  });
  
  describe('Referrer-Policy Header', () => {
    
    test('Referrer-Policy header should be present', async () => {
      const response = await request(app).get('/test');
      
      expect(response.headers['referrer-policy']).toBeDefined();
    });
    
  });
  
  describe('X-XSS-Protection Header', () => {
    
    test('X-XSS-Protection should be disabled (0) per modern best practices', async () => {
      const response = await request(app).get('/test');
      const xssProtection = response.headers['x-xss-protection'];
      
      // Modern helmet.js sets this to '0' or doesn't set it at all
      // Both are acceptable as CSP provides better protection
      if (xssProtection) {
        expect(xssProtection).toBe('0');
      }
    });
    
  });
  
  describe('Complete Security Headers Check', () => {
    
    test('response should include all critical security headers', async () => {
      const response = await request(app).get('/test');
      const headers = response.headers;
      
      // Critical security headers that should always be present
      const criticalHeaders = [
        'content-security-policy',
        'x-content-type-options',
        'strict-transport-security'
      ];
      
      criticalHeaders.forEach(header => {
        expect(headers[header]).toBeDefined();
      });
    });
    
    test('response should have success status', async () => {
      const response = await request(app).get('/test');
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
    
  });
  
});
