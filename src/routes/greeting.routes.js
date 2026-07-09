/**
 * Greeting Routes Module
 *
 * Provides simple, static greeting endpoints for the tutorial/demo surface of
 * the API. Each endpoint returns a fixed, plain-text greeting string and holds
 * no state, performs no I/O, and reads no request input — making the responses
 * fully deterministic and trivially cacheable.
 *
 * Design Notes:
 * - Responses are emitted as `Content-Type: text/plain` with the raw greeting
 *   as the body (no JSON wrapping), honoring the literal "returns the response
 *   '...'" phrasing of the originating request.
 * - No route-specific middleware is applied here. Unlike the health routes,
 *   this module intentionally omits any router-level rate limiter. The
 *   endpoints inherit the global security pipeline — trust proxy, the
 *   `generalLimiter` ("Standard" tier) rate limiting, CORS, Helmet, and body
 *   parsing — purely by virtue of being mounted beneath the `/api` router in
 *   `src/index.js`. Security is inherited, never duplicated.
 *
 * Endpoints (paths shown relative to this router's mount point `/greeting`):
 * - GET /evening  - Returns the plain-text greeting "Good evening"
 * - GET /hello    - Returns the plain-text greeting "Hello world"
 *
 * @module routes/greeting
 */

import { Router } from 'express';

/**
 * Express Router instance for greeting routes.
 *
 * Mounted at `/greeting` by the aggregator router (`src/routes/index.js`),
 * yielding the fully-qualified paths `GET /api/greeting/evening` and
 * `GET /api/greeting/hello`.
 *
 * @type {Router}
 */
const router = Router();

/**
 * GET /evening - Evening Greeting
 *
 * Returns the exact, case-sensitive plain-text greeting "Good evening".
 * Stateless and side-effect free; the response never varies.
 *
 * @route GET /greeting/evening
 * @returns {string} 200 - Plain-text body: "Good evening"
 * @example
 * // Request
 * GET /api/greeting/evening
 *
 * // Response (Content-Type: text/plain)
 * Good evening
 */
router.get('/evening', (req, res) => {
  res.status(200).type('text/plain').send('Good evening');
});

/**
 * GET /hello - Hello Greeting
 *
 * Returns the exact, case-sensitive plain-text greeting "Hello world".
 * Reconciles the tutorial's described "Hello world" baseline. Stateless and
 * side-effect free; the response never varies.
 *
 * @route GET /greeting/hello
 * @returns {string} 200 - Plain-text body: "Hello world"
 * @example
 * // Request
 * GET /api/greeting/hello
 *
 * // Response (Content-Type: text/plain)
 * Hello world
 */
router.get('/hello', (req, res) => {
  res.status(200).type('text/plain').send('Hello world');
});

export default router;
