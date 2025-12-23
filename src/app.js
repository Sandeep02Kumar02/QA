/**
 * Express Application Configuration
 * 
 * This module creates and configures the Express application instance with the
 * complete middleware pipeline and route mounting. It serves as the central
 * application setup file that assembles all components into a configured
 * Express application.
 * 
 * Middleware Stack (in order of execution):
 * 1. helmet() - Security headers (must be first)
 * 2. compression() - Response compression (gzip)
 * 3. express.json() - JSON body parsing
 * 4. express.urlencoded() - Form data parsing
 * 5. morganMiddleware - HTTP request logging
 * 6. routes - Application route handlers
 * 7. notFoundHandler - 404 error handler
 * 8. errorMiddleware - Error handling (must be last)
 * 
 * Security Features (via Helmet):
 * - Content-Security-Policy
 * - X-Content-Type-Options: nosniff
 * - X-Frame-Options: DENY
 * - X-XSS-Protection
 * - Strict-Transport-Security (in production)
 * 
 * Usage:
 *   const app = require('./app');
 *   app.listen(3000);
 * 
 * @module app
 * @see module:routes/index - Route aggregator
 * @see module:middlewares/morgan.middleware - HTTP request logging
 * @see module:middlewares/error.middleware - Error handling
 */

'use strict';

// =============================================================================
// External Dependencies
// =============================================================================

/**
 * Express web application framework
 * Provides the core Express application instance and built-in middleware
 */
const express = require('express');

/**
 * Helmet security middleware
 * Sets various HTTP headers to protect against common web vulnerabilities
 */
const helmet = require('helmet');

/**
 * Compression middleware
 * Enables gzip compression for HTTP responses
 */
const compression = require('compression');

// =============================================================================
// Internal Dependencies
// =============================================================================

/**
 * Morgan HTTP request logging middleware
 * Configured to pipe logs through Winston for unified logging
 */
const morganMiddleware = require('./middlewares/morgan.middleware');

/**
 * Centralized error handling middleware
 * Catches all errors and returns consistent JSON error responses
 */
const errorMiddleware = require('./middlewares/error.middleware');

/**
 * Route aggregator
 * Mounts all application routes including Hello World and health check
 */
const routes = require('./routes');

// =============================================================================
// Express Application Initialization
// =============================================================================

/**
 * Create Express application instance
 * 
 * This is the main application object that will be configured with
 * middleware and routes, then exported for use by server.js.
 * 
 * The Express app exposes the following key methods:
 * - use() - Register middleware
 * - get(), post(), put(), delete() - Route handlers
 * - listen() - Start HTTP server
 * - set() - Configure app settings
 * - locals - App-wide local variables
 * 
 * @type {express.Application}
 */
const app = express();

// =============================================================================
// Security Middleware Configuration
// =============================================================================

/**
 * Helmet Security Middleware
 * 
 * Sets various HTTP headers to protect against common web vulnerabilities:
 * - Content-Security-Policy: Prevents XSS attacks by controlling resource loading
 * - X-Content-Type-Options: nosniff - Prevents MIME type sniffing
 * - X-Frame-Options: DENY - Prevents clickjacking attacks
 * - X-XSS-Protection: Enables browser XSS filtering
 * - Strict-Transport-Security: Forces HTTPS connections (in production)
 * - X-Download-Options: Prevents IE from executing downloads in site context
 * - X-Permitted-Cross-Domain-Policies: Controls Adobe cross-domain policies
 * 
 * IMPORTANT: Must be the FIRST middleware in the stack for maximum security
 * coverage. All subsequent middleware and route responses will include
 * these security headers.
 */
app.use(helmet());

// =============================================================================
// Performance Middleware Configuration
// =============================================================================

/**
 * Compression Middleware
 * 
 * Enables gzip compression for HTTP responses, reducing bandwidth usage
 * and improving response times for larger payloads. Automatically compresses
 * responses based on the Accept-Encoding header from clients.
 * 
 * Compression Benefits:
 * - Reduces response size by up to 70% for text-based content
 * - Improves page load times and user experience
 * - Reduces bandwidth costs for high-traffic applications
 * 
 * The middleware automatically:
 * - Detects if the client supports compression (Accept-Encoding header)
 * - Compresses responses above the default threshold (~1KB)
 * - Sets appropriate Content-Encoding header
 * - Handles streaming responses correctly
 */
app.use(compression());

// =============================================================================
// Body Parsing Middleware Configuration
// =============================================================================

/**
 * JSON Body Parser Middleware
 * 
 * Parses incoming requests with JSON payloads and sets req.body to the
 * parsed JSON object. Essential for API endpoints that receive JSON data.
 * 
 * Configuration:
 * - limit: '10kb' - Maximum request body size to prevent large payload attacks
 *   (DoS prevention). Adjust based on your API requirements.
 * 
 * If parsing fails (invalid JSON), an error is thrown and caught by
 * the error handling middleware, returning a 400 Bad Request response.
 */
app.use(express.json({ limit: '10kb' }));

/**
 * URL-Encoded Body Parser Middleware
 * 
 * Parses incoming requests with URL-encoded payloads (form submissions)
 * and sets req.body to the parsed data object.
 * 
 * Configuration:
 * - extended: true - Allows for rich objects and arrays to be encoded
 *   using the qs library (supports nested objects)
 * - limit: '10kb' - Maximum request body size for DoS prevention
 * 
 * This middleware handles traditional HTML form submissions where
 * Content-Type is 'application/x-www-form-urlencoded'.
 */
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// =============================================================================
// Logging Middleware Configuration
// =============================================================================

/**
 * Morgan HTTP Request Logging Middleware
 * 
 * Logs HTTP request details including method, URL, status code,
 * response time, and content length. All logs are piped through
 * Winston for unified logging across the application.
 * 
 * Log Format by Environment:
 * - Development: 'dev' format (concise, colored output)
 *   Example: GET /api/users 200 15.432 ms - 152
 * 
 * - Production: 'combined' format (Apache combined log format)
 *   Includes: remote-addr, date, method, url, http-version, status,
 *             content-length, referrer, user-agent
 * 
 * The middleware skips logging for health check endpoints (/health, /healthz)
 * to reduce log noise from load balancer health probes.
 */
app.use(morganMiddleware);

// =============================================================================
// Application Routes
// =============================================================================

/**
 * Application Routes
 * 
 * Mounts all application routes from the routes module at the root path.
 * The routes module serves as an aggregator that imports and combines
 * all individual route modules.
 * 
 * Available Endpoints:
 * - GET / - Hello World response: { "message": "Hello World" }
 *   (Preserved for backward API compatibility per Section 0.8.1)
 * 
 * - GET /health - Health check endpoint for load balancers and monitoring
 *   Returns: { "status": "ok", "timestamp": "2024-..." }
 * 
 * Route modules can be extended by adding new route files to src/routes/
 * and mounting them in routes/index.js.
 */
app.use('/', routes);

// =============================================================================
// Error Handling Middleware
// =============================================================================

/**
 * 404 Not Found Handler
 * 
 * Catches all requests that don't match any defined routes and creates
 * a 404 error that is passed to the error handler middleware.
 * 
 * This middleware must be placed:
 * - AFTER all route definitions
 * - BEFORE the error handler middleware
 * 
 * The error object includes:
 * - message: "Not Found - <requested URL>"
 * - statusCode: 404
 * 
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
app.use((req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
});

/**
 * Centralized Error Handler Middleware
 * 
 * Catches all errors thrown in routes and middleware, returning
 * consistent JSON error responses. This middleware MUST be the
 * LAST middleware in the stack.
 * 
 * Express identifies error-handling middleware by its 4-argument
 * signature (err, req, res, next). When next(error) is called
 * anywhere in the application, this handler catches it.
 * 
 * Response Format:
 * {
 *   "status": "error",
 *   "statusCode": 500,
 *   "message": "Error description",
 *   "stack": "..." // Only in development
 * }
 * 
 * Behavior:
 * - Development: Includes stack trace for debugging
 * - Production: Hides stack trace to prevent information leakage
 * - All errors are logged using Winston for monitoring
 */
app.use(errorMiddleware);

// =============================================================================
// Module Export
// =============================================================================

/**
 * Export the configured Express application
 * 
 * This application instance is fully configured with:
 * - Security headers (helmet)
 * - Response compression (gzip)
 * - Body parsing (JSON and URL-encoded)
 * - HTTP request logging (Morgan → Winston)
 * - Application routes
 * - 404 handling
 * - Centralized error handling
 * 
 * The exported app exposes Express's standard methods:
 * - use() - Register middleware or sub-applications
 * - listen() - Start HTTP server on specified port
 * - get(), post(), put(), delete() - Define route handlers
 * - set() - Configure application settings
 * - locals - Application-wide local variables
 * 
 * Ready to be used by server.js to start the HTTP server:
 *   const app = require('./app');
 *   const server = app.listen(port, callback);
 * 
 * @type {express.Application}
 * @exports app
 */
module.exports = app;
