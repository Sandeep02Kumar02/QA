/**
 * Configuration Module
 * 
 * Centralized configuration management for the Express application.
 * Loads environment variables using dotenv and exports a validated
 * configuration object for use throughout the application.
 * 
 * @module config
 */

'use strict';

// Load environment variables from .env file
require('dotenv').config();

/**
 * Valid environment names
 * @constant {string[]}
 */
const VALID_ENVIRONMENTS = ['development', 'production', 'test'];

/**
 * Valid log levels in order of priority (highest to lowest)
 * @constant {string[]}
 */
const VALID_LOG_LEVELS = ['error', 'warn', 'info', 'http', 'debug'];

/**
 * Parse and validate port number
 * @param {string|undefined} portString - Port string from environment
 * @param {number} defaultPort - Default port if not specified
 * @returns {number} Valid port number
 */
function parsePort(portString, defaultPort) {
  if (!portString) {
    return defaultPort;
  }
  
  const port = parseInt(portString, 10);
  
  if (isNaN(port) || port < 1 || port > 65535) {
    console.warn(`Invalid PORT value "${portString}", using default ${defaultPort}`);
    return defaultPort;
  }
  
  return port;
}

/**
 * Validate environment name
 * @param {string|undefined} envString - Environment string from process.env
 * @param {string} defaultEnv - Default environment if not specified
 * @returns {string} Valid environment name
 */
function validateEnvironment(envString, defaultEnv) {
  if (!envString) {
    return defaultEnv;
  }
  
  const env = envString.toLowerCase();
  
  if (!VALID_ENVIRONMENTS.includes(env)) {
    console.warn(`Invalid NODE_ENV value "${envString}", using default "${defaultEnv}"`);
    return defaultEnv;
  }
  
  return env;
}

/**
 * Validate log level
 * @param {string|undefined} levelString - Log level string from process.env
 * @param {string} defaultLevel - Default log level if not specified
 * @returns {string} Valid log level
 */
function validateLogLevel(levelString, defaultLevel) {
  if (!levelString) {
    return defaultLevel;
  }
  
  const level = levelString.toLowerCase();
  
  if (!VALID_LOG_LEVELS.includes(level)) {
    console.warn(`Invalid LOG_LEVEL value "${levelString}", using default "${defaultLevel}"`);
    return defaultLevel;
  }
  
  return level;
}

/**
 * Application configuration object
 * @typedef {Object} Config
 * @property {number} port - Server listening port
 * @property {string} env - Runtime environment (development/production/test)
 * @property {string} logLevel - Minimum log level to output
 * @property {boolean} isDevelopment - True if running in development mode
 * @property {boolean} isProduction - True if running in production mode
 * @property {boolean} isTest - True if running in test mode
 */

/**
 * Configuration object with validated environment variables
 * @type {Config}
 */
const config = {
  // Server port (default: 3000)
  port: parsePort(process.env.PORT, 3000),
  
  // Runtime environment (default: development)
  env: validateEnvironment(process.env.NODE_ENV, 'development'),
  
  // Log level (default: info)
  logLevel: validateLogLevel(process.env.LOG_LEVEL, 'info'),
  
  // Computed convenience properties
  get isDevelopment() {
    return this.env === 'development';
  },
  
  get isProduction() {
    return this.env === 'production';
  },
  
  get isTest() {
    return this.env === 'test';
  }
};

// Log non-standard port for debugging (only in development)
if (config.isDevelopment && config.port !== 3000) {
  console.info(`Using non-standard port: ${config.port}`);
}

module.exports = config;
