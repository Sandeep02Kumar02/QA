/**
 * Main Route Aggregator Module
 *
 * Central router of the API, mounted at `/api` by `src/index.js`. It serves
 * the API root and mounts the health router. Every route inherits the
 * upstream security middleware (rate limiting, CORS, helmet, body limits).
 *
 * Available Endpoints:
 * - GET /api              - Root API information and endpoint discovery
 * - GET /api/health       - Basic health check
 * - GET /api/health/ready - Readiness probe for container orchestration
 * - GET /api/health/live  - Liveness probe for container orchestration
 * - GET /api/health/info  - Application information
 *
 * Adding a route module: create a router in `./<name>.routes.js` that applies
 * its own validation chains (and a route-specific limiter if needed), export
 * it as default, and mount it here, e.g. `router.use('/users', userRoutes);`.
 *
 * @module routes
 * @see {@link ./health.routes.js} - health probe router
 * @see {@link ../middleware/validator.js} - validation chains and validateRequest
 */

import { Router } from 'express';
import healthRoutes from './health.routes.js';
import { validateRequest } from '../middleware/validator.js';

/**
 * Express Router instance serving as the main route aggregator.
 * Mounted at `/api` in the main application.
 *
 * @type {Router}
 */
const router = Router();

/**
 * Endpoint map for `GET /api` discovery; each response gets its own copy.
 *
 * @constant
 * @type {{health: string, healthReady: string, healthLive: string, healthInfo: string}}
 */
const API_ENDPOINTS = {
  health: '/api/health',
  healthReady: '/api/health/ready',
  healthLive: '/api/health/live',
  healthInfo: '/api/health/info'
};

/**
 * Root API Information Endpoint
 *
 * Returns basic API information and the available endpoints, for API
 * discovery and client configuration. The version is read on every request:
 * `npm_package_version`, then `APP_VERSION`, then `'1.0.0'`.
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
    endpoints: { ...API_ENDPOINTS }
  });
});

/**
 * Mount Health Check Routes
 *
 * Mounted at `/health` (externally `/api/health`); see health.routes.js for
 * the `/`, `/ready`, `/live` and `/info` probes. Each probe counts against two
 * limits: the app-wide general limiter mounted in `src/index.js` (by default
 * 100 requests per 15-minute window, 1000 per 1-minute window when
 * `NODE_ENV=development`) and, in addition, the health router's public
 * limiter (30 requests per 1-minute window, 300 when `NODE_ENV=development`).
 * Monitoring must poll within both; exceeding either returns HTTP 429.
 *
 * @see {@link ./health.routes.js} - limiter composition and exemptions
 */
router.use('/health', healthRoutes);

/**
 * Re-export of the validateRequest middleware, so route modules can import
 * validation utilities from the routes module.
 *
 * Place `validateRequest` after the validation chains it gates: it answers
 * with a 400 envelope when any chain failed, and otherwise exposes only the
 * validated, sanitized fields as `req.validatedData`.
 *
 * @example
 * import routes, { validateRequest } from './routes/index.js';
 *
 * @example
 * import { validateString, validateEmail, validateInteger } from '../middleware/validator.js';
 *
 * // POST /api/users - Create a new user
 * router.post('/users',
 *   validateString('name', { min: 1, max: 100 }), validateEmail('email'),
 *   validateRequest, userController.createUser);
 *
 * // POST /api/orders - Create an order with multiple validations
 * router.post('/orders',
 *   validateString('productName', { min: 1, max: 200 }),
 *   validateString('description', { optional: true, max: 1000 }),
 *   validateInteger('quantity', { min: 1, max: 100 }),
 *   validateRequest,
 *   (req, res) => res.json({ success: true, data: req.validatedData })
 * );
 *
 * @see {@link ../middleware/validator.js}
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
