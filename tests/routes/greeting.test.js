/**
 * Greeting Endpoint Test Suite
 * 
 * Comprehensive test file for verifying that the GET /api/greeting endpoint
 * correctly returns a "Good evening" greeting message with proper JSON structure
 * and security headers from the middleware stack.
 * 
 * Test Coverage:
 * - HTTP 200 status code for successful requests
 * - Response body structure verification (success, message, timestamp)
 * - Message content "Good evening" verification
 * - Timestamp format validation (ISO 8601)
 * - Content-Type application/json verification
 * - Security header inheritance (CSP, X-Frame-Options, X-Content-Type-Options)
 * 
 * Security Standards Applied:
 * - All security middleware (Helmet, CORS, rate limiting) automatically applied
 * - Response follows consistent API format with other endpoints
 * 
 * @module tests/routes/greeting.test
 * @requires supertest
 * @requires jest
 * @see src/routes/index.js
 */

import request from 'supertest';
import { app } from '../../src/index.js';

/**
 * Greeting Endpoint Tests
 * 
 * Test suite for verifying the GET /api/greeting endpoint functions correctly
 * and returns the expected response format with security headers.
 * 
 * Tests are organized to verify:
 * 1. Basic response functionality (status, content-type)
 * 2. Response body structure and content
 * 3. Security header inheritance from middleware stack
 */
describe('Greeting Endpoint Tests', () => {
  /**
   * Test endpoint for greeting verification
   */
  const TEST_ENDPOINT = '/api/greeting';

  /**
   * Test: HTTP 200 Status Code
   * 
   * Verifies that the greeting endpoint returns a 200 OK status
   * for successful GET requests.
   * 
   * Requirement: System must implement GET /api/greeting endpoint
   */
  test('should return 200 status code', async () => {
    const response = await request(app)
      .get(TEST_ENDPOINT);

    expect(response.status).toBe(200);
  });

  /**
   * Test: Content-Type Header
   * 
   * Verifies that the response Content-Type is application/json,
   * following the API response format standard.
   * 
   * Requirement: Response should be JSON to maintain consistency
   */
  test('should return Content-Type application/json', async () => {
    const response = await request(app)
      .get(TEST_ENDPOINT);

    expect(response.headers['content-type']).toMatch(/application\/json/);
  });

  /**
   * Test: Success Flag in Response Body
   * 
   * Verifies that the response body contains success: true,
   * following the established response pattern.
   * 
   * Requirement: Test must verify response body structure
   */
  test('should return success: true in response body', async () => {
    const response = await request(app)
      .get(TEST_ENDPOINT);

    expect(response.body).toHaveProperty('success');
    expect(response.body.success).toBe(true);
  });

  /**
   * Test: Message Content Verification
   * 
   * Verifies that the response message is exactly "Good evening"
   * as specified in the feature requirements.
   * 
   * Requirement: Endpoint should return "Good evening" message
   */
  test('should return message: "Good evening" in response body', async () => {
    const response = await request(app)
      .get(TEST_ENDPOINT);

    expect(response.body).toHaveProperty('message');
    expect(response.body.message).toBe('Good evening');
  });

  /**
   * Test: Timestamp in Response Body
   * 
   * Verifies that the response includes a valid ISO 8601 timestamp
   * following the established response pattern.
   * 
   * Requirement: Test must verify response body structure
   */
  test('should include timestamp in response body', async () => {
    const response = await request(app)
      .get(TEST_ENDPOINT);

    expect(response.body).toHaveProperty('timestamp');
    
    // Verify timestamp is a valid ISO 8601 date string
    const timestamp = response.body.timestamp;
    const parsedDate = new Date(timestamp);
    expect(parsedDate.toISOString()).toBe(timestamp);
  });

  /**
   * Test: Complete Response Structure
   * 
   * Verifies the complete response body matches the expected format
   * with all required fields present and correctly typed.
   * 
   * Expected format:
   * {
   *   "success": true,
   *   "message": "Good evening",
   *   "timestamp": "2024-01-15T10:30:00.000Z"
   * }
   */
  test('should return complete response structure', async () => {
    const response = await request(app)
      .get(TEST_ENDPOINT);

    expect(response.body).toEqual(
      expect.objectContaining({
        success: true,
        message: 'Good evening',
        timestamp: expect.any(String)
      })
    );
  });

  /**
   * Test: Content-Security-Policy Header
   * 
   * Verifies that the greeting endpoint inherits the CSP header
   * from the Helmet middleware stack.
   * 
   * Requirement: Test must verify security headers are present
   */
  test('should include Content-Security-Policy header', async () => {
    const response = await request(app)
      .get(TEST_ENDPOINT);

    expect(response.headers['content-security-policy']).toBeDefined();
    expect(response.headers['content-security-policy']).toMatch(/default-src\s+'self'/);
  });

  /**
   * Test: X-Frame-Options Header
   * 
   * Verifies that the X-Frame-Options header is present to prevent
   * clickjacking attacks. Should be SAMEORIGIN or DENY.
   * 
   * Requirement: Test must verify security headers are present
   */
  test('should include X-Frame-Options header', async () => {
    const response = await request(app)
      .get(TEST_ENDPOINT);

    expect(response.headers['x-frame-options']).toBeDefined();
    expect(['SAMEORIGIN', 'DENY']).toContain(response.headers['x-frame-options']);
  });

  /**
   * Test: X-Content-Type-Options Header
   * 
   * Verifies that the X-Content-Type-Options header is set to 'nosniff'
   * to prevent MIME-type sniffing attacks.
   * 
   * Requirement: Test must verify security headers are present
   */
  test('should include X-Content-Type-Options: nosniff header', async () => {
    const response = await request(app)
      .get(TEST_ENDPOINT);

    expect(response.headers['x-content-type-options']).toBe('nosniff');
  });

  /**
   * Test: X-Powered-By Header Removal
   * 
   * Verifies that the X-Powered-By header is NOT present,
   * reducing server fingerprinting opportunities.
   * 
   * Security Best Practice: Hide server technology information
   */
  test('should NOT include X-Powered-By header', async () => {
    const response = await request(app)
      .get(TEST_ENDPOINT);

    expect(response.headers['x-powered-by']).toBeUndefined();
  });

  /**
   * Test: Strict-Transport-Security Header
   * 
   * Verifies that HSTS header is present for secure transport enforcement.
   * 
   * Requirement: Test must verify security headers are present
   */
  test('should include Strict-Transport-Security header', async () => {
    const response = await request(app)
      .get(TEST_ENDPOINT);

    expect(response.headers['strict-transport-security']).toBeDefined();
    expect(response.headers['strict-transport-security']).toMatch(/max-age=/);
  });
});
