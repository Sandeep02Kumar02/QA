/**
 * Jest Configuration for ES Modules
 * 
 * Configures Jest to work with ES modules and the security test suite.
 */

export default {
  // Use Node.js environment for testing
  testEnvironment: 'node',
  
  // Handle ES modules
  transform: {},
  
  // Test file patterns
  testMatch: [
    '**/tests/**/*.test.js',
    '**/__tests__/**/*.js'
  ],
  
  // Module file extensions
  moduleFileExtensions: ['js', 'mjs', 'json'],
  
  // Verbose output
  verbose: true,
  
  // Test timeout (10 seconds)
  testTimeout: 10000,
  
  // Force exit after tests complete
  forceExit: true,
  
  // Detect open handles
  detectOpenHandles: true,
  
  // Coverage configuration (optional)
  collectCoverageFrom: [
    'src/**/*.js',
    '!src/index.js' // Exclude main entry to avoid server startup
  ],
  
  // Ignore patterns
  testPathIgnorePatterns: [
    '/node_modules/',
    '/dist/'
  ]
};
