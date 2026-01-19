# QA Flask Application

Production-ready Flask Hello World API with comprehensive enterprise features including security headers, response compression, structured logging, and Gunicorn production deployment.

## Features

- **Flask Framework** - Modern Python web framework with routing and middleware support
- **Security Headers** - Flask-Talisman integration (equivalent to Helmet.js)
- **Response Compression** - Flask-Compress for gzip compression
- **Structured Logging** - Python logging with console and file transports
- **HTTP Request Logging** - Morgan-equivalent request logging middleware
- **Gunicorn Deployment** - Production WSGI server with clustering support
- **Environment Configuration** - python-dotenv for environment variable management

## Prerequisites

- Python 3.10 or higher
- pip (Python package manager)
- Gunicorn (for production deployment)

## Installation

### 1. Clone the repository

```bash
git clone <repository-url>
cd qa-flask-app
```

### 2. Create virtual environment

```bash
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

### 4. Create environment file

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

- **Development**: Verbose logging, stack traces in errors, Flask auto-reload
- **Production**: Minimal logging, no stack traces, Gunicorn workers

## Running the Application

### Development Mode

```bash
# Activate virtual environment
source venv/bin/activate

# Run Flask development server
python src/server.py

# Or via module
python -m src.server
```

The development server includes:
- Auto-reload on file changes
- Debug mode with detailed error pages
- Colored console logging

### Production Mode with Gunicorn

```bash
# Activate virtual environment
source venv/bin/activate

# Start with Gunicorn
gunicorn -c gunicorn.conf.py src.app:app

# Or with environment override
NODE_ENV=production gunicorn -c gunicorn.conf.py src.app:app
```

### Gunicorn Commands

| Command | Description |
|---------|-------------|
| `gunicorn -c gunicorn.conf.py src.app:app` | Start application |
| `kill -HUP $(cat gunicorn.pid)` | Zero-downtime reload |
| `kill -TERM $(cat gunicorn.pid)` | Graceful shutdown |
| `tail -f logs/gunicorn-*.log` | View logs |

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
  "timestamp": "2024-01-15T12:00:00.000000"
}
```

## Project Structure

```
qa-flask-app/
├── src/
│   ├── __init__.py           # Package initialization
│   ├── app.py                # Flask application factory
│   ├── server.py             # Server entry point
│   ├── config/
│   │   └── __init__.py       # Configuration module
│   ├── routes/
│   │   ├── __init__.py       # Route aggregator
│   │   └── health_routes.py  # Health check routes
│   ├── middlewares/
│   │   ├── __init__.py       # Middleware package
│   │   ├── error_middleware.py    # Error handling
│   │   └── morgan_middleware.py   # Request logging
│   └── utils/
│       ├── __init__.py       # Utils package
│       └── logger.py         # Python logging utility
├── logs/                     # Log files directory
│   └── .gitkeep
├── venv/                     # Virtual environment (not committed)
├── .env                      # Environment variables (not committed)
├── .env.example              # Environment template
├── .gitignore                # Git ignore rules
├── gunicorn.conf.py          # Gunicorn configuration
├── requirements.txt          # Python dependencies
└── README.md                 # This file
```

## Middleware Stack

The application uses the following middleware in order:

1. **Flask-Talisman** (Security Headers)
   - Content-Security-Policy
   - X-Content-Type-Options: nosniff
   - X-Frame-Options: DENY
   - X-XSS-Protection
   - Strict-Transport-Security (production only)

2. **Flask-Compress** (Response Compression)
   - gzip compression for responses > 500 bytes
   - Reduces bandwidth by up to 70%

3. **Morgan Middleware** (HTTP Request Logging)
   - Development: Concise colored output
   - Production: Apache combined log format
   - Skips health check endpoints

4. **Error Handlers** (Centralized Error Handling)
   - Consistent JSON error responses
   - Stack traces in development only
   - Error logging with full context

## Log Files

| Log Type | Path | Description |
|----------|------|-------------|
| Combined | `logs/combined.log` | All log levels (production) |
| Errors | `logs/error.log` | Error level only (production) |
| Gunicorn Access | `logs/gunicorn-access.log` | HTTP access logs |
| Gunicorn Error | `logs/gunicorn-error.log` | Gunicorn errors |

## Security Features

- **HTTPS Enforcement** (production only via Flask-Talisman)
- **Security Headers** (CSP, X-Frame-Options, etc.)
- **Request Size Limiting** (10KB max body)
- **No Stack Traces in Production**
- **Environment Variable Validation**

## Testing

```bash
# Test Hello World endpoint
curl http://localhost:3000/

# Test Health Check endpoint
curl http://localhost:3000/health

# Test with verbose output
curl -v http://localhost:3000/
```

## Development

### Adding New Routes

1. Create a new route file in `src/routes/`:

```python
# src/routes/users_routes.py
from flask import Blueprint, jsonify

users_bp = Blueprint('users', __name__)

@users_bp.route('/users', methods=['GET'])
def get_users():
    return jsonify(users=[])
```

2. Register the blueprint in `src/routes/__init__.py`:

```python
from src.routes.users_routes import users_bp

def register_routes(app):
    # ... existing routes ...
    app.register_blueprint(users_bp)
```

### Custom Error Handling

```python
from src.middlewares.error_middleware import AppError

@app.route('/example')
def example():
    raise AppError('Custom error message', status_code=400)
```

## License

MIT

## Author

Created by Blitzy
