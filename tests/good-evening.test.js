/**
 * Good Evening Endpoint Test Suite
 * 
 * Test file for verifying the GET /good-evening endpoint returns the
 * plain-text "Good evening" greeting, and that registering it leaves the
 * existing API endpoints and HTTP method processing unchanged.
 * 
 * Test Coverage:
 * - GET /good-evening returns HTTP 200
 * - Response body equals the exact string "Good evening"
 * - Content-Type is text/plain
 * - Non-GET methods on /good-evening fall through to the 404 JSON envelope
 * - GET /api discovery response and its endpoints map are unchanged
 * - GET /api/health basic health check is unchanged
 * - GET /hello-world keeps its existing 404 Not Found response
 * 
 * Tests run against the exported Express app via Supertest, so the
 * application is constructed with every route registered without binding
 * a network port.
 * 
 * @module tests/good-evening.test
 * @requires supertest
 * @requires jest
 */

import request from 'supertest';
import { app } from '../src/index.js';

/**
 * Good Evening Endpoint Tests
 * 
 * Test suite for verifying the GET /good-evening endpoint contract
 * and the preservation of existing endpoint behavior.
 */
describe('Good Evening Endpoint Tests', () => {
  /**
   * Endpoint under test
   */
  const TEST_ENDPOINT = '/good-evening';

  /**
   * Test: HTTP 200 Status
   * 
   * Verifies that a GET request to /good-evening succeeds.
   */
  test('should return HTTP 200 for GET /good-evening', async () => {
    const response = await request(app)
      .get(TEST_ENDPOINT);

    expect(response.status).toBe(200);
  });

  /**
   * Test: Exact Response Body
   * 
   * Verifies that the response body is exactly "Good evening",
   * with no quotes, JSON wrapping, or trailing newline.
   */
  test('should return the exact string "Good evening"', async () => {
    const response = await request(app)
      .get(TEST_ENDPOINT);

    expect(response.text).toBe('Good evening');
  });

  /**
   * Test: Plain-Text Content-Type
   * 
   * Verifies that the response is served as text/plain.
   */
  test('should respond with text/plain Content-Type', async () => {
    const response = await request(app)
      .get(TEST_ENDPOINT);

    expect(response.headers['content-type']).toMatch(/^text\/plain/);
  });

  /**
   * Test: Non-GET Method Processing
   * 
   * Verifies that only GET is handled. Other methods fall through to
   * the existing Not Found handler and receive its JSON error envelope.
   */
  test('should return 404 JSON for POST /good-evening', async () => {
    const response = await request(app)
      .post(TEST_ENDPOINT);

    expect(response.status).toBe(404);
    expect(response.headers['content-type']).toMatch(/application\/json/);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe('Route not found: POST /good-evening');
    expect(response.body.method).toBe('POST');
    expect(response.body.path).toBe('/good-evening');
  });

  /**
   * Existing Endpoints Unchanged
   * 
   * Verifies that registering /good-evening does not alter the
   * behavior of the endpoints that existed before it.
   */
  describe('Existing endpoints unchanged', () => {
    /**
     * Test: API Discovery Endpoint
     * 
     * Verifies that GET /api still returns 200 JSON with its
     * original four-entry endpoints map.
     */
    test('should keep GET /api discovery response unchanged', async () => {
      const response = await request(app)
        .get('/api');

      expect(response.status).toBe(200);
      expect(response.headers['content-type']).toMatch(/application\/json/);
      expect(response.body.success).toBe(true);
      expect(response.body.endpoints).toEqual({
        health: '/api/health',
        healthReady: '/api/health/ready',
        healthLive: '/api/health/live',
        healthInfo: '/api/health/info'
      });
    });

    /**
     * Test: Basic Health Check
     * 
     * Verifies that GET /api/health still reports a healthy status.
     */
    test('should keep GET /api/health returning healthy status', async () => {
      const response = await request(app)
        .get('/api/health');

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('healthy');
    });

    /**
     * Test: Hello World Path
     * 
     * Verifies that GET /hello-world keeps its existing behavior:
     * no such route is defined, so it returns the 404 JSON envelope.
     */
    test('should keep GET /hello-world returning 404 Not Found', async () => {
      const response = await request(app)
        .get('/hello-world');

      expect(response.status).toBe(404);
      expect(response.headers['content-type']).toMatch(/application\/json/);
      expect(response.body.message).toBe('Route not found: GET /hello-world');
    });
  });
});
