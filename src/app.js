/**
 * Express Application Configuration
 * 
 * Creates and configures the Express application instance with the
 * complete middleware pipeline and route mounting. This is the
 * central application setup file that assembles all components.
 * 
 * Middleware Stack Order (CRITICAL - order matters):
 * 1. helmet()        - Security headers (MUST be first)
 * 2. compression()   - Response compression
 * 3. express.json()  - JSON body parsing
 * 4. express.urlencoded() - Form data parsing
 * 5. morganMiddleware - HTTP request logging
 * 6. routes          - Application routes
 * 7. notFoundHandler - 404 handler (after routes)
 * 8. errorHandler    - Error handling (MUST be last)
 * 
 * @module app
 */

'use strict';

const express = require('express');
const helmet = require('helmet');
const compression = require('compression');

// Internal modules
const morganMiddleware = require('./middlewares/morgan.middleware');
const { notFoundHandler, errorHandler } = require('./middlewares/error.middleware');
const routes = require('./routes');

/**
 * Create Express application instance
 */
const app = express();

/**
 * Trust proxy - required when behind a reverse proxy (nginx, load balancer)
 * Enables correct client IP detection and protocol detection
 */
app.set('trust proxy', 1);

// =============================================================================
// Security Middleware (MUST be first)
// =============================================================================

/**
 * Helmet - Security headers middleware
 * Protects against common web vulnerabilities by setting HTTP headers:
 * - Content-Security-Policy
 * - X-Content-Type-Options: nosniff
 * - X-Frame-Options: DENY
 * - X-XSS-Protection
 * - Strict-Transport-Security (in production)
 */
app.use(helmet());

// =============================================================================
// Compression Middleware
// =============================================================================

/**
 * Compression - Response compression middleware
 * Enables gzip compression for responses, reducing bandwidth
 * and improving performance for larger payloads
 */
app.use(compression());

// =============================================================================
// Body Parsing Middleware
// =============================================================================

/**
 * JSON body parser
 * Parses incoming requests with JSON payloads
 * Makes parsed data available in req.body
 */
app.use(express.json());

/**
 * URL-encoded body parser
 * Parses incoming requests with URL-encoded payloads
 * extended: true allows for rich objects and arrays
 */
app.use(express.urlencoded({ extended: true }));

// =============================================================================
// Request Logging Middleware
// =============================================================================

/**
 * Morgan HTTP request logger
 * Logs all incoming HTTP requests through Winston
 * Uses 'dev' format in development, 'combined' in production
 */
app.use(morganMiddleware);

// =============================================================================
// Application Routes
// =============================================================================

/**
 * Mount all application routes
 * Routes are aggregated in routes/index.js
 */
app.use('/', routes);

// =============================================================================
// Error Handling Middleware (MUST be last)
// =============================================================================

/**
 * 404 Not Found handler
 * Catches requests that don't match any route
 */
app.use(notFoundHandler);

/**
 * Global error handler
 * Catches all errors and returns consistent JSON responses
 */
app.use(errorHandler);

module.exports = app;
