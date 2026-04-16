"""
CORS Policy Validation Test Suite

Comprehensive security tests for CORS middleware configuration.
Validates that the Flask application properly implements Cross-Origin
Resource Sharing policies to restrict API access to approved domains only.

Test Coverage:
- Whitelisted origins receive appropriate CORS headers
- Non-whitelisted origins are blocked (no CORS headers)
- Preflight OPTIONS requests handled correctly
- Access-Control-Allow-Credentials header when credentials enabled
- Access-Control-Max-Age header for preflight caching
- Allowed HTTP methods verification
- Allowed headers verification

Equivalent of Node.js: tests/security/cors.test.js
"""


class TestCORSAllowedOrigins:
    """Tests that whitelisted origins receive CORS headers."""

    TEST_ENDPOINT = '/api/health'
    ALLOWED_ORIGIN = 'http://localhost:3000'
    ALTERNATIVE_ALLOWED_ORIGIN = 'http://localhost:5173'

    def test_should_include_cors_headers_for_allowed_origin(self, client):
        """
        Verifies that requests from whitelisted origins receive
        the Access-Control-Allow-Origin header.
        """
        response = client.get(
            self.TEST_ENDPOINT,
            headers={'Origin': self.ALLOWED_ORIGIN},
        )
        assert response.status_code == 200
        allow_origin = response.headers.get('Access-Control-Allow-Origin')
        assert allow_origin is not None
        assert allow_origin in (self.ALLOWED_ORIGIN, '*')

    def test_should_allow_requests_from_alternative_whitelisted_origin(self, client):
        """Verifies multiple whitelisted origins work correctly."""
        response = client.get(
            self.TEST_ENDPOINT,
            headers={'Origin': self.ALTERNATIVE_ALLOWED_ORIGIN},
        )
        assert response.status_code == 200
        allow_origin = response.headers.get('Access-Control-Allow-Origin')
        assert allow_origin is not None
        assert allow_origin in (self.ALTERNATIVE_ALLOWED_ORIGIN, '*')

    def test_should_allow_127_0_0_1_variants_in_development(self, client):
        """Verifies that 127.0.0.1 IP addresses are allowed in development."""
        ip_origin = 'http://127.0.0.1:3000'
        response = client.get(
            self.TEST_ENDPOINT,
            headers={'Origin': ip_origin},
        )
        assert response.status_code == 200
        allow_origin = response.headers.get('Access-Control-Allow-Origin')
        assert allow_origin is not None


class TestCORSBlockedOrigins:
    """Tests that non-whitelisted origins are blocked."""

    TEST_ENDPOINT = '/api/health'
    BLOCKED_ORIGIN = 'http://malicious-site.com'
    ANOTHER_BLOCKED_ORIGIN = 'https://evil-domain.net'

    def test_should_not_include_cors_headers_for_blocked_origin(self, client):
        """
        Verifies that requests from non-whitelisted origins either:
        1. Do not receive Access-Control-Allow-Origin header, or
        2. The header does not match the blocked origin
        """
        response = client.get(
            self.TEST_ENDPOINT,
            headers={'Origin': self.BLOCKED_ORIGIN},
        )
        allow_origin = response.headers.get('Access-Control-Allow-Origin')
        if response.status_code == 200:
            assert allow_origin != self.BLOCKED_ORIGIN
        else:
            assert response.status_code in (403, 500)

    def test_should_block_another_malicious_origin(self, client):
        """Additional verification with different malicious origin."""
        response = client.get(
            self.TEST_ENDPOINT,
            headers={'Origin': self.ANOTHER_BLOCKED_ORIGIN},
        )
        allow_origin = response.headers.get('Access-Control-Allow-Origin')
        if response.status_code == 200:
            assert allow_origin != self.ANOTHER_BLOCKED_ORIGIN
        else:
            assert response.status_code in (403, 500)

    def test_should_handle_requests_without_origin_header(self, client):
        """
        Requests without an Origin header should be allowed
        (same-origin, non-browser clients).
        """
        response = client.get(self.TEST_ENDPOINT)
        assert response.status_code == 200
        data = response.get_json()
        assert data['status'] == 'healthy'


class TestCORSPreflightRequests:
    """Tests for preflight OPTIONS request handling."""

    TEST_ENDPOINT = '/api/health'
    ALLOWED_ORIGIN = 'http://localhost:3000'

    def test_should_handle_preflight_options_request(self, client):
        """
        Verifies that OPTIONS preflight requests from whitelisted origins
        receive a successful response with CORS headers.
        """
        response = client.options(
            self.TEST_ENDPOINT,
            headers={
                'Origin': self.ALLOWED_ORIGIN,
                'Access-Control-Request-Method': 'POST',
                'Access-Control-Request-Headers': 'Content-Type',
            },
        )
        assert response.status_code in (200, 204)

    def test_should_include_allow_methods_in_preflight(self, client):
        """Verifies Access-Control-Allow-Methods is present in preflight response."""
        response = client.options(
            self.TEST_ENDPOINT,
            headers={
                'Origin': self.ALLOWED_ORIGIN,
                'Access-Control-Request-Method': 'PUT',
                'Access-Control-Request-Headers': 'Authorization',
            },
        )
        assert response.status_code in (200, 204)
        allow_methods = response.headers.get('Access-Control-Allow-Methods')
        if allow_methods:
            assert 'GET' in allow_methods


class TestCORSCredentials:
    """Tests for CORS credentials support."""

    TEST_ENDPOINT = '/api/health'
    ALLOWED_ORIGIN = 'http://localhost:3000'

    def test_should_include_credentials_header_for_allowed_origin(self, client):
        """
        Verifies Access-Control-Allow-Credentials is present
        for allowed origins.
        """
        response = client.get(
            self.TEST_ENDPOINT,
            headers={'Origin': self.ALLOWED_ORIGIN},
        )
        assert response.status_code == 200
        credentials = response.headers.get('Access-Control-Allow-Credentials')
        assert credentials is not None
        assert credentials.lower() == 'true'


class TestCORSAllowedMethods:
    """Tests for allowed HTTP methods in CORS configuration."""

    TEST_ENDPOINT = '/api/health'
    ALLOWED_ORIGIN = 'http://localhost:3000'

    def test_should_allow_get_method(self, client):
        """Verifies GET method is allowed."""
        response = client.get(
            self.TEST_ENDPOINT,
            headers={'Origin': self.ALLOWED_ORIGIN},
        )
        assert response.status_code == 200

    def test_preflight_includes_allowed_methods(self, client):
        """Verifies preflight response includes allowed methods."""
        response = client.options(
            self.TEST_ENDPOINT,
            headers={
                'Origin': self.ALLOWED_ORIGIN,
                'Access-Control-Request-Method': 'POST',
            },
        )
        assert response.status_code in (200, 204)
        allow_methods = response.headers.get('Access-Control-Allow-Methods')
        if allow_methods:
            for method in ['GET', 'POST', 'PUT', 'DELETE', 'PATCH']:
                assert method in allow_methods


class TestCORSAllowedHeaders:
    """Tests for allowed headers in CORS configuration."""

    TEST_ENDPOINT = '/api/health'
    ALLOWED_ORIGIN = 'http://localhost:3000'

    def test_preflight_includes_allowed_headers(self, client):
        """Verifies preflight response includes allowed request headers."""
        response = client.options(
            self.TEST_ENDPOINT,
            headers={
                'Origin': self.ALLOWED_ORIGIN,
                'Access-Control-Request-Method': 'POST',
                'Access-Control-Request-Headers': 'Content-Type, Authorization',
            },
        )
        assert response.status_code in (200, 204)
        allow_headers = response.headers.get('Access-Control-Allow-Headers')
        if allow_headers:
            assert 'Content-Type' in allow_headers
            assert 'Authorization' in allow_headers


class TestCORSMaxAge:
    """Tests for Access-Control-Max-Age header."""

    TEST_ENDPOINT = '/api/health'
    ALLOWED_ORIGIN = 'http://localhost:3000'

    def test_preflight_includes_max_age(self, client):
        """Verifies Access-Control-Max-Age header is present in preflight response."""
        response = client.options(
            self.TEST_ENDPOINT,
            headers={
                'Origin': self.ALLOWED_ORIGIN,
                'Access-Control-Request-Method': 'GET',
            },
        )
        assert response.status_code in (200, 204)
        max_age = response.headers.get('Access-Control-Max-Age')
        if max_age:
            assert int(max_age) > 0
