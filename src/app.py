"""
Secure Flask API — Main Application Entry Point

This is the main entry point for the secure Flask API application.
Implements comprehensive security middleware stack following OWASP guidelines
and security best practices.

Security Middleware Stack Order:
1. Rate Limiting — IP-based throttling to prevent DoS and brute force attacks
2. CORS — Cross-Origin Resource Sharing with configurable origin whitelist
3. Security Headers — Helmet-equivalent comprehensive HTTP security headers
4. Body Parsing — JSON request body parsing with limits
5. Routes — API route handlers
6. Error Handler — Centralized security-conscious error handling

Equivalent of Node.js: src/index.js
"""

import os
import signal
import sys
from datetime import datetime, timezone

from flask import Flask, request, jsonify

from src.config.cors_config import origin_validator
from src.config.helmet_config import get_security_headers
from src.config.ssl_config import has_ssl_credentials, get_ssl_context
from src.middleware.error_handler import register_error_handlers
from src.middleware.rate_limiter import limiter, init_limiter
from src.routes.routes import api_bp


def create_app(testing=False):
    """
    Flask application factory.

    Creates and configures the Flask application with the full security
    middleware stack.

    Args:
        testing (bool): If True, disables rate limiting for test mode.

    Returns:
        Flask: Configured Flask application instance.
    """
    flask_app = Flask(__name__)

    # Disable strict slashes globally so /api/health and /api/health/ both work
    flask_app.url_map.strict_slashes = False

    # ============================================
    # CONFIGURATION
    # ============================================
    env = os.environ.get('FLASK_ENV') or os.environ.get('NODE_ENV') or 'development'
    flask_app.config['ENV'] = env
    flask_app.config['TESTING'] = testing
    flask_app.config['MAX_CONTENT_LENGTH'] = 100 * 1024  # 100KB body limit

    # Disable the default Flask JSON key sorting for consistent response formatting
    flask_app.json.sort_keys = False

    # ============================================
    # STEP 1: RATE LIMITING
    # ============================================
    if not testing:
        init_limiter(flask_app)

    # ============================================
    # STEP 2: CORS MIDDLEWARE
    # ============================================
    # We handle CORS entirely via after_request hooks to replicate the
    # dynamic origin validator from the Node.js cors middleware. This ensures
    # blocked origins never receive Access-Control-Allow-Origin headers.
    # flask-cors is NOT used here because its after_request handler runs after
    # ours and would re-add CORS headers for blocked origins.

    # Handle OPTIONS preflight requests at the application level
    @flask_app.before_request
    def handle_preflight():
        """Handles CORS preflight OPTIONS requests."""
        if request.method == 'OPTIONS':
            origin = request.headers.get('Origin')
            if origin and origin_validator(origin):
                response = flask_app.make_default_options_response()
                response.headers['Access-Control-Allow-Origin'] = origin
                response.headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, PATCH, OPTIONS'
                response.headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization'
                response.headers['Access-Control-Allow-Credentials'] = 'true'
                response.headers['Access-Control-Max-Age'] = '86400'
                return response

    # ============================================
    # STEP 3: SECURITY HEADERS + CORS (after_request)
    # ============================================
    @flask_app.after_request
    def apply_headers(response):
        """
        Applies security headers and CORS headers to every response.
        Security headers replicate helmet.js behavior.
        CORS headers replicate the Node.js cors middleware origin validation.
        """
        # --- Security headers ---
        headers = get_security_headers()
        for header_name, header_value in headers.items():
            response.headers[header_name] = header_value

        # Remove X-Powered-By header (Flask doesn't set it by default,
        # but ensure it's absent)
        response.headers.pop('X-Powered-By', None)
        response.headers.pop('Server', None)

        # --- CORS origin validation ---
        origin = request.headers.get('Origin')
        if origin:
            if origin_validator(origin):
                response.headers['Access-Control-Allow-Origin'] = origin
                response.headers['Access-Control-Allow-Credentials'] = 'true'
                response.headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, PATCH, OPTIONS'
                response.headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization'
                response.headers['Access-Control-Max-Age'] = '86400'
            else:
                # Remove CORS headers for disallowed origins
                response.headers.pop('Access-Control-Allow-Origin', None)
                response.headers.pop('Access-Control-Allow-Credentials', None)
                response.headers.pop('Access-Control-Allow-Methods', None)
                response.headers.pop('Access-Control-Allow-Headers', None)
                response.headers.pop('Access-Control-Max-Age', None)

        return response

    # ============================================
    # STEP 5: API ROUTES
    # ============================================
    flask_app.register_blueprint(api_bp, url_prefix='/api')

    # ============================================
    # STEP 6: ERROR HANDLERS
    # ============================================
    register_error_handlers(flask_app)

    return flask_app


# Create the application instance for import by tests and WSGI servers
app = create_app()


def start_server():
    """
    Main server startup function.

    Starts HTTP server and optionally HTTPS server if credentials are available.
    """
    port = int(os.environ.get('PORT', 3000))
    env = os.environ.get('FLASK_ENV') or os.environ.get('NODE_ENV') or 'development'
    is_prod = env == 'production'

    print('=' * 50)
    print('Secure Flask API Starting...')
    print('=' * 50)

    print(f'Server Configuration:')
    print(f'  Environment: {env}')
    print(f'  HTTP Port: {port}')
    print(f'  HTTPS: {"available" if has_ssl_credentials() else "disabled"}')
    print('=' * 50)
    print('Security Features Enabled:')
    print('  ✓ Rate Limiting (flask-limiter)')
    print('  ✓ CORS (flask-cors)')
    print('  ✓ Security Headers (Helmet-equivalent)')
    print('  ✓ Input Validation (custom validators)')
    ssl_status = '✓' if has_ssl_credentials() else '✗'
    print(f'  {ssl_status} HTTPS/TLS Encryption')
    print('=' * 50)

    ssl_context = get_ssl_context()
    debug_mode = not is_prod

    app.run(
        host='0.0.0.0',
        port=port,
        debug=debug_mode,
        ssl_context=ssl_context,
    )


if __name__ == '__main__':
    start_server()
