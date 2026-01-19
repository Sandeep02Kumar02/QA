"""
Route Aggregator Module

Central entry point for all application routes. This module creates a Flask Blueprint
that aggregates all route modules, allowing app.py to import a single module
that contains all route definitions.

Route Structure:
- GET / → Hello World (from health_routes.py)
- GET /health → Health check (from health_routes.py)

Adding New Routes:
1. Create a new route file (e.g., users_routes.py)
2. Create a Blueprint in that file
3. Import and register it in this file

Usage in app.py:
    from src.routes import register_routes

    register_routes(app)
"""

from flask import Flask

from src.routes.health_routes import health_bp


def register_routes(app: Flask) -> None:
    """
    Register all application routes with the Flask app.

    This function serves as the central aggregator for all route blueprints.
    It imports and registers all individual route modules.

    Available Endpoints after registration:
    - GET / → Hello World response: { "message": "Hello World" }
    - GET /health → Health check for load balancers and monitoring

    Route modules can be extended by adding new route files to src/routes/
    and registering them in this function.

    Args:
        app: Flask application instance
    """
    # Register health routes at root path
    # This includes:
    # - GET / → Hello World response (backward API compatibility per Section 0.8.1)
    # - GET /health → Health check response for load balancers and monitoring
    app.register_blueprint(health_bp)

    # Additional route blueprints can be registered here:
    #
    # Example: Adding user routes
    # from src.routes.users_routes import users_bp
    # app.register_blueprint(users_bp, url_prefix='/users')
    #
    # Example: Adding API versioned routes
    # from src.routes.v1 import v1_bp
    # app.register_blueprint(v1_bp, url_prefix='/api/v1')


# Export for module usage
__all__ = ['register_routes', 'health_bp']
