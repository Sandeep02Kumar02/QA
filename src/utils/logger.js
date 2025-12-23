/**
 * Winston Logger Utility Module
 * 
 * Provides structured logging throughout the application with multiple transports:
 * - Console transport with colorized output for development
 * - File transports for error logs and combined logs for production
 * 
 * Log Levels (in order of priority):
 * - error: 0 (highest priority)
 * - warn: 1
 * - info: 2
 * - http: 3
 * - debug: 4 (lowest priority)
 * 
 * Usage:
 *   const logger = require('./utils/logger');
 *   logger.info('Server started on port 3000');
 *   logger.error('Database connection failed', { error: err.message });
 * 
 * @module utils/logger
 */

const winston = require('winston');
const path = require('path');

/**
 * Custom log levels with priority values
 * Lower numbers indicate higher priority
 */
const customLevels = {
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  debug: 4,
};

/**
 * Custom colors for each log level
 * Used by colorize format in development environment
 */
const customColors = {
  error: 'red',
  warn: 'yellow',
  info: 'green',
  http: 'magenta',
  debug: 'blue',
};

// Register custom colors with Winston
winston.addColors(customColors);

/**
 * Determine current environment
 * Defaults to 'development' if NODE_ENV is not set
 */
const env = process.env.NODE_ENV || 'development';
const isDevelopment = env === 'development';

/**
 * Determine log level based on environment
 * - Uses LOG_LEVEL environment variable if set
 * - Defaults to 'debug' in development for verbose output
 * - Defaults to 'info' in production for cleaner logs
 */
const logLevel = process.env.LOG_LEVEL || (isDevelopment ? 'debug' : 'info');

/**
 * Timestamp format configuration
 * Format: YYYY-MM-DD HH:mm:ss (e.g., 2024-01-15 14:30:45)
 */
const timestampFormat = winston.format.timestamp({
  format: 'YYYY-MM-DD HH:mm:ss',
});

/**
 * Custom printf format for development console output
 * Provides human-readable log messages with timestamp, level, and message
 */
const devPrintFormat = winston.format.printf(({ level, message, timestamp, ...metadata }) => {
  // Build the base log message
  let logMessage = `${timestamp} [${level}]: ${message}`;
  
  // Append metadata if present (excluding symbol properties)
  const metaKeys = Object.keys(metadata);
  if (metaKeys.length > 0) {
    logMessage += ` ${JSON.stringify(metadata)}`;
  }
  
  return logMessage;
});

/**
 * Development format configuration
 * Features:
 * - Timestamp for each log entry
 * - Colorized output for visual distinction
 * - Human-readable printf format
 */
const developmentFormat = winston.format.combine(
  timestampFormat,
  winston.format.colorize({ all: true }),
  devPrintFormat
);

/**
 * Production format configuration
 * Features:
 * - Timestamp for each log entry
 * - JSON format for structured logging and log aggregation
 */
const productionFormat = winston.format.combine(
  timestampFormat,
  winston.format.json()
);

/**
 * Build transports array based on environment
 * 
 * Development:
 * - Console transport only with colorized output
 * 
 * Production:
 * - Console transport with JSON format
 * - File transport for error logs (logs/error.log)
 * - File transport for combined logs (logs/combined.log)
 */
const buildTransports = () => {
  const transports = [];

  // Console transport - always enabled
  transports.push(
    new winston.transports.Console({
      format: isDevelopment ? developmentFormat : productionFormat,
    })
  );

  // File transports - production only
  if (!isDevelopment) {
    // Error log file - captures only error level logs
    transports.push(
      new winston.transports.File({
        filename: path.join('logs', 'error.log'),
        level: 'error',
        format: productionFormat,
        maxsize: 5242880, // 5MB
        maxFiles: 5,
      })
    );

    // Combined log file - captures all logs at configured level and above
    transports.push(
      new winston.transports.File({
        filename: path.join('logs', 'combined.log'),
        format: productionFormat,
        maxsize: 5242880, // 5MB
        maxFiles: 5,
      })
    );
  }

  return transports;
};

/**
 * Create Winston logger instance
 * 
 * Configuration:
 * - Custom log levels with priorities
 * - Environment-appropriate format (JSON for production, colorized for development)
 * - Multiple transports based on environment
 * - Log level filtering based on LOG_LEVEL env var
 */
const logger = winston.createLogger({
  level: logLevel,
  levels: customLevels,
  format: isDevelopment ? developmentFormat : productionFormat,
  transports: buildTransports(),
  // Don't exit on uncaught errors
  exitOnError: false,
});

/**
 * Log a message indicating logger initialization
 * This helps verify the logger is working correctly on startup
 */
logger.debug(`Logger initialized in ${env} mode with level: ${logLevel}`);

/**
 * Export the configured logger instance
 * 
 * Available methods (inherited from Winston logger):
 * - logger.error(message, [metadata])  - Log error level messages
 * - logger.warn(message, [metadata])   - Log warning level messages
 * - logger.info(message, [metadata])   - Log informational messages
 * - logger.http(message, [metadata])   - Log HTTP request/response info
 * - logger.debug(message, [metadata])  - Log debug information
 * 
 * Each method accepts:
 * - message: String - The log message
 * - metadata: Object (optional) - Additional data to include in the log
 * 
 * Examples:
 *   logger.info('Server started');
 *   logger.error('Failed to connect', { host: 'localhost', port: 5432 });
 *   logger.http('GET /api/users 200 45ms');
 */
module.exports = logger;
