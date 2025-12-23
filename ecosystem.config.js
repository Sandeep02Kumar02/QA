/**
 * PM2 Ecosystem Configuration
 * 
 * Production process manager configuration for the QA Express.js application.
 * This file defines how the application runs in production environments with
 * PM2 process manager, enabling clustering, automatic restarts, and monitoring.
 * 
 * Features:
 * - Cluster mode for multi-core CPU utilization
 * - Automatic restart on crash (autorestart)
 * - Memory threshold monitoring (max_memory_restart)
 * - Environment-specific configurations (development, production)
 * - Log file paths with timestamp formatting
 * - Zero-downtime reload support
 * 
 * Usage:
 *   pm2 start ecosystem.config.js                    # Start in development mode
 *   pm2 start ecosystem.config.js --env production   # Start in production mode
 *   pm2 reload ecosystem.config.js                   # Zero-downtime reload
 *   pm2 restart ecosystem.config.js                  # Hard restart all instances
 *   pm2 stop ecosystem.config.js                     # Stop all instances
 *   pm2 delete ecosystem.config.js                   # Remove from PM2 process list
 *   pm2 logs qa-express                              # View real-time logs
 *   pm2 monit                                        # Real-time monitoring dashboard
 *   pm2 status                                       # View process status
 * 
 * NPM Script Shortcuts (defined in package.json):
 *   npm run pm2:start                                # Start application
 *   npm run pm2:stop                                 # Stop application
 *   npm run pm2:restart                              # Restart application
 *   npm run pm2:logs                                 # View logs
 * 
 * Environment Variables:
 *   NODE_ENV  - Runtime environment (development, production)
 *   PORT      - Server listening port (default: 3000)
 *   LOG_LEVEL - Minimum log level to output (error, warn, info, http, debug)
 * 
 * Log Files (when using PM2):
 *   Error logs:    logs/pm2-error.log
 *   Output logs:   logs/pm2-out.log
 *   Combined logs: logs/pm2-combined.log (via merge_logs)
 * 
 * Production Deployment Notes:
 *   - In production, exec_mode is 'cluster' utilizing all CPU cores
 *   - Memory is monitored and process restarts if exceeding 500MB
 *   - File watching is disabled (use deployment workflows instead)
 *   - Logs are written to files for persistence and analysis
 * 
 * @module ecosystem.config
 * @see {@link https://pm2.keymetrics.io/docs/usage/application-declaration/}
 */

module.exports = {
  /**
   * Array of application configurations
   * PM2 supports multiple applications in a single ecosystem file
   * Currently configured with a single Express.js application
   */
  apps: [
    {
      /**
       * Application name displayed in PM2 process list
       * Used for identification in pm2 status, logs, and monitoring
       * @type {string}
       */
      name: 'qa-express',

      /**
       * Entry point script for the application
       * PM2 will execute this script when starting the application
       * Must be relative to the project root directory
       * @type {string}
       */
      script: 'src/server.js',

      /**
       * Current working directory for the application
       * All relative paths will be resolved from this directory
       * @type {string}
       */
      cwd: './',

      /**
       * Execution mode for the application
       * - 'cluster': Enables cluster mode for load balancing across CPU cores
       * - 'fork': Single process mode (default Node.js behavior)
       * 
       * Cluster mode is recommended for production to:
       * - Utilize all available CPU cores
       * - Enable zero-downtime reloads
       * - Provide automatic load balancing
       * @type {string}
       */
      exec_mode: 'cluster',

      /**
       * Number of instances to spawn
       * - 'max': Uses all available CPU cores (os.cpus().length)
       * - Number: Specific number of instances (e.g., 2, 4)
       * - Negative: CPU cores minus the specified value (e.g., -1 = all cores - 1)
       * 
       * In cluster mode, PM2 will automatically load balance requests
       * across all instances using Node.js cluster module
       * @type {string|number}
       */
      instances: 'max',

      /**
       * Automatic restart on application crash
       * When enabled, PM2 will restart the application if it crashes
       * Essential for production stability
       * @type {boolean}
       */
      autorestart: true,

      /**
       * File watching for automatic restarts
       * When enabled, PM2 watches for file changes and restarts
       * Should be disabled in production (use CI/CD instead)
       * @type {boolean}
       */
      watch: false,

      /**
       * Directories/files to ignore when watch is enabled
       * Only relevant when watch: true
       * @type {string[]}
       */
      ignore_watch: [
        'node_modules',
        'logs',
        '.git',
        '*.log'
      ],

      /**
       * Maximum memory threshold before restart
       * PM2 will restart the process if memory usage exceeds this limit
       * Prevents memory leaks from impacting production stability
       * Supports units: K (kilobytes), M (megabytes), G (gigabytes)
       * @type {string}
       */
      max_memory_restart: '500M',

      /**
       * Minimum uptime before considering the application "started"
       * If the application crashes before this threshold, PM2 will
       * consider it a failed start rather than a crash
       * @type {string}
       */
      min_uptime: '10s',

      /**
       * Maximum number of restart attempts within a time window
       * Prevents infinite restart loops on persistent failures
       * @type {number}
       */
      max_restarts: 10,

      /**
       * Time window for max_restarts counter (in seconds)
       * After this time, the restart counter resets
       * @type {number}
       */
      restart_delay: 4000,

      /**
       * Exponential backoff restart delay
       * Increases delay between restarts to prevent rapid cycling
       * @type {boolean}
       */
      exp_backoff_restart_delay: 100,

      /**
       * Log date format for PM2 log entries
       * Uses moment.js format tokens
       * Format: YYYY-MM-DD HH:mm:ss Z (e.g., 2024-01-15 14:30:45 +0000)
       * @type {string}
       */
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',

      /**
       * Error log file path
       * All stderr output from the application is written here
       * @type {string}
       */
      error_file: 'logs/pm2-error.log',

      /**
       * Output log file path
       * All stdout output from the application is written here
       * @type {string}
       */
      out_file: 'logs/pm2-out.log',

      /**
       * Merge stdout and stderr into a single log file
       * When enabled, both output streams go to out_file
       * error_file is still used for errors but logs are combined
       * @type {boolean}
       */
      merge_logs: true,

      /**
       * Time before sending final SIGKILL after SIGINT
       * Allows time for graceful shutdown before force termination
       * @type {number}
       */
      kill_timeout: 5000,

      /**
       * Wait until application is listening before considering it ready
       * Useful for applications that take time to start up
       * @type {boolean}
       */
      wait_ready: false,

      /**
       * Time to wait for 'ready' signal before considering app ready
       * Only used when wait_ready is true
       * @type {number}
       */
      listen_timeout: 8000,

      /**
       * Development environment variables (default)
       * These values are used when starting without --env flag
       * 
       * Usage: pm2 start ecosystem.config.js
       * 
       * @type {Object}
       */
      env: {
        /**
         * Node.js environment
         * Affects Express.js behavior and error output
         */
        NODE_ENV: 'development',

        /**
         * Server listening port
         * Default port for HTTP server
         */
        PORT: 3000,

        /**
         * Minimum log level to output
         * Levels: error, warn, info, http, debug
         * In development, 'info' provides detailed logging
         */
        LOG_LEVEL: 'info'
      },

      /**
       * Production environment variables
       * These values are used when starting with --env production flag
       * 
       * Usage: pm2 start ecosystem.config.js --env production
       * 
       * Production settings include:
       * - NODE_ENV=production for optimized performance
       * - LOG_LEVEL=warn for reduced log verbosity
       * 
       * @type {Object}
       */
      env_production: {
        /**
         * Node.js environment
         * 'production' enables Express.js optimizations (up to 3x faster)
         * Disables verbose error messages
         */
        NODE_ENV: 'production',

        /**
         * Server listening port
         * Same default port, can be overridden via environment
         */
        PORT: 3000,

        /**
         * Minimum log level to output
         * Levels: error, warn, info, http, debug
         * In production, 'warn' reduces log noise
         */
        LOG_LEVEL: 'warn'
      },

      /**
       * Staging environment variables
       * These values are used when starting with --env staging flag
       * 
       * Usage: pm2 start ecosystem.config.js --env staging
       * 
       * Staging mirrors production with more verbose logging
       * 
       * @type {Object}
       */
      env_staging: {
        /**
         * Node.js environment
         * 'staging' for pre-production testing
         */
        NODE_ENV: 'staging',

        /**
         * Server listening port
         */
        PORT: 3000,

        /**
         * Minimum log level to output
         * 'info' provides more detail for debugging in staging
         */
        LOG_LEVEL: 'info'
      }
    }
  ]
};
