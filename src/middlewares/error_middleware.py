"""
Centralized Error Handling Middleware

This module provides centralized error handling for the Flask application,
ensuring consistent error responses and proper error logging throughout the API.

Error Response Format:
{
    "status": "error",
    "statusCode": 500,
    "message": "Error description",
    "stack": "Error stack trace..."  # Only included in development environment
}

Components:
1. register_error_handlers - Registers all error handlers with Flask app
2. Custom exception classes for specific HTTP errors

Usage:
    from flask import Flask
    from src.middlewares.error_middleware import register_error_handlers

    app = Flask(__name__)
    register_error_handlers(app)
"""

import os
import traceback
from typing import Any
from flask import Flask, jsonify, request
from werkzeug.exceptions import HTTPException

from src.utils.logger import logger


class AppError(Exception):
    """
    Custom application error class.

    Allows setting a custom status code and message for API errors.

    Attributes:
        message: Error message
        status_code: HTTP status code (default: 500)
    """

    def __init__(self, message: str, status_code: int = 500):
        """
        Initialize the application error.

        Args:
            message: Error message
            status_code: HTTP status code (default: 500)
        """
        super().__init__(message)
        self.message = message
        self.status_code = status_code


def register_error_handlers(app: Flask) -> None:
    """
    Register all error handlers with the Flask application.

    This function registers handlers for:
    - Custom AppError exceptions
    - Werkzeug HTTP exceptions (404, 405, etc.)
    - Unhandled exceptions (500 Internal Server Error)

    Error responses follow a consistent JSON format:
    {
        "status": "error",
        "statusCode": <http_status_code>,
        "message": "<error_message>",
        "stack": "<stack_trace>"  # Only in development
    }

    Args:
        app: Flask application instance
    """
    is_development = os.environ.get('NODE_ENV', 'development').lower() == 'development'

    @app.errorhandler(AppError)
    def handle_app_error(error: AppError) -> tuple[Any, int]:
        """
        Handle custom AppError exceptions.

        Args:
            error: The AppError exception

        Returns:
            Tuple of (response, status_code)
        """
        return _format_error_response(
            message=error.message,
            status_code=error.status_code,
            is_development=is_development,
            exception=error
        )

    @app.errorhandler(HTTPException)
    def handle_http_exception(error: HTTPException) -> tuple[Any, int]:
        """
        Handle Werkzeug HTTP exceptions (404, 405, etc.).

        Args:
            error: The HTTPException

        Returns:
            Tuple of (response, status_code)
        """
        # Special handling for 404 to include the requested URL
        if error.code == 404:
            message = f'Not Found - {request.path}'
        else:
            message = error.description or str(error)

        return _format_error_response(
            message=message,
            status_code=error.code or 500,
            is_development=is_development,
            exception=error
        )

    @app.errorhandler(Exception)
    def handle_exception(error: Exception) -> tuple[Any, int]:
        """
        Handle all unhandled exceptions as 500 Internal Server Error.

        Args:
            error: The unhandled exception

        Returns:
            Tuple of (response, status_code)
        """
        return _format_error_response(
            message=str(error) or 'Internal Server Error',
            status_code=500,
            is_development=is_development,
            exception=error
        )


def _format_error_response(
    message: str,
    status_code: int,
    is_development: bool,
    exception: Exception
) -> tuple[Any, int]:
    """
    Format a consistent error response.

    Logs the error and returns a JSON response with:
    - status: Always "error"
    - statusCode: HTTP status code
    - message: Error description
    - stack: Stack trace (development only)

    Args:
        message: Error message
        status_code: HTTP status code
        is_development: Whether running in development mode
        exception: The original exception

    Returns:
        Tuple of (JSON response, status_code)
    """
    # Get stack trace
    stack_trace = traceback.format_exc()

    # Log the error with full context
    logger.error('Request error occurred', extra={
        'method': request.method if request else 'UNKNOWN',
        'url': request.url if request else 'UNKNOWN',
        'statusCode': status_code,
        'message': message,
        'stack': stack_trace,
        'body': request.get_json(silent=True) if request and request.method != 'GET' else None,
        'query': dict(request.args) if request and request.args else None,
        'userAgent': request.headers.get('User-Agent') if request else None,
    })

    # Build the error response
    error_response = {
        'status': 'error',
        'statusCode': status_code,
        'message': message,
    }

    # Include stack trace only in development environment
    if is_development:
        error_response['stack'] = stack_trace

    return jsonify(error_response), status_code


def not_found_handler() -> tuple[Any, int]:
    """
    Handle 404 Not Found errors.

    This can be used as a catch-all route if needed.

    Returns:
        Tuple of (JSON response, 404)
    """
    is_development = os.environ.get('NODE_ENV', 'development').lower() == 'development'

    return _format_error_response(
        message=f'Not Found - {request.path}',
        status_code=404,
        is_development=is_development,
        exception=Exception(f'Not Found - {request.path}')
    )


# Export for module usage
__all__ = ['register_error_handlers', 'AppError', 'not_found_handler']
