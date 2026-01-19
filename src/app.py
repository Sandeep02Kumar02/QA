"""
Flask Application Configuration

This module creates and configures the Flask application instance with the
complete middleware pipeline and route registration. It serves as the central
application setup file that assembles all components into a configured
Flask application.

Middleware Stack (in order of execution):
1. Flask-Talisman - Security headers (equivalent to Helmet.js)
2. Flask-Compress - Response compression (equivalent to compression middleware)
3. Morgan Middleware - HTTP request logging
4. Routes - Application route handlers
5. Error Handlers - Centralized error handling

Security Features (via Flask-Talisman):
- Content-Security-Policy
- X-Content-Type-Options: nosniff
- X-Frame-Options: DENY
- X-XSS-Protection
- Strict-Transport-Security (in production)

Usage:
    # For development
    from src.app import create_app
    app = create_app()
    app.run(port=3000)

    # For production with Gunicorn
    gunicorn -c gunicorn.conf.py 'src.app:create_app()'
"""

import os
from flask import Flask
from flask_talisman import Talisman
from flask_compress import Compress

from src.config import config
from src.routes import register_routes
from src.middlewares.error_middleware import register_error_handlers
from src.middlewares.morgan_middleware import setup_morgan_logging


# Initialize Flask-Compress
compress = Compress()


def create_app() -> Flask:
    """
    Create and configure the Flask application.

    This factory function creates a new Flask application instance and
    configures it with:
    - Security headers (Flask-Talisman, equivalent to Helmet.js)
    - Response compression (Flask-Compress)
    - JSON body parsing (built into Flask)
    - HTTP request logging (Morgan equivalent)
    - Application routes
    - Centralized error handling

    Returns:
        Configured Flask application instance
    """
    # Create Flask application instance
    app = Flask(__name__)

    # Configure Flask
    app.config['JSON_SORT_KEYS'] = False  # Preserve JSON key order
    app.config['MAX_CONTENT_LENGTH'] = 10 * 1024  # 10KB max request size

    # =========================================================================
    # Security Middleware Configuration (Helmet.js Equivalent)
    # =========================================================================

    # Configure Flask-Talisman for security headers
    # This is equivalent to Helmet.js in the Node.js version
    #
    # Security headers set:
    # - Content-Security-Policy: Prevents XSS attacks by controlling resource loading
    # - X-Content-Type-Options: nosniff - Prevents MIME type sniffing
    # - X-Frame-Options: DENY - Prevents clickjacking attacks
    # - X-XSS-Protection: Enables browser XSS filtering
    # - Strict-Transport-Security: Forces HTTPS connections (in production)
    #
    # IMPORTANT: Must be configured first for maximum security coverage

    # Content Security Policy - Allow self and inline styles/scripts for flexibility
    csp = {
        'default-src': "'self'",
        'script-src': "'self'",
        'style-src': "'self' 'unsafe-inline'",
    }

    # Disable force_https to allow HTTP (use reverse proxy for HTTPS in production)
    # Note: In real production, SSL should be handled by nginx/load balancer
    force_https = False

    Talisman(
        app,
        force_https=force_https,
        strict_transport_security=False,  # Disable HSTS (handle at reverse proxy)
        strict_transport_security_max_age=31536000,  # 1 year (if enabled)
        content_security_policy=csp,
        content_security_policy_nonce_in=['script-src'],
        frame_options='DENY',
        session_cookie_secure=False,  # Set to True when behind HTTPS proxy
        session_cookie_http_only=True,
    )

    # =========================================================================
    # Performance Middleware Configuration
    # =========================================================================

    # Configure Flask-Compress for response compression (gzip)
    # This is equivalent to the compression middleware in Node.js
    #
    # Compression Benefits:
    # - Reduces response size by up to 70% for text-based content
    # - Improves page load times and user experience
    # - Reduces bandwidth costs for high-traffic applications
    app.config['COMPRESS_ALGORITHM'] = 'gzip'
    app.config['COMPRESS_LEVEL'] = 6
    app.config['COMPRESS_MIN_SIZE'] = 500  # Only compress responses > 500 bytes
    compress.init_app(app)

    # =========================================================================
    # Logging Middleware Configuration
    # =========================================================================

    # Configure HTTP request logging (Morgan equivalent)
    # Logs HTTP request details including method, URL, status code,
    # response time, and content length
    setup_morgan_logging(app)

    # =========================================================================
    # Application Routes
    # =========================================================================

    # Register all application routes
    # Available Endpoints:
    # - GET / - Hello World response: { "message": "Hello World" }
    # - GET /health - Health check for load balancers and monitoring
    register_routes(app)

    # =========================================================================
    # Error Handling Middleware
    # =========================================================================

    # Register error handlers for consistent error responses
    # This must be done after routes are registered
    register_error_handlers(app)

    return app


# Create application instance for direct imports
# Used by: gunicorn -c gunicorn.conf.py src.app:app
app = create_app()


# Export for module usage
__all__ = ['create_app', 'app']
