"""
Python Logging Utility Module (Winston Equivalent)

Provides structured logging throughout the application with multiple handlers:
- Console handler with colorized output for development
- File handlers for error logs and combined logs for production

Log Levels (in order of priority):
- ERROR: 40 (highest priority)
- WARNING: 30
- INFO: 20
- DEBUG: 10 (lowest priority)

Usage:
    from src.utils.logger import logger

    logger.info('Server started on port 3000')
    logger.error('Database connection failed', extra={'error': str(err)})

    # With metadata (extra fields)
    logger.info('Request processed', extra={
        'method': 'GET',
        'url': '/api/users',
        'status': 200
    })
"""

import logging
import os
import sys
from datetime import datetime
from pathlib import Path
from typing import Any


# Custom HTTP log level (between INFO and DEBUG, like in Winston/Morgan)
HTTP_LEVEL = 15
logging.addLevelName(HTTP_LEVEL, 'HTTP')


class ColoredFormatter(logging.Formatter):
    """
    Custom formatter that adds colors to log output for development.

    Colors:
    - ERROR: Red
    - WARNING: Yellow
    - INFO: Green
    - HTTP: Magenta
    - DEBUG: Blue
    """

    COLORS = {
        'ERROR': '\033[91m',     # Red
        'WARNING': '\033[93m',   # Yellow
        'INFO': '\033[92m',      # Green
        'HTTP': '\033[95m',      # Magenta
        'DEBUG': '\033[94m',     # Blue
    }
    RESET = '\033[0m'

    def __init__(self, fmt: str | None = None, datefmt: str | None = None):
        """Initialize the colored formatter."""
        super().__init__(fmt, datefmt)

    def format(self, record: logging.LogRecord) -> str:
        """Format the log record with colors."""
        # Add color to the level name
        levelname = record.levelname
        if levelname in self.COLORS:
            record.levelname = f'{self.COLORS[levelname]}{levelname}{self.RESET}'

        # Format the message
        formatted = super().format(record)

        # Reset the level name for subsequent formatting
        record.levelname = levelname

        return formatted


class JsonFormatter(logging.Formatter):
    """
    Custom formatter that outputs logs in JSON format for production.

    Ideal for log aggregation and analysis tools.
    """

    def format(self, record: logging.LogRecord) -> str:
        """Format the log record as JSON."""
        import json

        log_data = {
            'timestamp': self.formatTime(record, self.datefmt),
            'level': record.levelname,
            'message': record.getMessage(),
        }

        # Add extra fields if present
        if hasattr(record, 'extra_data'):
            log_data.update(record.extra_data)

        # Add exception info if present
        if record.exc_info:
            log_data['stack'] = self.formatException(record.exc_info)

        return json.dumps(log_data)


class LoggerAdapter(logging.LoggerAdapter):
    """
    Custom logger adapter that handles extra metadata properly.

    Allows passing extra data as keyword arguments:
        logger.info('Message', extra={'key': 'value'})
    """

    def process(self, msg: str, kwargs: dict[str, Any]) -> tuple[str, dict]:
        """Process the logging call to handle extra fields."""
        extra = kwargs.get('extra', {})
        if extra:
            # Store extra data for JSON formatter
            kwargs['extra'] = {'extra_data': extra}
        return msg, kwargs


def http(self, message: str, *args, **kwargs) -> None:
    """
    Log at HTTP level (between INFO and DEBUG).

    Used for HTTP request/response logging (Morgan equivalent).

    Args:
        message: The log message
        *args: Additional positional arguments
        **kwargs: Additional keyword arguments
    """
    if self.isEnabledFor(HTTP_LEVEL):
        self._log(HTTP_LEVEL, message, args, **kwargs)


# Add http method to Logger class
logging.Logger.http = http


def create_logger(name: str = 'qa-flask') -> logging.Logger:
    """
    Create and configure the application logger.

    Configuration based on environment:
    - Development: Console with colorized output, debug level
    - Production: Console + File handlers with JSON format

    Args:
        name: Logger name (default: 'qa-flask')

    Returns:
        Configured logger instance
    """
    # Get environment and log level from environment variables
    # Avoid importing config to prevent circular dependency
    env = os.environ.get('NODE_ENV', 'development').lower()
    is_development = env == 'development'

    # Determine log level
    log_level_str = os.environ.get('LOG_LEVEL', 'debug' if is_development else 'info').lower()

    # Map log level string to logging constant
    level_map = {
        'error': logging.ERROR,
        'warn': logging.WARNING,
        'warning': logging.WARNING,
        'info': logging.INFO,
        'http': HTTP_LEVEL,
        'debug': logging.DEBUG,
    }
    log_level = level_map.get(log_level_str, logging.INFO)

    # Create logger
    logger = logging.getLogger(name)
    logger.setLevel(log_level)

    # Remove existing handlers to avoid duplicates
    logger.handlers.clear()

    # Timestamp format: YYYY-MM-DD HH:mm:ss
    timestamp_format = '%Y-%m-%d %H:%M:%S'

    if is_development:
        # Development: Console handler with colorized output
        console_handler = logging.StreamHandler(sys.stdout)
        console_handler.setLevel(log_level)

        # Colorized format for development
        dev_format = '%(asctime)s [%(levelname)s]: %(message)s'
        console_handler.setFormatter(ColoredFormatter(dev_format, timestamp_format))

        logger.addHandler(console_handler)
    else:
        # Production: Console + File handlers with JSON format

        # Console handler
        console_handler = logging.StreamHandler(sys.stdout)
        console_handler.setLevel(log_level)
        console_handler.setFormatter(JsonFormatter(datefmt=timestamp_format))
        logger.addHandler(console_handler)

        # Ensure logs directory exists
        logs_dir = Path('logs')
        logs_dir.mkdir(exist_ok=True)

        # Error file handler - captures only ERROR level logs
        error_handler = logging.FileHandler(logs_dir / 'error.log', encoding='utf-8')
        error_handler.setLevel(logging.ERROR)
        error_handler.setFormatter(JsonFormatter(datefmt=timestamp_format))
        logger.addHandler(error_handler)

        # Combined file handler - captures all logs at configured level and above
        combined_handler = logging.FileHandler(logs_dir / 'combined.log', encoding='utf-8')
        combined_handler.setLevel(log_level)
        combined_handler.setFormatter(JsonFormatter(datefmt=timestamp_format))
        logger.addHandler(combined_handler)

    # Prevent propagation to root logger
    logger.propagate = False

    return logger


# Create and export the logger instance
logger = create_logger()

# Log initialization message
logger.debug(f'Logger initialized in {os.environ.get("NODE_ENV", "development")} mode '
             f'with level: {os.environ.get("LOG_LEVEL", "debug")}')

# Export for module usage
__all__ = ['logger', 'create_logger', 'HTTP_LEVEL']
