"""
Gunicorn Configuration (PM2 Ecosystem Equivalent)

Production process manager configuration for the QA Flask application.
This file defines how the application runs in production environments with
Gunicorn WSGI server, enabling clustering, automatic restarts, and monitoring.

Features:
- Worker processes for multi-core CPU utilization (equivalent to PM2 cluster mode)
- Automatic worker restart on crash
- Graceful shutdown with timeout
- Environment-specific configurations
- Log file paths with timestamp formatting
- Zero-downtime reload support (via SIGHUP)

Usage:
    gunicorn -c gunicorn.conf.py src.app:app             # Start in production mode
    gunicorn -c gunicorn.conf.py src.app:app --reload    # Start with auto-reload
    kill -HUP <master_pid>                               # Zero-downtime reload
    kill -TERM <master_pid>                              # Graceful shutdown

NPM-style Script Equivalents (add to shell aliases or Makefile):
    start: gunicorn -c gunicorn.conf.py src.app:app
    stop:  kill -TERM $(cat gunicorn.pid)
    restart: kill -HUP $(cat gunicorn.pid)
    logs: tail -f logs/gunicorn-access.log logs/gunicorn-error.log

Environment Variables:
    NODE_ENV  - Runtime environment (development, production)
    PORT      - Server listening port (default: 3000)
    LOG_LEVEL - Minimum log level to output (error, warn, info, http, debug)

Log Files:
    Error logs:    logs/gunicorn-error.log
    Access logs:   logs/gunicorn-access.log
    PID file:      gunicorn.pid

Production Deployment Notes:
    - In production, workers = (2 * CPU cores) + 1 for optimal performance
    - Memory is monitored and worker restarts if exceeding max_requests
    - Use with nginx reverse proxy for SSL termination and static files
"""

import os
import multiprocessing

# =============================================================================
# Server Socket Configuration
# =============================================================================

# Server binding address and port
# Format: HOST:PORT
# Default port from environment or 3000
port = os.environ.get('PORT', '3000')
bind = f'0.0.0.0:{port}'

# Number of pending connections (backlog)
# Higher value for high-traffic applications
backlog = 2048

# =============================================================================
# Worker Process Configuration
# =============================================================================

# Worker class
# 'sync' for synchronous workers (default)
# 'gevent' or 'eventlet' for async workers (requires additional packages)
worker_class = 'sync'

# Number of worker processes
# Recommended: (2 * CPU cores) + 1 for production
# In development, use 1 worker for easier debugging
env = os.environ.get('NODE_ENV', 'development').lower()
if env == 'production':
    workers = (multiprocessing.cpu_count() * 2) + 1
else:
    workers = 1

# Number of threads per worker
# Only relevant for threaded workers (gthread)
threads = 2

# Maximum requests a worker will process before restarting
# Prevents memory leaks by recycling workers
# Similar to PM2's max_memory_restart behavior
max_requests = 1000

# Add some randomness to max_requests to prevent all workers
# from restarting at the same time
max_requests_jitter = 50

# =============================================================================
# Timeouts Configuration
# =============================================================================

# Worker timeout in seconds
# Workers silent for more than this many seconds are killed and restarted
# Similar to PM2's kill_timeout setting
timeout = 30

# Timeout for graceful workers restart
graceful_timeout = 30

# Time to wait for requests on a Keep-Alive connection
keepalive = 2

# =============================================================================
# Server Mechanics
# =============================================================================

# Daemonize the Gunicorn process
# Set to True for production with process managers like systemd
daemon = False

# PID file location
pidfile = 'gunicorn.pid'

# User to run worker processes as (requires root to start)
# user = 'www-data'
# group = 'www-data'

# Working directory
chdir = os.path.dirname(os.path.abspath(__file__))

# Preload application code before forking workers
# Saves memory but requires graceful restart for code changes
preload_app = True if env == 'production' else False

# =============================================================================
# Logging Configuration
# =============================================================================

# Access log file path
# Set to '-' for stdout (useful for Docker)
accesslog = 'logs/gunicorn-access.log' if env == 'production' else '-'

# Error log file path
# Set to '-' for stderr
errorlog = 'logs/gunicorn-error.log' if env == 'production' else '-'

# Log level
# Valid levels: debug, info, warning, error, critical
loglevel = os.environ.get('LOG_LEVEL', 'info').lower()
if loglevel == 'warn':
    loglevel = 'warning'
if loglevel == 'http':
    loglevel = 'info'

# Access log format
# Default Apache combined log format (similar to Morgan 'combined' format)
access_log_format = '%(h)s %(l)s %(u)s %(t)s "%(r)s" %(s)s %(b)s "%(f)s" "%(a)s" %(D)s'

# Enable access logging
# Can be disabled for health check endpoints via application code
capture_output = True

# =============================================================================
# Process Naming
# =============================================================================

# Process name (shown in ps, top)
proc_name = 'qa-flask'

# =============================================================================
# SSL Configuration (optional)
# =============================================================================

# Uncomment for SSL termination at Gunicorn (usually done at nginx)
# keyfile = '/path/to/key.pem'
# certfile = '/path/to/cert.pem'
# ssl_version = 'TLSv1_2'

# =============================================================================
# Server Hooks (Lifecycle Events)
# =============================================================================


def on_starting(server):
    """
    Called just before the master process is initialized.

    Args:
        server: Arbiter instance
    """
    print(f'[Gunicorn] Starting server on {bind}')


def on_reload(server):
    """
    Called to recycle workers during a reload via SIGHUP.

    Args:
        server: Arbiter instance
    """
    print('[Gunicorn] Reloading workers...')


def when_ready(server):
    """
    Called just after the server is started.

    Args:
        server: Arbiter instance
    """
    print(f'[Gunicorn] Server is ready. Spawning {workers} workers.')
    print(f'[Gunicorn] Environment: {env}')
    print(f'[Gunicorn] Listening on: http://{bind}')


def worker_int(worker):
    """
    Called when a worker receives SIGINT or SIGQUIT.

    Args:
        worker: Worker instance
    """
    print(f'[Gunicorn] Worker {worker.pid} interrupted')


def worker_abort(worker):
    """
    Called when a worker receives SIGABRT (usually because of a timeout).

    Args:
        worker: Worker instance
    """
    print(f'[Gunicorn] Worker {worker.pid} aborted (timeout)')


def pre_fork(server, worker):
    """
    Called just before a worker is forked.

    Args:
        server: Arbiter instance
        worker: Worker instance
    """
    pass


def post_fork(server, worker):
    """
    Called just after a worker has been forked.

    Args:
        server: Arbiter instance
        worker: Worker instance
    """
    print(f'[Gunicorn] Worker {worker.pid} spawned')


def post_worker_init(worker):
    """
    Called just after a worker has initialized the application.

    Args:
        worker: Worker instance
    """
    pass


def worker_exit(server, worker):
    """
    Called just after a worker has been exited.

    Args:
        server: Arbiter instance
        worker: Worker instance
    """
    print(f'[Gunicorn] Worker {worker.pid} exited')


def nworkers_changed(server, new_value, old_value):
    """
    Called when the number of workers changes.

    Args:
        server: Arbiter instance
        new_value: New number of workers
        old_value: Previous number of workers
    """
    print(f'[Gunicorn] Number of workers changed from {old_value} to {new_value}')


def on_exit(server):
    """
    Called just before exiting Gunicorn.

    Args:
        server: Arbiter instance
    """
    print('[Gunicorn] Shutting down...')
