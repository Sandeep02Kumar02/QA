/**
 * Greeting Endpoint Functional Test Suite
 *
 * Functional/behavioral tests for the "Good evening" greeting feature.
 * Validates the HTTP response contract of the GET /api/greeting endpoint
 * and confirms the GET /api discovery endpoint advertises the new route.
 *
 * These tests drive the real in-memory Express application, imported as a
 * named export from ../../src/index.js. The server does NOT auto-start under
 * NODE_ENV=test, so Supertest exercises the exported `app` object directly.
 *
 * Test Coverage:
 * - GET /api/greeting returns HTTP 200 with Content-Type application/json
 * - Response body: success === true, message === 'Good evening', timestamp is a string
 * - GET /api discovery advertises endpoints.greeting === '/api/greeting'
 *
 * @module tests/functional/greeting.test
 * @requires supertest
 * @requires jest
 */

import request from 'supertest';
import { app } from '../../src/index.js';

/**
 * Greeting Endpoint Tests
 *
 * Verifies the behavior of the newly added GET /api/greeting endpoint and
 * its registration in the API discovery contract exposed by GET /api.
 */
describe('Greeting Endpoint', () => {
  /**
   * Path of the greeting endpoint under test.
   * Mounted via router.use('/greeting', greetingRoutes) inside the /api aggregator.
   */
  const GREETING_ENDPOINT = '/api/greeting';

  /**
   * Path of the API discovery/root endpoint.
   */
  const API_ROOT = '/api';

  /**
   * Test: GET /api/greeting responds with HTTP 200 and JSON content type.
   *
   * The endpoint returns a JSON envelope via res.json(), which sets
   * Content-Type: application/json automatically.
   */
  it('should return HTTP 200 with application/json content type', async () => {
    const response = await request(app)
      .get(GREETING_ENDPOINT);

    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toMatch(/application\/json/);
  });

  /**
   * Test: GET /api/greeting returns the expected "Good evening" envelope.
   *
   * Asserts the exact response contract produced by src/routes/greeting.routes.js:
   * { success: true, message: 'Good evening', timestamp: <ISO-8601 string> }.
   */
  it('should return the "Good evening" greeting envelope', async () => {
    const response = await request(app)
      .get(GREETING_ENDPOINT);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe('Good evening');
    expect(typeof response.body.timestamp).toBe('string');
  });

  /**
   * Test: GET /api discovery endpoint advertises the greeting route.
   *
   * The /api discovery handler enumerates available routes in an `endpoints`
   * object; the greeting feature adds `greeting: '/api/greeting'`.
   */
  it('should advertise the greeting route in the API discovery endpoints', async () => {
    const response = await request(app)
      .get(API_ROOT);

    expect(response.status).toBe(200);
    expect(response.body.endpoints).toBeDefined();
    expect(response.body.endpoints.greeting).toBe('/api/greeting');
  });
});
