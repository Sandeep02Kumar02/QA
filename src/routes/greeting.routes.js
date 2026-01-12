/**
 * Greeting Routes Module
 * 
 * Provides endpoints for time-based greeting messages.
 * These endpoints return simple greeting responses for demonstrating
 * Express.js API functionality.
 * 
 * Security Features:
 * - Public rate limiting (more permissive for demonstration purposes)
 * - No sensitive information exposure
 * - Lightweight responses
 * 
 * Endpoints:
 * - GET /morning   - Returns "Good morning" greeting
 * - GET /afternoon - Returns "Good afternoon" greeting
 * - GET /evening   - Returns "Good evening" greeting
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
 * More permissive than general API rate limiting (30 requests/minute)
 * to allow frequent access without triggering rate limits
 */
router.use(publicLimiter);

/**
 * GET /morning - Good Morning Greeting
 * 
 * Returns a "Good morning" greeting message with timestamp.
 * 
 * @route GET /greeting/morning
 * @returns {object} Greeting response
 * @example
 * // Response
 * {
 *   "message": "Good morning",
 *   "timestamp": "2024-01-15T10:30:00.000Z"
 * }
 */
router.get('/morning', (req, res) => {
  res.status(200).json({
    message: 'Good morning',
    timestamp: new Date().toISOString()
  });
});

/**
 * GET /afternoon - Good Afternoon Greeting
 * 
 * Returns a "Good afternoon" greeting message with timestamp.
 * 
 * @route GET /greeting/afternoon
 * @returns {object} Greeting response
 * @example
 * // Response
 * {
 *   "message": "Good afternoon",
 *   "timestamp": "2024-01-15T14:30:00.000Z"
 * }
 */
router.get('/afternoon', (req, res) => {
  res.status(200).json({
    message: 'Good afternoon',
    timestamp: new Date().toISOString()
  });
});

/**
 * GET /evening - Good Evening Greeting
 * 
 * Returns a "Good evening" greeting message with timestamp.
 * 
 * @route GET /greeting/evening
 * @returns {object} Greeting response
 * @example
 * // Response
 * {
 *   "message": "Good evening",
 *   "timestamp": "2024-01-15T19:30:00.000Z"
 * }
 */
router.get('/evening', (req, res) => {
  res.status(200).json({
    message: 'Good evening',
    timestamp: new Date().toISOString()
  });
});

export default router;
