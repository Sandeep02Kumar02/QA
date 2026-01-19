"""
Centralized Configuration Module

This module provides a centralized configuration layer for the Flask application.
It loads environment variables using python-dotenv and exports a validated configuration
object that other modules can use instead of accessing os.environ directly.

Usage:
    from src.config import config

    # Access configuration values
    print(f"Server running on port {config.port}")

    # Use computed properties for environment checks
    if config.is_development:
        print("Running in development mode")

Environment Variables:
    NODE_ENV    - Runtime environment (development, production, test)
    PORT        - Server listening port (default: 3000)
    LOG_LEVEL   - Minimum log level to output (error, warn, info, http, debug)
"""

import os
from dotenv import load_dotenv

# Load environment variables from .env file into os.environ
# This must happen before accessing any environment variables
load_dotenv()


# Valid environment names for the application
VALID_ENVIRONMENTS = ['development', 'production', 'test']

# Valid log levels supported by Python logging
VALID_LOG_LEVELS = ['error', 'warn', 'warning', 'info', 'http', 'debug']

# Default values
DEFAULT_PORT = 3000
DEFAULT_ENVIRONMENT = 'development'
DEFAULT_LOG_LEVEL = 'info'


class ConfigurationError(Exception):
    """Exception raised for configuration validation errors."""
    pass


def parse_port(port_value: str | None) -> int:
    """
    Parses and validates the port number from environment variable.

    Args:
        port_value: The PORT environment variable value

    Returns:
        A valid port number

    Raises:
        ConfigurationError: If the port is not a valid number or out of range
    """
    if port_value is None or port_value == '':
        return DEFAULT_PORT

    try:
        parsed_port = int(port_value)
    except ValueError:
        raise ConfigurationError(
            f'Invalid PORT value: "{port_value}". PORT must be a valid integer.'
        )

    if parsed_port < 1 or parsed_port > 65535:
        raise ConfigurationError(
            f'Invalid PORT value: {parsed_port}. PORT must be between 1 and 65535.'
        )

    return parsed_port


def validate_environment(env_value: str | None) -> str:
    """
    Validates and returns the environment name.

    Args:
        env_value: The NODE_ENV environment variable value

    Returns:
        A valid environment name

    Raises:
        ConfigurationError: If the environment is not one of the valid options
    """
    if env_value is None or env_value == '':
        return DEFAULT_ENVIRONMENT

    normalized_env = env_value.lower().strip()

    if normalized_env not in VALID_ENVIRONMENTS:
        raise ConfigurationError(
            f'Invalid NODE_ENV value: "{env_value}". '
            f'Must be one of: {", ".join(VALID_ENVIRONMENTS)}.'
        )

    return normalized_env


def validate_log_level(log_level_value: str | None) -> str:
    """
    Validates and returns the log level.

    Args:
        log_level_value: The LOG_LEVEL environment variable value

    Returns:
        A valid log level

    Raises:
        ConfigurationError: If the log level is not one of the valid options
    """
    if log_level_value is None or log_level_value == '':
        return DEFAULT_LOG_LEVEL

    normalized_level = log_level_value.lower().strip()

    # Map 'warn' to 'warning' for Python logging compatibility
    if normalized_level == 'warn':
        normalized_level = 'warning'

    # Handle 'http' as 'info' level (Python doesn't have http level by default)
    if normalized_level == 'http':
        normalized_level = 'info'

    valid_python_levels = ['error', 'warning', 'info', 'debug']
    if normalized_level not in valid_python_levels:
        raise ConfigurationError(
            f'Invalid LOG_LEVEL value: "{log_level_value}". '
            f'Must be one of: {", ".join(VALID_LOG_LEVELS)}.'
        )

    return normalized_level


def log_port_warning(port: int) -> None:
    """
    Logs a warning message to console if using non-standard port.

    Args:
        port: The configured port number
    """
    if port != DEFAULT_PORT:
        # Using print here since logger module depends on config
        # and we need to avoid circular dependencies
        print(
            f'[Config] Warning: Server configured to use non-standard port {port} '
            f'(default is {DEFAULT_PORT})'
        )


class Config:
    """
    Application configuration object.

    This object provides centralized access to all configuration values.
    All modules should import this configuration instead of accessing
    os.environ directly to ensure consistent behavior and validation.

    Attributes:
        port: Server port number (1-65535, default: 3000)
        env: Environment name ('development', 'production', or 'test')
        log_level: Logging level ('error', 'warning', 'info', 'debug')
        is_development: True if running in development environment
        is_production: True if running in production environment
    """

    def __init__(self):
        """Initialize configuration from environment variables."""
        self._port = parse_port(os.environ.get('PORT'))
        self._env = validate_environment(os.environ.get('NODE_ENV'))
        self._log_level = validate_log_level(os.environ.get('LOG_LEVEL'))

        # Log warning for non-standard port (useful for debugging)
        log_port_warning(self._port)

    @property
    def port(self) -> int:
        """Server port number."""
        return self._port

    @property
    def env(self) -> str:
        """Current environment name."""
        return self._env

    @property
    def log_level(self) -> str:
        """Application log level."""
        return self._log_level

    @property
    def is_development(self) -> bool:
        """Convenience property to check if running in development environment."""
        return self._env == 'development'

    @property
    def is_production(self) -> bool:
        """Convenience property to check if running in production environment."""
        return self._env == 'production'

    def __repr__(self) -> str:
        """String representation of configuration."""
        return (
            f'Config(port={self.port}, env="{self.env}", '
            f'log_level="{self.log_level}")'
        )


# Create and export the configuration instance
# This is a singleton pattern - all modules import the same instance
config = Config()

# Export for convenience
__all__ = ['config', 'Config', 'ConfigurationError']
