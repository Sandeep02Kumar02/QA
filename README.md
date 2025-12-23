# Express.js Hello World API

A production-ready Express.js Hello World API featuring comprehensive middleware pipeline, structured logging, environment configuration, and PM2 process management for enterprise deployment.

## Table of Contents

- [Features](#features)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Environment Configuration](#environment-configuration)
- [Running the Application](#running-the-application)
  - [Development Mode](#development-mode)
  - [Production Deployment with PM2](#production-deployment-with-pm2)
- [API Endpoints](#api-endpoints)
- [Project Structure](#project-structure)
- [PM2 Commands Reference](#pm2-commands-reference)
- [Log Files](#log-files)
- [License](#license)

## Features

- **Express.js Framework** - Robust web application framework with comprehensive routing and middleware support
- **Winston Logging** - Structured application logging with multiple transports (console and file)
- **Morgan HTTP Logging** - HTTP request logging middleware integrated with Winston for unified logging
- **Helmet Security** - Security middleware providing HTTP header protection against common vulnerabilities
- **PM2 Deployment** - Production-grade process management with cluster mode, automatic restarts, and zero-downtime reloads
- **Environment Configuration** - Flexible configuration management using environment variables with dotenv support
- **Compression** - Gzip response compression for optimized performance
- **Graceful Shutdown** - Proper handling of SIGTERM and SIGINT signals for clean process termination
- **Health Check Endpoint** - Built-in health check endpoint for load balancer and monitoring integration

## Prerequisites

Before you begin, ensure you have the following installed on your system:

| Requirement | Version | Description |
|-------------|---------|-------------|
| **Node.js** | v18.0.0 or higher | JavaScript runtime (v20.x LTS recommended) |
| **npm** | v8.0.0 or higher | Node.js package manager (included with Node.js) |
| **PM2** | v5.x (global) | Process manager for production deployment |

### Installing PM2 Globally

```bash
npm install -g pm2
```

To verify PM2 installation:

```bash
pm2 --version
```

## Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd <project-directory>
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Set up environment configuration**

   Copy the example environment file and configure as needed:

   ```bash
   cp .env.example .env
   ```

4. **Create logs directory** (if not exists)

   ```bash
   mkdir -p logs
   ```

## Environment Configuration

The application uses environment variables for configuration. Create a `.env` file in the project root or set the variables in your environment.

### Available Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `NODE_ENV` | `development` | Runtime environment (`development`, `production`, `test`) |
| `PORT` | `3000` | Server listening port (valid range: 1024-65535) |
| `LOG_LEVEL` | `info` | Minimum log level to output (`error`, `warn`, `info`, `http`, `debug`) |

### Example `.env` File

```env
# Application Environment
NODE_ENV=development

# Server Configuration
PORT=3000

# Logging Configuration
LOG_LEVEL=info
```

### Environment-Specific Behavior

| Environment | Logging | Error Details | Performance |
|-------------|---------|---------------|-------------|
| `development` | Verbose, colorized console | Full stack traces | Standard |
| `production` | JSON format, file persistence | Minimal error info | Optimized (3x faster) |

## Running the Application

### Development Mode

Start the development server with automatic restart on file changes using nodemon:

```bash
npm run dev
```

The server will start at `http://localhost:3000` (or your configured `PORT`).

**Development mode features:**
- Automatic restart on file changes
- Verbose logging with colorized output
- Full error stack traces for debugging
- Single process (fork mode)

### Production Deployment with PM2

PM2 provides production-grade process management with clustering, automatic restarts, and monitoring.

#### Starting the Application

```bash
# Start with PM2 using ecosystem configuration
npm run pm2:start

# Or directly with PM2
pm2 start ecosystem.config.js --env production
```

#### Stopping the Application

```bash
npm run pm2:stop

# Or directly with PM2
pm2 stop ecosystem.config.js
```

#### Restarting the Application

```bash
npm run pm2:restart

# Zero-downtime reload (graceful restart)
pm2 reload ecosystem.config.js
```

#### Viewing Logs

```bash
npm run pm2:logs

# Or directly with PM2
pm2 logs
```

**Production mode features:**
- Cluster mode utilizing all available CPU cores
- Automatic restart on crash or memory limit
- Zero-downtime reloads for deployments
- Log file persistence with rotation
- Memory limit protection (500MB default)

## API Endpoints

### Hello World

Returns a simple Hello World message.

| Property | Value |
|----------|-------|
| **Endpoint** | `GET /` |
| **Response Code** | `200 OK` |
| **Content-Type** | `application/json` |
| **Response Time** | < 100ms |

**Request:**

```bash
curl http://localhost:3000/
```

**Response:**

```json
{
  "message": "Hello World"
}
```

### Health Check

Returns the health status of the application. Useful for load balancer health checks and monitoring systems.

| Property | Value |
|----------|-------|
| **Endpoint** | `GET /health` |
| **Response Code** | `200 OK` |
| **Content-Type** | `application/json` |

**Request:**

```bash
curl http://localhost:3000/health
```

**Response:**

```json
{
  "status": "ok",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "uptime": 12345.678
}
```

### Error Responses

All error responses follow a consistent format:

**404 Not Found:**

```json
{
  "error": "Not Found",
  "message": "The requested resource was not found",
  "statusCode": 404
}
```

**500 Internal Server Error:**

```json
{
  "error": "Internal Server Error",
  "message": "An unexpected error occurred",
  "statusCode": 500
}
```

## Project Structure

```
project-root/
├── src/                              # Application source code
│   ├── app.js                        # Express application setup and middleware configuration
│   ├── server.js                     # Server entry point with graceful shutdown handling
│   ├── config/
│   │   └── index.js                  # Centralized configuration module
│   ├── routes/
│   │   ├── index.js                  # Route aggregator mounting all route modules
│   │   └── health.routes.js          # Health check and Hello World endpoints
│   ├── middlewares/
│   │   ├── error.middleware.js       # Centralized error handling middleware
│   │   └── morgan.middleware.js      # HTTP request logging middleware
│   └── utils/
│       └── logger.js                 # Winston logger configuration
├── logs/                             # Log file output directory
│   ├── combined.log                  # All log levels
│   └── error.log                     # Error level only
├── .env                              # Environment variables (not committed)
├── .env.example                      # Environment variable template
├── .gitignore                        # Git exclusion rules
├── ecosystem.config.js               # PM2 process manager configuration
├── package.json                      # NPM package manifest
├── package-lock.json                 # Dependency lockfile
└── README.md                         # Project documentation
```

### Directory Descriptions

| Directory | Purpose |
|-----------|---------|
| `src/` | Contains all application source code |
| `src/config/` | Configuration modules for environment variable management |
| `src/routes/` | Express Router definitions for API endpoints |
| `src/middlewares/` | Custom middleware functions (error handling, logging) |
| `src/utils/` | Utility modules and helper functions |
| `logs/` | Log file output directory (created at runtime) |

## PM2 Commands Reference

| Command | Description |
|---------|-------------|
| `pm2 start ecosystem.config.js` | Start application with configuration file |
| `pm2 start ecosystem.config.js --env production` | Start in production environment |
| `pm2 stop ecosystem.config.js` | Stop all application instances |
| `pm2 restart ecosystem.config.js` | Restart all instances (with downtime) |
| `pm2 reload ecosystem.config.js` | Zero-downtime reload |
| `pm2 delete ecosystem.config.js` | Remove application from PM2 process list |
| `pm2 status` | Display status of all PM2 processes |
| `pm2 logs` | View real-time logs from all processes |
| `pm2 logs --lines 100` | View last 100 log lines |
| `pm2 monit` | Real-time monitoring dashboard |
| `pm2 list` | List all running processes |
| `pm2 describe <app-name>` | Show detailed process information |
| `pm2 env <process-id>` | Display environment variables for a process |
| `pm2 save` | Save current process list for resurrection |
| `pm2 startup` | Generate startup script for system boot |

### PM2 Configuration Overview

The `ecosystem.config.js` file configures PM2 with the following settings:

| Setting | Development | Production |
|---------|-------------|------------|
| `exec_mode` | fork | cluster |
| `instances` | 1 | max (all CPUs) |
| `watch` | true | false |
| `autorestart` | true | true |
| `max_memory_restart` | - | 500M |

## Log Files

### Application Logs (Winston)

| Log File | Path | Description |
|----------|------|-------------|
| Combined Log | `logs/combined.log` | All log messages (all levels) |
| Error Log | `logs/error.log` | Error level messages only |

### PM2 Logs

| Log File | Path | Description |
|----------|------|-------------|
| Stdout Log | `~/.pm2/logs/<app-name>-out.log` | Standard output from the application |
| Stderr Log | `~/.pm2/logs/<app-name>-error.log` | Standard error from the application |

### Log Levels

The application uses the following log levels (from highest to lowest priority):

| Level | Description | Use Case |
|-------|-------------|----------|
| `error` | Error conditions | Application errors, exceptions |
| `warn` | Warning conditions | Deprecation notices, recoverable issues |
| `info` | Informational messages | Server start/stop, configuration info |
| `http` | HTTP request logging | Request method, URL, status, response time |
| `debug` | Debug information | Detailed debugging output |

### Log Format

**Development (Console):**
```
2024-01-01 12:00:00 [info]: Server running on port 3000
2024-01-01 12:00:01 [http]: GET / 200 5ms
```

**Production (JSON):**
```json
{"level":"info","message":"Server running on port 3000","timestamp":"2024-01-01T12:00:00.000Z"}
{"level":"http","message":"GET / 200 5ms","timestamp":"2024-01-01T12:00:01.000Z"}
```

## Scripts Reference

| Script | Command | Description |
|--------|---------|-------------|
| `start` | `npm start` | Start server in production mode |
| `dev` | `npm run dev` | Start development server with nodemon |
| `pm2:start` | `npm run pm2:start` | Start with PM2 process manager |
| `pm2:stop` | `npm run pm2:stop` | Stop PM2 processes |
| `pm2:restart` | `npm run pm2:restart` | Restart PM2 processes |
| `pm2:logs` | `npm run pm2:logs` | View PM2 logs |

## Troubleshooting

### Common Issues

**Port already in use:**
```bash
# Find process using the port
lsof -i :3000

# Kill the process
kill -9 <PID>
```

**PM2 process not starting:**
```bash
# Check PM2 logs for errors
pm2 logs --lines 50

# Delete and restart
pm2 delete ecosystem.config.js
pm2 start ecosystem.config.js
```

**Environment variables not loading:**
- Ensure `.env` file exists in project root
- Check file permissions
- Verify variable names match expected format

**Logs not appearing:**
- Check `LOG_LEVEL` environment variable
- Ensure `logs/` directory exists and is writable
- Verify Winston configuration in `src/utils/logger.js`

## License

This project is licensed under the ISC License.

---

**Built with ❤️ using Express.js**
