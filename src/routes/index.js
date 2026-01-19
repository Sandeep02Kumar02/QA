/**
 * Route Aggregator
 * 
 * Central entry point for all application routes.
 * Mounts all route modules on a single Express Router instance
 * which is then exported for use by app.js.
 * 
 * Route Mounting:
 * - /       → health.routes.js (Hello World)
 * - /health → health.routes.js (Health Check)
 * 
 * To add new routes:
 * 1. Create a new route file (e.g., src/routes/users.routes.js)
 * 2. Import it in this file
 * 3. Mount it with router.use('/path', newRoutes)
 * 
 * @module routes
 */

'use strict';

const express = require('express');
const router = express.Router();

// Import route modules
const healthRoutes = require('./health.routes');

/**
 * Mount health routes at root level
 * This provides:
 * - GET / - Hello World
 * - GET /health - Health Check
 */
router.use('/', healthRoutes);

module.exports = router;
