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
 * - The timestamp field is a VALID ISO-8601 string (strict regex + canonical
 *   round-trip through Date, not merely a string type check)
 * - GET /api discovery advertises endpoints.goodEvening and preserves the four
 *   existing health entries (discovery-contract regression guard)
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
   * - Body timestamp is a valid ISO-8601 string (strict format + round-trip)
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

    // Timestamp must be a VALID ISO-8601 string, not merely any string.
    // The literal format is asserted with a strict regex matching the exact
    // shape produced by Date.prototype.toISOString() (e.g.
    // "2024-01-15T10:30:00.000Z"), and a canonical round-trip through Date
    // proves the value is a real, well-formed instant. A malformed value such
    // as "not-an-iso-date" would fail both the regex and the round-trip.
    const timestamp = res.body.timestamp;
    expect(typeof timestamp).toBe('string');
    expect(timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
    expect(new Date(timestamp).toISOString()).toBe(timestamp);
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

/**
 * API Discovery Contract Tests
 *
 * Regression guard for the GET /api root discovery document defined by the
 * route aggregator (src/routes/index.js). The greeting feature adds a new
 * `goodEvening` entry to the discovery `endpoints` map; this suite proves that
 * entry is present AND that the four pre-existing health entries remain intact,
 * so the discovery contract cannot silently regress (a removed or renamed entry
 * would fail here) while the committed test suite stays green.
 *
 * Kept to a SINGLE request to respect the inherited rate limiters (see the
 * design note above) and guarantee this suite never trips a 429 response.
 */
describe('GET /api discovery document', () => {
  /**
   * Root discovery endpoint. src/index.js mounts the aggregator at '/api'
   * (app.use('/api', routes)), so the aggregator's root handler resolves here.
   */
  const DISCOVERY_ENDPOINT = '/api';

  /**
   * Test: Discovery map advertises the greeting endpoint and preserves health
   *
   * Verifies, within a single HTTP request, that GET /api:
   * - Responds with HTTP 200 and application/json
   * - Exposes the standard success/message envelope
   * - Advertises the new greeting endpoint at endpoints.goodEvening
   * - Preserves all four existing health discovery entries unchanged
   *
   * This protects both the AAP "keep API discovery accurate" requirement and
   * the backward compatibility of the existing discovery contract. The dynamic
   * `version` field is intentionally NOT asserted (it is environment-derived).
   */
  test('advertises goodEvening and preserves the four health entries', async () => {
    const res = await request(app)
      .get(DISCOVERY_ENDPOINT)
      .expect(200)
      .expect('Content-Type', /json/);

    // Standard JSON envelope for the discovery document.
    expect(res.body.success).toBe(true);
    expect(res.body.message).toBe('Secure Express API');

    // The discovery map must be an object exposing the live route catalog.
    expect(typeof res.body.endpoints).toBe('object');
    expect(res.body.endpoints).not.toBeNull();

    // The net-new greeting endpoint MUST be advertised at the exact path.
    expect(res.body.endpoints.goodEvening).toBe('/api/good-evening');

    // All four pre-existing health entries MUST remain unchanged (no regression).
    expect(res.body.endpoints.health).toBe('/api/health');
    expect(res.body.endpoints.healthReady).toBe('/api/health/ready');
    expect(res.body.endpoints.healthLive).toBe('/api/health/live');
    expect(res.body.endpoints.healthInfo).toBe('/api/health/info');
  });
});
