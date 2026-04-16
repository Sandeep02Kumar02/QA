"""
Input Validation Security Tests

Test suite for input validation and sanitization middleware.
Tests the validator module functions for string, email, integer,
boolean, ID validation, and sanitization.

Equivalent of Node.js: tests/security/validation.test.js
"""

import pytest
from src.middleware.validators import (
    ValidationError,
    validate_string,
    validate_email,
    validate_integer,
    validate_boolean,
    validate_id,
    sanitize_string,
    sanitize_html,
)


class TestValidateString:
    """Tests for validate_string function."""

    def test_accepts_valid_string(self):
        """Validates a normal string passes validation."""
        result = validate_string('hello world', 'test_field')
        assert result == 'hello world'

    def test_trims_whitespace(self):
        """Validates whitespace is trimmed from strings."""
        result = validate_string('  hello  ', 'test_field')
        assert result == 'hello'

    def test_rejects_empty_string(self):
        """Validates empty strings are rejected."""
        with pytest.raises(ValidationError) as exc_info:
            validate_string('', 'test_field')
        assert 'required' in str(exc_info.value).lower() or 'empty' in str(exc_info.value).lower()

    def test_rejects_whitespace_only_string(self):
        """Validates whitespace-only strings are rejected after trimming."""
        with pytest.raises(ValidationError) as exc_info:
            validate_string('   ', 'test_field')
        assert 'required' in str(exc_info.value).lower() or 'empty' in str(exc_info.value).lower()

    def test_rejects_string_exceeding_max_length(self):
        """Validates strings exceeding max length are rejected."""
        long_string = 'a' * 300
        with pytest.raises(ValidationError) as exc_info:
            validate_string(long_string, 'test_field', max_length=255)
        assert 'length' in str(exc_info.value).lower() or 'exceed' in str(exc_info.value).lower() or 'long' in str(exc_info.value).lower()

    def test_rejects_string_below_min_length(self):
        """Validates strings below min length are rejected."""
        with pytest.raises(ValidationError) as exc_info:
            validate_string('ab', 'test_field', min_length=3)
        assert 'length' in str(exc_info.value).lower() or 'short' in str(exc_info.value).lower() or 'at least' in str(exc_info.value).lower()

    def test_accepts_string_at_exact_max_length(self):
        """Validates strings at exactly max length are accepted."""
        result = validate_string('abcde', 'test_field', max_length=5)
        assert result == 'abcde'

    def test_accepts_string_at_exact_min_length(self):
        """Validates strings at exactly min length are accepted."""
        result = validate_string('abc', 'test_field', min_length=3)
        assert result == 'abc'

    def test_rejects_none_value(self):
        """Validates None values are rejected."""
        with pytest.raises(ValidationError):
            validate_string(None, 'test_field')

    def test_rejects_non_string_type(self):
        """Validates non-string types are rejected."""
        with pytest.raises(ValidationError):
            validate_string(123, 'test_field')

    def test_escapes_html_in_string(self):
        """Validates HTML characters are escaped."""
        result = validate_string('<script>alert("xss")</script>', 'test_field')
        assert '<script>' not in result
        assert '&lt;' in result or '<' not in result


class TestValidateEmail:
    """Tests for validate_email function."""

    def test_accepts_valid_email(self):
        """Validates a standard email address passes."""
        result = validate_email('user@example.com', 'email')
        assert result == 'user@example.com'

    def test_accepts_valid_email_with_subdomain(self):
        """Validates email with subdomain passes."""
        result = validate_email('user@mail.example.com', 'email')
        assert result == 'user@mail.example.com'

    def test_accepts_email_with_plus(self):
        """Validates email with plus addressing passes."""
        result = validate_email('user+tag@example.com', 'email')
        assert result == 'user+tag@example.com'

    def test_rejects_invalid_email_no_at(self):
        """Validates email without @ is rejected."""
        with pytest.raises(ValidationError) as exc_info:
            validate_email('userexample.com', 'email')
        assert 'email' in str(exc_info.value).lower() or 'invalid' in str(exc_info.value).lower()

    def test_rejects_invalid_email_no_domain(self):
        """Validates email without domain is rejected."""
        with pytest.raises(ValidationError) as exc_info:
            validate_email('user@', 'email')
        assert 'email' in str(exc_info.value).lower() or 'invalid' in str(exc_info.value).lower()

    def test_rejects_empty_email(self):
        """Validates empty email is rejected."""
        with pytest.raises(ValidationError):
            validate_email('', 'email')

    def test_normalizes_email_to_lowercase(self):
        """Validates email is normalized to lowercase."""
        result = validate_email('User@Example.COM', 'email')
        assert result == 'user@example.com'

    def test_rejects_none_email(self):
        """Validates None email is rejected."""
        with pytest.raises(ValidationError):
            validate_email(None, 'email')


class TestValidateInteger:
    """Tests for validate_integer function."""

    def test_accepts_valid_integer(self):
        """Validates a positive integer passes."""
        result = validate_integer(42, 'count')
        assert result == 42

    def test_accepts_zero(self):
        """Validates zero passes."""
        result = validate_integer(0, 'count')
        assert result == 0

    def test_accepts_negative_integer(self):
        """Validates negative integer passes."""
        result = validate_integer(-5, 'count')
        assert result == -5

    def test_accepts_string_integer(self):
        """Validates a string integer is converted."""
        result = validate_integer('42', 'count')
        assert result == 42

    def test_rejects_float_value(self):
        """Validates float values are rejected."""
        with pytest.raises(ValidationError):
            validate_integer(3.14, 'count')

    def test_rejects_non_numeric_string(self):
        """Validates non-numeric strings are rejected."""
        with pytest.raises(ValidationError):
            validate_integer('abc', 'count')

    def test_rejects_value_below_min(self):
        """Validates values below minimum are rejected."""
        with pytest.raises(ValidationError) as exc_info:
            validate_integer(0, 'count', min_val=1)
        assert 'min' in str(exc_info.value).lower() or 'at least' in str(exc_info.value).lower() or 'greater' in str(exc_info.value).lower()

    def test_rejects_value_above_max(self):
        """Validates values above maximum are rejected."""
        with pytest.raises(ValidationError) as exc_info:
            validate_integer(101, 'count', max_val=100)
        assert 'max' in str(exc_info.value).lower() or 'exceed' in str(exc_info.value).lower() or 'less' in str(exc_info.value).lower()

    def test_accepts_value_at_min(self):
        """Validates value at minimum boundary passes."""
        result = validate_integer(1, 'count', min_val=1)
        assert result == 1

    def test_accepts_value_at_max(self):
        """Validates value at maximum boundary passes."""
        result = validate_integer(100, 'count', max_val=100)
        assert result == 100

    def test_rejects_none(self):
        """Validates None values are rejected."""
        with pytest.raises(ValidationError):
            validate_integer(None, 'count')


class TestValidateBoolean:
    """Tests for validate_boolean function."""

    def test_accepts_true(self):
        """Validates boolean True passes."""
        result = validate_boolean(True, 'flag')
        assert result is True

    def test_accepts_false(self):
        """Validates boolean False passes."""
        result = validate_boolean(False, 'flag')
        assert result is False

    def test_accepts_string_true(self):
        """Validates string 'true' is converted."""
        result = validate_boolean('true', 'flag')
        assert result is True

    def test_accepts_string_false(self):
        """Validates string 'false' is converted."""
        result = validate_boolean('false', 'flag')
        assert result is False

    def test_accepts_integer_1(self):
        """Validates integer 1 is converted to True."""
        result = validate_boolean(1, 'flag')
        assert result is True

    def test_accepts_integer_0(self):
        """Validates integer 0 is converted to False."""
        result = validate_boolean(0, 'flag')
        assert result is False

    def test_rejects_non_boolean_string(self):
        """Validates non-boolean strings are rejected."""
        with pytest.raises(ValidationError):
            validate_boolean('maybe', 'flag')

    def test_rejects_none(self):
        """Validates None values are rejected."""
        with pytest.raises(ValidationError):
            validate_boolean(None, 'flag')


class TestValidateId:
    """Tests for validate_id function."""

    def test_accepts_valid_uuid(self):
        """Validates UUID format is accepted."""
        result = validate_id('550e8400-e29b-41d4-a716-446655440000', 'id')
        assert result == '550e8400-e29b-41d4-a716-446655440000'

    def test_accepts_numeric_id(self):
        """Validates numeric string ID is accepted."""
        result = validate_id('12345', 'id')
        assert result == '12345'

    def test_accepts_integer_id(self):
        """Validates integer ID is accepted."""
        result = validate_id(12345, 'id')
        assert str(result) == '12345'

    def test_accepts_mongodb_objectid(self):
        """Validates MongoDB ObjectId format is accepted."""
        result = validate_id('507f1f77bcf86cd799439011', 'id')
        assert result == '507f1f77bcf86cd799439011'

    def test_rejects_empty_id(self):
        """Validates empty IDs are rejected."""
        with pytest.raises(ValidationError):
            validate_id('', 'id')

    def test_rejects_none_id(self):
        """Validates None IDs are rejected."""
        with pytest.raises(ValidationError):
            validate_id(None, 'id')


class TestSanitizeString:
    """Tests for sanitize_string function."""

    def test_sanitizes_html_tags(self):
        """Validates HTML tags are removed or escaped."""
        result = sanitize_string('<b>bold</b>')
        assert '<b>' not in result
        assert '</b>' not in result

    def test_preserves_plain_text(self):
        """Validates plain text is preserved."""
        result = sanitize_string('hello world')
        assert result == 'hello world'

    def test_trims_whitespace(self):
        """Validates whitespace is trimmed."""
        result = sanitize_string('  hello  ')
        assert result == 'hello'

    def test_handles_empty_string(self):
        """Validates empty string handling."""
        result = sanitize_string('')
        assert result == ''

    def test_sanitizes_script_tags(self):
        """Validates script tags are removed or escaped."""
        result = sanitize_string('<script>alert("xss")</script>')
        assert '<script>' not in result
        assert 'alert' not in result or '&lt;' in result


class TestSanitizeHtml:
    """Tests for sanitize_html function."""

    def test_escapes_html_entities(self):
        """Validates HTML entities are escaped."""
        result = sanitize_html('<div>test</div>')
        assert '&lt;' in result
        assert '&gt;' in result

    def test_preserves_plain_text(self):
        """Validates plain text is unchanged."""
        result = sanitize_html('hello world')
        assert result == 'hello world'

    def test_escapes_ampersand(self):
        """Validates ampersands are escaped."""
        result = sanitize_html('a & b')
        assert '&amp;' in result

    def test_escapes_quotes(self):
        """Validates quote characters are escaped."""
        result = sanitize_html('say "hello"')
        assert '&quot;' in result or '"' not in result.replace('&quot;', '')

    def test_handles_empty_string(self):
        """Validates empty string handling."""
        result = sanitize_html('')
        assert result == ''


class TestValidateRequestDecorator:
    """Tests for the validate_request decorator in Flask context."""

    def test_decorator_exists(self):
        """Validates the validate_request decorator is importable."""
        from src.middleware.validators import validate_request
        assert callable(validate_request)

    def test_validation_error_class(self):
        """Validates ValidationError has the expected attributes."""
        error = ValidationError('Test error', 'test_field', 'invalid_value')
        assert error.field == 'test_field'
        assert error.value == 'invalid_value'
        assert 'Test error' in str(error)
