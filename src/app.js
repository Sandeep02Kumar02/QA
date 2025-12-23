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
 * 7. errorMiddleware - Error handling (must be last)
 * 
 * Usage:
 *   const app = require('./app');
 *   app.listen(3000);
 * 
 * @module app
 */

const express = require('express');
const helmet = require('helmet');
const compression = require('compression');

const morganMiddleware = require('./middlewares/morgan.middleware');
const errorMiddleware = require('./middlewares/error.middleware');
const routes = require('./routes');

/**
 * Create Express application instance
 * This is the main application object that will be configured with
 * middleware and routes, then exported for use by server.js
 */
const app = express();

/**
 * Security Middleware - Helmet
 * 
 * Sets various HTTP headers to protect against common web vulnerabilities:
 * - Content-Security-Policy
 * - X-Content-Type-Options: nosniff
 * - X-Frame-Options: DENY
 * - X-XSS-Protection
 * - Strict-Transport-Security (in production)
 * 
 * MUST be first in the middleware stack for maximum security coverage
 */
app.use(helmet());

/**
 * Compression Middleware
 * 
 * Enables gzip compression for HTTP responses, reducing bandwidth usage
 * and improving response times for larger payloads. Automatically compresses
 * responses based on the Accept-Encoding header from clients.
 */
app.use(compression());

/**
 * Body Parsing Middleware - JSON
 * 
 * Parses incoming requests with JSON payloads.
 * Sets req.body to the parsed JSON object.
 * Limit set to 10kb to prevent large payload attacks.
 */
app.use(express.json({ limit: '10kb' }));

/**
 * Body Parsing Middleware - URL-encoded
 * 
 * Parses incoming requests with URL-encoded payloads (form submissions).
 * Sets req.body to the parsed data object.
 * Extended: true allows for rich objects and arrays to be encoded.
 */
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

/**
 * Request Logging Middleware - Morgan
 * 
 * Logs HTTP request details including method, URL, status code,
 * response time, and content length. Logs are piped to Winston
 * for unified logging across the application.
 * 
 * Format varies by environment:
 * - Development: 'dev' format (concise, colored)
 * - Production: 'combined' format (Apache combined log format)
 */
app.use(morganMiddleware);

/**
 * Application Routes
 * 
 * Mounts all application routes from the routes module.
 * Routes are mounted at the root path (/).
 * 
 * Available endpoints:
 * - GET / - Hello World response
 * - GET /health - Health check endpoint
 */
app.use('/', routes);

/**
 * 404 Handler
 * 
 * Catches requests to undefined routes and forwards them to the
 * error handler with a 404 status.
 */
app.use((req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
});

/**
 * Error Handling Middleware
 * 
 * Centralized error handler that catches all errors from routes and
 * middleware. Returns consistent JSON error responses.
 * 
 * MUST be the last middleware in the stack to catch all errors.
 */
app.use(errorMiddleware);

/**
 * Export the configured Express application
 * 
 * This application instance is fully configured with:
 * - Security headers (helmet)
 * - Response compression (compression)
 * - Body parsing (json, urlencoded)
 * - Request logging (morgan → winston)
 * - Application routes
 * - Error handling
 * 
 * Ready to be used by server.js to start the HTTP server.
 */
module.exports = app;
