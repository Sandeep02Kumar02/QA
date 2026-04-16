"""
Input Validation Middleware Module

Provides reusable validation functions and sanitizers for preventing
injection attacks. Implements comprehensive input validation, sanitization,
and XSS prevention.

Functions serve dual purposes:
1. Standalone validation: validate_string(value, field_name, ...) -> validated value
2. Decorator rules: via validate_request decorator with rule factories

Equivalent of Node.js: src/middleware/validator.js
"""

import re
import html
from functools import wraps
from flask import request, jsonify


class ValidationError(Exception):
    """Custom exception for validation errors.

    Can be instantiated in two ways:
    - ValidationError(errors_list)           — list of error dicts
    - ValidationError(message, field, value)  — convenience form
    """

    def __init__(self, message_or_errors, field=None, value=None):
        """
        Args:
            message_or_errors: Either a string message or a list of error dicts.
            field (str, optional): Field name (used when message_or_errors is a string).
            value (optional): The invalid value (used when message_or_errors is a string).
        """
        if isinstance(message_or_errors, list):
            super().__init__('Validation failed')
            self.errors = message_or_errors
            self.field = message_or_errors[0].get('field') if message_or_errors else None
            self.value = message_or_errors[0].get('value') if message_or_errors else None
        else:
            super().__init__(str(message_or_errors))
            self.errors = [{
                'field': field,
                'message': str(message_or_errors),
                'value': value,
                'location': 'body',
            }]
            self.field = field
            self.value = value


def validate_request(validation_rules):
    """
    Decorator that validates request data against provided rules
    and handles validation errors by returning a 400 JSON response.

    Attaches sanitized/validated data to request as validated_data attribute.

    Args:
        validation_rules (list): List of validation rule functions.

    Returns:
        function: Decorated route handler.
    """
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            errors = []
            validated_data = {}
            data = {}

            # Merge body and query data
            if request.is_json and request.get_json(silent=True):
                data.update(request.get_json(silent=True))
            if request.args:
                data.update(request.args.to_dict())
            if request.view_args:
                data.update(request.view_args)

            for rule in validation_rules:
                try:
                    result = rule(data, request)
                    if result is not None:
                        validated_data.update(result)
                except ValidationError as e:
                    errors.extend(e.errors)

            if errors:
                return jsonify({
                    'success': False,
                    'message': 'Validation failed',
                    'errors': errors,
                }), 400

            request.validated_data = validated_data
            return fn(*args, **kwargs)
        return wrapper
    return decorator


# ===========================================================================
# Standalone Validation Functions
# ===========================================================================
# These functions accept (value, field_name, **options) and either return the
# validated/sanitised value or raise ValidationError.
# ===========================================================================


def validate_string(value, field_name, min_length=None, max_length=None):
    """
    Validates and sanitises a string value.

    Args:
        value: The value to validate.
        field_name (str): Name of the field being validated.
        min_length (int, optional): Minimum allowed length.
        max_length (int, optional): Maximum allowed length.

    Returns:
        str: The trimmed, HTML-escaped string.

    Raises:
        ValidationError: If validation fails.
    """
    if value is None:
        raise ValidationError(f'{field_name} is required and must not be empty', field_name, value)

    if not isinstance(value, str):
        raise ValidationError(f'{field_name} must be a string', field_name, value)

    trimmed = value.strip()
    if not trimmed:
        raise ValidationError(f'{field_name} is required and must not be empty', field_name, value)

    # Escape HTML entities for XSS protection
    sanitised = html.escape(trimmed)

    if min_length is not None and len(trimmed) < min_length:
        raise ValidationError(
            f'{field_name} must be at least {min_length} characters long',
            field_name, value,
        )

    if max_length is not None and len(trimmed) > max_length:
        raise ValidationError(
            f'{field_name} must not exceed {max_length} characters in length',
            field_name, value,
        )

    return sanitised


def validate_email(value, field_name):
    """
    Validates an email address and normalises it to lowercase.

    Args:
        value: The value to validate.
        field_name (str): Name of the field being validated.

    Returns:
        str: Lowercase, trimmed email address.

    Raises:
        ValidationError: If validation fails.
    """
    _EMAIL_RE = re.compile(
        r'^[a-zA-Z0-9.!#$%&\'*+/=?^_`{|}~-]+@[a-zA-Z0-9]'
        r'(?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?'
        r'(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$'
    )

    if value is None:
        raise ValidationError(f'{field_name} is required', field_name, value)

    if not isinstance(value, str):
        raise ValidationError(f'{field_name} must be a valid email address', field_name, value)

    trimmed = value.strip()
    if not trimmed:
        raise ValidationError(f'{field_name} is required', field_name, value)

    normalised = trimmed.lower()
    if not _EMAIL_RE.match(normalised):
        raise ValidationError(f'{field_name} must be a valid email address', field_name, value)

    return normalised


def validate_integer(value, field_name, min_val=None, max_val=None):
    """
    Validates and converts a value to an integer with optional range constraints.

    Args:
        value: The value to validate.
        field_name (str): Name of the field being validated.
        min_val (int, optional): Minimum allowed value.
        max_val (int, optional): Maximum allowed value.

    Returns:
        int: The validated integer.

    Raises:
        ValidationError: If validation fails.
    """
    if value is None:
        raise ValidationError(f'{field_name} is required', field_name, value)

    # Reject floats (non-integer numbers)
    if isinstance(value, float):
        raise ValidationError(f'{field_name} must be an integer', field_name, value)

    # Reject booleans (bool is subclass of int in Python)
    if isinstance(value, bool):
        raise ValidationError(f'{field_name} must be an integer', field_name, value)

    try:
        if isinstance(value, str):
            # Must be a pure integer string (no decimal point)
            if '.' in value:
                raise ValueError
            int_value = int(value)
        else:
            int_value = int(value)
    except (ValueError, TypeError):
        raise ValidationError(f'{field_name} must be an integer', field_name, value)

    if min_val is not None and int_value < min_val:
        raise ValidationError(
            f'{field_name} must be at least {min_val}',
            field_name, value,
        )

    if max_val is not None and int_value > max_val:
        raise ValidationError(
            f'{field_name} must not exceed {max_val}',
            field_name, value,
        )

    return int_value


def validate_boolean(value, field_name):
    """
    Validates and converts a value to a boolean.

    Accepts: True/False, 'true'/'false', 1/0

    Args:
        value: The value to validate.
        field_name (str): Name of the field being validated.

    Returns:
        bool: The validated boolean.

    Raises:
        ValidationError: If validation fails.
    """
    if value is None:
        raise ValidationError(f'{field_name} must be a boolean', field_name, value)

    if isinstance(value, bool):
        return value

    if isinstance(value, int):
        if value in (0, 1):
            return bool(value)
        raise ValidationError(f'{field_name} must be a boolean', field_name, value)

    if isinstance(value, str):
        lower = value.strip().lower()
        if lower in ('true', '1', 'yes'):
            return True
        if lower in ('false', '0', 'no'):
            return False

    raise ValidationError(f'{field_name} must be a boolean', field_name, value)


def validate_id(value, field_name, format_type='any'):
    """
    Validates an ID value (UUID, MongoDB ObjectId, integer, or any string).

    Args:
        value: The value to validate.
        field_name (str): Name of the field being validated.
        format_type (str): 'uuid', 'mongodb', 'int', or 'any' (default).

    Returns:
        str: The validated ID as a string.

    Raises:
        ValidationError: If validation fails.
    """
    _UUID_RE = re.compile(
        r'^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$',
        re.IGNORECASE,
    )
    _MONGO_RE = re.compile(r'^[0-9a-f]{24}$', re.IGNORECASE)

    if value is None:
        raise ValidationError(f'{field_name} is required', field_name, value)

    str_value = str(value).strip()
    if not str_value:
        raise ValidationError(f'{field_name} is required', field_name, value)

    sanitised = html.escape(str_value)

    if format_type == 'uuid' and not _UUID_RE.match(sanitised):
        raise ValidationError(f'{field_name} must be a valid UUID', field_name, value)

    if format_type == 'mongodb' and not _MONGO_RE.match(sanitised):
        raise ValidationError(
            f'{field_name} must be a valid MongoDB ObjectId', field_name, value,
        )

    if format_type == 'int':
        try:
            int(sanitised)
        except (ValueError, TypeError):
            raise ValidationError(
                f'{field_name} must be a valid integer ID', field_name, value,
            )

    return sanitised


# ===========================================================================
# Rule-factory functions for use with @validate_request decorator
# ===========================================================================


def string_rule(field, min_length=None, max_length=None, optional=False, message=None):
    """Creates a validation rule function for string fields."""
    def rule(data, req):
        value = data.get(field)
        if value is None or (isinstance(value, str) and not value.strip()):
            if optional:
                return {}
            raise ValidationError([{
                'field': field,
                'message': message or f'{field} is required',
                'value': value,
                'location': 'body',
            }])
        if not isinstance(value, str):
            raise ValidationError([{
                'field': field,
                'message': message or f'{field} must be a string',
                'value': value,
                'location': 'body',
            }])
        trimmed = value.strip()
        sanitised = html.escape(trimmed)
        if min_length is not None and len(trimmed) < min_length:
            raise ValidationError([{
                'field': field,
                'message': message or f'{field} must be at least {min_length} characters',
                'value': value,
                'location': 'body',
            }])
        if max_length is not None and len(trimmed) > max_length:
            raise ValidationError([{
                'field': field,
                'message': message or f'{field} must not exceed {max_length} characters',
                'value': value,
                'location': 'body',
            }])
        return {field: sanitised}
    return rule


def email_rule(field, optional=False, message=None):
    """Creates a validation rule function for email fields."""
    email_pattern = re.compile(
        r'^[a-zA-Z0-9.!#$%&\'*+/=?^_`{|}~-]+@[a-zA-Z0-9]'
        r'(?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?'
        r'(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$'
    )

    def rule(data, req):
        value = data.get(field)
        if not value or (isinstance(value, str) and not value.strip()):
            if optional:
                return {}
            raise ValidationError([{
                'field': field,
                'message': f'{field} is required',
                'value': value,
                'location': 'body',
            }])
        if not isinstance(value, str):
            raise ValidationError([{
                'field': field,
                'message': message or 'Invalid email format',
                'value': value,
                'location': 'body',
            }])
        normalised = value.strip().lower()
        if not email_pattern.match(normalised):
            raise ValidationError([{
                'field': field,
                'message': message or 'Invalid email format',
                'value': normalised,
                'location': 'body',
            }])
        return {field: normalised}
    return rule


# ===========================================================================
# Sanitisation Utilities
# ===========================================================================


def sanitize_string(value):
    """
    Sanitizes a string by trimming whitespace and escaping HTML entities
    so that the output is safe to render in an HTML context.

    Args:
        value (str): The string to sanitize.

    Returns:
        str: Sanitized string with HTML entities escaped and whitespace trimmed.
    """
    if not isinstance(value, str):
        return value
    return html.escape(value.strip(), quote=True)


def sanitize_html(value):
    """
    Escapes HTML entities in a string so that it is safe
    to render in an HTML context.

    Converts: < > & " ' into their HTML entity equivalents.

    Args:
        value (str): The string to escape.

    Returns:
        str: String with HTML entities escaped.
    """
    if not isinstance(value, str):
        return value
    return html.escape(value, quote=True)
