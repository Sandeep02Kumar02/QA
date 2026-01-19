"""
Health Routes Module

Flask Blueprint defining health check and Hello World endpoint routes.
This module provides two critical endpoints:

1. GET / - Hello World endpoint for backward API compatibility
2. GET /health - Health check endpoint for load balancer compatibility and monitoring

Response time requirement: < 100ms

Usage:
    from flask import Flask
    from src.routes.health_routes import health_bp

    app = Flask(__name__)
    app.register_blueprint(health_bp)
"""

from datetime import datetime
from flask import Blueprint, jsonify


# Create Blueprint for health-related routes
# No URL prefix since these routes should be at root level
health_bp = Blueprint('health', __name__)


@health_bp.route('/', methods=['GET'])
def hello_world():
    """
    GET / - Hello World Endpoint

    Returns a simple Hello World message for backward API compatibility.
    This endpoint preserves the original specification's response format
    to ensure existing clients continue to work without modification.

    Response time requirement: < 100ms

    Returns:
        JSON response: { "message": "Hello World" }

    Example:
        $ curl http://localhost:3000/
        {"message": "Hello World"}
    """
    # CRITICAL: Response must be exactly { "message": "Hello World" }
    # for backward API compatibility per Section 0.8.1
    return jsonify(message='Hello World')


@health_bp.route('/health', methods=['GET'])
def health_check():
    """
    GET /health - Health Check Endpoint

    Returns health status information for load balancer compatibility and monitoring.
    This endpoint allows load balancers and monitoring systems to verify the
    application is running and responsive.

    The response includes:
    - status: Current health status ('ok' when healthy)
    - timestamp: ISO 8601 formatted timestamp of the health check

    Response time requirement: < 100ms

    Returns:
        JSON response: { "status": "ok", "timestamp": "2024-01-15T12:00:00.000Z" }

    Example:
        $ curl http://localhost:3000/health
        {"status": "ok", "timestamp": "2024-01-15T12:00:00.000000"}
    """
    # Return 200 OK status with JSON body for load balancer health checks
    # per Section 0.3.2 requirements
    return jsonify(
        status='ok',
        timestamp=datetime.utcnow().isoformat()
    ), 200


# Export for module usage
__all__ = ['health_bp']
