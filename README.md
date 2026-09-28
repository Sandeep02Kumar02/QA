# Secure Express.js API

A production-ready Node.js/Express.js API with comprehensive security middleware implementation. This project demonstrates enterprise-grade security practices including HTTP security headers, CORS configuration, rate limiting, input validation, and HTTPS/TLS support.

Created by Blitzy

## Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Running the Application](#running-the-application)
- [API Reference](#api-reference)
- [Code Walkthrough](#code-walkthrough)
- [Security Features](#security-features)
- [Security Testing](#security-testing)
- [Security Headers](#security-headers)
- [TLS/SSL Certificate Setup](#tlsssl-certificate-setup)
- [Environment-Specific Configuration](#environment-specific-configuration)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)
- [License](#license)

## Overview

`secure-express-api` is a production-ready Node.js/Express.js API (v1.0.0, MIT-licensed) that demonstrates enterprise-grade security middleware composition. The project is organized as a single-process Node application whose security stack is layered in a deliberate order — IP-based rate limiting, CORS origin allowlisting, Helmet security headers, body parsing limits, route handlers, a 404 handler, and a centralized error handler — so each request passes through nine ordered middleware steps before it reaches a route handler (Source: `src/index.js:106–210`, `package.json:3`, `package.json:31`).

Under the hood the application binds two Node listeners — an `http.Server` on `PORT` and, when SSL credentials are present, an `https.Server` on `HTTPS_PORT` — and registers signal handlers (`SIGTERM`, `SIGINT`, `uncaughtException`, `unhandledRejection`) for graceful shutdown (Source: `src/index.js:264–512`). The security toolkit is composed from the following well-known libraries: [`helmet`](https://helmetjs.github.io/) for HTTP security headers, [`cors`](https://www.npmjs.com/package/cors) for cross-origin policy, [`express-rate-limit`](https://www.npmjs.com/package/express-rate-limit) for IP-based throttling, [`express-validator`](https://express-validator.github.io/docs/) for input validation, and Node's native `https` module for TLS 1.2+ encryption (Source: `package.json:32–38`, `src/index.js:31`, `src/config/ssl.config.js:101`).

This README is the single authoritative reference for the project. It consolidates setup instructions, the full API surface, a deployment runbook, and an inline code walkthrough into one document so developers and operators can onboard, integrate, and operate the service without external context. The repository ships with a 140-test Jest + Supertest security regression suite under `tests/security/` that should be run after any change to confirm the security posture is preserved.

## Architecture

The application is structured as four cooperating layers: a bootstrap (`src/index.js`) that wires everything together, a set of pure-data **configuration modules** under `src/config/` that own all environment-driven defaults, **middleware modules** under `src/middleware/` that implement security-conscious request handling, and **routers** under `src/routes/` that expose the public HTTP surface. A request flows top-down through this stack: the client hits the listener, the request is throttled, validated against the CORS policy, decorated with security headers, parsed, dispatched to the matching router, and either returned to the client as a success response or forwarded to the centralized error handler if any middleware throws. When SSL credentials are present the application emits both an HTTP and an HTTPS listener; otherwise it falls back to HTTP-only mode for development convenience (Source: `src/index.js:409–415`).

```mermaid
graph TB
    Client[HTTP/HTTPS Client] --> Bootstrap[src/index.js<br/>Express App]
    Bootstrap --> RL[generalLimiter<br/>src/middleware/rateLimiter.js]
    RL --> CORS[cors corsOptions<br/>src/config/cors.config.js]
    CORS --> Helmet[helmet helmetConfig<br/>src/config/helmet.config.js]
    Helmet --> Body[express.json + urlencoded]
    Body --> Routes[/api router<br/>src/routes/index.js/]
    Routes --> Health[/api/health router<br/>src/routes/health.routes.js/]
    Routes --> NotFound[notFoundHandler]
    NotFound --> ErrHandler[errorHandler<br/>src/middleware/errorHandler.js]
```

## Project Structure

```text
secure-express-api/
├── .env.example                  # Environment variable template
├── README.md                     # This file
├── jest.config.js                # Jest test runner configuration
├── package.json                  # npm manifest (dependencies, scripts, engines)
├── package-lock.json             # Pinned dependency lockfile
├── src/
│   ├── index.js                  # Application entry point (HTTP/HTTPS bootstrap)
│   ├── config/
│   │   ├── cors.config.js        # CORS origin allowlist & options
│   │   ├── helmet.config.js      # Helmet security header policy
│   │   ├── rateLimit.config.js   # Rate-limit window/limit defaults
│   │   └── ssl.config.js         # TLS/HTTPS options & certificate loading
│   ├── middleware/
│   │   ├── errorHandler.js       # Centralized error responses
│   │   ├── rateLimiter.js        # Rate limiter middleware factory
│   │   └── validator.js          # express-validator wrappers
│   └── routes/
│       ├── index.js              # /api router (root + mounts /health)
│       └── health.routes.js      # /health, /ready, /live, /info probes
└── tests/
    └── security/                 # Jest + Supertest security regression suite
```

### Module Responsibilities

| Module | Responsibility |
|---|---|
| `src/index.js` | Bootstraps Express, wires the security middleware pipeline (9 steps), starts HTTP/HTTPS listeners, registers signal handlers for graceful shutdown |
| `src/config/cors.config.js` | Defines `corsOptions` and the dynamic origin validator |
| `src/config/helmet.config.js` | Defines `helmetConfig` (CSP, HSTS, X-Frame-Options, etc.) |
| `src/config/rateLimit.config.js` | Defines window/limit defaults and three rate-limit profiles |
| `src/config/ssl.config.js` | Loads/validates TLS key+cert, returns `getHTTPSOptions()` |
| `src/middleware/errorHandler.js` | Default `errorHandler` and `notFoundHandler`; standardizes error envelope |
| `src/middleware/rateLimiter.js` | Exports `generalLimiter`, `authLimiter`, `publicLimiter`, `createCustomLimiter` |
| `src/middleware/validator.js` | Exports `validateRequest` and validation/sanitization helpers |
| `src/routes/index.js` | `/api` aggregator, exposes `GET /api`, mounts `/health` |
| `src/routes/health.routes.js` | Liveness/readiness/info probes under `/api/health` |

> **Note on filenames:** The application's main entry point is **`src/index.js`**, declared via `"main": "src/index.js"` in `package.json` and run by the `start` and `dev` scripts (Source: `package.json:6`, `package.json:11–12`). There is no file named `server.js` in this repository — references to "server.js" elsewhere should be read as `src/index.js`.

## Prerequisites

Before running this application, ensure you have the following installed:

| Requirement | Version | Purpose |
|-------------|---------|---------|
| Node.js | 20.x LTS or higher | JavaScript runtime environment (matches `package.json` `engines.node` `>=20.0.0`) |
| npm | 10.x or higher | Package manager (comes with Node.js) |
| TLS Certificates | - | Required for HTTPS support (see [TLS/SSL Certificate Setup](#tlsssl-certificate-setup)) |
| OpenSSL | Latest stable | Optional — generates self-signed development TLS certificates |

### Verify Installation

```bash
# Check Node.js version
node --version
# Expected output: v20.x.x or higher

# Check npm version
npm --version
# Expected output: 10.x.x or higher
```

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd secure-express-api
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Copy environment configuration**
   ```bash
   cp .env.example .env
   ```

   The application does not read `.env` itself, so load it into the process environment before starting the server (see [Configuration](#configuration)) (Source: `src/index.js:78–116`, `package.json:11–12`, `package.json:32–43`).

4. **Configure environment variables** (see [Configuration](#configuration))

5. **Set up TLS certificates** (see [TLS/SSL Certificate Setup](#tlsssl-certificate-setup))

6. **Verify installation**
   ```bash
   npm test -- --listTests | head
   curl http://localhost:3000/api/health
   ```

### Installing Dependencies Manually

If you need to install dependencies individually:

```bash
# Production dependencies
npm install express@^4.21.0 helmet@^8.1.0 cors@^2.8.5 \
  express-rate-limit@^8.2.1 express-validator@^7.3.1

# Development dependencies
npm install --save-dev jest@^29.7.0 supertest@^7.0.0 nodemon@^3.1.0
```

## Configuration

The application reads its settings directly from `process.env` and does not load a `.env` file: it has no dotenv dependency, and neither the `start` nor the `dev` script passes `--env-file` (Source: `src/index.js:78–116`, `package.json:11–12`, `package.json:32–43`). The canonical template is [`.env.example`](./.env.example). Copy it to `.env`, then load that file into the process environment through your shell or supervisor (for example `set -a; . ./.env; set +a` before `npm start`, or systemd's `EnvironmentFile=`), or, on Node.js 20.6 or later, start the server with `node --env-file=.env src/index.js`. Each variable below is listed with the module that reads it.

### Configuration Reference

| Variable | Default | Description | Read in |
|---|---|---|---|
| `NODE_ENV` | `development` | Application environment (`development`, `production`, `test`). Production enables strict CORS, full HSTS, and minimal error verbosity. | `src/index.js` (`isProduction` constant) |
| `PORT` | `3000` | HTTP server port | `src/index.js` (`PORT` constant) |
| `HTTPS_PORT` | `443` | HTTPS server port | `src/index.js` (`HTTPS_PORT` constant) |
| `SSL_KEY_PATH` | env-dependent (`./certificates/dev-key.pem` in dev / `/etc/ssl/private/server.key` in prod) | Path to TLS private key file (PEM). Must have `chmod 600` permissions. | `src/config/ssl.config.js` |
| `SSL_CERT_PATH` | env-dependent (`./certificates/dev-cert.pem` in dev / `/etc/ssl/certs/server.crt` in prod) | Path to TLS certificate file (PEM) | `src/config/ssl.config.js` |
| `CORS_ALLOWED_ORIGINS` | empty (production) / development defaults | Comma-separated list of allowed cross-origin URLs. In dev, common localhost ports are also allowed. | `src/config/cors.config.js` (`parseAllowedOrigins`, line ~71) |
| `RATE_LIMIT_WINDOW_MS` | `60000` (dev) / `900000` (prod) | Rate-limit window in milliseconds | `src/config/rateLimit.config.js` (`readPositiveIntEnv`, line ~168) |
| `RATE_LIMIT_MAX` | `1000` (dev) / `100` (prod) | Maximum requests per window per IP | `src/config/rateLimit.config.js` (`readPositiveIntEnv`, line ~169) |
| `TRUST_PROXY` | `false` | When `true` (or in production), Express trusts `X-Forwarded-*` headers for client IP. **Only enable when behind a trusted reverse proxy** to prevent IP spoofing. | `src/index.js` (~line 116) |
| `START_SERVER` | unset | Set to `'true'` to force the server to auto-start when imported (overrides the `process.argv[1]` heuristic). | `src/index.js` (`isMainModule`, ~line 538–540) |
| `NO_AUTO_START` | unset | Set to `'true'` to suppress auto-start (used by tests and embedders that import `app`). | `src/index.js` (`shouldStart`, ~line 562–563) |
| `APP_VERSION` | unset | Fallback application version reported by `GET /api` and `GET /api/health/info` when `npm_package_version` is not injected. | `src/routes/index.js` (line 77), `src/routes/health.routes.js` (line 63) |
| `RATE_LIMIT_WHITELIST` | unset | Comma-separated client IPs exempted, in every environment, from `generalLimiter` and from `createCustomLimiter` limiters that keep the default skip helper; `authLimiter` and `publicLimiter` still apply. Entries are trimmed and must equal `req.ip` exactly: hostnames never match, and on a dual-stack host a directly connected IPv4 client appears in IPv4-mapped form (for example `::ffff:127.0.0.1`). Whitelisted clients bypass DoS throttling, and with trust proxy enabled (`TRUST_PROXY=true` or production) `req.ip` is taken from `X-Forwarded-For`, so list only trusted sources. | `src/config/rateLimit.config.js` (`skip` helper, line ~134) |

### Example .env File

```bash
# Application Environment
NODE_ENV=development
PORT=3000
HTTPS_PORT=3443

# SSL/TLS Configuration
SSL_KEY_PATH=./certificates/key.pem
SSL_CERT_PATH=./certificates/cert.pem

# CORS Configuration
CORS_ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=100

# Proxy Configuration
TRUST_PROXY=false
```

For environment-specific guidance see the [Environment-Specific Configuration](#environment-specific-configuration) section.

## Running the Application

### Development Mode

Start the application with auto-reload on file changes; the `dev` script runs `nodemon src/index.js` (Source: `package.json:12`). It does not set `NODE_ENV`. With `NODE_ENV` unset the application runs in development mode (Source: `src/index.js:78`, `src/config/cors.config.js:26`, `src/config/helmet.config.js:30`, `src/config/ssl.config.js:81`, `src/middleware/errorHandler.js:43`), except that the rate limiter keeps its production limits: it applies its development limits only when `NODE_ENV=development` (Source: `src/config/rateLimit.config.js:28`).

```bash
npm run dev
```

### Production Mode

Start the application for production; the `start` script runs `node src/index.js` without file watching (Source: `package.json:11`). It does not set `NODE_ENV`, so export `NODE_ENV=production` for production behavior (Source: `src/index.js:78`).

```bash
npm start
```

### Available npm Scripts

The scripts are defined in `package.json` (Source: `package.json:10–15`):

| Script | Command | Description |
|--------|---------|-------------|
| `start` | `node src/index.js` | Start production server |
| `dev` | `nodemon src/index.js` | Start development server with hot reload |
| `test` | `NODE_OPTIONS='--experimental-vm-modules' jest` | Run all tests |
| `test:security` | `NODE_OPTIONS='--experimental-vm-modules' jest tests/security` | Run security tests only |

### Verifying the Server is Running

After starting the application, verify it's running:

```bash
# Health check endpoint (HTTP)
curl http://localhost:3000/api/health

# Health check endpoint (HTTPS)
curl -k https://localhost:3443/api/health
```

Expected response (Source: `src/routes/health.routes.js:80–85`):
```json
{
  "status": "healthy",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

For the full API surface see the [API Reference](#api-reference) section. For production deployment workflows see [Deployment](#deployment).

## API Reference

### Conventions

- All endpoints are mounted under `/api` because `src/index.js` mounts the router with `app.use('/api', routes)` (Source: `src/index.js:190`).
- Response bodies are JSON with a leading `success` boolean (`GET /api` and the error, validation, and 429 envelopes) or a leading `status` string (health probes) (Source: `src/routes/index.js:74–80`, `src/middleware/errorHandler.js:116–122`, `src/middleware/validator.js:36–45`, `src/middleware/rateLimiter.js:72–84`, `src/routes/health.routes.js:80–177`). The exception is a CORS preflight (`OPTIONS`) request from an allowed origin, which the cors middleware answers itself with an empty 200 body (Source: `src/index.js:146`, `src/config/cors.config.js:186–193`).
- All timestamps are ISO 8601 strings from `toISOString()`: every `timestamp` field is `new Date().toISOString()`, and the 429 envelope's `resetTime` is `new Date(info.resetTime).toISOString()` (Source: `src/routes/index.js:78`, `src/routes/health.routes.js:83`, `src/routes/health.routes.js:118`, `src/routes/health.routes.js:143`, `src/routes/health.routes.js:171`, `src/middleware/errorHandler.js:119`, `src/middleware/rateLimiter.js:83`).
- Rate limits stack rather than substitute: `generalLimiter` applies app-wide, before routing, and `/api/health/*` routes additionally apply `publicLimiter`, so each health probe counts against both (Source: `src/index.js:132`, `src/routes/health.routes.js:52`).
- Errors passed to `next(err)`, including CORS rejections and the 404 from `notFoundHandler`, get the centralized envelope that `errorHandler` builds with `formatErrorResponse` (Source: `src/middleware/errorHandler.js:115–184`, `src/middleware/errorHandler.js:285–296`). Two envelopes are sent directly by their middleware instead and carry no `timestamp`, `path`, or `method`: the limiters' 429 envelope and the 400 envelope from `validateRequest` (Source: `src/middleware/rateLimiter.js:72–84`, `src/middleware/validator.js:35–45`). An error whose status coerces to `NaN` is passed through by `resolveStatusCode` and answered by Express's default HTML 500 page instead (Source: `src/middleware/errorHandler.js:247–252`).

### Endpoints

#### `GET /api`

- **Description:** Returns API root information and endpoint discovery metadata
- **Rate limit:** `generalLimiter` (100 req / 15 min in production)
- **Source:** `src/routes/index.js` (line 73)
- **Request:**

```bash
curl http://localhost:3000/api
```

- **Response (200 OK):**

```json
{
  "success": true,
  "message": "Secure Express API",
  "version": "1.0.0",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "endpoints": {
    "health": "/api/health",
    "healthReady": "/api/health/ready",
    "healthLive": "/api/health/live",
    "healthInfo": "/api/health/info"
  }
}
```

#### `GET /api/health`

- **Description:** Basic health check ("is the application running?")
- **Rate limit:** `publicLimiter` (30 req / min in production) in addition to
  `generalLimiter` (100 req / 15 min in production); either can return 429
- **Source:** `src/routes/health.routes.js` (line 80)
- **Request:**

```bash
curl http://localhost:3000/api/health
```

- **Response (200 OK):**

```json
{
  "status": "healthy",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

#### `GET /api/health/ready`

- **Description:** Readiness probe — indicates whether the application is ready to handle traffic. Returns 503 when any check fails. Designed for Kubernetes `readinessProbe` and load-balancer health checks.
- **Rate limit:** `publicLimiter` in addition to `generalLimiter`
- **Source:** `src/routes/health.routes.js` (line 112)
- **Request:**

```bash
curl http://localhost:3000/api/health/ready
```

- **Response when ready (200 OK):**

```json
{
  "status": "ready",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "checks": {
    "server": "ok"
  }
}
```

- **Response when not ready (503 Service Unavailable):**

```json
{
  "status": "not_ready",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "checks": {
    "server": "ok",
    "database": "fail"
  }
}
```

> The 503 branch fires only when at least one entry in the `checks` map is not `'ok'` (Source: `src/routes/health.routes.js:114`). With the current implementation only `server: 'ok'` is populated, so the 503 branch is unreachable until additional checks (e.g., `database`, `cache`, or an external service) are wired in at `src/routes/health.routes.js:113`. The example above illustrates the response **schema** that will be emitted once those checks are added.

#### `GET /api/health/live`

- **Description:** Liveness probe — indicates whether the process is alive (not deadlocked). Always returns 200 if the event loop is responsive. Designed for Kubernetes `livenessProbe`.
- **Rate limit:** `publicLimiter` in addition to `generalLimiter`
- **Source:** `src/routes/health.routes.js` (line 140)
- **Request:**

```bash
curl http://localhost:3000/api/health/live
```

- **Response (200 OK):**

```json
{
  "status": "alive",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "uptime": 12345.67
}
```

#### `GET /api/health/info`

- **Description:** Returns non-sensitive deployment metadata (version, environment, uptime, Node version)
- **Rate limit:** `publicLimiter` in addition to `generalLimiter`
- **Source:** `src/routes/health.routes.js` (line 168)
- **Request:**

```bash
curl http://localhost:3000/api/health/info
```

- **Response (200 OK):**

```json
{
  "status": "healthy",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "version": "1.0.0",
  "environment": "development",
  "uptime": 12345.67,
  "nodeVersion": "v20.x.x"
}
```

### Rate Limit Profiles

The application exposes three rate-limit profiles plus a custom factory (Source: `src/middleware/rateLimiter.js:105–164` for the profiles, `src/middleware/rateLimiter.js:203–222` for `createCustomLimiter`):

| Profile | Window | Limit | Applied To | 429 Error Code |
|---|---|---|---|---|
| `generalLimiter` | 15 min (prod) / 1 min (dev) | 100 (prod) / 1000 (dev) | All `/api` routes (default) | `RATE_LIMIT_EXCEEDED` |
| `authLimiter` | 15 min | 5 (prod) / 50 (dev) | Authentication endpoints (e.g., `/auth/login`) — not currently used by any built-in route, exposed for future routes | `AUTH_RATE_LIMIT_EXCEEDED` |
| `publicLimiter` | 1 min | 30 (prod) / 300 (dev) | All `/api/health/*` routes | `PUBLIC_RATE_LIMIT_EXCEEDED` |

The profiles stack: `generalLimiter` runs on the whole app before routing, and
its skip helper's path check matches only the app-root paths `/health`,
`/healthz`, and `/ready`, so every `/api/health/*` request counts against both
the `generalLimiter` and the `publicLimiter` quota, and exceeding either one
returns 429. Clients the skip helper exempts by IP bypass `generalLimiter`
only. The skip helper's IP checks are exact matches on `req.ip`: a
`RATE_LIMIT_WHITELIST` entry, or, only when `NODE_ENV=development`,
`127.0.0.1`, `::1`, or `localhost`. The HTTP and HTTPS listeners bind without
a host, so on a dual-stack host an IPv4 loopback client appears as
`::ffff:127.0.0.1` and is not exempt, even in development, unless that
address is whitelisted (Source: `src/index.js:132`,
`src/config/rateLimit.config.js:80`, `src/config/rateLimit.config.js:87`,
`src/config/rateLimit.config.js:125–139`, `src/routes/health.routes.js:52`,
`src/index.js:267`, `src/index.js:321`).

When the limit is exceeded, the server responds with `HTTP 429 Too Many Requests`. Example response (Source: `src/middleware/rateLimiter.js:72–84` for the envelope, `src/middleware/rateLimiter.js:107–112` for the `generalLimiter` fields):

```json
{
  "success": false,
  "message": "Too many requests, please try again later.",
  "error": "RATE_LIMIT_EXCEEDED",
  "type": "general",
  "retryAfter": 42,
  "limit": 100,
  "remaining": 0,
  "resetTime": "2024-01-15T10:45:00.000Z"
}
```

Each limiter that counts a request adds its policy to the `RateLimit-Policy` and `RateLimit` headers defined by [draft-8 of the IETF RateLimit header standard](https://datatracker.ietf.org/doc/draft-ietf-httpapi-ratelimit-headers/), so a health probe that `generalLimiter` does not exempt carries entries from both `generalLimiter` and `publicLimiter`, and a 429 response also carries `Retry-After`. The legacy `X-RateLimit-*` headers are disabled (Source: `src/config/rateLimit.config.js:170–171`, `src/config/rateLimit.config.js:199–200`, `src/config/rateLimit.config.js:228–229`, `src/middleware/rateLimiter.js:216–217`).

### Error Responses

The application uses a centralized error envelope (Source: `src/middleware/errorHandler.js:115–184`, function `formatErrorResponse`).

**Base envelope:**

```json
{
  "success": false,
  "message": "<human-readable error description>",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "path": "/api/...",
  "method": "GET"
}
```

**Specialized envelopes by error class:**

| Error Class | Status | Distinguishing Fields | Example `error` Code |
|---|---|---|---|
| Validation (express-validator) | 400 | `errors: [...]` array of validator failures | n/a (envelope plus `errors`) |
| Generic validation | 400 | `errors: [...]` array | n/a |
| Rate limit | 429 | `error`, `retryAfter` | `RATE_LIMIT_EXCEEDED`, `AUTH_RATE_LIMIT_EXCEEDED`, `PUBLIC_RATE_LIMIT_EXCEEDED` |
| CORS rejection | 4xx (typically 500 from Express) | message includes "CORS"; `error: "CORS_ERROR"` | `CORS_ERROR` |
| Operational | from `err.status` | `error: err.code` | `OPERATIONAL_ERROR` (default) |
| HTTP error (with `status`/`statusCode`) | as set | `error: HTTP_<status>` | e.g., `HTTP_404` |
| 404 (`notFoundHandler`) | 404 | `error: "OPERATIONAL_ERROR"`; `message` starts with `"Route not found:"` (this is a specialization of the Operational row above — `notFoundHandler` constructs an operational error without a `code`, so it flows through the `OPERATIONAL_ERROR` default at `src/middleware/errorHandler.js:161`) | `OPERATIONAL_ERROR` |
| Generic (development only) | 500 | extra `error` and `stack` fields | `Error` |
| Generic (production) | 500 | minimal envelope (no stack) | n/a |

> **Note:** In **production** mode, error envelopes are stripped of stack traces and overly specific messages to avoid information disclosure. In **development**, the envelope includes `stack` and the original `err.message` for debugging (Source: `src/middleware/errorHandler.js:174–183`).

## Code Walkthrough

This section provides an annotated tour of `src/index.js` and the modules it composes. Any change to the middleware order, the bootstrap, or the CORS validator MUST be accompanied by a corresponding update of the diagrams in this section so the documentation never drifts from the code.

### Server Bootstrap (src/index.js)

The bootstrap performs the following steps in order:

1. Import `express`, `helmet`, `cors`, and Node's `http`/`https` modules (Source: `src/index.js:28–32`).
2. Import config modules (`corsOptions`, `helmetConfig`, `sslConfig`, `hasSSLCredentials`, `getHTTPSOptions`) (Source: `src/index.js:34–36`).
3. Import middleware (`generalLimiter`, `errorHandler`, `notFoundHandler`) (Source: `src/index.js:37–38`).
4. Import `routes` from `./routes/index.js` (Source: `src/index.js:39`).
5. Create the Express `app` instance (Source: `src/index.js:51`).
6. Read environment: `isProduction`, `PORT`, `HTTPS_PORT` (Source: `src/index.js:78–103`).
7. Apply the nine-step middleware stack (Source: `src/index.js:106–210`).
8. Call `startServer()` if `shouldStart` is true (Source: `src/index.js:565–567`).

```mermaid
flowchart TD
    Main[Main module entry] --> Gate{shouldStart?}
    Gate -- no --> Export[export app, startServer]
    Gate -- yes --> StartHttp[startHttpServer PORT]
    StartHttp --> CheckSSL{hasSSLCredentials?}
    CheckSSL -- yes --> StartHttps[startHttpsServer HTTPS_PORT]
    CheckSSL -- no --> LogHttp[Log: HTTP-only mode]
    StartHttps --> LogConfig[Log effective config]
    LogHttp --> LogConfig
    LogConfig --> Shutdown[setupGracefulShutdown]
    Shutdown --> Wait[Listen for SIGTERM/SIGINT]
    Wait --> CloseHttps[Close HTTPS first]
    CloseHttps --> CloseHttp[Close HTTP]
    CloseHttp --> Exit[process.exit 0]
```

The auto-start gate uses a filename heuristic to tell direct execution (`node src/index.js`) from an import (tests, embedders). It does not check that the entry script is this file: an importing entry script whose own path ends in `index.js` outside `node_modules`, or any process started with `START_SERVER=true`, auto-starts the server on import unless `NO_AUTO_START=true` or `NODE_ENV=test` is set before this module is evaluated (Source: `src/index.js:538–567`). The heuristic is the `isMainModule` declaration:

```javascript
const isMainModule =
  (process.argv[1]?.endsWith('index.js') && !process.argv[1].includes('node_modules')) ||
  process.env.START_SERVER === 'true';
```

Source: `src/index.js:538–540`

`shouldStart` combines `isMainModule` with the two suppression flags: it is false when `NODE_ENV` is `'test'` or `NO_AUTO_START` is `'true'`, and, like `isMainModule`, it is computed once at module evaluation (Source: `src/index.js:562–563`). Only when `shouldStart` is true does the `if (shouldStart)` block call `startServer()`; otherwise importing the module starts no listener and only provides the `app` and `startServer` exports (Source: `src/index.js:565–567`, `src/index.js:590`).

### Middleware Pipeline

The nine-step pipeline in `src/index.js` is applied in the order below; each step is a separate `app.use(...)` call so the order is fixed and auditable (Source: `src/index.js:106–210`):

| Step | Middleware | Source line | Purpose |
|---|---|---|---|
| 1 | `app.set('trust proxy', 1)` (conditional) | ~117 | Accurate client IP behind reverse proxies |
| 2 | `generalLimiter` | ~132 | IP-based throttling (DoS/brute-force protection) |
| 3 | `cors(corsOptions)` | ~146 | Origin allowlist enforcement |
| 4 | `helmet(helmetConfig)` | ~162 | CSP, HSTS, X-Frame-Options, etc. |
| 5 | `express.json({ limit: '100kb', strict: true })` | ~170 | JSON body parsing with size limit |
| 6 | `express.urlencoded({ extended: false, limit: '100kb' })` | ~178 | URL-encoded form parsing |
| 7 | `app.use('/api', routes)` | ~190 | Mount API router |
| 8 | `notFoundHandler` | ~197 | 404 envelope |
| 9 | `errorHandler` | ~210 | Centralized error responses |

```mermaid
sequenceDiagram
    participant C as Client
    participant L as generalLimiter
    participant CO as cors
    participant H as helmet
    participant B as bodyParser
    participant R as router
    participant E as errorHandler
    C->>L: HTTP request
    L->>CO: pass (or 429)
    CO->>H: pass (or CORS error)
    H->>B: pass (sets sec headers)
    B->>R: pass (parsed body)
    R->>C: 200/2xx response
    R->>E: forwards thrown errors
    E->>C: JSON error envelope
```

### CORS Origin Validation

The CORS middleware uses a dynamic origin validator (Source: `src/config/cors.config.js:151`, function `originValidator`, which applies `isOriginAllowed` at `src/config/cors.config.js:120`) with the following decision logic:

- Requests without an `Origin` header are allowed (same-origin, server-to-server, curl, Postman).
- Origins in the configured allowlist are allowed.
- In development, any localhost/127.0.0.1 origin matching `^https?://(localhost|127.0.0.1)(:\d+)?$` is also allowed.
- All other origins are rejected with a CORS error that propagates to `errorHandler`.

```mermaid
flowchart TD
    Req[Incoming request] --> HasOrigin{Origin header present?}
    HasOrigin -- no --> Allow[Allow: same-origin or non-browser]
    HasOrigin -- yes --> InList{Origin in allowlist?}
    InList -- yes --> Allow
    InList -- no --> IsDev{Development mode?}
    IsDev -- yes --> Localhost{Matches localhost regex?}
    Localhost -- yes --> Allow
    Localhost -- no --> Reject[Reject with CORS error]
    IsDev -- no --> Reject
```

### Helmet Security Headers

The `helmetConfig` object configures Helmet to apply Content-Security-Policy (CSP), Strict-Transport-Security (HSTS), `X-Frame-Options: SAMEORIGIN` (frameguard), `X-Content-Type-Options: nosniff` (contentTypeOptions), `Referrer-Policy: no-referrer`, and to remove the `X-Powered-By` header (Source: `src/config/helmet.config.js:110–277`). The CSP directives differ slightly between development and production: development is more permissive (`'unsafe-inline'`, `'unsafe-eval'`, `ws:`/`wss:` connect sources, `blob:` workers) so hot-reload tools can operate, while production tightens these and adds `upgradeInsecureRequests` (Source: `src/config/helmet.config.js:39–84`). For the full header table see the [Security Headers](#security-headers) section below.

### Rate Limiting Profiles

`src/middleware/rateLimiter.js` exports three preconfigured limiters and one factory:

- **`generalLimiter`** — applied globally to `/api` (Source: `src/middleware/rateLimiter.js:105`).
- **`authLimiter`** — strict 5-per-15-min limiter for authentication endpoints; not yet wired to any route, available for future use (Source: `src/middleware/rateLimiter.js:137`).
- **`publicLimiter`** — applied to all `/api/health/*` routes (Source: `src/middleware/rateLimiter.js:161`, mounted in `src/routes/health.routes.js:52`).
- **`createCustomLimiter(options)`** — factory that returns a new limiter with a caller-supplied `windowMs`, `limit`, `message`, `type`, and optional `skip` function (Source: `src/middleware/rateLimiter.js:203`).

For limit values and 429 response shapes see the [Rate Limit Profiles](#rate-limit-profiles) table above.

### Input Validation Pipeline

`src/middleware/validator.js` exports `validateRequest` (the gate that converts pending `express-validator` errors into a 400 response) plus per-type chain factories (`validateString`, `validateEmail`, `validateInteger`, `validateBoolean`, `validateId`) and sanitizers (`sanitizeString`, `sanitizeHtml`, `sanitizeArray`) (Source: `src/middleware/validator.js:544–570`). A route lists its validator chains first and `validateRequest` after them, just before the handler: each chain records its failures on the request and passes it on, and `validateRequest` then answers 400 with the validation envelope when any chain failed, or calls `next()` otherwise (Source: `src/middleware/validator.js:32–52`). No built-in route validates input yet; the JSDoc of the `validateRequest` re-export in `src/routes/index.js` shows this ordering for hypothetical `/users` and `/orders` routes, as documentation rather than running code (Source: `src/routes/index.js:98–127`). When every chain passes, `validateRequest` runs:

```javascript
  req.validatedData = matchedData(req, { includeOptionals: false });

  next();
```

Source: `src/middleware/validator.js:49–51`

`req.validatedData` therefore contains only the validated and sanitized fields, eliminating accidental use of unvalidated input (Source: `src/middleware/validator.js:48–51`).

### Error Handling

The centralized `errorHandler` (default export of `src/middleware/errorHandler.js`) is the last middleware in the stack and produces the JSON envelope documented in [API Reference → Error Responses](#error-responses). It logs every error with request metadata via `logError`, normalizes the response status code via `resolveStatusCode` (codes outside 100–599 become 500, and in production every 5xx becomes 500), and removes the `X-Powered-By` header on every error response (Source: `src/middleware/errorHandler.js:285–296`, `src/middleware/errorHandler.js:247–252`). `resolveStatusCode` changes only the status code, never the body. In every environment, production included, the first matching envelope rule passes caller-controlled values through: an operational error (from `createError` or `notFoundHandler`) sends its own `message` as-is and its `code` when set, a rate-limit or `errors`-array error sends its own `message` when non-empty (a rate-limit error always reports `error: "RATE_LIMIT_EXCEEDED"`), and an error with a status sends its `code` when set. An error matched by an earlier rule never reaches a later one, so an operational error whose message mentions CORS gets the fixed CORS envelope. These values must never carry secrets or internal details (Source: `src/middleware/errorHandler.js:132–147`, `src/middleware/errorHandler.js:157–172`). The companion `notFoundHandler` is registered just before `errorHandler` and converts unmatched routes into a 404 operational error that flows through the same pipeline (Source: `src/middleware/errorHandler.js:323–328`). In production, the envelope never includes `stack`, and errors outside the validation, rate-limit, CORS, and operational categories get the status reason phrase or a generic message instead of their own `err.message` (Source: `src/middleware/errorHandler.js:165–183`).

## Security Features

This application implements a comprehensive security middleware stack following OWASP security guidelines:

### Security Headers (helmet.js)
- **Content-Security-Policy (CSP)**: Prevents XSS attacks and code injection by controlling resource loading
- **X-Frame-Options**: Protects against clickjacking attacks (set to SAMEORIGIN)
- **X-Content-Type-Options**: Prevents MIME-type sniffing attacks (set to nosniff)
- **Strict-Transport-Security (HSTS)**: Enforces HTTPS connections for secure communication
- **Referrer-Policy**: Controls referrer information leakage (set to no-referrer)
- **X-Powered-By**: Removed to reduce server fingerprinting

### CORS Configuration
- Configurable origin whitelist for cross-origin requests
- Support for credentials in cross-origin requests
- Preflight request handling for complex requests
- Configurable allowed methods and headers

### Rate Limiting
- IP-based request throttling to prevent abuse
- Configurable time windows and request limits
- Protection against brute force and DoS attacks
- Standard RateLimit headers for client feedback (draft-8)

### Input Validation
- Server-side request validation using express-validator
- Type, format, and length validation
- Input sanitization for XSS prevention
- Custom validation chains for specific endpoints

### HTTPS/TLS Support
- TLS 1.2+ encryption for data in transit
- Configurable certificate paths
- Automatic HTTP to HTTPS redirect option
- Modern cipher suite support

## Security Testing

### Running Security Tests

Execute the security test suite to verify all security controls are functioning correctly:

```bash
# Run all security tests
npm run test:security

# Run with verbose output
npm test -- --verbose tests/security/

# Run with coverage report
npm test -- --coverage --collectCoverageFrom='src/**/*.js'
```

### Security Test Categories

| Test File | Description |
|-----------|-------------|
| `tests/security/headers.test.js` | Verifies all security headers are present and correctly configured |
| `tests/security/rateLimit.test.js` | Tests rate limiting functionality and 429 responses |
| `tests/security/cors.test.js` | Validates CORS policy enforcement |
| `tests/security/validation.test.js` | Tests input validation and sanitization |

### Manual Security Verification

#### Check Security Headers
```bash
curl -I https://localhost:3443/
```

Expected headers:
- `Content-Security-Policy`
- `X-Frame-Options: SAMEORIGIN`
- `X-Content-Type-Options: nosniff`
- `Strict-Transport-Security`
- `Referrer-Policy: no-referrer`

#### Test Rate Limiting
```bash
# Send multiple requests to trigger rate limit
for i in {1..15}; do curl -w "%{http_code}\n" -s -o /dev/null http://localhost:3000/api/test; done
```

#### Verify TLS Configuration
```bash
openssl s_client -connect localhost:3443 -tls1_2
```

### Dependency Security Audit

Check for known vulnerabilities in dependencies:

```bash
# Run security audit
npm audit

# Generate detailed JSON report
npm audit --json > security-audit.json

# Attempt automatic fixes
npm audit fix
```

## Security Headers

### Helmet.js Configuration

This application uses helmet.js v8.1.0 to set the following security headers:

| Header | Value | Security Benefit |
|--------|-------|------------------|
| Content-Security-Policy | `default-src 'self'` | Prevents XSS and code injection attacks |
| X-Frame-Options | `SAMEORIGIN` | Prevents clickjacking by blocking iframe embedding |
| X-Content-Type-Options | `nosniff` | Prevents MIME-type sniffing attacks |
| Strict-Transport-Security | `max-age=31536000; includeSubDomains` | Forces HTTPS for one year |
| Referrer-Policy | `no-referrer` | Prevents referrer information leakage |
| X-Powered-By | Removed | Reduces server fingerprinting |
| X-XSS-Protection | `0` | Disabled (modern browsers don't need it) |

### Customizing Security Headers

Security headers can be customized in `src/config/helmet.config.js`:

```javascript
// Example: Adding a custom CSP directive
export const helmetConfig = {
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"], // Adjust as needed
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
  strictTransportSecurity: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true,
  },
};
```

## TLS/SSL Certificate Setup

### Development Environment

For development, generate self-signed certificates:

```bash
# Create certificates directory
mkdir -p certificates

# Generate self-signed certificate (valid for 365 days)
openssl req -x509 -newkey rsa:4096 -keyout certificates/key.pem \
  -out certificates/cert.pem -days 365 -nodes \
  -subj "/CN=localhost/O=Development/C=US"

# Set appropriate permissions
chmod 600 certificates/key.pem
chmod 644 certificates/cert.pem
```

### Production Environment

For production, obtain certificates from a trusted Certificate Authority:

#### Option 1: Let's Encrypt (Free)
```bash
# Install certbot
sudo apt-get install certbot

# Obtain certificate
sudo certbot certonly --standalone -d yourdomain.com

# Certificate locations (update .env accordingly)
# SSL_KEY_PATH=/etc/letsencrypt/live/yourdomain.com/privkey.pem
# SSL_CERT_PATH=/etc/letsencrypt/live/yourdomain.com/fullchain.pem
```

#### Option 2: Commercial CA

1. Generate a Certificate Signing Request (CSR):
   ```bash
   openssl req -new -newkey rsa:2048 -nodes \
     -keyout certificates/server.key \
     -out certificates/server.csr
   ```

2. Submit CSR to your Certificate Authority

3. Download and install the issued certificate

4. Update `.env` with certificate paths

### Certificate Requirements

| Requirement | Specification |
|-------------|---------------|
| Key Type | RSA 2048-bit or ECDSA P-256 |
| TLS Version | TLS 1.2 minimum, TLS 1.3 preferred |
| Certificate Format | PEM format (.pem, .crt) |
| Private Key | Must be kept secure, never in version control |

## Environment-Specific Configuration

### Development Environment

```bash
# .env.development
NODE_ENV=development
PORT=3000
HTTPS_PORT=3443
CORS_ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173,http://127.0.0.1:3000
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX=1000
SSL_KEY_PATH=./certificates/key.pem
SSL_CERT_PATH=./certificates/cert.pem
TRUST_PROXY=false
```

**Development Characteristics:**
- Higher rate limits for testing
- Localhost origins allowed
- Self-signed certificates acceptable
- Verbose logging enabled

### Production Environment

```bash
# .env.production
NODE_ENV=production
PORT=80
HTTPS_PORT=443
CORS_ALLOWED_ORIGINS=https://example.com,https://app.example.com
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=100
SSL_KEY_PATH=/etc/ssl/private/server.key
SSL_CERT_PATH=/etc/ssl/certs/server.crt
TRUST_PROXY=true
```

**Production Characteristics:**
- Strict rate limits enforced
- Only production domains allowed
- Valid TLS certificates required
- Trust proxy enabled for load balancers
- Minimal logging (errors only)

### Environment Comparison

| Setting | Development | Production |
|---------|-------------|------------|
| Rate Limit Window | 1 minute | 15 minutes |
| Rate Limit Max | 1000 requests | 100 requests |
| CORS Origins | localhost | Production domains only |
| TLS Certificates | Self-signed | CA-issued |
| Trust Proxy | false | true |
| Port | 3000/3443 | 80/443 |

## Deployment

This repository ships without Docker images, Kubernetes manifests, or CI/CD pipelines, so deployment is performed manually against any Node.js 20+ host (bare-metal, VM, or container). The workflow below covers production hardening, certificate provisioning, reverse-proxy integration, signal handling, and post-deploy smoke tests so an operator can take a fresh host from "empty" to "serving production traffic" using only the artifacts in this repository.

### Pre-Deployment Checklist

- [ ] All production URLs use HTTPS
- [ ] SSL certificates obtained from a trusted CA (Let's Encrypt or commercial)
- [ ] Private key permissions set to `chmod 600`
- [ ] `.env` is in `.gitignore` (verify before deploy)
- [ ] Rate limits sized for expected production traffic
- [ ] CORS origin allowlist (`CORS_ALLOWED_ORIGINS`) contains production hostnames only
- [ ] `TRUST_PROXY=true` set if behind reverse proxy / load balancer
- [ ] `NODE_ENV=production` set
- [ ] Security tests pass: `npm run test:security`
- [ ] `npm audit` reports zero vulnerabilities

### Production Environment Variables

The recommended values for a production deployment are (see also the production profile in [Environment-Specific Configuration](#environment-specific-configuration)):

```bash
NODE_ENV=production
PORT=80
HTTPS_PORT=443
CORS_ALLOWED_ORIGINS=https://example.com,https://app.example.com
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=100
SSL_KEY_PATH=/etc/ssl/private/server.key
SSL_CERT_PATH=/etc/ssl/certs/server.crt
TRUST_PROXY=true
```

For the full set of environment variables consumed by the application, see the [Configuration Reference](#configuration) table above.

### TLS Certificate Provisioning

There are three certificate provisioning paths; the [TLS/SSL Certificate Setup](#tlsssl-certificate-setup) section above contains the full commands for each.

1. **Self-signed (development only)** — `openssl req -x509 -newkey rsa:4096 -keyout certificates/key.pem -out certificates/cert.pem -days 365 -nodes -subj "/CN=localhost/O=Development/C=US"`. Browsers and clients will reject these in production; use only for local development.
2. **Let's Encrypt (free, automated)** — `sudo certbot certonly --standalone -d yourdomain.com`, then point `SSL_KEY_PATH` and `SSL_CERT_PATH` at `/etc/letsencrypt/live/yourdomain.com/privkey.pem` and `/etc/letsencrypt/live/yourdomain.com/fullchain.pem` respectively.
3. **Commercial CA** — generate a CSR with `openssl req -new -newkey rsa:2048 -nodes -keyout certificates/server.key -out certificates/server.csr`, submit the CSR to your CA, download the issued certificate (and any intermediate chain), and install both files at the locations referenced by `SSL_KEY_PATH` and `SSL_CERT_PATH`.

> **Renewal:** Let's Encrypt certificates expire every 90 days; configure `certbot renew` via cron (`0 3 * * * /usr/bin/certbot renew --quiet`) or a systemd timer to keep them current. Reload the application after each renewal so it picks up the new credentials.

### Reverse Proxy Configuration

When running behind a reverse proxy or load balancer (nginx, AWS ALB, Cloudflare, etc.), set `TRUST_PROXY=true` so Express trusts the `X-Forwarded-*` headers (Source: `src/index.js:116–118`). Without this:

- `req.ip` returns the proxy's IP, not the real client's, so `express-rate-limit` throttles all requests to the same upstream and effectively bans every legitimate user.
- Logs report the proxy IP instead of the client IP, blinding incident response.

> **Warning:** Setting `TRUST_PROXY=true` when the application is *not* behind a real proxy enables IP spoofing — an attacker can forge `X-Forwarded-For: 1.2.3.4` and bypass rate limits or pollute logs. Enable it only when an upstream proxy actually rewrites the header.

A minimal nginx server block:

```nginx
server {
    listen 443 ssl http2;
    server_name yourdomain.com;

    ssl_certificate     /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;

    location / {
        proxy_pass         http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header   Host              $host;
        proxy_set_header   X-Real-IP         $remote_addr;
        proxy_set_header   X-Forwarded-For   $proxy_add_x_forwarded_for;
        proxy_set_header   X-Forwarded-Proto $scheme;
    }
}
```

### Process Management & Signal Handling

`setupGracefulShutdown()` registers four handlers (Source: `src/index.js:467–512`):

| Signal / Event | Action | Source line |
|---|---|---|
| `SIGTERM` | Initiate graceful shutdown (close HTTPS first, then HTTP, then `process.exit(0)`) | ~501 |
| `SIGINT` (Ctrl+C) | Same as SIGTERM | ~502 |
| `uncaughtException` | Log error, then initiate graceful shutdown via `'UNCAUGHT_EXCEPTION'` reason | ~504–507 |
| `unhandledRejection` | Log error; **does not exit** (allows recovery) | ~509–511 |

To benefit from this behavior in production:

- Use a supervisor that restarts the process on exit — **systemd** (`Restart=always`), **PM2** (`pm2 start src/index.js --name secure-express-api`), or a container orchestrator (Kubernetes, ECS, Nomad).
- Configure the supervisor to send **`SIGTERM`** (not `SIGKILL`) for shutdown so the application can drain connections. Kubernetes does this by default; systemd uses `KillSignal=SIGTERM` (the default) and a generous `TimeoutStopSec=`.
- Allow enough grace time for in-flight requests to complete; a typical value is 30 seconds.

### Manual Deployment Workflow

1. SSH to the production host.
2. Pull the latest code: `git pull origin main`.
3. Install production dependencies only: `npm ci --production`.
4. Validate `.env` against the [Configuration Reference](#configuration) table; ensure secrets have the correct file permissions.
5. Verify TLS certificates exist at `SSL_KEY_PATH` and `SSL_CERT_PATH` and have correct permissions (`chmod 600` on the key, `chmod 644` on the cert).
6. Restart the service via your supervisor (`sudo systemctl restart secure-express-api`, `pm2 reload secure-express-api`, or `kubectl rollout restart deployment/secure-express-api`).
7. Run the post-deployment verification commands below.

### Post-Deployment Verification

```bash
# Liveness — must return 200 with status "alive"
curl -fsS https://yourdomain.com/api/health/live

# Readiness — must return 200 with status "ready"
curl -fsS https://yourdomain.com/api/health/ready

# Verify TLS configuration
openssl s_client -connect yourdomain.com:443 -tls1_2 -servername yourdomain.com < /dev/null

# Verify security headers
curl -I https://yourdomain.com/api/health
```

If any of these commands fail, consult the [Troubleshooting](#troubleshooting) section and roll back by restarting the previous version of the service before debugging further.

## Troubleshooting

### Common Issues

#### Certificate Errors

**Problem:** HTTPS does not start because the TLS credentials (the private key and certificate files) are missing. The server keeps serving HTTP and logs `[HTTPS] SSL certificates not found. HTTPS server not started.` in production, or `[HTTPS] Development mode without SSL certificates. HTTP-only mode.` in any other environment; the startup summary then shows `HTTPS Port: disabled` (Source: `src/index.js:307–310`, `src/index.js:411–415`, `src/index.js:348`). Both files are checked for existence before they are read, so an `ENOENT` read error, logged as `[SSL] Certificate file not found: <path>`, appears only if a file disappears between that check and the read (Source: `src/config/ssl.config.js:173–180`, `src/config/ssl.config.js:237–238`).

**Solution:** Ensure both files exist at the paths the server resolves: `SSL_KEY_PATH` and `SSL_CERT_PATH` when set; otherwise `./certificates/dev-key.pem` and `./certificates/dev-cert.pem` in development (including unset `NODE_ENV`), `/etc/ssl/private/server.key` and `/etc/ssl/certs/server.crt` in production, and `./certificates/key.pem` and `./certificates/cert.pem` in any other environment (Source: `src/config/ssl.config.js:59–72`, `src/config/ssl.config.js:127–134`):
```bash
ls -la certificates/
# Verify the files named by SSL_KEY_PATH and SSL_CERT_PATH exist (development defaults: dev-key.pem, dev-cert.pem)
```

#### CORS Errors

**Problem:** `Access-Control-Allow-Origin` header missing. The origin validator rejects an origin that is not allowed by passing a CORS error to `errorHandler`, which answers HTTP 500 with `error: "CORS_ERROR"` and no `Access-Control-Allow-Origin` header (Source: `src/config/cors.config.js:151–156`, `src/config/cors.config.js:187`, `src/middleware/errorHandler.js:149–155`, `src/middleware/errorHandler.js:247–252`).

**Solution:** Check `CORS_ALLOWED_ORIGINS` includes your frontend URL. Each comma-separated entry is trimmed and must equal the request's `Origin` exactly, including scheme and port; in production only these entries are allowed (Source: `src/config/cors.config.js:71–74`, `src/config/cors.config.js:89–96`, `src/config/cors.config.js:120–128`):
```bash
echo $CORS_ALLOWED_ORIGINS
# Verify your origin is listed
```

#### Rate Limit Exceeded

**Problem:** Receiving 429 Too Many Requests. The limiter's 429 envelope reports `retryAfter`, the whole seconds until its window resets (Source: `src/middleware/rateLimiter.js:68–85`).

**Solution:** Wait for the rate limit window to reset, or increase limits in development. `RATE_LIMIT_WINDOW_MS` and `RATE_LIMIT_MAX` set the `generalLimiter` window and limit; they accept positive integers only and are read once at startup, so restart after changing them. The `publicLimiter` on `/api/health/*` has no override (Source: `src/config/rateLimit.config.js:101–105`, `src/config/rateLimit.config.js:168–169`, `src/config/rateLimit.config.js:225–227`):
```bash
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX=1000
```

#### Port Already in Use

**Problem:** `EADDRINUSE: address already in use`

**Solution:** Check and kill existing processes:
```bash
lsof -i :3000
kill -9 <PID>
```

### Deployment-Specific Issues

#### Reverse Proxy / Wrong Client IP in Rate Limit

**Problem:** All requests appear to come from the same IP (the proxy's), causing rate-limit blocks for everyone. Without trust proxy, `req.ip` is the proxy's address, and the limiters key clients by `req.ip` through express-rate-limit's default key generator; `src/index.js` turns trust proxy on only when `TRUST_PROXY=true` or `NODE_ENV=production` (Source: `src/index.js:116–118`, `src/config/rateLimit.config.js:13–15`, `src/config/rateLimit.config.js:167–179`).

**Solution:** Set `TRUST_PROXY=true` in the process environment (for example in the `.env` file your shell or supervisor loads) AND ensure your proxy sends `X-Forwarded-For` correctly (`proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;` in nginx). The skip helper's `RATE_LIMIT_WHITELIST` and development loopback exemptions compare the same `req.ip` (Source: `src/config/rateLimit.config.js:125–139`). See [Reverse Proxy Configuration](#reverse-proxy-configuration) for a complete example.

#### Missing CA Certificate Chain

**Problem:** Browsers/clients reject the TLS connection with `unable to get local issuer certificate`.

**Solution:** Use the **fullchain** PEM (intermediate + leaf) for `SSL_CERT_PATH`, not the leaf certificate alone. With Let's Encrypt this is `fullchain.pem` (not `cert.pem`).

#### Signal Handling Timeouts

**Problem:** Process is killed before graceful shutdown completes.

**Solution:** Increase your supervisor's `TimeoutStopSec` (systemd) or `terminationGracePeriodSeconds` (Kubernetes) / `kill_timeout` (PM2) above the longest expected request latency. Send `SIGTERM` first, escalate to `SIGKILL` only after the grace period.

### Debug Mode

Enable debug logging:
```bash
DEBUG=express:* npm run dev
```

## License

This project is licensed under the MIT License. See the LICENSE file for details.

---

**Security Note:** Always review and customize security configurations for your specific use case. The default settings provide a strong security baseline but may need adjustment based on your application's requirements.
