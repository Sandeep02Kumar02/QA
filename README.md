# Secure Express.js API

A production-ready Node.js/Express.js API with comprehensive security middleware implementation. This project demonstrates enterprise-grade security practices including HTTP security headers, CORS configuration, rate limiting, input validation, and HTTPS/TLS support.

Created by Blitzy

## Table of Contents

- [Security Features](#security-features)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Running the Application](#running-the-application)
- [Security Testing](#security-testing)
- [API Endpoints](#api-endpoints)
- [Security Headers](#security-headers)
- [TLS/SSL Certificate Setup](#tlsssl-certificate-setup)
- [Environment-Specific Configuration](#environment-specific-configuration)
- [Troubleshooting](#troubleshooting)
- [License](#license)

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
- Modern cipher suite support

## Prerequisites

Before running this application, ensure you have the following installed:

| Requirement | Version | Purpose |
|-------------|---------|---------|
| Node.js | 20.x LTS or higher | JavaScript runtime environment |
| npm | 10.x or higher | Package manager (comes with Node.js) |
| TLS Certificates | - | Required for HTTPS support (see [TLS/SSL Certificate Setup](#tlsssl-certificate-setup)) |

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

4. **Configure environment variables** (see [Configuration](#configuration))

5. **Set up TLS certificates** (see [TLS/SSL Certificate Setup](#tlsssl-certificate-setup))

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

Create a `.env` file in the project root with the following environment variables:

### Required Environment Variables

| Variable | Description | Example Value |
|----------|-------------|---------------|
| `NODE_ENV` | Application environment | `development` or `production` |
| `PORT` | HTTP server port | `3000` |
| `HTTPS_PORT` | HTTPS server port | `443` or `3443` |

### SSL/TLS Configuration

| Variable | Description | Example Value |
|----------|-------------|---------------|
| `SSL_KEY_PATH` | Path to private key file | `./certificates/key.pem` |
| `SSL_CERT_PATH` | Path to certificate file | `./certificates/cert.pem` |

### CORS Configuration

| Variable | Description | Example Value |
|----------|-------------|---------------|
| `CORS_ALLOWED_ORIGINS` | Comma-separated list of allowed origins | `https://example.com,https://app.example.com` |

### Rate Limiting Configuration

| Variable | Description | Example Value |
|----------|-------------|---------------|
| `RATE_LIMIT_WINDOW_MS` | Time window in milliseconds | `900000` (15 minutes) |
| `RATE_LIMIT_MAX` | Maximum requests per window | `100` |

### Proxy Configuration

| Variable | Description | Example Value |
|----------|-------------|---------------|
| `TRUST_PROXY` | Enable if behind reverse proxy | `true` or `false` |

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

## Running the Application

### Development Mode

Start the application with auto-reload on file changes:

```bash
npm run dev
```

### Production Mode

Start the application for production:

```bash
npm start
```

### Available npm Scripts

| Script | Command | Description |
|--------|---------|-------------|
| `start` | `node src/index.js` | Start production server |
| `dev` | `nodemon src/index.js` | Start development server with hot reload |
| `test` | `NODE_OPTIONS='--experimental-vm-modules' jest` | Run all tests |
| `test:security` | `NODE_OPTIONS='--experimental-vm-modules' jest tests/security` | Run security tests only |

**Windows (PowerShell) note:** The `test` and `test:security` scripts use Unix inline-environment-variable syntax that `cmd.exe` and PowerShell do not recognize (running `npm test` there fails with `'NODE_OPTIONS' is not recognized`). On Windows, run the tests with:

```powershell
$env:NODE_OPTIONS='--experimental-vm-modules'; npx jest                 # all tests
$env:NODE_OPTIONS='--experimental-vm-modules'; npx jest tests/security  # security tests only
```

### Verifying the Server is Running

After starting the application, verify it's running:

```bash
# Health check endpoint (HTTP)
curl http://localhost:3000/api/health

# Health check endpoint (HTTPS)
curl -k https://localhost:3443/api/health
```

Expected response:
```json
{
  "status": "healthy",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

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

## API Endpoints

### Health Check

| Method | Endpoint | Description | Rate Limit |
|--------|----------|-------------|------------|
| GET | `/api/health` | Application health status | Standard |

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### API Routes

| Method | Endpoint | Description | Rate Limit |
|--------|----------|-------------|------------|
| GET | `/api/` | API root endpoint | Standard |
| GET | `/api/good-evening` | Returns a "Good evening" greeting | Standard |

> **Note:** The "Standard" label above refers to the shared general API rate limiter (100 requests / 15 minutes in production; 1000 / minute in development). The public endpoints — `/api/health` (and its `/ready`, `/live`, `/info` variants) and `/api/good-evening` — apply an **additional, stricter public rate limiter** (30 requests / minute in production; 300 / minute in development) stacked on top of the general limiter.

All API routes are protected by:
- Security headers (helmet.js)
- CORS policy
- Rate limiting
- Input validation (where applicable)

## Security Headers

### Helmet.js Configuration

This application uses helmet.js v8.1.0 to set the following security headers:

| Header | Value | Security Benefit |
|--------|-------|------------------|
| Content-Security-Policy | `default-src 'self'` | Prevents XSS and code injection attacks |
| X-Frame-Options | `SAMEORIGIN` | Prevents clickjacking by blocking iframe embedding |
| X-Content-Type-Options | `nosniff` | Prevents MIME-type sniffing attacks |
| Strict-Transport-Security | `max-age=31536000; includeSubDomains; preload` | Forces HTTPS for one year |
| Referrer-Policy | `no-referrer` | Prevents referrer information leakage |
| X-Powered-By | Removed | Reduces server fingerprinting |
| X-XSS-Protection | Not set | Disabled (modern browsers don't need it) |

> **Note:** `Content-Security-Policy` ships as a full, environment-aware multi-directive policy — the `default-src 'self'` shown above is the base directive. Development additionally permits inline/eval sources required by tooling, while production is stricter and adds `upgrade-insecure-requests`. The `X-XSS-Protection` header is intentionally **not sent** (helmet `xssFilter: false`), following modern best practice.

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

## Troubleshooting

### Common Issues

#### Certificate Errors

**Problem:** `ENOENT: no such file or directory` for SSL certificates

**Solution:** Ensure certificates exist and paths are correct:
```bash
ls -la certificates/
# Verify key.pem and cert.pem exist
```

#### CORS Errors

**Problem:** `Access-Control-Allow-Origin` header missing

**Solution:** Check `CORS_ALLOWED_ORIGINS` includes your frontend URL:
```bash
echo $CORS_ALLOWED_ORIGINS
# Verify your origin is listed
```

#### Rate Limit Exceeded

**Problem:** Receiving 429 Too Many Requests

**Solution:** Wait for the rate limit window to reset, or increase limits in development:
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

### Debug Mode

Enable debug logging:
```bash
DEBUG=express:* npm run dev
```

## License

This project is licensed under the MIT License. See the LICENSE file for details.

---

**Security Note:** Always review and customize security configurations for your specific use case. The default settings provide a strong security baseline but may need adjustment based on your application's requirements.
