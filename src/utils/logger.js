/**
 * Winston Logger Utility
 * 
 * Configures and exports a Winston logger instance with multiple transports:
 * - Console transport with colorized output for development
 * - File transport for error logs (logs/error.log) for production
 * - File transport for combined logs (logs/combined.log) for production
 * 
 * Log Levels (in order of priority):
 * - error (0): Critical errors requiring immediate attention
 * - warn (1): Warning conditions
 * - info (2): General informational messages
 * - http (3): HTTP request logging
 * - debug (4): Debug-level messages
 * 
 * @module utils/logger
 */

'use strict';

const winston = require('winston');
const path = require('path');

/**
 * Custom log levels matching the application requirements
 * Lower numbers indicate higher priority
 */
const levels = {
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  debug: 4
};

/**
 * Custom colors for each log level
 * Used for colorized console output in development
 */
const colors = {
  error: 'red',
  warn: 'yellow',
  info: 'green',
  http: 'magenta',
  debug: 'blue'
};

// Add colors to Winston
winston.addColors(colors);

/**
 * Determine the current environment
 */
const env = process.env.NODE_ENV || 'development';
const isDevelopment = env === 'development';

/**
 * Get log level from environment or use defaults
 * In production, default to 'warn' for minimal output
 * In development, default to 'debug' for verbose output
 */
const level = process.env.LOG_LEVEL || (isDevelopment ? 'debug' : 'info');

/**
 * Timestamp format for log entries
 */
const timestampFormat = winston.format.timestamp({
  format: 'YYYY-MM-DD HH:mm:ss'
});

/**
 * Format for development console output
 * Includes colorization and simple format
 */
const developmentFormat = winston.format.combine(
  timestampFormat,
  winston.format.colorize({ all: true }),
  winston.format.printf(({ timestamp, level, message, ...metadata }) => {
    let metaStr = '';
    if (Object.keys(metadata).length > 0) {
      metaStr = ` ${JSON.stringify(metadata)}`;
    }
    return `${timestamp} [${level}]: ${message}${metaStr}`;
  })
);

/**
 * Format for production output
 * Uses JSON format for structured logging
 */
const productionFormat = winston.format.combine(
  timestampFormat,
  winston.format.errors({ stack: true }),
  winston.format.json()
);

/**
 * Configure transports based on environment
 */
const transports = [];

// Console transport - always enabled
transports.push(
  new winston.transports.Console({
    format: isDevelopment ? developmentFormat : productionFormat
  })
);

// File transports - only in production
if (!isDevelopment) {
  // Error log file
  transports.push(
    new winston.transports.File({
      filename: path.join('logs', 'error.log'),
      level: 'error',
      format: productionFormat
    })
  );
  
  // Combined log file
  transports.push(
    new winston.transports.File({
      filename: path.join('logs', 'combined.log'),
      format: productionFormat
    })
  );
}

/**
 * Create and configure the Winston logger instance
 */
const logger = winston.createLogger({
  level,
  levels,
  transports
});

module.exports = logger;
