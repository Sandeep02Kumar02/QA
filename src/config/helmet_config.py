"""
Security Headers Configuration Module (Helmet.js Equivalent)

This module provides comprehensive HTTP security header configurations
equivalent to helmet.js in the original Node.js application.

Security Headers Configured:
- Content-Security-Policy (CSP) — Prevents XSS and code injection
- Strict-Transport-Security (HSTS) — Forces HTTPS connections
- X-Frame-Options — Prevents clickjacking attacks
- X-Content-Type-Options — Prevents MIME-type sniffing
- Referrer-Policy — Controls referrer information leakage
- X-XSS-Protection — Disabled per modern best practice
- X-Powered-By — Removed to reduce server fingerprinting
- X-DNS-Prefetch-Control — Controls DNS prefetching
- X-Permitted-Cross-Domain-Policies — Controls Adobe product policies

Equivalent of Node.js: src/config/helmet.config.js
"""

import os


def _is_production():
    """Determines if the application is running in production environment."""
    env = os.environ.get('FLASK_ENV') or os.environ.get('NODE_ENV') or 'development'
    return env == 'production'


# CSP directives for development — more permissive for debugging tools
DEVELOPMENT_CSP_DIRECTIVES = {
    'default-src': ["'self'"],
    'script-src': ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
    'style-src': ["'self'", "'unsafe-inline'"],
    'img-src': ["'self'", "data:", "blob:"],
    'connect-src': ["'self'", "ws:", "wss:"],
    'font-src': ["'self'", "data:"],
    'object-src': ["'none'"],
    'media-src': ["'self'"],
    'frame-src': ["'none'"],
    'worker-src': ["'self'", "blob:"],
    'child-src': ["'self'"],
    'form-action': ["'self'"],
    'frame-ancestors': ["'self'"],
    'base-uri': ["'self'"],
    'manifest-src': ["'self'"],
}

# CSP directives for production — strict policies
PRODUCTION_CSP_DIRECTIVES = {
    'default-src': ["'self'"],
    'script-src': ["'self'"],
    'style-src': ["'self'", "'unsafe-inline'"],
    'img-src': ["'self'", "data:"],
    'connect-src': ["'self'"],
    'font-src': ["'self'"],
    'object-src': ["'none'"],
    'media-src': ["'self'"],
    'frame-src': ["'none'"],
    'worker-src': ["'self'"],
    'child-src': ["'self'"],
    'form-action': ["'self'"],
    'frame-ancestors': ["'self'"],
    'base-uri': ["'self'"],
    'manifest-src': ["'self'"],
    'upgrade-insecure-requests': [],
}


def get_csp_directives():
    """
    Returns the Content-Security-Policy directives for the current environment.

    Returns:
        dict: CSP directives mapping.
    """
    if _is_production():
        return PRODUCTION_CSP_DIRECTIVES.copy()
    return DEVELOPMENT_CSP_DIRECTIVES.copy()


def build_csp_header_value():
    """
    Builds the Content-Security-Policy header value string from directives.

    Returns:
        str: The CSP header value.
    """
    directives = get_csp_directives()
    parts = []
    for directive, sources in directives.items():
        if sources:
            parts.append(f"{directive} {' '.join(sources)}")
        else:
            # Directives like upgrade-insecure-requests have no value
            parts.append(directive)
    return '; '.join(parts)


def get_security_headers():
    """
    Returns all security headers that should be applied to every response,
    replicating the helmet.js middleware behavior.

    Returns:
        dict: Mapping of header names to header values.
    """
    headers = {
        # Content-Security-Policy
        'Content-Security-Policy': build_csp_header_value(),

        # Strict-Transport-Security (HSTS)
        # max-age=31536000 (1 year), includeSubDomains, preload
        'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',

        # X-Frame-Options — Prevents clickjacking
        'X-Frame-Options': 'SAMEORIGIN',

        # X-Content-Type-Options — Prevents MIME-type sniffing
        'X-Content-Type-Options': 'nosniff',

        # Referrer-Policy — Controls referrer information
        'Referrer-Policy': 'no-referrer',

        # X-XSS-Protection — Disabled per modern best practice
        'X-XSS-Protection': '0',

        # X-DNS-Prefetch-Control — Prevents DNS prefetch leakage
        'X-DNS-Prefetch-Control': 'off',

        # X-Permitted-Cross-Domain-Policies — Prevents Adobe product policy exploitation
        'X-Permitted-Cross-Domain-Policies': 'none',
    }
    return headers
