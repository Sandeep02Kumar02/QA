/**
 * Server Entry Point
 * 
 * Main entry point for the Express.js application that handles:
 * - HTTP server initialization
 * - Server startup logging
 * - Graceful shutdown handling
 * - Process signal management (SIGTERM, SIGINT)
 * 
 * This file is referenced by:
 * - package.json "main" field
 * - package.json "start" script
 * - ecosystem.config.js PM2 configuration
 * 
 * Usage:
 *   node src/server.js        # Direct execution
 *   npm start                 # Via npm script
 *   pm2 start ecosystem.config.js  # Via PM2
 * 
 * @module server
 */

const app = require('./app');
const config = require('./config');
const logger = require('./utils/logger');

/**
 * Server instance reference
 * Stored for graceful shutdown handling
 */
let server;

/**
 * Start the HTTP server
 * 
 * Creates an HTTP server listening on the configured port.
 * Logs startup information including port and environment.
 */
const startServer = () => {
  server = app.listen(config.port, () => {
    logger.info(`Server started successfully`, {
      port: config.port,
      environment: config.env,
      nodeVersion: process.version,
      pid: process.pid
    });
    logger.info(`Server is running at http://localhost:${config.port}`);
    
    // Log startup in production-friendly format
    if (config.env === 'production') {
      logger.info('Production mode enabled - clustering via PM2');
    } else {
      logger.info('Development mode - single process');
    }
  });

  /**
   * Handle server errors
   * Logs error details and exits if the server fails to start
   */
  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      logger.error(`Port ${config.port} is already in use`, { error: error.message });
    } else if (error.code === 'EACCES') {
      logger.error(`Port ${config.port} requires elevated privileges`, { error: error.message });
    } else {
      logger.error('Server error occurred', { error: error.message, code: error.code });
    }
    process.exit(1);
  });
};

/**
 * Graceful Shutdown Handler
 * 
 * Performs cleanup operations when the server receives a shutdown signal:
 * 1. Logs shutdown initiation
 * 2. Stops accepting new connections
 * 3. Waits for existing connections to complete
 * 4. Logs successful shutdown
 * 5. Exits the process
 * 
 * @param {string} signal - The signal that triggered shutdown (SIGTERM, SIGINT)
 */
const gracefulShutdown = (signal) => {
  logger.info(`${signal} received - initiating graceful shutdown`);
  
  if (server) {
    server.close((err) => {
      if (err) {
        logger.error('Error during server shutdown', { error: err.message });
        process.exit(1);
      }
      
      logger.info('Server closed successfully - all connections terminated');
      logger.info('Graceful shutdown complete');
      process.exit(0);
    });

    // Force close after timeout (30 seconds)
    // This ensures the process doesn't hang indefinitely
    setTimeout(() => {
      logger.warn('Forcing shutdown after timeout - connections may have been dropped');
      process.exit(1);
    }, 30000);
  } else {
    logger.info('Server was not running');
    process.exit(0);
  }
};

/**
 * Register Signal Handlers
 * 
 * SIGTERM: Sent by process managers (PM2, Docker, Kubernetes) for graceful shutdown
 * SIGINT: Sent when user presses Ctrl+C in terminal
 * 
 * Both signals trigger the same graceful shutdown procedure
 */
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

/**
 * Handle Uncaught Exceptions
 * 
 * Logs uncaught exceptions before exiting.
 * In production, PM2 will automatically restart the process.
 */
process.on('uncaughtException', (error) => {
  logger.error('Uncaught exception', { 
    error: error.message, 
    stack: error.stack 
  });
  process.exit(1);
});

/**
 * Handle Unhandled Promise Rejections
 * 
 * Logs unhandled promise rejections.
 * Triggers graceful shutdown to prevent undefined behavior.
 */
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled promise rejection', { 
    reason: reason instanceof Error ? reason.message : reason,
    stack: reason instanceof Error ? reason.stack : undefined
  });
  gracefulShutdown('UNHANDLED_REJECTION');
});

/**
 * Start the server
 * This initiates the HTTP server and begins accepting connections
 */
startServer();
