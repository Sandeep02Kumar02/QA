/**
 * Main Route Aggregator Module
 * 
 * Central routing hub that imports and mounts all route modules for the
 * secure Express.js API. Organizes routes with their respective middleware
 * chains and exports the combined router for use in the main application.
 * 
 * Route Structure:
 * - /health - Health check routes (monitoring, readiness, liveness)
 * - /api/* - Future API routes
 * 
 * @module routes
 */

import { Router } from 'express';
import healthRoutes from './health.routes.js';
import { validateRequest } from '../middleware/validator.js';

/**
 * Express Router instance serving as the main route aggregator
 * @type {Router}
 */
const router = Router();

/**
 * Root API Information
 * 
 * Returns basic API information and available endpoints.
 * Useful for API discovery and documentation purposes.
 * 
 * @route GET /api
 * @returns {object} API information
 */
router.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Secure Express API',
    version: process.env.npm_package_version || process.env.APP_VERSION || '1.0.0',
    timestamp: new Date().toISOString(),
    endpoints: {
      health: '/api/health',
      healthReady: '/api/health/ready',
      healthLive: '/api/health/live',
      healthInfo: '/api/health/info'
    }
  });
});

/**
 * Mount Health Check Routes
 * 
 * Health routes are mounted at /health path and include:
 * - GET /api/health - Basic health check
 * - GET /api/health/ready - Readiness probe for container orchestration
 * - GET /api/health/live - Liveness probe for container orchestration
 * - GET /api/health/info - Application information
 * 
 * Uses public rate limiting (30 requests/minute) to allow
 * frequent monitoring without triggering rate limits.
 */
router.use('/health', healthRoutes);

/**
 * Example API Route with Validation (Template)
 * 
 * This demonstrates how to use validation middleware with routes.
 * Uncomment and modify for actual API routes.
 * 
 * @example
 * import { validateString, validateEmail, validateInteger } from '../middleware/validator.js';
 * 
 * router.post('/users',
 *   validateString('name', { min: 1, max: 100 }),
 *   validateEmail('email'),
 *   validateRequest,
 *   userController.createUser
 * );
 */

/**
 * Example Route with Custom Validation
 * 
 * Demonstrates using multiple validation chains.
 * Each validation chain runs independently.
 * validateRequest middleware checks all results.
 */
// router.post('/example',
//   validateString('title', { min: 1, max: 200 }),
//   validateString('description', { optional: true, max: 1000 }),
//   validateInteger('quantity', { min: 1, max: 100 }),
//   validateRequest,
//   (req, res) => {
//     // req.validatedData contains sanitized input
//     res.json({ success: true, data: req.validatedData });
//   }
// );

export { validateRequest };
export default router;
