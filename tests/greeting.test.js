/**
 * Greeting Endpoints Test Suite
 * 
 * Comprehensive test file for verifying that greeting endpoints correctly
 * return the expected greeting messages and include proper response format.
 * Tests validate HTTP status codes, response body structure (message and timestamp),
 * Content-Type headers, and inherited security headers from Helmet middleware.
 * 
 * Test Coverage (Section 0.5.2, Section 0.5.3):
 * - GET /api/greeting/morning - Returns "Good morning" greeting with timestamp
 * - GET /api/greeting/afternoon - Returns "Good afternoon" greeting with timestamp
 * - GET /api/greeting/evening - Returns "Good evening" greeting with timestamp
 * - Response format validation (message and timestamp fields)
 * - Content-Type header verification (application/json)
 * - Security headers presence (inherited from Helmet middleware)
 * - ISO 8601 timestamp format validation
 * - Error handling for non-existent greeting paths (404)
 * 
 * Security Standards Applied:
 * - Verifies Helmet.js security headers inheritance
 * - Confirms X-Powered-By header removal
 * - Validates Content-Security-Policy presence
 * - Checks Strict-Transport-Security (HSTS) header
 * 
 * @module tests/greeting.test
 * @requires supertest
 * @requires jest
 */

import request from 'supertest';
import { app } from '../src/index.js';

/**
 * Greeting Endpoints Tests
 * 
 * Test suite for verifying greeting endpoints function correctly
 * with proper response format, security headers, and error handling.
 * 
 * Tests are organized by endpoint and feature to ensure comprehensive
 * coverage and easy debugging of any issues.
 */
describe('Greeting Endpoints Tests', () => {
  /**
   * Base path for all greeting endpoints
   * Following the routing convention where greeting routes are mounted at /api/greeting
   */
  const BASE_PATH = '/api/greeting';

  // ============================================
  // INDIVIDUAL ENDPOINT TESTS
  // ============================================

  /**
   * Test: GET /morning - Good Morning Greeting
   * 
   * Verifies that the morning endpoint returns a 200 status
   * with the "Good morning" message and valid ISO timestamp.
   * 
   * Reference: Section 0.5.3 - Endpoint Specifications
   */
  describe('GET /morning', () => {
    /**
     * Test: Success Response with Correct Message
     * 
     * Validates that the endpoint returns:
     * - HTTP 200 OK status
     * - Content-Type: application/json
     * - Body with message "Good morning"
     * - Body with valid ISO 8601 timestamp
     */
    test('should return Good morning message', async () => {
      const response = await request(app)
        .get(`${BASE_PATH}/morning`)
        .expect('Content-Type', /json/)
        .expect(200);

      // Verify response body structure
      expect(response.body).toHaveProperty('message');
      expect(response.body.message).toBe('Good morning');
      
      // Verify timestamp is present and valid
      expect(response.body).toHaveProperty('timestamp');
      expect(response.body.timestamp).toBeDefined();
    });

    /**
     * Test: Timestamp Format Validation
     * 
     * Ensures the timestamp is a valid ISO 8601 formatted string
     * that can be parsed back to the same value.
     */
    test('should return valid ISO 8601 timestamp', async () => {
      const response = await request(app)
        .get(`${BASE_PATH}/morning`)
        .expect(200);

      const { timestamp } = response.body;
      
      // Verify timestamp can be parsed as valid date
      const parsedDate = new Date(timestamp);
      expect(parsedDate.toString()).not.toBe('Invalid Date');
      
      // Verify timestamp is in ISO format (roundtrip test)
      expect(parsedDate.toISOString()).toBe(timestamp);
    });
  });

  /**
   * Test: GET /afternoon - Good Afternoon Greeting
   * 
   * Verifies that the afternoon endpoint returns a 200 status
   * with the "Good afternoon" message and valid ISO timestamp.
   * 
   * Reference: Section 0.5.3 - Endpoint Specifications
   */
  describe('GET /afternoon', () => {
    /**
     * Test: Success Response with Correct Message
     * 
     * Validates that the endpoint returns:
     * - HTTP 200 OK status
     * - Content-Type: application/json
     * - Body with message "Good afternoon"
     * - Body with valid ISO 8601 timestamp
     */
    test('should return Good afternoon message', async () => {
      const response = await request(app)
        .get(`${BASE_PATH}/afternoon`)
        .expect('Content-Type', /json/)
        .expect(200);

      // Verify response body structure
      expect(response.body).toHaveProperty('message');
      expect(response.body.message).toBe('Good afternoon');
      
      // Verify timestamp is present and valid
      expect(response.body).toHaveProperty('timestamp');
      expect(response.body.timestamp).toBeDefined();
    });

    /**
     * Test: Timestamp Format Validation
     * 
     * Ensures the timestamp is a valid ISO 8601 formatted string
     * that can be parsed back to the same value.
     */
    test('should return valid ISO 8601 timestamp', async () => {
      const response = await request(app)
        .get(`${BASE_PATH}/afternoon`)
        .expect(200);

      const { timestamp } = response.body;
      
      // Verify timestamp can be parsed as valid date
      const parsedDate = new Date(timestamp);
      expect(parsedDate.toString()).not.toBe('Invalid Date');
      
      // Verify timestamp is in ISO format (roundtrip test)
      expect(parsedDate.toISOString()).toBe(timestamp);
    });
  });

  /**
   * Test: GET /evening - Good Evening Greeting
   * 
   * Verifies that the evening endpoint returns a 200 status
   * with the "Good evening" message and valid ISO timestamp.
   * 
   * Reference: Section 0.5.3 - Endpoint Specifications
   */
  describe('GET /evening', () => {
    /**
     * Test: Success Response with Correct Message
     * 
     * Validates that the endpoint returns:
     * - HTTP 200 OK status
     * - Content-Type: application/json
     * - Body with message "Good evening"
     * - Body with valid ISO 8601 timestamp
     */
    test('should return Good evening message', async () => {
      const response = await request(app)
        .get(`${BASE_PATH}/evening`)
        .expect('Content-Type', /json/)
        .expect(200);

      // Verify response body structure
      expect(response.body).toHaveProperty('message');
      expect(response.body.message).toBe('Good evening');
      
      // Verify timestamp is present and valid
      expect(response.body).toHaveProperty('timestamp');
      expect(response.body.timestamp).toBeDefined();
    });

    /**
     * Test: Timestamp Format Validation
     * 
     * Ensures the timestamp is a valid ISO 8601 formatted string
     * that can be parsed back to the same value.
     */
    test('should return valid ISO 8601 timestamp', async () => {
      const response = await request(app)
        .get(`${BASE_PATH}/evening`)
        .expect(200);

      const { timestamp } = response.body;
      
      // Verify timestamp can be parsed as valid date
      const parsedDate = new Date(timestamp);
      expect(parsedDate.toString()).not.toBe('Invalid Date');
      
      // Verify timestamp is in ISO format (roundtrip test)
      expect(parsedDate.toISOString()).toBe(timestamp);
    });
  });

  // ============================================
  // RESPONSE STRUCTURE TESTS
  // ============================================

  /**
   * Test: Response Structure Consistency
   * 
   * Verifies that all greeting endpoints have consistent response format
   * with both message and timestamp fields present.
   * 
   * Reference: Section 0.4.3 - API Response Format Consistency
   */
  describe('Response Structure Tests', () => {
    /**
     * Test: Timestamp Field Present in All Responses
     * 
     * Iterates through all greeting endpoints to verify
     * each includes a valid ISO 8601 timestamp.
     */
    test('should include timestamp field in all greeting responses', async () => {
      const endpoints = [
        `${BASE_PATH}/morning`,
        `${BASE_PATH}/afternoon`,
        `${BASE_PATH}/evening`
      ];

      for (const endpoint of endpoints) {
        const response = await request(app).get(endpoint);
        
        // Verify timestamp is present
        expect(response.body).toHaveProperty('timestamp');
        expect(typeof response.body.timestamp).toBe('string');
        
        // Verify timestamp is valid ISO 8601 format
        const parsedDate = new Date(response.body.timestamp);
        expect(parsedDate.toString()).not.toBe('Invalid Date');
        expect(parsedDate.toISOString()).toBe(response.body.timestamp);
      }
    });

    /**
     * Test: Content-Type Header for All Endpoints
     * 
     * Verifies that all greeting endpoints return Content-Type
     * header with application/json.
     */
    test('should return Content-Type application/json for all endpoints', async () => {
      const endpoints = [
        `${BASE_PATH}/morning`,
        `${BASE_PATH}/afternoon`,
        `${BASE_PATH}/evening`
      ];

      for (const endpoint of endpoints) {
        const response = await request(app).get(endpoint);
        
        // Verify Content-Type is application/json
        expect(response.headers['content-type']).toMatch(/application\/json/);
      }
    });

    /**
     * Test: Consistent Response Structure
     * 
     * Ensures all greeting endpoints have identical response structure
     * with only the message content differing.
     */
    test('should have consistent response structure across all endpoints', async () => {
      const endpointMessages = [
        { endpoint: `${BASE_PATH}/morning`, message: 'Good morning' },
        { endpoint: `${BASE_PATH}/afternoon`, message: 'Good afternoon' },
        { endpoint: `${BASE_PATH}/evening`, message: 'Good evening' }
      ];

      for (const { endpoint, message } of endpointMessages) {
        const response = await request(app).get(endpoint);
        
        // Verify status code
        expect(response.status).toBe(200);
        
        // Verify response has exactly two properties: message and timestamp
        expect(Object.keys(response.body).sort()).toEqual(['message', 'timestamp']);
        
        // Verify message content
        expect(response.body.message).toBe(message);
        
        // Verify types
        expect(typeof response.body.message).toBe('string');
        expect(typeof response.body.timestamp).toBe('string');
      }
    });
  });

  // ============================================
  // SECURITY HEADER TESTS
  // ============================================

  /**
   * Test: Security Headers on Greeting Responses
   * 
   * Verifies that all security headers configured via Helmet.js
   * middleware are present on greeting endpoint responses.
   * 
   * Security Benefit: Ensures greeting endpoints inherit
   * the application's security posture.
   * 
   * Reference: Section 0.4.2 - Middleware Integration
   */
  describe('Security Header Tests', () => {
    /**
     * Test: Content-Security-Policy Header Present
     * 
     * Verifies CSP header is included on greeting responses
     * to prevent XSS attacks and code injection.
     */
    test('should include content-security-policy header on greeting responses', async () => {
      const response = await request(app)
        .get(`${BASE_PATH}/morning`);

      // Verify CSP header is present
      expect(response.headers['content-security-policy']).toBeDefined();
    });

    /**
     * Test: X-Content-Type-Options Header is nosniff
     * 
     * Verifies that X-Content-Type-Options is set to 'nosniff'
     * to prevent MIME-type sniffing attacks.
     */
    test('should include x-content-type-options as nosniff', async () => {
      const response = await request(app)
        .get(`${BASE_PATH}/afternoon`);

      // Verify X-Content-Type-Options is nosniff
      expect(response.headers['x-content-type-options']).toBe('nosniff');
    });

    /**
     * Test: X-Powered-By Header Removed
     * 
     * Verifies that X-Powered-By header is NOT present
     * to reduce server fingerprinting.
     */
    test('should NOT include x-powered-by header (security fingerprinting)', async () => {
      const response = await request(app)
        .get(`${BASE_PATH}/evening`);

      // X-Powered-By should be undefined/absent to prevent fingerprinting
      expect(response.headers['x-powered-by']).toBeUndefined();
    });

    /**
     * Test: Strict-Transport-Security (HSTS) Header Present
     * 
     * Verifies that HSTS header is present to enforce
     * HTTPS connections and prevent downgrade attacks.
     */
    test('should include strict-transport-security header', async () => {
      const response = await request(app)
        .get(`${BASE_PATH}/morning`);

      // HSTS header should be present
      expect(response.headers['strict-transport-security']).toBeDefined();
    });

    /**
     * Test: All Critical Security Headers Present on Greeting Endpoints
     * 
     * Comprehensive verification that all critical security headers
     * from Helmet.js are present on greeting responses.
     */
    test('should include all critical security headers on greeting responses', async () => {
      const response = await request(app)
        .get(`${BASE_PATH}/morning`);

      // Critical security headers that must be present
      const criticalHeaders = [
        'content-security-policy',
        'x-content-type-options',
        'strict-transport-security',
        'referrer-policy',
        'x-dns-prefetch-control'
      ];

      // Verify each critical header is present
      criticalHeaders.forEach(header => {
        expect(response.headers[header]).toBeDefined();
      });

      // Verify X-Powered-By is NOT present
      expect(response.headers['x-powered-by']).toBeUndefined();
    });

    /**
     * Test: Security Headers Applied to All Greeting Endpoints
     * 
     * Verifies that security headers are consistently applied
     * across all greeting endpoint responses.
     */
    test('should apply security headers consistently to all greeting endpoints', async () => {
      const endpoints = [
        `${BASE_PATH}/morning`,
        `${BASE_PATH}/afternoon`,
        `${BASE_PATH}/evening`
      ];

      for (const endpoint of endpoints) {
        const response = await request(app).get(endpoint);

        // Verify essential security headers on each endpoint
        expect(response.headers['content-security-policy']).toBeDefined();
        expect(response.headers['x-content-type-options']).toBe('nosniff');
        expect(response.headers['strict-transport-security']).toBeDefined();
        expect(response.headers['x-powered-by']).toBeUndefined();
      }
    });
  });

  // ============================================
  // ERROR HANDLING TESTS
  // ============================================

  /**
   * Test: Error Handling for Non-Existent Greeting Paths
   * 
   * Verifies that requests to undefined greeting paths
   * return appropriate 404 responses.
   * 
   * Reference: Section 0.5.4 - Error Handling Integration
   */
  describe('Error Handling Tests', () => {
    /**
     * Test: 404 Response for Non-Existent Path
     * 
     * Verifies that requesting a non-existent greeting path
     * returns HTTP 404 Not Found status.
     */
    test('should return 404 for non-existent greeting path', async () => {
      const response = await request(app)
        .get(`${BASE_PATH}/nonexistent`);

      // Verify 404 status code
      expect(response.status).toBe(404);
    });

    /**
     * Test: Security Headers on 404 Responses
     * 
     * Verifies that security headers are still applied
     * even when returning error responses.
     */
    test('should include security headers on 404 responses', async () => {
      const response = await request(app)
        .get(`${BASE_PATH}/invalid-path-12345`);

      // Even error responses should include security headers
      expect(response.headers['content-security-policy']).toBeDefined();
      expect(response.headers['x-content-type-options']).toBe('nosniff');
      expect(response.headers['x-powered-by']).toBeUndefined();
    });
  });

  // ============================================
  // API DISCOVERY TESTS
  // ============================================

  /**
   * Test: API Discovery Endpoint Integration
   * 
   * Verifies that greeting endpoints are properly registered
   * in the API discovery response at GET /api.
   * 
   * Reference: Section 0.4.6 - Endpoint Discovery Update
   */
  describe('API Discovery Tests', () => {
    /**
     * Test: Greeting Endpoints in Discovery Response
     * 
     * Verifies that the root API endpoint includes greeting
     * endpoints in the endpoint discovery object.
     */
    test('should include greeting endpoints in API discovery', async () => {
      const response = await request(app)
        .get('/api')
        .expect('Content-Type', /json/)
        .expect(200);

      // Verify greeting endpoints are listed in discovery
      expect(response.body.endpoints).toHaveProperty('greetingMorning', '/api/greeting/morning');
      expect(response.body.endpoints).toHaveProperty('greetingAfternoon', '/api/greeting/afternoon');
      expect(response.body.endpoints).toHaveProperty('greetingEvening', '/api/greeting/evening');
    });
  });
});
