/**
 * Morgan HTTP Request Logging Middleware
 * 
 * Configures Morgan HTTP request logger to pipe logs through Winston
 * for unified logging throughout the application.
 * 
 * - Development: Uses 'dev' format for concise, colorized output
 * - Production: Uses 'combined' format (Apache combined log format)
 * 
 * All HTTP request logs are output at the 'http' log level via Winston.
 * 
 * @module middlewares/morgan.middleware
 */

'use strict';

const morgan = require('morgan');
const logger = require('../utils/logger');

/**
 * Custom stream object for Morgan to write logs to Winston
 * The write method pipes Morgan's output to Winston's http() method
 */
const stream = {
  /**
   * Write method called by Morgan for each log entry
   * @param {string} message - The formatted log message from Morgan
   */
  write: (message) => {
    // Remove trailing newline that Morgan adds
    logger.http(message.trim());
  }
};

/**
 * Skip logging for certain paths (optional optimization)
 * Currently disabled - logs all requests
 * Can be enabled to skip health check endpoints
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @returns {boolean} True to skip logging, false to log
 */
const skip = (req, res) => {
  // Uncomment to skip health check endpoint logging:
  // return req.url === '/health';
  return false;
};

/**
 * Determine Morgan format based on environment
 * - 'dev': Concise output colored by response status for development
 * - 'combined': Apache combined log format for production
 */
const morganFormat = process.env.NODE_ENV === 'production' ? 'combined' : 'dev';

/**
 * Create configured Morgan middleware instance
 * Pipes output to Winston logger via custom stream
 */
const morganMiddleware = morgan(morganFormat, {
  stream,
  skip
});

module.exports = morganMiddleware;
