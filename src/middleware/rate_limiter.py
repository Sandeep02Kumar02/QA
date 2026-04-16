"""
Rate Limiting Middleware Factory

Provides preconfigured rate limiters for different endpoint types to protect
API endpoints from DoS and brute force attacks using Flask-Limiter.

Security Features:
- IP-based request throttling
- HTTP 429 responses when limits exceeded
- Multiple limiter profiles for different security requirements

Equivalent of Node.js: src/middleware/rateLimiter.js
"""

from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
from src.config.rate_limit_config import (
    get_general_rate_limit_string,
    get_auth_rate_limit_string,
    get_public_rate_limit_string,
)


def create_limiter(app=None):
    """
    Creates and configures the Flask-Limiter instance.

    Args:
        app: The Flask application instance (optional, can call init_app later).

    Returns:
        Limiter: Configured Flask-Limiter instance.
    """
    limiter = Limiter(
        key_func=get_remote_address,
        default_limits=[get_general_rate_limit_string()],
        storage_uri="memory://",
        strategy="fixed-window",
    )
    if app is not None:
        limiter.init_app(app)
    return limiter


# Module-level limiter instance — initialized without app.
# Call init_limiter(app) to bind it to a Flask application.
limiter = Limiter(
    key_func=get_remote_address,
    default_limits=[get_general_rate_limit_string()],
    storage_uri="memory://",
    strategy="fixed-window",
)


def init_limiter(app):
    """
    Initializes the module-level limiter with a Flask application.

    Args:
        app: The Flask application instance.
    """
    limiter.init_app(app)


def get_general_limiter_decorator():
    """
    Returns the general rate limit decorator string.

    Returns:
        str: Rate limit string for general endpoints.
    """
    return get_general_rate_limit_string()


def get_auth_limiter_decorator():
    """
    Returns the auth rate limit decorator string.

    Returns:
        str: Rate limit string for auth endpoints.
    """
    return get_auth_rate_limit_string()


def get_public_limiter_decorator():
    """
    Returns the public rate limit decorator string.

    Returns:
        str: Rate limit string for public endpoints.
    """
    return get_public_rate_limit_string()
