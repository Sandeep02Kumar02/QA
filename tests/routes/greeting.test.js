/**
 * Greeting Routes Test Suite
 *
 * Route-level test file verifying that the greeting endpoints introduced by the
 * greeting router return the correct HTTP status and the exact, case-sensitive
 * plain-text greeting bodies through the fully-secured `/api` request pipeline.
 *
 * Endpoints Under Test:
 * - GET /api/greeting/evening - Returns HTTP 200 with plain-text body "Good evening"
 * - GET /api/greeting/hello   - Returns HTTP 200 with plain-text body "Hello world"
 *
 * Test Coverage:
 * - HTTP 200 status code for both greeting endpoints
 * - Exact, byte-for-byte, case-sensitive response bodies ("Good evening", "Hello world")
 * - `text/plain` Content-Type contract (the handlers emit plain text, not JSON)
 *
 * Implementation Notes:
 * - The endpoints emit `Content-Type: text/plain`; therefore assertions target
 *   `response.text` (the raw body). Under Supertest, `response.body` is an empty
 *   object `{}` for non-JSON responses, so it must NOT be used here.
 * - The greeting router is mounted at `/greeting` beneath the aggregator router,
 *   which is itself mounted at `/api` in `src/index.js`, yielding the reachable
 *   paths `/api/greeting/evening` and `/api/greeting/hello`.
 * - Importing `{ app }` from `../../src/index.js` does not start an HTTP listener
 *   because the server bootstrap is guarded against `NODE_ENV === 'test'`, which
 *   Jest sets automatically. No `beforeAll`/`afterAll` lifecycle is required and
 *   no open handles are leaked; Supertest binds an ephemeral port per request.
 *
 * Testing Standards Applied:
 * - Jest + Supertest ESM convention (matches tests/security/*.test.js)
 * - Exact-equality assertions for deterministic, static responses
 *
 * @module tests/routes/greeting
 * @requires supertest
 * @requires jest
 */

import request from 'supertest';
import { app } from '../../src/index.js';

/**
 * Greeting Routes Tests
 *
 * Test suite validating that both greeting endpoints resolve through the
 * existing secured `/api` pipeline and return the precise plain-text bodies
 * requested by the feature. Each test is self-contained and issues a single
 * GET request against the imported Express application instance.
 */
describe('Greeting Routes', () => {
  /**
   * Test: GET /api/greeting/evening
   *
   * Verifies the evening greeting endpoint responds with HTTP 200 and the
   * exact, case-sensitive plain-text body "Good evening".
   *
   * Assertions:
   * - Status code is exactly 200
   * - Response body (response.text) is exactly "Good evening"
   * - Content-Type header advertises text/plain
   */
  test('GET /api/greeting/evening returns 200 and exact body "Good evening"', async () => {
    const response = await request(app).get('/api/greeting/evening');

    // The endpoint must succeed with a 200 OK status.
    expect(response.status).toBe(200);

    // The body must be the exact, case-sensitive plain-text greeting.
    // Assert on response.text (raw body) — NOT response.body, which is {} for
    // non-JSON (text/plain) responses under Supertest.
    expect(response.text).toBe('Good evening');

    // The handler emits Content-Type: text/plain; lock the plain-text contract.
    expect(response.headers['content-type']).toMatch(/text\/plain/);
  });

  /**
   * Test: GET /api/greeting/hello
   *
   * Verifies the hello greeting endpoint responds with HTTP 200 and the
   * exact, case-sensitive plain-text body "Hello world".
   *
   * Assertions:
   * - Status code is exactly 200
   * - Response body (response.text) is exactly "Hello world"
   * - Content-Type header advertises text/plain
   */
  test('GET /api/greeting/hello returns 200 and exact body "Hello world"', async () => {
    const response = await request(app).get('/api/greeting/hello');

    // The endpoint must succeed with a 200 OK status.
    expect(response.status).toBe(200);

    // The body must be the exact, case-sensitive plain-text greeting.
    // Assert on response.text (raw body) — NOT response.body, which is {} for
    // non-JSON (text/plain) responses under Supertest.
    expect(response.text).toBe('Hello world');

    // The handler emits Content-Type: text/plain; lock the plain-text contract.
    expect(response.headers['content-type']).toMatch(/text\/plain/);
  });
});
