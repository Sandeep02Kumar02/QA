/**
 * Greeting Routes Module
 *
 * Provides a simple greeting endpoint that returns a "Good evening" response
 * as JSON. This module demonstrates the canonical router-module pattern used
 * throughout the secure Express.js API. It is designed to be mounted under
 * /good-evening by the main route aggregator (src/routes/index.js); once that
 * mount is wired, the endpoint resolves at the composed public path
 * /api/good-evening.
 *
 * Security Features:
 * - Public rate limiting (more permissive for lightweight public endpoints)
 * - No sensitive information exposure
 * - Inherits the global security pipeline (helmet, CORS, body parsing,
 *   centralized error handling) from the main application
 *
 * Endpoints:
 * - GET / - Returns a "Good evening" greeting
 *
 * @module routes/greeting
 */

import { Router } from 'express';
import { publicLimiter } from '../middleware/rateLimiter.js';

/**
 * Express Router instance for greeting routes
 * @type {Router}
 */
const router = Router();

/**
 * Apply public rate limiter to all greeting routes
 * More permissive than general API rate limiting (30 requests/minute) and
 * reused as-is for parity with the health routes. Security controls are
 * inherited, not duplicated: this reuses the exported limiter instance
 * rather than re-implementing or reconfiguring it.
 */
router.use(publicLimiter);

/**
 * GET / - Greeting
 *
 * Returns a static "Good evening" greeting as a JSON envelope consistent with
 * the API's response shape (success / message / timestamp). Takes no input and
 * performs no validation.
 *
 * @route GET / - Executable leaf route defined by this router.
 *   Intended future composed public path (after the aggregator mounts this
 *   router at /good-evening under the /api base): GET /api/good-evening.
 * @returns {object} 200 - Greeting response
 * @example
 * // Response
 * {
 *   "success": true,
 *   "message": "Good evening",
 *   "timestamp": "2024-01-15T10:30:00.000Z"
 * }
 */
router.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Good evening',
    timestamp: new Date().toISOString()
  });
});

export default router;
