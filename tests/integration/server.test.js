/**
 * Server Entry-Point HTTP Integration Test Suite
 *
 * Comprehensive behavior-driven tests for the real Express application exported
 * by `src/index.js` (the server bootstrap the user referred to as "server.js").
 *
 * Coverage dimensions (per the requested test plan):
 * - HTTP responses .... JSON body shape/values for GET /api + four health endpoints
 * - Status codes ...... 200 (success), 404 (unknown route / unsupported method),
 *                       400 (malformed JSON), 413 (oversized payload)
 * - Headers ........... Content-Type, representative Helmet set, X-Powered-By absence
 *                       (including on error responses)
 * - Error handling .... operational 404 shape + generic 500 sanitization (inline fixture)
 * - Edge cases ........ malformed JSON, oversized body, unsupported method, deep path
 *
 * Conventions mirror tests/security/*: Real App Import + Supertest, lowercase header
 * keys, multi-assertion style (status + body + headers), and 'should ...' naming.
 * Importing the app under NODE_ENV=test does NOT bind a listener (auto-start guard in
 * src/index.js); Supertest binds an ephemeral port automatically.
 *
 * @module tests/integration/server.test
 * @requires supertest
 * @requires jest
 */

import { jest } from '@jest/globals';
import request from 'supertest';
import express from 'express';
import { app } from '../../src/index.js';
import errorHandler, { createError, asyncHandler } from '../../src/middleware/errorHandler.js';

/**
 * Builds a minimal inline fixture app that wires the SAME centralized error
 * handler around a route that throws a NON-operational error. This deterministically
 * exercises the generic-500 branch that the live routes never reach -- without
 * modifying any file under src/**. Mirrors the inline express() fixture idiom in
 * tests/security/validation.test.js.
 *
 * @param {Function} handler - the errorHandler instance to mount (default: the
 *   statically imported one, which runs in development/test mode).
 * @returns {express.Application}
 */
const createErrorApp = (handler = errorHandler) => {
  const fixture = express();
  fixture.use(express.json());
  fixture.get('/boom', () => {
    // Plain Error: no `status`, no `isOperational` -> falls through to generic 500.
    throw new Error('INTERNAL_SECRET_boom_detail');
  });
  fixture.use(handler);
  return fixture;
};

/**
 * Builds a minimal inline fixture app whose single route forwards a CALLER-SUPPLIED
 * error object to the centralized error handler via `next(error)`. This lets each
 * test deterministically drive a specific branch of `formatErrorResponse`
 * (express-validator `.array()`, generic `.errors[]`, rate-limit, HTTP-status map)
 * that the live application routes never reach -- without touching any file under
 * src/**. Mirrors the inline express() fixture idiom in tests/security/*.
 *
 * @param {Error} error - the error object to forward to the error handler.
 * @param {Function} handler - the errorHandler instance to mount (default: the
 *   statically imported one, which runs in development/test mode).
 * @returns {express.Application}
 */
const createThrowingApp = (error, handler = errorHandler) => {
  const fixture = express();
  fixture.use(express.json());
  fixture.get('/throw', (req, res, next) => {
    next(error);
  });
  fixture.use(handler);
  return fixture;
};

describe('Server HTTP Surface - Discovery Root (GET /api) Tests', () => {
  test('should return 200 with API discovery metadata and JSON content type', async () => {
    const res = await request(app).get('/api').expect(200);

    expect(res.headers['content-type']).toMatch(/json/);
    expect(res.body.success).toBe(true);
    expect(res.body.message).toBe('Secure Express API');
    // version may resolve from npm_package_version/APP_VERSION at runtime: assert TYPE.
    expect(typeof res.body.version).toBe('string');
    expect(res.body.version.length).toBeGreaterThan(0);
    // timestamp must be a parseable ISO date string.
    expect(Number.isNaN(Date.parse(res.body.timestamp))).toBe(false);
    expect(res.body.endpoints).toEqual({
      health: '/api/health',
      healthReady: '/api/health/ready',
      healthLive: '/api/health/live',
      healthInfo: '/api/health/info'
    });
  });

  test('should include representative Helmet headers and omit X-Powered-By on GET /api', async () => {
    const res = await request(app).get('/api').expect(200);

    // Representative subset only (headers.test.js owns the full Helmet matrix).
    expect(res.headers['content-security-policy']).toBeDefined();
    expect(res.headers['content-security-policy']).toContain("default-src 'self'");
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });
});

describe('Server HTTP Surface - Health Endpoints Tests', () => {
  test('should return 200 healthy on GET /api/health', async () => {
    const res = await request(app).get('/api/health').expect(200);

    expect(res.headers['content-type']).toMatch(/json/);
    expect(res.body.status).toBe('healthy');
    expect(res.body.timestamp).toBeDefined();
    expect(Number.isNaN(Date.parse(res.body.timestamp))).toBe(false);
  });

  test('should return 200 ready with checks.server ok on GET /api/health/ready', async () => {
    const res = await request(app).get('/api/health/ready').expect(200);

    expect(res.body.status).toBe('ready');
    expect(res.body.checks).toBeDefined();
    expect(res.body.checks.server).toBe('ok');
    // NOTE: the 503 'not_ready' branch is a guarded/unreachable contract because
    // checks.server is hardcoded 'ok' in source; we assert the ready contract only.
  });

  test('should return 200 alive with numeric uptime on GET /api/health/live', async () => {
    const res = await request(app).get('/api/health/live').expect(200);

    expect(res.body.status).toBe('alive');
    expect(typeof res.body.uptime).toBe('number');
  });

  test('should return 200 info with version/environment/uptime/nodeVersion on GET /api/health/info', async () => {
    const res = await request(app).get('/api/health/info').expect(200);

    expect(res.body.status).toBe('healthy');
    expect(res.body.version).toBeDefined();
    expect(res.body.environment).toBeDefined();
    expect(typeof res.body.uptime).toBe('number');
    expect(res.body.nodeVersion).toBe(process.version);
  });
});

describe('Server HTTP Surface - Error Handling Tests', () => {
  test('should return operational 404 with method and path message for an unknown route', async () => {
    const res = await request(app).get('/api/this-route-does-not-exist-xyz').expect(404);

    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/route not found/i);
    expect(res.body.message).toContain('GET');
    expect(res.body.message).toContain('/api/this-route-does-not-exist-xyz');
    // Operational branch wins over the generic HTTP-status branch.
    expect(res.body.error).toBe('OPERATIONAL_ERROR');
    // Helmet headers ARE applied on error responses; X-Powered-By removed.
    expect(res.headers['content-security-policy']).toBeDefined();
    expect(res.headers['x-powered-by']).toBeUndefined();
  });

  test('should return development-style 500 (error name + stack) for a non-operational error via fixture', async () => {
    // NODE_ENV is 'test' (not production) so errorHandler uses its development branch.
    const res = await request(createErrorApp()).get('/boom').expect(500);

    expect(res.body.success).toBe(false);
    expect(res.body.error).toBe('Error'); // err.name
    expect(res.body.stack).toBeDefined();
    expect(res.headers['content-type']).toMatch(/json/);
    expect(res.headers['x-powered-by']).toBeUndefined();
  });

  test('should sanitize 500 responses in production (generic message, no stack) via fixture', async () => {
    const original = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';
    jest.resetModules();
    try {
      // Fresh import re-evaluates the module-load `isProduction` constant as true.
      const { default: prodErrorHandler } = await import('../../src/middleware/errorHandler.js');
      const res = await request(createErrorApp(prodErrorHandler)).get('/boom').expect(500);

      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe('An unexpected error occurred');
      expect(res.body.stack).toBeUndefined();
      expect(res.body.error).toBeUndefined();
      // No leakage of the internal error message.
      expect(JSON.stringify(res.body)).not.toContain('INTERNAL_SECRET_boom_detail');
      expect(res.headers['x-powered-by']).toBeUndefined();
    } finally {
      process.env.NODE_ENV = original;
      jest.resetModules();
    }
  });
});

describe('Server HTTP Surface - Edge Case Tests', () => {
  test('should return 400 HTTP_400 for a malformed JSON body', async () => {
    const res = await request(app)
      .post('/api')
      .set('Content-Type', 'application/json')
      .send('{bad json')
      .expect(400);

    // Assert the stable error code, not the parser's human-readable message text.
    expect(res.body.error).toBe('HTTP_400');
    expect(res.body.success).toBe(false);
  });

  test('should return 413 HTTP_413 for a payload exceeding the 100kb limit', async () => {
    const res = await request(app)
      .post('/api')
      .send({ data: 'x'.repeat(200 * 1024) })
      .expect(413);

    expect(res.body.error).toBe('HTTP_413');
    expect(res.body.success).toBe(false);
  });

  test('should return operational 404 for an unsupported method (POST /api)', async () => {
    const res = await request(app)
      .post('/api')
      .send({ small: 'payload' })
      .expect(404);

    expect(res.body.message).toContain('Route not found: POST /api');
    expect(res.body.error).toBe('OPERATIONAL_ERROR');
  });

  test('should return operational 404 for a deeply nested unknown path', async () => {
    const res = await request(app).get('/api/a/b/c/d').expect(404);

    expect(res.body.error).toBe('OPERATIONAL_ERROR');
  });
});

describe('Server HTTP Surface - Error Handler Branch Tests (inline fixtures)', () => {
  test('should format express-validator errors via the err.array() branch', async () => {
    // An error exposing an `array()` method (the express-validator Result shape).
    // No status is set, so the handler falls back to its default 500 status while
    // formatErrorResponse takes the validation branch (message + errors[]).
    const validationError = Object.assign(new Error('ignored-by-array-branch'), {
      array: () => [{ field: 'email', msg: 'Invalid value' }]
    });
    const res = await request(createThrowingApp(validationError)).get('/throw').expect(500);

    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe('Validation failed');
    expect(Array.isArray(res.body.errors)).toBe(true);
    expect(res.body.errors[0]).toEqual({ field: 'email', msg: 'Invalid value' });
    expect(res.headers['x-powered-by']).toBeUndefined();
  });

  test('should format generic errors carrying an errors[] array via the err.errors branch', async () => {
    // An error that is NOT an express-validator Result (no array() fn) but DOES carry
    // a plain `errors` array and an explicit 400 status.
    const errorsArrayError = Object.assign(new Error('Custom validation message'), {
      status: 400,
      errors: [{ path: 'name', issue: 'required' }]
    });
    const res = await request(createThrowingApp(errorsArrayError)).get('/throw').expect(400);

    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe('Custom validation message');
    expect(res.body.errors).toEqual([{ path: 'name', issue: 'required' }]);
  });

  test('should format rate-limit errors via the 429 branch', async () => {
    const rateLimitError = Object.assign(new Error('Too many requests, slow down'), {
      status: 429,
      retryAfter: 60
    });
    const res = await request(createThrowingApp(rateLimitError)).get('/throw').expect(429);

    expect(res.body.success).toBe(false);
    expect(res.body.error).toBe('RATE_LIMIT_EXCEEDED');
    expect(res.body.message).toBe('Too many requests, slow down');
    expect(res.body.retryAfter).toBe(60);
  });

  test('should clamp an out-of-range status code to 500 while mapping the HTTP error code', async () => {
    // status 999 is outside the valid 100-599 range -> the handler clamps the
    // RESPONSE status to 500, while formatErrorResponse still maps the code as HTTP_999.
    const weirdStatusError = Object.assign(new Error('weird status'), { status: 999 });
    const res = await request(createThrowingApp(weirdStatusError)).get('/throw').expect(500);

    expect(res.body.success).toBe(false);
    expect(res.body.error).toBe('HTTP_999');
  });
});

describe('Error Handler - createError / asyncHandler unit tests', () => {
  test('should build an operational error with status, message, and code via createError', () => {
    const err = createError(400, 'Invalid input data', 'INVALID_INPUT');

    expect(err).toBeInstanceOf(Error);
    expect(err.message).toBe('Invalid input data');
    expect(err.status).toBe(400);
    expect(err.isOperational).toBe(true);
    expect(err.code).toBe('INVALID_INPUT');
  });

  test('should omit the code property when createError is called without a code', () => {
    const err = createError(404, 'Resource not found');

    expect(err).toBeInstanceOf(Error);
    expect(err.message).toBe('Resource not found');
    expect(err.status).toBe(404);
    expect(err.isOperational).toBe(true);
    expect(err.code).toBeUndefined();
  });

  test('should forward a rejected async handler error to next via asyncHandler', async () => {
    const boom = new Error('async-handler-failure');
    const wrapped = asyncHandler(async () => {
      throw boom;
    });
    const next = jest.fn();

    await wrapped({}, {}, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(next).toHaveBeenCalledWith(boom);
  });

  test('should NOT call next when the wrapped async handler resolves successfully', async () => {
    const wrapped = asyncHandler(async (req, res) => {
      res.handled = true;
    });
    const next = jest.fn();
    const res = {};

    await wrapped({}, res, next);

    expect(res.handled).toBe(true);
    expect(next).not.toHaveBeenCalled();
  });
});
