/**
 * Helmet.js Security Headers Configuration Module
 * 
 * This module provides comprehensive HTTP security header configurations
 * for the helmet.js middleware. It implements security best practices
 * based on OWASP guidelines and modern browser security requirements.
 * 
 * Security Headers Configured:
 * - Content-Security-Policy (CSP) - Prevents XSS and code injection
 * - Strict-Transport-Security (HSTS) - Forces HTTPS connections
 * - X-Frame-Options - Prevents clickjacking attacks
 * - X-Content-Type-Options - Prevents MIME-type sniffing
 * - Referrer-Policy - Controls referrer information leakage
 * - X-XSS-Protection - Disabled per modern best practice
 * - X-Powered-By - Removed to reduce server fingerprinting
 * - X-DNS-Prefetch-Control - Controls DNS prefetching
 * - X-Permitted-Cross-Domain-Policies - Controls Adobe product policies
 * 
 * @module config/helmet.config
 * @see https://helmetjs.github.io/
 */

/**
 * Determines if the application is running in production environment.
 * Used to apply stricter security policies in production.
 * 
 * @constant {boolean}
 */
const isProduction = process.env.NODE_ENV === 'production';

/**
 * Content Security Policy (CSP) directives for development environment.
 * More permissive to allow debugging tools and hot module replacement.
 * 
 * @constant {Object}
 */
const developmentCSPDirectives = {
  defaultSrc: ["'self'"],
  scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
  styleSrc: ["'self'", "'unsafe-inline'"],
  imgSrc: ["'self'", "data:", "blob:"],
  connectSrc: ["'self'", "ws:", "wss:"],
  fontSrc: ["'self'", "data:"],
  objectSrc: ["'none'"],
  mediaSrc: ["'self'"],
  frameSrc: ["'none'"],
  workerSrc: ["'self'", "blob:"],
  childSrc: ["'self'"],
  formAction: ["'self'"],
  frameAncestors: ["'self'"],
  baseUri: ["'self'"],
  manifestSrc: ["'self'"]
};

/**
 * Content Security Policy (CSP) directives for production environment.
 * Strict policies to maximize security against XSS and injection attacks.
 * 
 * @constant {Object}
 */
const productionCSPDirectives = {
  defaultSrc: ["'self'"],
  scriptSrc: ["'self'"],
  styleSrc: ["'self'", "'unsafe-inline'"],
  imgSrc: ["'self'", "data:"],
  connectSrc: ["'self'"],
  fontSrc: ["'self'"],
  objectSrc: ["'none'"],
  mediaSrc: ["'self'"],
  frameSrc: ["'none'"],
  workerSrc: ["'self'"],
  childSrc: ["'self'"],
  formAction: ["'self'"],
  frameAncestors: ["'self'"],
  baseUri: ["'self'"],
  manifestSrc: ["'self'"],
  upgradeInsecureRequests: []
};

/**
 * Helmet.js middleware configuration object.
 * 
 * Provides comprehensive HTTP security headers configuration following
 * security best practices and OWASP guidelines.
 * 
 * @constant {Object} helmetConfig
 * @property {Object} contentSecurityPolicy - CSP configuration with environment-aware directives
 * @property {Object} strictTransportSecurity - HSTS configuration for HTTPS enforcement
 * @property {Object} frameguard - X-Frame-Options configuration for clickjacking protection
 * @property {boolean} contentTypeOptions - X-Content-Type-Options nosniff header enablement
 * @property {Object} referrerPolicy - Referrer-Policy header configuration
 * @property {boolean} xssFilter - X-XSS-Protection header (disabled per modern best practice)
 * @property {boolean} hidePoweredBy - Removes X-Powered-By header to reduce fingerprinting
 * @property {Object} dnsPrefetchControl - X-DNS-Prefetch-Control header configuration
 * @property {Object} permittedCrossDomainPolicies - X-Permitted-Cross-Domain-Policies configuration
 * 
 * @example
 * import helmet from 'helmet';
 * import { helmetConfig } from './config/helmet.config.js';
 * 
 * app.use(helmet(helmetConfig));
 */
export const helmetConfig = {
  /**
   * Content Security Policy (CSP) Configuration
   * 
   * Defines allowed sources for various content types to prevent XSS attacks
   * and other code injection vulnerabilities. Environment-aware configuration
   * applies stricter policies in production.
   * 
   * Headers Set:
   * - Content-Security-Policy
   * 
   * @see https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP
   */
  contentSecurityPolicy: {
    directives: isProduction ? productionCSPDirectives : developmentCSPDirectives,
    // Report violations to console in development for debugging
    reportOnly: false
  },

  /**
   * HTTP Strict Transport Security (HSTS) Configuration
   * 
   * Forces browsers to use HTTPS for all future requests to the domain.
   * Protects against protocol downgrade attacks and cookie hijacking.
   * 
   * Headers Set:
   * - Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
   * 
   * Configuration:
   * - maxAge: 31536000 (1 year in seconds, recommended minimum)
   * - includeSubDomains: true (applies to all subdomains)
   * - preload: true (enables HSTS preload list inclusion eligibility)
   * 
   * @see https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Strict-Transport-Security
   */
  strictTransportSecurity: {
    maxAge: 31536000, // 1 year in seconds
    includeSubDomains: true,
    preload: true
  },

  /**
   * X-Frame-Options Configuration (Frameguard)
   * 
   * Prevents the page from being loaded in an iframe, protecting against
   * clickjacking attacks where malicious sites embed the application
   * in invisible frames to trick users into unintended actions.
   * 
   * Headers Set:
   * - X-Frame-Options: SAMEORIGIN
   * 
   * Options:
   * - 'deny': Never allow framing
   * - 'sameorigin': Allow framing only from same origin (recommended)
   * 
   * @see https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-Frame-Options
   */
  frameguard: {
    action: 'sameorigin'
  },

  /**
   * X-Content-Type-Options Configuration
   * 
   * Prevents browsers from MIME-type sniffing, ensuring that Content-Type
   * headers are followed strictly. This prevents attacks where browsers
   * misinterpret file types (e.g., executing uploaded HTML as JavaScript).
   * 
   * Headers Set:
   * - X-Content-Type-Options: nosniff
   * 
   * @see https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-Content-Type-Options
   */
  contentTypeOptions: true,

  /**
   * Referrer-Policy Configuration
   * 
   * Controls how much referrer information is included with requests.
   * 'no-referrer' provides maximum privacy by never sending referrer data.
   * 
   * Headers Set:
   * - Referrer-Policy: no-referrer
   * 
   * Policy Options:
   * - 'no-referrer': Never send referrer (maximum privacy)
   * - 'same-origin': Send for same-origin requests only
   * - 'strict-origin-when-cross-origin': Send origin on cross-origin
   * 
   * @see https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Referrer-Policy
   */
  referrerPolicy: {
    policy: 'no-referrer'
  },

  /**
   * X-XSS-Protection Configuration
   * 
   * DISABLED per modern security best practice. The X-XSS-Protection
   * header is deprecated and can introduce security vulnerabilities
   * in older browsers. Modern browsers rely on CSP for XSS protection.
   * 
   * Setting to false disables the header entirely, which is safer than
   * setting it to any value. CSP provides superior XSS protection.
   * 
   * Headers Set:
   * - X-XSS-Protection: 0 (when false, helmet sets this to disable)
   * 
   * @see https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-XSS-Protection
   * @see https://owasp.org/www-project-secure-headers/
   */
  xssFilter: false,

  /**
   * X-Powered-By Header Configuration
   * 
   * Removes the X-Powered-By header that Express.js sets by default.
   * This reduces server fingerprinting, making it harder for attackers
   * to identify the technology stack and target known vulnerabilities.
   * 
   * Headers Removed:
   * - X-Powered-By (no longer reveals "Express")
   * 
   * @see https://expressjs.com/en/advanced/best-practice-security.html
   */
  hidePoweredBy: true,

  /**
   * X-DNS-Prefetch-Control Configuration
   * 
   * Controls DNS prefetching, which can leak information about links
   * on the page and potentially be used for tracking. Disabling it
   * reduces information leakage at the cost of slightly slower
   * navigation to external links.
   * 
   * Headers Set:
   * - X-DNS-Prefetch-Control: off
   * 
   * @see https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-DNS-Prefetch-Control
   */
  dnsPrefetchControl: {
    allow: false
  },

  /**
   * X-Permitted-Cross-Domain-Policies Configuration
   * 
   * Controls how Adobe products (Flash, PDF readers) handle cross-domain
   * content loading. Setting to 'none' prevents these products from
   * loading any cross-domain content, reducing attack surface.
   * 
   * Headers Set:
   * - X-Permitted-Cross-Domain-Policies: none
   * 
   * @see https://owasp.org/www-project-secure-headers/
   */
  permittedCrossDomainPolicies: {
    permittedPolicies: 'none'
  }
};
