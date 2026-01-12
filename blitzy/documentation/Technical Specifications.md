# Technical Specification

# 0. Agent Action Plan

## 0.1 Intent Clarification

### 0.1.1 Core Feature Objective

Based on the prompt, the Blitzy platform understands that the new feature requirement is to:

- **Add Express.js integration to an existing Node.js project**: The user requested adding ExpressJS to the project. Upon repository analysis, Express.js (`express@^4.21.0`, currently installed as `4.22.1`) is **already integrated** into this security-hardened Node.js API project.

- **Create greeting endpoints returning time-based messages**: The user explicitly requested endpoints that return:
  - "Good morning"
  - "Good afternoon"  
  - "Good evening"

**Implicit Requirements Detected:**

- The new greeting endpoints must follow the existing security middleware stack (rate limiting, CORS, helmet security headers)
- Endpoints should conform to the established routing patterns (mounted under `/api` prefix)
- New routes should maintain consistency with existing code conventions (ES Modules, JSDoc documentation)
- Test coverage should be provided for the new endpoints
- The greeting functionality should be implemented as a new dedicated routes module following the existing pattern (`health.routes.js` pattern)

**Feature Dependencies and Prerequisites:**

| Dependency | Status | Version |
|------------|--------|---------|
| Express.js | Already Installed | 4.22.1 |
| Node.js Runtime | Verified | >=20.0.0 |
| Security Middleware | Active | helmet, cors, express-rate-limit |

### 0.1.2 Special Instructions and Constraints

**User Directives:**
- Integrate with the existing Express.js application architecture
- Maintain the security-hardened configuration already in place
- Follow the established routing conventions

**Architectural Requirements:**
- Use the existing Router pattern from `express`
- Mount new routes through the main route aggregator (`src/routes/index.js`)
- Apply appropriate rate limiting middleware for public endpoints

**User Example (Preserved Exactly):**
> "this is a tutorial of node js server hosting one endpoint that returns the response "Hello world". Could you add expressjs into the project and add another endpoint that return the response of "Good evening"? please write the code for return response good morning, good afternoon and good evening"

### 0.1.3 Technical Interpretation

These feature requirements translate to the following technical implementation strategy:

- **To implement the greeting feature**, we will **create** a new route module `src/routes/greeting.routes.js` that defines three GET endpoints:
  - `GET /api/greeting/morning` → Returns `{ "message": "Good morning" }`
  - `GET /api/greeting/afternoon` → Returns `{ "message": "Good afternoon" }`
  - `GET /api/greeting/evening` → Returns `{ "message": "Good evening" }`

- **To integrate with existing application**, we will **modify** `src/routes/index.js` to:
  - Import the new greeting routes module
  - Mount greeting routes at the `/greeting` path

- **To ensure quality**, we will **create** test file `tests/greeting.test.js` to verify:
  - Endpoint response status codes
  - Response body content accuracy
  - Security headers presence

- **To maintain documentation**, we will **modify** `README.md` to:
  - Document the new greeting endpoints in the API Endpoints section
  - Add example curl commands for testing the new endpoints

## 0.2 Repository Scope Discovery

### 0.2.1 Comprehensive File Analysis

**Repository Structure Overview:**

The repository is a production-ready, security-hardened Node.js Express.js API implemented as an ES Module package with strong emphasis on HTTPS/TLS, CORS allowlisting, rate limiting, security headers, and request validation.

**Existing Files to Modify:**

| File Path | Purpose | Modification Required |
|-----------|---------|----------------------|
| `src/routes/index.js` | Main route aggregator | Add import and mount for greeting routes |
| `README.md` | Project documentation | Document new greeting endpoints |

**Configuration Files (No Modification Needed):**

| File Path | Purpose | Status |
|-----------|---------|--------|
| `package.json` | NPM manifest | No changes - Express already present |
| `package-lock.json` | Dependency lock file | No changes |
| `.env.example` | Environment template | No changes |
| `jest.config.js` | Test configuration | No changes |
| `src/config/cors.config.js` | CORS configuration | No changes |
| `src/config/helmet.config.js` | Security headers | No changes |
| `src/config/rateLimit.config.js` | Rate limiting presets | No changes |
| `src/config/ssl.config.js` | TLS configuration | No changes |

**Middleware Files (No Modification Needed):**

| File Path | Purpose | Reuse Pattern |
|-----------|---------|---------------|
| `src/middleware/rateLimiter.js` | Rate limiting middleware | Import `publicLimiter` |
| `src/middleware/errorHandler.js` | Error handling | Inherits from parent |
| `src/middleware/validator.js` | Input validation | Available if needed |

**Test Files (Pattern Reference):**

| File Path | Purpose |
|-----------|---------|
| `tests/security/cors.test.js` | CORS policy tests - pattern reference |
| `tests/security/headers.test.js` | Security headers tests - pattern reference |
| `tests/security/rateLimit.test.js` | Rate limiting tests - pattern reference |
| `tests/security/validation.test.js` | Validation tests - pattern reference |

### 0.2.2 Integration Point Discovery

**API Endpoint Integration:**
- Main router mounted at `/api` in `src/index.js`
- Health routes mounted at `/api/health` via `src/routes/index.js`
- New greeting routes will mount at `/api/greeting`

**Middleware Chain (Automatically Applied):**
```
Request → generalLimiter → cors → helmet → express.json → Routes → errorHandler
```

**Service Integration:**
- Routes export from `src/routes/index.js` connects to `src/index.js`
- Rate limiter imports available from `src/middleware/rateLimiter.js`

### 0.2.3 New File Requirements

**New Source Files to Create:**

| File Path | Purpose | Description |
|-----------|---------|-------------|
| `src/routes/greeting.routes.js` | Greeting endpoints | Define GET routes for morning, afternoon, evening greetings |

**New Test Files to Create:**

| File Path | Purpose | Description |
|-----------|---------|-------------|
| `tests/greeting.test.js` | Greeting tests | Test endpoint responses and security headers |

### 0.2.4 Web Search Research Conducted

No external web search was required for this feature implementation. The existing codebase provides complete patterns for:
- Express.js route module creation (`health.routes.js` pattern)
- Rate limiter application
- Jest/Supertest testing approach
- JSDoc documentation conventions

## 0.3 Dependency Inventory

### 0.3.1 Private and Public Packages

**Existing Runtime Dependencies (No Changes Required):**

| Registry | Package Name | Version | Purpose |
|----------|--------------|---------|---------|
| npm public | express | ^4.21.0 (installed: 4.22.1) | Web framework for Node.js - **Already Installed** |
| npm public | helmet | ^8.1.0 | HTTP security headers middleware |
| npm public | cors | ^2.8.5 | Cross-Origin Resource Sharing middleware |
| npm public | express-rate-limit | ^8.2.1 | Rate limiting middleware |
| npm public | express-validator | ^7.3.1 | Input validation middleware |

**Existing Development Dependencies (No Changes Required):**

| Registry | Package Name | Version | Purpose |
|----------|--------------|---------|---------|
| npm public | jest | ^29.7.0 | Testing framework |
| npm public | supertest | ^7.0.0 (installed: 7.1.4) | HTTP assertions for testing |
| npm public | nodemon | ^3.1.0 (installed: 3.1.11) | Development auto-reload |

**Node.js Runtime Requirement:**

| Requirement | Specification | Verification |
|-------------|---------------|--------------|
| Node.js | >=20.0.0 | Verified: v20.19.6 installed |
| npm | >=10.x | Verified: v11.1.0 installed |

### 0.3.2 Dependency Updates

**No New Dependencies Required**

The greeting feature can be implemented using only the existing packages. Express.js, which was specifically mentioned by the user, is already fully integrated into the project.

**Import Updates Required:**

Files requiring import additions:

| File | Import Addition | Purpose |
|------|-----------------|---------|
| `src/routes/index.js` | `import greetingRoutes from './greeting.routes.js';` | Import new greeting routes module |

**New File Imports (greeting.routes.js):**

```javascript
import { Router } from 'express';
import { publicLimiter } from '../middleware/rateLimiter.js';
```

### 0.3.3 External Reference Updates

**No Configuration Changes Required:**

- `package.json` - No new dependencies needed
- `.env.example` - No new environment variables needed
- `.github/workflows/*` - No CI/CD changes needed (if applicable)

**Documentation Updates:**

| File | Section to Update | Change Description |
|------|-------------------|-------------------|
| `README.md` | API Endpoints | Add greeting endpoints documentation |

## 0.4 Integration Analysis

### 0.4.1 Existing Code Touchpoints

**Direct Modifications Required:**

| File | Location | Change Description |
|------|----------|-------------------|
| `src/routes/index.js` | Line ~28-30 (imports section) | Add import statement for greeting routes |
| `src/routes/index.js` | Line ~90-92 (after health routes mount) | Mount greeting routes at `/greeting` path |
| `src/routes/index.js` | Line ~62-75 (endpoint discovery) | Update endpoints object to include greeting routes |

**Route Registration Pattern (from existing codebase):**

The existing pattern at `src/routes/index.js` line 91:
```javascript
router.use('/health', healthRoutes);
```

New greeting routes will follow the same pattern:
```javascript
router.use('/greeting', greetingRoutes);
```

### 0.4.2 Middleware Integration

**Automatic Middleware Application:**

The greeting endpoints will automatically inherit the security middleware stack defined in `src/index.js`:

| Order | Middleware | Source | Applied Automatically |
|-------|------------|--------|----------------------|
| 1 | Rate Limiting | `generalLimiter` | ✓ Yes |
| 2 | CORS | `cors(corsOptions)` | ✓ Yes |
| 3 | Security Headers | `helmet(helmetConfig)` | ✓ Yes |
| 4 | JSON Parsing | `express.json()` | ✓ Yes |
| 5 | URL Encoding | `express.urlencoded()` | ✓ Yes |
| 6 | Error Handling | `errorHandler` | ✓ Yes |

**Route-Level Rate Limiting:**

Following the pattern from `health.routes.js`, the greeting routes will apply `publicLimiter` for monitoring-friendly rate limits (more permissive than general API limiting).

### 0.4.3 API Response Format Consistency

**Existing Response Patterns:**

From `src/routes/health.routes.js`:
```javascript
res.status(200).json({
  status: 'healthy',
  timestamp: new Date().toISOString()
});
```

**Greeting Response Design:**

To maintain consistency:
```javascript
res.status(200).json({
  message: 'Good morning',
  timestamp: new Date().toISOString()
});
```

### 0.4.4 Error Handling Integration

The greeting routes will automatically use the centralized error handler from `src/middleware/errorHandler.js` through the middleware chain. No additional error handling configuration is required.

**Error Response Format (inherited):**
```javascript
{
  "success": false,
  "message": "Error description",
  "timestamp": "ISO timestamp"
}
```

### 0.4.5 Database/Schema Updates

**No database changes required** - The greeting feature is stateless and returns static responses.

### 0.4.6 Endpoint Discovery Update

The root API endpoint (`GET /api`) returns an `endpoints` object for API discovery. This should be updated:

**Current endpoints object in `src/routes/index.js`:**
```javascript
endpoints: {
  health: '/api/health',
  healthReady: '/api/health/ready',
  healthLive: '/api/health/live',
  healthInfo: '/api/health/info'
}
```

**Updated endpoints object:**
```javascript
endpoints: {
  health: '/api/health',
  healthReady: '/api/health/ready',
  healthLive: '/api/health/live',
  healthInfo: '/api/health/info',
  greetingMorning: '/api/greeting/morning',
  greetingAfternoon: '/api/greeting/afternoon',
  greetingEvening: '/api/greeting/evening'
}
```

## 0.5 Technical Implementation

### 0.5.1 File-by-File Execution Plan

**CRITICAL: Every file listed here MUST be created or modified**

**Group 1 - Core Feature Files:**

| Action | File Path | Implementation Details |
|--------|-----------|----------------------|
| CREATE | `src/routes/greeting.routes.js` | Define Express Router with three GET endpoints returning greeting messages |

**Group 2 - Integration Files:**

| Action | File Path | Implementation Details |
|--------|-----------|----------------------|
| MODIFY | `src/routes/index.js` | Import greeting routes module and mount at `/greeting` path |

**Group 3 - Tests and Documentation:**

| Action | File Path | Implementation Details |
|--------|-----------|----------------------|
| CREATE | `tests/greeting.test.js` | Jest/Supertest tests for greeting endpoints |
| MODIFY | `README.md` | Add greeting endpoints to API documentation |

### 0.5.2 Implementation Approach per File

**File 1: CREATE `src/routes/greeting.routes.js`**

Purpose: Define the greeting endpoint routes following the established health.routes.js pattern.

Structure:
- Import `Router` from `express`
- Import `publicLimiter` from middleware for rate limiting
- Create Router instance
- Apply `publicLimiter` middleware
- Define three GET endpoints:
  - `GET /morning` - Returns "Good morning"
  - `GET /afternoon` - Returns "Good afternoon"
  - `GET /evening` - Returns "Good evening"
- Export default router

Implementation snippet:
```javascript
router.get('/morning', (req, res) => {
  res.status(200).json({ message: 'Good morning', timestamp: new Date().toISOString() });
});
```

**File 2: MODIFY `src/routes/index.js`**

Changes required:
- Add import statement for greeting routes module
- Mount greeting routes using `router.use('/greeting', greetingRoutes)`
- Update the endpoints discovery object in the root GET handler

**File 3: CREATE `tests/greeting.test.js`**

Purpose: Verify greeting endpoints function correctly with proper security.

Test scenarios:
- `GET /api/greeting/morning` returns 200 with "Good morning" message
- `GET /api/greeting/afternoon` returns 200 with "Good afternoon" message
- `GET /api/greeting/evening` returns 200 with "Good evening" message
- Response includes timestamp field
- Security headers are present on responses
- Content-Type is application/json

**File 4: MODIFY `README.md`**

Changes required:
- Add greeting endpoints to the API Endpoints table
- Include example curl commands for the new endpoints

### 0.5.3 Endpoint Specifications

**GET /api/greeting/morning**

| Attribute | Value |
|-----------|-------|
| Method | GET |
| Path | /api/greeting/morning |
| Rate Limit | Public (30 requests/minute) |
| Authentication | None required |
| Response Code | 200 OK |

Response body:
```json
{
  "message": "Good morning",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

**GET /api/greeting/afternoon**

| Attribute | Value |
|-----------|-------|
| Method | GET |
| Path | /api/greeting/afternoon |
| Rate Limit | Public (30 requests/minute) |
| Authentication | None required |
| Response Code | 200 OK |

Response body:
```json
{
  "message": "Good afternoon",
  "timestamp": "2024-01-15T14:30:00.000Z"
}
```

**GET /api/greeting/evening**

| Attribute | Value |
|-----------|-------|
| Method | GET |
| Path | /api/greeting/evening |
| Rate Limit | Public (30 requests/minute) |
| Authentication | None required |
| Response Code | 200 OK |

Response body:
```json
{
  "message": "Good evening",
  "timestamp": "2024-01-15T19:30:00.000Z"
}
```

### 0.5.4 User Interface Design

**Not Applicable** - This feature implements server-side API endpoints only. No UI components, Figma screens, or frontend elements are specified or required.

## 0.6 Scope Boundaries

### 0.6.1 Exhaustively In Scope

**Core Feature Files:**

| Scope | Files/Patterns |
|-------|----------------|
| New greeting routes | `src/routes/greeting.routes.js` |
| Route integration | `src/routes/index.js` |

**Test Files:**

| Scope | Files/Patterns |
|-------|----------------|
| Greeting endpoint tests | `tests/greeting.test.js` |

**Documentation:**

| Scope | Files/Patterns |
|-------|----------------|
| API documentation | `README.md` (API Endpoints section) |

**Integration Points:**

| Component | Specific Integration |
|-----------|---------------------|
| `src/routes/index.js` | Lines ~28-30 (imports), ~90-92 (route mounting), ~68-74 (endpoints object) |
| Rate limiting | Import and apply `publicLimiter` from existing middleware |
| Error handling | Inherited automatically from middleware chain |

**Response Format:**

| Field | Type | Description |
|-------|------|-------------|
| message | string | The greeting message (e.g., "Good morning") |
| timestamp | string | ISO 8601 formatted timestamp |

### 0.6.2 Explicitly Out of Scope

**Unrelated Features or Modules:**

- Health check routes (`src/routes/health.routes.js`) - No modification needed
- Security configuration files (`src/config/*`) - No changes required
- Middleware implementations (`src/middleware/*`) - Reuse only, no modification
- Main application entry (`src/index.js`) - No direct modification
- Existing security tests (`tests/security/*`) - Not modified

**Performance Optimizations:**

- Response caching
- Load balancing configurations
- Database query optimization (no database involved)

**Refactoring:**

- Existing route structure changes
- Middleware chain modifications
- Configuration file consolidation

**Additional Features Not Specified:**

- Dynamic greeting based on actual time of day (time-zone aware)
- Personalized greetings with user names
- Multi-language support (internationalization)
- Greeting message configuration via environment variables
- POST/PUT/DELETE endpoints for greetings
- Greeting message storage or persistence

**Security Enhancements:**

- Additional authentication for greeting endpoints
- Custom rate limiting configuration changes
- New CORS origin additions
- SSL/TLS certificate modifications

**Infrastructure:**

- Docker configuration changes
- CI/CD pipeline modifications
- Deployment scripts
- Monitoring/logging enhancements

### 0.6.3 Boundary Justification

The scope is intentionally limited to the user's explicit request: creating endpoints that return "Good morning", "Good afternoon", and "Good evening" messages. The implementation:

- Leverages **existing Express.js integration** (already installed)
- Follows **established patterns** from the health routes module
- Maintains **security posture** through inherited middleware
- Requires **minimal code changes** to achieve the desired functionality
- Provides **test coverage** for quality assurance

## 0.7 Rules for Feature Addition

### 0.7.1 Code Conventions to Follow

**ES Module Pattern:**

All new files must use ES Module syntax consistent with the existing codebase:
- Use `import`/`export` statements (not `require`/`module.exports`)
- Package.json specifies `"type": "module"`

**JSDoc Documentation:**

Every exported function and route handler must include JSDoc comments following the established pattern:
```javascript
/**
 * GET /morning - Good Morning Greeting
 * 
 * @route GET /greeting/morning
 * @returns {object} Greeting response
 */
```

**Router Creation Pattern:**

Follow the established Express Router pattern from `health.routes.js`:
```javascript
const router = Router();
router.use(publicLimiter);
// Define routes
export default router;
```

### 0.7.2 Integration Requirements

**Route Mounting Convention:**

New route modules must be:
- Imported in `src/routes/index.js`
- Mounted using `router.use('/path', routeModule)`
- Added to the endpoints discovery object

**Middleware Application:**

- Apply `publicLimiter` for public-facing endpoints
- Use `generalLimiter` for standard API rate limiting
- Use `authLimiter` for authentication endpoints (not applicable here)

### 0.7.3 Testing Requirements

**Test File Naming:**

Tests must follow the pattern: `tests/<feature>.test.js`

**Test Structure:**

Use Jest with Supertest following the existing test patterns:
```javascript
import { app } from '../src/index.js';
import request from 'supertest';

describe('Feature Tests', () => {
  it('should return expected response', async () => {
    const response = await request(app).get('/api/endpoint');
    expect(response.status).toBe(200);
  });
});
```

**Required Test Coverage:**

- HTTP status code verification
- Response body structure validation
- Content-Type header verification
- Security headers presence (inherited from Helmet)

### 0.7.4 Response Format Standards

**Standard Success Response:**

```javascript
{
  "message": "Response message",
  "timestamp": "ISO 8601 timestamp"
}
```

**HTTP Status Codes:**

| Code | Usage |
|------|-------|
| 200 | Successful GET request |
| 404 | Route not found (handled by notFoundHandler) |
| 429 | Rate limit exceeded |
| 500 | Server error |

### 0.7.5 Security Requirements Specific to Feature

**Inherited Security Controls:**

| Control | Enforcement |
|---------|-------------|
| Rate Limiting | Automatic via `publicLimiter` (30 req/min) |
| CORS | Automatic via global `cors` middleware |
| Security Headers | Automatic via global `helmet` middleware |
| Input Sanitization | Not required (no user input) |
| Authentication | Not required (public endpoints) |

**Information Exposure:**

- Do not expose server internals in responses
- Responses contain only the greeting message and timestamp
- No stack traces or error details in production mode

### 0.7.6 User-Specified Rules

No additional rules were explicitly specified by the user beyond the core requirement to return the greeting messages. The implementation follows all existing project conventions and security practices.

## 0.8 References

### 0.8.1 Repository Files and Folders Searched

**Root Level Files:**

| File Path | Purpose | Findings |
|-----------|---------|----------|
| `package.json` | NPM manifest | Express.js ^4.21.0 already installed, Node >=20.0.0 required |
| `package-lock.json` | Dependency lock | Express 4.22.1 resolved |
| `README.md` | Documentation | Contains API documentation patterns, security features |
| `.env.example` | Environment template | Environment variable contract defined |
| `jest.config.js` | Test configuration | ESM Jest setup for tests/**/*.test.js |

**Source Directory (`src/`):**

| File/Folder Path | Purpose | Findings |
|------------------|---------|----------|
| `src/index.js` | Application entry | Middleware stack order, route mounting at `/api` |
| `src/routes/index.js` | Main router | Route aggregation pattern, health routes mount |
| `src/routes/health.routes.js` | Health endpoints | Reference pattern for new routes |
| `src/config/cors.config.js` | CORS config | Origin validation logic |
| `src/config/helmet.config.js` | Security headers | CSP and header configuration |
| `src/config/rateLimit.config.js` | Rate limit presets | General, auth, and public limiter configs |
| `src/config/ssl.config.js` | TLS config | SSL/TLS settings |
| `src/middleware/rateLimiter.js` | Rate limiters | publicLimiter available for import |
| `src/middleware/errorHandler.js` | Error handling | Centralized error responses |
| `src/middleware/validator.js` | Input validation | Validation chains if needed |

**Test Directory (`tests/`):**

| File/Folder Path | Purpose | Findings |
|------------------|---------|----------|
| `tests/security/cors.test.js` | CORS tests | Jest/Supertest pattern reference |
| `tests/security/headers.test.js` | Headers tests | Security header verification pattern |
| `tests/security/rateLimit.test.js` | Rate limit tests | Rate limiter testing pattern |
| `tests/security/validation.test.js` | Validation tests | Input validation testing pattern |

**Documentation Directory (`blitzy/`):**

| File/Folder Path | Purpose | Findings |
|------------------|---------|----------|
| `blitzy/documentation/` | Project docs | Technical specifications and project guide |

### 0.8.2 Attachments Provided

**No attachments were provided by the user for this feature request.**

### 0.8.3 Figma Screens Provided

**No Figma screens or URLs were provided by the user for this feature request.**

This feature is purely a backend API implementation without any user interface components.

### 0.8.4 Environment Verification

| Requirement | Verified Status | Actual Value |
|-------------|-----------------|--------------|
| Node.js >=20.0.0 | ✓ Verified | v20.19.6 |
| npm >=10.x | ✓ Verified | v11.1.0 |
| Express.js ^4.21.0 | ✓ Installed | 4.22.1 |
| Dependencies | ✓ Installed | npm ci successful |

### 0.8.5 Key Implementation References

**Pattern Files for Implementation:**

| Reference File | Pattern Used |
|----------------|--------------|
| `src/routes/health.routes.js` | Route module structure, rate limiter application |
| `src/routes/index.js` | Route mounting and import patterns |
| `tests/security/headers.test.js` | Test file structure and assertions |

**External Documentation:**

| Resource | URL | Relevance |
|----------|-----|-----------|
| Express.js Router | https://expressjs.com/en/guide/routing.html | Router API reference |
| Jest Testing | https://jestjs.io/docs/getting-started | Test framework documentation |
| Supertest | https://github.com/visionmedia/supertest | HTTP testing library |

