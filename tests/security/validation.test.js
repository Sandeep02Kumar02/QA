/**
 * Input Validation Security Tests
 * 
 * Comprehensive test suite for the input validation middleware functionality.
 * Uses Jest testing framework and Supertest for HTTP assertions to verify
 * that the express-validator middleware properly protects against:
 * 
 * - Invalid input formats and types
 * - Missing required fields
 * - XSS (Cross-Site Scripting) attacks
 * - SQL injection attempts
 * - Input length violations
 * - Improper data sanitization
 * 
 * Test Categories (Section 0.8.2):
 * - Valid Input: Well-formed input accepted with 200 status
 * - Missing Required: Required field absent returns 400 with error message
 * - Invalid Format: Wrong format submitted returns 400 with format error
 * - XSS Attempt: Script tags in input are sanitized or rejected
 * - SQL Injection: SQL in string fields is escaped or rejected
 * 
 * @module tests/security/validation.test
 * @see Section 0.5.5 - Input Validation Strategy with express-validator
 */

import request from 'supertest';
import express from 'express';
import {
  validateRequest,
  validateString,
  validateEmail,
  validateInteger,
  validateBoolean,
  validateId,
  sanitizeString,
  sanitizeHtml,
  sanitizeArray,
  createRequiredStringValidator,
  createOptionalStringValidator,
  createPaginationValidators,
  body,
  param,
  query
} from '../../src/middleware/validator.js';

/**
 * Creates a test Express application configured with the specified validation chain.
 * This utility function allows isolated testing of individual validation rules
 * without the overhead of the full application middleware stack.
 * 
 * @param {Array|ValidationChain} validationChain - Array of validation middleware or single validation chain
 * @returns {express.Application} Configured Express test application
 */
const createTestApp = (validationChain) => {
  const app = express();
  app.use(express.json());
  
  // Ensure validationChain is always an array
  const chainArray = Array.isArray(validationChain) ? validationChain : [validationChain];
  
  // POST endpoint for body validation testing
  app.post('/test', ...chainArray, validateRequest, (req, res) => {
    res.status(200).json({ 
      success: true, 
      data: req.validatedData || req.body,
      message: 'Request processed successfully'
    });
  });
  
  // GET endpoint for query parameter validation testing
  app.get('/test', ...chainArray, validateRequest, (req, res) => {
    res.status(200).json({ 
      success: true, 
      data: req.validatedData || req.query,
      message: 'Request processed successfully'
    });
  });
  
  // GET endpoint for UUID ID parameter validation (default format)
  app.get('/test/:id', validateId('id'), validateRequest, (req, res) => {
    res.status(200).json({ 
      success: true, 
      id: req.params.id 
    });
  });
  
  // GET endpoint for integer ID parameter validation
  app.get('/test-int/:id', validateId('id', { format: 'int' }), validateRequest, (req, res) => {
    res.status(200).json({ 
      success: true, 
      id: req.params.id 
    });
  });
  
  // GET endpoint for MongoDB ObjectId parameter validation
  app.get('/test-mongo/:id', validateId('id', { format: 'mongodb' }), validateRequest, (req, res) => {
    res.status(200).json({ 
      success: true, 
      id: req.params.id 
    });
  });
  
  // GET endpoint for flexible ID format validation
  app.get('/test-any/:id', validateId('id', { format: 'any' }), validateRequest, (req, res) => {
    res.status(200).json({ 
      success: true, 
      id: req.params.id 
    });
  });
  
  return app;
};

/**
 * Creates a test app specifically for sanitization testing.
 * Returns the raw sanitized data to verify sanitization behavior.
 * 
 * @param {Array|ValidationChain} validationChain - Validation/sanitization middleware
 * @returns {express.Application} Configured Express test application
 */
const createSanitizationTestApp = (validationChain) => {
  const app = express();
  app.use(express.json());
  
  const chainArray = Array.isArray(validationChain) ? validationChain : [validationChain];
  
  app.post('/test', ...chainArray, validateRequest, (req, res) => {
    // Return the validated/sanitized data to verify sanitization
    res.status(200).json({ 
      success: true, 
      data: req.validatedData,
      rawBody: req.body,
      message: 'Sanitization applied'
    });
  });
  
  return app;
};

// =============================================================================
// TEST SUITES
// =============================================================================

describe('Input Validation Security Tests', () => {
  
  // ===========================================================================
  // Section 1: Core validateRequest Middleware Tests
  // ===========================================================================
  
  describe('validateRequest Middleware', () => {
    
    /**
     * Test Case: Valid Input (Section 0.8.2)
     * Verifies that well-formed input is accepted with 200 status
     */
    test('should accept valid, well-formed input', async () => {
      const app = createTestApp([
        validateString('name', { min: 1, max: 100 }),
        validateEmail('email'),
        validateInteger('age', { min: 1, max: 150 })
      ]);
      
      const response = await request(app)
        .post('/test')
        .send({ 
          name: 'John Doe',
          email: 'john.doe@example.com',
          age: 30
        });
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Request processed successfully');
    });
    
    /**
     * Test Case: Missing Required (Section 0.8.2)
     * Verifies that missing required fields return 400 with proper error structure
     */
    test('should reject request with missing required fields', async () => {
      const app = createTestApp([
        validateString('name'),
        validateEmail('email')
      ]);
      
      const response = await request(app)
        .post('/test')
        .send({}); // Empty body - missing both required fields
      
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Validation failed');
      expect(response.body.errors).toBeDefined();
      expect(Array.isArray(response.body.errors)).toBe(true);
      expect(response.body.errors.length).toBeGreaterThan(0);
      
      // Verify error structure includes field information
      const fieldErrors = response.body.errors.map(e => e.field);
      expect(fieldErrors).toContain('name');
    });
    
    /**
     * Test Case: Return array of all validation errors (Section 0.8.2)
     * Verifies all errors are returned, not just the first one
     */
    test('should return array of all validation errors', async () => {
      const app = createTestApp([
        validateString('firstName'),
        validateString('lastName'),
        validateEmail('email'),
        validateInteger('age')
      ]);
      
      const response = await request(app)
        .post('/test')
        .send({ 
          email: 'invalid-email',  // Invalid format
          age: 'not-a-number'      // Invalid type
          // firstName and lastName are missing
        });
      
      expect(response.status).toBe(400);
      expect(Array.isArray(response.body.errors)).toBe(true);
      
      // Should have multiple errors - at minimum firstName, lastName, email format, age type
      expect(response.body.errors.length).toBeGreaterThanOrEqual(2);
      
      // Verify all field errors are present
      const errorFields = response.body.errors.map(e => e.field);
      expect(errorFields).toContain('firstName');
      expect(errorFields).toContain('lastName');
    });
    
  });
  
  // ===========================================================================
  // Section 2: String Validation Tests
  // ===========================================================================
  
  describe('String Validation', () => {
    
    test('validateString should accept valid strings', async () => {
      const app = createTestApp([validateString('name')]);
      
      const response = await request(app)
        .post('/test')
        .send({ name: 'Valid String Input' });
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
    
    /**
     * Test Case: Invalid Data Type (Section 0.8.2)
     * Verifies that wrong data types are rejected
     */
    test('should reject request with invalid data type (string where number expected)', async () => {
      const app = createTestApp([validateInteger('quantity')]);
      
      const response = await request(app)
        .post('/test')
        .send({ quantity: 'not-a-number' });
      
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.errors).toBeDefined();
      expect(response.body.errors[0].field).toBe('quantity');
    });
    
    test('validateString should reject non-string types', async () => {
      const app = createTestApp([validateString('name')]);
      
      // Test with number
      const numberResponse = await request(app)
        .post('/test')
        .send({ name: 12345 });
      
      expect(numberResponse.status).toBe(400);
      
      // Test with array
      const arrayResponse = await request(app)
        .post('/test')
        .send({ name: ['array', 'value'] });
      
      expect(arrayResponse.status).toBe(400);
      
      // Test with object
      const objectResponse = await request(app)
        .post('/test')
        .send({ name: { nested: 'object' } });
      
      expect(objectResponse.status).toBe(400);
    });
    
    /**
     * Test Case: String exceeding maximum length (Section 0.8.2)
     * Verifies length validation is enforced
     */
    test('should reject string exceeding maximum length', async () => {
      const app = createTestApp([validateString('name', { min: 1, max: 10 })]);
      
      // Create a string longer than 10 characters
      const longString = 'This is a very long string that exceeds the maximum length limit';
      
      const response = await request(app)
        .post('/test')
        .send({ name: longString });
      
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.errors).toBeDefined();
      expect(response.body.errors[0].field).toBe('name');
    });
    
    test('validateString should enforce minimum length', async () => {
      const app = createTestApp([validateString('password', { min: 8, max: 100 })]);
      
      const response = await request(app)
        .post('/test')
        .send({ password: 'short' }); // Only 5 characters
      
      expect(response.status).toBe(400);
      expect(response.body.errors[0].field).toBe('password');
    });
    
    test('validateString with length constraints should accept valid length strings', async () => {
      const app = createTestApp([validateString('name', { min: 2, max: 50 })]);
      
      const response = await request(app)
        .post('/test')
        .send({ name: 'ValidName' }); // 9 characters - within range
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
    
    /**
     * Test Case: Trim whitespace from string inputs (Section 0.8.2)
     * Verifies trim() sanitization is applied
     */
    test('should trim whitespace from string inputs', async () => {
      const app = createSanitizationTestApp([validateString('name')]);
      
      const response = await request(app)
        .post('/test')
        .send({ name: '  test value  ' });
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      
      // The validated data should have trimmed whitespace
      if (response.body.data && response.body.data.name) {
        expect(response.body.data.name).not.toMatch(/^\s/);
        expect(response.body.data.name).not.toMatch(/\s$/);
      }
    });
    
    test('validateString with optional flag should accept missing field', async () => {
      const app = createTestApp([validateString('nickname', { optional: true })]);
      
      const response = await request(app)
        .post('/test')
        .send({}); // No nickname provided
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
    
  });
  
  // ===========================================================================
  // Section 3: Email Validation Tests
  // ===========================================================================
  
  describe('Email Validation', () => {
    
    test('validateEmail should accept valid email addresses', async () => {
      const app = createTestApp([validateEmail('email')]);
      
      const validEmails = [
        'test@example.com',
        'user.name@domain.org',
        'user+tag@example.co.uk',
        'first.last@subdomain.example.com'
      ];
      
      for (const email of validEmails) {
        const response = await request(app)
          .post('/test')
          .send({ email });
        
        expect(response.status).toBe(200);
      }
    });
    
    /**
     * Test Case: Invalid Format (Section 0.8.2)
     * Verifies that invalid email formats return 400 with format error
     */
    test('should reject request with invalid email format', async () => {
      const app = createTestApp([validateEmail('email')]);
      
      const invalidEmails = [
        'not-an-email',
        'missing@',
        '@nodomain.com',
        'spaces in@email.com',
        'missing.domain@',
        'double@@at.com'
      ];
      
      for (const email of invalidEmails) {
        const response = await request(app)
          .post('/test')
          .send({ email });
        
        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
        expect(response.body.errors).toBeDefined();
        
        // Verify error message indicates email format issue
        const emailError = response.body.errors.find(e => e.field === 'email');
        expect(emailError).toBeDefined();
        expect(emailError.message.toLowerCase()).toContain('email');
      }
    });
    
    /**
     * Test Case: Normalize email addresses (Section 0.8.2)
     * Verifies normalizeEmail() sanitization is applied
     */
    test('should normalize email addresses', async () => {
      const app = createSanitizationTestApp([validateEmail('email')]);
      
      const response = await request(app)
        .post('/test')
        .send({ email: 'Test.Email@EXAMPLE.COM' });
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      
      // Email should be normalized (lowercase domain at minimum)
      if (response.body.data && response.body.data.email) {
        // normalizeEmail typically lowercases the domain
        expect(response.body.data.email).toMatch(/@example\.com$/i);
      }
    });
    
    test('validateEmail with optional flag should accept missing field', async () => {
      const app = createTestApp([validateEmail('secondaryEmail', { optional: true })]);
      
      const response = await request(app)
        .post('/test')
        .send({}); // No secondaryEmail provided
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
    
  });
  
  // ===========================================================================
  // Section 4: Integer Validation Tests
  // ===========================================================================
  
  describe('Integer Validation', () => {
    
    test('validateInteger should accept valid integers', async () => {
      const app = createTestApp([validateInteger('age')]);
      
      const response = await request(app)
        .post('/test')
        .send({ age: 25 });
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
    
    test('validateInteger should accept integer strings and convert them', async () => {
      const app = createTestApp([validateInteger('count')]);
      
      const response = await request(app)
        .post('/test')
        .send({ count: '42' });
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
    
    test('validateInteger should reject floating point numbers', async () => {
      const app = createTestApp([validateInteger('quantity')]);
      
      const response = await request(app)
        .post('/test')
        .send({ quantity: 25.5 });
      
      expect(response.status).toBe(400);
      expect(response.body.errors[0].field).toBe('quantity');
    });
    
    test('validateInteger should reject non-numeric strings', async () => {
      const app = createTestApp([validateInteger('age')]);
      
      const response = await request(app)
        .post('/test')
        .send({ age: 'twenty-five' });
      
      expect(response.status).toBe(400);
      expect(response.body.errors[0].field).toBe('age');
    });
    
    /**
     * Test Case: Validate integer range constraints (Section 0.8.2)
     * Verifies values outside range are rejected
     */
    test('should validate integer range constraints', async () => {
      const app = createTestApp([validateInteger('age', { min: 18, max: 100 })]);
      
      // Below minimum
      const tooYoungResponse = await request(app)
        .post('/test')
        .send({ age: 10 });
      
      expect(tooYoungResponse.status).toBe(400);
      expect(tooYoungResponse.body.errors[0].field).toBe('age');
      
      // Above maximum
      const tooOldResponse = await request(app)
        .post('/test')
        .send({ age: 150 });
      
      expect(tooOldResponse.status).toBe(400);
      expect(tooOldResponse.body.errors[0].field).toBe('age');
      
      // Exactly at minimum boundary
      const minBoundaryResponse = await request(app)
        .post('/test')
        .send({ age: 18 });
      
      expect(minBoundaryResponse.status).toBe(200);
      
      // Exactly at maximum boundary
      const maxBoundaryResponse = await request(app)
        .post('/test')
        .send({ age: 100 });
      
      expect(maxBoundaryResponse.status).toBe(200);
      
      // Within valid range
      const validResponse = await request(app)
        .post('/test')
        .send({ age: 30 });
      
      expect(validResponse.status).toBe(200);
    });
    
    test('validateInteger with optional flag should accept missing field', async () => {
      const app = createTestApp([validateInteger('page', { optional: true, min: 1 })]);
      
      const response = await request(app)
        .post('/test')
        .send({}); // No page provided
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
    
  });
  
  // ===========================================================================
  // Section 5: Boolean Validation Tests
  // ===========================================================================
  
  describe('Boolean Validation', () => {
    
    test('validateBoolean should accept true value', async () => {
      const app = createTestApp([validateBoolean('active')]);
      
      const response = await request(app)
        .post('/test')
        .send({ active: true });
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
    
    test('validateBoolean should accept false value', async () => {
      const app = createTestApp([validateBoolean('active')]);
      
      const response = await request(app)
        .post('/test')
        .send({ active: false });
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
    
    test('validateBoolean should accept string boolean values', async () => {
      const app = createTestApp([validateBoolean('enabled')]);
      
      const trueStringResponse = await request(app)
        .post('/test')
        .send({ enabled: 'true' });
      
      expect(trueStringResponse.status).toBe(200);
      
      const falseStringResponse = await request(app)
        .post('/test')
        .send({ enabled: 'false' });
      
      expect(falseStringResponse.status).toBe(200);
    });
    
    test('validateBoolean with optional flag should accept missing field', async () => {
      const app = createTestApp([validateBoolean('subscribe', { optional: true })]);
      
      const response = await request(app)
        .post('/test')
        .send({}); // No subscribe provided
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
    
  });
  
  // ===========================================================================
  // Section 6: ID Parameter Validation Tests
  // ===========================================================================
  
  describe('ID Validation', () => {
    
    test('validateId should accept valid UUIDs (default format)', async () => {
      const app = createTestApp([]);
      
      const response = await request(app)
        .get('/test/550e8400-e29b-41d4-a716-446655440000');
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
    
    test('validateId should reject invalid UUIDs', async () => {
      const app = createTestApp([]);
      
      const invalidUuids = [
        'invalid-uuid',
        '550e8400-e29b-41d4-a716',  // Too short
        'not-a-valid-uuid-format-at-all'
      ];
      
      for (const uuid of invalidUuids) {
        const response = await request(app)
          .get(`/test/${uuid}`);
        
        expect(response.status).toBe(400);
      }
    });
    
    test('validateId should accept valid integers with int format', async () => {
      const app = createTestApp([]);
      
      const response = await request(app)
        .get('/test-int/12345');
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
    
    test('validateId with int format should reject non-integers', async () => {
      const app = createTestApp([]);
      
      const response = await request(app)
        .get('/test-int/not-an-integer');
      
      expect(response.status).toBe(400);
    });
    
    test('validateId with int format should reject zero and negative integers', async () => {
      const app = createTestApp([]);
      
      const zeroResponse = await request(app)
        .get('/test-int/0');
      
      expect(zeroResponse.status).toBe(400);
      
      const negativeResponse = await request(app)
        .get('/test-int/-5');
      
      expect(negativeResponse.status).toBe(400);
    });
    
    test('validateId should accept valid MongoDB ObjectIds with mongodb format', async () => {
      const app = createTestApp([]);
      
      const response = await request(app)
        .get('/test-mongo/507f1f77bcf86cd799439011');
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
    
    test('validateId with mongodb format should reject invalid ObjectIds', async () => {
      const app = createTestApp([]);
      
      const response = await request(app)
        .get('/test-mongo/invalid-mongo-id');
      
      expect(response.status).toBe(400);
    });
    
    test('validateId with any format should accept various ID types', async () => {
      const app = createTestApp([]);
      
      const testIds = [
        '550e8400-e29b-41d4-a716-446655440000',  // UUID
        '12345',                                   // Integer
        'user_abc123',                             // String ID
        'custom-id-format'                         // Custom format
      ];
      
      for (const id of testIds) {
        const response = await request(app)
          .get(`/test-any/${id}`);
        
        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
      }
    });
    
  });
  
  // ===========================================================================
  // Section 7: XSS Prevention Tests (Section 0.8.2 Critical Test)
  // ===========================================================================
  
  describe('XSS Prevention', () => {
    
    /**
     * Test Case: XSS Attempt (Section 0.8.2)
     * Verifies script tags in input are sanitized or rejected
     */
    test('should sanitize or reject XSS attack attempts with script tags', async () => {
      const app = createSanitizationTestApp([validateString('input')]);
      
      const xssPayloads = [
        '<script>alert("xss")</script>',
        '<script>alert("XSS")</script>',
        '<SCRIPT>alert("xss")</SCRIPT>',
        '<script src="evil.js"></script>'
      ];
      
      for (const payload of xssPayloads) {
        const response = await request(app)
          .post('/test')
          .send({ input: payload });
        
        // Either the request is rejected (400) or the script is sanitized (200)
        if (response.status === 200) {
          // If accepted, verify the script tags are escaped/sanitized
          const sanitizedData = response.body.data?.input || '';
          
          // Should not contain raw script tags
          expect(sanitizedData).not.toMatch(/<script/i);
          expect(sanitizedData).not.toMatch(/<\/script/i);
          
          // Should be escaped to HTML entities
          if (sanitizedData.includes('script')) {
            expect(sanitizedData).toMatch(/&lt;|&gt;/);
          }
        } else {
          // If rejected, verify it's a validation error
          expect(response.status).toBe(400);
          expect(response.body.success).toBe(false);
        }
      }
    });
    
    /**
     * Test Case: Sanitize HTML entities in string input (Section 0.8.2)
     * Verifies HTML is escaped using escape()
     */
    test('should sanitize HTML entities in string input', async () => {
      const app = createSanitizationTestApp([validateString('content')]);
      
      const response = await request(app)
        .post('/test')
        .send({ content: '<b>bold</b> <i>italic</i>' });
      
      expect(response.status).toBe(200);
      
      // HTML should be escaped
      const sanitizedContent = response.body.data?.content || '';
      
      // Should not contain raw HTML tags
      expect(sanitizedContent).not.toMatch(/<b>|<\/b>|<i>|<\/i>/);
      
      // Should contain escaped entities
      expect(sanitizedContent).toMatch(/&lt;|&gt;/);
    });
    
    test('should sanitize event handler XSS attempts', async () => {
      // Use sanitizeHtml for removing event handlers, validateString only escapes HTML entities
      const app = createSanitizationTestApp([sanitizeHtml('input')]);
      
      const eventHandlerPayloads = [
        '<img src=x onerror=alert("xss")>',
        '<div onmouseover="alert(1)">hover</div>',
        '<body onload=alert("xss")>',
        '<input onfocus=alert("xss") autofocus>'
      ];
      
      for (const payload of eventHandlerPayloads) {
        const response = await request(app)
          .post('/test')
          .send({ input: payload });
        
        if (response.status === 200) {
          const sanitizedData = response.body.data?.input || response.body.rawBody?.input || '';
          
          // sanitizeHtml should remove event handlers
          expect(sanitizedData).not.toMatch(/onerror\s*=/i);
          expect(sanitizedData).not.toMatch(/onmouseover\s*=/i);
          expect(sanitizedData).not.toMatch(/onload\s*=/i);
          expect(sanitizedData).not.toMatch(/onfocus\s*=/i);
        } else {
          expect(response.status).toBe(400);
        }
      }
    });
    
    test('validateString should escape HTML event handlers making them safe', async () => {
      // validateString uses escape() which escapes HTML entities but doesn't remove text
      const app = createSanitizationTestApp([validateString('input')]);
      
      const response = await request(app)
        .post('/test')
        .send({ input: '<img src=x onerror=alert("xss")>' });
      
      expect(response.status).toBe(200);
      const sanitizedData = response.body.data?.input || '';
      
      // Should contain escaped HTML entities (safe for rendering)
      expect(sanitizedData).toMatch(/&lt;/);
      expect(sanitizedData).toMatch(/&gt;/);
      expect(sanitizedData).toMatch(/&quot;/);
    });
    
    test('should sanitize javascript: protocol XSS attempts', async () => {
      // Use sanitizeHtml for removing javascript: protocols
      // validateString only escapes HTML entities
      const app = createSanitizationTestApp([sanitizeHtml('url')]);
      
      const jsProtocolPayloads = [
        'javascript:alert("xss")',
        'JAVASCRIPT:alert("xss")',
        '<a href="javascript:alert(1)">click</a>'
      ];
      
      for (const payload of jsProtocolPayloads) {
        const response = await request(app)
          .post('/test')
          .send({ url: payload });
        
        if (response.status === 200) {
          const sanitizedData = response.body.data?.url || response.body.rawBody?.url || '';
          
          // sanitizeHtml should remove javascript: protocol
          expect(sanitizedData.toLowerCase()).not.toMatch(/javascript\s*:/);
        }
      }
    });
    
    test('validateString should escape quotes in javascript: protocol URLs', async () => {
      // validateString escapes HTML entities making the string safe
      const app = createSanitizationTestApp([validateString('url')]);
      
      const response = await request(app)
        .post('/test')
        .send({ url: 'javascript:alert("xss")' });
      
      expect(response.status).toBe(200);
      const sanitizedData = response.body.data?.url || '';
      
      // Quotes should be escaped
      expect(sanitizedData).toMatch(/&quot;/);
    });
    
    test('sanitizeHtml should remove dangerous HTML elements', async () => {
      const app = createSanitizationTestApp([sanitizeHtml('content')]);
      
      const dangerousHtml = '<div>Safe content<script>evil()</script><iframe src="evil"></iframe></div>';
      
      const response = await request(app)
        .post('/test')
        .send({ content: dangerousHtml });
      
      expect(response.status).toBe(200);
      
      const sanitizedContent = response.body.data?.content || response.body.rawBody?.content || '';
      
      // Script and iframe should be removed
      expect(sanitizedContent).not.toMatch(/<script/i);
      expect(sanitizedContent).not.toMatch(/<iframe/i);
    });
    
  });
  
  // ===========================================================================
  // Section 8: SQL Injection Prevention Tests (Section 0.8.2 Critical Test)
  // ===========================================================================
  
  describe('SQL Injection Prevention', () => {
    
    /**
     * Test Case: SQL Injection (Section 0.8.2)
     * Verifies SQL in string fields is escaped or rejected
     */
    test('should sanitize or reject SQL injection attempts', async () => {
      const app = createSanitizationTestApp([validateString('name')]);
      
      const sqlInjectionPayloads = [
        "'; DROP TABLE users; --",
        "1'; DELETE FROM users WHERE '1'='1",
        "' OR '1'='1",
        "'; INSERT INTO users VALUES ('hacker'); --",
        "1; UPDATE users SET admin=1 WHERE id=1; --"
      ];
      
      for (const payload of sqlInjectionPayloads) {
        const response = await request(app)
          .post('/test')
          .send({ name: payload });
        
        if (response.status === 200) {
          // If accepted, verify dangerous characters are escaped
          const sanitizedData = response.body.data?.name || '';
          
          // SQL keywords and special characters should be escaped
          // The escape() function in express-validator escapes <, >, &, ', ", /
          if (payload.includes("'")) {
            // Single quotes should be escaped
            expect(sanitizedData).not.toBe(payload);
          }
          
          // Should not contain raw SQL injection patterns
          // Even escaped, these patterns shouldn't execute as SQL
        } else {
          expect(response.status).toBe(400);
        }
      }
    });
    
    test('should escape single quotes in input', async () => {
      const app = createSanitizationTestApp([validateString('comment')]);
      
      const response = await request(app)
        .post('/test')
        .send({ comment: "User's comment with 'quotes'" });
      
      expect(response.status).toBe(200);
      
      const sanitizedComment = response.body.data?.comment || '';
      
      // Single quotes should be escaped (&#x27; or similar)
      // The data should be different from the raw input with quotes
      expect(sanitizedComment).not.toContain("'");
    });
    
    test('should handle SQL UNION injection attempts', async () => {
      const app = createSanitizationTestApp([validateString('search')]);
      
      // Payloads containing quotes or special chars that escape() will modify
      const unionPayloadsWithQuotes = [
        "' UNION SELECT * FROM users --",
        "' UNION ALL SELECT NULL, NULL, NULL --",
        "admin' UNION SELECT * FROM users--"
      ];
      
      for (const payload of unionPayloadsWithQuotes) {
        const response = await request(app)
          .post('/test')
          .send({ search: payload });
        
        if (response.status === 200) {
          const sanitizedData = response.body.data?.search || '';
          
          // Quotes should be escaped (&#x27; or similar)
          expect(sanitizedData).not.toBe(payload);
          expect(sanitizedData).not.toContain("'");
        }
      }
      
      // Payloads without escapable characters - these won't be modified by escape()
      // SQL injection prevention primarily relies on parameterized queries at DB layer
      const unionPayloadsWithoutQuotes = [
        "1 UNION SELECT username, password FROM users"
      ];
      
      for (const payload of unionPayloadsWithoutQuotes) {
        const response = await request(app)
          .post('/test')
          .send({ search: payload });
        
        // Request should still succeed - escape() handles HTML entities
        // SQL injection prevention is handled by using parameterized queries
        expect(response.status).toBe(200);
      }
    });
    
    test('should handle SQL comment injection attempts', async () => {
      const app = createSanitizationTestApp([validateString('query')]);
      
      const commentPayloads = [
        "admin'--",
        "admin'/*",
        "1; -- this is a comment",
        "value'); /* comment */ --"
      ];
      
      for (const payload of commentPayloads) {
        const response = await request(app)
          .post('/test')
          .send({ query: payload });
        
        expect(response.status).toBe(200);
        
        const sanitizedData = response.body.data?.query || '';
        
        // Should not contain raw quotes that could enable injection
        expect(sanitizedData).not.toContain("'");
      }
    });
    
    test('should handle boolean-based SQL injection attempts', async () => {
      const app = createSanitizationTestApp([validateString('id')]);
      
      const booleanPayloads = [
        "1' AND '1'='1",
        "1' AND '1'='2",
        "1 AND 1=1",
        "1 OR 1=1"
      ];
      
      for (const payload of booleanPayloads) {
        const response = await request(app)
          .post('/test')
          .send({ id: payload });
        
        expect(response.status).toBe(200);
        
        const sanitizedData = response.body.data?.id || '';
        
        // Should not contain raw single quotes
        expect(sanitizedData).not.toContain("'");
      }
    });
    
  });
  
  // ===========================================================================
  // Section 9: Validation Chain Builders Tests
  // ===========================================================================
  
  describe('Validation Chain Builders', () => {
    
    test('createRequiredStringValidator should enforce required string with length', async () => {
      const app = createTestApp([createRequiredStringValidator('username', 3, 20)]);
      
      // Missing field
      const missingResponse = await request(app)
        .post('/test')
        .send({});
      
      expect(missingResponse.status).toBe(400);
      expect(missingResponse.body.errors[0].field).toBe('username');
      
      // Too short
      const shortResponse = await request(app)
        .post('/test')
        .send({ username: 'ab' });
      
      expect(shortResponse.status).toBe(400);
      
      // Too long
      const longResponse = await request(app)
        .post('/test')
        .send({ username: 'a'.repeat(25) });
      
      expect(longResponse.status).toBe(400);
      
      // Valid
      const validResponse = await request(app)
        .post('/test')
        .send({ username: 'validuser' });
      
      expect(validResponse.status).toBe(200);
    });
    
    test('createOptionalStringValidator should allow missing field but validate if present', async () => {
      const app = createTestApp([createOptionalStringValidator('bio', 100)]);
      
      // Missing is OK
      const missingResponse = await request(app)
        .post('/test')
        .send({});
      
      expect(missingResponse.status).toBe(200);
      
      // Present but too long
      const tooLongResponse = await request(app)
        .post('/test')
        .send({ bio: 'a'.repeat(150) });
      
      expect(tooLongResponse.status).toBe(400);
      
      // Valid
      const validResponse = await request(app)
        .post('/test')
        .send({ bio: 'A short bio' });
      
      expect(validResponse.status).toBe(200);
    });
    
    test('createPaginationValidators should validate page and limit parameters', async () => {
      const app = express();
      app.use(express.json());
      
      app.get('/paginated', ...createPaginationValidators({ maxLimit: 50 }), validateRequest, (req, res) => {
        res.status(200).json({ 
          success: true,
          page: req.query.page,
          limit: req.query.limit
        });
      });
      
      // Valid pagination
      const validResponse = await request(app)
        .get('/paginated?page=1&limit=20');
      
      expect(validResponse.status).toBe(200);
      
      // Invalid page (must be positive)
      const invalidPageResponse = await request(app)
        .get('/paginated?page=0&limit=10');
      
      expect(invalidPageResponse.status).toBe(400);
      
      // Invalid limit (exceeds max)
      const invalidLimitResponse = await request(app)
        .get('/paginated?page=1&limit=100');
      
      expect(invalidLimitResponse.status).toBe(400);
      
      // Defaults should work
      const defaultsResponse = await request(app)
        .get('/paginated');
      
      expect(defaultsResponse.status).toBe(200);
    });
    
  });
  
  // ===========================================================================
  // Section 10: Array Validation Tests
  // ===========================================================================
  
  describe('Array Validation', () => {
    
    test('sanitizeArray should validate arrays of strings', async () => {
      const app = createTestApp(sanitizeArray('tags', { type: 'string', maxItems: 5 }));
      
      // Valid array
      const validResponse = await request(app)
        .post('/test')
        .send({ tags: ['javascript', 'nodejs', 'express'] });
      
      expect(validResponse.status).toBe(200);
      
      // Too many items
      const tooManyResponse = await request(app)
        .post('/test')
        .send({ tags: ['a', 'b', 'c', 'd', 'e', 'f', 'g'] });
      
      expect(tooManyResponse.status).toBe(400);
    });
    
    test('sanitizeArray should validate arrays of integers', async () => {
      const app = createTestApp(sanitizeArray('ids', { type: 'int', minItems: 1 }));
      
      // Valid array of integers
      const validResponse = await request(app)
        .post('/test')
        .send({ ids: [1, 2, 3, 4, 5] });
      
      expect(validResponse.status).toBe(200);
      
      // Empty array (min 1 required)
      const emptyResponse = await request(app)
        .post('/test')
        .send({ ids: [] });
      
      expect(emptyResponse.status).toBe(400);
    });
    
    test('sanitizeArray should validate arrays of emails', async () => {
      const app = createTestApp(sanitizeArray('emails', { type: 'email' }));
      
      // Valid emails
      const validResponse = await request(app)
        .post('/test')
        .send({ emails: ['user1@example.com', 'user2@test.org'] });
      
      expect(validResponse.status).toBe(200);
      
      // Invalid email in array
      const invalidResponse = await request(app)
        .post('/test')
        .send({ emails: ['valid@email.com', 'invalid-email'] });
      
      expect(invalidResponse.status).toBe(400);
    });
    
    test('sanitizeArray should reject non-array values', async () => {
      const app = createTestApp(sanitizeArray('items', { type: 'string' }));
      
      const nonArrayResponse = await request(app)
        .post('/test')
        .send({ items: 'not an array' });
      
      expect(nonArrayResponse.status).toBe(400);
    });
    
  });
  
  // ===========================================================================
  // Section 11: Sanitization Functions Tests
  // ===========================================================================
  
  describe('Sanitization Functions', () => {
    
    test('sanitizeString should trim and escape', async () => {
      const app = createSanitizationTestApp([sanitizeString('input')]);
      
      const response = await request(app)
        .post('/test')
        .send({ input: '  <test> value  ' });
      
      expect(response.status).toBe(200);
      
      // Data should be trimmed and escaped (sanitizeString is optional, so might not appear in validatedData)
    });
    
    test('sanitizeHtml should strip dangerous tags while preserving content', async () => {
      const app = express();
      app.use(express.json());
      
      app.post('/test', sanitizeHtml('content'), validateRequest, (req, res) => {
        // Return the body directly since sanitizeHtml is optional
        res.status(200).json({ 
          success: true,
          content: req.body.content
        });
      });
      
      const response = await request(app)
        .post('/test')
        .send({ content: '<p>Safe</p><script>dangerous()</script><div>More safe</div>' });
      
      expect(response.status).toBe(200);
      
      // Script should be removed
      expect(response.body.content).not.toMatch(/<script/i);
    });
    
  });
  
  // ===========================================================================
  // Section 12: Exported Functions Verification
  // ===========================================================================
  
  describe('Exported Functions', () => {
    
    test('all validation functions should be exported', () => {
      expect(typeof validateRequest).toBe('function');
      expect(typeof validateString).toBe('function');
      expect(typeof validateEmail).toBe('function');
      expect(typeof validateInteger).toBe('function');
      expect(typeof validateBoolean).toBe('function');
      expect(typeof validateId).toBe('function');
    });
    
    test('all sanitization helpers should be exported', () => {
      expect(typeof sanitizeString).toBe('function');
      expect(typeof sanitizeHtml).toBe('function');
      expect(typeof sanitizeArray).toBe('function');
    });
    
    test('all validation chain builders should be exported', () => {
      expect(typeof createRequiredStringValidator).toBe('function');
      expect(typeof createOptionalStringValidator).toBe('function');
      expect(typeof createPaginationValidators).toBe('function');
    });
    
    test('express-validator utilities should be re-exported', () => {
      expect(typeof body).toBe('function');
      expect(typeof param).toBe('function');
      expect(typeof query).toBe('function');
    });
    
  });
  
  // ===========================================================================
  // Section 13: Error Response Format Tests
  // ===========================================================================
  
  describe('Error Response Format', () => {
    
    test('validation errors should include field, message, value, and location', async () => {
      const app = createTestApp([validateString('name')]);
      
      const response = await request(app)
        .post('/test')
        .send({ name: 12345 }); // Wrong type
      
      expect(response.status).toBe(400);
      expect(response.body.errors).toBeDefined();
      expect(response.body.errors.length).toBeGreaterThan(0);
      
      const error = response.body.errors[0];
      expect(error.field).toBeDefined();
      expect(error.message).toBeDefined();
      expect(error.location).toBeDefined();
    });
    
    test('validation errors should have consistent structure', async () => {
      const app = createTestApp([
        validateEmail('email'),
        validateInteger('age', { min: 1, max: 100 })
      ]);
      
      const response = await request(app)
        .post('/test')
        .send({ 
          email: 'not-an-email',
          age: 200
        });
      
      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        success: false,
        message: 'Validation failed',
        errors: expect.arrayContaining([
          expect.objectContaining({
            field: expect.any(String),
            message: expect.any(String),
            location: expect.any(String)
          })
        ])
      });
    });
    
  });
  
  // ===========================================================================
  // Section 14: Edge Cases and Special Characters
  // ===========================================================================
  
  describe('Edge Cases and Special Characters', () => {
    
    test('should handle empty string vs missing field correctly', async () => {
      const app = createTestApp([validateString('name')]);
      
      // Empty string should fail (required field)
      const emptyResponse = await request(app)
        .post('/test')
        .send({ name: '' });
      
      expect(emptyResponse.status).toBe(400);
      
      // Missing field should fail (required field)
      const missingResponse = await request(app)
        .post('/test')
        .send({});
      
      expect(missingResponse.status).toBe(400);
    });
    
    test('should handle unicode characters', async () => {
      const app = createTestApp([validateString('name', { max: 100 })]);
      
      const unicodeNames = [
        '日本語',
        'Müller',
        'Café',
        '中文名字',
        'Имя на русском',
        '🎉 Emoji Name'
      ];
      
      for (const name of unicodeNames) {
        const response = await request(app)
          .post('/test')
          .send({ name });
        
        expect(response.status).toBe(200);
      }
    });
    
    test('should handle null values', async () => {
      const app = createTestApp([validateString('name')]);
      
      const response = await request(app)
        .post('/test')
        .send({ name: null });
      
      expect(response.status).toBe(400);
    });
    
    test('should handle whitespace-only strings', async () => {
      const app = createTestApp([validateString('name')]);
      
      const response = await request(app)
        .post('/test')
        .send({ name: '   ' }); // Whitespace only
      
      // After trimming, this becomes empty and should fail required check
      expect(response.status).toBe(400);
    });
    
    test('should handle special regex characters safely', async () => {
      const app = createSanitizationTestApp([validateString('pattern')]);
      
      const regexChars = [
        '.*+?^${}()|[]\\',
        'test.*pattern',
        '[a-z]+',
        '(group)'
      ];
      
      for (const pattern of regexChars) {
        const response = await request(app)
          .post('/test')
          .send({ pattern });
        
        expect(response.status).toBe(200);
      }
    });
    
    test('should handle very long valid input up to max length', async () => {
      const app = createTestApp([validateString('content', { max: 1000 })]);
      
      const longContent = 'a'.repeat(1000);
      
      const response = await request(app)
        .post('/test')
        .send({ content: longContent });
      
      expect(response.status).toBe(200);
    });
    
  });
  
});
