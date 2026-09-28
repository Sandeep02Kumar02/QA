/**
 * Secure Express.js API - Main Application Entry Point
 *
 * Builds the Express application, registers the security middleware stack in
 * a fixed order following OWASP guidelines, and starts the HTTP listener plus,
 * when possible, the HTTPS listener.
 *
 * Middleware stack order (Steps 1–9 below):
 * 1. Trust proxy - accurate client IPs behind a reverse proxy (conditional)
 * 2. Rate limiting - IP-based throttling against DoS and brute-force attacks
 * 3. CORS - origin allowlist enforcement
 * 4. Security headers - helmet.js (CSP, HSTS, X-Frame-Options, ...)
 * 5. JSON body parsing - 100kb limit, objects and arrays only
 * 6. URL-encoded body parsing - 100kb limit, no nested objects
 * 7. API routes - mounted under `/api`; input validation is applied per route
 * 8. Not-found handler - 404 envelope for unmatched routes
 * 9. Error handler - centralized, security-conscious error envelope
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

import { corsOptions } from './config/cors.config.js';
import { helmetConfig } from './config/helmet.config.js';
import { sslConfig, hasSSLCredentials, getHTTPSOptions } from './config/ssl.config.js';
import { generalLimiter } from './middleware/rateLimiter.js';
import errorHandler, { notFoundHandler } from './middleware/errorHandler.js';
import routes from './routes/index.js';

/**
 * Express Application Instance
 *
 * Core Express application. The security middleware stack below is
 * registered on it, the API router is mounted under `/api`, and it is
 * exported for tests and external orchestrators.
 *
 * @constant
 * @type {express.Application}
 */
const app = express();

/**
 * Disables the default `X-Powered-By: Express` header on every response.
 *
 * Helmet's `hidePoweredBy: true` only removes the header from responses that
 * pass through helmet. The CORS middleware answers OPTIONS preflight requests
 * before helmet runs (Step 3 precedes Step 4), so this application-level
 * setting is what keeps the header off preflight responses as well.
 *
 * @see {@link https://expressjs.com/en/advanced/best-practice-security.html#at-a-minimum-disable-x-powered-by-header}
 * @see {@link ./config/helmet.config.js} hidePoweredBy: true
 */
app.disable('x-powered-by');

/**
 * True when the process is running in production mode.
 *
 * Evaluated once at module load: only the literal `NODE_ENV === 'production'`
 * sets it (`undefined`, `'development'` and `'test'` leave it `false`). It
 * enables trust proxy (Step 1) and makes `startServer()` attempt HTTPS even
 * when no credentials are found. The config and middleware modules read
 * `NODE_ENV` themselves for their own environment-specific behavior.
 *
 * @constant
 * @type {boolean}
 */
const isProduction = process.env.NODE_ENV === 'production';

/**
 * HTTP listener port.
 *
 * `parseInt(process.env.PORT || '3000', 10)`: `3000` when `PORT` is unset or
 * empty, otherwise the leading integer of the value (`'8080abc'` → `8080`).
 * A value that does not start with an integer yields `NaN`, which
 * `server.listen()` rejects (see `startHttpServer()`).
 *
 * @constant
 * @type {number}
 */
const PORT = parseInt(process.env.PORT || '3000', 10);

/**
 * HTTPS listener port.
 *
 * `parseInt(process.env.HTTPS_PORT || '443', 10)`, with the same parsing rules
 * as `PORT` (`NaN` for a value that does not start with an integer). Used only
 * when `startServer()` starts the HTTPS listener; see `startHttpsServer()`.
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
 * Trusts the first proxy hop so `req.ip` reflects the client behind a reverse
 * proxy (Nginx, AWS ALB, Cloudflare). Required for correct per-client rate
 * limiting. Enabled when `TRUST_PROXY` is `'true'` or in production.
 */
if (process.env.TRUST_PROXY === 'true' || isProduction) {
  app.set('trust proxy', 1);
}

/**
 * Step 2: Rate Limiting
 *
 * Registered before any other middleware so abusive clients are rejected
 * before the request is processed further. Returns HTTP 429 when the limit
 * is exceeded.
 *
 * Default limits (overridable via `RATE_LIMIT_WINDOW_MS` / `RATE_LIMIT_MAX`):
 * - 100 requests per 15-minute window
 * - 1000 requests per 1-minute window when `NODE_ENV=development`
 */
app.use(generalLimiter);

/**
 * Step 3: CORS Middleware
 *
 * Validates the request origin against the configured allowlist before any
 * other processing.
 *
 * Configuration from cors.config.js:
 * - Dynamic origin validation function
 * - Allowed methods: GET, POST, PUT, DELETE, PATCH
 * - Credentials support enabled
 * - 24-hour preflight cache
 */
app.use(cors(corsOptions));

/**
 * Step 4: Security Headers with Helmet
 *
 * Applies HTTP security headers that protect against common web
 * vulnerabilities.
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
 * Step 5: JSON Body Parsing
 *
 * Parses JSON bodies up to 100kb to prevent payload-based DoS. `strict` mode
 * accepts only objects and arrays at the top level.
 */
app.use(express.json({ limit: '100kb', strict: true }));

/**
 * Step 6: URL-encoded Body Parsing
 *
 * Parses URL-encoded form bodies up to 100kb. Extended mode is disabled, so
 * nested objects are not parsed.
 */
app.use(express.urlencoded({ extended: false, limit: '100kb' }));

/**
 * Step 7: API Routes
 *
 * Mounts the API router under the `/api` prefix. Input validation is applied
 * per route using express-validator.
 *
 * Available Routes:
 * - GET /api - API information
 * - GET /api/health - Health check endpoints
 */
app.use('/api', routes);

/**
 * Step 8: Not Found Handler
 *
 * Answers requests to undefined routes with a 404 error envelope.
 */
app.use(notFoundHandler);

/**
 * Step 9: Error Handler
 *
 * Centralized error-handling middleware. Registered last so it catches
 * errors from every earlier step.
 *
 * Features:
 * - Security-conscious responses (no stack traces in production)
 * - Handles validation, rate limit, and CORS errors
 * - Structured error logging
 */
app.use(errorHandler);

// ============================================
// SERVER INITIALIZATION
// ============================================

/**
 * HTTP/HTTPS Server Instance Storage
 *
 * Holds the active server instances. `startServer()` assigns the return
 * values of `startHttpServer()` (`http` field) and `startHttpsServer()`
 * (`https` field); `setupGracefulShutdown()` closes them in reverse-creation
 * order — HTTPS first (to drain in-flight TLS sessions), then HTTP, then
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
 * Horizontal rule that separates the blocks of the startup banner.
 *
 * @constant
 * @type {string}
 */
const BANNER_RULE = '='.repeat(50);

/**
 * Starts the HTTP server.
 *
 * Creates an `http.Server` wrapping the configured Express `app`, binds it
 * to the supplied port, and logs the port and environment once `listen()`
 * succeeds.
 *
 * Bind failures such as `EADDRINUSE` (port in use) or `EACCES` (privileged
 * port) are not thrown: `listen()` emits them asynchronously as an `'error'`
 * event which, having no listener, reaches the `uncaughtException` handler
 * registered by `setupGracefulShutdown()`.
 *
 * @param {number} port - TCP port to bind the HTTP listener to (e.g., 3000)
 * @returns {http.Server} The `http.Server` instance; it is listening once the listen callback has run
 * @throws {RangeError} `ERR_SOCKET_BAD_PORT` when `port` is not a valid port number (e.g., `NaN` from a non-numeric `PORT`)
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
 * Builds the server options with `getHTTPSOptions()` (the baseline
 * `sslConfig` — TLS 1.2+, Mozilla intermediate ciphers — merged with the
 * credentials, which take precedence), creates an `https.Server` wrapping the
 * configured Express `app`, and binds it to the supplied port.
 *
 * Returns `null` (without throwing) in two cases so the process can continue
 * in HTTP-only mode:
 *   1. `hasSSLCredentials()` is false (the key or certificate file does not
 *      exist at its resolved path) — logs two `console.warn` lines
 *   2. `getHTTPSOptions()` returns `null` (the credentials could not be read or
 *      a file is empty) — logs one `console.error` line
 *
 * Bind failures are reported asynchronously, as described for
 * `startHttpServer()`.
 *
 * @param {number} port - TCP port to bind the HTTPS listener to (e.g., 443)
 * @returns {https.Server | null} The `https.Server` instance, or `null` when the credentials are unavailable or unreadable
 * @throws {Error} When the credentials files are not a valid PEM key/certificate pair (e.g., `ERR_OSSL_PEM_NO_START_LINE` from `https.createServer()`)
 * @throws {RangeError} `ERR_SOCKET_BAD_PORT` when `port` is not a valid port number
 *
 * @example
 * // Conditionally start HTTPS only when credentials are present
 * const httpsServer = startHttpsServer(443);
 * if (httpsServer) { console.log('HTTPS active'); }
 *
 * @see {@link ./config/ssl.config.js} - hasSSLCredentials() and getHTTPSOptions()
 * @see {@link https://nodejs.org/docs/latest/api/https.html#httpscreateserveroptions-requestlistener}
 */
const startHttpsServer = (port) => {
  if (!hasSSLCredentials()) {
    console.warn('[HTTPS] SSL certificates not found. HTTPS server not started.');
    console.warn('[HTTPS] To enable HTTPS, configure SSL_KEY_PATH and SSL_CERT_PATH environment variables.');
    return null;
  }

  const httpsOptions = getHTTPSOptions();
  if (!httpsOptions) {
    console.error('[HTTPS] Failed to read SSL credentials. HTTPS server not started.');
    return null;
  }

  const server = https.createServer(httpsOptions, app);

  server.listen(port, () => {
    console.log(`[HTTPS] Secure server running on port ${port}`);
    console.log(`[HTTPS] TLS version: ${sslConfig.minVersion} - ${sslConfig.maxVersion}`);
  });

  return server;
};

/**
 * Logs the effective server configuration and the enabled security features.
 *
 * Prints the second half of the startup banner: the environment, ports and
 * trust-proxy state, then the security feature checklist, each block framed
 * by `BANNER_RULE`.
 *
 * @param {boolean} httpsEnabled - Whether an HTTPS listener was started
 * @returns {void}
 */
const logStartupSummary = (httpsEnabled) => {
  console.log(BANNER_RULE);
  console.log('Server Configuration:');
  console.log(`  Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`  HTTP Port: ${PORT}`);
  console.log(`  HTTPS Port: ${httpsEnabled ? HTTPS_PORT : 'disabled'}`);
  console.log(`  Trust Proxy: ${app.get('trust proxy') ? 'enabled' : 'disabled'}`);
  console.log(BANNER_RULE);
  console.log('Security Features Enabled:');
  console.log('  ✓ Rate Limiting (express-rate-limit)');
  console.log('  ✓ CORS (cors middleware)');
  console.log('  ✓ Security Headers (helmet.js)');
  console.log('  ✓ Input Validation (express-validator)');
  console.log(`  ${httpsEnabled ? '✓' : '✗'} HTTPS/TLS Encryption`);
  console.log(BANNER_RULE);
};

/**
 * Main server startup function.
 *
 * Coordinates application boot in three phases:
 *   1. Always starts the HTTP listener on `PORT` (assigns `servers.http`)
 *   2. Starts the HTTPS listener on `HTTPS_PORT` when in production OR when
 *      SSL credentials are available (assigns `servers.https`); otherwise
 *      logs that the server runs in HTTP-only mode
 *   3. Logs the configuration summary (`logStartupSummary()`) and registers
 *      the shutdown signal handlers (`setupGracefulShutdown()`)
 *
 * Side effects:
 *   - Mutates the module-scoped `servers` holder
 *   - Writes a multi-line startup banner to stdout
 *   - Registers handlers for SIGTERM, SIGINT, uncaughtException, unhandledRejection
 *
 * Missing or unreadable credentials degrade gracefully to HTTP-only mode
 * (see `startHttpsServer()`); the errors below propagate synchronously,
 * before the shutdown handlers are registered.
 *
 * @returns {void}
 * @throws {RangeError} `ERR_SOCKET_BAD_PORT` when `PORT`, or `HTTPS_PORT` while starting HTTPS, is not a valid port number
 * @throws {Error} When existing credentials files are not a valid PEM key/certificate pair (see `startHttpsServer()`)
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
  console.log(BANNER_RULE);
  console.log('Secure Express.js API Starting...');
  console.log(BANNER_RULE);

  servers.http = startHttpServer(PORT);

  if (isProduction || hasSSLCredentials()) {
    servers.https = startHttpsServer(HTTPS_PORT);
  } else {
    console.log('[HTTPS] Development mode without SSL certificates. HTTP-only mode.');
  }

  logStartupSummary(Boolean(servers.https));
  setupGracefulShutdown();
};

/**
 * Closes a server and logs once it has closed.
 *
 * Resolves when `server.close()` invokes its callback. The callback's error
 * argument (set when the server was not listening) is ignored, so the log line
 * is written and the promise resolves either way.
 *
 * @param {http.Server | https.Server} server - Server to close
 * @param {string} label - Log prefix, `'HTTP'` or `'HTTPS'`
 * @returns {Promise<void>} Resolves once the server's close callback has run
 */
const closeServer = (server, label) => new Promise((resolve) => {
  server.close(() => {
    console.log(`[${label}] Server closed`);
    resolve();
  });
});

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
 *   - `unhandledRejection`   → log error only; does NOT exit (allows recovery)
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

    if (servers.https) {
      await closeServer(servers.https, 'HTTPS');
    }
    if (servers.http) {
      await closeServer(servers.http, 'HTTP');
    }

    console.log('[SERVER] Graceful shutdown complete');
    process.exit(0);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  process.on('uncaughtException', (error) => {
    console.error('[SERVER] Uncaught Exception:', error);
    shutdown('UNCAUGHT_EXCEPTION');
  });

  process.on('unhandledRejection', (reason, promise) => {
    console.error('[SERVER] Unhandled Rejection at:', promise, 'reason:', reason);
  });
};

/**
 * True when this module is the program entry point.
 *
 * Considered the main module when EITHER:
 *   - `process.argv[1]` ends with `'index.js'` AND is not under
 *     `node_modules` (direct execution via `node src/index.js`), OR
 *   - The `START_SERVER` environment variable equals `'true'` (explicit
 *     override for custom launcher scripts)
 *
 * Lets tests and embedders import `app` without starting a listener.
 *
 * @constant
 * @type {boolean}
 * @see {@link https://nodejs.org/docs/latest/api/process.html#processargv}
 */
const isMainModule =
  (process.argv[1]?.endsWith('index.js') && !process.argv[1].includes('node_modules')) ||
  process.env.START_SERVER === 'true';

/**
 * True when the server SHOULD auto-start under the current environment.
 *
 * Combines `isMainModule` with two suppression flags so tests and library
 * consumers can `import` `app` without spinning up a network listener:
 *   - `NODE_ENV === 'test'`     suppresses auto-start (Jest sets this implicitly)
 *   - `NO_AUTO_START === 'true'` provides an explicit opt-out for embedders
 *
 * Both flags are read once, when this module is first evaluated.
 *
 * @constant
 * @type {boolean}
 */
const shouldStart =
  isMainModule && process.env.NODE_ENV !== 'test' && process.env.NO_AUTO_START !== 'true';

if (shouldStart) {
  startServer();
}

/**
 * Public exports for tests and external orchestrators.
 *
 * @exports app          The configured Express Application (used by Supertest in the test suite).
 * @exports startServer  Programmatic boot function for custom launchers and embedders that import this module without auto-starting it.
 *
 * @example
 * // In a test (Jest + Supertest):
 * import { app } from '../../src/index.js';
 * import request from 'supertest';
 * await request(app).get('/api/health').expect(200);
 *
 * @example
 * // In a custom launcher run as `node launcher.js`: process.argv[1] does not
 * // end with 'index.js', so the import does not auto-start the server.
 * // (An entry file that is itself named index.js must be started with
 * // NO_AUTO_START=true in the environment, because the flag is read when
 * // this module is evaluated, before the importing module's body runs.)
 * import { startServer } from './src/index.js';
 * startServer();
 */
export { app, startServer };
