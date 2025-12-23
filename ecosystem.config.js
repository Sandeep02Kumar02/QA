/**
 * PM2 Ecosystem Configuration
 * Production process manager configuration for the Express.js application
 * 
 * Usage:
 *   pm2 start ecosystem.config.js                    # Start in development
 *   pm2 start ecosystem.config.js --env production   # Start in production
 *   pm2 reload ecosystem.config.js                   # Zero-downtime reload
 *   pm2 stop ecosystem.config.js                     # Stop all instances
 *   pm2 delete ecosystem.config.js                   # Remove from PM2
 */

module.exports = {
  apps: [
    {
      // Application name displayed in PM2 process list
      name: 'qa-express',

      // Entry point script
      script: 'src/server.js',

      // Cluster mode for production (uses all CPU cores)
      exec_mode: 'cluster',

      // Number of instances (-1 = max CPUs - 1, 'max' = all CPUs)
      instances: 'max',

      // Automatic restart on crash
      autorestart: true,

      // Disable file watching in production (use nodemon for dev)
      watch: false,

      // Restart if memory exceeds threshold (prevents memory leaks)
      max_memory_restart: '500M',

      // Log date format for PM2 logs
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',

      // Combine stdout and stderr logs
      merge_logs: true,

      // Development environment variables (default)
      env: {
        NODE_ENV: 'development',
        PORT: 3000,
        LOG_LEVEL: 'info'
      },

      // Production environment variables
      env_production: {
        NODE_ENV: 'production',
        PORT: 3000,
        LOG_LEVEL: 'warn'
      }
    }
  ]
};
