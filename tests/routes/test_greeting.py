"""
Greeting Endpoint Test Suite

Comprehensive test file for verifying that the GET /api/greeting endpoint
correctly returns a 'Good evening' greeting message with proper JSON structure
and security headers from the middleware stack.

Test Coverage:
- HTTP 200 status code for successful requests
- Response body structure verification (success, message, timestamp)
- Message content 'Good evening' verification
- Timestamp format validation (ISO 8601)
- Content-Type application/json verification
- Security header inheritance (CSP, X-Frame-Options, X-Content-Type-Options)

Equivalent of Node.js: tests/routes/greeting.test.js
"""

import re
from datetime import datetime


class TestGreetingEndpoint:
    """
    Greeting Endpoint Tests

    Test suite for verifying the GET /api/greeting endpoint functions correctly
    and returns the expected response format with security headers.
    """

    TEST_ENDPOINT = '/api/greeting'

    def test_should_return_200_status_code(self, client):
        """
        Test: HTTP 200 Status Code

        Verifies that the greeting endpoint returns a 200 OK status
        for successful GET requests.
        """
        response = client.get(self.TEST_ENDPOINT)
        assert response.status_code == 200

    def test_should_return_content_type_application_json(self, client):
        """
        Test: Content-Type Header

        Verifies that the response Content-Type is application/json.
        """
        response = client.get(self.TEST_ENDPOINT)
        assert 'application/json' in response.content_type

    def test_should_return_success_true_in_response_body(self, client):
        """
        Test: Success Flag in Response Body

        Verifies that the response body contains success: true.
        """
        response = client.get(self.TEST_ENDPOINT)
        data = response.get_json()
        assert 'success' in data
        assert data['success'] is True

    def test_should_return_message_good_evening(self, client):
        """
        Test: Message Content Verification

        Verifies that the response message is exactly 'Good evening'.
        """
        response = client.get(self.TEST_ENDPOINT)
        data = response.get_json()
        assert 'message' in data
        assert data['message'] == 'Good evening'

    def test_should_include_timestamp_in_response(self, client):
        """
        Test: Timestamp in Response Body

        Verifies that the response includes a valid ISO 8601 timestamp.
        """
        response = client.get(self.TEST_ENDPOINT)
        data = response.get_json()
        assert 'timestamp' in data
        # Verify timestamp is a valid ISO 8601 date string
        timestamp = data['timestamp']
        parsed_date = datetime.fromisoformat(timestamp.replace('Z', '+00:00'))
        assert parsed_date is not None

    def test_should_return_complete_response_structure(self, client):
        """
        Test: Complete Response Structure

        Verifies the complete response body matches the expected format
        with all required fields present and correctly typed.
        """
        response = client.get(self.TEST_ENDPOINT)
        data = response.get_json()
        assert data['success'] is True
        assert data['message'] == 'Good evening'
        assert 'timestamp' in data
        assert isinstance(data['timestamp'], str)

    def test_should_include_content_security_policy_header(self, client):
        """
        Test: Content-Security-Policy Header

        Verifies that the greeting endpoint inherits the CSP header.
        """
        response = client.get(self.TEST_ENDPOINT)
        csp = response.headers.get('Content-Security-Policy')
        assert csp is not None
        assert re.search(r"default-src\s+'self'", csp)

    def test_should_include_x_frame_options_header(self, client):
        """
        Test: X-Frame-Options Header

        Verifies that the X-Frame-Options header is present to prevent
        clickjacking attacks.
        """
        response = client.get(self.TEST_ENDPOINT)
        x_frame = response.headers.get('X-Frame-Options')
        assert x_frame is not None
        assert x_frame.upper() in ('SAMEORIGIN', 'DENY')

    def test_should_include_x_content_type_options_nosniff(self, client):
        """
        Test: X-Content-Type-Options Header

        Verifies that X-Content-Type-Options is set to 'nosniff'.
        """
        response = client.get(self.TEST_ENDPOINT)
        assert response.headers.get('X-Content-Type-Options') == 'nosniff'

    def test_should_not_include_x_powered_by_header(self, client):
        """
        Test: X-Powered-By Header Removal

        Verifies that the X-Powered-By header is NOT present.
        """
        response = client.get(self.TEST_ENDPOINT)
        assert response.headers.get('X-Powered-By') is None

    def test_should_include_strict_transport_security_header(self, client):
        """
        Test: Strict-Transport-Security Header

        Verifies that HSTS header is present for secure transport enforcement.
        """
        response = client.get(self.TEST_ENDPOINT)
        hsts = response.headers.get('Strict-Transport-Security')
        assert hsts is not None
        assert 'max-age=' in hsts
