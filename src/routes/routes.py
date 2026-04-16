"""
Main Route Aggregator Module

Central routing hub that imports and mounts all route blueprints for the
secure Flask API. Organizes routes and exports the combined blueprint
for use in the main application.

Route Structure:
- GET /api           — Root API information and endpoint discovery
- GET /api/greeting  — Good evening greeting message
- GET /api/health    — Health check routes (mounted sub-blueprint)

Equivalent of Node.js: src/routes/index.js
"""

import os
from datetime import datetime, timezone
from flask import Blueprint, jsonify

from src.routes.health_routes import health_bp

# Create the main API Blueprint — mounted at /api in the main app
api_bp = Blueprint('api', __name__)


@api_bp.route('/', methods=['GET'])
def api_root():
    """
    Root API Information Endpoint

    Returns basic API information and available endpoints.
    Useful for API discovery, documentation purposes, and client configuration.

    Route: GET /api
    Returns:
        JSON response with API info and endpoints listing.
    """
    version = os.environ.get('APP_VERSION', '1.0.0')
    return jsonify({
        'success': True,
        'message': 'Secure Express API',
        'version': version,
        'timestamp': datetime.now(timezone.utc).isoformat().replace('+00:00', 'Z'),
        'endpoints': {
            'greeting': '/api/greeting',
            'health': '/api/health',
            'healthReady': '/api/health/ready',
            'healthLive': '/api/health/live',
            'healthInfo': '/api/health/info',
        },
    }), 200


@api_bp.route('/greeting', methods=['GET'])
def greeting():
    """
    GET /greeting — Good Evening Greeting Endpoint

    Returns a friendly greeting message for API clients.
    Follows the same response format as other API endpoints.

    Route: GET /api/greeting
    Returns:
        JSON response with success, message, and timestamp.
    """
    return jsonify({
        'success': True,
        'message': 'Good evening',
        'timestamp': datetime.now(timezone.utc).isoformat().replace('+00:00', 'Z'),
    }), 200


# Register the health sub-blueprint under /health
api_bp.register_blueprint(health_bp, url_prefix='/health')
