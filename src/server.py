"""
Server Entry Point

Main entry point for the Flask application that handles:
- HTTP server initialization
- Server startup logging
- Graceful shutdown handling
- Process signal management (SIGTERM, SIGINT)

This file is referenced by:
- Gunicorn configuration (gunicorn.conf.py)
- Direct Python execution

Usage:
    python src/server.py        # Direct execution (development)
    python -m src.server        # Via module
    gunicorn -c gunicorn.conf.py src.app:app  # Via Gunicorn (production)
"""

import os
import sys
import signal
from typing import Any

# Add parent directory to path for imports
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from src.app import create_app
from src.config import config
from src.utils.logger import logger


def start_server() -> None:
    """
    Start the Flask HTTP server.

    Creates a Flask application and starts it listening on the configured port.
    Logs startup information including port, environment, and process ID.

    In development mode, runs Flask's built-in development server.
    In production, this file is not used - instead use Gunicorn.
    """
    # Create Flask application
    app = create_app()

    # Log server startup
    logger.info('Server started successfully', extra={
        'port': config.port,
        'environment': config.env,
        'pythonVersion': sys.version.split()[0],
        'pid': os.getpid()
    })
    logger.info(f'Server is running at http://localhost:{config.port}')

    # Log mode information
    if config.is_production:
        logger.info('Production mode enabled - use Gunicorn for clustering')
        logger.warning('Running Flask dev server in production mode. Use Gunicorn instead!')
    else:
        logger.info('Development mode - single process with auto-reload')

    try:
        # Start Flask development server
        # Note: In production, use Gunicorn instead:
        #   gunicorn -c gunicorn.conf.py src.app:app
        app.run(
            host='0.0.0.0',
            port=config.port,
            debug=config.is_development,
            use_reloader=config.is_development,
            threaded=True
        )
    except Exception as e:
        logger.error('Server error occurred', extra={
            'error': str(e),
            'type': type(e).__name__
        })
        sys.exit(1)


def graceful_shutdown(signum: int, frame: Any) -> None:
    """
    Graceful Shutdown Handler

    Performs cleanup operations when the server receives a shutdown signal:
    1. Logs shutdown initiation
    2. Performs any necessary cleanup
    3. Exits the process

    Args:
        signum: The signal number that triggered shutdown
        frame: The current stack frame (not used)
    """
    signal_name = signal.Signals(signum).name
    logger.info(f'{signal_name} received - initiating graceful shutdown')

    # Perform any cleanup here
    # (Flask's development server handles connection cleanup automatically)

    logger.info('Server closed successfully - all connections terminated')
    logger.info('Graceful shutdown complete')

    sys.exit(0)


def handle_exception(exc_type: type, exc_value: Exception, exc_traceback: Any) -> None:
    """
    Handle uncaught exceptions.

    Logs uncaught exceptions before exiting.
    In production with Gunicorn, the worker will be restarted automatically.

    Args:
        exc_type: Exception type
        exc_value: Exception instance
        exc_traceback: Traceback object
    """
    if issubclass(exc_type, KeyboardInterrupt):
        # Don't log keyboard interrupts (Ctrl+C)
        sys.__excepthook__(exc_type, exc_value, exc_traceback)
        return

    logger.error('Uncaught exception', extra={
        'error': str(exc_value),
        'type': exc_type.__name__,
        'traceback': exc_traceback
    })


# Register signal handlers
signal.signal(signal.SIGTERM, graceful_shutdown)
signal.signal(signal.SIGINT, graceful_shutdown)

# Register exception handler
sys.excepthook = handle_exception


if __name__ == '__main__':
    """
    Main entry point when running directly.

    Usage:
        python src/server.py
        python -m src.server
    """
    start_server()
