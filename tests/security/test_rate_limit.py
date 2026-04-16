"""
Rate Limiting Security Tests

Test suite for rate limiting configuration and behavior.
Tests the rate limit configuration settings, message responses,
and multiple limiter profiles.

Note: Integration rate limiting tests with actual HTTP 429 responses
are complex in Flask test client because Flask-Limiter is typically
disabled in testing mode. These tests validate the configuration and
behavior of the rate limiter components.

Equivalent of Node.js: tests/security/rateLimit.test.js
"""

import os
import pytest


class TestRateLimitConfiguration:
    """Tests for rate limit configuration module."""

    def test_general_rate_limit_string_development(self):
        """Verifies general rate limit string in development mode."""
        os.environ['FLASK_ENV'] = 'development'
        os.environ['NODE_ENV'] = 'development'
        from src.config.rate_limit_config import get_general_rate_limit_string
        rate_string = get_general_rate_limit_string()
        assert 'per' in rate_string
        # In development, limit should be higher
        assert '1000' in rate_string

    def test_general_rate_limit_string_production(self):
        """Verifies general rate limit string in production mode."""
        original_flask = os.environ.get('FLASK_ENV')
        original_node = os.environ.get('NODE_ENV')
        try:
            os.environ['FLASK_ENV'] = 'production'
            os.environ['NODE_ENV'] = 'production'
            # Need to reimport to pick up new env
            import importlib
            import src.config.rate_limit_config as rlc
            importlib.reload(rlc)
            rate_string = rlc.get_general_rate_limit_string()
            assert 'per' in rate_string
            assert '100' in rate_string
        finally:
            if original_flask:
                os.environ['FLASK_ENV'] = original_flask
            else:
                os.environ.pop('FLASK_ENV', None)
            if original_node:
                os.environ['NODE_ENV'] = original_node
            else:
                os.environ.pop('NODE_ENV', None)
            import importlib
            import src.config.rate_limit_config as rlc2
            importlib.reload(rlc2)

    def test_auth_rate_limit_string(self):
        """Verifies auth rate limit string format."""
        from src.config.rate_limit_config import get_auth_rate_limit_string
        rate_string = get_auth_rate_limit_string()
        assert 'per' in rate_string
        assert '15 minutes' in rate_string

    def test_public_rate_limit_string(self):
        """Verifies public rate limit string format."""
        from src.config.rate_limit_config import get_public_rate_limit_string
        rate_string = get_public_rate_limit_string()
        assert 'per' in rate_string
        assert '1 minute' in rate_string

    def test_rate_limit_message_general(self):
        """Verifies general rate limit message structure."""
        from src.config.rate_limit_config import create_rate_limit_message
        msg = create_rate_limit_message('general')
        assert msg['success'] is False
        assert 'Too many requests' in msg['message']
        assert msg['error'] == 'RATE_LIMIT_EXCEEDED'
        assert msg['type'] == 'general'

    def test_rate_limit_message_authentication(self):
        """Verifies authentication rate limit message structure."""
        from src.config.rate_limit_config import create_rate_limit_message
        msg = create_rate_limit_message('authentication')
        assert msg['success'] is False
        assert 'authentication' in msg['message'].lower()
        assert msg['error'] == 'AUTH_RATE_LIMIT_EXCEEDED'
        assert msg['type'] == 'authentication'
        assert 'suggestion' in msg

    def test_rate_limit_message_public(self):
        """Verifies public rate limit message structure."""
        from src.config.rate_limit_config import create_rate_limit_message
        msg = create_rate_limit_message('public')
        assert msg['success'] is False
        assert msg['error'] == 'PUBLIC_RATE_LIMIT_EXCEEDED'
        assert msg['type'] == 'public'

    def test_window_ms_default_development(self):
        """Verifies default window duration in development mode."""
        os.environ['FLASK_ENV'] = 'development'
        os.environ['NODE_ENV'] = 'development'
        os.environ.pop('RATE_LIMIT_WINDOW_MS', None)
        import importlib
        import src.config.rate_limit_config as rlc
        importlib.reload(rlc)
        window = rlc.get_window_ms()
        assert window == 60 * 1000  # 1 minute in milliseconds

    def test_window_ms_from_env(self):
        """Verifies window duration from environment variable."""
        os.environ['RATE_LIMIT_WINDOW_MS'] = '300000'
        import importlib
        import src.config.rate_limit_config as rlc
        importlib.reload(rlc)
        window = rlc.get_window_ms()
        assert window == 300000
        os.environ.pop('RATE_LIMIT_WINDOW_MS', None)

    def test_limit_default_development(self):
        """Verifies default request limit in development mode."""
        os.environ['FLASK_ENV'] = 'development'
        os.environ['NODE_ENV'] = 'development'
        os.environ.pop('RATE_LIMIT_MAX', None)
        import importlib
        import src.config.rate_limit_config as rlc
        importlib.reload(rlc)
        limit = rlc.get_limit()
        assert limit == 1000

    def test_limit_from_env(self):
        """Verifies request limit from environment variable."""
        os.environ['RATE_LIMIT_MAX'] = '50'
        import importlib
        import src.config.rate_limit_config as rlc
        importlib.reload(rlc)
        limit = rlc.get_limit()
        assert limit == 50
        os.environ.pop('RATE_LIMIT_MAX', None)


class TestRateLimitIntegration:
    """Integration tests for rate limiting with the Flask application."""

    def test_requests_under_limit_succeed(self, client):
        """Verifies that requests under the limit succeed with 200."""
        for _ in range(3):
            response = client.get('/api/health')
            assert response.status_code == 200
            data = response.get_json()
            assert data['status'] == 'healthy'

    def test_api_endpoint_returns_200(self, client):
        """Verifies the API root endpoint returns 200."""
        response = client.get('/api/')
        assert response.status_code == 200
        data = response.get_json()
        assert data['success'] is True

    def test_greeting_endpoint_returns_200(self, client):
        """Verifies the greeting endpoint returns 200."""
        response = client.get('/api/greeting')
        assert response.status_code == 200
        data = response.get_json()
        assert data['message'] == 'Good evening'
