"""
Centralized Error Handling Middleware

Provides security-conscious error responses that prevent sensitive information
leakage in production while providing detailed debugging information in development.

Security Features:
- Generic error messages in production to prevent information disclosure
- Full error details logged server-side for debugging
- Handles validation, rate limiting, CORS, and operational errors
- Consistent JSON error response format

Equivalent of Node.js: src/middleware/errorHandler.js
"""

import os
import traceback
from datetime import datetime, timezone
from flask import jsonify, request


def _is_production():
    """Determines if the application is running in production mode."""
    env = os.environ.get('FLASK_ENV') or os.environ.get('NODE_ENV') or 'development'
    return env == 'production'


# HTTP status code to message mapping
HTTP_ERRORS = {
    400: 'Bad Request',
    401: 'Unauthorized',
    403: 'Forbidden',
    404: 'Not Found',
    405: 'Method Not Allowed',
    408: 'Request Timeout',
    409: 'Conflict',
    422: 'Unprocessable Entity',
    429: 'Too Many Requests',
    500: 'Internal Server Error',
    502: 'Bad Gateway',
    503: 'Service Unavailable',
}


def format_error_response(error, status_code, req_path=None, req_method=None):
    """
    Formats the error response based on error type and environment.

    Args:
        error: The error/exception object.
        status_code (int): HTTP status code.
        req_path (str): Request path.
        req_method (str): HTTP method.

    Returns:
        dict: Formatted error response dictionary.
    """
    base_response = {
        'success': False,
        'message': 'An unexpected error occurred',
        'timestamp': datetime.now(timezone.utc).isoformat().replace('+00:00', 'Z'),
        'path': req_path or (request.path if request else '/'),
        'method': req_method or (request.method if request else 'UNKNOWN'),
    }

    error_message = str(error) if error else 'An unexpected error occurred'

    # Handle validation errors
    if hasattr(error, 'errors') and isinstance(getattr(error, 'errors', None), list):
        base_response['message'] = error_message or 'Validation failed'
        base_response['errors'] = error.errors
        return base_response

    # Handle rate limit errors
    if status_code == 429:
        base_response['message'] = error_message or 'Too many requests'
        base_response['error'] = 'RATE_LIMIT_EXCEEDED'
        return base_response

    # Handle CORS errors
    if error_message and 'cors' in error_message.lower():
        base_response['message'] = 'Cross-Origin Request Blocked'
        base_response['error'] = 'CORS_ERROR'
        return base_response

    # Handle operational / known errors
    if hasattr(error, 'is_operational') and error.is_operational:
        base_response['message'] = error_message
        base_response['error'] = getattr(error, 'code', 'OPERATIONAL_ERROR')
        return base_response

    # Handle specific HTTP errors
    if status_code in HTTP_ERRORS:
        if _is_production():
            base_response['message'] = HTTP_ERRORS.get(status_code, 'An error occurred')
        else:
            base_response['message'] = error_message or HTTP_ERRORS.get(status_code, 'An error occurred')
        base_response['error'] = getattr(error, 'code', None) or f'HTTP_{status_code}'
        return base_response

    # In development, include more details
    if not _is_production():
        base_response['message'] = error_message or 'An unexpected error occurred'
        base_response['error'] = type(error).__name__ if error else 'Error'
        base_response['stack'] = traceback.format_exc()
        return base_response

    # Default production error response (sanitized)
    return base_response


def log_error(error, req_path=None, req_method=None):
    """
    Logs error details for debugging and security auditing.

    Args:
        error: The error/exception object.
        req_path (str): Request path.
        req_method (str): HTTP method.
    """
    import json
    error_log = {
        'timestamp': datetime.now(timezone.utc).isoformat().replace('+00:00', 'Z'),
        'error': {
            'name': type(error).__name__ if error else 'UnknownError',
            'message': str(error) if error else '',
            'stack': traceback.format_exc(),
        },
        'request': {
            'method': req_method or (request.method if request else 'UNKNOWN'),
            'url': req_path or (request.url if request else ''),
            'path': req_path or (request.path if request else ''),
            'ip': request.remote_addr if request else None,
            'userAgent': request.headers.get('User-Agent') if request else None,
            'contentType': request.content_type if request else None,
            'origin': request.headers.get('Origin') if request else None,
        },
    }
    print(f"[ERROR] {json.dumps(error_log, indent=2)}")


class OperationalError(Exception):
    """
    Custom exception for operational/known errors with status code.

    Equivalent of Node.js: createError() function in errorHandler.js
    """

    def __init__(self, status_code, message, code=None):
        """
        Args:
            status_code (int): HTTP status code.
            message (str): Error message.
            code (str, optional): Error code identifier.
        """
        super().__init__(message)
        self.status_code = status_code
        self.is_operational = True
        self.code = code


def create_error(status_code, message, code=None):
    """
    Creates an operational error with status code.

    Args:
        status_code (int): HTTP status code.
        message (str): Error message.
        code (str, optional): Optional error code.

    Returns:
        OperationalError: Error object with status and is_operational flag.
    """
    return OperationalError(status_code, message, code)


def register_error_handlers(app):
    """
    Registers centralized error handlers on the Flask application.

    This function sets up error handlers for common HTTP error codes
    and a catch-all exception handler.

    Args:
        app: The Flask application instance.
    """

    @app.errorhandler(404)
    def not_found_handler(error):
        """Handle 404 Not Found errors."""
        log_error(error)
        response = format_error_response(
            error,
            404,
            req_path=request.path,
            req_method=request.method,
        )
        response['message'] = f"Route not found: {request.method} {request.url}"
        response['error'] = 'OPERATIONAL_ERROR'
        resp = jsonify(response)
        resp.status_code = 404
        resp.headers['Content-Type'] = 'application/json'
        return resp

    @app.errorhandler(405)
    def method_not_allowed_handler(error):
        """Handle 405 Method Not Allowed errors."""
        log_error(error)
        response = format_error_response(error, 405)
        resp = jsonify(response)
        resp.status_code = 405
        resp.headers['Content-Type'] = 'application/json'
        return resp

    @app.errorhandler(429)
    def rate_limit_handler(error):
        """Handle 429 Too Many Requests (rate limit exceeded)."""
        log_error(error)
        response = format_error_response(error, 429)
        resp = jsonify(response)
        resp.status_code = 429
        resp.headers['Content-Type'] = 'application/json'
        return resp

    @app.errorhandler(500)
    def internal_error_handler(error):
        """Handle 500 Internal Server errors."""
        log_error(error)
        status_code = 500
        if _is_production():
            status_code = 500
        response = format_error_response(error, status_code)
        resp = jsonify(response)
        resp.status_code = status_code
        resp.headers['Content-Type'] = 'application/json'
        return resp

    @app.errorhandler(OperationalError)
    def operational_error_handler(error):
        """Handle custom OperationalError instances."""
        log_error(error)
        status_code = error.status_code if hasattr(error, 'status_code') else 500
        response = format_error_response(error, status_code)
        resp = jsonify(response)
        resp.status_code = status_code
        resp.headers['Content-Type'] = 'application/json'
        return resp

    @app.errorhandler(Exception)
    def generic_exception_handler(error):
        """Catch-all handler for unhandled exceptions."""
        log_error(error)
        status_code = getattr(error, 'status_code', getattr(error, 'code', 500))
        if not isinstance(status_code, int) or status_code < 100 or status_code > 599:
            status_code = 500
        if _is_production() and status_code >= 500:
            status_code = 500
        response = format_error_response(error, status_code)
        resp = jsonify(response)
        resp.status_code = status_code
        resp.headers['Content-Type'] = 'application/json'
        return resp
