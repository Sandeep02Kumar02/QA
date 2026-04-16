"""
Pytest Configuration and Shared Fixtures

Provides test fixtures for the Flask test client and application
instances used across all test suites.
"""

import os
import pytest

# Ensure test environment
os.environ['FLASK_ENV'] = 'development'
os.environ['NODE_ENV'] = 'test'


@pytest.fixture(scope='session')
def app():
    """
    Creates a Flask application instance for testing.

    Yields:
        Flask: The Flask application configured for testing.
    """
    from src.app import create_app
    test_app = create_app(testing=True)
    test_app.config['TESTING'] = True
    yield test_app


@pytest.fixture()
def client(app):
    """
    Creates a Flask test client.

    Args:
        app: The Flask application fixture.

    Yields:
        FlaskClient: The test client for making HTTP requests.
    """
    with app.test_client() as test_client:
        yield test_client


@pytest.fixture()
def runner(app):
    """
    Creates a Flask CLI test runner.

    Args:
        app: The Flask application fixture.

    Yields:
        FlaskCliRunner: The CLI test runner.
    """
    yield app.test_cli_runner()
