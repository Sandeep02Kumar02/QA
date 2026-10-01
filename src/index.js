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
import goodEveningRoutes from './routes/goodEvening.routes.js';

/**
 * Express Application Instance
 * 
 * Core Express application configured with security middleware stack.
 * @type {express.Application}
 */
const app = express();

/**
 * Environment Configuration
 */
const isProduction = process.env.NODE_ENV === 'production';
const PORT = parseInt(process.env.PORT || '3000', 10);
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
 * Good Evening Route
 * 
 * GET /good-evening - Returns plain-text "Good evening".
 * Mounted at the application root after the security middleware
 * and before the Not Found handler.
 */
app.use('/good-evening', goodEveningRoutes);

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
 * @type {{ http: http.Server | null, https: https.Server | null }}
 */
const servers = {
  http: null,
  https: null
};

/**
 * Starts the HTTP server
 * 
 * @param {number} port - Port to listen on
 * @returns {http.Server} HTTP server instance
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
 * Starts the HTTPS server with TLS configuration
 * 
 * @param {number} port - Port to listen on
 * @returns {https.Server | null} HTTPS server instance or null if SSL unavailable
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
 * Main server startup function
 * 
 * Starts HTTP server and optionally HTTPS server if credentials are available.
 * Implements graceful shutdown handling for clean server termination.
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
 * Sets up graceful shutdown handlers for SIGTERM and SIGINT signals
 * 
 * Ensures all active connections are properly closed before server
 * termination, preventing data loss and connection issues.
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
const isMainModule = (
  // Direct execution via node src/index.js
  (process.argv[1]?.endsWith('index.js') && !process.argv[1]?.includes('node_modules')) ||
  // Explicit start via environment variable
  process.env.START_SERVER === 'true'
);

// Don't auto-start in test environment or when explicitly disabled
const shouldStart = isMainModule && 
                   process.env.NODE_ENV !== 'test' && 
                   process.env.NO_AUTO_START !== 'true';

if (shouldStart) {
  startServer();
}

// Export for testing and external usage
export { app, startServer };
