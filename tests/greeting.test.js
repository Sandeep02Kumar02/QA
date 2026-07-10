/**
 * Greeting Endpoint Test Suite
 *
 * Automated coverage for the greeting endpoint that returns a "Good evening"
 * response. This suite verifies the feature's net-new deliverable: the
 * GET /api/good-evening endpoint implemented by the greeting router
 * (src/routes/greeting.routes.js) and mounted into the /api surface by the
 * route aggregator (src/routes/index.js).
 *
 * Composed public path:
 * The endpoint's full public path (/api/good-evening) is assembled from three
 * mounts:
 *   1. The greeting router handles '/'.
 *   2. The aggregator mounts the greeting router at '/good-evening'.
 *   3. src/index.js mounts the aggregator at '/api' (app.use('/api', routes)).
 * Supertest drives the fully composed Express application in-process, so the
 * request targets the composed path GET /api/good-evening and the response
 * flows through the global security pipeline (rate limiting, CORS, helmet,
 * body parsing, centralized error handling) unchanged.
 *
 * Test Coverage:
 * - HTTP 200 status for GET /api/good-evening
 * - application/json Content-Type
 * - Response envelope: { success: true, message: 'Good evening', timestamp }
 * - The message field equals the exact literal "Good evening"
 * - The timestamp field is present and is a string (ISO-8601)
 *
 * Design Notes:
 * - The application object is imported as a NAMED export from src/index.js.
 *   Importing it is safe because src/index.js suppresses server auto-start when
 *   NODE_ENV === 'test' (which Jest sets automatically); no real network
 *   listener is opened, so there are no open handles that would hang the runner.
 * - The greeting router applies a permissive public rate limiter
 *   (~30 requests/minute). Each test therefore issues exactly ONE request to
 *   stay well under that threshold and avoid spurious HTTP 429 responses.
 *
 * @module tests/greeting.test
 * @requires supertest
 * @requires jest
 */

import request from 'supertest';
import { app } from '../src/index.js';

/**
 * Greeting Endpoint Tests
 *
 * Test suite verifying the GET /api/good-evening endpoint returns the expected
 * HTTP 200 JSON "Good evening" response through the fully composed Express
 * application, with the global security middleware pipeline inherited from the
 * main application (src/index.js).
 */
describe('GET /api/good-evening', () => {
  /**
   * Composed public path for the greeting endpoint.
   * greeting router '/' + aggregator mount '/good-evening' + app base '/api'.
   */
  const TEST_ENDPOINT = '/api/good-evening';

  /**
   * Test: Successful greeting response contract
   *
   * Verifies the primary endpoint contract within a single HTTP request:
   * - Responds with HTTP 200
   * - Content-Type is application/json
   * - Body envelope exposes success: true
   * - Body message is the exact literal "Good evening"
   * - Body timestamp is present and is a string (ISO-8601)
   *
   * This is the canonical validation of the feature: the entire deliverable is
   * asserted against the literal message value "Good evening".
   */
  test('returns 200 with the "Good evening" greeting', async () => {
    const res = await request(app)
      .get(TEST_ENDPOINT)
      .expect(200)
      .expect('Content-Type', /json/);

    // Success envelope flag mirrors the API's standard JSON response shape.
    expect(res.body.success).toBe(true);

    // The single most important assertion: the exact literal greeting message
    // (capital G, lowercase e, single space, no surrounding/trailing chars).
    expect(res.body.message).toBe('Good evening');

    // Timestamp must be present and a string (ISO-8601 from toISOString()).
    expect(typeof res.body.timestamp).toBe('string');
  });

  /**
   * Test: Exact literal message value
   *
   * Focused regression guard asserting that the message field equals the exact
   * literal "Good evening". Kept to a single request to respect the endpoint's
   * public rate limiter and guarantee this suite never trips a 429 response.
   */
  test('responds with the exact literal message "Good evening"', async () => {
    const res = await request(app)
      .get(TEST_ENDPOINT)
      .expect(200);

    expect(res.body.message).toBe('Good evening');
  });
});
