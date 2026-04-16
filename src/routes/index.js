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
 * Security Features:
 * - All routes benefit from upstream security middleware (helmet, rate limiting)
 * - Input validation available via validateRequest middleware
 * - Route-specific rate limiting applied where needed
 * 
 * Available Endpoints:
 * - GET /api           - Root API information and endpoint discovery
 * - GET /api/greeting  - Good evening greeting message
 * - GET /api/health    - Basic health check
 * - GET /api/health/ready - Readiness probe for container orchestration
 * - GET /api/health/live  - Liveness probe for container orchestration
 * - GET /api/health/info  - Application information
 * 
 * @module routes
 */

import { Router } from 'express';
import healthRoutes from './health.routes.js';
import { validateRequest } from '../middleware/validator.js';

/**
 * Express Router instance serving as the main route aggregator.
 * This router is mounted at /api path in the main application.
 * @type {Router}
 */
const router = Router();

/**
 * Root API Information Endpoint
 * 
 * Returns basic API information and available endpoints.
 * Useful for API discovery, documentation purposes, and
 * client configuration.
 * 
 * @route GET /api
 * @returns {object} 200 - API information response
 * @example
 * // Response
 * {
 *   "success": true,
 *   "message": "Secure Express API",
 *   "version": "1.0.0",
 *   "timestamp": "2024-01-15T10:30:00.000Z",
 *   "endpoints": {
 *     "greeting": "/api/greeting",
 *     "health": "/api/health",
 *     "healthReady": "/api/health/ready",
 *     "healthLive": "/api/health/live",
 *     "healthInfo": "/api/health/info"
 *   }
 * }
 */
router.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Secure Express API',
    version: process.env.npm_package_version || process.env.APP_VERSION || '1.0.0',
    timestamp: new Date().toISOString(),
    endpoints: {
      greeting: '/api/greeting',
      health: '/api/health',
      healthReady: '/api/health/ready',
      healthLive: '/api/health/live',
      healthInfo: '/api/health/info'
    }
  });
});

/**
 * GET /greeting - Good Evening Greeting Endpoint
 * 
 * Returns a friendly greeting message for API clients.
 * Follows the same response format as other API endpoints.
 * 
 * @route GET /api/greeting
 * @returns {object} 200 - Greeting response with success, message, and timestamp
 * @example
 * // Response
 * {
 *   "success": true,
 *   "message": "Good evening",
 *   "timestamp": "2024-01-15T10:30:00.000Z"
 * }
 */
router.get('/greeting', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Good evening',
    timestamp: new Date().toISOString()
  });
});

/**
 * Mount Health Check Routes
 * 
 * Health routes are mounted at /health path and include:
 * - GET /api/health       - Basic health check
 * - GET /api/health/ready - Readiness probe for container orchestration
 * - GET /api/health/live  - Liveness probe for container orchestration
 * - GET /api/health/info  - Application information
 * 
 * These routes use public rate limiting (30 requests/minute) to allow
 * frequent monitoring without triggering rate limits.
 * 
 * @see health.routes.js for individual endpoint implementations
 */
router.use('/health', healthRoutes);

/**
 * Route Validation Middleware Usage Guide
 * 
 * The validateRequest middleware from the validator module can be used
 * to validate and sanitize incoming request data. Here's the pattern:
 * 
 * @example
 * import { 
 *   validateString, 
 *   validateEmail, 
 *   validateInteger,
 *   validateRequest 
 * } from '../middleware/validator.js';
 * 
 * // POST /api/users - Create a new user
 * router.post('/users',
 *   validateString('name', { min: 1, max: 100 }),
 *   validateEmail('email'),
 *   validateRequest,  // Must come after validation chains
 *   userController.createUser
 * );
 * 
 * // POST /api/orders - Create an order with multiple validations
 * router.post('/orders',
 *   validateString('productName', { min: 1, max: 200 }),
 *   validateString('description', { optional: true, max: 1000 }),
 *   validateInteger('quantity', { min: 1, max: 100 }),
 *   validateRequest,
 *   (req, res) => {
 *     // req.validatedData contains only validated and sanitized data
 *     res.json({ success: true, data: req.validatedData });
 *   }
 * );
 */

/**
 * Future Route Mounting Points
 * 
 * Add new route modules here following the established pattern:
 * 
 * import userRoutes from './user.routes.js';
 * import productRoutes from './product.routes.js';
 * import orderRoutes from './order.routes.js';
 * 
 * router.use('/users', userRoutes);
 * router.use('/products', productRoutes);
 * router.use('/orders', orderRoutes);
 * 
 * Each route module should:
 * 1. Create its own Router instance
 * 2. Define routes with appropriate validation
 * 3. Export the router as default
 * 4. Apply route-specific rate limiting if needed
 */

/**
 * Re-export validateRequest middleware for convenience.
 * This allows importing validation utilities from the routes module.
 * 
 * @example
 * import routes, { validateRequest } from './routes/index.js';
 */
export { validateRequest };

/**
 * Export the main router for mounting in the Express application.
 * 
 * @example
 * // In src/index.js
 * import routes from './routes/index.js';
 * app.use('/api', routes);
 */
export default router;
