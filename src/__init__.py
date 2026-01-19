"""
QA Flask Application Package

Production-ready Flask Hello World API with logging and Gunicorn deployment.
This package provides:
- Flask web framework with security headers (Flask-Talisman)
- Response compression (Flask-Compress)
- Python logging integration
- Health check and Hello World endpoints
- Gunicorn production deployment support

Usage:
    # Development mode
    python src/server.py

    # Production mode
    gunicorn -c gunicorn.conf.py src.app:create_app()

    # Or via module
    python -m src.server
"""

__version__ = '1.0.0'
__author__ = 'Blitzy'
