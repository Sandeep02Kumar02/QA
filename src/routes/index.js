/**
 * Route Aggregator Module
 * 
 * Central entry point for all application routes. This module creates an Express Router
 * instance and mounts all route modules, allowing app.js to import a single module
 * that contains all route definitions.
 * 
 * Route Structure:
 * - GET / → Hello World (from health.routes.js)
 * - GET /health → Health check (from health.routes.js)
 * 
 * Adding New Routes:
 * 1. Create a new route file (e.g., users.routes.js)
 * 2. Import it in this file
 * 3. Mount it with router.use('/path', newRoutes)
 * 
 * Usage in app.js:
 *   const routes = require('./routes');
 *   app.use('/', routes);
 * 
 * @module routes/index
 * @see module:routes/health - Health check and Hello World routes
 */

'use strict';

// =============================================================================
// External Dependencies
// =============================================================================

const express = require('express');

// =============================================================================
// Router Initialization
// =============================================================================

/**
 * Create Express Router instance for route aggregation.
 * 
 * This router serves as the central aggregator for all application route modules.
 * It exposes the standard Express Router methods: use(), get(), post(), put(), delete()
 * which are inherited from express.Router().
 * 
 * @type {express.Router}
 */
const router = express.Router();

// =============================================================================
// Internal Route Module Imports
// =============================================================================

/**
 * Health routes module containing health check and Hello World endpoints.
 * 
 * Provides the following endpoints when mounted at root:
 * - GET / → Returns { "message": "Hello World" }
 * - GET /health → Returns health status with timestamp
 * 
 * @type {express.Router}
 */
const healthRoutes = require('./health.routes');

// =============================================================================
// Route Module Mounting
// =============================================================================

/**
 * Mount health routes at the root path.
 * 
 * This configuration results in:
 * - GET / → Hello World response (backward API compatibility per Section 0.8.1)
 * - GET /health → Health check response for load balancers and monitoring
 * 
 * The root path mounting ensures that the Hello World endpoint remains at the
 * application's root URL, preserving backward compatibility with the original
 * specification's F-002 feature.
 */
router.use('/', healthRoutes);

// =============================================================================
// Future Route Module Registration
// =============================================================================

/**
 * Additional route modules can be mounted here following the pattern:
 * 
 * @example
 * // Example: Adding user routes
 * const userRoutes = require('./users.routes');
 * router.use('/users', userRoutes);
 * 
 * @example
 * // Example: Adding API versioned routes
 * const v1Routes = require('./v1');
 * router.use('/api/v1', v1Routes);
 * 
 * When adding new routes:
 * 1. Create a new route file exporting an express.Router()
 * 2. Import it at the top of this file
 * 3. Mount it with router.use('/path', routeModule)
 * 4. Document the routes in this file's JSDoc header
 */

// =============================================================================
// Module Export
// =============================================================================

/**
 * Export the aggregated router.
 * 
 * This router contains all application routes and is designed to be mounted
 * by app.js at the root path, making all routes available at their defined paths.
 * 
 * The exported router exposes the following Express Router methods:
 * - use() - Mount middleware or sub-routers
 * - get() - Define GET route handlers
 * - post() - Define POST route handlers
 * - put() - Define PUT route handlers
 * - delete() - Define DELETE route handlers
 * 
 * @type {express.Router}
 * @exports router
 */
module.exports = router;
