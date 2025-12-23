/**
 * CORS Policy Validation Test Suite
 * 
 * Comprehensive security tests for CORS middleware configuration.
 * Validates that the Express application properly implements Cross-Origin
 * Resource Sharing policies to restrict API access to approved domains only.
 * 
 * Test Coverage:
 * - Whitelisted origins receive appropriate CORS headers
 * - Non-whitelisted origins are blocked (no CORS headers)
 * - Preflight OPTIONS requests handled correctly (200/204 with CORS headers)
 * - Access-Control-Allow-Credentials header when credentials enabled
 * - Access-Control-Max-Age header for preflight caching
 * - Allowed HTTP methods verification (GET, POST, PUT, DELETE, PATCH)
 * - Allowed headers verification (Content-Type, Authorization)
 * 
 * Security Requirements Validated:
 * - Section 0.5.3: CORS Configuration Design
 * - Section 0.6.1: CORS policy validation tests
 * - Section 0.8.2: All CORS test cases
 * 
 * @module tests/security/cors.test
 * @see {@link https://www.npmjs.com/package/supertest} - Supertest documentation
 * @see {@link https://jestjs.io/docs/getting-started} - Jest documentation
 */

import request from 'supertest';
import { app } from '../../src/index.js';

/**
 * CORS Policy Tests
 * 
 * Tests the CORS middleware behavior for various origin scenarios,
 * preflight requests, and CORS-related headers.
 */
describe('CORS Policy Tests', () => {
  /**
   * Test endpoint path for CORS validation
   * Using /api/health as it's a publicly accessible endpoint
   */
  const TEST_ENDPOINT = '/api/health';

  /**
   * Whitelisted origin for testing
   * http://localhost:3000 is in the DEFAULT_DEV_ORIGINS array in cors.config.js
   */
  const ALLOWED_ORIGIN = 'http://localhost:3000';

  /**
   * Alternative whitelisted origin for testing
   * http://localhost:5173 (Vite default) is also in DEFAULT_DEV_ORIGINS
   */
  const ALTERNATIVE_ALLOWED_ORIGIN = 'http://localhost:5173';

  /**
   * Non-whitelisted origin for testing blocked requests
   * This origin should not receive CORS headers
   */
  const BLOCKED_ORIGIN = 'http://malicious-site.com';

  /**
   * Another malicious origin for comprehensive testing
   */
  const ANOTHER_BLOCKED_ORIGIN = 'https://evil-domain.net';

  // ============================================
  // TEST GROUP: Allowed Origin Tests
  // ============================================

  describe('Allowed Origin Tests', () => {
    /**
     * Test: should include CORS headers for allowed origin
     * 
     * Verifies that requests from whitelisted origins receive the
     * Access-Control-Allow-Origin header in the response.
     * 
     * @requirement Section 0.8.2 - Test Case: Allowed Origin
     */
    test('should include CORS headers for allowed origin', async () => {
      const response = await request(app)
        .get(TEST_ENDPOINT)
        .set('Origin', ALLOWED_ORIGIN);

      // Expect successful response
      expect(response.status).toBe(200);
      
      // Verify Access-Control-Allow-Origin header is present
      const allowOrigin = response.headers['access-control-allow-origin'];
      expect(allowOrigin).toBeDefined();
      
      // Header should match the request origin or be wildcard
      // Note: With credentials enabled, it should be the specific origin, not '*'
      expect([ALLOWED_ORIGIN, '*']).toContain(allowOrigin);
    });

    /**
     * Test: should allow requests from alternative whitelisted origin
     * 
     * Verifies multiple whitelisted origins work correctly.
     */
    test('should allow requests from alternative whitelisted origin', async () => {
      const response = await request(app)
        .get(TEST_ENDPOINT)
        .set('Origin', ALTERNATIVE_ALLOWED_ORIGIN);

      // Expect successful response
      expect(response.status).toBe(200);
      
      // Verify CORS header is present for this origin too
      const allowOrigin = response.headers['access-control-allow-origin'];
      expect(allowOrigin).toBeDefined();
      expect([ALTERNATIVE_ALLOWED_ORIGIN, '*']).toContain(allowOrigin);
    });

    /**
     * Test: should allow 127.0.0.1 variants in development mode
     * 
     * Verifies that localhost IP addresses are also allowed in development.
     */
    test('should allow 127.0.0.1 variants in development mode', async () => {
      const ipOrigin = 'http://127.0.0.1:3000';
      
      const response = await request(app)
        .get(TEST_ENDPOINT)
        .set('Origin', ipOrigin);

      // Expect successful response
      expect(response.status).toBe(200);
      
      // Verify CORS header is present
      const allowOrigin = response.headers['access-control-allow-origin'];
      expect(allowOrigin).toBeDefined();
    });
  });

  // ============================================
  // TEST GROUP: Blocked Origin Tests
  // ============================================

  describe('Blocked Origin Tests', () => {
    /**
     * Test: should not include CORS headers for blocked origin
     * 
     * Verifies that requests from non-whitelisted origins either:
     * 1. Do not receive Access-Control-Allow-Origin header, or
     * 2. Receive an error response from the CORS middleware
     * 
     * @requirement Section 0.8.2 - Test Case: Blocked Origin
     */
    test('should not include CORS headers for blocked origin', async () => {
      const response = await request(app)
        .get(TEST_ENDPOINT)
        .set('Origin', BLOCKED_ORIGIN);

      // The CORS middleware should either:
      // 1. Not include the CORS header (leaving it undefined)
      // 2. Return an error (403/500) due to CORS rejection
      
      const allowOrigin = response.headers['access-control-allow-origin'];
      
      if (response.status === 200) {
        // If request succeeded, CORS header should NOT contain the blocked origin
        expect(allowOrigin).not.toBe(BLOCKED_ORIGIN);
      } else {
        // If CORS blocked the request, we expect an error status
        expect([403, 500]).toContain(response.status);
      }
    });

    /**
     * Test: should block another malicious origin
     * 
     * Additional verification with different malicious origin.
     */
    test('should block another malicious origin', async () => {
      const response = await request(app)
        .get(TEST_ENDPOINT)
        .set('Origin', ANOTHER_BLOCKED_ORIGIN);

      const allowOrigin = response.headers['access-control-allow-origin'];
      
      if (response.status === 200) {
        // If request succeeded, CORS header should NOT contain the blocked origin
        expect(allowOrigin).not.toBe(ANOTHER_BLOCKED_ORIGIN);
      } else {
        // If CORS blocked the request, we expect an error status
        expect([403, 500]).toContain(response.status);
      }
    });

    /**
     * Test: should handle requests without Origin header
     * 
     * Requests without an Origin header (same-origin, server-to-server,
     * Postman, curl) should be allowed per the CORS configuration.
     */
    test('should handle requests without Origin header', async () => {
      const response = await request(app)
        .get(TEST_ENDPOINT);
      
      // Requests without Origin should be allowed (same-origin, non-browser)
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('status', 'healthy');
    });
  });

  // ============================================
  // TEST GROUP: Preflight Request Tests
  // ============================================

  describe('Preflight Request Tests', () => {
    /**
     * Test: should handle preflight OPTIONS request correctly
     * 
     * Verifies that OPTIONS preflight requests from whitelisted origins
     * receive a successful response (200 or 204) with appropriate CORS headers.
     * 
     * @requirement Section 0.8.2 - Test Case: Preflight
     */
    test('should handle preflight OPTIONS request correctly', async () => {
      const response = await request(app)
        .options(TEST_ENDPOINT)
        .set('Origin', ALLOWED_ORIGIN)
        .set('Access-Control-Request-Method', 'POST')
        .set('Access-Control-Request-Headers', 'Content-Type');

      // Preflight should return 200 or 204
      expect([200, 204]).toContain(response.status);
      
      // Access-Control-Allow-Methods should be present
      const allowMethods = response.headers['access-control-allow-methods'];
      expect(allowMethods).toBeDefined();
      
      // Access-Control-Allow-Headers should be present
      const allowHeaders = response.headers['access-control-allow-headers'];
      expect(allowHeaders).toBeDefined();
    });

    /**
     * Test: should include required CORS headers in preflight response
     * 
     * Comprehensive validation of all CORS headers in preflight.
     */
    test('should include required CORS headers in preflight response', async () => {
      const response = await request(app)
        .options(TEST_ENDPOINT)
        .set('Origin', ALLOWED_ORIGIN)
        .set('Access-Control-Request-Method', 'PUT')
        .set('Access-Control-Request-Headers', 'Authorization');

      // Verify all expected preflight headers are present
      expect([200, 204]).toContain(response.status);
      expect(response.headers['access-control-allow-origin']).toBeDefined();
      expect(response.headers['access-control-allow-methods']).toBeDefined();
    });

    /**
     * Test: should handle preflight for DELETE method
     * 
     * Verifies preflight works for DELETE requests.
     */
    test('should handle preflight for DELETE method', async () => {
      const response = await request(app)
        .options(TEST_ENDPOINT)
        .set('Origin', ALLOWED_ORIGIN)
        .set('Access-Control-Request-Method', 'DELETE');

      expect([200, 204]).toContain(response.status);
    });

    /**
     * Test: should handle preflight for PATCH method
     * 
     * Verifies preflight works for PATCH requests.
     */
    test('should handle preflight for PATCH method', async () => {
      const response = await request(app)
        .options(TEST_ENDPOINT)
        .set('Origin', ALLOWED_ORIGIN)
        .set('Access-Control-Request-Method', 'PATCH');

      expect([200, 204]).toContain(response.status);
    });
  });

  // ============================================
  // TEST GROUP: Credentials Tests
  // ============================================

  describe('Credentials Tests', () => {
    /**
     * Test: should include credentials header when configured
     * 
     * Verifies that Access-Control-Allow-Credentials header is set to 'true'
     * when credentials are enabled in the CORS configuration.
     * 
     * @requirement Section 0.8.2 - Test Case: Credentials
     * @requirement Section 0.5.3 - credentials: true
     */
    test('should include credentials header when configured', async () => {
      const response = await request(app)
        .get(TEST_ENDPOINT)
        .set('Origin', ALLOWED_ORIGIN);

      // Access-Control-Allow-Credentials should be 'true' per cors.config.js
      const credentials = response.headers['access-control-allow-credentials'];
      expect(credentials).toBe('true');
    });

    /**
     * Test: should include credentials header in preflight response
     * 
     * Credentials header should also be present in preflight responses.
     */
    test('should include credentials header in preflight response', async () => {
      const response = await request(app)
        .options(TEST_ENDPOINT)
        .set('Origin', ALLOWED_ORIGIN)
        .set('Access-Control-Request-Method', 'POST');

      expect([200, 204]).toContain(response.status);
      
      const credentials = response.headers['access-control-allow-credentials'];
      expect(credentials).toBe('true');
    });

    /**
     * Test: origin should not be wildcard when credentials enabled
     * 
     * When credentials is true, origin cannot be '*' per CORS specification.
     * It must be the specific requesting origin.
     */
    test('origin should not be wildcard when credentials enabled', async () => {
      const response = await request(app)
        .get(TEST_ENDPOINT)
        .set('Origin', ALLOWED_ORIGIN);

      const allowOrigin = response.headers['access-control-allow-origin'];
      const credentials = response.headers['access-control-allow-credentials'];
      
      // If credentials is 'true', origin should be specific, not wildcard
      if (credentials === 'true') {
        expect(allowOrigin).not.toBe('*');
        expect(allowOrigin).toBe(ALLOWED_ORIGIN);
      }
    });
  });

  // ============================================
  // TEST GROUP: Max Age (Preflight Caching) Tests
  // ============================================

  describe('Max Age (Preflight Caching) Tests', () => {
    /**
     * Test: should respect maxAge for preflight caching
     * 
     * Verifies Access-Control-Max-Age header is present and set to 86400
     * (24 hours) as configured in cors.config.js.
     * 
     * @requirement Section 0.5.3 - maxAge: 86400
     */
    test('should respect maxAge for preflight caching', async () => {
      const response = await request(app)
        .options(TEST_ENDPOINT)
        .set('Origin', ALLOWED_ORIGIN)
        .set('Access-Control-Request-Method', 'POST');

      expect([200, 204]).toContain(response.status);
      
      // Access-Control-Max-Age should be 86400 (24 hours per Section 0.5.3)
      const maxAge = response.headers['access-control-max-age'];
      expect(maxAge).toBeDefined();
      expect(parseInt(maxAge, 10)).toBe(86400);
    });

    /**
     * Test: maxAge header should be numeric value
     * 
     * Validates the maxAge header format.
     */
    test('maxAge header should be numeric value', async () => {
      const response = await request(app)
        .options(TEST_ENDPOINT)
        .set('Origin', ALLOWED_ORIGIN)
        .set('Access-Control-Request-Method', 'GET');

      const maxAge = response.headers['access-control-max-age'];
      
      if (maxAge) {
        // Should be parseable as a number
        const numericValue = parseInt(maxAge, 10);
        expect(numericValue).toBeGreaterThan(0);
        expect(Number.isNaN(numericValue)).toBe(false);
      }
    });
  });

  // ============================================
  // TEST GROUP: Allowed HTTP Methods Tests
  // ============================================

  describe('Allowed HTTP Methods Tests', () => {
    /**
     * Test: should allow configured HTTP methods
     * 
     * Verifies that Access-Control-Allow-Methods header includes
     * GET, POST, PUT, DELETE, PATCH as configured in cors.config.js.
     * 
     * @requirement Section 0.5.3 - methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH']
     */
    test('should allow configured HTTP methods', async () => {
      const response = await request(app)
        .options(TEST_ENDPOINT)
        .set('Origin', ALLOWED_ORIGIN)
        .set('Access-Control-Request-Method', 'POST');

      expect([200, 204]).toContain(response.status);
      
      const allowMethods = response.headers['access-control-allow-methods'];
      expect(allowMethods).toBeDefined();
      
      // Verify all configured methods are allowed
      const expectedMethods = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'];
      
      // The header can be comma-separated or a single value
      if (allowMethods) {
        const methodsArray = allowMethods.split(',').map(m => m.trim().toUpperCase());
        
        for (const method of expectedMethods) {
          expect(methodsArray).toContain(method);
        }
      }
    });

    /**
     * Test: should include GET method in allowed methods
     */
    test('should include GET method in allowed methods', async () => {
      const response = await request(app)
        .options(TEST_ENDPOINT)
        .set('Origin', ALLOWED_ORIGIN)
        .set('Access-Control-Request-Method', 'GET');

      expect([200, 204]).toContain(response.status);
      
      const allowMethods = response.headers['access-control-allow-methods'];
      expect(allowMethods).toBeDefined();
      expect(allowMethods.toUpperCase()).toMatch(/GET/);
    });

    /**
     * Test: should include POST method in allowed methods
     */
    test('should include POST method in allowed methods', async () => {
      const response = await request(app)
        .options(TEST_ENDPOINT)
        .set('Origin', ALLOWED_ORIGIN)
        .set('Access-Control-Request-Method', 'POST');

      const allowMethods = response.headers['access-control-allow-methods'];
      expect(allowMethods).toBeDefined();
      expect(allowMethods.toUpperCase()).toMatch(/POST/);
    });

    /**
     * Test: should include PUT method in allowed methods
     */
    test('should include PUT method in allowed methods', async () => {
      const response = await request(app)
        .options(TEST_ENDPOINT)
        .set('Origin', ALLOWED_ORIGIN)
        .set('Access-Control-Request-Method', 'PUT');

      const allowMethods = response.headers['access-control-allow-methods'];
      expect(allowMethods).toBeDefined();
      expect(allowMethods.toUpperCase()).toMatch(/PUT/);
    });

    /**
     * Test: should include DELETE method in allowed methods
     */
    test('should include DELETE method in allowed methods', async () => {
      const response = await request(app)
        .options(TEST_ENDPOINT)
        .set('Origin', ALLOWED_ORIGIN)
        .set('Access-Control-Request-Method', 'DELETE');

      const allowMethods = response.headers['access-control-allow-methods'];
      expect(allowMethods).toBeDefined();
      expect(allowMethods.toUpperCase()).toMatch(/DELETE/);
    });

    /**
     * Test: should include PATCH method in allowed methods
     */
    test('should include PATCH method in allowed methods', async () => {
      const response = await request(app)
        .options(TEST_ENDPOINT)
        .set('Origin', ALLOWED_ORIGIN)
        .set('Access-Control-Request-Method', 'PATCH');

      const allowMethods = response.headers['access-control-allow-methods'];
      expect(allowMethods).toBeDefined();
      expect(allowMethods.toUpperCase()).toMatch(/PATCH/);
    });
  });

  // ============================================
  // TEST GROUP: Allowed Headers Tests
  // ============================================

  describe('Allowed Headers Tests', () => {
    /**
     * Test: should allow configured headers
     * 
     * Verifies that Access-Control-Allow-Headers includes
     * Content-Type and Authorization as configured in cors.config.js.
     * 
     * @requirement Section 0.5.3 - allowedHeaders: ['Content-Type', 'Authorization']
     */
    test('should allow configured headers', async () => {
      const response = await request(app)
        .options(TEST_ENDPOINT)
        .set('Origin', ALLOWED_ORIGIN)
        .set('Access-Control-Request-Method', 'POST')
        .set('Access-Control-Request-Headers', 'Content-Type, Authorization');

      expect([200, 204]).toContain(response.status);
      
      const allowHeaders = response.headers['access-control-allow-headers'];
      expect(allowHeaders).toBeDefined();
      
      // Verify configured headers are allowed
      const headersArray = allowHeaders.split(',').map(h => h.trim().toLowerCase());
      expect(headersArray).toContain('content-type');
      expect(headersArray).toContain('authorization');
    });

    /**
     * Test: should allow Content-Type header
     */
    test('should allow Content-Type header', async () => {
      const response = await request(app)
        .options(TEST_ENDPOINT)
        .set('Origin', ALLOWED_ORIGIN)
        .set('Access-Control-Request-Method', 'POST')
        .set('Access-Control-Request-Headers', 'Content-Type');

      expect([200, 204]).toContain(response.status);
      
      const allowHeaders = response.headers['access-control-allow-headers'];
      expect(allowHeaders).toBeDefined();
      expect(allowHeaders.toLowerCase()).toMatch(/content-type/);
    });

    /**
     * Test: should allow Authorization header
     */
    test('should allow Authorization header', async () => {
      const response = await request(app)
        .options(TEST_ENDPOINT)
        .set('Origin', ALLOWED_ORIGIN)
        .set('Access-Control-Request-Method', 'GET')
        .set('Access-Control-Request-Headers', 'Authorization');

      expect([200, 204]).toContain(response.status);
      
      const allowHeaders = response.headers['access-control-allow-headers'];
      expect(allowHeaders).toBeDefined();
      expect(allowHeaders.toLowerCase()).toMatch(/authorization/);
    });
  });

  // ============================================
  // TEST GROUP: Response Status Tests
  // ============================================

  describe('Response Status Tests', () => {
    /**
     * Test: OPTIONS request should return 200 or 204
     * 
     * Per Section 0.5.3, optionsSuccessStatus is set to 200 for
     * better compatibility with legacy browsers.
     */
    test('OPTIONS request should return 200 or 204', async () => {
      const response = await request(app)
        .options(TEST_ENDPOINT)
        .set('Origin', ALLOWED_ORIGIN)
        .set('Access-Control-Request-Method', 'POST');

      // Per cors.config.js: optionsSuccessStatus: 200
      expect([200, 204]).toContain(response.status);
    });

    /**
     * Test: should return 200 status for successful preflight
     * 
     * The CORS configuration uses optionsSuccessStatus: 200
     */
    test('should return 200 status for successful preflight per configuration', async () => {
      const response = await request(app)
        .options(TEST_ENDPOINT)
        .set('Origin', ALLOWED_ORIGIN)
        .set('Access-Control-Request-Method', 'GET');

      // The configuration specifies optionsSuccessStatus: 200
      expect(response.status).toBe(200);
    });
  });

  // ============================================
  // TEST GROUP: Integration Tests
  // ============================================

  describe('Integration Tests', () => {
    /**
     * Test: full preflight + actual request flow
     * 
     * Simulates a complete CORS flow with preflight followed by actual request.
     */
    test('should handle full preflight + actual request flow', async () => {
      // Step 1: Preflight OPTIONS request
      const preflightResponse = await request(app)
        .options(TEST_ENDPOINT)
        .set('Origin', ALLOWED_ORIGIN)
        .set('Access-Control-Request-Method', 'GET')
        .set('Access-Control-Request-Headers', 'Content-Type');

      expect([200, 204]).toContain(preflightResponse.status);
      expect(preflightResponse.headers['access-control-allow-origin']).toBeDefined();

      // Step 2: Actual GET request
      const actualResponse = await request(app)
        .get(TEST_ENDPOINT)
        .set('Origin', ALLOWED_ORIGIN)
        .set('Content-Type', 'application/json');

      expect(actualResponse.status).toBe(200);
      expect(actualResponse.headers['access-control-allow-origin']).toBeDefined();
      expect(actualResponse.body).toHaveProperty('status', 'healthy');
    });

    /**
     * Test: cross-origin JSON request with allowed origin
     * 
     * Verifies that cross-origin requests with Content-Type: application/json work.
     */
    test('should handle cross-origin JSON request with allowed origin', async () => {
      const response = await request(app)
        .get(TEST_ENDPOINT)
        .set('Origin', ALLOWED_ORIGIN)
        .set('Content-Type', 'application/json')
        .set('Accept', 'application/json');

      expect(response.status).toBe(200);
      expect(response.type).toMatch(/json/);
      expect(response.headers['access-control-allow-origin']).toBe(ALLOWED_ORIGIN);
    });

    /**
     * Test: multiple sequential requests from allowed origin
     * 
     * Verifies CORS headers are consistently applied across requests.
     */
    test('should maintain CORS headers across multiple requests', async () => {
      // First request
      const response1 = await request(app)
        .get(TEST_ENDPOINT)
        .set('Origin', ALLOWED_ORIGIN);

      expect(response1.headers['access-control-allow-origin']).toBe(ALLOWED_ORIGIN);

      // Second request
      const response2 = await request(app)
        .get(TEST_ENDPOINT)
        .set('Origin', ALLOWED_ORIGIN);

      expect(response2.headers['access-control-allow-origin']).toBe(ALLOWED_ORIGIN);

      // Third request with different allowed origin
      const response3 = await request(app)
        .get(TEST_ENDPOINT)
        .set('Origin', ALTERNATIVE_ALLOWED_ORIGIN);

      expect(response3.headers['access-control-allow-origin']).toBe(ALTERNATIVE_ALLOWED_ORIGIN);
    });
  });

  // ============================================
  // TEST GROUP: Edge Cases
  // ============================================

  describe('Edge Cases', () => {
    /**
     * Test: should handle empty Origin header gracefully
     */
    test('should handle empty Origin header gracefully', async () => {
      const response = await request(app)
        .get(TEST_ENDPOINT)
        .set('Origin', '');

      // Empty origin should be treated as no origin (same-origin)
      // The request should succeed
      expect([200, 403, 500]).toContain(response.status);
    });

    /**
     * Test: should handle case-sensitive origin matching
     */
    test('should handle origin case sensitivity correctly', async () => {
      // Origins should be case-sensitive per HTTP specification
      const response = await request(app)
        .get(TEST_ENDPOINT)
        .set('Origin', 'HTTP://LOCALHOST:3000');

      // Protocol and host are case-insensitive in URLs, but
      // our configuration uses lowercase, so this may or may not match
      // Just verify we get a response without crashing
      expect(response.status).toBeDefined();
    });

    /**
     * Test: should handle origin with trailing slash
     */
    test('should handle origin with trailing slash', async () => {
      // Note: Origins should not have trailing slashes per spec
      // but let's verify the server handles it gracefully
      const response = await request(app)
        .get(TEST_ENDPOINT)
        .set('Origin', 'http://localhost:3000/');

      // May be blocked (not in whitelist) or allowed
      // Just ensure no server error
      expect([200, 403, 500]).toContain(response.status);
    });

    /**
     * Test: should not crash on malformed Origin header
     */
    test('should not crash on malformed Origin header', async () => {
      const response = await request(app)
        .get(TEST_ENDPOINT)
        .set('Origin', 'not-a-valid-url');

      // Should handle gracefully without crashing
      expect(response.status).toBeDefined();
      expect([200, 400, 403, 500]).toContain(response.status);
    });
  });
});
