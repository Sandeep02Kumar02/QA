/**
 * Health Check Routes Module
 * 
 * Provides endpoints for monitoring application health, readiness, and liveness.
 * Used by container orchestration systems (Kubernetes, Docker) and monitoring tools.
 * 
 * Security Features:
 * - Public rate limiting (more permissive for monitoring systems)
 * - No sensitive information exposure
 * - Lightweight responses for fast probe resolution
 * 
 * Endpoints:
 * - GET /         - Basic health check
 * - GET /ready    - Readiness probe (is app ready to receive traffic?)
 * - GET /live     - Liveness probe (is app alive and not deadlocked?)
 * 
 * @module routes/health
 */

import { Router } from 'express';
import { publicLimiter } from '../middleware/rateLimiter.js';

/**
 * Express Router instance for health check routes
 * @type {Router}
 */
const router = Router();

/**
 * Apply public rate limiter to all health routes
 * More permissive than general API rate limiting (30 requests/minute)
 * to allow frequent monitoring without triggering rate limits
 */
router.use(publicLimiter);

/**
 * Application version from package.json or environment
 * @type {string}
 */
const appVersion = process.env.npm_package_version || process.env.APP_VERSION || '1.0.0';

/**
 * GET / - Basic Health Check
 * 
 * Returns basic health status of the application.
 * Use this for simple "is it running?" checks.
 * 
 * @route GET /health
 * @returns {object} Health status response
 * @example
 * // Response
 * {
 *   "status": "healthy",
 *   "timestamp": "2024-01-15T10:30:00.000Z"
 * }
 */
router.get('/', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString()
  });
});

/**
 * GET /ready - Readiness Probe
 * 
 * Indicates whether the application is ready to receive traffic.
 * Used by Kubernetes readinessProbe and load balancers.
 * Returns 503 if application is not ready to handle requests.
 * 
 * Add additional checks here as needed:
 * - Database connection status
 * - Cache connection status
 * - External service availability
 * 
 * @route GET /health/ready
 * @returns {object} Readiness status response
 * @example
 * // Response when ready
 * {
 *   "status": "ready",
 *   "timestamp": "2024-01-15T10:30:00.000Z",
 *   "checks": {
 *     "server": "ok"
 *   }
 * }
 */
router.get('/ready', (req, res) => {
  // Perform readiness checks
  const checks = {
    server: 'ok'
    // Add more checks as needed:
    // database: checkDatabaseConnection(),
    // cache: checkCacheConnection(),
    // externalApi: checkExternalService()
  };

  // Check if all checks pass
  const allChecksPass = Object.values(checks).every(status => status === 'ok');

  if (allChecksPass) {
    res.status(200).json({
      status: 'ready',
      timestamp: new Date().toISOString(),
      checks
    });
  } else {
    res.status(503).json({
      status: 'not_ready',
      timestamp: new Date().toISOString(),
      checks
    });
  }
});

/**
 * GET /live - Liveness Probe
 * 
 * Indicates whether the application is alive (not deadlocked).
 * Used by Kubernetes livenessProbe to detect and restart unhealthy containers.
 * Should be a lightweight check that always responds if the server is running.
 * 
 * @route GET /health/live
 * @returns {object} Liveness status response
 * @example
 * // Response
 * {
 *   "status": "alive",
 *   "timestamp": "2024-01-15T10:30:00.000Z",
 *   "uptime": 12345.67
 * }
 */
router.get('/live', (req, res) => {
  res.status(200).json({
    status: 'alive',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

/**
 * GET /info - Application Information (Optional)
 * 
 * Returns non-sensitive application metadata.
 * Useful for deployment verification and debugging.
 * 
 * @route GET /health/info
 * @returns {object} Application info response
 */
router.get('/info', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: appVersion,
    environment: process.env.NODE_ENV || 'development',
    uptime: process.uptime(),
    nodeVersion: process.version
  });
});

export default router;
