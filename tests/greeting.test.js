/**
 * Greeting Endpoints Test Suite
 * 
 * Comprehensive test file for verifying that greeting endpoints correctly
 * return the expected greeting messages and include proper response format.
 * 
 * Test Coverage:
 * - GET /api/greeting/morning - Returns "Good morning" greeting
 * - GET /api/greeting/afternoon - Returns "Good afternoon" greeting
 * - GET /api/greeting/evening - Returns "Good evening" greeting
 * - Response format validation (message and timestamp)
 * - Security headers presence (inherited from Helmet)
 * - Content-Type verification
 * - HTTP status code verification
 * 
 * @module tests/greeting.test
 * @requires supertest
 * @requires jest
 */

import request from 'supertest';
import { app } from '../src/index.js';

/**
 * Greeting Endpoints Tests
 * 
 * Test suite for verifying greeting endpoints function correctly
 * with proper response format and security headers.
 */
describe('Greeting Endpoints Tests', () => {
  
  /**
   * Test: GET /api/greeting/morning - Success Response
   * 
   * Verifies that the morning endpoint returns a 200 status
   * with the "Good morning" message and timestamp.
   */
  describe('GET /api/greeting/morning', () => {
    test('should return 200 status with Good morning message', async () => {
      const response = await request(app)
        .get('/api/greeting/morning')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('message', 'Good morning');
      expect(response.body).toHaveProperty('timestamp');
      expect(new Date(response.body.timestamp).toISOString()).toBe(response.body.timestamp);
    });

    test('should include security headers', async () => {
      const response = await request(app)
        .get('/api/greeting/morning');

      // Verify security headers are present (inherited from Helmet)
      expect(response.headers['x-content-type-options']).toBe('nosniff');
      expect(response.headers['x-frame-options']).toBeDefined();
      expect(response.headers['content-security-policy']).toBeDefined();
    });
  });

  /**
   * Test: GET /api/greeting/afternoon - Success Response
   * 
   * Verifies that the afternoon endpoint returns a 200 status
   * with the "Good afternoon" message and timestamp.
   */
  describe('GET /api/greeting/afternoon', () => {
    test('should return 200 status with Good afternoon message', async () => {
      const response = await request(app)
        .get('/api/greeting/afternoon')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('message', 'Good afternoon');
      expect(response.body).toHaveProperty('timestamp');
      expect(new Date(response.body.timestamp).toISOString()).toBe(response.body.timestamp);
    });

    test('should include security headers', async () => {
      const response = await request(app)
        .get('/api/greeting/afternoon');

      // Verify security headers are present (inherited from Helmet)
      expect(response.headers['x-content-type-options']).toBe('nosniff');
      expect(response.headers['x-frame-options']).toBeDefined();
      expect(response.headers['content-security-policy']).toBeDefined();
    });
  });

  /**
   * Test: GET /api/greeting/evening - Success Response
   * 
   * Verifies that the evening endpoint returns a 200 status
   * with the "Good evening" message and timestamp.
   */
  describe('GET /api/greeting/evening', () => {
    test('should return 200 status with Good evening message', async () => {
      const response = await request(app)
        .get('/api/greeting/evening')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('message', 'Good evening');
      expect(response.body).toHaveProperty('timestamp');
      expect(new Date(response.body.timestamp).toISOString()).toBe(response.body.timestamp);
    });

    test('should include security headers', async () => {
      const response = await request(app)
        .get('/api/greeting/evening');

      // Verify security headers are present (inherited from Helmet)
      expect(response.headers['x-content-type-options']).toBe('nosniff');
      expect(response.headers['x-frame-options']).toBeDefined();
      expect(response.headers['content-security-policy']).toBeDefined();
    });
  });

  /**
   * Test: Response Format Consistency
   * 
   * Verifies that all greeting endpoints have consistent response format.
   */
  describe('Response Format Consistency', () => {
    test('all greeting endpoints should have same response structure', async () => {
      const endpoints = ['/api/greeting/morning', '/api/greeting/afternoon', '/api/greeting/evening'];
      
      for (const endpoint of endpoints) {
        const response = await request(app).get(endpoint);
        
        expect(response.status).toBe(200);
        expect(response.body).toHaveProperty('message');
        expect(response.body).toHaveProperty('timestamp');
        expect(typeof response.body.message).toBe('string');
        expect(typeof response.body.timestamp).toBe('string');
      }
    });
  });

  /**
   * Test: API Discovery Endpoint
   * 
   * Verifies that the root API endpoint includes greeting endpoints
   * in the endpoint discovery response.
   */
  describe('API Discovery', () => {
    test('should include greeting endpoints in API discovery', async () => {
      const response = await request(app)
        .get('/api')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.endpoints).toHaveProperty('greetingMorning', '/api/greeting/morning');
      expect(response.body.endpoints).toHaveProperty('greetingAfternoon', '/api/greeting/afternoon');
      expect(response.body.endpoints).toHaveProperty('greetingEvening', '/api/greeting/evening');
    });
  });
});
