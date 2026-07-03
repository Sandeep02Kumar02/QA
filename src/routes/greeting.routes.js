/**
 * Greeting Routes Module
 *
 * Provides a simple greeting endpoint that returns "Good evening".
 * Mirrors the modular router pattern used by health.routes.js.
 *
 * Security Features:
 * - Inherits the application-level security middleware stack
 *   (rate limiting, CORS, Helmet, body parsing) applied in src/index.js
 * - Returns a static, non-sensitive greeting with no user input
 *
 * Endpoints:
 * - GET /  - Returns { success, message: 'Good evening', timestamp }
 *
 * @module routes/greeting
 */

import { Router } from 'express';

/**
 * Express Router instance for greeting routes
 * @type {Router}
 */
const router = Router();

/**
 * GET / - Greeting Endpoint
 *
 * Returns a static "Good evening" greeting as a JSON envelope,
 * consistent with the JSON-only response conventions of this API.
 *
 * @route GET /api/greeting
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
