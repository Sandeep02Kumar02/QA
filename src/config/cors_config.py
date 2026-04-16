"""
CORS Configuration Module

Provides Cross-Origin Resource Sharing (CORS) configuration for the Flask
application. Implements environment-aware origin validation, configurable
allowed methods, headers, and preflight caching.

Security Features:
- Environment-configurable origin whitelist via CORS_ALLOWED_ORIGINS
- Strict origin validation in production
- Flexible localhost support in development
- Credentials support for authenticated requests
- Preflight request caching for performance

Equivalent of Node.js: src/config/cors.config.js
"""

import os
import re


def is_development():
    """
    Determines if the current environment is development mode.
    Checks FLASK_ENV / NODE_ENV environment variable, defaulting to development.

    Returns:
        bool: True if running in development mode.
    """
    env = os.environ.get('FLASK_ENV') or os.environ.get('NODE_ENV') or 'development'
    return env != 'production'


# Default allowed origins for development environment.
# These origins are permitted when CORS_ALLOWED_ORIGINS is not configured
# and the application is running in development mode.
DEFAULT_DEV_ORIGINS = [
    'http://localhost:3000',
    'http://localhost:5173',
    'http://localhost:5174',
    'http://localhost:8080',
    'http://127.0.0.1:3000',
    'http://127.0.0.1:5173',
    'http://127.0.0.1:5174',
    'http://127.0.0.1:8080',
]


def parse_allowed_origins():
    """
    Parses the CORS_ALLOWED_ORIGINS environment variable into a list of allowed origins.
    The environment variable should contain a comma-separated list of origins.

    Returns:
        list[str]: List of allowed origin URLs, trimmed of whitespace.
    """
    env_origins = os.environ.get('CORS_ALLOWED_ORIGINS', '')
    if not env_origins or not env_origins.strip():
        return []
    return [origin.strip() for origin in env_origins.split(',') if origin.strip()]


def get_allowed_origins():
    """
    Gets the complete list of allowed origins based on environment and configuration.

    In development mode:
    - Returns configured origins plus default development origins
    - Allows localhost and 127.0.0.1 on common development ports

    In production mode:
    - Returns only explicitly configured origins from CORS_ALLOWED_ORIGINS
    - Empty configuration results in blocking all cross-origin requests

    Returns:
        list[str]: List of all allowed origin URLs.
    """
    configured_origins = parse_allowed_origins()
    if is_development():
        all_origins = list(set(configured_origins + DEFAULT_DEV_ORIGINS))
        return all_origins
    return configured_origins


def origin_validator(origin):
    """
    Origin validation function for CORS.

    Validation Logic:
    1. Requests without an origin header (same-origin, server-to-server, etc.)
       are allowed by default for API usability
    2. Origins in the whitelist are allowed
    3. In development, any localhost origin is allowed
    4. All other origins are rejected

    Args:
        origin (str or None): The origin of the incoming request.

    Returns:
        bool: True if the origin is allowed, False otherwise.
    """
    allowed_origins = get_allowed_origins()

    # Allow requests with no origin (same-origin, non-browser clients)
    if not origin:
        return True

    # Check if origin is in the allowed list
    if origin in allowed_origins:
        return True

    # In development mode, also allow any localhost origin
    if is_development():
        localhost_pattern = re.compile(r'^https?://(localhost|127\.0\.0\.1)(:\d+)?$')
        if localhost_pattern.match(origin):
            return True

    # Origin not in whitelist — reject
    return False


def get_cors_options():
    """
    Returns the CORS middleware configuration options for flask-cors.

    Returns:
        dict: CORS configuration dictionary for flask-cors.
    """
    return {
        'origins': _build_origins_list,
        'methods': ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
        'allow_headers': ['Content-Type', 'Authorization'],
        'supports_credentials': True,
        'max_age': 86400,
    }


def _build_origins_list():
    """
    Build the origins list for flask-cors based on current environment.

    Returns:
        list[str]: List of allowed origin URL strings.
    """
    allowed = get_allowed_origins()
    if is_development():
        # Add regex pattern for any localhost/127.0.0.1 in dev
        return allowed
    return allowed


# Exported for convenience — mirrors the Node.js exports
get_configured_origins = get_allowed_origins
