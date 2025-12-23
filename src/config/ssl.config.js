/**
 * SSL/TLS Configuration Module
 * 
 * Provides comprehensive TLS/SSL configuration for HTTPS server setup.
 * Implements security best practices following Mozilla intermediate profile
 * for balanced security and compatibility.
 * 
 * Features:
 * - TLS 1.2 minimum version (disables SSLv3, TLS 1.0, TLS 1.1)
 * - TLS 1.3 maximum version (latest secure protocol)
 * - Server cipher preference enforcement
 * - Mozilla intermediate cipher suite profile
 * - Environment-aware certificate path configuration
 * - Graceful fallback when certificates unavailable
 * 
 * @module src/config/ssl.config
 */

import fs from 'node:fs';

/**
 * Mozilla Intermediate Cipher Suite Profile
 * 
 * This cipher string provides a balanced configuration between security
 * and compatibility. It supports:
 * - Modern browsers (Chrome 27+, Firefox 31+, Safari 9+, Edge 12+)
 * - Server-side preference for cipher selection
 * - Forward secrecy with ECDHE key exchange
 * - Strong symmetric encryption (AES-256-GCM, CHACHA20-POLY1305)
 * 
 * Based on Mozilla SSL Configuration Generator (intermediate profile)
 * @see https://ssl-config.mozilla.org/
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
 * Default certificate paths based on environment
 * 
 * Development: Uses local certificates directory for self-signed certs
 * Production: Uses standard Linux SSL certificate locations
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
 * Determines the current environment
 * @returns {string} The current NODE_ENV value or 'development' as default
 */
const getEnvironment = () => {
  return process.env.NODE_ENV || 'development';
};

/**
 * Gets the appropriate default paths based on environment
 * @returns {{key: string, cert: string}} Default paths for key and certificate
 */
const getDefaultPaths = () => {
  const env = getEnvironment();
  return DEFAULT_PATHS[env] || DEFAULT_PATHS.fallback;
};

/**
 * SSL/TLS Configuration Object
 * 
 * Contains the core TLS options for secure HTTPS server configuration.
 * These settings ensure strong encryption and follow security best practices.
 * 
 * @property {string} minVersion - Minimum TLS version ('TLSv1.2')
 * @property {string} maxVersion - Maximum TLS version ('TLSv1.3')
 * @property {boolean} honorCipherOrder - Server selects cipher preference
 * @property {string} ciphers - Mozilla intermediate cipher suite string
 * 
 * @example
 * import { sslConfig } from './config/ssl.config.js';
 * const server = https.createServer({ ...sslConfig, key, cert }, app);
 */
export const sslConfig = {
  /**
   * Minimum TLS version
   * TLSv1.2 disables vulnerable protocols (SSLv3, TLS 1.0, TLS 1.1)
   * which have known security vulnerabilities (BEAST, POODLE, etc.)
   */
  minVersion: 'TLSv1.2',
  
  /**
   * Maximum TLS version
   * TLSv1.3 is the latest secure protocol with improved handshake,
   * perfect forward secrecy, and reduced attack surface
   */
  maxVersion: 'TLSv1.3',
  
  /**
   * Server cipher preference
   * When true, the server's cipher order takes precedence over client's,
   * ensuring the most secure available cipher is always used
   */
  honorCipherOrder: true,
  
  /**
   * Cipher suites
   * Mozilla intermediate profile ciphers provide strong security
   * while maintaining compatibility with most modern clients
   */
  ciphers: MOZILLA_INTERMEDIATE_CIPHERS
};

/**
 * Retrieves SSL certificate file paths from environment or defaults
 * 
 * Priority order:
 * 1. SSL_KEY_PATH and SSL_CERT_PATH environment variables
 * 2. Environment-specific defaults (development vs production)
 * 3. Generic fallback paths
 * 
 * @returns {{keyPath: string, certPath: string}} Object containing resolved paths
 */
const getSSLPaths = () => {
  const defaults = getDefaultPaths();
  
  return {
    keyPath: process.env.SSL_KEY_PATH || defaults.key,
    certPath: process.env.SSL_CERT_PATH || defaults.cert
  };
};

/**
 * Checks if SSL credentials (certificate and private key) are available
 * 
 * This function verifies that both the SSL certificate and private key
 * files exist at their configured paths. Used by the application to
 * determine whether to start in HTTPS or HTTP mode.
 * 
 * @returns {boolean} True if both certificate files exist, false otherwise
 * 
 * @example
 * import { hasSSLCredentials } from './config/ssl.config.js';
 * 
 * if (hasSSLCredentials()) {
 *   // Start HTTPS server
 * } else {
 *   console.warn('SSL certificates not found, falling back to HTTP');
 *   // Start HTTP server
 * }
 */
export const hasSSLCredentials = () => {
  try {
    const { keyPath, certPath } = getSSLPaths();
    
    // Verify both files exist
    const keyExists = fs.existsSync(keyPath);
    const certExists = fs.existsSync(certPath);
    
    return keyExists && certExists;
  } catch (error) {
    // If any error occurs during path resolution or file check, 
    // assume credentials are not available
    return false;
  }
};

/**
 * Reads and returns SSL credentials (private key and certificate)
 * 
 * Attempts to read the SSL private key and certificate files from
 * paths specified in environment variables or defaults. Implements
 * graceful error handling for development flexibility.
 * 
 * @returns {{key: Buffer, cert: Buffer}|null} Object containing key and cert buffers,
 *          or null if files cannot be read
 * 
 * @example
 * import { getSSLCredentials } from './config/ssl.config.js';
 * 
 * const credentials = getSSLCredentials();
 * if (credentials) {
 *   const server = https.createServer(credentials, app);
 * }
 * 
 * @throws {Error} Only logs errors, returns null on failure
 */
export const getSSLCredentials = () => {
  try {
    const { keyPath, certPath } = getSSLPaths();
    
    // First check if files exist to provide better error messages
    if (!fs.existsSync(keyPath)) {
      const env = getEnvironment();
      if (env === 'production') {
        console.error(`[SSL] Private key file not found at: ${keyPath}`);
      } else {
        console.warn(`[SSL] Private key file not found at: ${keyPath}. HTTPS will be disabled.`);
      }
      return null;
    }
    
    if (!fs.existsSync(certPath)) {
      const env = getEnvironment();
      if (env === 'production') {
        console.error(`[SSL] Certificate file not found at: ${certPath}`);
      } else {
        console.warn(`[SSL] Certificate file not found at: ${certPath}. HTTPS will be disabled.`);
      }
      return null;
    }
    
    // Read certificate files synchronously
    // Using readFileSync is appropriate here as this runs at server startup
    const key = fs.readFileSync(keyPath);
    const cert = fs.readFileSync(certPath);
    
    // Validate that files are not empty
    if (key.length === 0) {
      console.error(`[SSL] Private key file is empty: ${keyPath}`);
      return null;
    }
    
    if (cert.length === 0) {
      console.error(`[SSL] Certificate file is empty: ${certPath}`);
      return null;
    }
    
    return { key, cert };
  } catch (error) {
    // Handle specific error types for better debugging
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
 * Combines TLS configuration with SSL credentials for HTTPS server creation
 * 
 * Returns a complete options object suitable for https.createServer().
 * Merges the TLS security settings (protocol versions, ciphers) with
 * the certificate credentials.
 * 
 * @returns {Object|null} Complete HTTPS server options including:
 *          - key: Private key buffer
 *          - cert: Certificate buffer
 *          - minVersion: Minimum TLS version
 *          - maxVersion: Maximum TLS version
 *          - honorCipherOrder: Server cipher preference flag
 *          - ciphers: Cipher suite string
 *          Returns null if credentials are unavailable
 * 
 * @example
 * import https from 'node:https';
 * import { getHTTPSOptions } from './config/ssl.config.js';
 * 
 * const httpsOptions = getHTTPSOptions();
 * if (httpsOptions) {
 *   const server = https.createServer(httpsOptions, app);
 *   server.listen(443, () => {
 *     console.log('HTTPS server running on port 443');
 *   });
 * }
 */
export const getHTTPSOptions = () => {
  // Attempt to load SSL credentials
  const credentials = getSSLCredentials();
  
  // Return null if credentials are not available
  // This allows the caller to fallback to HTTP
  if (!credentials) {
    return null;
  }
  
  // Combine TLS configuration with credentials
  // The spread operator merges sslConfig properties with credential properties
  return {
    ...sslConfig,
    ...credentials
  };
};

/**
 * Validates SSL certificate format (basic check)
 * 
 * Performs a simple validation to ensure the certificate and key
 * appear to be in valid PEM format. This is not a full cryptographic
 * validation but catches common configuration errors.
 * 
 * @param {{key: Buffer, cert: Buffer}} credentials - The credentials to validate
 * @returns {boolean} True if credentials appear valid, false otherwise
 */
const validateCredentialFormat = (credentials) => {
  if (!credentials || !credentials.key || !credentials.cert) {
    return false;
  }
  
  const keyStr = credentials.key.toString('utf8');
  const certStr = credentials.cert.toString('utf8');
  
  // Check for PEM format markers
  const hasValidKeyFormat = keyStr.includes('-----BEGIN') && 
                            keyStr.includes('-----END') &&
                            (keyStr.includes('PRIVATE KEY') || keyStr.includes('RSA PRIVATE KEY'));
  
  const hasValidCertFormat = certStr.includes('-----BEGIN CERTIFICATE-----') &&
                             certStr.includes('-----END CERTIFICATE-----');
  
  return hasValidKeyFormat && hasValidCertFormat;
};

/**
 * Gets SSL credentials with validation
 * 
 * Enhanced version of getSSLCredentials that also validates
 * the certificate format before returning.
 * 
 * @returns {{key: Buffer, cert: Buffer}|null} Validated credentials or null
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
 * Logs current SSL configuration for debugging
 * 
 * Outputs the current SSL configuration state without exposing
 * sensitive credential data. Useful for debugging SSL issues.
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
