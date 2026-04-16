# Secure Flask API

A production-ready Python 3/Flask API with comprehensive security middleware implementation. This project demonstrates enterprise-grade security practices including HTTP security headers, CORS configuration, rate limiting, input validation, and HTTPS/TLS support.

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

### Security Headers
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
- Multiple rate limit profiles (general, auth, public)

### Input Validation
- Server-side request validation with custom validators
- Type, format, and length validation
- Input sanitization for XSS prevention
- Reusable validation utilities for string, email, integer, boolean, and ID fields

### HTTPS/TLS Support
- TLS 1.2+ encryption for data in transit
- Configurable certificate paths
- Modern cipher suite support (Mozilla intermediate profile)

## Prerequisites

Before running this application, ensure you have the following installed:

| Requirement | Version | Purpose |
|-------------|---------|---------|
| Python | 3.10 or higher | Python runtime environment |
| pip | 21.x or higher | Python package manager |
| TLS Certificates | - | Required for HTTPS support (see [TLS/SSL Certificate Setup](#tlsssl-certificate-setup)) |

### Verify Installation

```bash
# Check Python version
python3 --version
# Expected output: Python 3.10.x or higher

# Check pip version
pip3 --version
# Expected output: pip 21.x.x or higher
```

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd secure-flask-api
   ```

2. **Create a virtual environment**
   ```bash
   python3 -m venv venv
   source venv/bin/activate  # On Linux/macOS
   # or
   venv\Scripts\activate     # On Windows
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Copy environment configuration**
   ```bash
   cp .env.example .env
   ```

5. **Configure environment variables** (see [Configuration](#configuration))

6. **Set up TLS certificates** (see [TLS/SSL Certificate Setup](#tlsssl-certificate-setup))

### Installing Dependencies Manually

If you need to install dependencies individually:

```bash
# Production dependencies
pip install flask>=3.1.0 flask-cors>=6.0.0 flask-limiter>=4.1.0

# Development/test dependencies
pip install pytest>=9.0.0 requests>=2.33.0
```

## Configuration

Create a `.env` file in the project root with the following environment variables:

### Required Environment Variables

| Variable | Description | Example Value |
|----------|-------------|---------------|
| `FLASK_ENV` | Application environment | `development` or `production` |
| `NODE_ENV` | Application environment (alternate) | `development` or `production` |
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

### Example .env File

```bash
# Application Environment
FLASK_ENV=development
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
```

## Running the Application

### Development Mode

Start the application with debug mode and auto-reload on file changes:

```bash
source venv/bin/activate
python -m src.app
```

Or directly:

```bash
source venv/bin/activate
FLASK_ENV=development python -m src.app
```

### Production Mode

Start the application for production:

```bash
source venv/bin/activate
FLASK_ENV=production python -m src.app
```

### Available Commands

| Command | Description |
|---------|-------------|
| `python -m src.app` | Start the server |
| `pytest` | Run all tests |
| `pytest tests/security/` | Run security tests only |
| `pytest tests/routes/` | Run route tests only |
| `pytest -v` | Run all tests with verbose output |

### Verifying the Server is Running

After starting the application, verify it's running:

```bash
# Health check endpoint (HTTP)
curl http://localhost:3000/api/health

# API root endpoint
curl http://localhost:3000/api/
```

Expected health response:
```json
{
  "status": "healthy",
  "timestamp": "2024-01-01T00:00:00.000000"
}
```

## Security Testing

### Running Security Tests

Execute the security test suite to verify all security controls are functioning correctly:

```bash
# Run all security tests
pytest tests/security/ -v

# Run all tests with verbose output
pytest -v

# Run with coverage report
pytest --cov=src --cov-report=term-missing
```

### Security Test Categories

| Test File | Description |
|-----------|-------------|
| `tests/security/test_headers.py` | Verifies all security headers are present and correctly configured |
| `tests/security/test_rate_limit.py` | Tests rate limiting configuration and behavior |
| `tests/security/test_cors.py` | Validates CORS policy enforcement |
| `tests/security/test_validation.py` | Tests input validation and sanitization |

### Manual Security Verification

#### Check Security Headers
```bash
curl -I http://localhost:3000/api/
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
for i in {1..15}; do curl -w "%{http_code}\n" -s -o /dev/null http://localhost:3000/api/greeting; done
```

#### Verify TLS Configuration
```bash
openssl s_client -connect localhost:3443 -tls1_2
```

## API Endpoints

### Health Check Endpoints

| Method | Endpoint | Description | Rate Limit |
|--------|----------|-------------|------------|
| GET | `/api/health` | Application health status | Standard |
| GET | `/api/health/ready` | Readiness probe | Standard |
| GET | `/api/health/live` | Liveness probe | Standard |
| GET | `/api/health/info` | Application info | Standard |

**Health Response:**
```json
{
  "status": "healthy",
  "timestamp": "2024-01-01T00:00:00.000000"
}
```

### API Routes

| Method | Endpoint | Description | Rate Limit |
|--------|----------|-------------|------------|
| GET | `/api/` | API root endpoint with discovery info | Standard |
| GET | `/api/greeting` | Returns "Good evening" greeting | Standard |

All API routes are protected by:
- Security headers
- CORS policy
- Rate limiting
- Input validation (where applicable)

### Greeting Endpoint

| Method | Endpoint | Description | Rate Limit |
|--------|----------|-------------|------------|
| GET | `/api/greeting` | Returns "Good evening" greeting message | Standard |

**Response:**
```json
{
  "success": true,
  "message": "Good evening",
  "timestamp": "2024-01-01T00:00:00.000000"
}
```

This endpoint is protected by the same security middleware stack as all other API routes, including:
- **Security headers** - CSP, X-Frame-Options, HSTS, etc.
- **CORS policy** - Origin validation based on configured whitelist
- **Rate limiting** - Standard rate limits (100 requests per 15 minutes in production)

## Security Headers

### Security Headers Configuration

This application applies security headers via Flask `after_request` hooks, equivalent to Helmet.js in Node.js:

| Header | Value | Security Benefit |
|--------|-------|------------------|
| Content-Security-Policy | `default-src 'self'` | Prevents XSS and code injection attacks |
| X-Frame-Options | `SAMEORIGIN` | Prevents clickjacking by blocking iframe embedding |
| X-Content-Type-Options | `nosniff` | Prevents MIME-type sniffing attacks |
| Strict-Transport-Security | `max-age=31536000; includeSubDomains; preload` | Forces HTTPS for one year |
| Referrer-Policy | `no-referrer` | Prevents referrer information leakage |
| X-Powered-By | Removed | Reduces server fingerprinting |
| X-XSS-Protection | `0` | Disabled (modern browsers don't need it) |
| X-DNS-Prefetch-Control | `off` | Prevents DNS prefetching |
| X-Permitted-Cross-Domain-Policies | `none` | Prevents cross-domain content loading |

### Customizing Security Headers

Security headers can be customized in `src/config/helmet_config.py`:

```python
# Example: Modifying CSP directives for production
PRODUCTION_CSP_DIRECTIVES = {
    "default-src": ["'self'"],
    "script-src": ["'self'"],
    "style-src": ["'self'"],
    "img-src": ["'self'", "data:", "https:"],
    "font-src": ["'self'"],
    "connect-src": ["'self'"],
    "frame-ancestors": ["'self'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
}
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
FLASK_ENV=development
NODE_ENV=development
PORT=3000
HTTPS_PORT=3443
CORS_ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173,http://127.0.0.1:3000
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX=1000
SSL_KEY_PATH=./certificates/key.pem
SSL_CERT_PATH=./certificates/cert.pem
```

**Development Characteristics:**
- Higher rate limits for testing
- Localhost origins allowed
- Self-signed certificates acceptable
- Debug mode enabled with auto-reload

### Production Environment

```bash
# .env.production
FLASK_ENV=production
NODE_ENV=production
PORT=80
HTTPS_PORT=443
CORS_ALLOWED_ORIGINS=https://example.com,https://app.example.com
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=100
SSL_KEY_PATH=/etc/ssl/private/server.key
SSL_CERT_PATH=/etc/ssl/certs/server.crt
```

**Production Characteristics:**
- Strict rate limits enforced
- Only production domains allowed
- Valid TLS certificates required
- Debug mode disabled
- Minimal logging (errors only)

### Environment Comparison

| Setting | Development | Production |
|---------|-------------|------------|
| Rate Limit Window | 1 minute | 15 minutes |
| Rate Limit Max | 1000 requests | 100 requests |
| CORS Origins | localhost | Production domains only |
| TLS Certificates | Self-signed | CA-issued |
| Debug Mode | Enabled | Disabled |
| Port | 3000/3443 | 80/443 |

## Troubleshooting

### Common Issues

#### Certificate Errors

**Problem:** `FileNotFoundError` for SSL certificates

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

**Problem:** `OSError: [Errno 98] Address already in use`

**Solution:** Check and kill existing processes:
```bash
lsof -i :3000
kill -9 <PID>
```

### Debug Mode

Enable debug logging:
```bash
FLASK_ENV=development FLASK_DEBUG=1 python -m src.app
```

## License

This project is licensed under the MIT License. See the LICENSE file for details.

---

**Security Note:** Always review and customize security configurations for your specific use case. The default settings provide a strong security baseline but may need adjustment based on your application's requirements.
