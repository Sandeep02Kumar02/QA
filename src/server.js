/**
 * Server Entry Point
 * 
 * Main entry point for the Express application.
 * Starts the HTTP server and handles graceful shutdown for production
 * environments. This file is referenced by:
 * - package.json "main" and "start" script
 * - ecosystem.config.js for PM2 process management
 * 
 * Graceful Shutdown:
 * Implements signal handlers for SIGTERM and SIGINT to ensure
 * clean shutdown in production environments (PM2, Docker, Kubernetes).
 * 
 * @module server
 */

'use strict';

const app = require('./app');
const config = require('./config');
const logger = require('./utils/logger');

/**
 * HTTP Server instance
 * @type {http.Server}
 */
let server;

/**
 * Shutdown timeout in milliseconds
 * If server doesn't close gracefully within this time, force exit
 */
const SHUTDOWN_TIMEOUT = 10000;

/**
 * Start the HTTP server
 */
function startServer() {
  server = app.listen(config.port, () => {
    logger.info(`Server started successfully`, {
      port: config.port,
      environment: config.env,
      logLevel: config.logLevel,
      nodeVersion: process.version,
      pid: process.pid
    });
    
    logger.info(`Server is listening on http://localhost:${config.port}`);
    
    if (config.isDevelopment) {
      logger.debug('Running in development mode with verbose logging');
    }
  });
  
  // Handle server errors
  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      logger.error(`Port ${config.port} is already in use`);
    } else if (error.code === 'EACCES') {
      logger.error(`Port ${config.port} requires elevated privileges`);
    } else {
      logger.error('Server error occurred', { error: error.message, code: error.code });
    }
    process.exit(1);
  });
  
  return server;
}

/**
 * Gracefully shutdown the server
 * 
 * Stops accepting new connections and waits for existing
 * connections to complete before exiting.
 * 
 * @param {string} signal - The signal that triggered shutdown
 */
function gracefulShutdown(signal) {
  logger.info(`${signal} received. Starting graceful shutdown...`);
  
  if (!server) {
    logger.warn('Server not running, exiting immediately');
    process.exit(0);
  }
  
  // Set a timeout for force shutdown
  const forceShutdownTimeout = setTimeout(() => {
    logger.error('Could not close connections in time, forcefully shutting down');
    process.exit(1);
  }, SHUTDOWN_TIMEOUT);
  
  // Attempt graceful shutdown
  server.close((err) => {
    clearTimeout(forceShutdownTimeout);
    
    if (err) {
      logger.error('Error during server shutdown', { error: err.message });
      process.exit(1);
    }
    
    logger.info('Server closed successfully. All connections drained.');
    logger.info('Goodbye!');
    process.exit(0);
  });
}

// =============================================================================
// Signal Handlers for Graceful Shutdown
// =============================================================================

/**
 * SIGTERM handler
 * Sent by process managers (PM2, Docker, Kubernetes) to request shutdown
 */
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));

/**
 * SIGINT handler
 * Sent when user presses Ctrl+C in terminal
 */
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

/**
 * Uncaught exception handler
 * Log and exit on unhandled exceptions
 */
process.on('uncaughtException', (error) => {
  logger.error('Uncaught exception', {
    error: error.message,
    stack: error.stack
  });
  gracefulShutdown('uncaughtException');
});

/**
 * Unhandled rejection handler
 * Log and exit on unhandled promise rejections
 */
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled promise rejection', {
    reason: reason instanceof Error ? reason.message : reason,
    stack: reason instanceof Error ? reason.stack : undefined
  });
  gracefulShutdown('unhandledRejection');
});

// =============================================================================
// Start Server
// =============================================================================

startServer();
