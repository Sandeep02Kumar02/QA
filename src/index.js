/**
 * Secure Express.js API - Main Application Entry Point
 * 
 * This is the main entry point for the secure Express.js API application.
 * Implements comprehensive security middleware stack following OWASP guidelines
 * and security best practices.
 * 
 * Security Middleware Stack Order (Section 0.5.1):
 * 1. Rate Limiting - IP-based throttling to prevent DoS and brute force attacks
 * 2. CORS - Cross-Origin Resource Sharing with configurable origin whitelist
 * 3. Security Headers - helmet.js for comprehensive HTTP security headers
 * 4. Body Parsing - JSON request body parsing with limits
 * 5. Input Validation - express-validator for request sanitization (per-route)
 * 6. Routes - API route handlers
 * 7. Error Handler - Centralized security-conscious error handling
 * 
 * @module src/index
 * @see {@link ./config/cors.config.js} - CORS origin validator and corsOptions
 * @see {@link ./config/helmet.config.js} - Helmet security headers (CSP, HSTS, etc.)
 * @see {@link ./config/ssl.config.js} - TLS credential discovery and HTTPS options
 * @see {@link ./middleware/rateLimiter.js} - generalLimiter, authLimiter, publicLimiter
 * @see {@link ./middleware/errorHandler.js} - notFoundHandler, errorHandler
 * @see {@link ./routes/index.js} - /api router and validateRequest re-export
 */

import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import https from 'node:https';
import http from 'node:http';

// Security configuration imports
import { corsOptions } from './config/cors.config.js';
import { helmetConfig } from './config/helmet.config.js';
import { sslConfig, hasSSLCredentials, getSSLCredentials } from './config/ssl.config.js';

// Middleware imports
import { generalLimiter } from './middleware/rateLimiter.js';
import errorHandler, { notFoundHandler } from './middleware/errorHandler.js';

// Routes import
import routes from './routes/index.js';

/**
 * Express Application Instance
 *
 * Core Express application configured with the security middleware stack
 * defined below. Mounted under `/api` and exported for tests and external
 * orchestrators.
 *
 * @constant
 * @type {express.Application}
 */
const app = express();

/**
 * Disable the default `X-Powered-By: Express` response header at the
 * application level.
 *
 * Express sets `X-Powered-By: Express` on every response by default. Helmet's
 * `hidePoweredBy: true` option (see `src/config/helmet.config.js`) also
 * removes this header, but only on responses that flow through the helmet
 * middleware. The CORS middleware short-circuits OPTIONS preflight requests
 * with a direct 200 response *before* helmet runs, so without this call the
 * `X-Powered-By: Express` header would leak on every CORS preflight response.
 *
 * Disabling the header globally via `app.disable()` removes it from every
 * response — regular GET/POST/PUT/DELETE/PATCH responses *and* CORS preflight
 * (OPTIONS) responses — so the README "Security Headers" claim that
 * `X-Powered-By` is removed remains accurate on every response shape.
 *
 * @see {@link https://expressjs.com/en/advanced/best-practice-security.html#at-a-minimum-disable-x-powered-by-header}
 * @see {@link ./config/helmet.config.js} hidePoweredBy: true
 */
app.disable('x-powered-by');

/**
 * True when the process is running in production mode.
 *
 * Determined by the `NODE_ENV` environment variable; any value other than
 * the literal `'production'` (including `undefined`, `'development'`,
 * `'test'`) leaves this `false`. Used to gate strict CORS, full HSTS,
 * production CSP, trust-proxy, and minimal error verbosity.
 *
 * @constant
 * @type {boolean}
 */
const isProduction = process.env.NODE_ENV === 'production';

/**
 * HTTP listener port.
 *
 * Defaults to `3000` when the `PORT` environment variable is not set or is
 * not a parseable integer. Parsed with radix 10.
 *
 * @constant
 * @type {number}
 */
const PORT = parseInt(process.env.PORT || '3000', 10);

/**
 * HTTPS listener port.
 *
 * Defaults to `443` when the `HTTPS_PORT` environment variable is not set
 * or is not a parseable integer. Used only when SSL credentials are
 * available; see `startHttpsServer()`.
 *
 * @constant
 * @type {number}
 */
const HTTPS_PORT = parseInt(process.env.HTTPS_PORT || '443', 10);

// ============================================
// MIDDLEWARE STACK (Security Order)
// ============================================

/**
 * Step 1: Trust Proxy Configuration
 * 
 * Configure proxy trust for accurate IP extraction when behind
 * reverse proxies like Nginx, AWS ALB, or Cloudflare.
 * Required for correct rate limiting by client IP.
 */
if (process.env.TRUST_PROXY === 'true' || isProduction) {
  app.set('trust proxy', 1);
}

/**
 * Step 2: Rate Limiting (FIRST)
 * 
 * Apply rate limiting as the first middleware to protect against
 * DoS attacks and brute force attempts before any request processing.
 * 
 * Configuration:
 * - 100 requests per 15-minute window (production)
 * - Higher limits in development for testing
 * - Returns HTTP 429 when limit exceeded
 */
app.use(generalLimiter);

/**
 * Step 3: CORS Middleware (SECOND)
 * 
 * Apply Cross-Origin Resource Sharing before other processing.
 * Validates request origins against configured whitelist.
 * 
 * Configuration from cors.config.js:
 * - Dynamic origin validation function
 * - Allowed methods: GET, POST, PUT, DELETE, PATCH
 * - Credentials support enabled
 * - 24-hour preflight cache
 */
app.use(cors(corsOptions));

/**
 * Step 4: Security Headers with Helmet (THIRD)
 * 
 * Apply comprehensive HTTP security headers using helmet.js.
 * Protects against common web vulnerabilities.
 * 
 * Headers Applied:
 * - Content-Security-Policy (CSP)
 * - Strict-Transport-Security (HSTS)
 * - X-Frame-Options: SAMEORIGIN
 * - X-Content-Type-Options: nosniff
 * - Referrer-Policy: no-referrer
 * - Removes X-Powered-By header
 */
app.use(helmet(helmetConfig));

/**
 * Step 5: Body Parsing Middleware (FOURTH)
 * 
 * Parse JSON request bodies with security limits.
 * Limit body size to prevent payload-based DoS attacks.
 */
app.use(express.json({ 
  limit: '100kb',
  strict: true // Only accept arrays and objects
}));

/**
 * Step 6: URL-encoded Body Parsing
 * 
 * Parse URL-encoded request bodies for form submissions.
 * Extended mode disabled for security (no nested objects).
 */
app.use(express.urlencoded({ 
  extended: false,
  limit: '100kb'
}));

/**
 * Step 7: API Routes (FIFTH)
 * 
 * Mount all API routes under /api prefix.
 * Input validation is applied per-route using express-validator.
 * 
 * Available Routes:
 * - GET /api - API information
 * - GET /api/health - Health check endpoints
 */
app.use('/api', routes);

/**
 * Step 8: Not Found Handler
 * 
 * Handle requests to undefined routes.
 * Returns 404 with consistent error format.
 */
app.use(notFoundHandler);

/**
 * Step 9: Error Handler (LAST)
 * 
 * Centralized error handling middleware.
 * Must be registered last to catch all errors.
 * 
 * Features:
 * - Security-conscious responses (no stack traces in production)
 * - Handles validation, rate limit, and CORS errors
 * - Comprehensive error logging
 */
app.use(errorHandler);

// ============================================
// SERVER INITIALIZATION
// ============================================

/**
 * HTTP/HTTPS Server Instance Storage
 *
 * Stores active server instances after `startServer()` runs. Assigned by
 * `startServer()` from the return values of `startHttpServer()` (`http`
 * field) and `startHttpsServer()` (`https` field); consumed by
 * `setupGracefulShutdown()` to close in reverse-creation order — HTTPS
 * first (to drain in-flight TLS sessions), then HTTP, then
 * `process.exit(0)`.
 *
 * @constant
 * @type {{ http: http.Server | null, https: https.Server | null }}
 */
const servers = {
  http: null,
  https: null
};

/**
 * Starts the HTTP server.
 *
 * Creates an `http.Server` wrapping the configured Express `app`, binds it
 * to the supplied port, and logs a startup banner once `listen()` succeeds.
 *
 * @param {number} port - TCP port to bind the HTTP listener to (e.g., 3000)
 * @returns {http.Server} Active `http.Server` instance, already listening on the requested port
 * @throws {Error} Propagates `EADDRINUSE` if `port` is already bound, or `EACCES` if binding to a privileged port (<1024) without sufficient privileges
 *
 * @example
 * // Start an HTTP listener on port 3000
 * const server = startHttpServer(3000);
 * // server.address() => { address: '::', family: 'IPv6', port: 3000 }
 *
 * @see {@link https://nodejs.org/docs/latest/api/http.html#httpcreateserveroptions-requestlistener}
 */
const startHttpServer = (port) => {
  const server = http.createServer(app);
  
  server.listen(port, () => {
    console.log(`[HTTP] Server running on port ${port}`);
    console.log(`[HTTP] Environment: ${process.env.NODE_ENV || 'development'}`);
  });
  
  return server;
};

/**
 * Starts the HTTPS server with TLS configuration.
 *
 * Loads TLS credentials via `getSSLCredentials()`, merges them with the
 * baseline `sslConfig` (TLS 1.2+, secure cipher suite), creates an
 * `https.Server` wrapping the configured Express `app`, and binds it to
 * the supplied port.
 *
 * Returns `null` (without throwing) under two conditions so the process
 * can degrade gracefully to HTTP-only mode:
 *   1. `hasSSLCredentials()` is false (no `SSL_KEY_PATH`/`SSL_CERT_PATH` configured)
 *   2. `getSSLCredentials()` returns `null` (the credential read failed)
 * In both cases, a warning or error is logged but the process continues.
 *
 * @param {number} port - TCP port to bind the HTTPS listener to (e.g., 443)
 * @returns {https.Server | null} Active `https.Server` instance, or `null` when SSL credentials are unavailable or unreadable
 * @throws {Error} Propagates errors from credential parsing/TLS handshake misconfiguration, or `EADDRINUSE`/`EACCES` from `server.listen()`
 *
 * @example
 * // Conditionally start HTTPS only when credentials are present
 * const httpsServer = startHttpsServer(443);
 * if (httpsServer) { console.log('HTTPS active'); }
 *
 * @see {@link ./config/ssl.config.js} - hasSSLCredentials() and getSSLCredentials()
 * @see {@link https://nodejs.org/docs/latest/api/https.html#httpscreateserveroptions-requestlistener}
 */
const startHttpsServer = (port) => {
  // Check if SSL credentials are available
  if (!hasSSLCredentials()) {
    console.warn('[HTTPS] SSL certificates not found. HTTPS server not started.');
    console.warn('[HTTPS] To enable HTTPS, configure SSL_KEY_PATH and SSL_CERT_PATH environment variables.');
    return null;
  }
  
  // Get SSL credentials
  const credentials = getSSLCredentials();
  if (!credentials) {
    console.error('[HTTPS] Failed to read SSL credentials. HTTPS server not started.');
    return null;
  }
  
  // Create HTTPS server with TLS configuration
  const httpsOptions = {
    ...sslConfig,
    ...credentials
  };
  
  const server = https.createServer(httpsOptions, app);
  
  server.listen(port, () => {
    console.log(`[HTTPS] Secure server running on port ${port}`);
    console.log(`[HTTPS] TLS version: ${sslConfig.minVersion} - ${sslConfig.maxVersion}`);
  });
  
  return server;
};

/**
 * Main server startup function.
 *
 * Coordinates application boot in three phases:
 *   1. Always starts the HTTP listener (assigns to `servers.http`)
 *   2. Conditionally starts the HTTPS listener when in production OR when
 *      SSL credentials are available (assigns to `servers.https`)
 *   3. Logs the effective runtime/security configuration banner and
 *      registers signal handlers via `setupGracefulShutdown()`
 *
 * Side effects:
 *   - Mutates the module-scoped `servers` holder
 *   - Writes a multi-line startup banner to stdout
 *   - Registers handlers for SIGTERM, SIGINT, uncaughtException, unhandledRejection
 *
 * The function does not throw — credential errors degrade gracefully to
 * HTTP-only mode (see `startHttpsServer()`).
 *
 * @returns {void}
 *
 * @example
 * // Boot the application explicitly (e.g., from a custom launcher)
 * import { startServer } from './src/index.js';
 * startServer();
 *
 * @see startHttpServer
 * @see startHttpsServer
 * @see setupGracefulShutdown
 */
const startServer = () => {
  console.log('='.repeat(50));
  console.log('Secure Express.js API Starting...');
  console.log('='.repeat(50));
  
  // Start HTTP server
  servers.http = startHttpServer(PORT);
  
  // Attempt to start HTTPS server in production or if certs available
  if (isProduction || hasSSLCredentials()) {
    servers.https = startHttpsServer(HTTPS_PORT);
  } else {
    console.log('[HTTPS] Development mode without SSL certificates. HTTP-only mode.');
  }
  
  // Log startup information
  console.log('='.repeat(50));
  console.log('Server Configuration:');
  console.log(`  Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`  HTTP Port: ${PORT}`);
  console.log(`  HTTPS Port: ${servers.https ? HTTPS_PORT : 'disabled'}`);
  console.log(`  Trust Proxy: ${app.get('trust proxy') ? 'enabled' : 'disabled'}`);
  console.log('='.repeat(50));
  console.log('Security Features Enabled:');
  console.log('  ✓ Rate Limiting (express-rate-limit)');
  console.log('  ✓ CORS (cors middleware)');
  console.log('  ✓ Security Headers (helmet.js)');
  console.log('  ✓ Input Validation (express-validator)');
  console.log(`  ${servers.https ? '✓' : '✗'} HTTPS/TLS Encryption`);
  console.log('='.repeat(50));
  
  // Setup graceful shutdown
  setupGracefulShutdown();
};

/**
 * Registers process-level signal and error handlers for graceful shutdown.
 *
 * Installs four `process.on(...)` listeners. Three of them initiate the
 * shutdown sequence (close HTTPS server first, close HTTP server second,
 * `process.exit(0)`); the fourth logs only.
 *
 * Registered handlers:
 *   - `SIGTERM`              → shutdown('SIGTERM')          [orchestrator stop]
 *   - `SIGINT`  (Ctrl+C)     → shutdown('SIGINT')           [interactive stop]
 *   - `uncaughtException`    → log error, shutdown('UNCAUGHT_EXCEPTION')
 *   - `unhandledRejection`   → log warning only; does NOT exit (allows recovery)
 *
 * HTTPS is closed FIRST (before HTTP) so any in-flight TLS sessions can be
 * drained; HTTP is closed second; then `process.exit(0)` is invoked.
 *
 * @returns {void}
 *
 * @example
 * // Register process-level signal handlers (typically called by startServer)
 * setupGracefulShutdown();
 *
 * @see {@link https://nodejs.org/docs/latest/api/process.html#signal-events}
 */
const setupGracefulShutdown = () => {
  const shutdown = async (signal) => {
    console.log(`\n[SERVER] ${signal} received. Shutting down gracefully...`);
    
    // Close HTTPS server first if running
    if (servers.https) {
      await new Promise((resolve) => {
        servers.https.close(() => {
          console.log('[HTTPS] Server closed');
          resolve();
        });
      });
    }
    
    // Close HTTP server
    if (servers.http) {
      await new Promise((resolve) => {
        servers.http.close(() => {
          console.log('[HTTP] Server closed');
          resolve();
        });
      });
    }
    
    console.log('[SERVER] Graceful shutdown complete');
    process.exit(0);
  };
  
  // Handle termination signals
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
  
  // Handle uncaught exceptions
  process.on('uncaughtException', (error) => {
    console.error('[SERVER] Uncaught Exception:', error);
    shutdown('UNCAUGHT_EXCEPTION');
  });
  
  // Handle unhandled promise rejections
  process.on('unhandledRejection', (reason, promise) => {
    console.error('[SERVER] Unhandled Rejection at:', promise, 'reason:', reason);
    // Don't exit, just log - allows recovery
  });
};

// Start the server if this is the main module
// This allows the app to be imported for testing without starting the server
/**
 * True when this module is the program entry point.
 *
 * Considered the main module when EITHER:
 *   - `process.argv[1]` ends with `'index.js'` AND is not under
 *     `node_modules` (direct execution via `node src/index.js`), OR
 *   - The `START_SERVER` environment variable equals `'true'` (explicit
 *     override for custom launcher scripts)
 *
 * @constant
 * @type {boolean}
 * @see {@link https://nodejs.org/docs/latest/api/process.html#processargv}
 */
const isMainModule = (
  // Direct execution via node src/index.js
  (process.argv[1]?.endsWith('index.js') && !process.argv[1]?.includes('node_modules')) ||
  // Explicit start via environment variable
  process.env.START_SERVER === 'true'
);

// Don't auto-start in test environment or when explicitly disabled
/**
 * True when the server SHOULD auto-start under the current environment.
 *
 * Combines `isMainModule` with two suppression flags so tests and library
 * consumers can `import` `app` without spinning up a network listener:
 *   - `NODE_ENV === 'test'`     suppresses auto-start (Jest sets this implicitly)
 *   - `NO_AUTO_START === 'true'` provides an explicit opt-out for embedders
 *
 * @constant
 * @type {boolean}
 */
const shouldStart = isMainModule && 
                   process.env.NODE_ENV !== 'test' && 
                   process.env.NO_AUTO_START !== 'true';

if (shouldStart) {
  startServer();
}

// Export for testing and external usage
/**
 * Public exports for tests and external orchestrators.
 *
 * @exports app          The configured Express Application (used by Supertest in the test suite).
 * @exports startServer  Programmatic boot function (invoked when NO_AUTO_START is set or by custom launchers).
 *
 * @example
 * // In a test (Jest + Supertest):
 * import { app } from '../../src/index.js';
 * import request from 'supertest';
 * await request(app).get('/api/health').expect(200);
 *
 * @example
 * // In a custom launcher:
 * import { startServer } from './src/index.js';
 * process.env.NO_AUTO_START = 'true';
 * startServer();
 */
export { app, startServer };
