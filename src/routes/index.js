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
 * Usage:
 *   const routes = require('./routes');
 *   app.use('/', routes);
 * 
 * @module routes/index
 */

const express = require('express');

/**
 * Create Express Router instance for route aggregation
 * This router will contain all mounted route modules
 */
const router = express.Router();

/**
 * Import route modules
 * Each route module exports an Express Router configured with endpoint handlers
 */
const healthRoutes = require('./health.routes');

/**
 * Mount route modules on the aggregator router
 * 
 * healthRoutes mounted at root:
 * - GET / → Hello World response
 * - GET /health → Health check response
 */
router.use('/', healthRoutes);

/**
 * Export the aggregated router
 * 
 * This router contains all application routes and is mounted by app.js
 * at the root path, making all routes available at their defined paths.
 */
module.exports = router;
