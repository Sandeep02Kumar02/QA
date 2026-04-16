"""
Health Check Routes Module

Provides endpoints for monitoring application health, readiness, and liveness.
Used by container orchestration systems (Kubernetes, Docker) and monitoring tools.

Security Features:
- Public rate limiting (more permissive for monitoring systems)
- No sensitive information exposure
- Lightweight responses for fast probe resolution

Endpoints:
- GET /          — Basic health check
- GET /ready     — Readiness probe
- GET /live      — Liveness probe
- GET /info      — Application information

Equivalent of Node.js: src/routes/health.routes.js
"""

import os
import time
from datetime import datetime, timezone
from flask import Blueprint, jsonify

# Application start time — used to calculate uptime
_start_time = time.time()

# Application version from environment or default
APP_VERSION = os.environ.get('APP_VERSION', '1.0.0')

# Create the health Blueprint — mounted at /api/health in the main app
health_bp = Blueprint('health', __name__)


@health_bp.route('/', methods=['GET'])
def basic_health():
    """
    GET / — Basic Health Check

    Returns basic health status of the application.
    Use this for simple 'is it running?' checks.

    Returns:
        JSON response with status and timestamp.
    """
    return jsonify({
        'status': 'healthy',
        'timestamp': datetime.now(timezone.utc).isoformat().replace('+00:00', 'Z'),
    }), 200


@health_bp.route('/ready', methods=['GET'])
def readiness_probe():
    """
    GET /ready — Readiness Probe

    Indicates whether the application is ready to receive traffic.
    Used by Kubernetes readinessProbe and load balancers.

    Returns:
        JSON response with readiness status and checks.
    """
    checks = {
        'server': 'ok',
        # Add more checks as needed:
        # 'database': check_database_connection(),
        # 'cache': check_cache_connection(),
    }

    all_checks_pass = all(status == 'ok' for status in checks.values())

    if all_checks_pass:
        return jsonify({
            'status': 'ready',
            'timestamp': datetime.now(timezone.utc).isoformat().replace('+00:00', 'Z'),
            'checks': checks,
        }), 200
    else:
        return jsonify({
            'status': 'not_ready',
            'timestamp': datetime.now(timezone.utc).isoformat().replace('+00:00', 'Z'),
            'checks': checks,
        }), 503


@health_bp.route('/live', methods=['GET'])
def liveness_probe():
    """
    GET /live — Liveness Probe

    Indicates whether the application is alive (not deadlocked).
    Used by Kubernetes livenessProbe to detect and restart unhealthy containers.

    Returns:
        JSON response with liveness status, timestamp, and uptime.
    """
    uptime = time.time() - _start_time
    return jsonify({
        'status': 'alive',
        'timestamp': datetime.now(timezone.utc).isoformat().replace('+00:00', 'Z'),
        'uptime': round(uptime, 2),
    }), 200


@health_bp.route('/info', methods=['GET'])
def app_info():
    """
    GET /info — Application Information

    Returns non-sensitive application metadata.
    Useful for deployment verification and debugging.

    Returns:
        JSON response with app info including version, environment, and uptime.
    """
    import sys
    env = os.environ.get('FLASK_ENV') or os.environ.get('NODE_ENV') or 'development'
    uptime = time.time() - _start_time
    return jsonify({
        'status': 'healthy',
        'timestamp': datetime.now(timezone.utc).isoformat().replace('+00:00', 'Z'),
        'version': APP_VERSION,
        'environment': env,
        'uptime': round(uptime, 2),
        'pythonVersion': sys.version,
    }), 200
