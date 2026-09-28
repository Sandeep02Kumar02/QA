/**
 * Health Check Routes Module
 *
 * Probe endpoints for monitoring application health, readiness and liveness,
 * used by container orchestration systems (Kubernetes, Docker) and monitoring
 * tools. Mounted at `/api/health` by `./index.js`.
 *
 * Security Features:
 * - Public limiter on every route, applied in addition to the app-wide general limiter
 * - No sensitive information exposure
 * - Lightweight responses for fast probe resolution
 *
 * Endpoints:
 * - GET /api/health       - Basic health check
 * - GET /api/health/ready - Readiness probe (is the app ready to receive traffic?)
 * - GET /api/health/live  - Liveness probe (is the app alive and not deadlocked?)
 * - GET /api/health/info  - Non-sensitive application metadata
 *
 * @module routes/health
 * @see {@link ../middleware/rateLimiter.js} - publicLimiter
 */

import { Router } from 'express';
import { publicLimiter } from '../middleware/rateLimiter.js';

/**
 * Express Router instance for health check routes
 *
 * @type {Router}
 */
const router = Router();

/**
 * Applies the public limiter to every health route: 30 requests per 1-minute
 * window (300 when `NODE_ENV=development`).
 *
 * The public limit is added to the general limit, not substituted for it.
 * `src/index.js` mounts `generalLimiter` on the whole app before routing, and
 * its skip helper's health-path check compares the full `req.path`
 * (`/api/health/...`), so every probe also counts against the general quota:
 * 100 requests per 15-minute window, or 1000 per 1-minute window when
 * `NODE_ENV=development` (`RATE_LIMIT_WINDOW_MS` and `RATE_LIMIT_MAX` override
 * the general window and limit; the public quota has no override). A probe
 * that exceeds either quota receives HTTP 429.
 *
 * Clients whose `req.ip` is listed in `RATE_LIMIT_WHITELIST`, or in development
 * is a `LOOPBACK_IPS` entry, are exempt from the general limit only; the public
 * limit has no skip helper and applies to every client.
 *
 * @see {@link ../config/rateLimit.config.js} - rateLimitConfig, publicLimiterConfig and the skip helper
 */
router.use(publicLimiter);

/**
 * Application version reported by `GET /info`.
 *
 * Read once, at module load: `npm_package_version`, then `APP_VERSION`, then
 * `'1.0.0'`.
 *
 * @constant
 * @type {string}
 */
const appVersion = process.env.npm_package_version || process.env.APP_VERSION || '1.0.0';

/**
 * GET / - Basic Health Check
 *
 * Returns the basic health status of the application. Use it for simple
 * "is it running?" checks.
 *
 * @route GET /api/health
 * @returns {object} 200 - Health status response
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
 * Indicates whether the application is ready to receive traffic; used by the
 * Kubernetes readinessProbe and by load balancers. Responds 200 with status
 * `ready` when every entry of `checks` is `'ok'`, otherwise 503 with status
 * `not_ready` and the same payload shape.
 *
 * With `checks = { server: 'ok' }`, every check passes, so the handler
 * responds 200. Adding dependency checks (database, cache, external services)
 * as further `checks` entries that hold a value other than `'ok'` on failure
 * is what makes the 503 branch reachable.
 *
 * @route GET /api/health/ready
 * @returns {object} 200 - Ready; 503 - Not ready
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
  const checks = { server: 'ok' };
  const ready = Object.values(checks).every((status) => status === 'ok');

  res.status(ready ? 200 : 503).json({
    status: ready ? 'ready' : 'not_ready',
    timestamp: new Date().toISOString(),
    checks
  });
});

/**
 * GET /live - Liveness Probe
 *
 * Indicates whether the application is alive (not deadlocked); used by the
 * Kubernetes livenessProbe to detect and restart unhealthy containers. A
 * lightweight check that always responds while the server is running.
 *
 * @route GET /api/health/live
 * @returns {object} 200 - Liveness status response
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
 * GET /info - Application Information
 *
 * Returns non-sensitive application metadata for deployment verification and
 * debugging. `version` is the load-time `appVersion`; `environment` is read
 * on every request (`NODE_ENV`, or `'development'` when unset).
 *
 * @route GET /api/health/info
 * @returns {object} 200 - Application info response
 * @example
 * // Response
 * {
 *   "status": "healthy",
 *   "timestamp": "2024-01-15T10:30:00.000Z",
 *   "version": "1.0.0",
 *   "environment": "development",
 *   "uptime": 12345.67,
 *   "nodeVersion": "v22.12.0"
 * }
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
