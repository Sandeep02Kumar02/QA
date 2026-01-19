/**
 * Health Check and Hello World Routes
 * 
 * Defines the core API endpoints for the application:
 * - GET / - Hello World endpoint (backward compatible response)
 * - GET /health - Health check endpoint for load balancer compatibility
 * 
 * Response Specifications:
 * - All responses are JSON format with UTF-8 encoding
 * - Response time must be under 100ms
 * - Content-Type: application/json
 * 
 * @module routes/health.routes
 */

'use strict';

const express = require('express');
const router = express.Router();

/**
 * GET /
 * Hello World Endpoint
 * 
 * Returns the classic Hello World message in JSON format.
 * This endpoint maintains backward compatibility with the original
 * specification requirement (F-002).
 * 
 * CRITICAL: Response must be exactly { "message": "Hello World" }
 * to maintain API backward compatibility.
 * 
 * @route GET /
 * @returns {Object} 200 - JSON object with message property
 * @example
 * // Response
 * { "message": "Hello World" }
 */
router.get('/', (req, res) => {
  res.json({ message: 'Hello World' });
});

/**
 * GET /health
 * Health Check Endpoint
 * 
 * Returns the current health status of the application.
 * Used by load balancers, monitoring systems, and orchestration
 * platforms (Kubernetes, Docker, etc.) to verify service availability.
 * 
 * @route GET /health
 * @returns {Object} 200 - Health status with timestamp
 * @example
 * // Response
 * {
 *   "status": "ok",
 *   "timestamp": "2024-01-15T10:30:00.000Z",
 *   "uptime": 3600
 * }
 */
router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

module.exports = router;
