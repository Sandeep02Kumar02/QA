# QA Express Application

Production-ready Express.js Hello World API with comprehensive enterprise features including security headers, response compression, structured logging, and PM2 production deployment.

This is a test project for integrating with Backprop, a tool used for code analysis and AI-assisted development.

## Features

- **Express.js Framework** - Modern Node.js web framework with routing and middleware support
- **Security Headers** - Helmet.js integration for HTTP header protection
- **Response Compression** - gzip compression for optimized bandwidth
- **Structured Logging** - Winston logger with console and file transports
- **HTTP Request Logging** - Morgan middleware piped through Winston
- **PM2 Deployment** - Production process manager with clustering support
- **Environment Configuration** - dotenv for environment variable management

## Prerequisites

- Node.js v18.0.0 or higher
- npm (Node.js package manager)
- PM2 (for production deployment) - `npm install -g pm2`

## Installation

### 1. Clone the repository

```bash
git clone <repository-url>
cd qa-express-app
```

### 2. Install dependencies

```bash
npm install
```

### 3. Create environment file

```bash
cp .env.example .env
```

Edit `.env` to configure your environment settings.

## Environment Configuration

The application uses environment variables for configuration:

| Variable | Default | Description |
|----------|---------|-------------|
| `NODE_ENV` | `development` | Runtime environment (`development`, `production`, `test`) |
| `PORT` | `3000` | Server listening port |
| `LOG_LEVEL` | `info` | Minimum log level (`error`, `warn`, `info`, `http`, `debug`) |

### Environment Modes

- **Development**: Verbose logging, stack traces in errors, colored console output
- **Production**: Minimal logging, no stack traces, JSON log format, file logging

## Running the Application

### Development Mode

```bash
# Run with nodemon (auto-reload)
npm run dev

# Or run directly with Node.js
npm start
```

The development server includes:
- Auto-reload on file changes (via nodemon)
- Debug mode with detailed error pages
- Colored console logging

### Production Mode with PM2

```bash
# Install PM2 globally (if not already installed)
npm install -g pm2

# Start application with PM2
npm run pm2:start

# View logs
npm run pm2:logs

# Restart application
npm run pm2:restart

# Stop application
npm run pm2:stop
```

### PM2 Commands

| Command | Description |
|---------|-------------|
| `pm2 start ecosystem.config.js` | Start application |
| `pm2 restart ecosystem.config.js` | Restart all instances |
| `pm2 reload ecosystem.config.js` | Zero-downtime reload |
| `pm2 stop ecosystem.config.js` | Stop all instances |
| `pm2 delete ecosystem.config.js` | Remove from PM2 |
| `pm2 logs` | View real-time logs |
| `pm2 monit` | Real-time monitoring |
| `pm2 status` | View process status |

## API Endpoints

### Hello World

```
GET /
```

Returns a simple Hello World message.

**Response:**
```json
{
  "message": "Hello World"
}
```

### Health Check

```
GET /health
```

Returns health status for load balancer compatibility.

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2024-01-15T12:00:00.000Z",
  "uptime": 3600
}
```

## Project Structure

```
qa-express-app/
├── src/
│   ├── app.js                # Express application factory
│   ├── server.js             # Server entry point
│   ├── config/
│   │   └── index.js          # Configuration module
│   ├── routes/
│   │   ├── index.js          # Route aggregator
│   │   └── health.routes.js  # Health check routes
│   ├── middlewares/
│   │   ├── error.middleware.js    # Error handling
│   │   └── morgan.middleware.js   # Request logging
│   └── utils/
│       └── logger.js         # Winston logger utility
├── logs/                     # Log files directory
│   └── .gitkeep
├── node_modules/             # Dependencies (not committed)
├── .env                      # Environment variables (not committed)
├── .env.example              # Environment template
├── .gitignore                # Git ignore rules
├── ecosystem.config.js       # PM2 configuration
├── package.json              # Node.js dependencies
├── package-lock.json         # Dependency lock file
└── README.md                 # This file
```

## Middleware Stack

The application uses the following middleware in order:

1. **Helmet** (Security Headers)
   - Content-Security-Policy
   - X-Content-Type-Options: nosniff
   - X-Frame-Options: DENY
   - X-XSS-Protection
   - Strict-Transport-Security (production only)

2. **Compression** (Response Compression)
   - gzip compression for responses
   - Reduces bandwidth usage

3. **Body Parsers**
   - express.json() for JSON payloads
   - express.urlencoded() for form data

4. **Morgan** (HTTP Request Logging)
   - Development: 'dev' format (concise colored output)
   - Production: 'combined' format (Apache combined log format)

5. **Routes** (Application Routes)
   - Modular route handling via Express Router

6. **Error Handlers** (Centralized Error Handling)
   - Consistent JSON error responses
   - Stack traces in development only
   - Error logging with full context

## Log Files

| Log Type | Path | Description |
|----------|------|-------------|
| Combined | `logs/combined.log` | All log levels (production) |
| Errors | `logs/error.log` | Error level only (production) |
| PM2 Out | `logs/pm2-out.log` | PM2 stdout logs |
| PM2 Error | `logs/pm2-error.log` | PM2 stderr logs |

## Security Features

- **Security Headers** via Helmet (CSP, X-Frame-Options, etc.)
- **No Stack Traces in Production** error responses
- **Environment Variable Validation** at startup
- **Graceful Shutdown** handling for process signals

## Testing

```bash
# Test Hello World endpoint
curl http://localhost:3000/

# Test Health Check endpoint
curl http://localhost:3000/health

# Test with verbose output
curl -v http://localhost:3000/

# Test 404 error handling
curl http://localhost:3000/nonexistent
```

## Development

### Adding New Routes

1. Create a new route file in `src/routes/`:

```javascript
// src/routes/users.routes.js
const express = require('express');
const router = express.Router();

router.get('/users', (req, res) => {
  res.json({ users: [] });
});

module.exports = router;
```

2. Import and mount in `src/routes/index.js`:

```javascript
const usersRoutes = require('./users.routes');
router.use('/', usersRoutes);
```

### Adding New Middleware

1. Create middleware in `src/middlewares/`:

```javascript
// src/middlewares/auth.middleware.js
const authMiddleware = (req, res, next) => {
  // Authentication logic
  next();
};

module.exports = authMiddleware;
```

2. Register in `src/app.js` before routes:

```javascript
const authMiddleware = require('./middlewares/auth.middleware');
app.use(authMiddleware);
```

## Scripts

| Script | Command | Description |
|--------|---------|-------------|
| `start` | `node src/server.js` | Start production server |
| `dev` | `nodemon src/server.js` | Start development server with auto-reload |
| `pm2:start` | `pm2 start ecosystem.config.js` | Start with PM2 |
| `pm2:stop` | `pm2 stop ecosystem.config.js` | Stop PM2 processes |
| `pm2:restart` | `pm2 restart ecosystem.config.js` | Restart PM2 processes |
| `pm2:logs` | `pm2 logs` | View PM2 logs |

## License

ISC

## Author

Created by Blitzy
