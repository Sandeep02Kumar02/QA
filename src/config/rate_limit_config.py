"""
Rate Limiting Configuration Module

Provides configuration for Flask-Limiter to protect API endpoints
from brute force attacks, DoS attacks, and abuse.

Security Features:
- Environment-aware defaults (development vs production)
- Multiple rate limit profiles for different endpoint types
- Custom rate limit message responses

Equivalent of Node.js: src/config/rateLimit.config.js
"""

import os


def _is_development():
    """Determines if the application is running in development mode."""
    env = os.environ.get('FLASK_ENV') or os.environ.get('NODE_ENV') or 'development'
    return env == 'development'


def get_window_ms():
    """
    Parses window duration from environment variable.
    Falls back to default based on environment.

    Returns:
        int: Window duration in milliseconds.
    """
    env_value = os.environ.get('RATE_LIMIT_WINDOW_MS')
    if env_value:
        try:
            parsed = int(env_value)
            if parsed > 0:
                return parsed
        except (ValueError, TypeError):
            pass
    # Default: 1 minute in dev, 15 minutes in production
    return 60 * 1000 if _is_development() else 15 * 60 * 1000


def get_limit():
    """
    Parses request limit from environment variable.
    Falls back to default based on environment.

    Returns:
        int: Maximum requests per window.
    """
    env_value = os.environ.get('RATE_LIMIT_MAX')
    if env_value:
        try:
            parsed = int(env_value)
            if parsed > 0:
                return parsed
        except (ValueError, TypeError):
            pass
    # Default: 1000 in dev, 100 in production
    return 1000 if _is_development() else 100


def get_general_rate_limit_string():
    """
    Returns the Flask-Limiter rate limit string for the general limiter.

    Returns:
        str: Rate limit string, e.g. '1000 per 1 minute' or '100 per 15 minutes'.
    """
    limit = get_limit()
    window_ms = get_window_ms()
    window_seconds = window_ms // 1000
    if window_seconds >= 60:
        window_minutes = window_seconds // 60
        return f"{limit} per {window_minutes} minute{'s' if window_minutes > 1 else ''}"
    return f"{limit} per {window_seconds} second{'s' if window_seconds > 1 else ''}"


def get_auth_rate_limit_string():
    """
    Returns the Flask-Limiter rate limit string for authentication endpoints.
    Stricter: 5 requests per 15-minute window in production, 50 in development.

    Returns:
        str: Rate limit string for auth endpoints.
    """
    limit = 50 if _is_development() else 5
    return f"{limit} per 15 minutes"


def get_public_rate_limit_string():
    """
    Returns the Flask-Limiter rate limit string for public endpoints.
    Moderate: 30 requests per minute in production, 300 in development.

    Returns:
        str: Rate limit string for public endpoints.
    """
    limit = 300 if _is_development() else 30
    return f"{limit} per 1 minute"


def create_rate_limit_message(limit_type='general'):
    """
    Creates a standardized rate limit message response.

    Args:
        limit_type (str): The type of rate limiter (general, auth, public).

    Returns:
        dict: Message dictionary for rate limit responses.
    """
    messages = {
        'general': {
            'success': False,
            'message': 'Too many requests, please try again later.',
            'error': 'RATE_LIMIT_EXCEEDED',
            'type': 'general',
            'retryAfter': 'See Retry-After header for wait time in seconds',
        },
        'authentication': {
            'success': False,
            'message': 'Too many authentication attempts. Please try again later.',
            'error': 'AUTH_RATE_LIMIT_EXCEEDED',
            'type': 'authentication',
            'retryAfter': 'See Retry-After header for wait time in seconds',
            'suggestion': 'If you forgot your password, please use the password reset feature.',
        },
        'public': {
            'success': False,
            'message': 'Too many requests from this IP. Please slow down.',
            'error': 'PUBLIC_RATE_LIMIT_EXCEEDED',
            'type': 'public',
            'retryAfter': 'See Retry-After header for wait time in seconds',
        },
    }
    return messages.get(limit_type, messages['general'])
