# Technical Specification

# 0. Agent Action Plan

## 0.1 Intent Clarification

Based on the provided requirements, the Blitzy platform understands that the objective is to transform a minimalist native Node.js HTTP server into a production-ready Express.js application with comprehensive enterprise features.

### 0.1.1 Core Objective

The user's request encompasses a complete architectural evolution from the existing specification:

- **Express.js Framework Integration**: Replace the native Node.js HTTP module with Express.js framework to gain access to robust routing, middleware pipeline, and simplified request/response handling
- **Routing System**: Implement a structured routing architecture with proper route organization, parameter handling, and route grouping capabilities
- **Middleware Pipeline**: Create a middleware layer including request parsing, error handling, security headers, request logging, and custom business logic middleware
- **Environment Configuration**: Establish a configuration management system using environment variables with support for multiple deployment environments (development, staging, production)
- **Logging Infrastructure**: Implement structured logging using industry-standard libraries (Winston for application logging, Morgan for HTTP request logging) with multiple transports and log levels
- **PM2 Production Deployment**: Configure PM2 process manager for production-grade deployment including cluster mode, automatic restarts, log management, and zero-downtime reloads

**Implicit Requirements Detected:**
- Package management setup with `package.json` and dependency manifest
- Project structure reorganization following Express.js conventions
- Error handling middleware for consistent error responses
- Health check endpoint for monitoring and load balancer compatibility
- Graceful shutdown handling for production environments
- Security middleware (helmet) for HTTP header protection
- Request body parsing middleware for JSON and URL-encoded data

### 0.1.2 Task Categorization

| Aspect | Classification |
|--------|----------------|
| **Primary Task Type** | Feature Addition / Architecture Evolution |
| **Secondary Aspects** | Configuration, Documentation, DevOps Tooling |
| **Scope Classification** | Cross-cutting Infrastructure Change |
| **Complexity Level** | Moderate - Complete framework replacement |
| **Breaking Change Status** | Yes - Architectural shift from native HTTP to Express.js |

### 0.1.3 Special Instructions and Constraints

**Critical Constraint - Architecture Override:**
The existing Technical Specification explicitly mandates a "Minimalist Single-Service Architecture" using only the native Node.js HTTP module with zero external dependencies. The user's request directly contradicts these constraints and represents an intentional evolution of the project architecture. This Agent Action Plan treats the user's request as an authorized override of the existing specification.

**Key Directives:**
- The "Hello World" endpoint functionality (F-002) from the original spec must be preserved and migrated to Express.js format
- Backprop integration compatibility (F-003) should be maintained through clean code structure
- The response format `{ "message": "Hello World" }` must remain unchanged for backward compatibility
- Production deployment with PM2 supersedes the original "manual execution" constraint

**Preserved Requirements:**
- Node.js version compatibility: v18-v24 (v20.x LTS recommended)
- Response time SLA: < 100ms for Hello World endpoint
- UTF-8 encoding for all responses
- JSON content-type for API responses

### 0.1.4 Technical Interpretation

These requirements translate to the following technical implementation strategy:

| User Requirement | Technical Implementation |
|-----------------|-------------------------|
| "Express.js framework" | Replace native `http.createServer()` with `express()` application instance; add Express.js as primary dependency |
| "Add routing" | Implement Express Router with modular route files; create routes directory structure with index aggregation |
| "Middleware" | Configure middleware stack: `express.json()`, `express.urlencoded()`, helmet, morgan, custom error handler |
| "Environment config" | Integrate dotenv for `.env` file support; create config module with environment variable parsing and validation |
| "Logging" | Implement Winston logger with console and file transports; integrate Morgan middleware piped to Winston |
| "PM2 deployment" | Create `ecosystem.config.js` with cluster mode, environment-specific settings, log rotation, and restart policies |

**Migration Path:**
To achieve the transition from native HTTP to Express.js, the implementation will:
1. Create a new project structure with `src/` directory organization
2. Install Express.js and related middleware packages
3. Migrate the Hello World endpoint from `http.createServer` callback to Express route handler
4. Add comprehensive middleware pipeline for production readiness
5. Configure PM2 ecosystem file for process management
6. Update documentation to reflect the new architecture

## 0.2 Repository Scope Discovery

### 0.2.1 Comprehensive File Analysis

**Current Repository State:**
The repository is currently a blank scaffold containing only a README.md file with minimal content. This represents a greenfield implementation scenario where all application files must be created from scratch.

**Files Currently Present:**
| Path | Type | Content |
|------|------|---------|
| `README.md` | Documentation | "# QA" and "Created by Blitzy" |
| `.git/` | Version Control | Git repository metadata |

**Files Required for Implementation:**

| Category | File Pattern | Purpose |
|----------|-------------|---------|
| **Source Code** | `src/**/*.js` | Application source files |
| **Configuration** | `*.config.js`, `.env*` | Runtime and build configuration |
| **Package Management** | `package.json`, `package-lock.json` | Dependency manifest and lockfile |
| **Documentation** | `README.md`, `docs/**/*.md` | Project documentation |
| **Process Management** | `ecosystem.config.js` | PM2 process configuration |
| **Environment** | `.env`, `.env.example` | Environment variables |
| **Git Configuration** | `.gitignore` | Version control exclusions |

**Directory Structure to Create:**
```
project-root/
├── src/
│   ├── app.js              # Express application setup
│   ├── server.js           # Server entry point
│   ├── config/
│   │   └── index.js        # Configuration module
│   ├── routes/
│   │   ├── index.js        # Route aggregator
│   │   └── health.routes.js # Health check routes
│   ├── middlewares/
│   │   ├── error.middleware.js   # Error handling
│   │   └── morgan.middleware.js  # Request logging
│   └── utils/
│       └── logger.js       # Winston logger setup
├── logs/                   # Log file directory
├── .env                    # Environment variables
├── .env.example            # Environment template
├── .gitignore              # Git exclusions
├── package.json            # Dependencies manifest
├── ecosystem.config.js     # PM2 configuration
└── README.md               # Project documentation
```

### 0.2.2 Web Search Research Conducted

Research was conducted to identify current best practices and optimal configurations:

| Topic | Key Findings |
|-------|-------------|
| **Express.js Production Best Practices** | Setting `NODE_ENV=production` improves performance up to 3x; use helmet for security headers; implement gzip compression; use proper error handling middleware |
| **PM2 Ecosystem Configuration** | Use `ecosystem.config.js` for configuration; cluster mode enables multi-core utilization; `max_memory_restart` prevents memory leaks; environment-specific configs via `env_*` |
| **Node.js Logging (Winston + Morgan)** | Winston supports multiple transports (console, file); Morgan handles HTTP request logging; pipe Morgan to Winston for unified logging; use JSON format for production |
| **Environment Configuration** | Use dotenv for `.env` file loading; never hardcode sensitive data; store separate configs per environment; validate environment variables at startup |

**Recommended Package Versions:**
| Package | Recommended Version | Purpose |
|---------|---------------------|---------|
| express | ^4.21.x | Web framework |
| helmet | ^8.x | Security headers |
| morgan | ^1.10.x | HTTP request logger |
| winston | ^3.x | Application logger |
| dotenv | ^16.x | Environment variable loader |
| compression | ^1.7.x | Response compression |
| pm2 | ^5.x | Process manager (global install) |

### 0.2.3 Existing Infrastructure Assessment

**Current Project Structure:**
- **Build Configuration**: None present - requires complete setup
- **Package Management**: None present - `package.json` must be created
- **Testing Infrastructure**: None present - can be added as enhancement
- **Documentation System**: Basic README only - requires expansion
- **Deployment Configuration**: None present - PM2 ecosystem to be created

**Patterns and Conventions (from Technical Specification):**
- JavaScript ES2020+ syntax (no TypeScript requirement)
- Standard Node.js HTTP module patterns (to be migrated to Express)
- JSON response format with UTF-8 encoding
- Port configuration via environment variable (default: 3000)

**Backprop Compatibility Requirements:**
The original specification includes Backprop tool integration (F-003) which requires:
- Clean, readable code structure
- Standard JavaScript patterns
- Well-documented endpoints
- Predictable behavior for AI analysis

These requirements are preserved and enhanced by the Express.js migration, as Express follows conventional patterns that are well-understood by code analysis tools.

## 0.3 File Transformation Mapping

### 0.3.1 File-by-File Execution Plan

Since the repository is a blank scaffold, all files will be newly created. The table below documents every file to be generated:

| Target File | Transformation | Source/Reference | Purpose/Changes |
|-------------|----------------|------------------|-----------------|
| `package.json` | CREATE | Express.js conventions | NPM package manifest with dependencies, scripts, and metadata |
| `src/server.js` | CREATE | Express.js patterns | Server entry point with graceful shutdown handling |
| `src/app.js` | CREATE | Express.js patterns | Express application setup with middleware configuration |
| `src/config/index.js` | CREATE | dotenv patterns | Centralized configuration module with environment validation |
| `src/routes/index.js` | CREATE | Express Router patterns | Route aggregator mounting all application routes |
| `src/routes/health.routes.js` | CREATE | Express Router patterns | Health check and Hello World endpoint routes |
| `src/middlewares/error.middleware.js` | CREATE | Express error handling | Centralized error handling middleware |
| `src/middlewares/morgan.middleware.js` | CREATE | Morgan + Winston integration | HTTP request logging middleware configuration |
| `src/utils/logger.js` | CREATE | Winston best practices | Application logger with multiple transports |
| `ecosystem.config.js` | CREATE | PM2 documentation | PM2 process manager configuration for production |
| `.env` | CREATE | Environment configuration | Development environment variables |
| `.env.example` | CREATE | Environment documentation | Template for environment variables (committed to git) |
| `.gitignore` | CREATE | Node.js conventions | Git exclusion rules for node_modules, logs, .env |
| `README.md` | UPDATE | Existing README.md | Comprehensive project documentation with setup instructions |
| `logs/.gitkeep` | CREATE | Git conventions | Placeholder to ensure logs directory exists in git |

### 0.3.2 New Files Detail

**`package.json`** - NPM Package Manifest
- Content type: Configuration/Manifest
- Key sections:
  - `name`, `version`, `description` for project identification
  - `main`: Points to `src/server.js`
  - `scripts`: `start`, `dev`, `pm2:start`, `pm2:stop`
  - `dependencies`: Express.js and production packages
  - `devDependencies`: Development tools (nodemon)

**`src/server.js`** - Server Entry Point
- Content type: Source code
- Key functions:
  - Import and configure app from `app.js`
  - Start HTTP server on configured port
  - Implement graceful shutdown handlers (`SIGTERM`, `SIGINT`)
  - Log server startup and shutdown events

**`src/app.js`** - Express Application
- Content type: Source code
- Key sections:
  - Express app instantiation
  - Middleware registration (helmet, morgan, express.json, etc.)
  - Route mounting from routes directory
  - Error handling middleware (must be last)

**`src/config/index.js`** - Configuration Module
- Content type: Source code
- Key exports:
  - `port`: Server port (default 3000)
  - `env`: Environment name (development/production)
  - `logLevel`: Logging verbosity
  - Validation logic for required variables

**`src/routes/health.routes.js`** - Health and Hello World Routes
- Content type: Source code
- Endpoints:
  - `GET /` - Hello World response `{ "message": "Hello World" }`
  - `GET /health` - Health check for load balancers

**`src/utils/logger.js`** - Winston Logger
- Content type: Source code
- Configuration:
  - Console transport with colorized output
  - File transport for error logs (`logs/error.log`)
  - File transport for combined logs (`logs/combined.log`)
  - JSON format for production, simple format for development

**`ecosystem.config.js`** - PM2 Configuration
- Content type: Configuration
- Key settings:
  - Application name and script entry point
  - Cluster mode with dynamic instance count
  - Environment-specific configurations
  - Log file paths and rotation settings
  - Restart policies and memory limits

### 0.3.3 Files to Modify Detail

**`README.md`** - Project Documentation Update
- Current content: "# QA" and "Created by Blitzy"
- Sections to add:
  - Project description and features
  - Prerequisites and system requirements
  - Installation instructions
  - Environment configuration guide
  - Running in development mode
  - Production deployment with PM2
  - API endpoint documentation
  - Project structure overview

### 0.3.4 Configuration and Documentation Updates

**Configuration Changes:**

| Config File | Settings to Configure | Impact |
|------------|----------------------|--------|
| `.env` | `NODE_ENV`, `PORT`, `LOG_LEVEL` | Runtime behavior configuration |
| `ecosystem.config.js` | `instances`, `exec_mode`, `env_*` | Production process management |
| `package.json` | `scripts`, `engines` | Build and run commands |

**Documentation Updates:**

| Doc File | Sections to Add/Update |
|----------|----------------------|
| `README.md` | Complete rewrite with installation, usage, and deployment guides |
| `.env.example` | Commented example of all environment variables |

### 0.3.5 Cross-File Dependencies

The following import/export relationships will be established:

```mermaid
graph TD
    A[server.js] --> B[app.js]
    A --> C[config/index.js]
    A --> D[utils/logger.js]
    B --> C
    B --> D
    B --> E[routes/index.js]
    B --> F[middlewares/error.middleware.js]
    B --> G[middlewares/morgan.middleware.js]
    E --> H[routes/health.routes.js]
    G --> D
    F --> D
```

**Dependency Chain:**
- `server.js` → `app.js`, `config`, `logger`
- `app.js` → `config`, `logger`, `routes/*`, `middlewares/*`
- `routes/index.js` → `routes/health.routes.js`
- `middlewares/morgan.middleware.js` → `utils/logger.js`
- `middlewares/error.middleware.js` → `utils/logger.js`

**Configuration Sync Requirements:**
- `ecosystem.config.js` environment variables must match `.env.example` documentation
- `package.json` scripts must reference correct entry point (`src/server.js`)
- Logger file paths in `utils/logger.js` must match `logs/` directory structure

## 0.4 Dependency Inventory

### 0.4.1 Key Private and Public Packages

**Production Dependencies:**

| Registry | Package Name | Version | Purpose |
|----------|--------------|---------|---------|
| npm | express | ^4.21.2 | Web application framework for routing and middleware |
| npm | helmet | ^8.0.0 | Security middleware for HTTP headers protection |
| npm | morgan | ^1.10.0 | HTTP request logging middleware |
| npm | winston | ^3.17.0 | Versatile logging library with multiple transports |
| npm | dotenv | ^16.4.7 | Environment variable loader from `.env` files |
| npm | compression | ^1.7.5 | Response compression middleware (gzip) |

**Development Dependencies:**

| Registry | Package Name | Version | Purpose |
|----------|--------------|---------|---------|
| npm | nodemon | ^3.1.9 | Development server with auto-restart on file changes |

**Global Dependencies (System-Level):**

| Registry | Package Name | Version | Purpose |
|----------|--------------|---------|---------|
| npm | pm2 | ^5.4.3 | Production process manager with clustering support |

**Version Selection Rationale:**
- All versions selected are the latest stable releases as of implementation
- Express 4.x chosen for stability (Express 5.x is still in beta)
- Helmet 8.x includes latest security header defaults
- Winston 3.x is the current major version with active maintenance
- Dotenv 16.x includes performance improvements and ES module support

### 0.4.2 Dependency Updates

**New Dependencies to Add:**

| Package Name | Version | Reason for Addition |
|--------------|---------|---------------------|
| express | ^4.21.2 | Core framework replacing native HTTP module |
| helmet | ^8.0.0 | Security best practice - adds protective HTTP headers |
| morgan | ^1.10.0 | HTTP request logging for monitoring and debugging |
| winston | ^3.17.0 | Structured application logging with file persistence |
| dotenv | ^16.4.7 | Environment configuration management |
| compression | ^1.7.5 | Response compression for performance optimization |
| nodemon | ^3.1.9 (dev) | Development workflow improvement |

**Dependencies to Update:**
- N/A - Greenfield project with no existing dependencies

**Dependencies to Remove:**
- N/A - No existing dependencies to remove

**Import/Reference Updates:**

Since this is a new project, import statements will be established as follows:

**src/server.js:**
```javascript
const app = require('./app');
const config = require('./config');
const logger = require('./utils/logger');
```

**src/app.js:**
```javascript
const express = require('express');
const helmet = require('helmet');
const compression = require('compression');
const morganMiddleware = require('./middlewares/morgan.middleware');
const errorMiddleware = require('./middlewares/error.middleware');
const routes = require('./routes');
```

**src/config/index.js:**
```javascript
require('dotenv').config();
```

**src/middlewares/morgan.middleware.js:**
```javascript
const morgan = require('morgan');
const logger = require('../utils/logger');
```

**src/utils/logger.js:**
```javascript
const winston = require('winston');
```

**Package.json Scripts Configuration:**

```json
{
  "scripts": {
    "start": "node src/server.js",
    "dev": "nodemon src/server.js",
    "pm2:start": "pm2 start ecosystem.config.js",
    "pm2:stop": "pm2 stop ecosystem.config.js",
    "pm2:restart": "pm2 restart ecosystem.config.js",
    "pm2:logs": "pm2 logs"
  }
}
```

**Engine Requirements:**

```json
{
  "engines": {
    "node": ">=18.0.0"
  }
}
```

## 0.5 Implementation Design

### 0.5.1 Technical Approach

**Primary Objectives with Implementation Approach:**

| Objective | Implementation Strategy |
|-----------|------------------------|
| Express.js Framework | Create `src/app.js` with Express application factory pattern; configure middleware pipeline in order of execution |
| Routing System | Implement Express Router in `src/routes/` with modular route files aggregated by `index.js` |
| Middleware Pipeline | Stack middlewares in order: helmet → compression → express.json → morgan → routes → error handler |
| Environment Config | Create `src/config/index.js` loading dotenv and exporting validated configuration object |
| Logging Infrastructure | Implement Winston in `src/utils/logger.js` with console + file transports; Morgan middleware pipes to Winston |
| PM2 Deployment | Create `ecosystem.config.js` at project root with cluster mode and environment-specific settings |

**Logical Implementation Flow:**

1. **Establish Foundation** by creating `package.json` and installing all dependencies to enable the development environment

2. **Build Configuration Layer** by implementing `src/config/index.js` and `.env` files to centralize all runtime configuration

3. **Create Logging Infrastructure** by implementing `src/utils/logger.js` with Winston to enable logging throughout the application

4. **Implement Express Application** by creating `src/app.js` with the complete middleware pipeline and route mounting

5. **Define Routes** by creating `src/routes/health.routes.js` with Hello World and health check endpoints

6. **Add Error Handling** by implementing `src/middlewares/error.middleware.js` for consistent error responses

7. **Configure Server Entry** by creating `src/server.js` with graceful shutdown handling

8. **Enable Production Deployment** by configuring `ecosystem.config.js` for PM2 process management

9. **Document Everything** by updating `README.md` with complete setup and deployment instructions

### 0.5.2 Component Impact Analysis

**Direct Modifications Required:**

| Component | Modification | Purpose |
|-----------|-------------|---------|
| Express Application (`app.js`) | Create with middleware stack | Central application configuration |
| Server Entry (`server.js`) | Create with shutdown handling | Process lifecycle management |
| Configuration (`config/index.js`) | Create with validation | Environment abstraction |
| Routes (`routes/*.js`) | Create modular route files | API endpoint definitions |
| Logger (`utils/logger.js`) | Create with transports | Unified logging interface |
| Middlewares (`middlewares/*.js`) | Create error and logging | Request processing |
| PM2 Config (`ecosystem.config.js`) | Create for production | Process management |

**Indirect Impacts and Dependencies:**

| Impact Area | Required Change | Reason |
|-------------|-----------------|--------|
| File System | Create `logs/` directory | Winston file transport destination |
| Git Configuration | Create `.gitignore` | Exclude node_modules, logs, .env |
| Documentation | Update `README.md` | Reflect new architecture and setup |
| Environment | Create `.env.example` | Document required environment variables |

**New Components Introduction:**

| Component | Type | Responsibility |
|-----------|------|----------------|
| `src/app.js` | Express Application | Middleware configuration and route mounting |
| `src/server.js` | Entry Point | HTTP server lifecycle management |
| `src/config/index.js` | Configuration Module | Environment variable parsing and validation |
| `src/routes/index.js` | Router Aggregator | Mount all application route modules |
| `src/routes/health.routes.js` | Route Module | Health and Hello World endpoints |
| `src/middlewares/error.middleware.js` | Error Handler | Centralized error formatting |
| `src/middlewares/morgan.middleware.js` | Request Logger | HTTP request logging via Morgan |
| `src/utils/logger.js` | Logger Utility | Winston logger configuration |
| `ecosystem.config.js` | PM2 Config | Production process management |

### 0.5.3 User-Provided Examples Integration

The user's request mentioned "Hello World" which maps to the existing specification's F-002 feature. The implementation will preserve this endpoint:

**Original Specification Response Format:**
```json
{ "message": "Hello World" }
```

**Express.js Implementation in `health.routes.js`:**
```javascript
router.get('/', (req, res) => {
  res.json({ message: 'Hello World' });
});
```

The user's mention of "production deployment with PM2" will be implemented using the ecosystem.config.js pattern with cluster mode for optimal resource utilization.

### 0.5.4 Critical Implementation Details

**Middleware Order (Critical for Correct Behavior):**
```
1. helmet()        - Security headers (must be first)
2. compression()   - Response compression
3. express.json()  - JSON body parsing
4. express.urlencoded() - Form data parsing
5. morganMiddleware - Request logging
6. routes          - Application routes
7. errorMiddleware - Error handling (must be last)
```

**Graceful Shutdown Pattern:**
```javascript
process.on('SIGTERM', () => {
  server.close(() => {
    logger.info('Server closed');
    process.exit(0);
  });
});
```

**Winston Logger Configuration:**
- Log Levels: error, warn, info, http, debug
- Development: Console with colorized simple format
- Production: Console + File with JSON format
- Log Rotation: Handled by PM2 in production

**PM2 Cluster Mode Configuration:**
- `exec_mode: 'cluster'` - Enable clustering
- `instances: 'max'` - Use all available CPU cores
- `max_memory_restart: '500M'` - Prevent memory leaks
- `autorestart: true` - Automatic recovery from crashes

**Error Handling Strategy:**
- All errors caught by error middleware
- Structured error response format
- Stack traces only in development
- Error logging with Winston

**Environment Variables:**
| Variable | Default | Description |
|----------|---------|-------------|
| `NODE_ENV` | development | Runtime environment |
| `PORT` | 3000 | Server listening port |
| `LOG_LEVEL` | info | Minimum log level to output |

**Response Headers (via Helmet):**
- Content-Security-Policy
- X-Content-Type-Options: nosniff
- X-Frame-Options: DENY
- X-XSS-Protection
- Strict-Transport-Security (in production)

## 0.6 Scope Boundaries

### 0.6.1 Exhaustively In Scope

**Source Code Files:**
- `src/server.js` - Server entry point with HTTP server management
- `src/app.js` - Express application configuration
- `src/config/index.js` - Configuration module
- `src/routes/index.js` - Route aggregator
- `src/routes/health.routes.js` - Health and Hello World endpoints
- `src/middlewares/error.middleware.js` - Error handling middleware
- `src/middlewares/morgan.middleware.js` - Request logging middleware
- `src/utils/logger.js` - Winston logger utility

**Configuration Files:**
- `package.json` - NPM package manifest with dependencies and scripts
- `ecosystem.config.js` - PM2 process manager configuration
- `.env` - Environment variables for development
- `.env.example` - Environment variable template
- `.gitignore` - Git exclusion patterns

**Documentation Files:**
- `README.md` - Complete project documentation update

**Directory Structure:**
- `src/` - Application source code
- `src/config/` - Configuration modules
- `src/routes/` - Express route definitions
- `src/middlewares/` - Custom middleware functions
- `src/utils/` - Utility modules and helpers
- `logs/` - Log file output directory

**Dependencies (Installation Required):**
- express@^4.21.2
- helmet@^8.0.0
- morgan@^1.10.0
- winston@^3.17.0
- dotenv@^16.4.7
- compression@^1.7.5
- nodemon@^3.1.9 (devDependency)
- pm2@^5.4.3 (global installation)

**API Endpoints:**
- `GET /` - Hello World response
- `GET /health` - Health check endpoint

**Middleware Stack:**
- Helmet security headers
- Compression (gzip)
- JSON body parser
- URL-encoded body parser
- Morgan HTTP logger
- Custom error handler

**Environment Configurations:**
- Development environment setup
- Production environment setup (via PM2)
- Environment variable validation

### 0.6.2 Explicitly Out of Scope

**Features Not Included:**
- Authentication/Authorization middleware
- Database integration (MongoDB, PostgreSQL, etc.)
- Session management
- CORS configuration (can be added separately if needed)
- Rate limiting
- API documentation (Swagger/OpenAPI)
- Unit testing infrastructure (Jest, Mocha)
- Integration testing
- E2E testing
- TypeScript migration
- GraphQL implementation

**Deployment Infrastructure Not Included:**
- Docker containerization
- Kubernetes orchestration
- CI/CD pipeline configuration
- Cloud-specific deployment (AWS, GCP, Azure)
- Nginx reverse proxy configuration
- SSL/TLS certificate management
- Load balancer configuration
- Infrastructure as Code (Terraform, CloudFormation)

**Monitoring Not Included:**
- APM integration (New Relic, Datadog)
- Metrics collection (Prometheus)
- Distributed tracing
- Health check dashboards
- Alerting configuration

**Development Tooling Not Included:**
- ESLint configuration
- Prettier configuration
- Husky git hooks
- Commit linting
- Code coverage reporting

**Original Spec Constraints Now Superseded:**
- ~~Native HTTP module only~~ → Replaced with Express.js
- ~~Zero external dependencies~~ → Multiple dependencies added
- ~~Manual execution only~~ → PM2 process management added
- ~~No middleware~~ → Full middleware stack implemented
- ~~No logging infrastructure~~ → Winston + Morgan implemented

**Backward Compatibility Preserved:**
- Hello World endpoint response format unchanged
- Default port 3000 maintained
- Node.js v18+ compatibility maintained
- JSON response content-type preserved

## 0.7 Execution Parameters

### 0.7.1 Special Execution Instructions

**Development Environment Setup:**
```bash
# Install dependencies

npm install

#### Create environment file

cp .env.example .env

#### Start development server with auto-reload

npm run dev
```

**Production Deployment with PM2:**
```bash
# Install PM2 globally (if not already installed)

npm install -g pm2

#### Start application in production mode

npm run pm2:start

#### View logs

npm run pm2:logs

#### Stop application

npm run pm2:stop
```

**PM2 Process Management Commands:**
| Command | Purpose |
|---------|---------|
| `pm2 start ecosystem.config.js` | Start application with config |
| `pm2 restart ecosystem.config.js` | Restart all instances |
| `pm2 reload ecosystem.config.js` | Zero-downtime reload |
| `pm2 stop ecosystem.config.js` | Stop all instances |
| `pm2 delete ecosystem.config.js` | Remove from PM2 process list |
| `pm2 logs` | View real-time logs |
| `pm2 monit` | Real-time monitoring dashboard |
| `pm2 status` | View process status |

**Environment Modes:**
| Mode | Command | NODE_ENV | Features |
|------|---------|----------|----------|
| Development | `npm run dev` | development | Nodemon auto-reload, verbose logging, stack traces |
| Production | `pm2 start ecosystem.config.js --env production` | production | Cluster mode, file logging, minimal output |

**Log File Locations:**
| Log Type | Path | Description |
|----------|------|-------------|
| Combined | `logs/combined.log` | All log levels |
| Errors | `logs/error.log` | Error level only |
| PM2 Out | `~/.pm2/logs/<app>-out.log` | PM2 stdout logs |
| PM2 Error | `~/.pm2/logs/<app>-error.log` | PM2 stderr logs |

### 0.7.2 Constraints and Boundaries

**Technical Constraints:**
| Constraint | Value | Rationale |
|------------|-------|-----------|
| Node.js Version | ≥18.0.0 | LTS support and modern features |
| Package Manager | npm | Standard Node.js package manager |
| Module System | CommonJS | `require()` syntax for simplicity |
| Port Range | 1024-65535 | Non-privileged ports for security |

**Process Constraints:**
- All source files must reside in `src/` directory
- Configuration must use environment variables (no hardcoded secrets)
- Logging must use the Winston logger (no `console.log` in production code)
- Error responses must go through the error middleware
- Routes must be registered through the routes index

**Output Constraints:**
- All API responses must be JSON format
- Error responses must follow consistent structure
- Health check must return 200 OK with JSON body
- Logs must be structured JSON in production

**Compatibility Requirements:**
| Requirement | Specification |
|-------------|--------------|
| Response Format | `{ "message": "Hello World" }` for root endpoint |
| Response Time | < 100ms for Hello World endpoint |
| Encoding | UTF-8 for all responses |
| Content-Type | application/json |

**PM2 Configuration Boundaries:**
| Setting | Development | Production |
|---------|-------------|------------|
| `exec_mode` | fork | cluster |
| `instances` | 1 | max (all CPUs) |
| `watch` | true | false |
| `autorestart` | true | true |
| `max_memory_restart` | - | 500M |

**Security Boundaries:**
- Helmet middleware must be first in the stack
- Environment file (`.env`) must not be committed to git
- Sensitive data must only be in environment variables
- Stack traces must not be exposed in production errors

## 0.8 Special Instructions

### 0.8.1 Task-Specific Requirements

**Architecture Evolution Acknowledgment:**
This implementation represents a deliberate evolution from the original "Minimalist Single-Service Architecture" specification. The following original constraints are intentionally superseded by this enhancement request:

| Original Constraint | New Approach |
|--------------------|--------------|
| Native HTTP module only | Express.js framework |
| Zero external dependencies | Curated production dependencies |
| No middleware | Full middleware pipeline |
| Manual execution only | PM2 process management |
| No logging infrastructure | Winston + Morgan logging |

**Backward Compatibility Requirements:**
- The Hello World endpoint (`GET /`) MUST return exactly `{ "message": "Hello World" }` to maintain API compatibility
- The default port MUST remain 3000 unless overridden by `PORT` environment variable
- Response time MUST remain under 100ms for the Hello World endpoint

**Code Style and Patterns:**
- Follow existing JavaScript ES2020+ conventions
- Use CommonJS module syntax (`require`/`module.exports`)
- Implement consistent error handling patterns
- Use async/await for asynchronous operations where applicable
- Maintain clean, readable code suitable for Backprop AI analysis (F-003 compatibility)

**Express.js Best Practices to Follow:**
- Separate Express app configuration from server startup
- Use Express Router for route modularity
- Implement centralized error handling middleware
- Configure middleware in the correct order (security first, error handler last)
- Use `express.json()` and `express.urlencoded()` for body parsing

**Logging Standards:**
- Use Winston logger for all application logging (no `console.log`)
- Pipe Morgan HTTP logs through Winston for unified logging
- Include timestamps in all log entries
- Use appropriate log levels (error, warn, info, http, debug)
- Configure file transports for production log persistence

**PM2 Configuration Standards:**
- Use `ecosystem.config.js` for configuration (not command-line flags)
- Enable cluster mode for production
- Configure environment-specific settings using `env_*` sections
- Set appropriate memory limits to prevent memory leaks
- Enable automatic restart on crash

### 0.8.2 Quality Assurance Checklist

Before considering implementation complete, verify:

- [ ] `npm install` completes without errors
- [ ] `npm run dev` starts the development server
- [ ] `GET /` returns `{ "message": "Hello World" }` with 200 status
- [ ] `GET /health` returns health check response with 200 status
- [ ] Logs appear in console in development mode
- [ ] Logs are written to `logs/` directory
- [ ] `pm2 start ecosystem.config.js` launches the application
- [ ] `pm2 status` shows running instances
- [ ] Application restarts automatically after simulated crash
- [ ] Environment variables are correctly loaded from `.env`
- [ ] Invalid routes return proper 404 response
- [ ] Error middleware catches and formats errors correctly
- [ ] README.md contains complete setup and usage instructions

### 0.8.3 File Creation Order

For dependency resolution, files should be created in this order:

1. `package.json` - Required for dependency installation
2. `.gitignore` - Prevent unwanted files from being committed
3. `.env` and `.env.example` - Configuration prerequisites
4. `src/config/index.js` - Configuration module (no dependencies on other src files)
5. `src/utils/logger.js` - Logger utility (depends only on config)
6. `src/middlewares/morgan.middleware.js` - Request logger (depends on logger)
7. `src/middlewares/error.middleware.js` - Error handler (depends on logger)
8. `src/routes/health.routes.js` - Route definitions (no internal dependencies)
9. `src/routes/index.js` - Route aggregator (depends on health.routes)
10. `src/app.js` - Express app (depends on config, routes, middlewares)
11. `src/server.js` - Entry point (depends on app, config, logger)
12. `ecosystem.config.js` - PM2 configuration (standalone)
13. `logs/.gitkeep` - Ensure logs directory exists
14. `README.md` - Update documentation (after all code is complete)

