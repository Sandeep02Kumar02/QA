/**
 * Security Headers Test Suite
 * 
 * Comprehensive test file for verifying that helmet.js middleware correctly
 * sets all security headers including Content-Security-Policy, X-Frame-Options,
 * X-Content-Type-Options, Strict-Transport-Security, Referrer-Policy, and more.
 * 
 * Test Coverage (Section 0.8.2):
 * - Content-Security-Policy with 'self' directive
 * - X-Frame-Options as SAMEORIGIN for clickjacking prevention
 * - X-Content-Type-Options as nosniff for MIME-type sniffing prevention
 * - Strict-Transport-Security (HSTS) with maxAge >= 31536000
 * - Referrer-Policy as no-referrer
 * - X-Powered-By header removal to reduce fingerprinting
 * - X-XSS-Protection disabled (modern best practice)
 * - X-DNS-Prefetch-Control header
 * - X-Permitted-Cross-Domain-Policies header
 * 
 * Security Standards Applied:
 * - OWASP Node.js Security Guidelines
 * - HTTP Security Headers Best Practices
 * - Mozilla Server Side TLS Guidelines
 * 
 * @module tests/security/headers.test
 * @requires supertest
 * @requires jest
 */

import request from 'supertest';
import { app } from '../../src/index.js';

/**
 * Security Headers Tests
 * 
 * Test suite for verifying helmet.js middleware correctly configures
 * all HTTP security headers to protect against common web vulnerabilities.
 * 
 * Tests are organized by individual header verification to ensure
 * comprehensive coverage and easy debugging of security misconfigurations.
 */
describe('Security Headers Tests', () => {
  /**
   * Test endpoint used for header verification
   * Using /api/health as it's a standard endpoint that should always be available
   */
  const TEST_ENDPOINT = '/api/health';

  /**
   * Test: Content-Security-Policy Header Presence
   * 
   * Verifies that the CSP header is present in responses.
   * CSP prevents XSS attacks and code injection by specifying
   * which content sources are allowed to be loaded.
   * 
   * Security Benefit: Prevents XSS, code injection
   * Reference: Section 0.5.2, Section 0.8.2
   */
  test('should include Content-Security-Policy header', async () => {
    const response = await request(app)
      .get(TEST_ENDPOINT)
      .expect('Content-Type', /json/);

    // Verify CSP header is present
    expect(response.headers['content-security-policy']).toBeDefined();
    
    // Verify CSP contains default-src 'self' directive
    // This restricts content loading to same origin by default
    const cspHeader = response.headers['content-security-policy'];
    expect(cspHeader).toMatch(/default-src\s+'self'/);
  });

  /**
   * Test: X-Frame-Options Header
   * 
   * Verifies that X-Frame-Options header is present and set to
   * SAMEORIGIN or DENY to prevent clickjacking attacks.
   * 
   * Security Benefit: Prevents clickjacking attacks
   * Reference: Section 0.5.2, Section 0.8.2
   */
  test('should include X-Frame-Options header', async () => {
    const response = await request(app)
      .get(TEST_ENDPOINT);

    // X-Frame-Options should be present
    const xFrameOptions = response.headers['x-frame-options'];
    expect(xFrameOptions).toBeDefined();
    
    // Value must be SAMEORIGIN or DENY
    expect(['SAMEORIGIN', 'DENY', 'sameorigin', 'deny']).toContain(
      xFrameOptions.toUpperCase()
    );
  });

  /**
   * Test: X-Content-Type-Options Header
   * 
   * Verifies that X-Content-Type-Options is set to 'nosniff' to prevent
   * browsers from MIME-sniffing a response away from the declared content-type.
   * 
   * Security Benefit: Prevents MIME-type sniffing attacks
   * Reference: Section 0.5.2, Section 0.8.2
   */
  test('should include X-Content-Type-Options header', async () => {
    const response = await request(app)
      .get(TEST_ENDPOINT);

    // X-Content-Type-Options header should be present
    expect(response.headers['x-content-type-options']).toBeDefined();
    
    // Value must be 'nosniff'
    expect(response.headers['x-content-type-options']).toBe('nosniff');
  });

  /**
   * Test: Strict-Transport-Security (HSTS) Header
   * 
   * Verifies that HSTS header is present with:
   * - max-age >= 31536000 (1 year)
   * - includeSubDomains directive
   * 
   * Security Benefit: Forces HTTPS connections, prevents downgrade attacks
   * Reference: Section 0.5.2, Section 0.8.2
   */
  test('should include Strict-Transport-Security (HSTS) header', async () => {
    const response = await request(app)
      .get(TEST_ENDPOINT);

    // HSTS header should be present
    const hstsHeader = response.headers['strict-transport-security'];
    expect(hstsHeader).toBeDefined();
    
    // Verify max-age is at least 31536000 (1 year = 365 days * 24 hours * 60 min * 60 sec)
    const maxAgeMatch = hstsHeader.match(/max-age=(\d+)/i);
    expect(maxAgeMatch).not.toBeNull();
    
    const maxAgeValue = parseInt(maxAgeMatch[1], 10);
    expect(maxAgeValue).toBeGreaterThanOrEqual(31536000);
    
    // Verify includeSubDomains is present
    expect(hstsHeader.toLowerCase()).toContain('includesubdomains');
  });

  /**
   * Test: X-Powered-By Header Removal
   * 
   * Verifies that X-Powered-By header is NOT present in responses.
   * This header reveals server technology and version, enabling
   * targeted attacks against known vulnerabilities.
   * 
   * Security Benefit: Reduces server fingerprinting
   * Reference: Section 0.5.2, Section 0.8.2
   */
  test('should NOT include X-Powered-By header', async () => {
    const response = await request(app)
      .get(TEST_ENDPOINT);

    // X-Powered-By should be undefined/absent to prevent fingerprinting
    expect(response.headers['x-powered-by']).toBeUndefined();
  });

  /**
   * Test: Referrer-Policy Header
   * 
   * Verifies that Referrer-Policy header is set to 'no-referrer'
   * to prevent leaking sensitive URL information.
   * 
   * Security Benefit: Prevents referrer information leakage
   * Reference: Section 0.5.2, Section 0.8.2
   */
  test('should include Referrer-Policy header', async () => {
    const response = await request(app)
      .get(TEST_ENDPOINT);

    // Referrer-Policy header should be present
    expect(response.headers['referrer-policy']).toBeDefined();
    
    // Value should be 'no-referrer' as configured in helmet
    expect(response.headers['referrer-policy']).toBe('no-referrer');
  });

  /**
   * Test: X-XSS-Protection Header (Modern Best Practice)
   * 
   * Verifies that X-XSS-Protection is disabled (set to '0') per modern
   * security best practices. This legacy header has been deprecated
   * in modern browsers and CSP provides superior protection.
   * 
   * Security Benefit: Prevents legacy XSS filter bugs in older browsers
   * Reference: Section 0.5.2 - Modern browsers deprecated this feature
   */
  test('should disable X-XSS-Protection header (modern best practice)', async () => {
    const response = await request(app)
      .get(TEST_ENDPOINT);

    // If X-XSS-Protection header exists, it should be set to '0'
    // Per Section 0.5.2, modern browsers have deprecated this feature
    // and helmet.js sets it to '0' to prevent legacy filter bugs
    const xssProtection = response.headers['x-xss-protection'];
    
    if (xssProtection !== undefined) {
      expect(xssProtection).toBe('0');
    }
    // If header is not present, that's also acceptable as CSP provides protection
  });

  /**
   * Test: X-DNS-Prefetch-Control Header
   * 
   * Verifies that X-DNS-Prefetch-Control is set to 'off' to prevent
   * DNS prefetching which can leak visited URLs.
   * 
   * Security Benefit: Prevents DNS prefetch information leakage
   * Reference: Section 0.5.2 - Helmet.js configuration
   */
  test('should include X-DNS-Prefetch-Control header', async () => {
    const response = await request(app)
      .get(TEST_ENDPOINT);

    // X-DNS-Prefetch-Control header should be present
    expect(response.headers['x-dns-prefetch-control']).toBeDefined();
    
    // Value should be 'off' to prevent DNS prefetch leakage
    expect(response.headers['x-dns-prefetch-control']).toBe('off');
  });

  /**
   * Test: X-Permitted-Cross-Domain-Policies Header
   * 
   * Verifies that X-Permitted-Cross-Domain-Policies is set to 'none'
   * to prevent Adobe Flash and Acrobat from loading cross-domain content.
   * 
   * Security Benefit: Prevents cross-domain policy exploitation
   * Reference: Section 0.5.2 - Helmet.js configuration
   */
  test('should include X-Permitted-Cross-Domain-Policies header', async () => {
    const response = await request(app)
      .get(TEST_ENDPOINT);

    // X-Permitted-Cross-Domain-Policies header should be present
    expect(response.headers['x-permitted-cross-domain-policies']).toBeDefined();
    
    // Value should be 'none' to prevent cross-domain policy exploitation
    expect(response.headers['x-permitted-cross-domain-policies']).toBe('none');
  });

  /**
   * Test: All Critical Security Headers Present
   * 
   * Comprehensive verification that all critical security headers
   * are present in the response. This serves as a sanity check
   * to ensure helmet.js middleware is properly configured.
   * 
   * Security Benefit: Ensures comprehensive security header coverage
   * Reference: Section 0.5.2 - Helmet.js Security Headers Implementation
   */
  test('should include all critical security headers in a single response', async () => {
    const response = await request(app)
      .get(TEST_ENDPOINT);

    // Critical security headers that must be present
    const criticalHeaders = [
      'content-security-policy',
      'x-content-type-options',
      'strict-transport-security',
      'referrer-policy',
      'x-dns-prefetch-control',
      'x-permitted-cross-domain-policies'
    ];

    // Verify each critical header is present
    criticalHeaders.forEach(header => {
      expect(response.headers[header]).toBeDefined();
    });

    // Verify X-Powered-By is NOT present
    expect(response.headers['x-powered-by']).toBeUndefined();
  });

  /**
   * Test: Security Headers Applied to All Response Types
   * 
   * Verifies that security headers are applied consistently
   * regardless of the response status code.
   * 
   * Security Benefit: Ensures security headers on error responses too
   */
  test('should apply security headers to error responses', async () => {
    // Request a non-existent endpoint to trigger 404
    const response = await request(app)
      .get('/api/non-existent-endpoint-12345');

    // Even error responses should include security headers
    expect(response.headers['content-security-policy']).toBeDefined();
    expect(response.headers['x-content-type-options']).toBe('nosniff');
    expect(response.headers['x-powered-by']).toBeUndefined();
  });
});
