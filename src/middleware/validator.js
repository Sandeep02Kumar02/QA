/**
 * Input Validation Middleware Module
 * 
 * Provides reusable validation chains and sanitizers for preventing injection attacks.
 * Uses express-validator for comprehensive input validation, sanitization, and XSS prevention.
 * 
 * @module middleware/validator
 * @see https://express-validator.github.io/docs/
 */

import { body, param, query, validationResult, matchedData } from 'express-validator';

/**
 * Middleware that validates request data and handles validation errors.
 * Checks validation results and returns 400 errors for invalid input.
 * Attaches sanitized/validated data to req.validatedData for route handlers.
 * 
 * @example
 * // Usage in route definition
 * router.post('/user',
 *   validateString('name', { min: 1, max: 100 }),
 *   validateEmail('email'),
 *   validateRequest,
 *   userController.createUser
 * );
 * 
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 * @returns {void|Object} Returns 400 response if validation fails, calls next() otherwise
 */
const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(error => ({
        field: error.path || error.param,
        message: error.msg,
        value: error.value,
        location: error.location
      }))
    });
  }
  
  // Attach only validated and sanitized data to the request
  req.validatedData = matchedData(req, { includeOptionals: false });
  
  next();
};

/**
 * Creates a validation chain for string fields with optional length constraints and XSS sanitization.
 * 
 * @example
 * // Basic string validation
 * validateString('username')
 * 
 * // With length constraints
 * validateString('name', { min: 1, max: 100 })
 * 
 * // Optional field
 * validateString('nickname', { optional: true, max: 50 })
 * 
 * @param {string} field - The field name to validate
 * @param {Object} [options={}] - Validation options
 * @param {number} [options.min] - Minimum string length
 * @param {number} [options.max] - Maximum string length
 * @param {boolean} [options.optional=false] - Whether the field is optional
 * @param {string} [options.message] - Custom error message
 * @returns {ValidationChain} Express-validator validation chain
 */
const validateString = (field, options = {}) => {
  const { min, max, optional = false, message } = options;
  
  let chain = body(field);
  
  if (optional) {
    chain = chain.optional({ values: 'falsy' });
  }
  
  // First check it's a string, then trim (sanitize whitespace)
  chain = chain
    .isString()
    .withMessage(message || `${field} must be a string`)
    .trim();
  
  // Check notEmpty AFTER trim so whitespace-only strings are rejected
  if (!optional) {
    chain = chain.notEmpty().withMessage(message || `${field} is required`);
  }
  
  // Escape HTML entities for XSS protection
  chain = chain.escape();
  
  if (min !== undefined || max !== undefined) {
    const lengthOptions = {};
    if (min !== undefined) lengthOptions.min = min;
    if (max !== undefined) lengthOptions.max = max;
    
    chain = chain.isLength(lengthOptions).withMessage(
      message || `${field} must be between ${min || 0} and ${max || 'unlimited'} characters`
    );
  }
  
  return chain;
};

/**
 * Creates a validation chain for email fields with normalization.
 * 
 * @example
 * // Basic email validation
 * validateEmail('email')
 * 
 * // Optional email field
 * validateEmail('secondaryEmail', { optional: true })
 * 
 * @param {string} field - The field name to validate
 * @param {Object} [options={}] - Validation options
 * @param {boolean} [options.optional=false] - Whether the field is optional
 * @param {string} [options.message] - Custom error message
 * @returns {ValidationChain} Express-validator validation chain
 */
const validateEmail = (field, options = {}) => {
  const { optional = false, message } = options;
  
  let chain = body(field);
  
  if (optional) {
    chain = chain.optional({ values: 'falsy' });
  } else {
    chain = chain.notEmpty().withMessage(`${field} is required`);
  }
  
  return chain
    .isEmail()
    .withMessage(message || 'Invalid email format')
    .normalizeEmail({
      gmail_remove_dots: false,
      gmail_remove_subaddress: false,
      outlookdotcom_remove_subaddress: false,
      yahoo_remove_subaddress: false,
      icloud_remove_subaddress: false
    });
};

/**
 * Creates a validation chain for integer fields with optional range constraints.
 * 
 * @example
 * // Basic integer validation
 * validateInteger('age')
 * 
 * // With range constraints
 * validateInteger('quantity', { min: 1, max: 1000 })
 * 
 * // Optional with constraints
 * validateInteger('page', { optional: true, min: 1 })
 * 
 * @param {string} field - The field name to validate
 * @param {Object} [options={}] - Validation options
 * @param {number} [options.min] - Minimum value
 * @param {number} [options.max] - Maximum value
 * @param {boolean} [options.optional=false] - Whether the field is optional
 * @param {string} [options.message] - Custom error message
 * @returns {ValidationChain} Express-validator validation chain
 */
const validateInteger = (field, options = {}) => {
  const { min, max, optional = false, message } = options;
  
  let chain = body(field);
  
  if (optional) {
    chain = chain.optional({ values: 'falsy' });
  }
  
  const intOptions = {};
  if (min !== undefined) intOptions.min = min;
  if (max !== undefined) intOptions.max = max;
  
  chain = chain
    .isInt(intOptions)
    .withMessage(message || `${field} must be an integer${min !== undefined ? ` (min: ${min})` : ''}${max !== undefined ? ` (max: ${max})` : ''}`)
    .toInt();
  
  return chain;
};

/**
 * Creates a validation chain for boolean fields.
 * 
 * @example
 * // Basic boolean validation
 * validateBoolean('isActive')
 * 
 * // Optional boolean
 * validateBoolean('subscribe', { optional: true })
 * 
 * @param {string} field - The field name to validate
 * @param {Object} [options={}] - Validation options
 * @param {boolean} [options.optional=false] - Whether the field is optional
 * @param {string} [options.message] - Custom error message
 * @returns {ValidationChain} Express-validator validation chain
 */
const validateBoolean = (field, options = {}) => {
  const { optional = false, message } = options;
  
  let chain = body(field);
  
  if (optional) {
    chain = chain.optional({ values: 'falsy' });
  }
  
  return chain
    .isBoolean({ strict: false })
    .withMessage(message || `${field} must be a boolean`)
    .toBoolean();
};

/**
 * Creates a validation chain for ID parameters (supports UUID, MongoDB ObjectId, and integer IDs).
 * 
 * @example
 * // Default 'id' parameter
 * validateId()
 * 
 * // Custom parameter name with specific format
 * validateId('userId', { format: 'uuid' })
 * 
 * // MongoDB ObjectId
 * validateId('documentId', { format: 'mongodb' })
 * 
 * // Integer ID
 * validateId('recordId', { format: 'int' })
 * 
 * @param {string} [paramName='id'] - The parameter name to validate
 * @param {Object} [options={}] - Validation options
 * @param {string} [options.format='uuid'] - ID format: 'uuid', 'mongodb', 'int', or 'any'
 * @param {string} [options.message] - Custom error message
 * @returns {ValidationChain} Express-validator validation chain
 */
const validateId = (paramName = 'id', options = {}) => {
  const { format = 'uuid', message } = options;
  
  let chain = param(paramName)
    .escape()
    .trim();
  
  switch (format) {
    case 'uuid':
      chain = chain
        .isUUID()
        .withMessage(message || `${paramName} must be a valid UUID`);
      break;
    case 'mongodb':
      chain = chain
        .isMongoId()
        .withMessage(message || `${paramName} must be a valid MongoDB ObjectId`);
      break;
    case 'int':
      chain = chain
        .isInt({ min: 1 })
        .withMessage(message || `${paramName} must be a positive integer`)
        .toInt();
      break;
    case 'any':
      // For flexible ID formats, just ensure it's a non-empty string
      chain = chain
        .notEmpty()
        .withMessage(message || `${paramName} is required`)
        .isLength({ min: 1, max: 128 })
        .withMessage(`${paramName} must be between 1 and 128 characters`);
      break;
    default:
      chain = chain
        .isUUID()
        .withMessage(message || `${paramName} must be a valid UUID`);
  }
  
  return chain;
};

/**
 * Sanitization helper for string fields - trims whitespace and escapes HTML entities.
 * 
 * @example
 * // Apply to a specific field
 * sanitizeString('userInput')
 * 
 * @param {string} field - The field name to sanitize
 * @returns {ValidationChain} Express-validator validation chain with sanitization
 */
const sanitizeString = (field) => {
  return body(field)
    .optional()
    .trim()
    .escape();
};

/**
 * Sanitization helper that strips dangerous HTML tags while preserving safe content.
 * Removes script tags, event handlers, and other potentially harmful HTML.
 * 
 * @example
 * // Sanitize HTML content
 * sanitizeHtml('content')
 * 
 * @param {string} field - The field name to sanitize
 * @returns {ValidationChain} Express-validator validation chain with HTML sanitization
 */
const sanitizeHtml = (field) => {
  return body(field)
    .optional()
    .trim()
    .customSanitizer((value) => {
      if (typeof value !== 'string') return value;
      
      // Remove script tags and their content
      let sanitized = value.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
      
      // Remove event handlers (onclick, onerror, onload, etc.)
      sanitized = sanitized.replace(/\s*on\w+\s*=\s*["'][^"']*["']/gi, '');
      sanitized = sanitized.replace(/\s*on\w+\s*=\s*[^\s>]*/gi, '');
      
      // Remove javascript: protocol URLs
      sanitized = sanitized.replace(/javascript\s*:/gi, '');
      
      // Remove data: protocol URLs (can be used for XSS)
      sanitized = sanitized.replace(/data\s*:/gi, '');
      
      // Remove vbscript: protocol
      sanitized = sanitized.replace(/vbscript\s*:/gi, '');
      
      // Remove potentially dangerous tags
      const dangerousTags = ['iframe', 'object', 'embed', 'form', 'input', 'button', 'textarea', 'select', 'link', 'meta', 'style', 'base'];
      dangerousTags.forEach(tag => {
        const tagRegex = new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)<\\/${tag}>|<${tag}\\b[^>]*\\/?>`, 'gi');
        sanitized = sanitized.replace(tagRegex, '');
      });
      
      return sanitized;
    });
};

/**
 * Sanitization helper for array fields - validates each item in the array.
 * 
 * @example
 * // Validate array of strings
 * sanitizeArray('tags', { type: 'string', maxItems: 10 })
 * 
 * // Validate array of integers
 * sanitizeArray('ids', { type: 'int', minItems: 1 })
 * 
 * @param {string} field - The field name to validate
 * @param {Object} [options={}] - Validation options
 * @param {string} [options.type='string'] - Type of array items: 'string', 'int', 'email'
 * @param {number} [options.minItems] - Minimum number of items
 * @param {number} [options.maxItems] - Maximum number of items
 * @param {boolean} [options.optional=false] - Whether the field is optional
 * @returns {ValidationChain[]} Array of express-validator validation chains
 */
const sanitizeArray = (field, options = {}) => {
  const { type = 'string', minItems, maxItems, optional = false } = options;
  
  const chains = [];
  
  // Main array validation
  let arrayChain = body(field);
  
  if (optional) {
    arrayChain = arrayChain.optional({ values: 'falsy' });
  }
  
  arrayChain = arrayChain
    .isArray()
    .withMessage(`${field} must be an array`);
  
  if (minItems !== undefined) {
    arrayChain = arrayChain.isArray({ min: minItems }).withMessage(`${field} must have at least ${minItems} item(s)`);
  }
  
  if (maxItems !== undefined) {
    arrayChain = arrayChain.isArray({ max: maxItems }).withMessage(`${field} must have at most ${maxItems} item(s)`);
  }
  
  chains.push(arrayChain);
  
  // Item validation based on type
  let itemChain = body(`${field}.*`);
  
  switch (type) {
    case 'string':
      itemChain = itemChain
        .isString()
        .withMessage(`Each item in ${field} must be a string`)
        .trim()
        .escape();
      break;
    case 'int':
      itemChain = itemChain
        .isInt()
        .withMessage(`Each item in ${field} must be an integer`)
        .toInt();
      break;
    case 'email':
      itemChain = itemChain
        .isEmail()
        .withMessage(`Each item in ${field} must be a valid email`)
        .normalizeEmail();
      break;
    default:
      itemChain = itemChain
        .isString()
        .withMessage(`Each item in ${field} must be a string`)
        .trim()
        .escape();
  }
  
  chains.push(itemChain);
  
  return chains;
};

/**
 * Creates a validation chain for a required string field with length constraints.
 * 
 * @example
 * // Required username between 3 and 50 characters
 * createRequiredStringValidator('username', 3, 50)
 * 
 * @param {string} field - The field name to validate
 * @param {number} [minLength=1] - Minimum string length
 * @param {number} [maxLength=255] - Maximum string length
 * @returns {ValidationChain} Express-validator validation chain
 */
const createRequiredStringValidator = (field, minLength = 1, maxLength = 255) => {
  return body(field)
    .notEmpty()
    .withMessage(`${field} is required`)
    .isString()
    .withMessage(`${field} must be a string`)
    .trim()
    .escape()
    .isLength({ min: minLength, max: maxLength })
    .withMessage(`${field} must be between ${minLength} and ${maxLength} characters`);
};

/**
 * Creates a validation chain for an optional string field with maximum length constraint.
 * 
 * @example
 * // Optional bio with max 500 characters
 * createOptionalStringValidator('bio', 500)
 * 
 * @param {string} field - The field name to validate
 * @param {number} [maxLength=255] - Maximum string length
 * @returns {ValidationChain} Express-validator validation chain
 */
const createOptionalStringValidator = (field, maxLength = 255) => {
  return body(field)
    .optional({ values: 'falsy' })
    .isString()
    .withMessage(`${field} must be a string`)
    .trim()
    .escape()
    .isLength({ max: maxLength })
    .withMessage(`${field} must be at most ${maxLength} characters`);
};

/**
 * Creates validation chains for pagination query parameters (page and limit).
 * 
 * @example
 * // Use in route definition
 * router.get('/items',
 *   ...createPaginationValidators(),
 *   validateRequest,
 *   itemController.getItems
 * );
 * 
 * // With custom limits
 * router.get('/items',
 *   ...createPaginationValidators({ defaultPage: 1, defaultLimit: 20, maxLimit: 100 }),
 *   validateRequest,
 *   itemController.getItems
 * );
 * 
 * @param {Object} [options={}] - Pagination options
 * @param {number} [options.defaultPage=1] - Default page number
 * @param {number} [options.defaultLimit=10] - Default items per page
 * @param {number} [options.maxLimit=100] - Maximum allowed items per page
 * @returns {ValidationChain[]} Array of express-validator validation chains
 */
const createPaginationValidators = (options = {}) => {
  const { defaultPage = 1, defaultLimit = 10, maxLimit = 100 } = options;
  
  return [
    query('page')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Page must be a positive integer')
      .toInt()
      .default(defaultPage),
    
    query('limit')
      .optional()
      .isInt({ min: 1, max: maxLimit })
      .withMessage(`Limit must be between 1 and ${maxLimit}`)
      .toInt()
      .default(defaultLimit)
  ];
};

// Export all validation functions and re-export express-validator utilities
export {
  // Main validation middleware
  validateRequest,
  
  // Common validation chains
  validateString,
  validateEmail,
  validateInteger,
  validateBoolean,
  validateId,
  
  // Sanitization helpers
  sanitizeString,
  sanitizeHtml,
  sanitizeArray,
  
  // Validation chain builders
  createRequiredStringValidator,
  createOptionalStringValidator,
  createPaginationValidators,
  
  // Re-exported express-validator utilities for direct use
  body,
  param,
  query,
  validationResult
};
