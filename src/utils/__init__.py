"""
Utility modules for the Flask application.

This package contains utility modules including:
- logger: Winston-equivalent logging with multiple transports

Usage:
    from src.utils.logger import logger

    logger.info('Server started on port 3000')
    logger.error('Database connection failed', extra={'error': str(err)})
"""

from src.utils.logger import logger

__all__ = ['logger']
