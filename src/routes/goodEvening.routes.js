/**
 * Good Evening Route Module
 * 
 * Provides a plain-text greeting endpoint.
 * Mounted at the application root under /good-evening, so it inherits the
 * application-level security middleware stack (rate limiting, CORS, helmet,
 * body parsing) and the Not Found / Error handlers registered after it.
 * 
 * Endpoints:
 * - GET /         - Plain-text "Good evening" greeting (served as GET /good-evening)
 * 
 * @module routes/goodEvening
 */

import { Router } from 'express';

/**
 * Express Router instance for the good evening route
 * @type {Router}
 */
const router = Router();

/**
 * GET / - Good Evening Greeting
 * 
 * Returns the literal string "Good evening" as a plain-text response.
 * 
 * @route GET /good-evening
 * @returns {string} 200 - "Good evening" (text/plain)
 * @example
 * // Response (Content-Type: text/plain; charset=utf-8)
 * Good evening
 */
router.get('/', (req, res) => {
  res.status(200).type('text/plain').send('Good evening');
});

export default router;
