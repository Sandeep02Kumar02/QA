/**
 * SSL/TLS Configuration Module
 *
 * Provides the TLS options and certificate loading used to start the HTTPS
 * server. Uses the Mozilla intermediate profile's protocol range and TLS 1.2
 * cipher list for a balance of security and client compatibility.
 *
 * Features:
 * - TLS 1.2 minimum version (disables SSLv3, TLS 1.0, TLS 1.1)
 * - TLS 1.3 maximum version (latest secure protocol)
 * - Server cipher preference enforcement
 * - Mozilla intermediate cipher suite profile
 * - Environment-aware certificate paths, overridable via `SSL_KEY_PATH` / `SSL_CERT_PATH`
 * - Graceful fallback (a logged message and a `null` result) when credentials are unavailable
 *
 * @module src/config/ssl.config
 * @see {@link https://ssl-config.mozilla.org/} - Mozilla SSL Configuration Generator
 * @see {@link ../index.js} - startHttpsServer(), the consumer of these options
 */

import fs from 'node:fs';

/**
 * Mozilla Intermediate Cipher Suite Profile
 *
 * Colon-separated OpenSSL list of the Mozilla intermediate TLS 1.2 suites. Each
 * pairs ephemeral key exchange (forward secrecy) with authenticated encryption
 * (AES-GCM, CHACHA20-POLY1305). The DHE-RSA suites also need a `dhparam`
 * server option, which `sslConfig` and `getHTTPSOptions()` do not set, so only
 * the ECDHE suites are negotiable. TLS 1.3 suites are not listed, so OpenSSL's
 * defaults apply to TLS 1.3. Compatible browsers include Firefox 27+,
 * Chrome 31+, Safari 9+ and Edge 12+.
 *
 * @constant
 * @type {string}
 * @see {@link https://ssl-config.mozilla.org/}
 */
const MOZILLA_INTERMEDIATE_CIPHERS = [
  'ECDHE-ECDSA-AES128-GCM-SHA256',
  'ECDHE-RSA-AES128-GCM-SHA256',
  'ECDHE-ECDSA-AES256-GCM-SHA384',
  'ECDHE-RSA-AES256-GCM-SHA384',
  'ECDHE-ECDSA-CHACHA20-POLY1305',
  'ECDHE-RSA-CHACHA20-POLY1305',
  'DHE-RSA-AES128-GCM-SHA256',
  'DHE-RSA-AES256-GCM-SHA384'
].join(':');

/**
 * Default certificate paths keyed by environment name.
 *
 * `development` points at the local self-signed certificates, `production` at
 * the standard Linux SSL locations, and `fallback` serves every other
 * environment (for example `test`).
 *
 * @constant
 * @type {Object<string, {key: string, cert: string}>}
 */
const DEFAULT_PATHS = {
  development: {
    key: './certificates/dev-key.pem',
    cert: './certificates/dev-cert.pem'
  },
  production: {
    key: '/etc/ssl/private/server.key',
    cert: '/etc/ssl/certs/server.crt'
  },
  fallback: {
    key: './certificates/key.pem',
    cert: './certificates/cert.pem'
  }
};

/**
 * Returns the current environment name.
 *
 * Read on every call, so a `NODE_ENV` change made after module load is honoured.
 *
 * @returns {string} The `NODE_ENV` value, or `'development'` when it is unset or empty
 */
const getEnvironment = () => process.env.NODE_ENV || 'development';

/**
 * SSL/TLS Configuration Object
 *
 * Core TLS options merged into every HTTPS server's options (see
 * `getHTTPSOptions()`). They enforce strong protocol versions and cipher
 * suites.
 *
 * @property {string} minVersion - Minimum TLS version ('TLSv1.2')
 * @property {string} maxVersion - Maximum TLS version ('TLSv1.3')
 * @property {boolean} honorCipherOrder - The server's cipher order, not the client's, picks the suite
 * @property {string} ciphers - Mozilla intermediate TLS 1.2 cipher list (`MOZILLA_INTERMEDIATE_CIPHERS`)
 *
 * @example
 * import { sslConfig } from './config/ssl.config.js';
 * const server = https.createServer({ ...sslConfig, key, cert }, app);
 */
export const sslConfig = {
  /** Disables SSLv3, TLS 1.0 and TLS 1.1, which have known attacks (BEAST, POODLE, etc.). */
  minVersion: 'TLSv1.2',

  /** TLS 1.3 adds a faster handshake, mandatory forward secrecy and a smaller attack surface. */
  maxVersion: 'TLSv1.3',

  /**
   * The server's order, not the client's, picks the suite: the first entry of
   * `ciphers` (TLS 1.2) or of OpenSSL's default TLS 1.3 list that the client
   * offers and the certificate's key type supports.
   */
  honorCipherOrder: true,

  /** Mozilla intermediate TLS 1.2 suites; TLS 1.3 uses the OpenSSL defaults. */
  ciphers: MOZILLA_INTERMEDIATE_CIPHERS
};

/**
 * Resolves the private key and certificate file paths.
 *
 * Priority order:
 * 1. `SSL_KEY_PATH` and `SSL_CERT_PATH` environment variables (each independently)
 * 2. The `DEFAULT_PATHS` entry for the current environment
 * 3. The `DEFAULT_PATHS.fallback` entry when the environment has none
 *
 * @returns {{keyPath: string, certPath: string}} Resolved key and certificate paths
 */
const getSSLPaths = () => {
  const defaults = DEFAULT_PATHS[getEnvironment()] || DEFAULT_PATHS.fallback;

  return {
    keyPath: process.env.SSL_KEY_PATH || defaults.key,
    certPath: process.env.SSL_CERT_PATH || defaults.cert
  };
};

/**
 * Logs that a credentials file does not exist.
 *
 * Production logs through `console.error`, because HTTPS is expected there.
 * Every other environment logs through `console.warn` and notes that HTTPS
 * will be disabled.
 *
 * @param {string} label - Human-readable file name ('Private key' or 'Certificate')
 * @param {string} filePath - Path that was checked
 * @returns {void}
 */
const logMissingFile = (label, filePath) => {
  if (getEnvironment() === 'production') {
    console.error(`[SSL] ${label} file not found at: ${filePath}`);
  } else {
    console.warn(`[SSL] ${label} file not found at: ${filePath}. HTTPS will be disabled.`);
  }
};

/**
 * Checks whether both credentials paths (private key and certificate) exist.
 *
 * Only existence is checked (`fs.existsSync`, so a directory also passes); the
 * files are neither read nor validated. The application uses this to decide
 * whether to start the HTTPS server.
 *
 * @returns {boolean} `true` if both paths exist, `false` otherwise (including on any error)
 *
 * @example
 * import { hasSSLCredentials } from './config/ssl.config.js';
 *
 * if (hasSSLCredentials()) {
 *   // Start HTTPS server
 * } else {
 *   console.warn('SSL certificates not found, falling back to HTTP');
 * }
 */
export const hasSSLCredentials = () => {
  try {
    const { keyPath, certPath } = getSSLPaths();
    return fs.existsSync(keyPath) && fs.existsSync(certPath);
  } catch {
    return false;
  }
};

/**
 * Reads the SSL credentials (private key and certificate).
 *
 * The key is checked before the certificate at every stage:
 * 1. Existence — a missing file is logged by `logMissingFile()` (error in
 *    production, warning elsewhere).
 * 2. Read — both files are read before either is validated; a read failure is
 *    logged by its error code (`ENOENT` warning, `EACCES` error, other error).
 * 3. Content — an empty file is logged as an error.
 *
 * Intended for startup-time use. Nothing caches the result, so every call,
 * including those made through `getHTTPSOptions()` and
 * `getValidatedSSLCredentials()`, re-resolves the paths and repeats the
 * stages above with blocking synchronous I/O. The first failure ends the
 * call: a missing key skips the certificate's existence check, and a failed
 * key read skips the certificate read, so both files are read only when both
 * exist and the key read succeeds.
 * Never throws: every failure is logged and yields `null`.
 *
 * @returns {{key: Buffer, cert: Buffer}|null} Key and certificate buffers, or
 *          `null` if either file is missing, unreadable or empty
 *
 * @example
 * import { getSSLCredentials } from './config/ssl.config.js';
 *
 * const credentials = getSSLCredentials();
 * if (credentials) {
 *   const server = https.createServer(credentials, app);
 * }
 */
export const getSSLCredentials = () => {
  try {
    const { keyPath, certPath } = getSSLPaths();
    const files = [
      { label: 'Private key', filePath: keyPath },
      { label: 'Certificate', filePath: certPath }
    ];

    const missing = files.find(({ filePath }) => !fs.existsSync(filePath));
    if (missing) {
      logMissingFile(missing.label, missing.filePath);
      return null;
    }

    const contents = files.map(({ filePath }) => fs.readFileSync(filePath));
    const emptyIndex = contents.findIndex((buffer) => buffer.length === 0);
    if (emptyIndex !== -1) {
      const { label, filePath } = files[emptyIndex];
      console.error(`[SSL] ${label} file is empty: ${filePath}`);
      return null;
    }

    const [key, cert] = contents;
    return { key, cert };
  } catch (error) {
    if (error.code === 'ENOENT') {
      console.warn(`[SSL] Certificate file not found: ${error.path}`);
    } else if (error.code === 'EACCES') {
      console.error(`[SSL] Permission denied reading certificate file: ${error.path}`);
    } else {
      console.error(`[SSL] Error reading SSL credentials: ${error.message}`);
    }

    return null;
  }
};

/**
 * Builds the complete options object for `https.createServer()`.
 *
 * Merges `sslConfig` (protocol versions, ciphers) with the credentials from
 * `getSSLCredentials()`. The credentials are spread last, so their `key` and
 * `cert` win over any same-named property.
 *
 * @returns {Object|null} HTTPS server options — `minVersion`, `maxVersion`,
 *          `honorCipherOrder`, `ciphers`, `key` (Buffer) and `cert` (Buffer) —
 *          or `null` if the credentials are unavailable
 *
 * @example
 * import https from 'node:https';
 * import { getHTTPSOptions } from './config/ssl.config.js';
 *
 * const httpsOptions = getHTTPSOptions();
 * if (httpsOptions) {
 *   https.createServer(httpsOptions, app).listen(443);
 * }
 */
export const getHTTPSOptions = () => {
  const credentials = getSSLCredentials();
  return credentials ? { ...sslConfig, ...credentials } : null;
};

/**
 * Checks that the credentials look like PEM (basic format check).
 *
 * Not a cryptographic validation; it catches common configuration mistakes
 * such as pointing at the wrong file or a DER-encoded file.
 *
 * @param {{key: Buffer, cert: Buffer}} credentials - The credentials to check
 * @returns {boolean} `true` if the key and certificate both carry PEM markers
 */
const validateCredentialFormat = (credentials) => {
  if (!credentials?.key || !credentials?.cert) {
    return false;
  }

  const key = credentials.key.toString('utf8');
  const cert = credentials.cert.toString('utf8');

  // 'PRIVATE KEY' also matches the 'RSA PRIVATE KEY' and 'EC PRIVATE KEY' headers.
  const isPemKey = key.includes('-----BEGIN') && key.includes('-----END') && key.includes('PRIVATE KEY');
  const isPemCert = cert.includes('-----BEGIN CERTIFICATE-----') && cert.includes('-----END CERTIFICATE-----');

  return isPemKey && isPemCert;
};

/**
 * Reads the SSL credentials and checks their PEM format.
 *
 * Same as `getSSLCredentials()`, plus a format check that logs an error and
 * yields `null` when the files do not look like PEM.
 *
 * @returns {{key: Buffer, cert: Buffer}|null} Credentials that passed the format check, or `null`
 *
 * @example
 * import { getValidatedSSLCredentials } from './config/ssl.config.js';
 *
 * const credentials = getValidatedSSLCredentials();
 * if (!credentials) {
 *   console.warn('Starting without HTTPS');
 * }
 */
export const getValidatedSSLCredentials = () => {
  const credentials = getSSLCredentials();
  if (!credentials) {
    return null;
  }

  if (!validateCredentialFormat(credentials)) {
    console.error('[SSL] Certificate files appear to be in invalid format');
    return null;
  }

  return credentials;
};

/**
 * Logs the current SSL configuration for debugging.
 *
 * Prints the environment, resolved paths, credential availability (path
 * existence only, per `hasSSLCredentials()`) and TLS settings to stdout
 * without exposing any credential contents.
 *
 * @returns {void}
 *
 * @example
 * import { logSSLConfiguration } from './config/ssl.config.js';
 * logSSLConfiguration();
 * // [SSL Configuration]
 * //   Environment: development
 * //   Key Path: ./certificates/dev-key.pem
 * //   ...
 */
export const logSSLConfiguration = () => {
  const { keyPath, certPath } = getSSLPaths();
  const hasCredentials = hasSSLCredentials();
  const env = getEnvironment();

  console.log('[SSL Configuration]');
  console.log(`  Environment: ${env}`);
  console.log(`  Key Path: ${keyPath}`);
  console.log(`  Cert Path: ${certPath}`);
  console.log(`  Credentials Available: ${hasCredentials}`);
  console.log(`  Min TLS Version: ${sslConfig.minVersion}`);
  console.log(`  Max TLS Version: ${sslConfig.maxVersion}`);
  console.log(`  Honor Cipher Order: ${sslConfig.honorCipherOrder}`);
  console.log(`  Cipher Suite: Mozilla Intermediate Profile`);
};
