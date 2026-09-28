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

  // Omitted optional fields are left out, so handlers only see values that passed validation.
  req.validatedData = matchedData(req, { includeOptionals: false });

  next();
};

/**
 * Starts a request-body validator chain for a field.
 *
 * An optional field skips the rest of its chain when its value is falsy
 * (`undefined`, `null`, `''`, `0` or `false`).
 *
 * @param {string} field - The field name to validate
 * @param {boolean} optional - Whether the field is optional
 * @returns {ValidationChain} Express-validator validation chain
 */
const bodyField = (field, optional) => (optional ? body(field).optional({ values: 'falsy' }) : body(field));

/**
 * Builds the `isLength`/`isInt` options object from optional bounds.
 *
 * A bound that is `undefined` is left out of the object instead of being set
 * to `undefined`, so validator.js receives exactly the bounds the caller gave.
 *
 * @param {number} [min] - Lower bound
 * @param {number} [max] - Upper bound
 * @returns {Object} Options object holding only the defined `min`/`max` keys
 */
const definedBounds = (min, max) => {
  const bounds = {};
  if (min !== undefined) bounds.min = min;
  if (max !== undefined) bounds.max = max;
  return bounds;
};

/**
 * Formats a bound for a validator error message, such as ` (min: 1)`.
 *
 * @param {string} label - The bound name, `min` or `max`
 * @param {number} [value] - The bound value
 * @returns {string} The formatted hint, or an empty string when the bound is undefined
 */
const boundHint = (label, value) => (value === undefined ? '' : ` (${label}: ${value})`);

/**
 * Creates a validation chain for string fields with optional length constraints and XSS sanitization.
 *
 * The chain runs `isString` → `trim` → `notEmpty` (required fields only) → `escape` →
 * `isLength` (only when `min` or `max` is given), so length limits are measured
 * on the escaped value.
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
 * @param {string} [options.message] - Custom error message, used in place of every default message
 * @returns {ValidationChain} Express-validator validation chain
 */
const validateString = (field, options = {}) => {
  const { min, max, optional = false, message } = options;

  let chain = bodyField(field, optional)
    .isString()
    .withMessage(message || `${field} must be a string`)
    .trim();

  // notEmpty runs after trim, so whitespace-only strings are rejected.
  if (!optional) {
    chain = chain.notEmpty().withMessage(message || `${field} is required`);
  }

  chain = chain.escape();

  if (min !== undefined || max !== undefined) {
    chain = chain
      .isLength(definedBounds(min, max))
      .withMessage(message || `${field} must be between ${min || 0} and ${max || 'unlimited'} characters`);
  }

  return chain;
};

/**
 * Creates a validation chain for email fields with normalization.
 *
 * Normalization keeps dots and subaddresses (`+tag`) in the local part for
 * every provider; the other validator.js `normalizeEmail` defaults apply.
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
 * @param {string} [options.message] - Custom format error message; the required-field message stays `<field> is required`
 * @returns {ValidationChain} Express-validator validation chain
 */
const validateEmail = (field, options = {}) => {
  const { optional = false, message } = options;

  let chain = bodyField(field, optional);

  if (!optional) {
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
 * The default error message names each given bound, for example
 * `quantity must be an integer (min: 1) (max: 1000)`.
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

  return bodyField(field, optional)
    .isInt(definedBounds(min, max))
    .withMessage(message || `${field} must be an integer${boundHint('min', min)}${boundHint('max', max)}`)
    .toInt();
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

  return bodyField(field, optional)
    .isBoolean({ strict: false })
    .withMessage(message || `${field} must be a boolean`)
    .toBoolean();
};

/**
 * Creates a validation chain for ID parameters (supports UUID, MongoDB ObjectId, and integer IDs).
 *
 * The parameter is escaped and trimmed before its format is checked.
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
 * @param {string} [options.format='uuid'] - ID format: 'uuid', 'mongodb', 'int', or 'any'; any other value is validated as 'uuid'
 * @param {string} [options.message] - Custom error message; for 'any' it replaces only the required-value message
 * @returns {ValidationChain} Express-validator validation chain
 */
const validateId = (paramName = 'id', options = {}) => {
  const { format = 'uuid', message } = options;

  const chain = param(paramName)
    .escape()
    .trim();

  switch (format) {
    case 'mongodb':
      return chain
        .isMongoId()
        .withMessage(message || `${paramName} must be a valid MongoDB ObjectId`);
    case 'int':
      return chain
        .isInt({ min: 1 })
        .withMessage(message || `${paramName} must be a positive integer`)
        .toInt();
    case 'any':
      // Flexible format: any non-empty value of at most 128 characters.
      return chain
        .notEmpty()
        .withMessage(message || `${paramName} is required`)
        .isLength({ min: 1, max: 128 })
        .withMessage(`${paramName} must be between 1 and 128 characters`);
    case 'uuid':
    default:
      return chain
        .isUUID()
        .withMessage(message || `${paramName} must be a valid UUID`);
  }
};

/**
 * Sanitization helper for string fields - trims whitespace and escapes HTML entities.
 *
 * The field is optional: sanitization is skipped when it is absent.
 *
 * @example
 * // Apply to a specific field
 * sanitizeString('userInput')
 *
 * @param {string} field - The field name to sanitize
 * @returns {ValidationChain} Express-validator validation chain with sanitization
 */
const sanitizeString = (field) => body(field)
  .optional()
  .trim()
  .escape();

/**
 * Elements that {@link sanitizeHtml} removes, together with their content when
 * they have a closing tag.
 *
 * @type {string[]}
 */
const DANGEROUS_TAGS = ['iframe', 'object', 'embed', 'form', 'input', 'button', 'textarea', 'select', 'link', 'meta', 'style', 'base'];

/**
 * Patterns that {@link sanitizeHtml} strips, applied in array order.
 *
 * The order matters, because each pattern runs on the output of the previous one:
 * 1. `<script>` elements and their content
 * 2. Event-handler attributes (`onclick`, `onerror`, `onload`, ...), quoted values first, then unquoted values
 * 3. The `javascript:`, `data:` and `vbscript:` URL schemes
 * 4. Each of `DANGEROUS_TAGS`, as a paired element with its content or as a lone or self-closing tag
 *
 * The patterns are compiled once and shared; `String.prototype.replace` resets
 * the `lastIndex` of a global pattern, so reuse across values is safe.
 *
 * @type {RegExp[]}
 */
const DANGEROUS_HTML_PATTERNS = [
  /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
  /\s*on\w+\s*=\s*["'][^"']*["']/gi,
  /\s*on\w+\s*=\s*[^\s>]*/gi,
  /javascript\s*:/gi,
  /data\s*:/gi,
  /vbscript\s*:/gi,
  ...DANGEROUS_TAGS.map(
    (tag) => new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)<\\/${tag}>|<${tag}\\b[^>]*\\/?>`, 'gi')
  )
];

/**
 * Removes every match of `DANGEROUS_HTML_PATTERNS` from a string value.
 *
 * @param {*} value - The field value
 * @returns {*} The stripped string, or the value unchanged when it is not a string
 */
const stripDangerousHtml = (value) => {
  if (typeof value !== 'string') return value;

  return DANGEROUS_HTML_PATTERNS.reduce((sanitized, pattern) => sanitized.replace(pattern, ''), value);
};

/**
 * Sanitization helper that strips dangerous HTML tags while preserving safe content.
 * Removes script tags, event handlers, and other potentially harmful HTML.
 *
 * The field is optional: sanitization is skipped when it is absent. The value is
 * trimmed before the patterns in `DANGEROUS_HTML_PATTERNS` are stripped.
 *
 * @example
 * // Sanitize HTML content
 * sanitizeHtml('content')
 *
 * @param {string} field - The field name to sanitize
 * @returns {ValidationChain} Express-validator validation chain with HTML sanitization
 */
const sanitizeHtml = (field) => body(field)
  .optional()
  .trim()
  .customSanitizer(stripDangerousHtml);

/**
 * Builds the validator chain that {@link sanitizeArray} applies to each array item.
 *
 * @param {string} field - The array field name
 * @param {string} type - Item type: 'string', 'int', or 'email'; any other value is validated as 'string'
 * @returns {ValidationChain} Express-validator validation chain for `<field>.*`
 */
const arrayItemChain = (field, type) => {
  const items = body(`${field}.*`);

  switch (type) {
    case 'int':
      return items
        .isInt()
        .withMessage(`Each item in ${field} must be an integer`)
        .toInt();
    case 'email':
      return items
        .isEmail()
        .withMessage(`Each item in ${field} must be a valid email`)
        .normalizeEmail();
    case 'string':
    default:
      return items
        .isString()
        .withMessage(`Each item in ${field} must be a string`)
        .trim()
        .escape();
  }
};

/**
 * Sanitization helper for array fields - validates each item in the array.
 *
 * Returns two chains: one for the array itself (type and item-count checks) and
 * one for its items. `optional` applies to the array chain only.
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

  let arrayChain = bodyField(field, optional)
    .isArray()
    .withMessage(`${field} must be an array`);

  if (minItems !== undefined) {
    arrayChain = arrayChain.isArray({ min: minItems }).withMessage(`${field} must have at least ${minItems} item(s)`);
  }

  if (maxItems !== undefined) {
    arrayChain = arrayChain.isArray({ max: maxItems }).withMessage(`${field} must have at most ${maxItems} item(s)`);
  }

  return [arrayChain, arrayItemChain(field, type)];
};

/**
 * Creates a validation chain for a required string field with length constraints.
 *
 * The chain runs `notEmpty` → `isString` → `trim` → `escape` → `isLength`, so
 * length limits are measured on the trimmed, escaped value.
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
const createRequiredStringValidator = (field, minLength = 1, maxLength = 255) => body(field)
  .notEmpty()
  .withMessage(`${field} is required`)
  .isString()
  .withMessage(`${field} must be a string`)
  .trim()
  .escape()
  .isLength({ min: minLength, max: maxLength })
  .withMessage(`${field} must be between ${minLength} and ${maxLength} characters`);

/**
 * Creates a validation chain for an optional string field with maximum length constraint.
 *
 * Falsy values skip the chain; other values are trimmed and escaped before
 * their length is checked.
 *
 * @example
 * // Optional bio with max 500 characters
 * createOptionalStringValidator('bio', 500)
 *
 * @param {string} field - The field name to validate
 * @param {number} [maxLength=255] - Maximum string length
 * @returns {ValidationChain} Express-validator validation chain
 */
const createOptionalStringValidator = (field, maxLength = 255) => body(field)
  .optional({ values: 'falsy' })
  .isString()
  .withMessage(`${field} must be a string`)
  .trim()
  .escape()
  .isLength({ max: maxLength })
  .withMessage(`${field} must be at most ${maxLength} characters`);

/**
 * Creates validation chains for pagination query parameters (page and limit).
 *
 * Both parameters are optional. A present value must be an integer in range
 * and is converted to a number. An absent parameter skips its chain, including
 * `.default()`, so it stays absent from `req.query` and `req.validatedData`
 * instead of taking `defaultPage` or `defaultLimit`.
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
 * @param {number} [options.defaultPage=1] - Value passed to `.default()` on the page chain
 * @param {number} [options.defaultLimit=10] - Value passed to `.default()` on the limit chain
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
