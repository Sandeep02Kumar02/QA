"""
Middleware modules for the Flask application.

This package contains middleware modules including:
- morgan_middleware: HTTP request logging (Morgan equivalent)
- error_middleware: Centralized error handling

Usage:
    from src.middlewares.morgan_middleware import MorganMiddleware
    from src.middlewares.error_middleware import register_error_handlers

    # Register middleware with Flask app
    app.wsgi_app = MorganMiddleware(app.wsgi_app)
    register_error_handlers(app)
"""

from src.middlewares.morgan_middleware import MorganMiddleware
from src.middlewares.error_middleware import register_error_handlers

__all__ = ['MorganMiddleware', 'register_error_handlers']
