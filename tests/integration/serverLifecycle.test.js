/**
 * Server Lifecycle (Startup / Graceful Shutdown) Unit Test Suite
 *
 * True isolation unit tests for the exported `startServer` orchestration and the
 * graceful-shutdown signal handlers defined in src/index.js. The `node:http` and
 * `node:https` core modules are MOCKED so NO real socket is ever bound, and
 * process.on / process.exit are spied so signal handlers can be invoked manually
 * without terminating the Jest worker.
 *
 * Sanctioned ESM mocking technique (jest.mock does NOT apply to ESM):
 *   1. import { jest } from '@jest/globals'
 *   2. jest.resetModules()
 *   3. jest.unstable_mockModule('node:http' / 'node:https', factory)
 *   4. await import('../../src/index.js')   <-- binds to the mocks
 *
 * Observed source behavior asserted here (NOT the generic "exit(1)" assumption):
 *   - SIGTERM / SIGINT      -> server.close() then process.exit(0)
 *   - uncaughtException     -> console.error then shutdown() -> process.exit(0)
 *   - unhandledRejection    -> console.error ONLY (no process.exit; recovery allowed)
 *
 * @module tests/integration/serverLifecycle.test
 * @requires jest
 */

import { jest } from '@jest/globals';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

describe('Server Lifecycle - Startup and Graceful Shutdown Tests', () => {
  let fakeServer;
  let httpCreateServer;
  let httpsCreateServer;
  let processOnSpy;
  let processExitSpy;
  let envSnapshot;
  // Absolute paths to ephemeral SSL credential files created in the OS temp dir
  // (NOT repository fixtures). They let the REAL ssl.config.js report credentials
  // as present so startServer's HTTPS branch can be exercised; node:https is mocked
  // so the file contents are never cryptographically parsed and no socket is bound.
  let tmpKeyPath;
  let tmpCertPath;

  const ENV_KEYS = [
    'NODE_ENV', 'PORT', 'HTTPS_PORT', 'SSL_KEY_PATH', 'SSL_CERT_PATH',
    'TRUST_PROXY', 'START_SERVER', 'NO_AUTO_START'
  ];

  beforeAll(() => {
    // Write throwaway, non-empty PEM-shaped files to a unique OS temp directory.
    // getSSLCredentials() in ssl.config.js only requires the files to EXIST and be
    // non-empty; with node:https mocked the bytes are never validated as real certs.
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'blitzy-lifecycle-ssl-'));
    tmpKeyPath = path.join(tmpDir, 'key.pem');
    tmpCertPath = path.join(tmpDir, 'cert.pem');
    fs.writeFileSync(tmpKeyPath, '-----BEGIN PRIVATE KEY-----\nMOCK\n-----END PRIVATE KEY-----\n');
    fs.writeFileSync(tmpCertPath, '-----BEGIN CERTIFICATE-----\nMOCK\n-----END CERTIFICATE-----\n');
  });

  afterAll(() => {
    // Best-effort cleanup of the ephemeral credential files and their temp dir.
    for (const p of [tmpKeyPath, tmpCertPath]) {
      try { if (p) fs.rmSync(p, { force: true }); } catch { /* ignore */ }
    }
    try { if (tmpKeyPath) fs.rmSync(path.dirname(tmpKeyPath), { recursive: true, force: true }); } catch { /* ignore */ }
  });

  beforeEach(() => {
    // Snapshot the env keys we are about to mutate so afterEach can restore them.
    envSnapshot = {};
    for (const k of ENV_KEYS) envSnapshot[k] = process.env[k];

    // Deterministic HTTP-only mode: non-production + intentionally absent SSL creds.
    process.env.NODE_ENV = 'test';
    delete process.env.PORT;        // rely on the default 3000
    delete process.env.HTTPS_PORT;
    process.env.SSL_KEY_PATH = '/nonexistent/key.pem';
    process.env.SSL_CERT_PATH = '/nonexistent/cert.pem';
    // Keep the auto-start / trust-proxy switches OFF by default so the baseline
    // tests stay deterministic; individual tests opt-in explicitly below.
    delete process.env.TRUST_PROXY;
    delete process.env.START_SERVER;
    delete process.env.NO_AUTO_START;

    // Reset the registry BEFORE registering mocks and importing the module.
    jest.resetModules();

    // A fake server whose listen/close invoke their callbacks but bind nothing.
    fakeServer = {
      listen: jest.fn((port, cb) => { if (typeof cb === 'function') cb(); return fakeServer; }),
      close: jest.fn((cb) => { if (typeof cb === 'function') cb(); return fakeServer; }),
      on: jest.fn()
    };
    httpCreateServer = jest.fn(() => fakeServer);
    httpsCreateServer = jest.fn(() => fakeServer);

    // src/index.js uses DEFAULT imports: `import http from 'node:http'` then
    // http.createServer(app). Expose BOTH default and named createServer.
    jest.unstable_mockModule('node:http', () => ({
      __esModule: true,
      default: { createServer: httpCreateServer },
      createServer: httpCreateServer
    }));
    jest.unstable_mockModule('node:https', () => ({
      __esModule: true,
      default: { createServer: httpsCreateServer },
      createServer: httpsCreateServer
    }));

    // Capture registered signal handlers; prevent real process termination; hush logs.
    processOnSpy = jest.spyOn(process, 'on').mockImplementation(() => process);
    processExitSpy = jest.spyOn(process, 'exit').mockImplementation(() => {});
    jest.spyOn(console, 'log').mockImplementation(() => {});
    jest.spyOn(console, 'warn').mockImplementation(() => {});
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
    jest.resetModules();
    for (const k of ENV_KEYS) {
      if (envSnapshot[k] === undefined) delete process.env[k];
      else process.env[k] = envSnapshot[k];
    }
  });

  /** Imports the module under test AFTER mocks/env are in place. */
  const importServer = () => import('../../src/index.js');

  /** Finds the handler registered for a given process event via the spy. */
  const handlerFor = (event) => {
    const call = processOnSpy.mock.calls.find((c) => c[0] === event);
    expect(call).toBeDefined();
    return call[1];
  };

  /** Points SSL_KEY_PATH/SSL_CERT_PATH at the ephemeral temp credentials so the
   *  REAL ssl.config.js reports credentials present (drives the HTTPS branch). */
  const useTempSSLCredentials = () => {
    process.env.SSL_KEY_PATH = tmpKeyPath;
    process.env.SSL_CERT_PATH = tmpCertPath;
  };

  test('should create an HTTP server and listen on default PORT 3000 when started', async () => {
    const { startServer } = await importServer();

    startServer();

    expect(httpCreateServer).toHaveBeenCalledTimes(1);
    expect(fakeServer.listen).toHaveBeenCalledWith(3000, expect.any(Function));
  });

  test('should NOT start an HTTPS server when SSL credentials are absent (non-production)', async () => {
    const { startServer } = await importServer();

    startServer();

    expect(httpsCreateServer).not.toHaveBeenCalled();
  });

  test('should close the server and exit with code 0 on SIGTERM', async () => {
    const { startServer } = await importServer();
    startServer();

    await handlerFor('SIGTERM')(); // handler returns the async shutdown() promise

    expect(fakeServer.close).toHaveBeenCalled();
    expect(processExitSpy).toHaveBeenCalledWith(0);
  });

  test('should close the server and exit with code 0 on SIGINT', async () => {
    const { startServer } = await importServer();
    startServer();

    await handlerFor('SIGINT')();

    expect(fakeServer.close).toHaveBeenCalled();
    expect(processExitSpy).toHaveBeenCalledWith(0);
  });

  test('should log and exit 0 via shutdown on uncaughtException (observed behavior, not exit 1)', async () => {
    const { startServer } = await importServer();
    startServer();

    handlerFor('uncaughtException')(new Error('fatal-boom')); // logs then fire-and-forget shutdown()
    await new Promise((resolve) => setImmediate(resolve));     // flush the async shutdown

    expect(console.error).toHaveBeenCalled();
    expect(processExitSpy).toHaveBeenCalledWith(0);
  });

  test('should log but NOT exit on unhandledRejection (observed behavior: recovery allowed)', async () => {
    const { startServer } = await importServer();
    startServer();

    handlerFor('unhandledRejection')('rejection-reason', Promise.resolve('handled'));
    await new Promise((resolve) => setImmediate(resolve));

    expect(console.error).toHaveBeenCalled();
    expect(processExitSpy).not.toHaveBeenCalled();
  });

  // --------------------------------------------------------------------------
  // HTTPS startup path (SSL credentials present). Ephemeral temp credential files
  // make the REAL ssl.config.js report credentials present so startServer takes its
  // HTTPS branch; node:https is mocked above, so no socket is ever bound. No module
  // mock is used here, so nothing leaks into later tests (fully order-independent).
  // --------------------------------------------------------------------------
  test('should create an HTTPS server and listen on default HTTPS_PORT 443 when SSL credentials are present', async () => {
    useTempSSLCredentials();

    const { startServer } = await importServer();
    startServer();

    expect(httpsCreateServer).toHaveBeenCalledTimes(1);
    expect(fakeServer.listen).toHaveBeenCalledWith(443, expect.any(Function));
  });

  test('should close BOTH http and https servers and exit 0 on SIGTERM when HTTPS is enabled', async () => {
    useTempSSLCredentials();

    const { startServer } = await importServer();
    startServer();
    // Sanity: both listeners were created before shutdown.
    expect(httpCreateServer).toHaveBeenCalledTimes(1);
    expect(httpsCreateServer).toHaveBeenCalledTimes(1);

    await handlerFor('SIGTERM')();

    // shutdown() closes the HTTPS server first, then the HTTP server (close x2).
    expect(fakeServer.close).toHaveBeenCalledTimes(2);
    expect(processExitSpy).toHaveBeenCalledWith(0);
  });

  test('should attempt but skip HTTPS startup in production when SSL credentials are absent', async () => {
    // Real ssl.config + bogus cert paths (from beforeEach) => hasSSLCredentials() is
    // false. In production, startServer still ENTERS the HTTPS branch and calls
    // startHttpsServer(), which warns and returns null (no https.createServer call).
    process.env.NODE_ENV = 'production';

    const { startServer } = await importServer();
    startServer();

    expect(httpsCreateServer).not.toHaveBeenCalled();
    expect(httpCreateServer).toHaveBeenCalledTimes(1);
  });

  // --------------------------------------------------------------------------
  // Module-load configuration branches (trust proxy + auto-start guard).
  // --------------------------------------------------------------------------
  test('should enable Express trust proxy when TRUST_PROXY=true at module load', async () => {
    process.env.TRUST_PROXY = 'true';

    const { app } = await importServer();

    expect(app.get('trust proxy')).toBeTruthy();
  });

  test('should auto-start the server on import when START_SERVER=true outside the test environment', async () => {
    // The auto-start guard requires NODE_ENV !== 'test' AND (main module OR
    // START_SERVER==='true'). Importing then fires startServer() at load time;
    // node:http is mocked so no real port is bound.
    process.env.START_SERVER = 'true';
    process.env.NODE_ENV = 'development';

    await importServer();

    expect(httpCreateServer).toHaveBeenCalledTimes(1);
    expect(fakeServer.listen).toHaveBeenCalledWith(3000, expect.any(Function));
  });
});
