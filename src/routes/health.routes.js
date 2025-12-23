/**
 * Health Routes Module
 * 
 * Express Router module defining health check and Hello World endpoint routes.
 * This module provides two critical endpoints:
 * 
 * 1. GET / - Hello World endpoint for backward API compatibility
 * 2. GET /health - Health check endpoint for load balancer compatibility and monitoring
 * 
 * @module routes/health
 */

'use strict';

const express = require('express');

/**
 * Express Router instance for health-related routes.
 * Exports a configured router with Hello World and health check endpoints.
 * @type {express.Router}
 */
const router = express.Router();

/**
 * GET / - Hello World Endpoint
 * 
 * Returns a simple Hello World message for backward API compatibility.
 * This endpoint preserves the original specification's response format
 * to ensure existing clients continue to work without modification.
 * 
 * Response time requirement: < 100ms
 * 
 * @route GET /
 * @returns {Object} JSON response with message property
 * @returns {string} response.message - Always "Hello World"
 * 
 * @example
 * // Response
 * {
 *   "message": "Hello World"
 * }
 */
router.get('/', (req, res) => {
  // CRITICAL: Response must be exactly { "message": "Hello World" }
  // for backward API compatibility per Section 0.8.1
  res.json({ message: 'Hello World' });
});

/**
 * GET /health - Health Check Endpoint
 * 
 * Returns health status information for load balancer compatibility and monitoring.
 * This endpoint allows load balancers and monitoring systems to verify the
 * application is running and responsive.
 * 
 * The response includes:
 * - status: Current health status ('ok' when healthy)
 * - timestamp: ISO 8601 formatted timestamp of the health check
 * 
 * Response time requirement: < 100ms
 * 
 * @route GET /health
 * @returns {Object} JSON response with health status
 * @returns {string} response.status - Health status indicator ('ok')
 * @returns {string} response.timestamp - ISO 8601 timestamp of the check
 * 
 * @example
 * // Response
 * {
 *   "status": "ok",
 *   "timestamp": "2024-01-15T12:00:00.000Z"
 * }
 */
router.get('/health', (req, res) => {
  // Return 200 OK status with JSON body for load balancer health checks
  // per Section 0.3.2 requirements
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString()
  });
});

/**
 * Export the router instance for mounting by the routes index aggregator.
 * This router should be mounted at the root path in routes/index.js.
 */
module.exports = router;
