"""
SSL/TLS Configuration Module

Provides comprehensive TLS/SSL configuration for HTTPS server setup.
Implements security best practices following Mozilla intermediate profile.

Features:
- TLS 1.2 minimum version (disables SSLv3, TLS 1.0, TLS 1.1)
- TLS 1.3 maximum version (latest secure protocol)
- Mozilla intermediate cipher suite profile
- Environment-aware certificate path configuration
- Graceful fallback when certificates unavailable

Equivalent of Node.js: src/config/ssl.config.js
"""

import os
import ssl


# Default certificate paths based on environment
DEFAULT_PATHS = {
    'development': {
        'key': './certificates/dev-key.pem',
        'cert': './certificates/dev-cert.pem',
    },
    'production': {
        'key': '/etc/ssl/private/server.key',
        'cert': '/etc/ssl/certs/server.crt',
    },
    'fallback': {
        'key': './certificates/key.pem',
        'cert': './certificates/cert.pem',
    },
}


def get_environment():
    """
    Determines the current environment.

    Returns:
        str: The current environment name (defaults to 'development').
    """
    return os.environ.get('FLASK_ENV') or os.environ.get('NODE_ENV') or 'development'


def get_default_paths():
    """
    Gets the appropriate default paths based on environment.

    Returns:
        dict: Dictionary with 'key' and 'cert' paths.
    """
    env = get_environment()
    return DEFAULT_PATHS.get(env, DEFAULT_PATHS['fallback'])


def get_ssl_paths():
    """
    Retrieves SSL certificate file paths from environment or defaults.

    Priority order:
    1. SSL_KEY_PATH and SSL_CERT_PATH environment variables
    2. Environment-specific defaults (development vs production)
    3. Generic fallback paths

    Returns:
        dict: Dictionary with 'key_path' and 'cert_path'.
    """
    defaults = get_default_paths()
    return {
        'key_path': os.environ.get('SSL_KEY_PATH', defaults['key']),
        'cert_path': os.environ.get('SSL_CERT_PATH', defaults['cert']),
    }


def has_ssl_credentials():
    """
    Checks if SSL credentials (certificate and private key) are available.

    Returns:
        bool: True if both certificate files exist, False otherwise.
    """
    try:
        paths = get_ssl_paths()
        return os.path.isfile(paths['key_path']) and os.path.isfile(paths['cert_path'])
    except Exception:
        return False


def get_ssl_context():
    """
    Creates and returns an SSL context configured with security best practices.

    Returns:
        ssl.SSLContext or None: Configured SSL context, or None if credentials unavailable.
    """
    if not has_ssl_credentials():
        return None

    try:
        paths = get_ssl_paths()
        context = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
        context.minimum_version = ssl.TLSVersion.TLSv1_2
        context.maximum_version = ssl.TLSVersion.TLSv1_3

        # Set cipher suites — Mozilla intermediate profile
        context.set_ciphers(
            'ECDHE-ECDSA-AES128-GCM-SHA256:'
            'ECDHE-RSA-AES128-GCM-SHA256:'
            'ECDHE-ECDSA-AES256-GCM-SHA384:'
            'ECDHE-RSA-AES256-GCM-SHA384:'
            'ECDHE-ECDSA-CHACHA20-POLY1305:'
            'ECDHE-RSA-CHACHA20-POLY1305:'
            'DHE-RSA-AES128-GCM-SHA256:'
            'DHE-RSA-AES256-GCM-SHA384'
        )

        context.load_cert_chain(
            certfile=paths['cert_path'],
            keyfile=paths['key_path'],
        )
        return context
    except Exception as exc:
        print(f"[SSL] Failed to create SSL context: {exc}")
        return None
