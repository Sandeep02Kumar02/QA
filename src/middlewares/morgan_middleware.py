"""
Morgan HTTP Request Logging Middleware (Morgan Equivalent)

Configures HTTP request logging integrated with the Python logger for unified
logging across the application. All HTTP request logs use the custom 'http'
log level, ensuring consistent log formatting and output destinations
(console, files) based on the environment.

Log Formats:
- Development: 'dev' format - concise, colored output for terminal readability
- Production: 'combined' format - Apache combined log format for log aggregation

Integration:
Flask provides the @app.after_request decorator for logging, but this
middleware wraps the WSGI app to capture request details before and after
processing, similar to Morgan's behavior.

Usage:
    from src.middlewares.morgan_middleware import MorganMiddleware

    app.wsgi_app = MorganMiddleware(app.wsgi_app)

    # Or use the Flask-style decorator approach
    from src.middlewares.morgan_middleware import setup_morgan_logging
    setup_morgan_logging(app)
"""

import os
import time
from typing import Callable, Any
from datetime import datetime

from src.utils.logger import logger


class MorganMiddleware:
    """
    WSGI middleware for HTTP request logging (Morgan equivalent).

    This middleware wraps the WSGI application and logs HTTP request details
    including method, URL, status code, response time, and content length.

    Configuration:
    - Development: 'dev' format (concise, colored output)
    - Production: 'combined' format (Apache combined log format)
    - Skips logging for health check endpoints (/health, /healthz)

    Attributes:
        app: The wrapped WSGI application
        skip_paths: List of paths to skip logging
    """

    def __init__(self, app: Callable, skip_paths: list[str] | None = None):
        """
        Initialize the Morgan middleware.

        Args:
            app: The WSGI application to wrap
            skip_paths: Optional list of paths to skip logging
        """
        self.app = app
        self.skip_paths = skip_paths or ['/health', '/healthz']
        self.is_production = os.environ.get('NODE_ENV', 'development').lower() == 'production'

    def __call__(self, environ: dict, start_response: Callable) -> Any:
        """
        Handle the WSGI request and log request details.

        Args:
            environ: WSGI environment dictionary
            start_response: WSGI start_response callable

        Returns:
            Response iterable from the wrapped application
        """
        # Extract request information
        method = environ.get('REQUEST_METHOD', 'GET')
        path = environ.get('PATH_INFO', '/')
        query_string = environ.get('QUERY_STRING', '')

        # Build full URL
        url = path
        if query_string:
            url = f'{path}?{query_string}'

        # Skip logging for health check endpoints
        if any(path.startswith(skip_path) for skip_path in self.skip_paths):
            return self.app(environ, start_response)

        # Record start time
        start_time = time.time()

        # Variables to capture response details
        response_status = [None]
        response_headers = [None]
        content_length = [None]

        def custom_start_response(status: str, headers: list, exc_info=None):
            """Custom start_response to capture status and headers."""
            response_status[0] = status
            response_headers[0] = headers

            # Extract content-length from headers
            for header_name, header_value in headers:
                if header_name.lower() == 'content-length':
                    content_length[0] = header_value
                    break

            return start_response(status, headers, exc_info)

        # Call the wrapped application
        try:
            response = self.app(environ, custom_start_response)

            # Calculate response time
            response_time = (time.time() - start_time) * 1000  # Convert to milliseconds

            # Extract status code
            status_code = response_status[0].split(' ')[0] if response_status[0] else '000'

            # Log the request
            self._log_request(
                method=method,
                url=url,
                status_code=status_code,
                response_time=response_time,
                content_length=content_length[0],
                environ=environ
            )

            return response

        except Exception as e:
            # Calculate response time even on error
            response_time = (time.time() - start_time) * 1000

            # Log the error request
            self._log_request(
                method=method,
                url=url,
                status_code='500',
                response_time=response_time,
                content_length=None,
                environ=environ
            )

            raise

    def _log_request(
        self,
        method: str,
        url: str,
        status_code: str,
        response_time: float,
        content_length: str | None,
        environ: dict
    ) -> None:
        """
        Log the HTTP request details.

        Args:
            method: HTTP method (GET, POST, etc.)
            url: Request URL path
            status_code: HTTP status code
            response_time: Response time in milliseconds
            content_length: Response content length
            environ: WSGI environment dictionary
        """
        if self.is_production:
            # Combined format (Apache combined log format)
            remote_addr = environ.get('REMOTE_ADDR', '-')
            http_version = environ.get('SERVER_PROTOCOL', 'HTTP/1.1')
            referrer = environ.get('HTTP_REFERER', '-')
            user_agent = environ.get('HTTP_USER_AGENT', '-')
            date_str = datetime.utcnow().strftime('%d/%b/%Y:%H:%M:%S +0000')

            log_message = (
                f'{remote_addr} - - [{date_str}] "{method} {url} {http_version}" '
                f'{status_code} {content_length or "-"} "{referrer}" "{user_agent}"'
            )
        else:
            # Dev format (concise output)
            length_str = content_length if content_length else '-'
            log_message = (
                f'{method} {url} {status_code} {response_time:.3f} ms - {length_str}'
            )

        # Log at HTTP level (custom level between INFO and DEBUG)
        logger.http(log_message)


def setup_morgan_logging(app) -> None:
    """
    Alternative Flask-style setup for request logging using decorators.

    This provides a simpler integration if you don't want to use WSGI middleware.
    Uses Flask's after_request decorator instead of WSGI wrapping.

    Args:
        app: Flask application instance

    Usage:
        from flask import Flask
        from src.middlewares.morgan_middleware import setup_morgan_logging

        app = Flask(__name__)
        setup_morgan_logging(app)
    """
    from flask import request, g

    is_production = os.environ.get('NODE_ENV', 'development').lower() == 'production'
    skip_paths = ['/health', '/healthz']

    @app.before_request
    def before_request():
        """Record request start time."""
        g.start_time = time.time()

    @app.after_request
    def after_request(response):
        """Log request after processing."""
        # Skip health check endpoints
        if any(request.path.startswith(skip_path) for skip_path in skip_paths):
            return response

        # Calculate response time
        response_time = (time.time() - getattr(g, 'start_time', time.time())) * 1000

        # Get content length
        content_length = response.headers.get('Content-Length', '-')

        if is_production:
            # Combined format
            date_str = datetime.utcnow().strftime('%d/%b/%Y:%H:%M:%S +0000')
            log_message = (
                f'{request.remote_addr} - - [{date_str}] '
                f'"{request.method} {request.full_path.rstrip("?")} {request.environ.get("SERVER_PROTOCOL", "HTTP/1.1")}" '
                f'{response.status_code} {content_length} '
                f'"{request.headers.get("Referer", "-")}" "{request.headers.get("User-Agent", "-")}"'
            )
        else:
            # Dev format
            log_message = (
                f'{request.method} {request.full_path.rstrip("?")} '
                f'{response.status_code} {response_time:.3f} ms - {content_length}'
            )

        logger.http(log_message)

        return response


# Export for module usage
__all__ = ['MorganMiddleware', 'setup_morgan_logging']
