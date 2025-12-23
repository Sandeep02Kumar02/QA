/**
 * Morgan HTTP Request Logging Middleware
 * 
 * Configures Morgan HTTP request logger to integrate with Winston for unified
 * logging across the application. All HTTP request logs are piped through
 * Winston's 'http' log level, ensuring consistent log formatting and output
 * destinations (console, files) based on the environment.
 * 
 * Log Formats:
 * - Development: 'dev' format - concise, colored output for terminal readability
 * - Production: 'combined' format - Apache combined log format for log aggregation
 * 
 * Integration:
 * Morgan's output is streamed through a custom write function that trims the
 * trailing newline and passes the message to Winston's http() method. This
 * ensures all HTTP request logs follow the same format and rotation policies
 * as the rest of the application logs.
 * 
 * Usage:
 *   const morganMiddleware = require('./middlewares/morgan.middleware');
 *   app.use(morganMiddleware);
 * 
 * @module middlewares/morgan.middleware
 */

const morgan = require('morgan');
const logger = require('../utils/logger');

/**
 * Custom stream object for piping Morgan logs to Winston
 * 
 * Morgan expects a stream with a write method. The write method receives
 * the formatted log message which we pass to Winston's http() method.
 * The message is trimmed to remove Morgan's trailing newline character,
 * as Winston handles its own line endings.
 */
const stream = {
  /**
   * Write method called by Morgan for each HTTP request log
   * @param {string} message - The formatted log message from Morgan
   */
  write: (message) => {
    // Trim the trailing newline that Morgan adds
    // and pass to Winston's http log level
    logger.http(message.trim());
  },
};

/**
 * Determine the Morgan log format based on environment
 * 
 * 'dev' format: Concise colored output for development
 *   Example: :method :url :status :response-time ms - :res[content-length]
 *   Output:  GET /api/users 200 15.432 ms - 152
 * 
 * 'combined' format: Apache combined log format for production
 *   Includes: remote-addr, date, method, url, http-version, status,
 *             content-length, referrer, user-agent
 *   Ideal for log aggregation and analysis tools
 */
const morganFormat = process.env.NODE_ENV === 'production' ? 'combined' : 'dev';

/**
 * Skip function to optionally exclude certain requests from logging
 * 
 * This function can be customized to skip logging for specific endpoints
 * such as health checks or static assets to reduce log noise.
 * 
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @returns {boolean} - true to skip logging, false to log the request
 */
const skip = (req, res) => {
  // Skip logging for health check endpoints to reduce noise in logs
  // Health checks are frequently called by load balancers and monitoring
  if (req.url === '/health' || req.url === '/healthz') {
    return true;
  }
  return false;
};

/**
 * Morgan middleware instance configured with Winston integration
 * 
 * Configuration:
 * - format: 'dev' in development, 'combined' in production
 * - stream: Custom stream that pipes output to Winston's http() method
 * - skip: Optional function to exclude certain requests from logging
 * 
 * This middleware should be mounted early in the middleware stack
 * (after security middleware like helmet) but before route handlers
 * to ensure all incoming HTTP requests are logged.
 */
const morganMiddleware = morgan(morganFormat, {
  stream,
  skip,
});

/**
 * Export the configured Morgan middleware
 * 
 * This middleware logs HTTP request details including:
 * - HTTP method (GET, POST, PUT, DELETE, etc.)
 * - Request URL path
 * - HTTP status code
 * - Response time in milliseconds
 * - Content length
 * - User agent (in production 'combined' format)
 * - Remote address (in production 'combined' format)
 * 
 * All logs are output at Winston's 'http' log level, which has a priority
 * of 3 (lower than error, warn, and info but higher than debug).
 */
module.exports = morganMiddleware;
