"""
Security Headers Test Suite

Comprehensive test file for verifying that the security middleware correctly
sets all security headers including Content-Security-Policy, X-Frame-Options,
X-Content-Type-Options, Strict-Transport-Security, Referrer-Policy, and more.

Test Coverage:
- Content-Security-Policy with 'self' directive
- X-Frame-Options as SAMEORIGIN for clickjacking prevention
- X-Content-Type-Options as nosniff for MIME-type sniffing prevention
- Strict-Transport-Security (HSTS) with maxAge >= 31536000
- Referrer-Policy as no-referrer
- X-Powered-By header removal to reduce fingerprinting
- X-XSS-Protection disabled (modern best practice)
- X-DNS-Prefetch-Control header
- X-Permitted-Cross-Domain-Policies header

Equivalent of Node.js: tests/security/headers.test.js
"""

import re


class TestSecurityHeaders:
    """
    Security Headers Tests

    Test suite for verifying the security middleware correctly configures
    all HTTP security headers to protect against common web vulnerabilities.
    """

    TEST_ENDPOINT = '/api/health'

    def test_should_include_content_security_policy_header(self, client):
        """
        Test: Content-Security-Policy Header Presence

        Verifies that the CSP header is present in responses.
        CSP prevents XSS attacks and code injection.
        """
        response = client.get(self.TEST_ENDPOINT)
        assert 'application/json' in response.content_type
        csp = response.headers.get('Content-Security-Policy')
        assert csp is not None
        assert re.search(r"default-src\s+'self'", csp)

    def test_should_include_x_frame_options_header(self, client):
        """
        Test: X-Frame-Options Header

        Verifies that X-Frame-Options header is present and set to
        SAMEORIGIN or DENY to prevent clickjacking attacks.
        """
        response = client.get(self.TEST_ENDPOINT)
        x_frame = response.headers.get('X-Frame-Options')
        assert x_frame is not None
        assert x_frame.upper() in ('SAMEORIGIN', 'DENY')

    def test_should_include_x_content_type_options_header(self, client):
        """
        Test: X-Content-Type-Options Header

        Verifies that X-Content-Type-Options is set to 'nosniff'.
        """
        response = client.get(self.TEST_ENDPOINT)
        assert response.headers.get('X-Content-Type-Options') == 'nosniff'

    def test_should_include_strict_transport_security_header(self, client):
        """
        Test: Strict-Transport-Security (HSTS) Header

        Verifies that HSTS header is present with max-age >= 31536000
        and includeSubDomains directive.
        """
        response = client.get(self.TEST_ENDPOINT)
        hsts = response.headers.get('Strict-Transport-Security')
        assert hsts is not None

        # Verify max-age is at least 31536000 (1 year)
        max_age_match = re.search(r'max-age=(\d+)', hsts, re.IGNORECASE)
        assert max_age_match is not None
        max_age_value = int(max_age_match.group(1))
        assert max_age_value >= 31536000

        # Verify includeSubDomains is present
        assert 'includesubdomains' in hsts.lower()

    def test_should_not_include_x_powered_by_header(self, client):
        """
        Test: X-Powered-By Header Removal

        Verifies that X-Powered-By header is NOT present in responses.
        """
        response = client.get(self.TEST_ENDPOINT)
        assert response.headers.get('X-Powered-By') is None

    def test_should_include_referrer_policy_header(self, client):
        """
        Test: Referrer-Policy Header

        Verifies that Referrer-Policy header is set to 'no-referrer'.
        """
        response = client.get(self.TEST_ENDPOINT)
        assert response.headers.get('Referrer-Policy') == 'no-referrer'

    def test_should_disable_x_xss_protection_header(self, client):
        """
        Test: X-XSS-Protection Header (Modern Best Practice)

        Verifies that X-XSS-Protection is disabled (set to '0').
        """
        response = client.get(self.TEST_ENDPOINT)
        xss_protection = response.headers.get('X-XSS-Protection')
        if xss_protection is not None:
            assert xss_protection == '0'

    def test_should_include_x_dns_prefetch_control_header(self, client):
        """
        Test: X-DNS-Prefetch-Control Header

        Verifies that X-DNS-Prefetch-Control is set to 'off'.
        """
        response = client.get(self.TEST_ENDPOINT)
        assert response.headers.get('X-DNS-Prefetch-Control') == 'off'

    def test_should_include_x_permitted_cross_domain_policies_header(self, client):
        """
        Test: X-Permitted-Cross-Domain-Policies Header

        Verifies that X-Permitted-Cross-Domain-Policies is set to 'none'.
        """
        response = client.get(self.TEST_ENDPOINT)
        assert response.headers.get('X-Permitted-Cross-Domain-Policies') == 'none'

    def test_all_critical_security_headers_present(self, client):
        """
        Test: All Critical Security Headers Present

        Comprehensive verification that all critical security headers
        are present in a single response.
        """
        response = client.get(self.TEST_ENDPOINT)

        critical_headers = [
            'Content-Security-Policy',
            'X-Frame-Options',
            'X-Content-Type-Options',
            'Strict-Transport-Security',
            'Referrer-Policy',
            'X-DNS-Prefetch-Control',
            'X-Permitted-Cross-Domain-Policies',
        ]

        for header in critical_headers:
            assert response.headers.get(header) is not None, \
                f"Missing critical security header: {header}"

        # X-Powered-By should NOT be present
        assert response.headers.get('X-Powered-By') is None
