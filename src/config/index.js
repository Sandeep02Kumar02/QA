/**
 * @fileoverview Centralized Configuration Module
 * 
 * This module provides a centralized configuration layer for the Express.js application.
 * It loads environment variables using dotenv and exports a validated configuration object
 * that other modules can use instead of accessing process.env directly.
 * 
 * @module config
 * @requires dotenv
 */

'use strict';

// Load environment variables from .env file into process.env
// This must happen before accessing any environment variables
require('dotenv').config();

/**
 * Valid environment names for the application
 * @constant {string[]}
 */
const VALID_ENVIRONMENTS = ['development', 'production', 'test'];

/**
 * Valid log levels supported by Winston logger
 * @constant {string[]}
 */
const VALID_LOG_LEVELS = ['error', 'warn', 'info', 'http', 'debug'];

/**
 * Default port for the application server
 * @constant {number}
 */
const DEFAULT_PORT = 3000;

/**
 * Default environment when NODE_ENV is not set
 * @constant {string}
 */
const DEFAULT_ENVIRONMENT = 'development';

/**
 * Default log level when LOG_LEVEL is not set
 * @constant {string}
 */
const DEFAULT_LOG_LEVEL = 'info';

/**
 * Parses and validates the port number from environment variable
 * 
 * @param {string|undefined} portValue - The PORT environment variable value
 * @returns {number} A valid port number
 * @throws {Error} If the port is not a valid number or out of range
 */
function parsePort(portValue) {
  if (portValue === undefined || portValue === '') {
    return DEFAULT_PORT;
  }

  const parsedPort = parseInt(portValue, 10);

  if (isNaN(parsedPort)) {
    throw new Error(
      `Invalid PORT value: "${portValue}". PORT must be a valid integer.`
    );
  }

  if (parsedPort < 1 || parsedPort > 65535) {
    throw new Error(
      `Invalid PORT value: ${parsedPort}. PORT must be between 1 and 65535.`
    );
  }

  return parsedPort;
}

/**
 * Validates and returns the environment name
 * 
 * @param {string|undefined} envValue - The NODE_ENV environment variable value
 * @returns {string} A valid environment name
 * @throws {Error} If the environment is not one of the valid options
 */
function validateEnvironment(envValue) {
  if (envValue === undefined || envValue === '') {
    return DEFAULT_ENVIRONMENT;
  }

  const normalizedEnv = envValue.toLowerCase().trim();

  if (!VALID_ENVIRONMENTS.includes(normalizedEnv)) {
    throw new Error(
      `Invalid NODE_ENV value: "${envValue}". ` +
      `Must be one of: ${VALID_ENVIRONMENTS.join(', ')}.`
    );
  }

  return normalizedEnv;
}

/**
 * Validates and returns the log level
 * 
 * @param {string|undefined} logLevelValue - The LOG_LEVEL environment variable value
 * @returns {string} A valid log level
 * @throws {Error} If the log level is not one of the valid options
 */
function validateLogLevel(logLevelValue) {
  if (logLevelValue === undefined || logLevelValue === '') {
    return DEFAULT_LOG_LEVEL;
  }

  const normalizedLevel = logLevelValue.toLowerCase().trim();

  if (!VALID_LOG_LEVELS.includes(normalizedLevel)) {
    throw new Error(
      `Invalid LOG_LEVEL value: "${logLevelValue}". ` +
      `Must be one of: ${VALID_LOG_LEVELS.join(', ')}.`
    );
  }

  return normalizedLevel;
}

/**
 * Logs a warning message to console if using non-standard port
 * 
 * @param {number} port - The configured port number
 */
function logPortWarning(port) {
  if (port !== DEFAULT_PORT) {
    // Using console.warn here since logger module depends on config
    // and we need to avoid circular dependencies
    console.warn(
      `[Config] Warning: Server configured to use non-standard port ${port} ` +
      `(default is ${DEFAULT_PORT})`
    );
  }
}

// Parse and validate configuration values
const port = parsePort(process.env.PORT);
const env = validateEnvironment(process.env.NODE_ENV);
const logLevel = validateLogLevel(process.env.LOG_LEVEL);

// Log warning for non-standard port (useful for debugging)
logPortWarning(port);

/**
 * Application configuration object
 * 
 * This object provides centralized access to all configuration values.
 * All modules should import this configuration instead of accessing
 * process.env directly to ensure consistent behavior and validation.
 * 
 * @typedef {Object} Config
 * @property {number} port - Server port number (1-65535, default: 3000)
 * @property {string} env - Environment name ('development', 'production', or 'test')
 * @property {string} logLevel - Logging level ('error', 'warn', 'info', 'http', 'debug')
 * @property {boolean} isDevelopment - True if running in development environment
 * @property {boolean} isProduction - True if running in production environment
 */

/**
 * Centralized configuration object with validated environment settings
 * 
 * @type {Config}
 * @example
 * const config = require('./config');
 * 
 * // Access configuration values
 * console.log(`Server running on port ${config.port}`);
 * 
 * // Use computed properties for environment checks
 * if (config.isDevelopment) {
 *   console.log('Running in development mode');
 * }
 */
const config = {
  /**
   * Server port number
   * Parsed from PORT environment variable, defaults to 3000
   * @type {number}
   */
  port,

  /**
   * Current environment name
   * Parsed from NODE_ENV environment variable, defaults to 'development'
   * Valid values: 'development', 'production', 'test'
   * @type {string}
   */
  env,

  /**
   * Application log level
   * Parsed from LOG_LEVEL environment variable, defaults to 'info'
   * Valid values: 'error', 'warn', 'info', 'http', 'debug'
   * @type {string}
   */
  logLevel,

  /**
   * Convenience property to check if running in development environment
   * @type {boolean}
   */
  isDevelopment: env === 'development',

  /**
   * Convenience property to check if running in production environment
   * @type {boolean}
   */
  isProduction: env === 'production'
};

// Freeze the configuration object to prevent accidental modifications
Object.freeze(config);

module.exports = config;
