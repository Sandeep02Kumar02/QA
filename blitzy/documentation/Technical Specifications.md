# Technical Specification

# 1. Introduction

This Technical Specification documents **secure-express-api**, a production-ready, security-hardened Node.js/Express.js API that implements comprehensive security middleware following OWASP guidelines. While created as a test project for Backprop integration—a tool for code analysis and AI-assisted development—the implementation demonstrates enterprise-grade security practices suitable for production deployment scenarios.

## 1.1 Executive Summary

### 1.1.1 Project Overview

The secure-express-api project (v1.0.0) is a reference implementation showcasing how to properly secure a Node.js REST API through defense-in-depth middleware architecture. The system addresses a critical gap in many API implementations: the absence of comprehensive security controls at the HTTP layer.

| Attribute | Value |
|-----------|-------|
| **Project Name** | secure-express-api |
| **Version** | 1.0.0 |
| **License** | MIT |
| **Created By** | Blitzy |
| **Primary Purpose** | Backprop integration testing |

### 1.1.2 Core Business Problem

Modern web APIs face persistent security threats including cross-site scripting (XSS), clickjacking, denial-of-service attacks, and injection vulnerabilities. This project addresses **CWE-693 (Protection Mechanism Failure)** by implementing a comprehensive security middleware stack that:

- Enforces HTTP security headers to prevent common web vulnerabilities
- Controls cross-origin resource sharing to limit unauthorized access
- Throttles request rates to mitigate abuse and denial-of-service attacks
- Validates and sanitizes all input to prevent injection attacks
- Supports modern TLS configurations for secure transport

### 1.1.3 Key Stakeholders and Users

| Stakeholder | Role | Primary Interest |
|-------------|------|------------------|
| API Consumers | Frontend applications, third-party integrations | Secure, reliable API access |
| Developers | Implementation and maintenance | Clean architecture, testable code |
| DevOps/Operations | Deployment and monitoring | Health endpoints, graceful shutdown |
| Security Teams | Compliance and audit | OWASP adherence, vulnerability-free dependencies |
| Backprop Integration | Code analysis and AI-assisted development | Test project validation |

### 1.1.4 Business Impact and Value Proposition

The secure-express-api delivers value through:

1. **Security Reference Architecture**: Demonstrates proper middleware ordering and configuration for Express.js applications
2. **OWASP Compliance**: Implements security controls aligned with OWASP API Security Top 10 recommendations
3. **Production Readiness**: Despite being a test project, all security controls are configured for production deployment
4. **Educational Value**: Serves as a learning resource for implementing security best practices in Node.js APIs

| Metric | Current Status |
|--------|----------------|
| Project Completion | 82% (75/91 hours) |
| Test Coverage | 140/140 tests passing (100%) |
| Security Vulnerabilities | 0 (npm audit clean) |
| Source Files | 15 JavaScript files |

---

## 1.2 System Overview

### 1.2.1 Project Context

#### Business Context and Market Positioning

This project exists within the context of Backprop integration testing—serving as a representative Node.js application for validating code analysis and AI-assisted development workflows. The implementation goes beyond typical "Hello World" examples by incorporating enterprise security patterns that reflect real-world production requirements.

#### Current System Limitations

As a test project, secure-express-api intentionally excludes certain production infrastructure:

- No persistent data layer or database connectivity
- No authentication/authorization mechanisms
- No business logic beyond health check endpoints
- No containerization or deployment automation

These exclusions are by design, keeping the focus on security middleware demonstration rather than full application implementation.

#### Integration with Enterprise Landscape

The system is designed to integrate with:

- **Reverse Proxies**: Configurable trust proxy settings for load balancers and CDNs
- **TLS Termination Points**: Support for both direct TLS and proxy-terminated TLS
- **Container Orchestration**: Kubernetes-compatible health probe endpoints
- **Monitoring Systems**: Structured health check responses for external monitoring

### 1.2.2 High-Level System Description

#### Primary System Capabilities

The secure-express-api implements five core security capabilities:

```mermaid
flowchart TD
    subgraph SecurityCapabilities["Security Capabilities"]
        SH["Security Headers<br>helmet.js"]
        CORS["CORS Protection<br>cors middleware"]
        RL["Rate Limiting<br>express-rate-limit"]
        IV["Input Validation<br>express-validator"]
        TLS["HTTPS/TLS Support<br>Node.js native"]
    end
    
    subgraph ProtectionProvided["Protection Provided"]
        XSS["XSS Prevention"]
        CF["Clickjacking Defense"]
        DOS["DoS Mitigation"]
        INJ["Injection Prevention"]
        MIM["MITM Protection"]
    end
    
    SH --> XSS
    SH --> CF
    CORS --> XSS
    RL --> DOS
    IV --> INJ
    TLS --> MIM
```

| Capability | Implementation | Protection Provided |
|------------|----------------|---------------------|
| Security Headers | helmet.js v8.1.0 | XSS, clickjacking, MIME sniffing, fingerprinting |
| CORS Protection | cors v2.8.5 | Unauthorized cross-origin access |
| Rate Limiting | express-rate-limit v8.2.1 | DoS, brute force attacks |
| Input Validation | express-validator v7.3.1 | SQL injection, XSS via input |
| HTTPS/TLS | Node.js native TLS | Man-in-the-middle attacks |

#### Major System Components

The system follows a modular architecture organized into four primary directories:

```mermaid
flowchart TB
    subgraph Application["Application Layer"]
        Entry["src/index.js - Entry Point"]
    end
    
    subgraph Configuration["Configuration Layer"]
        CORSConfig["cors.config.js"]
        HelmetConfig["helmet.config.js"]
        RateLimitConfig["rateLimit.config.js"]
        SSLConfig["ssl.config.js"]
    end
    
    subgraph MiddlewareLayer["Middleware Layer"]
        ErrorHandler["errorHandler.js"]
        RateLimiter["rateLimiter.js"]
        Validator["validator.js"]
    end
    
    subgraph RoutesLayer["Routes Layer"]
        IndexRoutes["index.js"]
        HealthRoutes["health.routes.js"]
    end
    
    Entry --> CORSConfig
    Entry --> ErrorHandler
    Entry --> IndexRoutes
```

#### Core Technical Approach

The system employs a **security-first middleware pipeline** where each request passes through multiple security layers before reaching route handlers:

```mermaid
flowchart LR
    REQ["Incoming Request"] --> TP["Trust Proxy"]
    TP --> RL["Rate Limiting"]
    RL --> CORS["CORS Validation"]
    CORS --> HELM["Security Headers"]
    HELM --> BODY["Body Parsing"]
    BODY --> ROUTES["API Routes"]
    ROUTES --> ERR["Error Handler"]
    ERR --> RES["Response"]
    
    style RL fill:#ff6b6b,color:#fff
    style CORS fill:#ffa06b,color:#fff
    style HELM fill:#ffd93d,color:#000
    style BODY fill:#6bff6b,color:#000
```

**Middleware Execution Order:**
1. **Trust Proxy Configuration** — Enables correct client IP detection behind proxies
2. **Rate Limiting** — First security gate; blocks excessive requests immediately
3. **CORS Middleware** — Validates request origin before processing
4. **Security Headers (helmet)** — Applies HTTP security headers to all responses
5. **Body Parsing** — Parses JSON/URL-encoded bodies with size limits (100kb)
6. **API Routes** — Business logic execution
7. **Error Handler** — Centralized error handling without information leakage

### 1.2.3 Success Criteria

#### Measurable Objectives

| Objective | Target | Current Status |
|-----------|--------|----------------|
| Test Pass Rate | 100% | ✅ 140/140 tests passing |
| Security Vulnerabilities | 0 | ✅ npm audit clean |
| Application Startup | Error-free | ✅ Verified operational |
| Code Completion | All in-scope files | ✅ 20+ files complete |
| Source Control | Clean working tree | ✅ All changes committed |

#### Critical Success Factors

1. **Security Control Implementation**: All five security middleware layers must be properly configured and operational
2. **Environment Flexibility**: Configuration must adapt to development and production environments
3. **Test Coverage**: Security behaviors must be verifiable through automated tests
4. **Zero Vulnerabilities**: No known security vulnerabilities in dependencies

#### Key Performance Indicators

| KPI | Development Value | Production Value |
|-----|-------------------|------------------|
| Rate Limit Window | 60,000ms (1 minute) | 900,000ms (15 minutes) |
| Rate Limit Threshold | 1,000 requests | 100 requests |
| Request Body Limit | 100kb | 100kb |
| CORS Preflight Cache | 86,400s (24 hours) | 86,400s (24 hours) |
| HSTS Max-Age | 31,536,000s (1 year) | 31,536,000s (1 year) |

---

## 1.3 Scope

### 1.3.1 In-Scope Elements

#### Core Features and Functionalities

**Must-Have Capabilities:**

| Feature | Description | Implementation File |
|---------|-------------|---------------------|
| HTTP Security Headers | 15+ security headers via helmet.js | `src/config/helmet.config.js` |
| CORS Protection | Origin whitelist with environment awareness | `src/config/cors.config.js` |
| Rate Limiting | IP-based throttling with draft-8 headers | `src/middleware/rateLimiter.js` |
| Input Validation | Request sanitization and validation chains | `src/middleware/validator.js` |
| HTTPS/TLS Support | TLS 1.2-1.3 with modern cipher suites | `src/config/ssl.config.js` |
| Health Endpoints | Kubernetes-compatible health probes | `src/routes/health.routes.js` |
| Graceful Shutdown | Signal handling for clean termination | `src/index.js` |

**Primary User Workflows:**

1. **API Discovery** — `GET /api` returns API identity and metadata
2. **Health Monitoring** — `GET /api/health/*` provides system health status
3. **Security Verification** — Response headers confirm security controls are active

**Essential Integrations:**

| Integration Point | Purpose | Configuration |
|-------------------|---------|---------------|
| Reverse Proxy | Client IP detection | `TRUST_PROXY` environment variable |
| TLS Certificates | HTTPS termination | `SSL_KEY_PATH`, `SSL_CERT_PATH` |
| Health Monitoring | External health checks | Public rate limiter on health endpoints |

#### Implementation Boundaries

**System Boundaries:**
- Single Node.js process architecture
- RESTful API design patterns
- ES Module (ESM) syntax throughout
- Environment-based configuration (development/production)

**User Groups Covered:**

| User Group | Access Pattern | Rate Limit Profile |
|------------|----------------|-------------------|
| API Consumers | Authenticated requests | General limiter (100 req/15min prod) |
| Monitoring Systems | Health probe requests | Public limiter (higher threshold) |
| Administrators | System management | Same as API consumers |

**Technical Requirements:**
- Node.js ≥20.0.0 (LTS)
- npm ≥10.0.0
- ES Module support
- TLS 1.2+ capable runtime

### 1.3.2 Out-of-Scope Elements

#### Explicitly Excluded Features

| Feature | Reason for Exclusion | Alternative/Future Phase |
|---------|----------------------|--------------------------|
| Authentication | Outside security middleware focus | Implement via passport.js or similar |
| Authorization | Outside security middleware focus | Add role-based access control |
| Database Connectivity | No business data requirements | Add when business logic needed |
| Business Logic | Test project limitation | Extend routes as needed |
| Redis Rate Limit Store | Single-process scope | Required for horizontal scaling |
| API Key Management | Authentication excluded | Implement with auth layer |
| Request Logging/APM | Infrastructure concern | Integrate Winston, Datadog, etc. |

#### Future Phase Considerations

| Task | Estimated Hours | Priority | Phase |
|------|-----------------|----------|-------|
| SSL Certificate Setup | 4.3 | HIGH | Phase 2 |
| Production CORS Origins | 1.4 | MEDIUM | Phase 2 |
| Production Rate Limits Tuning | 1.4 | MEDIUM | Phase 2 |
| CI/CD Pipeline | 5.8 | MEDIUM | Phase 2 |
| Security Audit Review | 1.4 | LOW | Phase 3 |
| Performance Testing | 1.4 | LOW | Phase 3 |
| Containerization (Docker) | TBD | MEDIUM | Phase 3 |

#### Integration Points Not Covered

- External identity providers (OAuth, SAML)
- Message queues (RabbitMQ, Kafka)
- Caching layers (Redis, Memcached)
- Service mesh integration (Istio, Linkerd)
- Secrets management systems (Vault, AWS Secrets Manager)

#### Unsupported Use Cases

| Use Case | Limitation | Workaround |
|----------|------------|------------|
| Horizontal Scaling | In-memory rate limiting | Implement Redis store |
| Multi-tenant Isolation | No tenant awareness | Add tenant middleware |
| Audit Logging | No persistent logging | Integrate logging framework |
| Real-time Features | No WebSocket support | Add ws/socket.io if needed |

---

## 1.4 Document Organization

This Technical Specification is organized to provide comprehensive coverage of the secure-express-api system:

| Section | Content |
|---------|---------|
| **1. Introduction** | Executive summary, system overview, and scope definition |
| **2. Architecture** | System architecture, component design, and data flows |
| **3. Security** | Detailed security middleware configurations and threat mitigations |
| **4. API Reference** | Endpoint documentation and request/response formats |
| **5. Configuration** | Environment variables and deployment configurations |
| **6. Testing** | Test strategy, coverage, and verification procedures |

---

#### References

The following files and folders were examined to compile this Introduction section:

- `README.md` — Project overview, features list, prerequisites, installation instructions, and troubleshooting guidance
- `package.json` — Dependencies, version specifications, npm scripts, and Node.js engine requirements
- `.env.example` — Environment variable documentation and security configuration notes
- `src/index.js` — Main entry point demonstrating middleware stack ordering and server lifecycle management
- `src/config/` — Configuration modules for CORS, helmet, rate limiting, and SSL/TLS
- `src/middleware/` — Security middleware implementations including error handler, rate limiter, and validator
- `src/routes/` — API route definitions and health check endpoint implementations
- `tests/security/` — Security-focused test suites validating middleware behaviors
- `blitzy/documentation/Technical Specifications.md` — Security requirements and vulnerability analysis
- `blitzy/documentation/Project Guide.md` — Project status metrics, validation results, and risk assessment

# 2. Product Requirements

## 2.1 FEATURE CATALOG

### 2.1.1 Feature Overview

The secure-express-api implements a focused set of security middleware features designed to demonstrate enterprise-grade HTTP layer protection patterns. As a test project for Backprop integration, the feature set prioritizes security control implementation over business functionality.

```mermaid
flowchart TB
    subgraph CoreFeatures["Core Security Features"]
        F001["F-001: Security Headers"]
        F002["F-002: CORS Protection"]
        F003["F-003: Rate Limiting"]
        F004["F-004: Input Validation"]
        F005["F-005: HTTPS/TLS Support"]
    end
    
    subgraph SupportFeatures["Supporting Features"]
        F006["F-006: Health Endpoints"]
        F007["F-007: Error Handling"]
    end
    
    subgraph Protection["Security Protection"]
        XSS["XSS Prevention"]
        DOS["DoS Mitigation"]
        INJ["Injection Prevention"]
        MIM["MITM Protection"]
    end
    
    F001 --> XSS
    F002 --> XSS
    F003 --> DOS
    F004 --> INJ
    F005 --> MIM
    F006 --> DOS
    F007 --> INJ
```

| Feature ID | Feature Name | Category | Priority | Status |
|------------|--------------|----------|----------|--------|
| F-001 | Security Headers | Security | Critical | Completed |
| F-002 | CORS Protection | Security | Critical | Completed |
| F-003 | Rate Limiting | Security | Critical | Completed |
| F-004 | Input Validation | Security | High | Completed |
| F-005 | HTTPS/TLS Support | Transport | High | Completed |
| F-006 | Health Check Endpoints | Operations | Medium | Completed |
| F-007 | Centralized Error Handling | Infrastructure | High | Completed |

---

### 2.1.2 Feature F-001: Security Headers

#### Feature Metadata

| Attribute | Value |
|-----------|-------|
| Feature ID | F-001 |
| Feature Name | Security Headers |
| Category | Security |
| Priority Level | Critical |
| Status | Completed |

#### Description

**Overview:**
Implements comprehensive HTTP security headers via helmet.js v8.1.0, protecting against common web vulnerabilities including XSS, clickjacking, and MIME type sniffing attacks.

**Business Value:**
- Addresses CWE-693 (Protection Mechanism Failure) compliance requirements
- Provides automated header management without manual response manipulation
- Establishes baseline security posture for all API responses

**User Benefits:**
- API consumers receive properly secured responses
- Frontend applications protected from common browser-based attacks
- Security teams gain audit-compliant header configurations

**Technical Context:**
The helmet.js middleware applies 10+ security headers to all outgoing responses. Configuration adapts between development and production environments, particularly for Content-Security-Policy directives.

#### Dependencies

| Dependency Type | Dependency |
|-----------------|------------|
| Prerequisite Features | None (foundation feature) |
| System Dependencies | Express.js v4.21.0 |
| External Dependencies | helmet.js v8.1.0 |
| Integration Requirements | Middleware execution order position #4 |

#### Security Headers Configured

| Header | Value | Purpose |
|--------|-------|---------|
| Content-Security-Policy | Environment-specific | XSS prevention, resource control |
| Strict-Transport-Security | max-age=31536000; includeSubDomains; preload | HTTPS enforcement |
| X-Frame-Options | SAMEORIGIN | Clickjacking protection |
| X-Content-Type-Options | nosniff | MIME sniffing prevention |
| Referrer-Policy | no-referrer | Information leakage prevention |
| X-XSS-Protection | 0 | Disabled (modern best practice) |
| X-DNS-Prefetch-Control | off | DNS prefetch prevention |
| X-Permitted-Cross-Domain-Policies | none | Flash/PDF cross-domain blocking |

---

### 2.1.3 Feature F-002: CORS Protection

#### Feature Metadata

| Attribute | Value |
|-----------|-------|
| Feature ID | F-002 |
| Feature Name | CORS Protection |
| Category | Security |
| Priority Level | Critical |
| Status | Completed |

#### Description

**Overview:**
Implements Cross-Origin Resource Sharing (CORS) controls via cors middleware v2.8.5 with dynamic origin validation using a configurable whitelist.

**Business Value:**
- Prevents unauthorized cross-origin API access
- Supports legitimate frontend application integration
- Maintains security while enabling controlled resource sharing

**User Benefits:**
- Frontend developers can integrate from approved domains
- API responses include proper CORS headers for browser compatibility
- Environment-specific origin configuration reduces development friction

**Technical Context:**
The CORS middleware validates request origins against an environment-configurable whitelist. Origin validation uses a custom function rather than static arrays to support dynamic decisions.

#### Dependencies

| Dependency Type | Dependency |
|-----------------|------------|
| Prerequisite Features | None (foundation feature) |
| System Dependencies | Express.js v4.21.0 |
| External Dependencies | cors v2.8.5 |
| Integration Requirements | Middleware execution order position #3 |

#### CORS Configuration

| Setting | Value |
|---------|-------|
| Origin Validation | Dynamic whitelist function |
| Credentials Support | Enabled |
| Allowed Methods | GET, POST, PUT, DELETE, PATCH |
| Allowed Headers | Content-Type, Authorization |
| Preflight Cache (maxAge) | 86,400 seconds (24 hours) |
| optionsSuccessStatus | 200 |

#### Default Development Origins

| Origin | Purpose |
|--------|---------|
| http://localhost:3000 | React default |
| http://localhost:5173 | Vite default |
| http://localhost:5174 | Vite alternative |
| http://localhost:8080 | Common development port |
| http://127.0.0.1:* variants | Loopback equivalents |

---

### 2.1.4 Feature F-003: Rate Limiting

#### Feature Metadata

| Attribute | Value |
|-----------|-------|
| Feature ID | F-003 |
| Feature Name | Rate Limiting |
| Category | Security |
| Priority Level | Critical |
| Status | Completed |

#### Description

**Overview:**
Implements IP-based request throttling via express-rate-limit v8.2.1 with multiple rate limit profiles for different endpoint categories.

**Business Value:**
- Mitigates denial-of-service attacks
- Prevents brute force authentication attempts
- Protects API availability for legitimate users

**User Benefits:**
- API remains available under attack conditions
- Rate limit headers inform clients of remaining quota
- Graceful 429 responses enable client-side retry logic

**Technical Context:**
Three rate limiting profiles are configured: General (default), Auth (stricter for authentication endpoints), and Public (health checks). Configuration uses draft-8 standard headers (RateLimit-*).

#### Dependencies

| Dependency Type | Dependency |
|-----------------|------------|
| Prerequisite Features | None (first security gate) |
| System Dependencies | Express.js v4.21.0 |
| External Dependencies | express-rate-limit v8.2.1 |
| Integration Requirements | Middleware execution order position #2 |

#### Rate Limit Profiles

| Profile | Production Limit | Development Limit | Window |
|---------|------------------|-------------------|--------|
| General | 100 requests | 1,000 requests | 15 min (prod) / 1 min (dev) |
| Auth | 5 requests | 50 requests | 15 minutes |
| Public | 30 requests | 300 requests | 1 minute |

#### Rate Limit Response Headers

| Header | Description |
|--------|-------------|
| RateLimit-Limit | Maximum requests allowed |
| RateLimit-Remaining | Remaining requests in window |
| RateLimit-Reset | Window reset timestamp |

---

### 2.1.5 Feature F-004: Input Validation & Sanitization

#### Feature Metadata

| Attribute | Value |
|-----------|-------|
| Feature ID | F-004 |
| Feature Name | Input Validation & Sanitization |
| Category | Security |
| Priority Level | High |
| Status | Completed |

#### Description

**Overview:**
Provides comprehensive input validation and sanitization middleware via express-validator v7.3.1, protecting against injection attacks and ensuring data integrity.

**Business Value:**
- Prevents SQL injection and XSS via input
- Ensures data quality before processing
- Reduces downstream error handling complexity

**User Benefits:**
- Clear validation error messages for API consumers
- Consistent 400 response format for invalid input
- Predictable input requirements via documented validation rules

**Technical Context:**
The validator module exports reusable validation chains and sanitizers that can be composed for different endpoint requirements. HTML entity escaping is applied automatically to string inputs.

#### Dependencies

| Dependency Type | Dependency |
|-----------------|------------|
| Prerequisite Features | F-007 (Error Handling) |
| System Dependencies | Express.js v4.21.0 |
| External Dependencies | express-validator v7.3.1 |
| Integration Requirements | Route-level middleware |

#### Available Validators

| Validator | Purpose | Options |
|-----------|---------|---------|
| validateString | String validation | minLength, maxLength, required |
| validateEmail | Email validation | normalization, domain validation |
| validateInteger | Number validation | min, max, range |
| validateBoolean | Boolean validation | coercion support |
| validateId | Identifier validation | UUID, MongoDB ObjectId, Integer |

#### Available Sanitizers

| Sanitizer | Purpose |
|-----------|---------|
| sanitizeString | Basic string trimming and escaping |
| sanitizeHtml | Script, protocol, and tag stripping |
| sanitizeArray | Array validation with per-item rules |

---

### 2.1.6 Feature F-005: HTTPS/TLS Support

#### Feature Metadata

| Attribute | Value |
|-----------|-------|
| Feature ID | F-005 |
| Feature Name | HTTPS/TLS Support |
| Category | Transport |
| Priority Level | High |
| Status | Completed |

#### Description

**Overview:**
Implements secure HTTPS transport using Node.js native TLS module with modern cipher suite configuration following Mozilla "intermediate" recommendations.

**Business Value:**
- Protects data in transit from interception
- Supports compliance requirements (PCI-DSS, HIPAA)
- Enables HTTP/2 capabilities for performance

**User Benefits:**
- Encrypted communication between clients and API
- Trust established via valid certificates
- Modern browser compatibility assured

**Technical Context:**
The SSL configuration module validates PEM-formatted certificates and gracefully falls back to HTTP-only when certificates are unavailable. TLS version range is restricted to 1.2-1.3 for security compliance.

#### Dependencies

| Dependency Type | Dependency |
|-----------------|------------|
| Prerequisite Features | None |
| System Dependencies | Node.js native TLS module |
| External Dependencies | Valid TLS certificates |
| Integration Requirements | Dual server (HTTP + HTTPS) startup |

#### TLS Configuration

| Setting | Value |
|---------|-------|
| TLS Versions | TLS 1.2 - TLS 1.3 |
| Cipher Suite | Mozilla "intermediate" |
| Certificate Format | PEM |
| Key Path (dev) | ./certificates/key.pem |
| Cert Path (dev) | ./certificates/cert.pem |
| Key Path (prod) | /etc/ssl/private/server.key |
| Cert Path (prod) | /etc/ssl/certs/server.crt |

---

### 2.1.7 Feature F-006: Health Check Endpoints

#### Feature Metadata

| Attribute | Value |
|-----------|-------|
| Feature ID | F-006 |
| Feature Name | Health Check Endpoints |
| Category | Operations |
| Priority Level | Medium |
| Status | Completed |

#### Description

**Overview:**
Provides Kubernetes-compatible health probe endpoints for monitoring system availability, readiness, and liveness status.

**Business Value:**
- Enables automated container orchestration health checks
- Supports zero-downtime deployments
- Provides operational visibility into API status

**User Benefits:**
- Operations teams can monitor API health
- Load balancers can route traffic appropriately
- Deployment automation can verify successful rollouts

**Technical Context:**
Four health endpoints are exposed under `/api/health/*` with the Public rate limiter profile applied. Endpoints return structured JSON responses with status, timestamp, and contextual metadata.

#### Dependencies

| Dependency Type | Dependency |
|-----------------|------------|
| Prerequisite Features | F-003 (Rate Limiting - Public profile) |
| System Dependencies | Express.js Router |
| External Dependencies | None |
| Integration Requirements | Route mounting at /api/health |

#### Health Endpoints

| Endpoint | HTTP Code | Purpose |
|----------|-----------|---------|
| GET /api/health | 200 | Basic health check |
| GET /api/health/ready | 200/503 | Readiness probe |
| GET /api/health/live | 200 | Liveness probe |
| GET /api/health/info | 200 | Application metadata |

#### Response Fields by Endpoint

| Endpoint | Response Fields |
|----------|-----------------|
| /health | status, timestamp |
| /ready | status, timestamp, checks |
| /live | status, timestamp, uptime |
| /info | status, uptime, version, environment, nodeVersion |

---

### 2.1.8 Feature F-007: Centralized Error Handling

#### Feature Metadata

| Attribute | Value |
|-----------|-------|
| Feature ID | F-007 |
| Feature Name | Centralized Error Handling |
| Category | Infrastructure |
| Priority Level | High |
| Status | Completed |

#### Description

**Overview:**
Provides unified error handling middleware that processes all application errors, preventing information leakage while maintaining consistent response formats.

**Business Value:**
- Prevents exposure of sensitive error details in production
- Maintains consistent API response contract
- Simplifies debugging through structured error objects

**User Benefits:**
- API consumers receive predictable error response format
- Error messages are actionable without exposing internals
- Timestamp and path information aids troubleshooting

**Technical Context:**
The error handler distinguishes between operational errors (expected failures) and programmer errors (bugs), handling each appropriately. In production, stack traces and internal details are suppressed.

#### Dependencies

| Dependency Type | Dependency |
|-----------------|------------|
| Prerequisite Features | None (foundational) |
| System Dependencies | Express.js error middleware pattern |
| External Dependencies | None |
| Integration Requirements | Must be LAST middleware in stack |

#### Error Response Format

| Field | Type | Description |
|-------|------|-------------|
| success | boolean | Always false for errors |
| message | string | User-safe error message |
| timestamp | string | ISO 8601 timestamp |
| path | string | Request path |
| method | string | HTTP method |

#### Error Types Handled

| Error Type | HTTP Code | Description |
|------------|-----------|-------------|
| Validation Error | 400 | Input validation failures |
| Not Found | 404 | Resource not found |
| Rate Limit | 429 | Rate limit exceeded |
| CORS Error | 403 | Origin not allowed |
| Internal Error | 500 | Unhandled server errors |

---

## 2.2 FUNCTIONAL REQUIREMENTS TABLES

### 2.2.1 F-001: Security Headers Requirements

| Req ID | Description | Acceptance Criteria | Priority |
|--------|-------------|---------------------|----------|
| F-001-RQ-001 | Apply Content-Security-Policy header | CSP header present in all responses | Must-Have |
| F-001-RQ-002 | Apply Strict-Transport-Security header | HSTS header with 1-year max-age | Must-Have |
| F-001-RQ-003 | Apply X-Frame-Options header | SAMEORIGIN value set | Must-Have |
| F-001-RQ-004 | Apply X-Content-Type-Options header | nosniff value set | Must-Have |
| F-001-RQ-005 | Remove X-Powered-By header | Header absent from responses | Must-Have |
| F-001-RQ-006 | Environment-specific CSP | Different CSP in dev vs production | Should-Have |

#### Technical Specifications - F-001-RQ-001

| Specification | Value |
|---------------|-------|
| Input Parameters | HTTP request (any method) |
| Output/Response | CSP header in response |
| Performance Criteria | < 1ms header injection |
| Data Requirements | None |

| Validation Rule | Description |
|-----------------|-------------|
| Business Rules | CSP must allow self-origin resources |
| Data Validation | Header value must be valid CSP syntax |
| Security Requirements | No unsafe-inline in production |
| Compliance Requirements | OWASP API Security Top 10 |

---

### 2.2.2 F-002: CORS Protection Requirements

| Req ID | Description | Acceptance Criteria | Priority |
|--------|-------------|---------------------|----------|
| F-002-RQ-001 | Validate request origin against whitelist | Only whitelisted origins receive CORS headers | Must-Have |
| F-002-RQ-002 | Handle preflight OPTIONS requests | 200 response with CORS headers | Must-Have |
| F-002-RQ-003 | Include credentials support | Access-Control-Allow-Credentials: true | Must-Have |
| F-002-RQ-004 | Block non-whitelisted origins | Error response for blocked origins | Must-Have |
| F-002-RQ-005 | Environment-configurable origins | CORS_ALLOWED_ORIGINS env var support | Should-Have |

#### Technical Specifications - F-002-RQ-001

| Specification | Value |
|---------------|-------|
| Input Parameters | Origin header from request |
| Output/Response | Access-Control-Allow-Origin header |
| Performance Criteria | < 1ms origin validation |
| Data Requirements | Whitelist configuration |

| Validation Rule | Description |
|-----------------|-------------|
| Business Rules | Origins must match exactly (no wildcards in production) |
| Data Validation | Valid URL format for origins |
| Security Requirements | No wildcard (*) with credentials |
| Compliance Requirements | Same-origin policy enforcement |

---

### 2.2.3 F-003: Rate Limiting Requirements

| Req ID | Description | Acceptance Criteria | Priority |
|--------|-------------|---------------------|----------|
| F-003-RQ-001 | Enforce request limits per IP | 429 response after limit exceeded | Must-Have |
| F-003-RQ-002 | Return rate limit headers | RateLimit-* headers in responses | Must-Have |
| F-003-RQ-003 | Support multiple rate limit profiles | General, Auth, Public profiles functional | Must-Have |
| F-003-RQ-004 | Skip rate limiting for health endpoints | /health*, /healthz, /ready bypassed | Should-Have |
| F-003-RQ-005 | IP whitelist support | Whitelisted IPs bypass limits | Could-Have |

#### Technical Specifications - F-003-RQ-001

| Specification | Value |
|---------------|-------|
| Input Parameters | Client IP address |
| Output/Response | 429 Too Many Requests |
| Performance Criteria | < 1ms rate check |
| Data Requirements | In-memory request counter |

| Validation Rule | Description |
|-----------------|-------------|
| Business Rules | Rate limits reset after window expires |
| Data Validation | Valid IP address extraction |
| Security Requirements | X-Forwarded-For trust controlled by TRUST_PROXY |
| Compliance Requirements | DoS mitigation requirement |

---

### 2.2.4 F-004: Input Validation Requirements

| Req ID | Description | Acceptance Criteria | Priority |
|--------|-------------|---------------------|----------|
| F-004-RQ-001 | Validate string inputs | Length, format validation applied | Must-Have |
| F-004-RQ-002 | Sanitize HTML in strings | HTML entities escaped | Must-Have |
| F-004-RQ-003 | Validate email format | RFC 5322 compliant validation | Must-Have |
| F-004-RQ-004 | Validate numeric inputs | Range constraints enforced | Must-Have |
| F-004-RQ-005 | Return structured validation errors | 400 with field-level errors | Must-Have |

#### Technical Specifications - F-004-RQ-001

| Specification | Value |
|---------------|-------|
| Input Parameters | Request body, query, params |
| Output/Response | Validated/sanitized data or 400 error |
| Performance Criteria | < 5ms validation time |
| Data Requirements | Validation rules per field |

| Validation Rule | Description |
|-----------------|-------------|
| Business Rules | Required fields must be present |
| Data Validation | Type coercion where appropriate |
| Security Requirements | XSS payload neutralization |
| Compliance Requirements | Input validation per OWASP |

---

### 2.2.5 F-005: HTTPS/TLS Requirements

| Req ID | Description | Acceptance Criteria | Priority |
|--------|-------------|---------------------|----------|
| F-005-RQ-001 | Support TLS 1.2 minimum | TLS 1.0/1.1 connections rejected | Must-Have |
| F-005-RQ-002 | Support TLS 1.3 | TLS 1.3 handshakes successful | Must-Have |
| F-005-RQ-003 | Load PEM certificates | Valid cert/key pair loaded | Must-Have |
| F-005-RQ-004 | Graceful HTTP fallback | Server starts without certs | Should-Have |
| F-005-RQ-005 | Certificate validation | Invalid PEM format detected | Must-Have |

#### Technical Specifications - F-005-RQ-001

| Specification | Value |
|---------------|-------|
| Input Parameters | SSL_KEY_PATH, SSL_CERT_PATH |
| Output/Response | HTTPS server bound to port |
| Performance Criteria | < 5s server startup |
| Data Requirements | Valid X.509 certificate |

| Validation Rule | Description |
|-----------------|-------------|
| Business Rules | Dual HTTP/HTTPS servers when certs available |
| Data Validation | PEM header markers present |
| Security Requirements | Private key file permissions |
| Compliance Requirements | TLS 1.2+ per PCI-DSS |

---

### 2.2.6 F-006: Health Endpoints Requirements

| Req ID | Description | Acceptance Criteria | Priority |
|--------|-------------|---------------------|----------|
| F-006-RQ-001 | Basic health check endpoint | GET /api/health returns 200 | Must-Have |
| F-006-RQ-002 | Readiness probe endpoint | GET /api/health/ready returns 200/503 | Must-Have |
| F-006-RQ-003 | Liveness probe endpoint | GET /api/health/live returns 200 | Must-Have |
| F-006-RQ-004 | Application info endpoint | GET /api/health/info returns metadata | Should-Have |
| F-006-RQ-005 | JSON response format | All responses valid JSON | Must-Have |

#### Technical Specifications - F-006-RQ-001

| Specification | Value |
|---------------|-------|
| Input Parameters | None |
| Output/Response | { status: "healthy", timestamp: ISO8601 } |
| Performance Criteria | < 10ms response time |
| Data Requirements | None |

| Validation Rule | Description |
|-----------------|-------------|
| Business Rules | Returns status based on system state |
| Data Validation | None (read-only endpoints) |
| Security Requirements | Public rate limiter applied |
| Compliance Requirements | Kubernetes health probe compatibility |

---

### 2.2.7 F-007: Error Handling Requirements

| Req ID | Description | Acceptance Criteria | Priority |
|--------|-------------|---------------------|----------|
| F-007-RQ-001 | Handle validation errors | 400 response with error details | Must-Have |
| F-007-RQ-002 | Handle not found errors | 404 response for unknown routes | Must-Have |
| F-007-RQ-003 | Handle rate limit errors | 429 response preserved | Must-Have |
| F-007-RQ-004 | Suppress stack traces in production | No stack property in prod errors | Must-Have |
| F-007-RQ-005 | Consistent error format | success, message, timestamp, path, method | Must-Have |

#### Technical Specifications - F-007-RQ-001

| Specification | Value |
|---------------|-------|
| Input Parameters | Error object from middleware/route |
| Output/Response | Structured JSON error response |
| Performance Criteria | < 1ms error processing |
| Data Requirements | Error type classification |

| Validation Rule | Description |
|-----------------|-------------|
| Business Rules | Operational vs programmer error distinction |
| Data Validation | Error message sanitization |
| Security Requirements | No information leakage |
| Compliance Requirements | OWASP error handling guidelines |

---

## 2.3 FEATURE RELATIONSHIPS

### 2.3.1 Feature Dependency Map

```mermaid
flowchart TD
    subgraph sg1["Foundation Layer"]
        F007["F-007: Error Handling"]
    end
    
    subgraph sg2["Security Layer"]
        F001["F-001: Security Headers"]
        F002["F-002: CORS"]
        F003["F-003: Rate Limiting"]
        F004["F-004: Input Validation"]
        F005["F-005: HTTPS-TLS"]
    end
    
    subgraph sg3["Operations Layer"]
        F006["F-006: Health Endpoints"]
    end
    
    F001 --> F007
    F002 --> F007
    F003 --> F007
    F004 --> F007
    F005 --> F007
    F006 --> F003
    F006 --> F007
```

### 2.3.2 Integration Points

| Feature | Integrates With | Integration Type |
|---------|-----------------|------------------|
| F-001 | All routes | Response middleware |
| F-002 | All routes | Request middleware |
| F-003 | F-006 (Health) | Skip configuration |
| F-004 | Route handlers | Validation chains |
| F-005 | Server startup | Dual server binding |
| F-006 | F-003 (Rate Limit) | Public limiter profile |
| F-007 | All features | Error boundary |

### 2.3.3 Shared Components

| Component | Used By Features | Location |
|-----------|------------------|----------|
| Express.js Application | All | src/index.js |
| Environment Configuration | F-001, F-002, F-003, F-005 | .env / process.env |
| Middleware Pipeline | F-001, F-002, F-003, F-007 | src/index.js |

### 2.3.4 Common Services

| Service | Purpose | Consuming Features |
|---------|---------|-------------------|
| Request Pipeline | Sequential middleware execution | All features |
| Configuration Loader | Environment-based settings | F-001, F-002, F-003, F-005 |
| Error Boundary | Centralized error capture | All features |

---

## 2.4 IMPLEMENTATION CONSIDERATIONS

### 2.4.1 Technical Constraints

| Feature | Constraint | Impact |
|---------|------------|--------|
| F-003 | In-memory rate limit store | Single-process only; not horizontally scalable |
| F-005 | PEM certificate format | No PKCS#12/PFX support |
| F-004 | Synchronous validation | Blocking I/O during validation |
| All | Node.js ≥20.0.0 | LTS version requirement |
| All | ES Module syntax | No CommonJS compatibility |

### 2.4.2 Performance Requirements

| Feature | Metric | Target |
|---------|--------|--------|
| F-001 | Header injection latency | < 1ms |
| F-002 | Origin validation latency | < 1ms |
| F-003 | Rate check latency | < 1ms |
| F-004 | Validation execution time | < 5ms per request |
| F-005 | TLS handshake time | < 100ms |
| F-006 | Health check response time | < 10ms |
| F-007 | Error processing time | < 1ms |

### 2.4.3 Scalability Considerations

| Feature | Current Limitation | Scaling Solution |
|---------|-------------------|------------------|
| F-003 | In-memory store | Redis rate limit store |
| F-005 | Single certificate | SNI support for multi-domain |
| All | Single process | PM2 cluster mode |

### 2.4.4 Security Implications

| Feature | Security Consideration | Mitigation |
|---------|------------------------|------------|
| F-001 | CSP misconfiguration | Environment-specific defaults |
| F-002 | CORS bypass attempts | Strict origin validation |
| F-003 | Rate limit bypass | X-Forwarded-For trust control |
| F-004 | Validation bypass | Server-side only validation |
| F-005 | Certificate exposure | File permission requirements |
| F-007 | Information leakage | Production mode suppression |

### 2.4.5 Maintenance Requirements

| Feature | Maintenance Task | Frequency |
|---------|------------------|-----------|
| F-001 | Update helmet.js | Security advisories |
| F-002 | Review CORS origins | Production deployment |
| F-003 | Tune rate limits | Monthly traffic review |
| F-004 | Update validation rules | API schema changes |
| F-005 | Certificate renewal | Before expiration |
| F-006 | Health check review | Deployment changes |
| F-007 | Error log analysis | Weekly |

---

## 2.5 TRACEABILITY MATRIX

### 2.5.1 Feature to Implementation Mapping

| Feature ID | Implementation File | Config File |
|------------|---------------------|-------------|
| F-001 | src/index.js (line 76) | src/config/helmet.config.js |
| F-002 | src/index.js (line 73) | src/config/cors.config.js |
| F-003 | src/index.js (line 66) | src/config/rateLimit.config.js |
| F-004 | src/middleware/validator.js | N/A |
| F-005 | src/index.js (lines 140-160) | src/config/ssl.config.js |
| F-006 | src/routes/health.routes.js | N/A |
| F-007 | src/middleware/errorHandler.js | N/A |

### 2.5.2 Feature to Test Mapping

| Feature ID | Test File | Test Count |
|------------|-----------|------------|
| F-001 | tests/security/headers.test.js | ~25 tests |
| F-002 | tests/security/cors.test.js | ~20 tests |
| F-003 | tests/security/rateLimit.test.js | ~30 tests |
| F-004 | tests/security/validation.test.js | ~45 tests |
| F-005 | (Integration testing) | Included in headers tests |
| F-006 | tests/security/*.test.js | Included across suites |
| F-007 | (Integration testing) | Included across suites |

### 2.5.3 Requirement to Acceptance Criteria Summary

| Total Requirements | Must-Have | Should-Have | Could-Have |
|--------------------|-----------|-------------|------------|
| 35 | 28 (80%) | 6 (17%) | 1 (3%) |

---

## 2.6 ASSUMPTIONS AND CONSTRAINTS

### 2.6.1 Assumptions

| ID | Assumption | Impact if Invalid |
|----|------------|-------------------|
| A-001 | Single-process deployment | Rate limiting ineffective at scale |
| A-002 | Trusted reverse proxy | Client IP detection fails |
| A-003 | Valid TLS certificates available | HTTPS unavailable |
| A-004 | Node.js 20+ runtime | Application fails to start |
| A-005 | Test project scope | Not production-hardened |

### 2.6.2 Constraints

| ID | Constraint | Rationale |
|----|------------|-----------|
| C-001 | No database connectivity | Test project scope limitation |
| C-002 | No authentication/authorization | Outside security middleware focus |
| C-003 | No business logic | Test project limitation |
| C-004 | ES Module syntax only | Modern Node.js best practice |
| C-005 | MIT license | Open source distribution |

---

#### References

The following files and folders were examined to compile this Product Requirements section:

- `package.json` — Dependencies, versions, npm scripts, and Node.js engine requirements
- `.env.example` — Environment variable documentation and security configuration
- `README.md` — Feature documentation, security features, and API endpoints
- `src/index.js` — Main entry point, middleware stack ordering, and server lifecycle
- `src/config/cors.config.js` — CORS configuration and origin validation logic
- `src/config/helmet.config.js` — Security headers configuration and CSP directives
- `src/config/rateLimit.config.js` — Rate limiting profile configurations
- `src/config/ssl.config.js` — TLS/SSL certificate configuration
- `src/middleware/validator.js` — Input validation and sanitization middleware
- `src/middleware/rateLimiter.js` — Rate limiter middleware exports
- `src/middleware/errorHandler.js` — Centralized error handling middleware
- `src/routes/index.js` — Route aggregation and API discovery endpoint
- `src/routes/health.routes.js` — Health check endpoint implementations
- `tests/security/` — Security test suites (cors, headers, rateLimit, validation)
- Technical Specification Section 1.1 (Executive Summary)
- Technical Specification Section 1.2 (System Overview)
- Technical Specification Section 1.3 (Scope)
- Technical Specification Section 1.4 (Document Organization)

# 3. Technology Stack

## 3.1 OVERVIEW

The secure-express-api project implements a focused technology stack optimized for demonstrating enterprise-grade HTTP security middleware patterns. As a reference implementation for Backprop integration testing, the stack prioritizes security controls, maintainability, and modern JavaScript best practices over extensive infrastructure complexity.

```mermaid
flowchart TB
    subgraph Runtime["Runtime Environment"]
        NodeJS["Node.js 20.0.0 LTS"]
        ESM["ES Modules"]
    end
    
    subgraph CoreFramework["Core Framework"]
        Express["Express.js 4.21.0"]
    end
    
    subgraph SecurityStack["Security Middleware Stack"]
        Helmet["helmet 8.1.0"]
        CORS["cors 2.8.5"]
        RateLimit["express-rate-limit 8.2.1"]
        Validator["express-validator 7.3.1"]
    end
    
    subgraph TransportLayer["Transport Security"]
        TLS["Node.js Native TLS v1.2 - v1.3"]
    end
    
    subgraph DevTools["Development Tools"]
        Jest["Jest 29.7.0"]
        Supertest["Supertest 7.0.0"]
        Nodemon["Nodemon 3.1.0"]
    end
    
    NodeJS --> ESM
    ESM --> Express
    Express --> Helmet
    Express --> CORS
    Express --> RateLimit
    Express --> Validator
    Express --> TLS
    NodeJS --> Jest
    Jest --> Supertest
    NodeJS --> Nodemon
```

| Attribute | Value |
|-----------|-------|
| **Primary Language** | JavaScript (ES2020+) |
| **Runtime** | Node.js ≥20.0.0 LTS |
| **Module System** | ES Modules (ESM) |
| **Core Framework** | Express.js 4.21.0 |
| **Package Manager** | npm ≥10.0.0 |
| **License** | MIT |

---

## 3.2 PROGRAMMING LANGUAGES

### 3.2.1 Primary Language: JavaScript (ES2020+)

The project exclusively uses modern JavaScript with ES Module syntax throughout the codebase. This choice aligns with contemporary Node.js best practices and ensures forward compatibility with the JavaScript ecosystem.

| Attribute | Specification |
|-----------|---------------|
| **Language** | JavaScript |
| **ECMAScript Version** | ES2020+ |
| **Module System** | ES Modules (`"type": "module"`) |
| **Syntax Features** | `import`/`export`, async/await, optional chaining, nullish coalescing |

#### Selection Criteria

| Criterion | Justification |
|-----------|---------------|
| **Ecosystem Maturity** | JavaScript has the largest npm ecosystem with 2+ million packages, providing extensive middleware and security library options |
| **Node.js Native Support** | ES Modules are natively supported in Node.js 20+ without transpilation, reducing build complexity |
| **Developer Familiarity** | JavaScript remains the most widely used language for web development, lowering the barrier for contributors |
| **Asynchronous Model** | Event-driven, non-blocking I/O is ideal for HTTP middleware processing |
| **Security Tooling** | Mature security scanning tools (npm audit, Snyk) integrate seamlessly with JavaScript projects |

#### Constraints and Dependencies

| Constraint | Impact |
|------------|--------|
| **No CommonJS Support** | Legacy CommonJS (`require()`) syntax is not supported; all imports must use ESM syntax |
| **Node.js Version Lock** | Minimum Node.js 20.0.0 LTS required for native ES Module support and TLS 1.3 capabilities |
| **Runtime Only** | No transpilation or build step—JavaScript runs directly via Node.js |

### 3.2.2 Runtime Environment: Node.js

| Attribute | Specification |
|-----------|---------------|
| **Minimum Version** | ≥20.0.0 |
| **Release Channel** | LTS (Long Term Support) |
| **Package Manager** | npm ≥10.0.0 |

#### Version Selection Rationale

Node.js 20.0.0 LTS was selected as the minimum version for the following technical capabilities:

| Feature | Node.js 20+ Requirement |
|---------|-------------------------|
| **Native ES Modules** | Full support for `import`/`export` without experimental flags |
| **TLS 1.3 Support** | Required for modern cipher suite configuration |
| **V8 Engine** | Performance improvements and security patches |
| **LTS Stability** | Enterprise-grade stability with extended security updates |
| **Experimental VM Modules** | Required for Jest ES Module testing |

---

## 3.3 FRAMEWORKS & LIBRARIES

### 3.3.1 Core Framework: Express.js

| Attribute | Value |
|-----------|-------|
| **Package** | `express` |
| **Version** | ^4.21.0 |
| **Registry** | npm |
| **License** | MIT |

Express.js serves as the foundational HTTP server framework, providing the middleware architecture upon which all security controls are built.

#### Selection Justification

| Criterion | Rationale |
|-----------|-----------|
| **Industry Standard** | Express.js is the most widely adopted Node.js web framework with 68.4k+ GitHub stars and 57.8M+ weekly npm downloads |
| **Middleware Architecture** | First-class middleware support enables clean separation of security concerns |
| **Minimal Footprint** | Unopinionated design allows precise control over security configurations |
| **Ecosystem Compatibility** | Extensive middleware ecosystem including helmet, cors, and express-validator |
| **Security Track Record** | Active security maintenance with timely CVE patches |

#### Security Considerations

Express.js 4.21.0 addresses multiple security vulnerabilities identified in earlier versions:

| CVE | Severity | Description | Mitigation |
|-----|----------|-------------|------------|
| CVE-2024-45590 | High | ReDoS in body-parser | Fixed in body-parser ≥1.20.3 |
| CVE-2024-43796 | Moderate | Untrusted code execution in response.redirect() | Fixed in Express ≥4.20.0 |
| CVE-2024-43799 | Moderate | Template injection in send module | Fixed in send ≥0.19.0 |
| CVE-2024-43800 | Moderate | Template injection in serve-static | Fixed in serve-static ≥1.16.0 |

#### Compatibility Requirements

| Dependency | Minimum Version | Purpose |
|------------|-----------------|---------|
| Node.js | ≥18.0.0 | Runtime environment |
| body-parser | ≥1.20.3 | Request body parsing (bundled) |
| cookie | ≥0.7.0 | Cookie handling (transitive) |

### 3.3.2 Security Middleware Stack

The security middleware stack implements defense-in-depth protection following OWASP guidelines. Each library serves a specific security function and is loaded in a deliberate execution order.

```mermaid
flowchart LR
    Request["Incoming Request"]
    Response["Response"]
    
    subgraph MiddlewareOrder["Middleware Execution Order"]
        M1["1. Trust Proxy"]
        M2["2. Rate Limiting"]
        M3["3. CORS"]
        M4["4. Helmet"]
        M5["5. Body Parsing"]
        M6["6. Routes"]
        M7["7. Error Handler"]
    end
    
    Request --> M1
    M1 --> M2
    M2 --> M3
    M3 --> M4
    M4 --> M5
    M5 --> M6
    M6 --> M7
    M7 --> Response
```

#### helmet v8.1.0 — HTTP Security Headers

| Attribute | Value |
|-----------|-------|
| **Package** | `helmet` |
| **Version** | ^8.1.0 |
| **Middleware Position** | #4 (after CORS) |
| **Purpose** | HTTP security header management |

Helmet automatically configures 10+ security headers to protect against common web vulnerabilities:

| Header | Default Value | Protection |
|--------|---------------|------------|
| Content-Security-Policy | Environment-specific | XSS, data injection attacks |
| Strict-Transport-Security | max-age=31536000; includeSubDomains; preload | HTTPS enforcement |
| X-Frame-Options | SAMEORIGIN | Clickjacking |
| X-Content-Type-Options | nosniff | MIME sniffing attacks |
| Referrer-Policy | no-referrer | Information leakage |
| X-XSS-Protection | 0 (disabled) | Modern best practice—deprecated header |
| Cross-Origin-Opener-Policy | same-origin | Process isolation |
| Cross-Origin-Resource-Policy | same-origin | Cross-origin resource loading |
| Origin-Agent-Cluster | ?1 | Origin-based process isolation |
| X-DNS-Prefetch-Control | off | DNS prefetch prevention |
| X-Permitted-Cross-Domain-Policies | none | Flash/PDF cross-domain blocking |

**Justification:** Helmet is recommended in the official Express.js security best practices documentation and provides comprehensive header management with minimal configuration overhead.

#### cors v2.8.5 — Cross-Origin Resource Sharing

| Attribute | Value |
|-----------|-------|
| **Package** | `cors` |
| **Version** | ^2.8.5 |
| **Middleware Position** | #3 (before Helmet) |
| **Purpose** | Cross-origin request control |

| Configuration | Value |
|---------------|-------|
| Origin Validation | Dynamic whitelist function |
| Credentials Support | Enabled |
| Allowed Methods | GET, POST, PUT, DELETE, PATCH |
| Allowed Headers | Content-Type, Authorization |
| Preflight Cache | 86,400 seconds (24 hours) |
| Options Success Status | 200 |

**Development Origins (Default):**
- `http://localhost:3000` — React default
- `http://localhost:5173` — Vite default
- `http://localhost:5174` — Vite alternative
- `http://localhost:8080` — Common development port
- `http://127.0.0.1:*` variants

**Justification:** The cors middleware provides fine-grained control over cross-origin requests with support for dynamic origin validation, essential for environment-specific configuration.

#### express-rate-limit v8.2.1 — Request Throttling

| Attribute | Value |
|-----------|-------|
| **Package** | `express-rate-limit` |
| **Version** | ^8.2.1 |
| **Middleware Position** | #2 (first security gate) |
| **Purpose** | DoS/brute-force protection |

| Rate Limit Profile | Production | Development | Window |
|-------------------|------------|-------------|--------|
| **General** | 100 requests | 1,000 requests | 15 min (prod) / 1 min (dev) |
| **Auth** | 5 requests | 50 requests | 15 minutes |
| **Public** | 30 requests | 300 requests | 1 minute |

| Response Header | Description |
|-----------------|-------------|
| RateLimit-Limit | Maximum requests allowed in window |
| RateLimit-Remaining | Remaining requests in current window |
| RateLimit-Reset | Window reset timestamp (Unix epoch) |

**Justification:** IP-based rate limiting is the first line of defense against denial-of-service attacks. The draft-8 standard headers provide client-friendly quota information.

#### express-validator v7.3.1 — Input Validation & Sanitization

| Attribute | Value |
|-----------|-------|
| **Package** | `express-validator` |
| **Version** | ^7.3.1 |
| **Middleware Position** | Route-level (per-endpoint) |
| **Purpose** | Injection attack prevention |

| Validator | Purpose |
|-----------|---------|
| `validateString` | String length and format validation |
| `validateEmail` | Email normalization and domain validation |
| `validateInteger` | Numeric range validation |
| `validateBoolean` | Boolean coercion and validation |
| `validateId` | UUID, MongoDB ObjectId, Integer ID validation |

| Sanitizer | Purpose |
|-----------|---------|
| `sanitizeString` | Trim whitespace, escape HTML entities |
| `sanitizeHtml` | Strip scripts, protocols, and dangerous tags |
| `sanitizeArray` | Per-item validation rules for arrays |

**Justification:** Server-side input validation is essential for preventing SQL injection, XSS, and command injection attacks. The express-validator library provides a declarative, chainable API for building validation pipelines.

---

## 3.4 OPEN SOURCE DEPENDENCIES

### 3.4.1 Runtime Dependencies

All runtime dependencies are sourced from the npm public registry with semantic versioning constraints:

| Package | Version | License | Weekly Downloads | Purpose |
|---------|---------|---------|------------------|---------|
| `express` | ^4.21.0 | MIT | 57.8M+ | HTTP server framework |
| `helmet` | ^8.1.0 | MIT | 3.4M+ | Security headers middleware |
| `cors` | ^2.8.5 | MIT | 8.5M+ | CORS protection middleware |
| `express-rate-limit` | ^8.2.1 | MIT | 1.2M+ | Request throttling |
| `express-validator` | ^7.3.1 | MIT | 1.8M+ | Input validation/sanitization |

**Total Runtime Dependencies:** 5 direct packages

### 3.4.2 Development Dependencies

| Package | Version | License | Purpose |
|---------|---------|---------|---------|
| `jest` | ^29.7.0 | MIT | Testing framework |
| `supertest` | ^7.0.0 | MIT | HTTP assertion testing |
| `nodemon` | ^3.1.0 | MIT | Development auto-reload |

**Total Development Dependencies:** 3 direct packages

### 3.4.3 Dependency Security Posture

| Metric | Status |
|--------|--------|
| **npm audit** | 0 vulnerabilities (clean) |
| **Outdated Packages** | None critical |
| **License Compliance** | All MIT licensed |
| **Supply Chain** | Public npm registry only |

### 3.4.4 Version Management Strategy

| Strategy | Implementation |
|----------|----------------|
| **Semantic Versioning** | Caret (`^`) notation for minor/patch updates |
| **Lock File** | `package-lock.json` ensures reproducible installs |
| **Audit Frequency** | Run `npm audit` before each release |
| **Update Cadence** | Monthly review of dependency updates |

---

## 3.5 THIRD-PARTY SERVICES

### 3.5.1 Service Integration Status

As a test project for Backprop integration, the secure-express-api deliberately excludes external service dependencies to maintain a focused scope on security middleware demonstration:

| Service Category | Status | Rationale |
|-----------------|--------|-----------|
| External APIs | **Not Implemented** | Outside test project scope |
| Authentication Services | **Not Implemented** | Outside security middleware focus |
| Monitoring/APM | **Not Implemented** | Infrastructure concern for production |
| Cloud Services | **Not Implemented** | Deployment automation out of scope |
| Logging Services | **Not Implemented** | Local console logging only |
| Secrets Management | **Not Implemented** | Environment variables used directly |

### 3.5.2 Future Integration Points

While not currently implemented, the architecture supports integration with the following service categories:

| Service Type | Recommended Integration | Implementation Approach |
|--------------|-------------------------|------------------------|
| Identity Provider | Auth0, Okta, Keycloak | passport.js middleware |
| APM/Monitoring | Datadog, New Relic, AppSignal | Express middleware integration |
| Logging | Winston + Datadog, Pino + ELK | Structured logging middleware |
| Rate Limit Store | Redis | `express-rate-limit` Redis store |
| Secrets Management | HashiCorp Vault, AWS Secrets Manager | Environment variable injection |

---

## 3.6 DATABASES & STORAGE

### 3.6.1 Data Persistence Status

The secure-express-api operates as a **stateless API** with no database connectivity by design:

| Storage Type | Status | Rationale |
|--------------|--------|-----------|
| Primary Database | **Not Implemented** | No business data requirements |
| Caching Layer | **Not Implemented** | Stateless operation |
| Session Storage | **Not Implemented** | No authentication layer |
| File Storage | **Not Implemented** | API-only scope |

### 3.6.2 In-Memory State

The only state maintained by the application is the rate limiting counter, stored in-memory:

| Component | Storage Type | Persistence | Scalability Impact |
|-----------|--------------|-------------|-------------------|
| Rate Limit Counters | In-memory Map | Non-persistent | Single-process only |

**Constraint:** In-memory rate limiting prevents horizontal scaling across multiple Node.js processes. A Redis-backed store would be required for distributed deployments.

### 3.6.3 Future Database Considerations

Should database connectivity be added in future phases, the following technologies would align with the existing stack:

| Use Case | Recommended Technology | Justification |
|----------|------------------------|---------------|
| Document Storage | MongoDB | JavaScript-native BSON, flexible schemas |
| Relational Data | PostgreSQL | ACID compliance, strong Node.js drivers |
| Caching | Redis | Industry standard, native rate-limit support |
| Search | Elasticsearch | Full-text search capabilities |

---

## 3.7 DEVELOPMENT & DEPLOYMENT

### 3.7.1 Development Tools

#### npm Package Manager

| Attribute | Specification |
|-----------|---------------|
| **Minimum Version** | ≥10.0.0 |
| **Lock File** | `package-lock.json` |
| **Registry** | https://registry.npmjs.org |

#### npm Scripts

| Script | Command | Purpose |
|--------|---------|---------|
| `start` | `node src/index.js` | Production server startup |
| `dev` | `nodemon src/index.js` | Development server with hot reload |
| `test` | `NODE_OPTIONS='--experimental-vm-modules' jest` | Run all tests |
| `test:security` | `NODE_OPTIONS='--experimental-vm-modules' jest tests/security` | Security tests only |

#### Development Server: Nodemon

| Attribute | Value |
|-----------|-------|
| **Package** | `nodemon` ^3.1.0 |
| **Purpose** | Automatic server restart on file changes |
| **Watch Paths** | `src/**/*.js` |

### 3.7.2 Testing Framework

#### Jest Configuration

| Setting | Value |
|---------|-------|
| **Version** | ^29.7.0 |
| **Test Environment** | `node` |
| **Module System** | Native ES Modules |
| **Transform** | None (no transpilation) |
| **Test Patterns** | `**/tests/**/*.test.js`, `**/__tests__/**/*.js` |
| **Timeout** | 10,000ms |
| **Coverage Targets** | `src/**/*.js` (excluding `src/index.js`) |

#### Supertest Integration

| Attribute | Value |
|-----------|-------|
| **Package** | `supertest` ^7.0.0 |
| **Purpose** | HTTP endpoint testing |
| **Integration** | Direct Express app injection |

#### Test Coverage Metrics

| Metric | Status |
|--------|--------|
| **Total Tests** | 140 |
| **Passing Tests** | 140 (100%) |
| **Security Tests** | CORS, Headers, Rate Limiting, Validation |

### 3.7.3 Build System

The secure-express-api requires **no build step**:

| Aspect | Approach |
|--------|----------|
| **Transpilation** | None—native ES Modules run directly |
| **Bundling** | None—server-side application |
| **Minification** | None—not applicable for Node.js |
| **Type Checking** | None—pure JavaScript (no TypeScript) |

### 3.7.4 Containerization & CI/CD

| Component | Current Status | Future Phase |
|-----------|----------------|--------------|
| **Docker** | Not Implemented | Phase 3 |
| **CI/CD Pipeline** | Not Implemented | Phase 2 (est. 5.8 hours) |
| **Infrastructure as Code** | Not Implemented | Out of scope |
| **Container Registry** | Not Implemented | Phase 3 |

### 3.7.5 Environment Configuration

| Variable | Development | Production | Purpose |
|----------|-------------|------------|---------|
| `NODE_ENV` | development | production | Environment mode |
| `PORT` | 3000 | 80 | HTTP port |
| `HTTPS_PORT` | 3443 | 443 | HTTPS port |
| `RATE_LIMIT_WINDOW_MS` | 60000 | 900000 | Rate limit window (ms) |
| `RATE_LIMIT_MAX` | 1000 | 100 | Max requests per window |
| `TRUST_PROXY` | false | true | Reverse proxy support |
| `SSL_KEY_PATH` | ./certificates/key.pem | /etc/ssl/private/server.key | TLS private key |
| `SSL_CERT_PATH` | ./certificates/cert.pem | /etc/ssl/certs/server.crt | TLS certificate |
| `CORS_ALLOWED_ORIGINS` | localhost variants | Production domains | CORS whitelist |

---

## 3.8 TRANSPORT SECURITY (HTTPS/TLS)

### 3.8.1 TLS Configuration

| Setting | Value |
|---------|-------|
| **Minimum TLS Version** | TLSv1.2 |
| **Maximum TLS Version** | TLSv1.3 |
| **Cipher Suite** | Mozilla "intermediate" profile |
| **Cipher Order** | Server preference (`honorCipherOrder: true`) |
| **Certificate Format** | PEM |

### 3.8.2 Supported Cipher Suites

The Mozilla "intermediate" cipher suite profile provides compatibility with modern clients while maintaining strong security:

| Cipher Suite | Key Exchange | Encryption | MAC |
|--------------|--------------|------------|-----|
| ECDHE-ECDSA-AES128-GCM-SHA256 | ECDHE | AES-128-GCM | SHA-256 |
| ECDHE-RSA-AES128-GCM-SHA256 | ECDHE | AES-128-GCM | SHA-256 |
| ECDHE-ECDSA-AES256-GCM-SHA384 | ECDHE | AES-256-GCM | SHA-384 |
| ECDHE-RSA-AES256-GCM-SHA384 | ECDHE | AES-256-GCM | SHA-384 |
| ECDHE-ECDSA-CHACHA20-POLY1305 | ECDHE | ChaCha20-Poly1305 | Poly1305 |
| ECDHE-RSA-CHACHA20-POLY1305 | ECDHE | ChaCha20-Poly1305 | Poly1305 |
| DHE-RSA-AES128-GCM-SHA256 | DHE | AES-128-GCM | SHA-256 |
| DHE-RSA-AES256-GCM-SHA384 | DHE | AES-256-GCM | SHA-384 |

### 3.8.3 Certificate Management

| Environment | Key Path | Certificate Path |
|-------------|----------|------------------|
| Development | `./certificates/key.pem` | `./certificates/cert.pem` |
| Production | `/etc/ssl/private/server.key` | `/etc/ssl/certs/server.crt` |

**Constraints:**
- Only PEM format certificates are supported (no PKCS#12/PFX)
- Certificate files must be readable by the Node.js process
- HTTPS gracefully falls back to HTTP-only when certificates are unavailable

---

## 3.9 TECHNICAL CONSTRAINTS SUMMARY

| Constraint | Impact | Workaround |
|------------|--------|------------|
| **ES Modules Only** | No CommonJS (`require()`) support | Use `import`/`export` syntax exclusively |
| **Node.js ≥20.0.0** | Incompatible with older Node.js versions | Upgrade runtime or use older dependency versions |
| **In-Memory Rate Limiting** | Single-process deployment only | Implement Redis store for horizontal scaling |
| **PEM Certificate Format** | No PKCS#12/PFX support | Convert certificates to PEM format |
| **No Authentication** | Cannot protect routes by identity | Add passport.js or similar auth middleware |
| **No Database** | Stateless operation only | Add database connectivity as needed |
| **Single Thread** | I/O bound by event loop | Use PM2 cluster mode for CPU parallelism |

---

## 3.10 TECHNOLOGY STACK DIAGRAM

```mermaid
flowchart TB
    subgraph ClientLayer["Client Layer"]
        Browser["Web Browser"]
        API["API Client"]
    end

    subgraph TransportLayer["Transport Layer"]
        HTTPS["HTTPS TLS 1.2 to 1.3"]
        HTTP["HTTP Development"]
    end

    subgraph ApplicationLayer["Application Layer - Node.js 20 LTS"]
        ESModules["ES Modules"]
        subgraph ExpressApp["Express.js 4.21"]
            TrustProxy["Trust Proxy"]
            RateLimiter["express-rate-limit"]
            CORSMiddleware["cors"]
            HelmetMiddleware["helmet"]
            BodyParser["Body Parser"]
            Validator["express-validator"]
            Routes["Route Handlers"]
            ErrorHandler["Error Handler"]
        end
    end

    subgraph DevLayer["Development Layer"]
        Jest["Jest"]
        Supertest["Supertest"]
        Nodemon["Nodemon"]
        NPM["npm 10"]
    end

    Browser --> HTTPS
    API --> HTTPS
    Browser --> HTTP
    API --> HTTP
    HTTPS --> TrustProxy
    HTTP --> TrustProxy
    TrustProxy --> RateLimiter
    RateLimiter --> CORSMiddleware
    CORSMiddleware --> HelmetMiddleware
    HelmetMiddleware --> BodyParser
    BodyParser --> Validator
    Validator --> Routes
    Routes --> ErrorHandler

    NPM --> ApplicationLayer
    Jest --> Supertest
    Supertest --> ExpressApp
    Nodemon --> ApplicationLayer
```

---

#### References

The following files and resources were examined to compile this Technology Stack section:

#### Source Files

- `package.json` — Dependency versions, npm scripts, engine requirements, and module configuration
- `.env.example` — Environment variable documentation and security configuration
- `jest.config.js` — Test framework configuration and ES Module settings
- `README.md` — Feature documentation, prerequisites, and usage instructions
- `src/index.js` — Main entry point, middleware stack ordering, and server lifecycle
- `src/config/ssl.config.js` — TLS/SSL configuration and cipher suite definitions
- `src/config/cors.config.js` — CORS configuration and origin validation logic
- `src/config/helmet.config.js` — Security headers configuration
- `src/config/rateLimit.config.js` — Rate limiting profile configurations
- `src/middleware/validator.js` — Input validation and sanitization middleware
- `src/middleware/rateLimiter.js` — Rate limiter middleware exports
- `src/middleware/errorHandler.js` — Centralized error handling middleware

#### Technical Specification Sections

- Section 1.1 Executive Summary — Project overview and stakeholder context
- Section 1.3 Scope — In-scope elements and technical requirements
- Section 2.1 Feature Catalog — Feature implementations and dependencies
- Section 2.4 Implementation Considerations — Technical constraints and performance requirements
- Section 2.6 Assumptions and Constraints — Deployment assumptions and limitations

#### External References

- [Express.js Official Documentation](https://expressjs.com/) — Framework documentation and security best practices
- [Helmet.js Documentation](https://helmetjs.github.io/) — Security headers middleware configuration
- [npm Registry](https://www.npmjs.com/) — Package version and download statistics
- [OWASP Node.js Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Nodejs_Security_Cheat_Sheet.html) — Security guidelines

# 4. Process Flowchart

## 4.1 OVERVIEW

### 4.1.1 Purpose and Scope

This section provides comprehensive process flowcharts that document the secure-express-api's core workflows, decision points, and system interactions. As a test project for Backprop integration, the system implements a security-first middleware pipeline where each request traverses multiple security layers before reaching route handlers.

The flowcharts presented here serve as the authoritative reference for understanding:

- **Request Processing Pipeline** — The sequential flow through security middleware
- **Decision Logic** — Conditional processing at each security checkpoint
- **Error Handling Paths** — Recovery and response mechanisms for failure scenarios
- **State Transitions** — Server lifecycle and request state management
- **Integration Workflows** — Health probe interactions and TLS certificate handling

### 4.1.2 System Context Diagram

The following diagram illustrates the high-level system context, showing external actors and their interaction points with the secure-express-api.

```mermaid
flowchart TB
    subgraph ExternalActors["External Actors"]
        Client["HTTP HTTPS Client"]
        Browser["Browser Application"]
        K8s["Kubernetes Orchestrator"]
        LB["Load Balancer - Reverse Proxy"]
    end
    subgraph SecureAPI["secure-express-api"]
        HTTP["HTTP Server Port 3000"]
        HTTPS["HTTPS Server Port 3443"]
        Pipeline["Security Middleware Pipeline"]
        Routes["API Routes"]
    end
    Client --> HTTP
    Client --> HTTPS
    Browser --> LB
    LB --> HTTP
    K8s --> HTTP
    HTTP --> Pipeline
    HTTPS --> Pipeline
    Pipeline --> Routes
```

### 4.1.3 Process Classification

| Process Category | Description | Diagrams Included |
|-----------------|-------------|-------------------|
| Core Request Flow | Main middleware pipeline execution | 4.2.1, 4.2.2 |
| Security Decision | Rate limiting, CORS, validation decisions | 4.3.1, 4.3.2, 4.3.3 |
| Server Lifecycle | Startup, shutdown, signal handling | 4.4.1, 4.4.2 |
| Error Management | Error classification and response | 4.5.1, 4.5.2 |
| Health Operations | Probe endpoints and readiness checks | 4.6.1 |

---

## 4.2 CORE BUSINESS PROCESSES

### 4.2.1 High-Level Request Processing Pipeline

The secure-express-api processes every incoming request through a strictly ordered security middleware pipeline. This design ensures that security controls are applied consistently before any business logic execution.

```mermaid
flowchart TD
    Start(("Request Received")) --> TP{"Trust Proxy Enabled?"}
    
    TP -->|Yes| ExtractIP["Extract Client IP from X-Forwarded-For"]
    TP -->|No| DirectIP["Use Direct Connection IP"]
    
    ExtractIP --> RL["Rate Limiter Middleware"]
    DirectIP --> RL
    
    RL --> RLCheck{"Rate Limit Exceeded?"}
    RLCheck -->|Yes| RL429["Return 429 Too Many Requests"]
    RLCheck -->|No| CORS["CORS Middleware"]
    
    CORS --> CORSCheck{"Origin Allowed?"}
    CORSCheck -->|No| CORS403["Return 403 CORS Error"]
    CORSCheck -->|Yes| Helmet["Security Headers Middleware via Helmet"]
    
    Helmet --> AddHeaders["Inject Security Headers"]
    AddHeaders --> Body["Body Parser JSON and URL Encoded"]
    
    Body --> BodyCheck{"Body Size Within Limit?"}
    BodyCheck -->|No| Body413["Return 413 Payload Too Large"]
    BodyCheck -->|Yes| Router["API Router"]
    
    Router --> RouteMatch{"Route Exists?"}
    RouteMatch -->|No| NotFound["Not Found Handler"]
    RouteMatch -->|Yes| RouteHandler["Execute Route Handler"]
    
    NotFound --> ErrHandler["Error Handler Middleware"]
    RouteHandler --> Success{"Handler Success?"}
    Success -->|No| ErrHandler
    Success -->|Yes| Response["Send Response to Client"]
    
    ErrHandler --> ErrorResponse["Send Error Response"]
    
    RL429 --> EndReq(("Request Complete"))
    CORS403 --> EndReq
    Body413 --> EndReq
    Response --> EndReq
    ErrorResponse --> EndReq
```

**Middleware Execution Order:**

| Position | Middleware | Purpose | Performance Target |
|----------|------------|---------|-------------------|
| 1 | Trust Proxy | Client IP resolution | < 0.1ms |
| 2 | Rate Limiter | DoS protection gate | < 1ms |
| 3 | CORS | Origin validation | < 1ms |
| 4 | Helmet | Security header injection | < 1ms |
| 5 | Body Parser | Request body parsing | < 5ms |
| 6 | API Router | Route matching | < 1ms |
| 7 | Error Handler | Error response formatting | < 1ms |

### 4.2.2 Detailed Middleware Pipeline Sequence

The following sequence diagram illustrates the detailed interaction between middleware components during request processing.

```mermaid
sequenceDiagram
    participant C as Client
    participant TP as Trust Proxy
    participant RL as Rate Limiter
    participant CO as CORS
    participant HM as Helmet
    participant BP as Body Parser
    participant RT as Router
    participant EH as Error Handler
    
    C->>TP: HTTP Request
    Note over TP: Extract client IP from X-Forwarded-For
    
    TP->>RL: Request with Client IP
    Note over RL: Check request count against limit
    
    alt Rate Limit Exceeded
        RL-->>C: 429 Too Many Requests
    else Within Limits
        RL->>CO: Request with Rate Headers
        Note over CO: Validate Origin header against whitelist
        
        alt Origin Not Allowed
            CO-->>C: 403 CORS Error
        else Origin Allowed
            CO->>HM: Request with CORS Headers
            Note over HM: Inject security headers - CSP, HSTS, X-Frame-Options
            
            HM->>BP: Request with Security Headers
            Note over BP: Parse JSON or URL-encoded body - 100kb limit
            
            alt Body Too Large
                BP-->>C: 413 Payload Too Large
            else Valid Body
                BP->>RT: Parsed Request
                Note over RT: Match route and execute handler
                
                alt Route Handler Success
                    RT-->>C: 200 Response with Headers
                else Route Handler Error
                    RT->>EH: Error Object
                    Note over EH: Classify error and format response
                    EH-->>C: Error Response - 4xx or 5xx
                end
            end
        end
    end
```

---

## 4.3 SECURITY DECISION FLOWCHARTS

### 4.3.1 Rate Limiting Decision Flow

The rate limiting subsystem implements three distinct profiles (General, Auth, Public) with environment-aware thresholds. This flowchart details the complete decision logic for rate limit enforcement.

```mermaid
flowchart TD
    Start["Request Received"] --> ExtractIP["Extract Client IP from Request"]
    ExtractIP --> HealthCheck{"Is Health Endpoint?"}
    HealthCheck -->|"Yes"| Skip["Skip Rate Limiting"]
    HealthCheck -->|"No"| LocalCheck{"Is Localhost in Dev Mode?"}
    LocalCheck -->|"Yes"| Skip
    LocalCheck -->|"No"| WhitelistCheck{"IP in Whitelist?"}
    WhitelistCheck -->|"Yes"| Skip
    WhitelistCheck -->|"No"| SelectProfile["Select Rate Limit Profile Based on Route"]
    SelectProfile --> ProfileType{"Which Profile?"}
    ProfileType -->|"General"| GenLimit["Apply General Limits"]
    ProfileType -->|"Auth"| AuthLimit["Apply Auth Limits"]
    ProfileType -->|"Public"| PubLimit["Apply Public Limits"]
    GenLimit --> CheckCounter["Check Request Counter for IP and Window"]
    AuthLimit --> CheckCounter
    PubLimit --> CheckCounter
    CheckCounter --> CounterCheck{"Counter at or above Limit?"}
    CounterCheck -->|"Yes"| Exceeded["Rate Limit Exceeded"]
    CounterCheck -->|"No"| Increment["Increment Counter and Add Rate Headers"]
    Exceeded --> Build429["Build 429 Response"]
    Build429 --> SetRetry["Set Retry-After Header"]
    SetRetry --> Return429["Return 429 Response"]
    Increment --> Continue["Continue to Next Middleware"]
    Skip --> Continue
    Return429 --> EndReq["End"]
    Continue --> EndReq
```

**Rate Limit Skip Conditions:**

| Condition | Endpoints/IPs Affected |
|-----------|----------------------|
| Health Endpoints | `/health`, `/healthz`, `/ready` |
| Localhost (Dev) | `127.0.0.1`, `::1` |
| IP Whitelist | IPs in `RATE_LIMIT_WHITELIST` env var |

**429 Response Structure:**

```json
{
  "success": false,
  "message": "Too many requests, please try again later.",
  "error": "RATE_LIMIT_EXCEEDED",
  "type": "general|auth|public",
  "retryAfter": "<seconds_until_reset>",
  "limit": "<max_requests>",
  "remaining": 0,
  "resetTime": "<ISO8601_timestamp>"
}
```

### 4.3.2 CORS Validation Flow

The CORS middleware implements dynamic origin validation using a configurable whitelist with environment-specific behavior. This flowchart documents the complete origin validation decision tree.

```mermaid
flowchart TD
    Start([Incoming Request]) --> HasOrigin{Origin Header Present?}
    
    HasOrigin -->|No| AllowSameOrigin[Allow Request: Same-origin]
    
    HasOrigin -->|Yes| ExtractOrigin[Extract Origin Header Value]
    
    ExtractOrigin --> CheckWhitelist{Origin in Whitelist?}
    
    CheckWhitelist -->|Yes| AllowOrigin[Allow Origin: Set CORS Headers]
    
    CheckWhitelist -->|No| DevModeCheck{Development Mode?}
    
    DevModeCheck -->|Yes| LocalhostCheck{Matches Localhost Pattern?}
    DevModeCheck -->|No| RejectOrigin[Reject Origin: CORS Error]
    
    LocalhostCheck -->|Yes| AllowOrigin
    LocalhostCheck -->|No| RejectOrigin
    
    AllowOrigin --> SetHeaders[Set CORS Headers]
    SetHeaders --> CredCheck[Set Allow Credentials Header]
    CredCheck --> MethodCheck{Is Preflight OPTIONS?}
    
    MethodCheck -->|Yes| SetPreflight[Set Preflight Headers]
    MethodCheck -->|No| Continue[Continue to Next Middleware]
    
    SetPreflight --> Return200[Return 200 OK]
    
    RejectOrigin --> BuildError[Build CORS Error]
    BuildError --> Return403[Return 403 Forbidden]
    
    AllowSameOrigin --> Continue
    
    Return200 --> EndReq([End])
    Return403 --> EndReq
    Continue --> EndReq
```

**CORS Headers Applied:**

| Header | Value | Condition |
|--------|-------|-----------|
| Access-Control-Allow-Origin | `<origin>` | Always on valid origin |
| Access-Control-Allow-Credentials | `true` | Always |
| Access-Control-Allow-Methods | `GET,POST,PUT,DELETE,PATCH` | Preflight only |
| Access-Control-Allow-Headers | `Content-Type,Authorization` | Preflight only |
| Access-Control-Max-Age | `86400` (24 hours) | Preflight only |

**Localhost Validation Pattern (Development Mode):**

```
/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/
```

### 4.3.3 Input Validation Flow

The input validation middleware processes request data through validation chains and sanitizers before allowing route handler execution.

```mermaid
flowchart TD
    Start(("Route Handler")) --> HasValidation{"Validation Chains Defined?"}
    
    HasValidation -->|No| PassThrough["Pass to Route Handler"]
    
    HasValidation -->|Yes| RunChains["Execute Validation Chains"]
    
    RunChains --> ChainTypes["Apply Validators"]
    
    ChainTypes --> RunSanitizers["Execute Sanitizers"]
    
    RunSanitizers --> CallValidateReq["Call validateRequest Middleware"]
    
    CallValidateReq --> CheckResult["Check validationResult"]
    
    CheckResult --> HasErrors{"Validation Errors?"}
    
    HasErrors -->|Yes| BuildErrors["Build Error Array"]
    BuildErrors --> Format400["Format 400 Response"]
    
    Format400 --> ErrorResponse["Return Validation Error with Field Details"]
    
    HasErrors -->|No| ExtractData["Extract Matched Data via matchedData"]
    ExtractData --> AttachData["Attach to req.validatedData"]
    AttachData --> Continue["Continue to Route Handler"]
    
    PassThrough --> EndReq((End))
    ErrorResponse --> EndReq
    Continue --> EndReq
```

**Validation Error Response Format:**

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "<field_name>",
      "message": "<validation_error_message>",
      "value": "<submitted_value>",
      "location": "body|query|param"
    }
  ]
}
```

**Available Validators and Options:**

| Validator | Parameters | Purpose |
|-----------|------------|---------|
| `validateString` | `field, {min, max, optional, message}` | String length validation |
| `validateEmail` | `field, {optional, message}` | RFC 5322 email format |
| `validateInteger` | `field, {min, max, optional, message}` | Numeric range validation |
| `validateBoolean` | `field, {optional, message}` | Boolean type validation |
| `validateId` | `paramName, {format, message}` | ID format (uuid, mongodb, int) |

---

## 4.4 SERVER LIFECYCLE WORKFLOWS

### 4.4.1 Server Startup Sequence

The server initialization process implements conditional HTTPS support with graceful fallback to HTTP-only mode when SSL certificates are unavailable.

```mermaid
flowchart TD
    Start(("Application Start")) --> CheckEnv{"Running as Main Module?"}
    
    CheckEnv -->|No| Export["Export App for Testing"]
    
    CheckEnv -->|Yes| TestModeCheck{"NODE_ENV equals test?"}
    TestModeCheck -->|Yes| Export
    
    TestModeCheck -->|No| AutoStartCheck{"NO_AUTO_START equals true?"}
    AutoStartCheck -->|Yes| Export
    
    AutoStartCheck -->|No| LogBanner["Log Startup Banner"]
    
    LogBanner --> CreateApp["Create Express Application"]
    
    CreateApp --> LoadConfig["Load Configuration from Environment"]
    
    LoadConfig --> SetupMiddleware["Setup Middleware Pipeline"]
    
    SetupMiddleware --> StartHTTP["Start HTTP Server on PORT, default 3000"]
    
    StartHTTP --> HTTPSuccess{"HTTP Bind Success?"}
    
    HTTPSuccess -->|No| HTTPError["Log HTTP Bind Error, Exit Process"]
    
    HTTPSuccess -->|Yes| CheckSSL{"SSL Credentials Available?"}
    
    CheckSSL -->|No| HTTPOnly["Continue HTTP Only, Log Warning"]
    
    CheckSSL -->|Yes| LoadCerts["Load SSL Certificates from PEM Files"]
    
    LoadCerts --> ValidatePEM{"Valid PEM Format?"}
    
    ValidatePEM -->|No| HTTPOnly
    
    ValidatePEM -->|Yes| StartHTTPS["Start HTTPS Server on SSL_PORT, default 3443"]
    
    StartHTTPS --> HTTPSSuccess{"HTTPS Bind Success?"}
    
    HTTPSSuccess -->|No| LogHTTPSError["Log HTTPS Error, Continue HTTP Only"]
    HTTPSSuccess -->|Yes| DualMode["Dual HTTP and HTTPS Mode Active"]
    
    HTTPOnly --> LogConfig["Log Configuration Summary"]
    LogHTTPSError --> LogConfig
    DualMode --> LogConfig
    
    LogConfig --> SetupSignals["Setup Signal Handlers: SIGTERM, SIGINT"]
    
    SetupSignals --> Ready["Server Ready, Accepting Connections"]
    
    HTTPError --> EndReq(("Exit"))
    Export --> EndReq
    Ready --> EndReq
```

**Environment Variables for Startup:**

| Variable | Default (Dev) | Default (Prod) | Purpose |
|----------|--------------|----------------|---------|
| `PORT` | 3000 | 3000 | HTTP server port |
| `SSL_PORT` | 3443 | 3443 | HTTPS server port |
| `SSL_KEY_PATH` | `./certificates/dev-key.pem` | `/etc/ssl/private/server.key` | TLS private key |
| `SSL_CERT_PATH` | `./certificates/dev-cert.pem` | `/etc/ssl/certs/server.crt` | TLS certificate |
| `NODE_ENV` | development | production | Environment mode |
| `TRUST_PROXY` | false | true | Proxy trust setting |

### 4.4.2 Graceful Shutdown Sequence

The server implements graceful shutdown to ensure in-flight requests complete before process termination.

```mermaid
flowchart TD
    Start((Signal Received)) --> SignalType{Signal Type?}
    
    SignalType -->|SIGTERM| LogSIGTERM["Log: SIGTERM - Graceful shutdown initiated"]
    SignalType -->|SIGINT| LogSIGINT["Log: SIGINT - Graceful shutdown initiated"]
    SignalType -->|uncaughtException| LogUncaught["Log: Uncaught Exception - Emergency shutdown"]
    SignalType -->|unhandledRejection| LogRejection["Log: Unhandled Rejection - Warning only"]
    
    LogSIGTERM --> CheckHTTPS{HTTPS Server Running?}
    LogSIGINT --> CheckHTTPS
    LogUncaught --> CheckHTTPS
    
    LogRejection --> ContinueOps["Continue Operations - Recovery Possible"]
    
    CheckHTTPS -->|Yes| CloseHTTPS["Close HTTPS Server"]
    CheckHTTPS -->|No| CloseHTTP["Close HTTP Server"]
    
    CloseHTTPS --> WaitHTTPS["Wait for HTTPS Connections to Drain"]
    WaitHTTPS --> CloseHTTP
    
    CloseHTTP --> WaitHTTP["Wait for HTTP Connections to Drain"]
    
    WaitHTTP --> LogComplete["Log: Shutdown Complete"]
    
    LogComplete --> ExitCode{Exit Code?}
    
    ExitCode -->|Normal| Exit0["process.exit 0"]
    ExitCode -->|Error| Exit1["process.exit 1"]
    
    ContinueOps --> EndContinue((Continue))
    Exit0 --> EndExit((Exit))
    Exit1 --> EndExit
```

**Signal Handling Summary:**

| Signal | Action | Exit Code |
|--------|--------|-----------|
| SIGTERM | Graceful shutdown | 0 |
| SIGINT | Graceful shutdown | 0 |
| uncaughtException | Emergency shutdown | 1 |
| unhandledRejection | Log warning, continue | None |

---

## 4.5 ERROR HANDLING FLOWCHARTS

### 4.5.1 Error Classification and Response Flow

The centralized error handler classifies errors by type and generates appropriate responses while preventing information leakage in production.

```mermaid
flowchart TD
    Start((Error Thrown)) --> Capture["Error Handler Captures Error"]
    
    Capture --> ClassifyType{"Error Type?"}
    
    ClassifyType -->|"Has err.array"| ValidatorErr["express-validator Error"]
    ClassifyType -->|"Has err.errors"| ValidationErr["Validation Error Array"]
    ClassifyType -->|"Status 429"| RateLimitErr["Rate Limit Error"]
    ClassifyType -->|"Contains cors"| CORSErr["CORS Error"]
    ClassifyType -->|"isOperational"| OperationalErr["Operational Error"]
    ClassifyType -->|"HTTP Status"| HTTPErr["HTTP Status Error"]
    ClassifyType -->|"Other"| UnknownErr["Unknown Error"]
    
    ValidatorErr --> Set400V["Set Status 400: Extract Validation Details"]
    ValidationErr --> Set400["Set Status 400: Include Error Array"]
    RateLimitErr --> Set429["Set Status 429: Include Rate Info"]
    CORSErr --> Set403["Set Status 403: CORS Not Allowed"]
    OperationalErr --> SetOpStatus["Use err.statusCode or Default 500"]
    HTTPErr --> SetHTTPStatus["Set Appropriate HTTP Status"]
    UnknownErr --> Set500["Set Status 500: Internal Server Error"]
    
    Set400V --> BuildResponse["Build Error Response"]
    Set400 --> BuildResponse
    Set429 --> BuildResponse
    Set403 --> BuildResponse
    SetOpStatus --> BuildResponse
    SetHTTPStatus --> BuildResponse
    Set500 --> BuildResponse
    
    BuildResponse --> EnvCheck{"Production Environment?"}
    
    EnvCheck -->|"Yes"| SanitizeMsg["Sanitize Error Message: Remove Internal Details"]
    EnvCheck -->|"No"| IncludeStack["Include Stack Trace: Full Error Details"]
    
    SanitizeMsg --> Is5xx{"Status 500 or higher?"}
    Is5xx -->|"Yes"| GenericMsg["Use Generic Message: Internal server error"]
    Is5xx -->|"No"| SafeMsg["Use Sanitized Original Message"]
    
    GenericMsg --> FormatJSON["Format JSON Response"]
    SafeMsg --> FormatJSON
    IncludeStack --> FormatJSON
    
    FormatJSON --> LogError["Log Error to Stderr: JSON format"]
    
    LogError --> SendResponse["Send Error Response to Client"]
    
    SendResponse --> EndReq((End))
```

**Error Response Structure:**

```json
{
  "success": false,
  "message": "<sanitized_error_message>",
  "timestamp": "<ISO8601_timestamp>",
  "path": "<request_path>",
  "method": "<HTTP_method>"
}
```

### 4.5.2 Error Type Classification Matrix

| Error Type | HTTP Status | Detection Method | Response Behavior |
|------------|-------------|------------------|-------------------|
| Validation (express-validator) | 400 | `typeof err.array === 'function'` | Include field-level errors |
| Validation (array) | 400 | `Array.isArray(err.errors)` | Include error array |
| Rate Limit | 429 | `err.status === 429 || err.type === 'rate_limit'` | Include retry info |
| CORS | 403 | `err.message.toLowerCase().includes('cors')` | CORS not allowed message |
| Operational | `err.statusCode` | `err.isOperational === true` | Use error's status code |
| Not Found | 404 | Route not matched | Resource not found |
| Method Not Allowed | 405 | Invalid HTTP method | Method not allowed |
| Timeout | 408 | Request timeout | Request timed out |
| Conflict | 409 | Resource conflict | Resource conflict |
| Unprocessable | 422 | Semantic error | Unprocessable entity |
| Bad Gateway | 502 | Upstream error | Bad gateway |
| Service Unavailable | 503 | Service down | Service unavailable |
| Unknown | 500 | Default fallback | Internal server error |

---

## 4.6 HEALTH CHECK WORKFLOWS

### 4.6.1 Health Probe State Machine

The health check system provides Kubernetes-compatible probe endpoints for orchestration integration.

```mermaid
stateDiagram-v2
    [*] --> ServerStarting: Application Start
    ServerStarting --> HTTPBinding: Initialize HTTP Server
    HTTPBinding --> HealthEndpointsReady: HTTP Bind Success
    HTTPBinding --> StartupFailed: HTTP Bind Failed
    HealthEndpointsReady --> ProcessingRequests: Accept Connections
    
    ProcessingRequests --> HealthCheck: GET health
    ProcessingRequests --> ReadinessCheck: GET health ready
    ProcessingRequests --> LivenessCheck: GET health live
    ProcessingRequests --> InfoCheck: GET health info
    
    HealthCheck --> ProcessingRequests: Return 200 status
    
    ReadinessCheck --> CheckingDependencies: Evaluate Checks
    CheckingDependencies --> ReadyState: All Checks Pass
    CheckingDependencies --> NotReadyState: Any Check Fails
    ReadyState --> ProcessingRequests: Return 200
    NotReadyState --> ProcessingRequests: Return 503
    
    LivenessCheck --> ProcessingRequests: Return 200 uptime
    InfoCheck --> ProcessingRequests: Return 200 metadata
    
    ProcessingRequests --> ShuttingDown: Shutdown Signal
    ShuttingDown --> [*]: Exit
    StartupFailed --> [*]: Exit with error
```

### 4.6.2 Health Endpoint Detail Flow

```mermaid
flowchart TD
    Start(("Health Request")) --> RouteMatch{"Which Endpoint?"}
    
    RouteMatch -->|"/api/health"| BasicHealth["Basic Health Check"]
    RouteMatch -->|"/api/health/ready"| Readiness["Readiness Probe"]
    RouteMatch -->|"/api/health/live"| Liveness["Liveness Probe"]
    RouteMatch -->|"/api/health/info"| Info["Application Info"]
    
    BasicHealth --> BasicResp["Return 200 - status healthy, timestamp"]
    
    Readiness --> BuildChecks["Build Checks Map"]
    BuildChecks --> EvalServer["Evaluate Server Check - always ok"]
    EvalServer --> FutureChecks["Future DB, Cache Checks - placeholder"]
    FutureChecks --> AllPass{"All Checks = ok?"}
    AllPass -->|Yes| ReadyResp["Return 200 - status ready, checks"]
    AllPass -->|No| NotReadyResp["Return 503 - status not_ready, checks"]
    
    Liveness --> CalcUptime["Calculate Process Uptime"]
    CalcUptime --> LiveResp["Return 200 - status alive, uptime"]
    
    Info --> GatherMeta["Gather Application Metadata"]
    GatherMeta --> InfoResp["Return 200 - status, version, env, nodeVersion, uptime"]
    
    BasicResp --> EndReq((End))
    ReadyResp --> EndReq
    NotReadyResp --> EndReq
    LiveResp --> EndReq
    InfoResp --> EndReq
```

**Health Endpoint Response Summary:**

| Endpoint | Success Code | Failure Code | Response Fields |
|----------|-------------|--------------|-----------------|
| `GET /api/health` | 200 | - | `status`, `timestamp` |
| `GET /api/health/ready` | 200 | 503 | `status`, `timestamp`, `checks` |
| `GET /api/health/live` | 200 | - | `status`, `timestamp`, `uptime` |
| `GET /api/health/info` | 200 | - | `status`, `timestamp`, `version`, `environment`, `uptime`, `nodeVersion` |

---

## 4.7 STATE MANAGEMENT

### 4.7.1 Request-Level State Transitions

```mermaid
stateDiagram-v2
    state "Request Received" as RequestReceived
    state "IP Resolved - req.ip populated" as IPResolved
    state "Rate Limit Checked - req.rateLimit set" as RateLimitChecked
    state "CORS Validated - CORS headers added" as CORSValidated
    state "Headers Applied - Security headers injected" as HeadersApplied
    state "Body Parsed - req.body populated" as BodyParsed
    state "Route Matched" as RouteMatched
    state "Input Validated - req.validatedData populated" as InputValidated
    state "Handler Executed" as HandlerExecuted
    state "Response Sent" as ResponseSent
    state "Rate Limit Exceeded" as RateLimitExceeded
    state "CORS Blocked" as CORSBlocked
    state "Validation Failed" as ValidationFailed
    state "Error State" as ErrorState
    
    [*] --> RequestReceived: Incoming HTTP Request
    RequestReceived --> IPResolved: Trust Proxy Processing
    IPResolved --> RateLimitChecked: Rate Limiter Middleware
    RateLimitChecked --> CORSValidated: CORS Middleware
    CORSValidated --> HeadersApplied: Helmet Middleware
    HeadersApplied --> BodyParsed: Body Parser
    BodyParsed --> RouteMatched: Router
    RouteMatched --> InputValidated: Validation Middleware
    InputValidated --> HandlerExecuted: Route Handler
    HandlerExecuted --> ResponseSent: Send Response
    ResponseSent --> [*]
    
    RateLimitChecked --> RateLimitExceeded: Limit Hit
    RateLimitExceeded --> [*]: 429 Response
    
    CORSValidated --> CORSBlocked: Origin Denied
    CORSBlocked --> [*]: 403 Response
    
    InputValidated --> ValidationFailed: Invalid Data
    ValidationFailed --> [*]: 400 Response
    
    HandlerExecuted --> ErrorState: Exception Thrown
    ErrorState --> [*]: Error Response
```

### 4.7.2 Server-Level State

| State Variable | Type | Scope | Purpose |
|---------------|------|-------|---------|
| `servers.http` | `http.Server \| null` | Module | HTTP server instance reference |
| `servers.https` | `https.Server \| null` | Module | HTTPS server instance reference |
| `app` | `express.Application` | Module | Express application instance |

**State Persistence Notes:**

- **No persistent data layer** — This test project intentionally excludes database connectivity
- **In-memory rate limit counters** — Request counts are lost on server restart
- **Stateless API design** — Each request is independent; no session state maintained

---

## 4.8 INTEGRATION WORKFLOWS

### 4.8.1 SSL/TLS Certificate Loading Flow

```mermaid
flowchart TD
    Start(["SSL Config Requested"]) --> GetPaths["Get Certificate Paths from Environment"]
    
    GetPaths --> EnvCheck{"Environment Variables Set?"}
    
    EnvCheck -->|Yes| UseEnvPaths["Use Environment Paths"]
    EnvCheck -->|No| DefaultPaths{"Production Mode?"}
    
    DefaultPaths -->|Yes| ProdPaths["Use Production Defaults"]
    DefaultPaths -->|No| DevPaths["Use Development Defaults"]
    
    UseEnvPaths --> CheckExists["Check File Existence"]
    ProdPaths --> CheckExists
    DevPaths --> CheckExists
    
    CheckExists --> FilesExist{"Both Files Exist?"}
    
    FilesExist -->|No| NoCredentials["Return: No Credentials"]
    
    FilesExist -->|Yes| ReadFiles["Read Certificate Files"]
    
    ReadFiles --> ValidatePEM["Validate PEM Format"]
    
    ValidatePEM --> KeyValid{"Key Contains PRIVATE KEY Header?"}
    
    KeyValid -->|No| InvalidKey["Return: Invalid Key Format"]
    KeyValid -->|Yes| CertValid{"Cert Contains CERTIFICATE Header?"}
    
    CertValid -->|No| InvalidCert["Return: Invalid Cert Format"]
    CertValid -->|Yes| BuildConfig["Build TLS Configuration"]
    
    BuildConfig --> SetTLSVersion["Set TLS Versions: min v1.2, max v1.3"]
    SetTLSVersion --> SetCiphers["Set Cipher Suite: Mozilla intermediate"]
    SetCiphers --> ReturnConfig["Return SSL Configuration"]
    
    NoCredentials --> EndReq(["End"])
    InvalidKey --> EndReq
    InvalidCert --> EndReq
    ReturnConfig --> EndReq
```

### 4.8.2 Kubernetes Integration Sequence

```mermaid
sequenceDiagram
    participant K8s as Kubernetes
    participant LB as Load Balancer
    participant API as secure-express-api
    
    Note over K8s,API: Pod Startup Sequence
    
    K8s->>API: Create Pod
    API->>API: Initialize Express App
    API->>API: Setup Middleware Pipeline
    API->>API: Bind HTTP Server
    
    loop Readiness Probe (every 10s)
        K8s->>API: GET /api/health/ready
        alt All Checks Pass
            API-->>K8s: 200 OK ready
            K8s->>LB: Add to Endpoints
        else Any Check Fails
            API-->>K8s: 503 not ready
            K8s->>LB: Remove from Endpoints
        end
    end
    
    loop Liveness Probe (every 30s)
        K8s->>API: GET /api/health/live
        alt Server Responsive
            API-->>K8s: 200 OK alive
        else Server Unresponsive
            K8s->>K8s: Restart Pod
        end
    end
    
    Note over K8s,API: Normal Operation
    
    LB->>API: Client Requests
    API-->>LB: Responses
    
    Note over K8s,API: Graceful Shutdown
    
    K8s->>API: SIGTERM
    API->>API: Stop Accepting Connections
    API->>API: Drain Existing Connections
    API-->>K8s: Exit 0
```

---

## 4.9 TIMING AND SLA CONSIDERATIONS

### 4.9.1 Performance Targets by Operation

| Operation | Target Latency | SLA Threshold | Notes |
|-----------|---------------|---------------|-------|
| Rate limit check | < 1ms | 5ms | In-memory counter lookup |
| CORS validation | < 1ms | 5ms | Origin string comparison |
| Security header injection | < 1ms | 5ms | Static header application |
| Body parsing (JSON) | < 5ms | 20ms | Depends on payload size |
| Input validation | < 5ms | 25ms | Depends on chain complexity |
| Error processing | < 1ms | 5ms | Error classification + formatting |
| Health check response | < 10ms | 50ms | Minimal computation |
| Full request pipeline | < 20ms | 100ms | Total middleware overhead |
| Server startup | < 5s | 30s | Initialization + binding |
| Graceful shutdown | < 30s | 60s | Connection draining |

### 4.9.2 Rate Limit Windows

| Profile | Window Duration | Reset Behavior |
|---------|----------------|----------------|
| General (Production) | 15 minutes (900,000ms) | Counter resets after window |
| General (Development) | 1 minute (60,000ms) | Counter resets after window |
| Auth | 15 minutes (900,000ms) | Counter resets after window |
| Public | 1 minute (60,000ms) | Counter resets after window |

---

## 4.10 SUMMARY

This Process Flowchart section documents the complete request lifecycle, security decision logic, and system state management for the secure-express-api. The diagrams and workflows presented here serve as the authoritative reference for understanding how requests flow through the security middleware pipeline, how errors are classified and handled, and how the server manages its lifecycle.

**Key Takeaways:**

1. **Security-First Architecture** — Every request passes through rate limiting, CORS validation, and security header injection before reaching route handlers
2. **Fail-Safe Design** — The system gracefully degrades (HTTP-only mode) when SSL certificates are unavailable
3. **Environment Awareness** — Configuration adapts between development and production modes
4. **Kubernetes Compatibility** — Health probe endpoints enable seamless container orchestration integration
5. **Information Protection** — Error handling prevents sensitive details from leaking in production responses

---

#### References

- `src/index.js` — Main application entry point, middleware pipeline configuration, server initialization and shutdown logic
- `src/middleware/errorHandler.js` — Centralized error handling, error classification, response formatting
- `src/middleware/rateLimiter.js` — Rate limit profiles, skip conditions, 429 response generation
- `src/middleware/validator.js` — Validation chains, sanitizers, validation error formatting
- `src/routes/index.js` — API router structure, route mounting
- `src/routes/health.routes.js` — Health probe endpoints, readiness logic
- `src/config/cors.config.js` — Origin validation function, CORS options, whitelist configuration
- `src/config/rateLimit.config.js` — Rate limit profiles, environment-based thresholds, skip conditions
- `src/config/ssl.config.js` — TLS configuration, certificate loading, PEM validation
- `src/config/helmet.config.js` — Security header configuration
- `.env.example` — Environment variable documentation

# 5. System Architecture

## 5.1 HIGH-LEVEL ARCHITECTURE

### 5.1.1 System Overview

The secure-express-api implements a **Security-First Middleware Pipeline Architecture**, specifically designed as a reference implementation for Backprop integration testing. This architectural style prioritizes defense-in-depth security patterns where incoming HTTP requests traverse multiple security validation layers before reaching business logic handlers.

#### Architectural Style and Rationale

| Aspect | Description |
|--------|-------------|
| **Style** | Layered Middleware Pipeline |
| **Pattern** | Defense-in-Depth Security |
| **Paradigm** | Stateless Request-Response |
| **Module System** | ES Modules (ESM) |

The middleware pipeline architecture was selected for several key reasons:

1. **Sequential Security Enforcement**: Each request passes through ordered security gates, ensuring comprehensive validation before route handling
2. **Modularity**: Configuration modules remain decoupled from middleware implementations, enabling environment-specific policies
3. **Express.js Alignment**: The architecture leverages Express.js's native middleware chain execution model
4. **OWASP Compliance**: The layered approach implements OWASP defense-in-depth recommendations for web application security

#### Key Architectural Principles

- **Fail-Fast Security**: Rate limiting executes first, immediately blocking excessive requests before further processing
- **Environment Awareness**: All security configurations adapt based on `NODE_ENV` (development vs. production)
- **Graceful Degradation**: HTTPS falls back to HTTP-only when SSL certificates are unavailable
- **Zero External Dependencies**: No database, cache, or external service integrations by design (test project scope)
- **Centralized Error Handling**: Single error boundary captures and sanitizes all error responses

#### System Boundaries and Major Interfaces

```mermaid
flowchart TB
    subgraph ExternalSystems["External Systems"]
        Client["HTTP and HTTPS Clients"]
        Proxy["Reverse Proxy Load Balancer"]
        K8s["Kubernetes Orchestration"]
        Monitor["Monitoring Systems"]
    end
    
    subgraph SystemBoundary["secure-express-api Boundary"]
        subgraph EntryLayer["Entry Layer"]
            HTTP["HTTP Server Port 3000"]
            HTTPS["HTTPS Server Port 3443"]
        end
        
        subgraph SecurityLayer["Security Middleware Layer"]
            RL["Rate Limiter"]
            CORS["CORS Validator"]
            Helmet["Security Headers"]
            Parser["Body Parser"]
        end
        
        subgraph BusinessLayer["Business Logic Layer"]
            Routes["API Routes"]
            Health["Health Probes"]
        end
        
        subgraph ErrorLayer["Error Boundary"]
            EH["Error Handler"]
        end
    end
    
    Client --> Proxy
    Proxy --> HTTP
    Proxy --> HTTPS
    K8s --> Health
    Monitor --> Health
    
    HTTP --> RL
    HTTPS --> RL
    RL --> CORS
    CORS --> Helmet
    Helmet --> Parser
    Parser --> Routes
    Parser --> Health
    Routes --> EH
    Health --> EH
```

### 5.1.2 Core Components Table

| Component | Primary Responsibility | Key Dependencies | Integration Points |
|-----------|----------------------|------------------|-------------------|
| Entry Point (`src/index.js`) | Application bootstrap, middleware orchestration, server lifecycle management | express, helmet, cors, node:http, node:https | All config and middleware modules |
| CORS Config (`src/config/cors.config.js`) | Cross-origin request policy with dynamic origin validation | None (pure configuration) | Entry point via `corsOptions` |
| Helmet Config (`src/config/helmet.config.js`) | HTTP security headers (CSP, HSTS, X-Frame-Options) | None (pure configuration) | Entry point via `helmetConfig` |
| Rate Limit Config (`src/config/rateLimit.config.js`) | Throttling policy configuration with three profiles | None (pure configuration) | Rate limiter middleware |
| SSL Config (`src/config/ssl.config.js`) | TLS/HTTPS server configuration | node:fs | Entry point for HTTPS server |
| Error Handler (`src/middleware/errorHandler.js`) | Centralized error processing with production sanitization | None | Mounted last in middleware chain |
| Rate Limiter (`src/middleware/rateLimiter.js`) | Request throttling with IP-based tracking | express-rate-limit | Entry point, specific routes |
| Validator (`src/middleware/validator.js`) | Input validation and sanitization | express-validator | Per-route application |
| Routes Aggregator (`src/routes/index.js`) | Route mounting and API discovery | express.Router | Entry point via `/api` mount |
| Health Routes (`src/routes/health.routes.js`) | Kubernetes-compatible health probe endpoints | publicLimiter | Routes aggregator |

### 5.1.3 Data Flow Description

#### Primary Request Processing Flow

The system processes HTTP/HTTPS requests through a deterministic middleware pipeline. The execution order is critical for security effectiveness:

```mermaid
flowchart LR
    REQ["Incoming Request"] --> TP["1. Trust Proxy"]
    TP --> RL["2. Rate Limiting"]
    RL --> CORS["3. CORS Validation"]
    CORS --> HELM["4. Security Headers"]
    HELM --> JSON["5. JSON Body Parser"]
    JSON --> URL["6. URL-Encoded Parser"]
    URL --> API["7. API Routes"]
    API --> NF["8. 404 Handler"]
    NF --> ERR["9. Error Handler"]
    ERR --> RES["Response"]
    
    style RL fill:#ff6b6b,color:#ffffff
    style CORS fill:#ffa06b,color:#ffffff
    style HELM fill:#ffd93d,color:#000000
```

**Middleware Execution Sequence:**

| Order | Middleware | Function | Blocking Behavior |
|-------|-----------|----------|-------------------|
| 1 | Trust Proxy | Extracts real client IP from `X-Forwarded-*` headers | Non-blocking |
| 2 | Rate Limiter | Checks request count against window/limit thresholds | Blocks with 429 if exceeded |
| 3 | CORS Middleware | Validates `Origin` header against whitelist | Blocks with 403 if invalid |
| 4 | Helmet | Applies security headers to response | Non-blocking |
| 5 | JSON Parser | Parses `application/json` bodies (100kb limit) | Blocks with 413 if oversized |
| 6 | URL Parser | Parses `application/x-www-form-urlencoded` (100kb limit) | Blocks with 413 if oversized |
| 7 | API Routes | Executes business logic handlers | Route-dependent |
| 8 | Not Found | Catches unmatched routes | Returns 404 |
| 9 | Error Handler | Processes all thrown errors | Returns error response |

#### Data Transformation Points

- **Body Parsing**: Raw request body transformed to JavaScript object at JSON/URL parser stage
- **Validation**: Route handlers may use `express-validator` to transform and sanitize input data
- **Error Normalization**: Error handler transforms various error types to consistent JSON response format
- **Response Headers**: Helmet injects security headers into all outgoing responses

### 5.1.4 External Integration Points

| System Name | Integration Type | Data Exchange Pattern | Protocol/Format |
|-------------|-----------------|----------------------|-----------------|
| Reverse Proxy / Load Balancer | Inbound traffic forwarding | Pass-through with `X-Forwarded-*` headers | HTTP/HTTPS |
| Kubernetes Orchestration | Health probe polling | GET requests to `/api/health/*` endpoints | HTTP JSON |
| Monitoring Systems | Health status polling | Periodic GET requests for metrics | HTTP JSON |
| SSL Certificate Sources | Credential loading | File system PEM file reads | PEM format |

---

## 5.2 COMPONENT DETAILS

### 5.2.1 Entry Point Component

**Source**: `src/index.js`

#### Purpose and Responsibilities

The entry point serves as the application orchestrator, responsible for:

- Creating and configuring the Express.js application instance
- Establishing the middleware execution pipeline in security-critical order
- Managing dual HTTP/HTTPS server lifecycle
- Implementing graceful shutdown handlers for container orchestration
- Providing conditional auto-start logic for test environment compatibility

#### Technologies and Frameworks

| Technology | Version | Role |
|------------|---------|------|
| Express.js | 4.21.0 | HTTP server framework |
| helmet.js | 8.1.0 | Security headers middleware |
| cors | 2.8.5 | CORS protection middleware |
| Node.js http | Native | HTTP server binding |
| Node.js https | Native | HTTPS server binding |

#### Key Interfaces and APIs

**Exports:**
- `app` - Configured Express application instance
- `startServer()` - Manual server startup function for testing

**Imports:**
- All configuration modules from `src/config/`
- All middleware from `src/middleware/`
- Route aggregator from `src/routes/`

#### Server Lifecycle State Machine

```mermaid
stateDiagram-v2
    [*] --> ModuleCheck : Application Start
    
    ModuleCheck : Module Check
    Export : Export
    Initialize : Initialize
    LoadConfig : Load Config
    SetupMiddleware : Setup Middleware
    HTTPBinding : HTTP Binding
    HTTPRunning : HTTP Running
    SSLCheck : SSL Check
    HTTPSBinding : HTTPS Binding
    HTTPOnly : HTTP Only
    DualMode : Dual Mode
    Ready : Ready
    Shutdown : Shutdown
    DrainHTTPS : Drain HTTPS
    DrainHTTP : Drain HTTP
    StartupFailed : Startup Failed
    
    ModuleCheck --> Export : Test Mode Enabled
    ModuleCheck --> Export : Auto Start Disabled
    ModuleCheck --> Initialize : Production or Dev Mode
    
    Initialize --> LoadConfig : Create Express App
    LoadConfig --> SetupMiddleware : Load Environment Config
    SetupMiddleware --> HTTPBinding : Configure Pipeline
    
    HTTPBinding --> HTTPRunning : Bind PORT Success
    HTTPBinding --> StartupFailed : Bind PORT Failed
    
    HTTPRunning --> SSLCheck : HTTP Server Active
    SSLCheck --> HTTPSBinding : SSL Credentials Available
    SSLCheck --> HTTPOnly : No SSL Credentials
    
    HTTPSBinding --> DualMode : Bind HTTPS Success
    HTTPSBinding --> HTTPOnly : HTTPS Bind Failed
    
    DualMode --> Ready : Dual Protocol Active
    HTTPOnly --> Ready : HTTP Only Mode
    
    Ready --> Shutdown : SIGTERM or SIGINT
    Shutdown --> DrainHTTPS : Close HTTPS Server
    DrainHTTPS --> DrainHTTP : Close HTTP Server
    DrainHTTP --> [*] : Exit 0
    
    StartupFailed --> [*] : Exit 1
    Export --> [*] : Module Export Only
```

#### Scaling Considerations

- **Stateless Design**: No in-memory session state enables horizontal scaling
- **Process Manager Compatibility**: Exports allow PM2/cluster mode operation
- **Container Ready**: Graceful shutdown supports Kubernetes pod termination

### 5.2.2 Configuration Layer Components

#### CORS Configuration (`src/config/cors.config.js`)

**Purpose**: Dynamic origin validation with environment-aware whitelist management

**Configuration Schema:**

| Property | Value | Description |
|----------|-------|-------------|
| `origin` | Function | Dynamic origin validator |
| `methods` | `['GET', 'POST', 'PUT', 'DELETE', 'PATCH']` | Allowed HTTP methods |
| `allowedHeaders` | `['Content-Type', 'Authorization']` | Permitted request headers |
| `credentials` | `true` | Allow credential cookies |
| `maxAge` | `86400` (24 hours) | Preflight cache duration |
| `optionsSuccessStatus` | `200` | Preflight response code |

**Origin Validation Logic:**

```mermaid
flowchart TD
    Start["Origin Header Received"] --> HasOrigin{"Origin Present?"}
    HasOrigin -->|No| Allow["Allow - Same Origin Request"]
    HasOrigin -->|Yes| CheckEnv{"Check CORS_ALLOWED_ORIGINS"}
    CheckEnv --> InWhitelist{"Origin in Whitelist?"}
    InWhitelist -->|Yes| AllowOrigin["Allow Origin"]
    InWhitelist -->|No| DevCheck{"Development Mode?"}
    DevCheck -->|Yes| LocalPattern{"Matches Localhost Pattern?"}
    DevCheck -->|No| Reject["Reject - CORS Error"]
    LocalPattern -->|Yes| AllowOrigin
    LocalPattern -->|No| Reject
    Allow --> End["Continue"]
    AllowOrigin --> End
    Reject --> Error["403 Forbidden"]
```

**Localhost Pattern (Development)**: `/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/`

#### Helmet Configuration (`src/config/helmet.config.js`)

**Purpose**: HTTP security headers configuration with environment-specific Content Security Policy

**Security Headers Applied:**

| Header | Production Value | Development Value |
|--------|-----------------|-------------------|
| Content-Security-Policy | `default-src 'self'; script-src 'self'; upgrade-insecure-requests` | Allows `'unsafe-inline'`, `'unsafe-eval'`, `ws:/wss:` |
| Strict-Transport-Security | `max-age=31536000; includeSubDomains; preload` | Same |
| X-Frame-Options | `SAMEORIGIN` | Same |
| X-Content-Type-Options | `nosniff` | Same |
| Referrer-Policy | `no-referrer` | Same |
| X-XSS-Protection | Disabled (modern best practice) | Same |
| X-Powered-By | Removed | Removed |
| X-DNS-Prefetch-Control | `off` | Same |
| X-Permitted-Cross-Domain-Policies | `none` | Same |

#### Rate Limit Configuration (`src/config/rateLimit.config.js`)

**Purpose**: Throttling policy definitions with three distinct profiles for different endpoint types

**Rate Limit Profiles:**

| Profile | Dev Window | Dev Limit | Prod Window | Prod Limit | Use Case |
|---------|-----------|-----------|-------------|------------|----------|
| General | 60s | 1,000 | 15min | 100 | Standard API endpoints |
| Auth | 15min | 50 | 15min | 5 | Authentication endpoints |
| Public | 60s | 300 | 60s | 30 | Health checks, public APIs |

**Skip Conditions:**
- Health endpoints: `/health`, `/healthz`, `/ready`
- Localhost IPs in development: `127.0.0.1`, `::1`
- IPs listed in `RATE_LIMIT_WHITELIST` environment variable

#### SSL Configuration (`src/config/ssl.config.js`)

**Purpose**: TLS/HTTPS server configuration following Mozilla intermediate cipher profile

**TLS Settings:**

| Setting | Value |
|---------|-------|
| Minimum Version | TLSv1.2 |
| Maximum Version | TLSv1.3 |
| Cipher Order | Server preference (`honorCipherOrder: true`) |
| Certificate Format | PEM |

**Supported Cipher Suites (Mozilla Intermediate):**

| Cipher Suite | Key Exchange | Encryption |
|--------------|--------------|------------|
| ECDHE-ECDSA-AES128-GCM-SHA256 | ECDHE | AES-128-GCM |
| ECDHE-RSA-AES128-GCM-SHA256 | ECDHE | AES-128-GCM |
| ECDHE-ECDSA-AES256-GCM-SHA384 | ECDHE | AES-256-GCM |
| ECDHE-RSA-AES256-GCM-SHA384 | ECDHE | AES-256-GCM |
| ECDHE-ECDSA-CHACHA20-POLY1305 | ECDHE | ChaCha20-Poly1305 |
| ECDHE-RSA-CHACHA20-POLY1305 | ECDHE | ChaCha20-Poly1305 |
| DHE-RSA-AES128-GCM-SHA256 | DHE | AES-128-GCM |
| DHE-RSA-AES256-GCM-SHA384 | DHE | AES-256-GCM |

**Certificate Paths:**

| Environment | Key Path | Certificate Path |
|-------------|----------|------------------|
| Development | `./certificates/dev-key.pem` | `./certificates/dev-cert.pem` |
| Production | `/etc/ssl/private/server.key` | `/etc/ssl/certs/server.crt` |

### 5.2.3 Middleware Layer Components

#### Error Handler (`src/middleware/errorHandler.js`)

**Purpose**: Centralized error processing with security-conscious response sanitization

**Exported Functions:**

| Function | Signature | Purpose |
|----------|-----------|---------|
| `errorHandler` | `(err, req, res, next)` | Main error middleware |
| `notFoundHandler` | `(req, res, next)` | 404 route handler |
| `asyncHandler` | `(fn)` | Async route wrapper |
| `createError` | `(status, message, code)` | Error factory function |

**Error Classification Flow:**

```mermaid
flowchart TD
    Start["Error Captured"] --> Type{"Error Type Detection"}
    
    Type -->|"Has err.array method"| Validator["express-validator Error"]
    Type -->|"Has err.errors array"| Validation["Validation Array Error"]
    Type -->|"Status 429 or rate_limit"| RateLimit["Rate Limit Error"]
    Type -->|"Message contains cors"| CORS["CORS Error"]
    Type -->|"err.isOperational"| Operational["Operational Error"]
    Type -->|"Has HTTP status"| HTTP["HTTP Status Error"]
    Type -->|"Default"| Unknown["Unknown Error"]
    
    Validator --> Status400V["Set Status 400"]
    Validation --> Status400["Set Status 400"]
    RateLimit --> Status429["Set Status 429"]
    CORS --> Status403["Set Status 403"]
    Operational --> StatusOp["Use err.statusCode"]
    HTTP --> StatusHTTP["Use Error Status"]
    Unknown --> Status500["Set Status 500"]
    
    Status400V --> Build["Build Response"]
    Status400 --> Build
    Status429 --> Build
    Status403 --> Build
    StatusOp --> Build
    StatusHTTP --> Build
    Status500 --> Build
    
    Build --> EnvCheck{"Production?"}
    EnvCheck -->|"Yes"| Sanitize["Sanitize - Remove Internal Details"]
    EnvCheck -->|"No"| Include["Include Stack Trace"]
    
    Sanitize --> Is5xx{"Status 500 or higher?"}
    Is5xx -->|"Yes"| Generic["Generic - Internal server error"]
    Is5xx -->|"No"| Safe["Safe Original Message"]
    
    Generic --> Send["Send JSON Response"]
    Safe --> Send
    Include --> Send
```

#### Rate Limiter (`src/middleware/rateLimiter.js`)

**Purpose**: Request throttling middleware factory with multiple profiles

**Exported Limiters:**

| Limiter | Configuration Source | Target Endpoints |
|---------|---------------------|------------------|
| `generalLimiter` | `rateLimitConfig` | Standard API routes |
| `authLimiter` | `authLimiterConfig` | Authentication endpoints |
| `publicLimiter` | `publicLimiterConfig` | Health checks, public APIs |
| `createCustomLimiter(options)` | Custom | Route-specific needs |

**429 Response Format:**
```json
{
  "success": false,
  "message": "Too many requests, please try again later.",
  "error": "RATE_LIMIT_EXCEEDED",
  "type": "general|auth|public",
  "retryAfter": "<seconds>",
  "limit": "<max>",
  "remaining": 0,
  "resetTime": "<ISO8601>"
}
```

#### Validator (`src/middleware/validator.js`)

**Purpose**: Input validation and sanitization using express-validator chains

**Available Validators:**

| Validator | Parameters | Purpose |
|-----------|------------|---------|
| `validateString` | `field, {min, max, optional, message}` | String length validation |
| `validateEmail` | `field, {optional, message}` | RFC 5322 email format |
| `validateInteger` | `field, {min, max, optional, message}` | Numeric range validation |
| `validateBoolean` | `field, {optional, message}` | Boolean type validation |
| `validateId` | `paramName, {format, message}` | ID format (uuid, mongodb, int) |

### 5.2.4 Routes Layer Components

#### Routes Aggregator (`src/routes/index.js`)

**Purpose**: Central route mounting point and API discovery endpoint

**Mounted Routes:**

| Mount Point | Router | Description |
|-------------|--------|-------------|
| `/api` | Root | API discovery endpoint |
| `/api/health` | healthRoutes | Health probe endpoints |

**API Discovery Response:**
```json
{
  "success": true,
  "message": "Secure Express API",
  "version": "<from package.json or env>",
  "timestamp": "<ISO8601>",
  "endpoints": {
    "health": "/api/health",
    "healthReady": "/api/health/ready",
    "healthLive": "/api/health/live",
    "healthInfo": "/api/health/info"
  }
}
```

#### Health Routes (`src/routes/health.routes.js`)

**Purpose**: Kubernetes-compatible health probe endpoints

**Health Endpoints:**

| Endpoint | Purpose | Success Code | Failure Code |
|----------|---------|--------------|--------------|
| `GET /api/health` | Basic health status | 200 | - |
| `GET /api/health/ready` | Readiness probe with dependency checks | 200 | 503 |
| `GET /api/health/live` | Liveness probe with uptime | 200 | - |
| `GET /api/health/info` | Application metadata | 200 | - |

**Health Probe Sequence Diagram:**

```mermaid
sequenceDiagram
    participant K8s as Kubernetes
    participant API as secure-express-api
    participant PL as publicLimiter
    participant HR as Health Router
    
    K8s->>API: GET /api/health/ready
    API->>PL: Check Rate Limit
    PL-->>API: Pass - 30 req per min
    API->>HR: Route to Readiness Handler
    HR->>HR: Build Checks Map
    HR->>HR: Evaluate Server Check
    HR->>HR: Evaluate Future Checks
    
    alt All Checks Pass
        HR-->>API: 200 ready checks pass
    else Any Check Fails
        HR-->>API: 503 not ready checks fail
    end
    
    API-->>K8s: JSON Response
```

---

## 5.3 TECHNICAL DECISIONS

### 5.3.1 Architecture Style Decision

| Decision | Security-First Middleware Pipeline |
|----------|-----------------------------------|
| **Context** | Need to demonstrate enterprise security patterns for Backprop integration testing |
| **Options Considered** | Monolithic handler, Microservices, Middleware pipeline |
| **Decision** | Layered middleware pipeline with modular configuration |
| **Rationale** | Aligns with OWASP defense-in-depth; leverages Express.js native patterns; enables environment-specific security policies |
| **Consequences** | Middleware order is critical; configuration complexity distributed across modules |

### 5.3.2 Communication Pattern Decision

| Decision | Synchronous HTTP/HTTPS Request-Response |
|----------|----------------------------------------|
| **Context** | Simple test API with no external dependencies |
| **Options Considered** | Async messaging, Event-driven, Synchronous HTTP |
| **Decision** | Synchronous HTTP with optional HTTPS |
| **Rationale** | Health probes require immediate responses; no database or external services to warrant async patterns |
| **Consequences** | Simple implementation; limited to request-response interactions |

### 5.3.3 TLS Configuration Decision

| Decision | Mozilla Intermediate Cipher Profile with TLS 1.2-1.3 |
|----------|-----------------------------------------------------|
| **Context** | Need secure transport while maintaining browser compatibility |
| **Options Considered** | Mozilla Modern (TLS 1.3 only), Mozilla Intermediate, Mozilla Old |
| **Decision** | Mozilla Intermediate profile |
| **Rationale** | Balances strong security with broad client compatibility; TLS 1.2 minimum disables vulnerable protocols (POODLE, BEAST); forward secrecy via ECDHE |
| **Consequences** | Compatible with browsers back to 2014; excludes legacy IE on Windows XP |

### 5.3.4 Rate Limiting Strategy Decision

| Decision | IP-Based Throttling with Three Profiles |
|----------|----------------------------------------|
| **Context** | Protect against DoS and brute-force attacks without impacting legitimate usage |
| **Options Considered** | Single global limit, User-based throttling, IP-based with profiles |
| **Decision** | IP-based throttling with General, Auth, and Public profiles |
| **Rationale** | Different endpoint types have different risk profiles; auth endpoints need strictest limits; health endpoints need exclusions for monitoring |
| **Consequences** | Shared IPs (NAT) may hit limits unfairly; whitelist mechanism available for known good IPs |

### 5.3.5 Decision Tree Diagram

```mermaid
flowchart TD
    Start["Security Control Decision"] --> Type{Control Type?}
    
    Type -->|Headers| HeaderDecision["Use helmet.js"]
    Type -->|Origin| CORSDecision["Use cors middleware"]
    Type -->|Rate| RateDecision["Use express-rate-limit"]
    Type -->|Input| InputDecision["Use express-validator"]
    Type -->|Transport| TLSDecision["Use Node.js native TLS"]
    
    HeaderDecision --> EnvAware1{Environment-Specific?}
    EnvAware1 -->|Yes| CSPConfig["Configure CSP by NODE_ENV"]
    EnvAware1 -->|No| StaticHeaders["Apply static headers"]
    
    CORSDecision --> EnvAware2{Environment-Specific?}
    EnvAware2 -->|Yes| OriginWhitelist["Dynamic origin validation"]
    EnvAware2 -->|No| AllowAll["Allow all origins"]
    
    RateDecision --> ProfileSelect{Profile Selection}
    ProfileSelect --> General["General: 100 req/15min prod"]
    ProfileSelect --> Auth["Auth: 5 req/15min prod"]
    ProfileSelect --> Public["Public: 30 req/min prod"]
    
    InputDecision --> ChainBuild["Build validation chains per route"]
    
    TLSDecision --> CertAvailable{Certificates Available?}
    CertAvailable -->|Yes| HTTPS["Enable HTTPS server"]
    CertAvailable -->|No| HTTPOnly["HTTP-only fallback"]
```

---

## 5.4 CROSS-CUTTING CONCERNS

### 5.4.1 Monitoring and Observability

#### Health Check Endpoints

The system provides four Kubernetes-compatible health endpoints, all protected by the `publicLimiter` (30 requests/minute in production):

| Endpoint | Probe Type | Response Fields | K8s Usage |
|----------|-----------|-----------------|-----------|
| `/api/health` | Basic | `status`, `timestamp` | General health |
| `/api/health/ready` | Readiness | `status`, `timestamp`, `checks` | `readinessProbe` |
| `/api/health/live` | Liveness | `status`, `timestamp`, `uptime` | `livenessProbe` |
| `/api/health/info` | Metadata | `status`, `version`, `environment`, `nodeVersion`, `uptime` | Monitoring dashboards |

#### Readiness Check Architecture

```mermaid
flowchart TD
    Request["GET /api/health/ready"] --> BuildChecks["Build Checks Map"]
    BuildChecks --> ServerCheck["Server Check - Always ok"]
    ServerCheck --> FutureChecks["Future Checks - DB, Cache placeholder"]
    FutureChecks --> Evaluate{"All Checks ok?"}
    Evaluate -->|Yes| Return200["200 - status ready"]
    Evaluate -->|No| Return503["503 - status not_ready"]
```

### 5.4.2 Logging and Error Reporting

#### Error Logging Strategy

All errors are logged to stderr in JSON format with the following metadata:

| Field | Description |
|-------|-------------|
| `timestamp` | ISO8601 timestamp |
| `level` | Error severity |
| `error.name` | Error type name |
| `error.message` | Error message |
| `error.stack` | Stack trace (development only) |
| `error.statusCode` | HTTP status code |
| `request.method` | HTTP method |
| `request.url` | Request URL |
| `request.ip` | Client IP address |
| `request.userAgent` | User-Agent header |
| `request.origin` | Origin header |

### 5.4.3 Error Handling Patterns

#### Error Handling Flow

```mermaid
flowchart TD
    subgraph RouteExecution["Route Execution"]
        Handler["Route Handler"]
        Async["asyncHandler Wrapper"]
    end
    
    subgraph ErrorCapture["Error Capture"]
        Thrown["Error Thrown"]
        NotFound["Route Not Matched"]
    end
    
    subgraph ErrorProcessing["Error Processing"]
        Classify["Classify Error Type"]
        Status["Determine HTTP Status"]
        Message["Build Error Message"]
    end
    
    subgraph ResponseGeneration["Response Generation"]
        EnvCheck{"Production?"}
        Sanitize["Sanitize Response"]
        Include["Include Debug Info"]
        Send["Send JSON Response"]
    end
    
    Handler --> Async
    Async --> Thrown
    NotFound --> Thrown
    
    Thrown --> Classify
    Classify --> Status
    Status --> Message
    
    Message --> EnvCheck
    EnvCheck -->|"Yes"| Sanitize
    EnvCheck -->|"No"| Include
    Sanitize --> Send
    Include --> Send
```

#### Error Response Standardization

All error responses follow a consistent JSON structure:

```json
{
  "success": false,
  "message": "<error_message>",
  "timestamp": "<ISO8601>",
  "path": "<request_path>",
  "method": "<HTTP_method>"
}
```

### 5.4.4 Authentication and Authorization Framework

As a test project for Backprop integration, this system intentionally excludes authentication and authorization mechanisms. However, the architecture includes provisions for future implementation:

| Provision | Implementation | Purpose |
|-----------|---------------|---------|
| `authLimiter` | 5 requests/15 minutes (production) | Prepared for auth endpoint protection |
| `credentials: true` | CORS configuration | Enables credential cookie transmission |
| `Authorization` header | Allowed in CORS | Permits bearer token authentication |

### 5.4.5 Performance Requirements

| Metric | Development Value | Production Value | Source |
|--------|-------------------|------------------|--------|
| Request Body Limit | 100kb | 100kb | `src/index.js` body parser config |
| Preflight Cache | 86,400s (24 hours) | 86,400s (24 hours) | `corsOptions.maxAge` |
| Rate Limit Window | 60s (general) | 15 minutes (general) | `rateLimit.config.js` |
| HSTS Max-Age | 31,536,000s (1 year) | 31,536,000s (1 year) | `helmet.config.js` |

### 5.4.6 Graceful Shutdown Procedures

The system implements graceful shutdown to ensure in-flight requests complete before process termination:

```mermaid
flowchart TD
    Signal["Signal Received"] --> Type{"Signal Type"}
    
    Type -->|SIGTERM| Graceful["Graceful Shutdown"]
    Type -->|SIGINT| Graceful
    Type -->|uncaughtException| Emergency["Emergency Shutdown"]
    Type -->|unhandledRejection| Continue["Log Warning and Continue"]
    
    Graceful --> CheckHTTPS{"HTTPS Running"}
    Emergency --> CheckHTTPS
    
    CheckHTTPS -->|Yes| CloseHTTPS["Close HTTPS Server"]
    CheckHTTPS -->|No| CloseHTTP["Close HTTP Server"]
    
    CloseHTTPS --> DrainHTTPS["Drain HTTPS Connections"]
    DrainHTTPS --> CloseHTTP
    
    CloseHTTP --> DrainHTTP["Drain HTTP Connections"]
    DrainHTTP --> Log["Log Shutdown Complete"]
    
    Log --> Exit{"Exit Code"}
    Exit -->|Normal| Exit0["Exit Code 0"]
    Exit -->|Error| Exit1["Exit Code 1"]
    
    Continue --> Operations["Continue Normal Operations"]
```

**Signal Handling Summary:**

| Signal | Action | Exit Code |
|--------|--------|-----------|
| SIGTERM | Graceful shutdown with connection draining | 0 |
| SIGINT | Graceful shutdown with connection draining | 0 |
| uncaughtException | Emergency shutdown | 1 |
| unhandledRejection | Log warning, continue operations | None |

---

## 5.5 ENVIRONMENT CONFIGURATION

### 5.5.1 Environment Variables

| Variable | Development Default | Production Default | Purpose |
|----------|--------------------|--------------------|---------|
| `NODE_ENV` | `development` | `production` | Environment mode |
| `PORT` | `3000` | `3000` | HTTP server port |
| `HTTPS_PORT` | `3443` | `443` | HTTPS server port |
| `SSL_KEY_PATH` | `./certificates/key.pem` | `/etc/ssl/private/server.key` | TLS private key path |
| `SSL_CERT_PATH` | `./certificates/cert.pem` | `/etc/ssl/certs/server.crt` | TLS certificate path |
| `CORS_ALLOWED_ORIGINS` | Localhost variants | Explicit whitelist | CORS origin whitelist |
| `RATE_LIMIT_WINDOW_MS` | `60000` | `900000` | General rate limit window |
| `RATE_LIMIT_MAX` | `1000` | `100` | Requests per window |
| `TRUST_PROXY` | `false` | `true` | Trust X-Forwarded-* headers |
| `RATE_LIMIT_WHITELIST` | - | - | IP whitelist (comma-separated) |

---

## 5.6 DEPENDENCIES

### 5.6.1 Runtime Dependencies

| Package | Version | License | Purpose |
|---------|---------|---------|---------|
| `express` | ^4.21.0 | MIT | HTTP server framework |
| `helmet` | ^8.1.0 | MIT | Security headers middleware |
| `cors` | ^2.8.5 | MIT | CORS protection middleware |
| `express-rate-limit` | ^8.2.1 | MIT | Request throttling |
| `express-validator` | ^7.3.1 | MIT | Input validation/sanitization |

### 5.6.2 Development Dependencies

| Package | Version | License | Purpose |
|---------|---------|---------|---------|
| `jest` | ^29.7.0 | MIT | Testing framework |
| `supertest` | ^7.0.0 | MIT | HTTP assertion testing |
| `nodemon` | ^3.1.0 | MIT | Development auto-reload |

### 5.6.3 Security Posture

| Metric | Status |
|--------|--------|
| npm audit | 0 vulnerabilities (clean) |
| Outdated packages | None critical |
| License compliance | All MIT licensed |
| Supply chain | Public npm registry only |

---

## 5.7 REFERENCES

### 5.7.1 Source Files Examined

- `src/index.js` - Main entry point, middleware stack, server lifecycle management
- `src/config/cors.config.js` - CORS policy configuration with dynamic origin validation
- `src/config/helmet.config.js` - Security headers configuration (CSP, HSTS, etc.)
- `src/config/rateLimit.config.js` - Rate limiting policy definitions for three profiles
- `src/config/ssl.config.js` - TLS/HTTPS server configuration
- `src/middleware/errorHandler.js` - Centralized error processing middleware
- `src/middleware/rateLimiter.js` - Rate limiting middleware factory
- `src/middleware/validator.js` - Input validation middleware
- `src/routes/index.js` - Route aggregator and API discovery
- `src/routes/health.routes.js` - Health probe endpoint handlers
- `package.json` - Dependencies, scripts, engine requirements
- `.env.example` - Environment configuration template

### 5.7.2 Technical Specification Sections Referenced

- Section 1.2 System Overview - High-level architecture context
- Section 3.1 Overview - Technology stack summary
- Section 3.4 Open Source Dependencies - Package details and security posture
- Section 3.8 Transport Security - TLS configuration details
- Section 4.3 Security Decision Flowcharts - Rate limiting, CORS, validation flows
- Section 4.4 Server Lifecycle Workflows - Startup/shutdown sequences
- Section 4.5 Error Handling Flowcharts - Error classification and response
- Section 4.6 Health Check Workflows - Health probe state machine

# 6. SYSTEM COMPONENTS DESIGN

## 6.1 Core Services Architecture

### 6.1.1 Architecture Applicability Assessment

#### Overview

**Core Services Architecture is not applicable for this system.**

The secure-express-api is a **monolithic Express.js application** implemented as a single-process, stateless reference implementation for Backprop integration testing. The system was explicitly designed using a **layered middleware pipeline architecture** rather than a microservices or distributed services approach.

#### Architectural Decision Context

The project's technical decisions explicitly evaluated and rejected microservices in favor of a simpler architecture:

| Decision Aspect | Selected Approach | Alternatives Rejected |
|-----------------|-------------------|----------------------|
| Architecture Style | Layered Middleware Pipeline | Monolithic handler, **Microservices** |
| Communication Pattern | Synchronous HTTP/HTTPS | Async messaging, Event-driven |
| Deployment Model | Single-process | Multi-service, Distributed |

**Rationale for Decision:**
- Aligns with OWASP defense-in-depth security patterns
- Leverages Express.js native middleware chain execution model
- Enables environment-specific security policies without distributed complexity
- Appropriate for test project scope and Backprop integration validation

#### System Constraints Precluding Microservices

The following explicit constraints define the system boundaries and confirm that distributed services architecture is outside scope:

| Constraint ID | Description | Impact on Services Architecture |
|---------------|-------------|--------------------------------|
| A-001 | Single-process deployment | No service-to-service communication required |
| C-001 | No database connectivity | No data persistence service needed |
| C-002 | No authentication/authorization | No identity service required |
| C-003 | No business logic | No domain services to implement |
| A-005 | Test project scope | Production scaling not required |

### 6.1.2 Actual System Architecture

#### Layered Middleware Pipeline

Instead of discrete services, the system implements a **sequential middleware pipeline** where all components execute within a single Node.js process:

```mermaid
flowchart TB
    subgraph SingleProcess["Single Node.js Process"]
        subgraph EntryLayer["Entry Layer"]
            HTTP["HTTP Server
            Port 3000"]
            HTTPS["HTTPS Server
            Port 3443"]
        end
        
        subgraph MiddlewarePipeline["Middleware Pipeline Sequential"]
            TP["1. Trust Proxy"]
            RL["2. Rate Limiter"]
            CORS["3. CORS Validator"]
            HELM["4. Security Headers"]
            BP["5. Body Parser"]
        end
        
        subgraph RouteLayer["Route Handling"]
            API["API Routes"]
            Health["Health Endpoints"]
        end
        
        subgraph ErrorLayer["Error Boundary"]
            EH["Error Handler"]
        end
    end
    
    HTTP --> TP
    HTTPS --> TP
    TP --> RL
    RL --> CORS
    CORS --> HELM
    HELM --> BP
    BP --> API
    BP --> Health
    API --> EH
    Health --> EH
```

#### Component vs. Service Distinction

The system contains **configuration modules** and **middleware components**, not independent services:

| Component Type | Location | Execution Context | Service Equivalent |
|----------------|----------|-------------------|-------------------|
| Entry Point | `src/index.js` | Process bootstrap | N/A (monolith entry) |
| CORS Config | `src/config/cors.config.js` | In-memory configuration | N/A (embedded config) |
| Helmet Config | `src/config/helmet.config.js` | In-memory configuration | N/A (embedded config) |
| Rate Limit Config | `src/config/rateLimit.config.js` | In-memory configuration | N/A (embedded config) |
| SSL Config | `src/config/ssl.config.js` | Startup-time loading | N/A (embedded config) |
| Error Handler | `src/middleware/errorHandler.js` | Request pipeline | N/A (middleware) |
| Rate Limiter | `src/middleware/rateLimiter.js` | Request pipeline | N/A (middleware) |
| Validator | `src/middleware/validator.js` | Route middleware | N/A (middleware) |
| Routes | `src/routes/` | Request handling | N/A (route handlers) |

#### Middleware Execution Order

The security-critical middleware chain executes synchronously within each request:

| Order | Component | Function | Service Architecture Equivalent |
|-------|-----------|----------|--------------------------------|
| 1 | Trust Proxy | IP extraction from `X-Forwarded-*` | API Gateway (not present) |
| 2 | Rate Limiter | IP-based request throttling | Rate Limiting Service (embedded) |
| 3 | CORS Middleware | Origin validation | Gateway Policy (embedded) |
| 4 | Helmet | Security header injection | Security Service (embedded) |
| 5 | Body Parsers | JSON/URL-encoded parsing | Gateway Transform (embedded) |
| 6 | Route Handlers | Business logic execution | Domain Services (minimal) |
| 7 | Error Handler | Centralized error processing | Error Service (embedded) |

### 6.1.3 Service Components Analysis

#### Why Service Components Do Not Exist

The typical microservices building blocks are absent from this implementation:

```mermaid
flowchart TB
    subgraph NotImplemented [Not Implemented By Design]
        SD[Service Discovery]
        LB[Load Balancer]
        CB[Circuit Breaker]
        MQ[Message Queue]
        SC[Service Config]
        SM[Service Mesh]
    end
    
    subgraph Implemented [Actually Implemented]
        MM[Middleware Modules]
        CM[Configuration Modules]
        RH[Route Handlers]
        EH[Error Handler]
    end
    
    SD -.->|Replaced by| MM
    LB -.-> MM
    CB -.-> EH
    MQ -.-> RH
    SC -.-> CM
    SM -.-> MM
```

#### Service Architecture Concepts - Applicability Matrix

| Core Services Concept | Required Components | Present in System | Status |
|----------------------|---------------------|-------------------|--------|
| Service Boundaries | Separate processes/containers | ❌ Single process | Not Applicable |
| Inter-service Communication | Network protocols, APIs | ❌ In-process calls | Not Applicable |
| Service Discovery | Consul, etcd, DNS | ❌ None | Not Applicable |
| Load Balancing | HAProxy, nginx, ALB | ❌ None | Not Applicable |
| Circuit Breaker | Hystrix, Resilience4j | ❌ None | Not Applicable |
| Retry/Fallback | Polly, retry libraries | ❌ None | Not Applicable |
| Message Queues | RabbitMQ, Kafka | ❌ Explicitly excluded | Not Applicable |
| Service Mesh | Istio, Linkerd | ❌ Explicitly excluded | Not Applicable |

#### Dependency Analysis

The runtime dependencies confirm absence of microservices tooling:

| Dependency | Purpose | Microservices Indicator |
|------------|---------|------------------------|
| `express` | HTTP framework | ❌ Monolithic web server |
| `helmet` | Security headers | ❌ Single-process middleware |
| `cors` | CORS handling | ❌ Single-process middleware |
| `express-rate-limit` | Throttling | ❌ In-memory rate limiting |
| `express-validator` | Input validation | ❌ Synchronous validation |

**Absent Dependencies (Would Indicate Microservices):**
- ❌ `@grpc/grpc-js` - gRPC communication
- ❌ `amqplib` - RabbitMQ messaging
- ❌ `kafkajs` - Kafka event streaming
- ❌ `consul` - Service discovery
- ❌ `ioredis` - Distributed caching/rate limiting
- ❌ `opossum` - Circuit breaker pattern

### 6.1.4 Scalability Design Assessment

#### Current Scaling Capability

The system is explicitly designed for **single-process deployment** with acknowledged scaling limitations:

| Scaling Dimension | Current Status | Limitation |
|-------------------|----------------|------------|
| Horizontal Scaling | ❌ Not Supported | In-memory rate limiting state not shared |
| Vertical Scaling | ✅ Limited | Bound by Node.js event loop |
| Auto-scaling | ❌ Not Applicable | No container orchestration integration |
| Stateless Design | ✅ Yes | Enables future horizontal scaling |

#### Architectural Provisions for Future Scaling

While not currently implemented, the architecture includes provisions that would enable scaling if needed:

```mermaid
flowchart LR
    subgraph CurrentState[Current Implementation]
        SP[Single Process]
        IM[In-Memory Rate Limits]
        SL[Stateless Requests]
    end
    
    subgraph FutureState[Future Scaling Path]
        MP[Multiple Processes]
        RS[Redis Rate Limit Store]
        LB[Load Balancer]
    end
    
    SP -->|Requires| MP
    SL -->|Enables| MP
    IM -->|Replace with| RS
    SP -->|Behind| LB
```

| Provision | Current Implementation | Scaling Requirement |
|-----------|----------------------|---------------------|
| Stateless Design | ✅ No session state | Ready for horizontal scaling |
| Health Endpoints | ✅ K8s-compatible probes | Ready for orchestration |
| Graceful Shutdown | ✅ SIGTERM handling | Ready for container management |
| Process Export | ✅ `app` exported | Ready for PM2/cluster mode |
| Redis Rate Limiting | ❌ Not implemented | Required for distributed deployment |

#### Scaling Constraints

| Constraint | Description | Workaround |
|------------|-------------|------------|
| In-Memory Rate Limits | Rate limits not shared across processes | Implement Redis rate limit store |
| No Auto-scaling Rules | No metrics-based scaling | Add monitoring and orchestration |
| Single Entry Point | One HTTP/HTTPS binding | Deploy behind load balancer |

### 6.1.5 Resilience Patterns Assessment

#### Current Resilience Implementation

The system implements **basic resilience patterns** appropriate for a single-process test application:

| Pattern | Implementation Status | Details |
|---------|----------------------|---------|
| Graceful Shutdown | ✅ Implemented | SIGTERM/SIGINT handling with connection draining |
| Health Probes | ✅ Implemented | Kubernetes-compatible readiness/liveness |
| Error Boundary | ✅ Implemented | Centralized error handler with production sanitization |
| TLS Fallback | ✅ Implemented | HTTP-only mode when SSL unavailable |

#### Resilience Patterns Not Applicable

The following distributed resilience patterns are not applicable to this single-process architecture:

| Pattern | Typical Implementation | Applicability |
|---------|----------------------|---------------|
| Circuit Breaker | Hystrix, opossum | ❌ No external service calls |
| Retry with Backoff | Exponential retry | ❌ No remote dependencies |
| Bulkhead | Thread/connection pools | ❌ Single-process bounded |
| Failover | Multi-region deployment | ❌ Single instance design |
| Data Redundancy | Database replication | ❌ No database |
| Service Degradation | Feature flags | ❌ No degradable features |

#### Implemented Resilience Flow

```mermaid
flowchart TD
    subgraph RequestResilience["Request-Level Resilience"]
        RateLimit["Rate Limiting<br/>(DoS Protection)"]
        InputVal["Input Validation<br/>(Injection Prevention)"]
        ErrorBound["Error Boundary<br/>(Crash Prevention)"]
    end
    
    subgraph ProcessResilience["Process-Level Resilience"]
        GracefulSD["Graceful Shutdown<br/>(Clean Termination)"]
        UnhandledErr["Unhandled Error Logging<br/>(Diagnostic Capture)"]
        TLSFallback["TLS Fallback<br/>(HTTP-only Mode)"]
    end
    
    subgraph NotApplicable["Not Applicable"]
        DistFail["Distributed Failover"]
        ServiceDeg["Service Degradation"]
        DataRep["Data Replication"]
    end
    
    RequestResilience --> ProcessResilience
    ProcessResilience -.->|"Would require<br/>distributed arch"| NotApplicable
```

#### Signal Handling for Container Orchestration

The graceful shutdown implementation provides resilience for container environments:

| Signal | Handler Behavior | Exit Code |
|--------|-----------------|-----------|
| SIGTERM | Close HTTPS → Close HTTP → Drain connections | 0 |
| SIGINT | Close HTTPS → Close HTTP → Drain connections | 0 |
| uncaughtException | Emergency shutdown with logging | 1 |
| unhandledRejection | Log warning, continue operations | N/A |

### 6.1.6 Container-Readiness Features

#### Kubernetes Compatibility

While not a microservices architecture, the system implements **container-readiness patterns** for deployment in orchestrated environments:

```mermaid
flowchart TB
    subgraph K8s["Kubernetes Orchestration"]
        Kubelet["kubelet"]
        Service["Service Ingress"]
    end
    
    subgraph Pod["Pod Single Container"]
        subgraph Container["secure-express-api"]
            Process["Container Process"]
            HTTP["HTTP port 3000"]
            HTTPS["HTTPS port 3443"]
            Ready["GET /api/health/ready"]
            Live["GET /api/health/live"]
        end
    end
    
    Kubelet -->|"Readiness Probe"| Ready
    Kubelet -->|"Liveness Probe"| Live
    Kubelet -->|"SIGTERM"| Process
    Service -->|"Traffic"| HTTP
    Service -->|"Traffic"| HTTPS
```

#### Health Probe Endpoints

| Endpoint | Probe Type | Response | K8s Configuration |
|----------|-----------|----------|-------------------|
| `/api/health` | Basic | `{"status": "ok"}` | General health |
| `/api/health/ready` | Readiness | Status with dependency checks | `readinessProbe` |
| `/api/health/live` | Liveness | Status with uptime | `livenessProbe` |
| `/api/health/info` | Metadata | Version, environment, Node.js version | Monitoring dashboards |

#### Container Deployment Considerations

| Feature | Support Level | Notes |
|---------|--------------|-------|
| Health Probes | ✅ Full | K8s-compatible endpoints |
| Graceful Shutdown | ✅ Full | SIGTERM/SIGINT handling |
| Environment Config | ✅ Full | 12-factor app compliance |
| Horizontal Scaling | ⚠️ Limited | Requires Redis rate limit store |
| Multi-replica | ⚠️ Limited | In-memory state not shared |

### 6.1.7 Integration Points Summary

#### External System Interactions

The system interacts with external systems through **simple request-response patterns**, not service-to-service communication:

| External System | Integration Type | Protocol | Pattern |
|-----------------|-----------------|----------|---------|
| Reverse Proxy | Inbound traffic | HTTP/HTTPS | Pass-through with `X-Forwarded-*` |
| Kubernetes | Health polling | HTTP | Periodic GET requests |
| Monitoring Systems | Status polling | HTTP | Periodic GET requests |
| SSL Certificate Sources | File system | PEM files | Startup-time loading |

#### Integration Architecture

```mermaid
flowchart LR
    subgraph External["External Systems"]
        Client["HTTP Clients"]
        Proxy["Reverse Proxy"]
        K8s["Kubernetes"]
        Monitor["Monitoring"]
    end
    
    subgraph SystemGroup["Secure Express API"]
        API["API Endpoints"]
        Health["Health Probes"]
    end
    
    Client --> Proxy
    Proxy --> API
    K8s --> Health
    Monitor --> Health
```

### 6.1.8 Future Architecture Considerations

#### Path to Microservices (If Required)

If future requirements necessitate a microservices architecture, the following changes would be required:

| Current State | Required Change | Effort |
|--------------|-----------------|--------|
| In-memory rate limiting | Redis/Memcached distributed store | Medium |
| Single Express process | Service decomposition | High |
| Synchronous HTTP only | Message queue integration | High |
| No service discovery | Consul/etcd integration | Medium |
| No circuit breakers | Resilience4j/opossum integration | Medium |
| No distributed tracing | OpenTelemetry integration | Medium |

#### Scaling Evolution Path

```mermaid
flowchart LR
    subgraph Phase1["Phase 1: Current"]
        Single["Single Process - In-Memory State"]
    end
    
    subgraph Phase2["Phase 2: Horizontal"]
        Multi["Multiple Instances - Redis State Store"]
        LB["Load Balancer"]
    end
    
    subgraph Phase3["Phase 3: Services"]
        Gateway["API Gateway"]
        AuthSvc["Auth Service"]
        CoreSvc["Core Service"]
        MQ["Message Queue"]
    end
    
    Phase1 -->|"Add Redis, Add LB"| Phase2
    Phase2 -->|"Decompose, Add MQ"| Phase3
```

### 6.1.9 Summary

#### Architecture Classification

| Aspect | Classification |
|--------|---------------|
| Architecture Style | Monolithic Middleware Pipeline |
| Deployment Model | Single-process Container |
| Communication Pattern | Synchronous HTTP/HTTPS |
| State Management | Stateless (with in-memory rate limits) |
| Service Count | Zero (not a microservices system) |

#### Key Takeaways

1. **Core Services Architecture is not applicable** - The system is a single-process Express.js application
2. **Explicit Design Decision** - Microservices was evaluated and rejected in favor of middleware pipeline
3. **Test Project Scope** - Constraints explicitly exclude distributed system components
4. **Container-Ready** - Health probes and graceful shutdown support orchestrated deployment
5. **Future-Capable** - Stateless design enables potential horizontal scaling with Redis integration

#### References

The following files, folders, and specifications were examined to compile this section:

**Source Files:**
- `src/index.js` - Application entry point confirming single Express instance
- `src/config/cors.config.js` - CORS configuration module
- `src/config/helmet.config.js` - Security headers configuration
- `src/config/rateLimit.config.js` - Rate limiting profiles
- `src/config/ssl.config.js` - TLS configuration
- `src/middleware/errorHandler.js` - Error handling middleware
- `src/middleware/rateLimiter.js` - Rate limiter middleware factory
- `src/middleware/validator.js` - Input validation middleware
- `src/routes/index.js` - Route aggregator
- `src/routes/health.routes.js` - Health probe endpoints

**Configuration Files:**
- `package.json` - Runtime dependencies confirming absence of microservices tooling
- `.env.example` - Environment variable documentation

**Technical Specification Sections:**
- Section 1.1 Executive Summary - Project purpose and scope
- Section 1.3 Scope - Explicit exclusions including service mesh
- Section 2.6 Assumptions and Constraints - Single-process assumption
- Section 5.1 High-Level Architecture - Middleware pipeline architecture
- Section 5.2 Component Details - Component vs. service analysis
- Section 5.3 Technical Decisions - Architecture style decision rationale
- Section 5.4 Cross-Cutting Concerns - Health monitoring and shutdown
- Section 5.6 Dependencies - Runtime dependency analysis
- Section 4.4 Server Lifecycle Workflows - Startup and shutdown sequences

## 6.2 Database Design

### 6.2.1 Applicability Assessment

#### Overview

**Database Design is not applicable to this system.**

The secure-express-api operates as a **stateless API** with no database connectivity by design. This architectural decision is explicit and intentional, aligned with the project's purpose as a security middleware demonstration platform for Backprop integration testing.

#### Design Decision Rationale

The absence of database connectivity represents a deliberate architectural choice rather than an implementation gap. The following factors informed this decision:

| Decision Factor | Rationale |
|-----------------|-----------|
| Project Purpose | Test project for Backprop code analysis integration |
| Functional Scope | Security middleware demonstration only |
| Data Requirements | No business data to persist |
| System Complexity | Minimized for reference implementation clarity |
| Deployment Model | Single-process stateless API |

#### Explicit Exclusion Documentation

The technical specification explicitly documents database exclusion across multiple sections:

| Specification Section | Documentation |
|----------------------|---------------|
| Section 1.2 System Overview | "No persistent data layer or database connectivity" listed under Current System Limitations |
| Section 1.3 Scope | Database Connectivity listed under "Explicitly Excluded Features" with reason: "No business data requirements" |
| Section 3.6 Databases & Storage | States: "The secure-express-api operates as a **stateless API** with no database connectivity by design" |
| Section 3.9 Technical Constraints | Constraint: "**No Database** - Stateless operation only" |
| Section 4.7 State Management | Confirms: "No persistent data layer—This test project intentionally excludes database connectivity" |

### 6.2.2 Storage Status Analysis

#### Data Persistence Matrix

The following table documents the complete absence of persistent storage across all standard storage categories:

| Storage Type | Implementation Status | Rationale for Exclusion |
|--------------|----------------------|------------------------|
| Primary Database | **Not Implemented** | No business data requirements |
| Caching Layer | **Not Implemented** | Stateless operation design |
| Session Storage | **Not Implemented** | No authentication layer |
| File Storage | **Not Implemented** | API-only scope |
| Message Queue | **Not Implemented** | Single-process architecture |
| Search Index | **Not Implemented** | No searchable content |

#### Dependency Analysis Confirmation

Analysis of `package.json` confirms the complete absence of database-related dependencies:

#### Present Dependencies (Non-Database)

| Dependency | Version | Purpose |
|------------|---------|---------|
| `express` | ^4.21.0 | HTTP framework |
| `helmet` | ^8.1.0 | Security headers |
| `cors` | ^2.8.5 | CORS handling |
| `express-rate-limit` | ^8.2.1 | Rate limiting |
| `express-validator` | ^7.3.1 | Input validation |

#### Absent Dependencies (Would Indicate Database Usage)

| Dependency Category | Common Packages | Status |
|--------------------|-----------------|--------|
| SQL Databases | `mysql`, `mysql2`, `pg`, `sqlite3` | ❌ Not present |
| NoSQL Databases | `mongodb`, `mongoose`, `couchdb` | ❌ Not present |
| ORMs/Query Builders | `sequelize`, `typeorm`, `prisma`, `knex` | ❌ Not present |
| Caching Systems | `redis`, `ioredis`, `memcached` | ❌ Not present |
| Session Stores | `connect-redis`, `express-session` | ❌ Not present |

#### Configuration File Analysis

The `src/config/` directory contains only security-related configurations with no database configuration present:

```mermaid
flowchart TD
    subgraph ConfigDirectory["src/config Directory"]
        C1["cors.config.js - CORS Policy Configuration"]
        C2["helmet.config.js - Security Headers Configuration"]
        C3["rateLimit.config.js - Rate Limiting Policies"]
        C4["ssl.config.js - HTTPS TLS Settings"]
    end
    
    subgraph NotPresent["Absent Configuration Files"]
        D1["database.config.js - Not Present"]
        D2["cache.config.js - Not Present"]
        D3["session.config.js - Not Present"]
    end
    
    C1 -.->|"No database config exists"| D1
```

### 6.2.3 In-Memory State Management

#### Ephemeral State Overview

While the system lacks persistent storage, a single component maintains ephemeral in-memory state for operational purposes:

| Component | Storage Type | Persistence | Purpose |
|-----------|--------------|-------------|---------|
| Rate Limit Counters | In-memory Map | Non-persistent | IP-based request throttling |

#### Rate Limit State Architecture

The rate limiting middleware utilizes the default `express-rate-limit` memory store:

```mermaid
flowchart LR
    subgraph IncomingTraffic["Incoming Traffic"]
        R1["Request from IP A"]
        R2["Request from IP B"]
        R3["Request from IP A"]
    end
    
    subgraph RateLimiter["Rate Limiter Middleware"]
        MA["IP A Counter - 2"]
        MB["IP B Counter - 1"]
        Logic["Threshold Check"]
    end
    
    subgraph Outcome["Request Outcome"]
        Allow["Allowed"]
        Block["Too Many Requests - 429"]
    end
    
    R1 --> Logic
    R2 --> Logic
    R3 --> Logic
    Logic --> MA
    Logic --> MB
    Logic --> Allow
    Logic --> Block
```

#### State Persistence Characteristics

| Characteristic | Behavior | Impact |
|----------------|----------|--------|
| Process Restart | State lost completely | Rate limits reset on restart |
| Memory Allocation | Bounded by window expiration | Automatic cleanup of expired entries |
| Cross-Process Sharing | Not supported | Each process maintains independent counters |
| Horizontal Scaling | Incompatible | Would require distributed state store |

#### Scalability Constraint

The in-memory rate limiting implementation creates a documented constraint for horizontal scaling:

> **Constraint:** In-memory rate limiting prevents horizontal scaling across multiple Node.js processes. A Redis-backed store would be required for distributed deployments.

### 6.2.4 Schema Design (Not Applicable)

#### Applicability Statement

The following schema design elements are **not applicable** to this system due to the absence of database connectivity:

| Schema Element | Status | Reason |
|----------------|--------|--------|
| Entity Relationships | Not Applicable | No entities to model |
| Data Models | Not Applicable | No persistent data structures |
| Indexing Strategy | Not Applicable | No queryable data |
| Partitioning Approach | Not Applicable | No data to partition |
| Replication Configuration | Not Applicable | No data to replicate |
| Backup Architecture | Not Applicable | No data to backup |

#### Non-Persistent Data Structures

The system does define TypeScript-compatible response structures, but these exist only for runtime API responses:

```mermaid
flowchart TD
    subgraph ResponseStructures["API Response Structures - In Memory Only"]
        HS["Health Status Response: status, timestamp, uptime"]
        ER["Error Response: error, message, status"]
        AR["API Response: name, version, status"]
    end
    
    subgraph NoDatabase["Database Layer"]
        NoStorage["Not Implemented - No persistent storage"]
    end
    
    HS -.-> |"Not persisted to"| NoStorage
    ER -.-> |"Not persisted to"| NoStorage
    AR -.-> |"Not persisted to"| NoStorage
```

### 6.2.5 Data Management (Not Applicable)

#### Applicability Statement

Data management procedures are **not applicable** to this stateless system:

| Management Area | Status | Alternative |
|-----------------|--------|-------------|
| Migration Procedures | Not Applicable | No schema to migrate |
| Versioning Strategy | Not Applicable | No data versions to track |
| Archival Policies | Not Applicable | No data to archive |
| Data Retrieval | Not Applicable | All responses generated at runtime |
| Caching Policies | Not Applicable | Stateless operation |

#### Runtime Data Generation

All data returned by the API is generated at request time:

| Endpoint | Data Source | Persistence |
|----------|-------------|-------------|
| `GET /api` | Hardcoded metadata | None |
| `GET /api/health` | Runtime status check | None |
| `GET /api/health/ready` | Runtime dependency check | None |
| `GET /api/health/live` | Process uptime calculation | None |
| `GET /api/health/info` | Environment variables | None |

### 6.2.6 Compliance Considerations (Not Applicable)

#### Applicability Statement

Database compliance considerations are **not applicable** due to the absence of persistent data storage:

| Compliance Area | Status | Rationale |
|-----------------|--------|-----------|
| Data Retention Rules | Not Applicable | No data retained |
| Backup Policies | Not Applicable | No data to backup |
| Privacy Controls | Not Applicable | No personal data stored |
| Audit Mechanisms | Not Applicable | No data modifications to audit |
| Access Controls | Not Applicable | No data access to control |

#### Request Data Handling

While the system processes request data, it does not persist any information:

```mermaid
flowchart LR
    subgraph RequestLifecycle["Request Lifecycle"]
        Receive["Receive Request"]
        Validate["Validate Input"]
        Process["Process Request"]
        Respond["Send Response"]
        Complete["Request Complete"]
    end
    
    subgraph DataFate["Data Fate"]
        Discarded["Request Data Discarded - No Persistence"]
    end
    
    Receive --> Validate
    Validate --> Process
    Process --> Respond
    Respond --> Complete
    Complete --> Discarded
```

### 6.2.7 Performance Optimization (Not Applicable)

#### Applicability Statement

Database performance optimization is **not applicable** to this system:

| Optimization Area | Status | Alternative |
|-------------------|--------|-------------|
| Query Optimization | Not Applicable | No database queries |
| Caching Strategy | Not Applicable | Stateless responses |
| Connection Pooling | Not Applicable | No database connections |
| Read/Write Splitting | Not Applicable | No read/write operations |
| Batch Processing | Not Applicable | No batch data operations |

#### Current Performance Characteristics

Without database overhead, the system achieves minimal latency through in-memory operations only:

| Operation | Latency Source | Optimization Applied |
|-----------|----------------|---------------------|
| Rate Limit Check | In-memory Map lookup | O(1) hash lookup |
| Input Validation | CPU-bound regex/rules | express-validator optimizations |
| Response Generation | JSON serialization | Native V8 optimization |

### 6.2.8 Future Database Considerations

#### Recommended Technologies

Should database connectivity be required in future project phases, the following technologies align with the existing Node.js/Express.js stack:

| Use Case | Recommended Technology | Justification |
|----------|------------------------|---------------|
| Document Storage | MongoDB | JavaScript-native BSON, flexible schemas |
| Relational Data | PostgreSQL | ACID compliance, strong Node.js drivers |
| Caching | Redis | Industry standard, native rate-limit support |
| Search | Elasticsearch | Full-text search capabilities |

#### Integration Path for Rate Limiting

The most likely database integration would be Redis for distributed rate limiting:

```mermaid
flowchart TB
    subgraph CurrentArchitecture["Current: Single Process"]
        SP["Node.js Process"]
        IM["In-Memory Store"]
        SP --> IM
    end
    
    subgraph FutureArchitecture["Future: Distributed"]
        P1["Process 1"]
        P2["Process 2"]
        P3["Process N"]
        Redis["Redis Cluster<br/>Shared Rate Limit Store"]
        P1 --> Redis
        P2 --> Redis
        P3 --> Redis
    end
    
    CurrentArchitecture -->|"Migration Path"| FutureArchitecture
```

#### Migration Considerations

| Migration Step | Effort | Dependencies |
|----------------|--------|--------------|
| Add `ioredis` dependency | Low | npm package installation |
| Configure Redis connection | Medium | Redis server provisioning |
| Replace memory store | Low | express-rate-limit RedisStore |
| Test distributed behavior | Medium | Multi-process test environment |

### 6.2.9 Constraint Summary

#### Database-Related Constraints

The following constraints explicitly govern the absence of database functionality:

| Constraint ID | Description | Impact |
|---------------|-------------|--------|
| C-001 | No database connectivity | No data persistence service needed |
| C-002 | No authentication/authorization | No identity storage required |
| C-003 | No business logic | No domain data to model |
| A-005 | Test project scope | Production data patterns not required |

#### System Limitations Summary

| Limitation | Current State | Workaround |
|------------|---------------|------------|
| No Data Persistence | By design | Add database when business logic required |
| In-Memory Rate Limits | Single-process only | Implement Redis store for scaling |
| No Session Storage | Stateless API | Add express-session with Redis if needed |
| No Audit Trail | No persistent logging | Integrate Winston/Datadog for production |

### 6.2.10 Data Flow Diagram

#### Complete Absence of Persistent Storage

The following diagram illustrates that no data flows to persistent storage:

```mermaid
flowchart TD
    subgraph ExternalSystems["External Systems"]
        Client["HTTP Client"]
        Monitor["Monitoring System"]
    end
    
    subgraph Application["Secure Express API"]
        subgraph RequestPipeline["Request Processing Pipeline"]
            RL["Rate Limiter - In-Memory Only"]
            CORS["CORS Validator"]
            Helmet["Security Headers"]
            Routes["Route Handlers"]
        end
        
        subgraph ResponseGen["Response Generation"]
            JSON["JSON Serialization"]
        end
    end
    
    subgraph Storage["Persistent Storage"]
        NoStorage["No Database / No Cache / No Session Store"]
    end
    
    Client -->|Request| RL
    RL --> CORS
    CORS --> Helmet
    Helmet --> Routes
    Routes --> JSON
    JSON -->|Response| Client
    
    Monitor -->|Health Check| Routes
    
    Routes -.->|No connection| NoStorage
```

### 6.2.11 Summary

#### Key Findings

| Aspect | Finding |
|--------|---------|
| Database Connectivity | Not implemented by design |
| Data Persistence | Zero—fully stateless API |
| In-Memory State | Rate limit counters only (ephemeral) |
| Compliance Requirements | Not applicable—no data stored |
| Performance Optimization | Not applicable—no database operations |
| Future Path | Redis recommended for scaling rate limits |

#### Architectural Confirmation

The secure-express-api is designed as a **stateless security middleware demonstration platform**. The absence of database connectivity is:

1. **Intentional** — Explicitly documented as a design decision
2. **Appropriate** — Aligned with the test project scope
3. **Consistent** — Reflected across all configuration and dependency files
4. **Documented** — Referenced throughout the technical specification

#### References

The following sources were examined to compile this section:

**Technical Specification Sections:**
- Section 1.2 System Overview — Project context and limitations
- Section 1.3 Scope — Explicitly excluded features documentation
- Section 3.6 DATABASES & STORAGE — Primary database status reference
- Section 3.9 TECHNICAL CONSTRAINTS SUMMARY — Constraint definitions
- Section 4.7 STATE MANAGEMENT — In-memory state documentation
- Section 6.1 CORE SERVICES ARCHITECTURE — Constraint analysis (C-001, A-005)

**Source Files:**
- `package.json` — Dependency analysis confirming absence of database packages
- `src/config/` — Configuration directory confirming absence of database configuration

**Configuration Files Examined:**
- `src/config/cors.config.js` — CORS configuration (no database reference)
- `src/config/helmet.config.js` — Security headers (no database reference)
- `src/config/rateLimit.config.js` — Rate limiting using in-memory store
- `src/config/ssl.config.js` — TLS configuration (no database reference)

## 6.3 Integration Architecture

### 6.3.1 Applicability Assessment

#### Overview

**Traditional Integration Architecture is not applicable to this system.**

The secure-express-api is a **stateless, single-process Express.js application** designed as a security middleware demonstration platform for Backprop integration testing. By explicit design decision, the system excludes external service integrations, message queues, API gateways, and third-party service dependencies.

However, this section documents the **minimal REST API** exposed by the system and the **infrastructure-level integration points** that enable deployment in orchestrated environments.

#### Integration Architecture Decision Matrix

| Integration Category | Implementation Status | Design Rationale |
|---------------------|----------------------|------------------|
| External API Calls | **Not Implemented** | Outside test project scope |
| Third-Party Services | **Not Implemented** | No external dependencies by design |
| Message Queues | **Not Implemented** | Single-process architecture |
| Event Streaming | **Not Implemented** | Synchronous HTTP/HTTPS only |
| Service Mesh | **Not Implemented** | Explicitly excluded in scope |
| API Gateway | **Not Implemented** | Direct client communication model |

#### What This Section Covers

Given the system's architectural constraints, this section documents:

1. **REST API Design** — The minimal API surface exposed by the system
2. **Protocol Specifications** — HTTP/HTTPS configuration and security settings
3. **Rate Limiting Strategy** — Request throttling architecture
4. **Infrastructure Integration Points** — Kubernetes health probes and reverse proxy support
5. **Error Handling Strategy** — Centralized error processing for API responses
6. **Future Integration Path** — Recommended approaches if integration requirements arise

---

### 6.3.2 API Design

#### 6.3.2.1 REST API Overview

The secure-express-api exposes a minimal REST API focused on API discovery and health monitoring. All endpoints follow RESTful design principles with JSON response formatting.

```mermaid
flowchart TB
    subgraph ClientLayer["External Clients"]
        HTTPClient["HTTP/HTTPS Clients"]
        K8s["Kubernetes Orchestration"]
        Monitor["Monitoring Systems"]
    end
    
    subgraph APILayer["REST API Layer"]
        subgraph DiscoveryEndpoints["Discovery Endpoints"]
            APIRoot["GET /api"]
        end
        
        subgraph HealthEndpoints["Health Probe Endpoints"]
            Health["GET /api/health"]
            Ready["GET /api/health/ready"]
            Live["GET /api/health/live"]
            Info["GET /api/health/info"]
        end
    end
    
    HTTPClient --> APIRoot
    K8s --> Ready
    K8s --> Live
    Monitor --> Health
    Monitor --> Info
```

#### 6.3.2.2 Endpoint Specifications

| Endpoint | Method | Purpose | Rate Limit Profile |
|----------|--------|---------|-------------------|
| `/api` | GET | API discovery and identity metadata | General |
| `/api/health` | GET | Basic health status check | Public |
| `/api/health/ready` | GET | Kubernetes readiness probe | Public |
| `/api/health/live` | GET | Kubernetes liveness probe | Public |
| `/api/health/info` | GET | Application metadata and version | Public |

#### 6.3.2.3 Response Formats

#### Success Response Structure

All successful API responses follow a consistent JSON structure:

| Field | Type | Description |
|-------|------|-------------|
| `status` | string | Status indicator (e.g., "ok", "ready", "alive") |
| `timestamp` | string | ISO8601 timestamp of response generation |
| `uptime` | number | Process uptime in seconds (health endpoints) |
| `checks` | object | Dependency check results (readiness probe) |

#### Error Response Structure

All error responses use a standardized envelope:

| Field | Type | Description |
|-------|------|-------------|
| `success` | boolean | Always `false` for error responses |
| `message` | string | Human-readable error description |
| `timestamp` | string | ISO8601 timestamp |
| `path` | string | Request URL path |
| `method` | string | HTTP method used |

#### 6.3.2.4 Protocol Specifications

#### HTTP/HTTPS Configuration

| Configuration | Development | Production |
|---------------|-------------|------------|
| HTTP Port | 3000 | 3000 |
| HTTPS Port | 3443 | 443 |
| TLS Minimum Version | TLSv1.2 | TLSv1.2 |
| TLS Maximum Version | TLSv1.3 | TLSv1.3 |
| Cipher Suite | Mozilla "intermediate" | Mozilla "intermediate" |
| Request Body Limit | 100kb | 100kb |
| Trust Proxy | `false` | `true` |

#### TLS Cipher Suites

The system supports Mozilla "intermediate" profile cipher suites for modern client compatibility:

| Cipher Suite | Key Exchange | Encryption |
|--------------|--------------|------------|
| ECDHE-ECDSA-AES128-GCM-SHA256 | ECDHE | AES-128-GCM |
| ECDHE-RSA-AES128-GCM-SHA256 | ECDHE | AES-128-GCM |
| ECDHE-ECDSA-AES256-GCM-SHA384 | ECDHE | AES-256-GCM |
| ECDHE-RSA-AES256-GCM-SHA384 | ECDHE | AES-256-GCM |

---

### 6.3.3 Security Integration

#### 6.3.3.1 Authentication Framework

**Authentication is not implemented** in this test project. However, the architecture includes provisions for future authentication integration:

| Provision | Current State | Purpose |
|-----------|---------------|---------|
| `authLimiter` profile | Configured (5 req/15min prod) | Prepared for auth endpoint protection |
| `credentials: true` | Enabled in CORS | Enables credential cookie transmission |
| `Authorization` header | Allowed in CORS | Permits bearer token authentication |

#### 6.3.3.2 CORS Policy Configuration

Cross-Origin Resource Sharing is configured with environment-aware origin validation:

```mermaid
flowchart TD
    Request["Incoming Request"] --> CheckOrigin{"Origin Header Present"}
    
    CheckOrigin -->|No| AllowNoOrigin["Allow: Same Origin Request"]
    CheckOrigin -->|Yes| ValidateOrigin{"Origin in Whitelist"}
    
    ValidateOrigin -->|Yes| AllowCORS["Allow: Set CORS Headers"]
    ValidateOrigin -->|No| BlockCORS["Block: CORS Error 403"]
    
    AllowCORS --> SetHeaders["Set Access Control Headers"]
    SetHeaders --> ContinueProcessing["Continue to Next Middleware"]
    
    AllowNoOrigin --> ContinueProcessing
    BlockCORS --> ErrorHandler["Error Handler"]
```

#### CORS Configuration Details

| Setting | Value | Description |
|---------|-------|-------------|
| Allowed Methods | GET, POST, PUT, DELETE, PATCH | Supported HTTP methods |
| Allowed Headers | Content-Type, Authorization | Headers clients may include |
| Credentials | `true` | Allows cookie transmission |
| Preflight Cache | 86,400 seconds (24 hours) | OPTIONS response caching |
| Origin Validation | Dynamic whitelist | Environment-aware origin checking |

#### 6.3.3.3 Security Headers Integration

All API responses include security headers via Helmet.js middleware:

| Header | Value | Protection |
|--------|-------|------------|
| Content-Security-Policy | Configured policy | XSS prevention |
| Strict-Transport-Security | 1 year, includeSubdomains, preload | HTTPS enforcement |
| X-Frame-Options | SAMEORIGIN | Clickjacking defense |
| X-Content-Type-Options | nosniff | MIME sniffing prevention |
| Referrer-Policy | no-referrer | Information leakage prevention |
| X-Powered-By | Removed | Technology fingerprinting prevention |

---

### 6.3.4 Rate Limiting Strategy

#### 6.3.4.1 Rate Limiting Architecture

The system implements IP-based rate limiting using an in-memory store with three distinct profiles:

```mermaid
flowchart TB
    subgraph IncomingRequests["Incoming Requests"]
        APIReq["API Request"]
        AuthReq["Auth Request"]
        HealthReq["Health Probe Request"]
    end
    
    subgraph RateLimitProfiles["Rate Limit Profiles"]
        General["General Limiter<br>100 req/15min prod"]
        Auth["Auth Limiter<br>5 req/15min prod"]
        Public["Public Limiter<br>30 req/min prod"]
    end
    
    subgraph Outcome["Request Outcome"]
        Allow["Request Allowed"]
        Block["429 Too Many Requests"]
    end
    
    APIReq --> General
    AuthReq --> Auth
    HealthReq --> Public
    
    General --> Allow
    General --> Block
    Auth --> Allow
    Auth --> Block
    Public --> Allow
    Public --> Block
```

#### 6.3.4.2 Rate Limit Profiles

| Profile | Window (Prod) | Limit (Prod) | Window (Dev) | Limit (Dev) |
|---------|---------------|--------------|--------------|-------------|
| General | 15 minutes | 100 requests | 1 minute | 1,000 requests |
| Auth | 15 minutes | 5 requests | 1 minute | 50 requests |
| Public | 1 minute | 30 requests | 1 minute | 100 requests |

#### 6.3.4.3 Rate Limit Response Headers

The system implements Draft-8 RateLimit headers for client-side rate limit awareness:

| Header | Description |
|--------|-------------|
| `RateLimit-Limit` | Maximum requests allowed in window |
| `RateLimit-Remaining` | Remaining requests in current window |
| `RateLimit-Reset` | Time until window resets (seconds) |
| `Retry-After` | Seconds to wait before retrying (429 responses) |

#### 6.3.4.4 Rate Limiting Constraints

| Constraint | Impact | Mitigation Path |
|------------|--------|-----------------|
| In-memory storage | State lost on process restart | Implement Redis store |
| Single-process only | Cannot share state across instances | Deploy Redis for horizontal scaling |
| IP-based tracking | Proxy/NAT may affect accuracy | Enable `TRUST_PROXY` configuration |

---

### 6.3.5 Infrastructure Integration Points

#### 6.3.5.1 Integration Overview

While the system excludes traditional external service integrations, it provides infrastructure-level integration points for deployment in orchestrated environments:

```mermaid
flowchart LR
    subgraph ExternalInfrastructure["External Infrastructure"]
        ReverseProxy["Reverse Proxy / Load Balancer"]
        K8sKubelet["Kubernetes kubelet"]
        MonitoringSys["Monitoring Systems"]
        TLSCerts["TLS Certificate Sources"]
    end
    
    subgraph SystemBoundary["secure-express-api"]
        TrustProxy["Trust Proxy Configuration"]
        HealthProbes["Health Probe Endpoints"]
        SSLConfig["SSL/TLS Configuration"]
    end
    
    ReverseProxy -->|"X-Forwarded Headers"| TrustProxy
    K8sKubelet -->|"HTTP Health Checks"| HealthProbes
    MonitoringSys -->|"HTTP Status Polling"| HealthProbes
    TLSCerts -->|"PEM File Loading"| SSLConfig
```

#### 6.3.5.2 Infrastructure Integration Matrix

| External System | Integration Type | Protocol | Purpose |
|-----------------|-----------------|----------|---------|
| Reverse Proxy / Load Balancer | Inbound traffic | HTTP/HTTPS | `X-Forwarded-*` header parsing for client IP detection |
| Kubernetes Orchestration | Health probe polling | HTTP | Readiness and liveness probe endpoints |
| Monitoring Systems | Status polling | HTTP | Health check endpoint consumption |
| TLS Certificate Sources | File system access | PEM files | Startup-time certificate loading |

#### 6.3.5.3 Kubernetes Integration

The system provides Kubernetes-compatible health probe endpoints for orchestrated deployments:

```mermaid
sequenceDiagram
    participant K8s as Kubernetes kubelet
    participant LB as Load Balancer
    participant API as secure-express-api
    
    Note over K8s,API: Pod Startup Sequence
    
    K8s->>API: Create Pod
    API->>API: Initialize Express App
    API->>API: Bind HTTP/HTTPS Servers
    
    loop Readiness Probe every 10s
        K8s->>API: GET /api/health/ready
        alt All Checks Pass
            API-->>K8s: 200 OK - status ready
            K8s->>LB: Add to Endpoints
        else Any Check Fails
            API-->>K8s: 503 - status not ready
            K8s->>LB: Remove from Endpoints
        end
    end
    
    loop Liveness Probe every 30s
        K8s->>API: GET /api/health/live
        alt Server Responsive
            API-->>K8s: 200 OK - status alive
        else Server Unresponsive
            K8s->>K8s: Restart Pod
        end
    end
    
    Note over K8s,API: Graceful Shutdown
    
    K8s->>API: SIGTERM
    API->>API: Stop Accepting Connections
    API->>API: Drain Existing Connections
    API-->>K8s: Exit Code 0
```

#### Health Probe Endpoint Specifications

| Endpoint | Probe Type | Response Fields | K8s Configuration |
|----------|-----------|-----------------|-------------------|
| `/api/health` | Basic | `status`, `timestamp` | General health check |
| `/api/health/ready` | Readiness | `status`, `timestamp`, `checks` | `readinessProbe` |
| `/api/health/live` | Liveness | `status`, `timestamp`, `uptime` | `livenessProbe` |
| `/api/health/info` | Metadata | `status`, `version`, `environment`, `nodeVersion` | Monitoring dashboards |

#### 6.3.5.4 Reverse Proxy Integration

The system supports deployment behind reverse proxies and load balancers through configurable trust proxy settings:

| Configuration | Environment Variable | Description |
|---------------|---------------------|-------------|
| Trust Proxy | `TRUST_PROXY` | Enables `X-Forwarded-*` header parsing |
| Client IP Detection | Automatic | Extracts real client IP from proxy headers |
| Protocol Detection | Automatic | Detects HTTPS from `X-Forwarded-Proto` |

---

### 6.3.6 Error Handling Strategy

#### 6.3.6.1 Centralized Error Processing

All API errors are processed through a centralized error handler that provides consistent error responses while preventing information leakage in production:

```mermaid
flowchart TD
    ErrorThrown["Error Thrown"] --> Capture["Error Handler Captures Error"]
    
    Capture --> Classify{"Error Type"}
    
    Classify -->|Validation| Set400["Status 400"]
    Classify -->|Rate Limit| Set429["Status 429"]
    Classify -->|CORS| Set403["Status 403"]
    Classify -->|Not Found| Set404["Status 404"]
    Classify -->|Unknown| Set500["Status 500"]
    
    Set400 --> BuildResponse["Build Error Response"]
    Set429 --> BuildResponse
    Set403 --> BuildResponse
    Set404 --> BuildResponse
    Set500 --> BuildResponse
    
    BuildResponse --> EnvCheck{"Production Mode?"}
    
    EnvCheck -->|Yes| Sanitize["Sanitize: Remove Stack Traces"]
    EnvCheck -->|No| Include["Include: Full Debug Info"]
    
    Sanitize --> SendResponse["Send JSON Response"]
    Include --> SendResponse
```

#### 6.3.6.2 Error Classification Matrix

| Error Type | HTTP Status | Detection Method | Response Behavior |
|------------|-------------|------------------|-------------------|
| Validation (express-validator) | 400 | `typeof err.array === 'function'` | Include field-level errors |
| Rate Limit Exceeded | 429 | `err.status === 429` | Include retry information |
| CORS Violation | 403 | `err.message.includes('cors')` | CORS not allowed message |
| Not Found | 404 | Route not matched | Resource not found |
| Internal Server Error | 500 | Default fallback | Generic message (production) |

#### 6.3.6.3 Production Error Sanitization

In production mode, error responses are sanitized to prevent information leakage:

| Error Category | Development Response | Production Response |
|----------------|---------------------|---------------------|
| Stack Traces | Included | Removed |
| Internal Error Details | Full message | Generic message |
| Validation Errors | Full details | Safe field names only |
| System Information | Exposed | Hidden |

---

### 6.3.7 Message Processing (Not Applicable)

#### 6.3.7.1 Applicability Statement

**Message processing architecture is not applicable to this system.**

The secure-express-api operates as a synchronous HTTP/HTTPS API with no asynchronous message processing capabilities:

| Message Processing Capability | Status | Rationale |
|------------------------------|--------|-----------|
| Event Processing | **Not Implemented** | Synchronous request-response only |
| Message Queues | **Not Implemented** | Single-process architecture |
| Stream Processing | **Not Implemented** | No event streaming requirements |
| Batch Processing | **Not Implemented** | Real-time request handling only |
| Pub/Sub Patterns | **Not Implemented** | No inter-service communication |

#### 6.3.7.2 Request Processing Model

All requests are processed synchronously through the middleware pipeline:

```mermaid
flowchart LR
    Request["HTTP Request"] --> Pipeline["Middleware Pipeline"]
    Pipeline --> Handler["Route Handler"]
    Handler --> Response["HTTP Response"]
    
    style Pipeline fill:#4a90d9,stroke:#3a80c9
```

---

### 6.3.8 External Systems (Not Applicable)

#### 6.3.8.1 Applicability Statement

**External system integration is not applicable to this system.**

The secure-express-api deliberately excludes external service dependencies to maintain focus on security middleware demonstration:

| External System Category | Status | Rationale |
|-------------------------|--------|-----------|
| Third-Party APIs | **Not Implemented** | Outside test project scope |
| Identity Providers | **Not Implemented** | Authentication excluded |
| Payment Gateways | **Not Implemented** | No business transactions |
| Email Services | **Not Implemented** | No notification requirements |
| Analytics Services | **Not Implemented** | Infrastructure concern |
| Cloud Services | **Not Implemented** | Deployment automation out of scope |

#### 6.3.8.2 Dependency Confirmation

Analysis of `package.json` confirms the absence of external integration dependencies:

| Dependency Category | Common Packages | Present |
|--------------------|-----------------|---------|
| HTTP Clients | `axios`, `node-fetch`, `got` | ❌ Not present |
| Authentication | `passport`, `auth0`, `okta-sdk-nodejs` | ❌ Not present |
| Messaging | `amqplib`, `kafkajs`, `@google-cloud/pubsub` | ❌ Not present |
| Cloud SDKs | `aws-sdk`, `@azure/identity`, `@google-cloud/*` | ❌ Not present |
| Monitoring | `datadog-metrics`, `newrelic`, `@sentry/node` | ❌ Not present |

---

### 6.3.9 API Architecture Diagram

#### 6.3.9.1 Complete Request Flow

The following diagram illustrates the complete request flow through the API architecture:

```mermaid
flowchart TB
    subgraph ExternalLayer["External Layer"]
        Client["HTTP and HTTPS Client"]
        Proxy["Reverse Proxy"]
        K8s["Kubernetes"]
    end

    subgraph EntryLayer["Entry Layer"]
        HttpServer["HTTP Server - Port 3000"]
        HttpsServer["HTTPS Server - Port 3443"]
    end

    subgraph SecurityLayer["Security Middleware Layer"]
        TrustProxy["1. Trust Proxy"]
        RateLimiter["2. Rate Limiter"]
        CORS["3. CORS Validator"]
        Helmet["4. Security Headers"]
        BodyParser["5. Body Parser"]
    end

    subgraph RouteLayer["Route Layer"]
        APIRoutes["API Routes"]
        HealthRoutes["Health Routes"]
    end

    subgraph ErrorLayer["Error Boundary"]
        NotFound["404 Handler"]
        ErrorHandler["Error Handler"]
    end

    Client --> Proxy
    Proxy --> HttpServer
    Proxy --> HttpsServer
    K8s --> HttpServer

    HttpServer --> TrustProxy
    HttpsServer --> TrustProxy

    TrustProxy --> RateLimiter
    RateLimiter --> CORS
    CORS --> Helmet
    Helmet --> BodyParser

    BodyParser --> APIRoutes
    BodyParser --> HealthRoutes

    APIRoutes --> NotFound
    HealthRoutes --> NotFound
    NotFound --> ErrorHandler
```

#### 6.3.9.2 Rate Limiting Flow

```mermaid
flowchart TD
    Request["Incoming Request"] --> ExtractIP["Extract Client IP"]
    ExtractIP --> TrustCheck{"Trust Proxy Enabled?"}
    TrustCheck -->|Yes| UseForwarded["Use X Forwarded For Header"]
    TrustCheck -->|No| UseSocket["Use Socket IP"]
    UseForwarded --> CheckWhitelist{"IP in Whitelist?"}
    UseSocket --> CheckWhitelist
    CheckWhitelist -->|Yes| SkipLimit["Skip Rate Limiting"]
    CheckWhitelist -->|No| CheckCounter{"Counter less than Limit?"}
    CheckCounter -->|Yes| IncrementAllow["Increment Counter and Allow Request"]
    CheckCounter -->|No| BlockRequest["Block with 429 Response"]
    SkipLimit --> ContinueRequest["Continue to Next Middleware"]
    IncrementAllow --> ContinueRequest
    BlockRequest --> SetHeaders["Set RateLimit Headers"]
    SetHeaders --> SendResponse["Send Error Response"]
```

---

### 6.3.10 Future Integration Recommendations

#### 6.3.10.1 Recommended Integration Path

Should integration requirements arise in future project phases, the following technologies are recommended for alignment with the existing Node.js/Express.js stack:

| Service Type | Recommended Technology | Implementation Approach |
|--------------|----------------------|------------------------|
| Identity Provider | Auth0, Okta, Keycloak | passport.js middleware integration |
| APM/Monitoring | Datadog, New Relic | Express middleware integration |
| Structured Logging | Winston + Datadog, Pino + ELK | Logging middleware |
| Rate Limit Store | Redis | express-rate-limit RedisStore |
| Distributed Cache | Redis | ioredis package |
| Message Queue | RabbitMQ, AWS SQS | amqplib, @aws-sdk/client-sqs |

#### 6.3.10.2 Scaling Integration Architecture

```mermaid
flowchart TB
    subgraph CurrentState["Current State - Single Process"]
        SingleProcess["Node.js Process"]
        InMemory["In-Memory Rate Limits"]
        Stateless["Stateless Request Handling"]
    end
    
    subgraph Phase2["Phase 2 - Horizontal Scaling"]
        MultiProcess["Multiple Processes"]
        RedisRL["Redis Rate Limit Store"]
        LoadBalancer["Load Balancer"]
    end
    
    subgraph Phase3["Phase 3 - Full Integration"]
        APIGateway["API Gateway"]
        AuthService["Authentication Service"]
        MessageQueue["Message Queue"]
        Monitoring["Distributed Monitoring"]
    end
    
    Stateless -->|"Add Redis and LB"| MultiProcess
    LoadBalancer -->|"Add Services"| APIGateway
```

#### 6.3.10.3 Integration Migration Considerations

| Migration Step | Effort Level | Dependencies |
|----------------|--------------|--------------|
| Add Redis for rate limiting | Low | Redis server, ioredis package |
| Add authentication layer | Medium | Identity provider, passport.js |
| Add monitoring integration | Low | APM provider, middleware package |
| Add message queue | High | Queue infrastructure, handler patterns |
| Add API gateway | High | Gateway infrastructure, routing rules |

---

### 6.3.11 Summary

#### 6.3.11.1 Integration Architecture Classification

| Aspect | Classification |
|--------|---------------|
| Architecture Style | Stateless REST API |
| Integration Pattern | Synchronous HTTP/HTTPS only |
| External Services | None (by design) |
| Message Processing | Not applicable |
| API Gateway | Not applicable |
| Service Mesh | Not applicable |

#### 6.3.11.2 Key Findings

| Finding | Status |
|---------|--------|
| Traditional integration architecture | **Not Applicable** — Test project scope |
| REST API endpoints | **Implemented** — Discovery and health probes |
| Infrastructure integration | **Implemented** — Kubernetes and reverse proxy support |
| Rate limiting | **Implemented** — IP-based with Draft-8 headers |
| Error handling | **Implemented** — Centralized with production sanitization |
| Future integration path | **Documented** — Redis, authentication, monitoring recommendations |

#### 6.3.11.3 Architectural Confirmation

The secure-express-api is designed as a **stateless security middleware demonstration platform** for Backprop integration testing. The absence of traditional integration architecture is:

1. **Intentional** — Explicitly documented as outside project scope
2. **Appropriate** — Aligned with the test project purpose
3. **Consistent** — Reflected across all configuration and dependency files
4. **Future-Ready** — Stateless design enables integration expansion if required

---

### 6.3.12 References

#### Source Files Examined

- `src/index.js` — Application entry point, server configuration, middleware pipeline
- `src/config/cors.config.js` — CORS policy configuration
- `src/config/helmet.config.js` — Security headers configuration
- `src/config/rateLimit.config.js` — Rate limiting profiles
- `src/config/ssl.config.js` — TLS/HTTPS server configuration
- `src/middleware/errorHandler.js` — Centralized error handling middleware
- `src/middleware/rateLimiter.js` — Rate limiter middleware factory
- `src/middleware/validator.js` — Input validation middleware
- `src/routes/index.js` — API route aggregator
- `src/routes/health.routes.js` — Health probe endpoint implementations
- `package.json` — Dependency analysis confirming absence of integration packages

#### Technical Specification Sections Referenced

- Section 1.2 System Overview — Project context and enterprise integration points
- Section 1.3 Scope — Explicit exclusions and in-scope integration points
- Section 3.5 Third-Party Services — Service integration status
- Section 3.8 Transport Security — TLS/HTTPS configuration details
- Section 4.5 Error Handling Flowcharts — Error classification and response flow
- Section 4.8 Integration Workflows — Kubernetes integration sequence
- Section 5.1 High-Level Architecture — Middleware pipeline architecture
- Section 5.4 Cross-Cutting Concerns — Health monitoring and error handling patterns
- Section 5.5 Environment Configuration — Environment variable specifications
- Section 6.1 Core Services Architecture — Single-process architecture confirmation
- Section 6.2 Database Design — Storage status and ephemeral state analysis

## 6.4 Security Architecture

### 6.4.1 Security Architecture Overview

#### 6.4.1.1 Executive Summary

The secure-express-api implements a **defense-in-depth security architecture** based on OWASP guidelines, delivered through a layered middleware pipeline. As explicitly stated in the system's cross-cutting concerns, **authentication and authorization are intentionally excluded** from this test project for Backprop integration. However, the system provides comprehensive security hardening through transport security, security headers, rate limiting, CORS protection, input validation, and secure error handling.

#### 6.4.1.2 Security Architecture Decision

| Decision Aspect | Implementation | Rationale |
|-----------------|----------------|-----------|
| Architecture Style | Security-First Middleware Pipeline | Aligns with OWASP defense-in-depth principles |
| Authentication | **Not Implemented** | Explicit test project scope exclusion |
| Authorization | **Not Implemented** | Explicit test project scope exclusion |
| Transport Security | TLS 1.2-1.3 with Mozilla Intermediate Profile | Strong encryption with broad client compatibility |
| Input Protection | Validation and sanitization chains | Injection prevention |
| DoS Protection | IP-based rate limiting (3 profiles) | Brute-force and flood prevention |

#### 6.4.1.3 Security Implementation Matrix

| Security Domain | Implementation Status | Primary Mechanism |
|-----------------|----------------------|-------------------|
| Transport Layer | ✅ **Implemented** | TLS 1.2-1.3 with HTTPS server |
| Security Headers | ✅ **Implemented** | Helmet.js middleware |
| Rate Limiting | ✅ **Implemented** | express-rate-limit with 3 profiles |
| CORS Protection | ✅ **Implemented** | Dynamic origin whitelist validation |
| Input Validation | ✅ **Implemented** | express-validator chains |
| Error Masking | ✅ **Implemented** | Production error sanitization |
| Authentication | ❌ **Not Implemented** | Prepared infrastructure only |
| Authorization | ❌ **Not Implemented** | Prepared infrastructure only |

---

### 6.4.2 Authentication Framework

#### 6.4.2.1 Applicability Statement

**Detailed Authentication Architecture is not applicable for this system.**

As documented in Section 5.4.4 Cross-Cutting Concerns: "As a test project for Backprop integration, this system intentionally excludes authentication and authorization mechanisms."

#### 6.4.2.2 Authentication Exclusion Rationale

| Factor | Assessment |
|--------|------------|
| Project Scope | Test project for Backprop integration validation |
| Business Logic | No user-specific functionality requiring identity |
| Data Sensitivity | Health check and API discovery endpoints only |
| Integration Focus | Security middleware demonstration, not identity management |

#### 6.4.2.3 Prepared Authentication Infrastructure

While authentication is not implemented, the architecture includes provisions enabling future integration:

| Provision | Implementation | Purpose |
|-----------|----------------|---------|
| Auth Rate Limiter | `authLimiter` - 5 requests/15 minutes (production) | Prepared for authentication endpoint protection |
| CORS Credentials | `credentials: true` in CORS configuration | Enables credential cookie transmission for session auth |
| Authorization Header | Allowed in CORS `allowedHeaders` | Permits bearer token authentication headers |
| Trust Proxy | Configurable via `TRUST_PROXY` environment variable | Accurate client IP detection for session security |

#### 6.4.2.4 Future Authentication Path

Should authentication requirements arise, the following integration approaches are recommended:

| Authentication Type | Recommended Implementation | Integration Point |
|--------------------|---------------------------|-------------------|
| Session-based | Express Session with Redis store | Middleware before routes |
| JWT Bearer Token | Passport.js with JWT strategy | Middleware before routes |
| OAuth 2.0/OIDC | Passport.js with Auth0/Okta strategy | Middleware + callback routes |
| API Key | Custom middleware with environment-based keys | Header validation middleware |

```mermaid
flowchart TB
    subgraph CurrentState["Current State - No Authentication"]
        Request["Incoming Request"]
        RateLimiter["Rate Limiter"]
        CORS["CORS Validation"]
        RouteHandler["Route Handler"]
        
        Request --> RateLimiter
        RateLimiter --> CORS
        CORS --> RouteHandler
    end
    
    subgraph FutureState["Future State - With Authentication"]
        FRequest["Incoming Request"]
        FRateLimiter["Rate Limiter"]
        FCORS["CORS Validation"]
        AuthMiddleware["Auth Middleware"]
        FRouteHandler["Protected Route Handler"]
        
        FRequest --> FRateLimiter
        FRateLimiter --> FCORS
        FCORS --> AuthMiddleware
        AuthMiddleware --> FRouteHandler
    end
    
    CurrentState -->|"Add passport.js"| FutureState
```

---

### 6.4.3 Authorization System

#### 6.4.3.1 Applicability Statement

**Detailed Authorization Architecture is not applicable for this system.**

Authorization requires authentication as a prerequisite. Since the system excludes authentication, role-based access control, permission management, and resource authorization are consequently not implemented.

#### 6.4.3.2 Authorization Exclusion Confirmation

| Authorization Component | Status | Rationale |
|------------------------|--------|-----------|
| Role-Based Access Control (RBAC) | ❌ Not Implemented | No user identity to assign roles |
| Permission Management | ❌ Not Implemented | No protected resources |
| Resource Authorization | ❌ Not Implemented | All endpoints are public |
| Policy Enforcement Points | ❌ Not Implemented | No access policies defined |
| Audit Logging (User-level) | ❌ Not Implemented | No user sessions to audit |

#### 6.4.3.3 Implemented Access Controls

While user-level authorization is absent, the system implements **endpoint-level access controls** through rate limiting:

| Endpoint Category | Rate Limit Profile | Production Limits | Access Control Effect |
|-------------------|-------------------|-------------------|----------------------|
| General API | `generalLimiter` | 100 requests/15 minutes | Prevents abuse of API endpoints |
| Auth Endpoints | `authLimiter` | 5 requests/15 minutes | Prepared for brute-force protection |
| Health/Public | `publicLimiter` | 30 requests/minute | Prevents health probe flooding |

#### 6.4.3.4 Future Authorization Recommendations

| Authorization Pattern | Recommended Technology | Implementation Effort |
|----------------------|----------------------|----------------------|
| RBAC | Passport.js + custom role middleware | Medium |
| ABAC (Attribute-Based) | CASL or Casbin.js | Medium-High |
| OAuth Scopes | Passport-oauth2 with scope validation | Medium |
| API Gateway Authorization | Kong, AWS API Gateway | High (infrastructure change) |

---

### 6.4.4 Data Protection

#### 6.4.4.1 Transport Security (HTTPS/TLS)

The system implements enterprise-grade transport security using TLS encryption with the Mozilla "intermediate" cipher profile.

#### TLS Configuration Summary

| Configuration | Value | Security Impact |
|---------------|-------|-----------------|
| Minimum TLS Version | TLSv1.2 | Disables vulnerable protocols (SSLv3, TLS 1.0, TLS 1.1) |
| Maximum TLS Version | TLSv1.3 | Enables latest protocol with improved performance |
| Cipher Order | Server preference (`honorCipherOrder: true`) | Server controls cipher selection |
| Certificate Format | PEM | Industry-standard X.509 certificates |
| Fallback Behavior | HTTP-only when certificates unavailable | Graceful degradation for development |

#### Supported Cipher Suites

The Mozilla "intermediate" profile provides strong security with broad compatibility:

| Cipher Suite | Key Exchange | Encryption | Security Level |
|--------------|--------------|------------|----------------|
| ECDHE-ECDSA-AES128-GCM-SHA256 | ECDHE | AES-128-GCM | High |
| ECDHE-RSA-AES128-GCM-SHA256 | ECDHE | AES-128-GCM | High |
| ECDHE-ECDSA-AES256-GCM-SHA384 | ECDHE | AES-256-GCM | Very High |
| ECDHE-RSA-AES256-GCM-SHA384 | ECDHE | AES-256-GCM | Very High |
| ECDHE-ECDSA-CHACHA20-POLY1305 | ECDHE | ChaCha20-Poly1305 | Very High |
| ECDHE-RSA-CHACHA20-POLY1305 | ECDHE | ChaCha20-Poly1305 | Very High |
| DHE-RSA-AES128-GCM-SHA256 | DHE | AES-128-GCM | High |
| DHE-RSA-AES256-GCM-SHA384 | DHE | AES-256-GCM | Very High |

**Security Properties:**
- All cipher suites provide Perfect Forward Secrecy (ECDHE/DHE)
- All encryption uses authenticated modes (GCM, Poly1305)
- No weak algorithms (RC4, 3DES, MD5) permitted

#### Certificate Management

| Environment | Key Path | Certificate Path |
|-------------|----------|------------------|
| Development | `./certificates/key.pem` | `./certificates/cert.pem` |
| Production | `/etc/ssl/private/server.key` | `/etc/ssl/certs/server.crt` |

#### 6.4.4.2 Security Headers (Helmet.js)

All HTTP responses include security headers via Helmet.js middleware to protect against common web vulnerabilities.

#### Security Headers Matrix

| Header | Production Value | Threat Mitigated |
|--------|-----------------|------------------|
| Content-Security-Policy | `default-src 'self'; script-src 'self'; upgrade-insecure-requests` | XSS, code injection |
| Strict-Transport-Security | `max-age=31536000; includeSubDomains; preload` | Protocol downgrade attacks |
| X-Frame-Options | `SAMEORIGIN` | Clickjacking |
| X-Content-Type-Options | `nosniff` | MIME type sniffing |
| Referrer-Policy | `no-referrer` | Information leakage |
| X-XSS-Protection | `0` (disabled) | Legacy XSS filter bypass |
| X-DNS-Prefetch-Control | `off` | DNS prefetch information leakage |
| X-Permitted-Cross-Domain-Policies | `none` | Adobe Flash/Reader policy injection |
| X-Powered-By | Removed | Technology fingerprinting |

#### Environment-Specific CSP Differences

| Environment | CSP Directives | Rationale |
|-------------|---------------|-----------|
| Development | `'unsafe-inline'`, `'unsafe-eval'`, `ws:/wss:` | Enables debugging tools and hot reload |
| Production | `'self'` only, `upgrade-insecure-requests` | Strict lockdown, HTTPS enforcement |

#### 6.4.4.3 Input Validation and Sanitization

The system implements comprehensive input validation using express-validator to prevent injection attacks.

#### Validation Functions

| Validator | Parameters | Validation Logic |
|-----------|------------|------------------|
| `validateString` | `field, {min, max, optional, message}` | Length bounds checking |
| `validateEmail` | `field, {optional, message}` | RFC 5322 email format |
| `validateInteger` | `field, {min, max, optional, message}` | Numeric range validation |
| `validateBoolean` | `field, {optional, message}` | Boolean type validation |
| `validateId` | `paramName, {format, message}` | ID format (uuid, mongodb, int) |

#### Sanitization Functions

| Sanitizer | Purpose | Security Benefit |
|-----------|---------|------------------|
| `sanitizeString` | Basic string sanitization | Removes control characters |
| `sanitizeHtml` | Script/protocol/tag stripping | XSS prevention |
| `sanitizeArray` | Array + per-item validation | Prevents array injection |

#### 6.4.4.4 Error Information Protection

Production error responses are sanitized to prevent information leakage:

| Error Category | Development Response | Production Response |
|----------------|---------------------|---------------------|
| Stack Traces | Included | **Removed** |
| Internal Error Details | Full message | **Generic message** |
| 5xx Error Messages | Detailed | **"Internal server error"** |
| System Information | Exposed | **Hidden** |

---

### 6.4.5 Security Middleware Pipeline

#### 6.4.5.1 Middleware Execution Order

The security middleware pipeline follows a critical execution order based on OWASP defense-in-depth principles:

```mermaid
flowchart TB
    subgraph SecurityPipeline["Security Middleware Pipeline"]
        direction TB
        
        Request["Incoming HTTP/HTTPS Request"]
        
        subgraph Layer1["Layer 1 - Network Security"]
            TrustProxy["Trust Proxy Configuration"]
        end
        
        subgraph Layer2["Layer 2 - DoS Protection"]
            RateLimiter["Rate Limiter - IP Based Throttling"]
        end
        
        subgraph Layer3["Layer 3 - Origin Security"]
            CORS["CORS Validator - Dynamic Origin Whitelist"]
        end
        
        subgraph Layer4["Layer 4 - Response Security"]
            Helmet["Security Headers - Helmet"]
        end
        
        subgraph Layer5["Layer 5 - Input Security"]
            BodyParser["Body Parsers - 100kb Limit"]
            Validator["Input Validation - Per Route Chains"]
        end
        
        subgraph Layer6["Layer 6 - Route Processing"]
            RouteHandler["Route Handler - API and Health Endpoints"]
        end
        
        subgraph Layer7["Layer 7 - Error Security"]
            NotFound["Not Found Handler - 404"]
            ErrorHandler["Error Handler - Production Sanitization"]
        end
        
        Request --> TrustProxy
        TrustProxy --> RateLimiter
        RateLimiter --> CORS
        CORS --> Helmet
        Helmet --> BodyParser
        BodyParser --> Validator
        Validator --> RouteHandler
        RouteHandler --> NotFound
        NotFound --> ErrorHandler
    end
```

#### 6.4.5.2 Security Layer Responsibilities

| Layer | Component | Security Function | Failure Response |
|-------|-----------|-------------------|------------------|
| 1 | Trust Proxy | Accurate client IP for rate limiting | Misconfigured limits |
| 2 | Rate Limiter | DoS/brute-force prevention | 429 Too Many Requests |
| 3 | CORS | Cross-origin attack prevention | 403 Forbidden |
| 4 | Helmet | Header-based attack prevention | N/A (always applies) |
| 5 | Body Parser | Request size limits | 413 Payload Too Large |
| 5 | Validator | Injection prevention | 400 Bad Request |
| 6 | Route Handler | Business logic | Varies by endpoint |
| 7 | Error Handler | Information leakage prevention | Sanitized error |

#### 6.4.5.3 Security Zone Diagram

```mermaid
flowchart TB
    subgraph ExternalZone["External Zone - Untrusted"]
        Client["HTTP/HTTPS Clients"]
        Attacker["Potential Attackers"]
    end
    
    subgraph PerimeterZone["Perimeter Zone - Network Security"]
        ReverseProxy["Reverse Proxy / Load Balancer"]
        TrustProxyConfig["Trust Proxy Configuration"]
    end
    
    subgraph DMZ["DMZ - Access Control"]
        RateLimitZone["Rate Limiting Zone"]
        CORSZone["CORS Validation Zone"]
    end
    
    subgraph ApplicationZone["Application Zone - Protected"]
        SecurityHeaders["Security Headers Zone"]
        InputValidation["Input Validation Zone"]
        RouteProcessing["Route Processing Zone"]
    end
    
    subgraph CoreZone["Core Zone - Trusted"]
        HealthEndpoints["Health Endpoints"]
        APIEndpoints["API Endpoints"]
        ErrorHandling["Error Handler"]
    end
    
    Client --> ReverseProxy
    Attacker --> ReverseProxy
    ReverseProxy --> TrustProxyConfig
    TrustProxyConfig --> RateLimitZone
    RateLimitZone --> CORSZone
    CORSZone --> SecurityHeaders
    SecurityHeaders --> InputValidation
    InputValidation --> RouteProcessing
    RouteProcessing --> HealthEndpoints
    RouteProcessing --> APIEndpoints
    HealthEndpoints --> ErrorHandling
    APIEndpoints --> ErrorHandling
```

---

### 6.4.6 Rate Limiting Architecture

#### 6.4.6.1 Rate Limiting Strategy

The system implements IP-based rate limiting with three distinct profiles to protect different endpoint categories:

```mermaid
flowchart TD
    Request["Incoming Request"] --> ExtractIP["Extract Client IP"]
    ExtractIP --> SkipCheck{"Skip Condition?"}
    
    SkipCheck -->|"Health Endpoint"| Skip["Skip Rate Limiting"]
    SkipCheck -->|"Localhost in Dev"| Skip
    SkipCheck -->|"Whitelisted IP"| Skip
    SkipCheck -->|"None"| SelectProfile["Select Rate Limit Profile"]
    
    SelectProfile --> ProfileType{"Endpoint Type?"}
    
    ProfileType -->|"api routes"| General["General Limiter: 100 req per 15min"]
    ProfileType -->|"auth routes"| Auth["Auth Limiter: 5 req per 15min"]
    ProfileType -->|"health routes"| Public["Public Limiter: 30 req per min"]
    
    General --> CheckLimit{"Within Limit?"}
    Auth --> CheckLimit
    Public --> CheckLimit
    
    CheckLimit -->|"Yes"| Increment["Increment Counter, Add Rate Headers"]
    CheckLimit -->|"No"| Block["Block Request"]
    
    Increment --> Continue["Continue to Next Middleware"]
    Skip --> Continue
    Block --> Build429["Build 429 Response, Set Retry-After"]
    Build429 --> Return429["Return 429 Response"]
```

#### 6.4.6.2 Rate Limit Profiles

| Profile | Development | Production | Target Endpoints |
|---------|-------------|------------|------------------|
| General | 1,000 req/60s | 100 req/15min | Standard API routes |
| Auth | 50 req/60s | 5 req/15min | Authentication endpoints (future) |
| Public | 300 req/60s | 30 req/60s | Health checks, public APIs |

#### 6.4.6.3 Rate Limit Response Headers (Draft-8)

| Header | Description | Example Value |
|--------|-------------|---------------|
| `RateLimit-Limit` | Maximum requests in window | `100` |
| `RateLimit-Remaining` | Remaining requests | `45` |
| `RateLimit-Reset` | Seconds until reset | `892` |
| `Retry-After` | Seconds to wait (429 only) | `892` |

#### 6.4.6.4 Rate Limit Skip Conditions

| Condition | Affected Items | Security Rationale |
|-----------|----------------|-------------------|
| Health Endpoints | `/health`, `/healthz`, `/ready` | Kubernetes probes must not be throttled |
| Localhost (Development) | `127.0.0.1`, `::1` | Development convenience |
| IP Whitelist | `RATE_LIMIT_WHITELIST` env var | Trusted monitoring systems |

---

### 6.4.7 CORS Protection Architecture

#### 6.4.7.1 CORS Validation Flow

```mermaid
flowchart TD
    Request["Incoming Request"] --> HasOrigin{"Origin Header Present?"}
    
    HasOrigin -->|No| AllowSameOrigin["Allow Same-Origin Request"]
    HasOrigin -->|Yes| ExtractOrigin["Extract Origin Header"]
    
    ExtractOrigin --> CheckWhitelist{"In Whitelist?"}
    
    CheckWhitelist -->|Yes| AllowOrigin["Allow Origin"]
    CheckWhitelist -->|No| DevCheck{"Development Mode?"}
    
    DevCheck -->|Yes| LocalhostCheck{"Localhost Pattern?"}
    DevCheck -->|No| RejectOrigin["Reject CORS - Error 403"]
    
    LocalhostCheck -->|Yes| AllowOrigin
    LocalhostCheck -->|No| RejectOrigin
    
    AllowOrigin --> SetHeaders["Set CORS Headers"]
    SetHeaders --> IsPreflight{"OPTIONS Request?"}
    
    IsPreflight -->|Yes| Return200["Return 200 with Preflight Headers"]
    IsPreflight -->|No| Continue["Continue to Next Middleware"]
    
    AllowSameOrigin --> Continue
    RejectOrigin --> ErrorHandler["Error Handler"]
```

#### 6.4.7.2 CORS Configuration

| Setting | Value | Security Purpose |
|---------|-------|-----------------|
| `origin` | Dynamic validator function | Prevents unauthorized cross-origin requests |
| `methods` | `GET, POST, PUT, DELETE, PATCH` | Limits allowed HTTP methods |
| `allowedHeaders` | `Content-Type, Authorization` | Restricts custom headers |
| `credentials` | `true` | Enables cookie transmission (future auth) |
| `maxAge` | `86400` (24 hours) | Reduces preflight requests |
| `optionsSuccessStatus` | `200` | IE11 compatibility |

#### 6.4.7.3 Localhost Validation Pattern

In development mode, the following regex pattern validates localhost origins:

```
/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/
```

This allows development tools and local testing while maintaining strict origin control in production.

---

### 6.4.8 Error Handling Security

#### 6.4.8.1 Error Classification and Response

```mermaid
flowchart TD
    ErrorThrown["Error Captured"] --> Classify{Error Type}
    
    Classify -->|Validation Array| Set400["Status 400"]
    Classify -->|Rate Limit| Set429["Status 429"]
    Classify -->|CORS| Set403["Status 403"]
    Classify -->|Not Found| Set404["Status 404"]
    Classify -->|Operational| SetCustom["Custom Status"]
    Classify -->|Unknown| Set500["Status 500"]
    
    Set400 --> BuildResponse["Build Error Response"]
    Set429 --> BuildResponse
    Set403 --> BuildResponse
    Set404 --> BuildResponse
    SetCustom --> BuildResponse
    Set500 --> BuildResponse
    
    BuildResponse --> EnvCheck{Production Mode}
    
    EnvCheck -->|Yes| Sanitize["Sanitize Response"]
    EnvCheck -->|No| IncludeDebug["Include Debug Info"]
    
    Sanitize --> LogError["Log to stderr - JSON Format"]
    IncludeDebug --> LogError
    LogError --> SendResponse["Send JSON Response"]
```

#### 6.4.8.2 Error Response Standardization

All error responses follow a consistent JSON structure:

| Field | Type | Description |
|-------|------|-------------|
| `success` | boolean | Always `false` for errors |
| `message` | string | Human-readable error (sanitized in prod) |
| `timestamp` | string | ISO8601 timestamp |
| `path` | string | Request URL path |
| `method` | string | HTTP method |

#### 6.4.8.3 Audit Logging Metadata

Security-relevant request metadata is logged to stderr in JSON format:

| Log Field | Description | Security Value |
|-----------|-------------|----------------|
| `timestamp` | ISO8601 timestamp | Incident timeline |
| `error.name` | Error type | Attack classification |
| `error.message` | Error details | Diagnostic information |
| `request.method` | HTTP method | Attack vector |
| `request.url` | Request URL | Target identification |
| `request.ip` | Client IP | Attacker identification |
| `request.userAgent` | User-Agent header | Bot detection |
| `request.origin` | Origin header | CORS violation tracking |

---

### 6.4.9 Security Testing Coverage

#### 6.4.9.1 Security Test Suites

The system includes dedicated security test suites in `tests/security/`:

| Test Suite | File | Coverage Area |
|------------|------|---------------|
| CORS Tests | `cors.test.js` | Origin whitelist, blocked origins, preflight behavior |
| Headers Tests | `headers.test.js` | Helmet security headers on success/error responses |
| Rate Limit Tests | `rateLimit.test.js` | Rate limit enforcement, 429 responses, Draft-8 headers |
| Validation Tests | `validation.test.js` | Input validation, XSS/SQLi payload handling |

#### 6.4.9.2 Security Test Matrix

| Security Control | Test Type | Validation |
|-----------------|-----------|------------|
| Rate Limiting | Unit/Integration | Counter increment, 429 response, header values |
| CORS | Integration | Allow/deny origins, preflight caching |
| Security Headers | Integration | Header presence on all response types |
| Input Validation | Unit | Sanitization of malicious payloads |
| Error Masking | Integration | Production vs development response content |

---

### 6.4.10 Security Configuration Reference

#### 6.4.10.1 Environment Variables

| Variable | Default (Dev) | Default (Prod) | Security Impact |
|----------|--------------|----------------|-----------------|
| `NODE_ENV` | `development` | `production` | Enables strict security mode |
| `PORT` | `3000` | `3000` | HTTP server binding |
| `HTTPS_PORT` | `3443` | `443` | HTTPS server binding |
| `SSL_KEY_PATH` | `./certificates/key.pem` | `/etc/ssl/private/server.key` | TLS private key location |
| `SSL_CERT_PATH` | `./certificates/cert.pem` | `/etc/ssl/certs/server.crt` | TLS certificate location |
| `CORS_ALLOWED_ORIGINS` | Localhost variants | Explicit whitelist | Restricts cross-origin access |
| `RATE_LIMIT_WINDOW_MS` | `60000` | `900000` | Rate limit window duration |
| `RATE_LIMIT_MAX` | `1000` | `100` | Maximum requests per window |
| `TRUST_PROXY` | `false` | `true` | Enables X-Forwarded-* parsing |
| `RATE_LIMIT_WHITELIST` | - | - | IPs exempted from rate limiting |

#### 6.4.10.2 Security Dependency Versions

| Package | Version | Security Function |
|---------|---------|-------------------|
| `helmet` | ^8.1.0 | Security headers middleware |
| `cors` | ^2.8.5 | CORS protection middleware |
| `express-rate-limit` | ^8.2.1 | Rate limiting middleware |
| `express-validator` | ^7.3.1 | Input validation/sanitization |

#### 6.4.10.3 Dependency Security Posture

| Metric | Status |
|--------|--------|
| npm audit | 0 vulnerabilities |
| License Compliance | All MIT licensed |
| Supply Chain | Public npm registry only |
| Update Cadence | Monthly dependency review |

---

### 6.4.11 Compliance and Standards

#### 6.4.11.1 OWASP Alignment

| OWASP Top 10 Risk | Mitigation Implemented |
|-------------------|----------------------|
| A01:2021 Broken Access Control | Rate limiting, CORS protection (Auth excluded by design) |
| A02:2021 Cryptographic Failures | TLS 1.2-1.3, strong cipher suites |
| A03:2021 Injection | Input validation and sanitization |
| A04:2021 Insecure Design | Defense-in-depth middleware pipeline |
| A05:2021 Security Misconfiguration | Environment-aware security headers |
| A06:2021 Vulnerable Components | Regular npm audit, MIT dependencies only |
| A07:2021 Authentication Failures | `authLimiter` prepared (Auth excluded by design) |
| A08:2021 Data Integrity Failures | Content-Security-Policy headers |
| A09:2021 Security Logging | JSON-formatted error logging with request metadata |
| A10:2021 Server-Side Request Forgery | No external HTTP client (SSRF not applicable) |

#### 6.4.11.2 Security Control Matrix

| Control Category | Control | Status | Evidence |
|-----------------|---------|--------|----------|
| **Preventive** | Rate Limiting | ✅ Implemented | `src/middleware/rateLimiter.js` |
| **Preventive** | Input Validation | ✅ Implemented | `src/middleware/validator.js` |
| **Preventive** | CORS | ✅ Implemented | `src/config/cors.config.js` |
| **Preventive** | Security Headers | ✅ Implemented | `src/config/helmet.config.js` |
| **Preventive** | TLS Encryption | ✅ Implemented | `src/config/ssl.config.js` |
| **Detective** | Error Logging | ✅ Implemented | `src/middleware/errorHandler.js` |
| **Corrective** | Error Sanitization | ✅ Implemented | `src/middleware/errorHandler.js` |
| **Corrective** | Graceful Shutdown | ✅ Implemented | `src/index.js` |

---

### 6.4.12 Summary

#### 6.4.12.1 Security Architecture Classification

| Aspect | Classification |
|--------|---------------|
| Security Model | Defense-in-Depth Middleware Pipeline |
| Authentication | **Not Applicable** — Test project scope |
| Authorization | **Not Applicable** — Test project scope |
| Transport Security | TLS 1.2-1.3 Mozilla Intermediate Profile |
| Application Security | Helmet.js, CORS, Input Validation |
| DoS Protection | IP-based Rate Limiting (3 profiles) |
| Error Handling | Production sanitization with audit logging |

#### 6.4.12.2 Key Security Findings

| Finding | Status |
|---------|--------|
| Authentication/Authorization | **Not Applicable** — Explicit test project exclusion |
| Transport Encryption | ✅ **Strong** — TLS 1.2-1.3 with PFS cipher suites |
| Security Headers | ✅ **Comprehensive** — Full Helmet.js configuration |
| Rate Limiting | ✅ **Multi-Profile** — General, Auth, Public profiles |
| CORS Protection | ✅ **Dynamic** — Whitelist-based origin validation |
| Input Validation | ✅ **Robust** — express-validator with sanitization |
| Error Security | ✅ **Production-Ready** — Sanitization and logging |
| Dependency Security | ✅ **Clean** — Zero npm audit vulnerabilities |

#### 6.4.12.3 Architecture Confirmation

The secure-express-api implements a **comprehensive security hardening layer** appropriate for its role as a Backprop integration test project. While authentication and authorization are intentionally excluded per project scope, the system demonstrates:

1. **Enterprise-grade transport security** with TLS 1.2-1.3 and strong cipher suites
2. **OWASP-aligned defense-in-depth** through layered middleware pipeline
3. **Comprehensive header security** via Helmet.js with environment-aware CSP
4. **Multi-profile rate limiting** for different endpoint risk categories
5. **Strict input validation** with XSS and injection prevention
6. **Production-ready error handling** with information leakage prevention

---

### 6.4.13 References

#### Source Files Examined

- `src/index.js` — Application entry point, middleware pipeline ordering
- `src/config/cors.config.js` — CORS configuration and origin validation
- `src/config/helmet.config.js` — Security headers configuration
- `src/config/rateLimit.config.js` — Rate limiting profiles
- `src/config/ssl.config.js` — TLS/HTTPS configuration
- `src/middleware/errorHandler.js` — Error handling with production sanitization
- `src/middleware/rateLimiter.js` — Rate limiter middleware factory
- `src/middleware/validator.js` — Input validation middleware
- `tests/security/` — Security test suite directory
- `.env.example` — Environment variable documentation
- `package.json` — Security dependency versions

#### Technical Specification Sections Referenced

- Section 3.4 Open Source Dependencies — Security dependency analysis
- Section 3.8 Transport Security (HTTPS/TLS) — TLS configuration details
- Section 4.3 Security Decision Flowcharts — Rate limiting, CORS, validation flows
- Section 5.3 Technical Decisions — Security architecture decision rationale
- Section 5.4 Cross-Cutting Concerns — Authentication exclusion statement
- Section 5.5 Environment Configuration — Security environment variables
- Section 6.3 Integration Architecture — Security integration patterns

## 6.5 Monitoring and Observability

### 6.5.1 Overview

#### Architecture Applicability Statement

**Detailed Monitoring Architecture is not applicable for this system.**

The secure-express-api is a **test project for Backprop integration testing**—a "Hello World" Node.js server implemented as a single-process monolithic Express.js application. The system intentionally excludes production monitoring infrastructure while providing basic health check capabilities for container orchestration compatibility.

#### System Context Summary

| Aspect | Details |
|--------|---------|
| **Project Type** | Test project for Backprop integration |
| **Architecture** | Monolithic middleware pipeline |
| **Deployment Model** | Single-process container |
| **Design Intent** | Security middleware demonstration |

#### Monitoring Scope Definition

Given the test project scope, the following monitoring approach applies:

| Monitoring Category | Implementation Status | Rationale |
|--------------------|-----------------------|-----------|
| Health Probes | ✅ Implemented | Kubernetes/container orchestration compatibility |
| Structured Error Logging | ✅ Implemented | Diagnostic capability for development |
| Rate Limit Headers | ✅ Implemented | Client-side quota tracking |
| Graceful Shutdown | ✅ Implemented | Container lifecycle management |
| Metrics Collection | ❌ Not Applicable | Test project scope |
| Distributed Tracing | ❌ Not Applicable | Single-process architecture |
| Alert Management | ❌ Not Applicable | No production deployment |

---

### 6.5.2 Basic Monitoring Practices

#### 6.5.2.1 Health Check Endpoints

The system provides four Kubernetes-compatible health endpoints for container orchestration and external monitoring integration. All health endpoints are protected by the `publicLimiter` (30 requests/minute in production).

#### Health Endpoint Architecture

```mermaid
flowchart TD
    subgraph ExternalSystems["External Monitoring Systems"]
        K8s["Kubernetes Kubelet"]
        Monitor["External Monitors"]
        Dashboard["Monitoring Dashboards"]
    end
    
    subgraph HealthRoutes["Health Endpoint Routes"]
        Basic["GET /api/health"]
        Ready["GET /api/health/ready"]
        Live["GET /api/health/live"]
        Info["GET /api/health/info"]
    end
    
    subgraph ResponseTypes["Response Handling"]
        Status200["200 OK - Healthy"]
        Status503["503 Service Unavailable"]
    end
    
    K8s -->|Readiness Probe| Ready
    K8s -->|Liveness Probe| Live
    Monitor -->|Status Check| Basic
    Dashboard -->|Metadata Query| Info
    
    Basic --> Status200
    Ready --> Status200
    Ready --> Status503
    Live --> Status200
    Info --> Status200
```

#### Health Endpoint Specifications

| Endpoint | Probe Type | Success Code | Failure Code | K8s Usage |
|----------|-----------|--------------|--------------|-----------|
| `GET /api/health` | Basic | 200 | - | General health |
| `GET /api/health/ready` | Readiness | 200 | 503 | `readinessProbe` |
| `GET /api/health/live` | Liveness | 200 | - | `livenessProbe` |
| `GET /api/health/info` | Metadata | 200 | - | Dashboard integration |

#### Health Response Field Mapping

| Endpoint | Response Fields |
|----------|-----------------|
| `/api/health` | `status`, `timestamp` |
| `/api/health/ready` | `status`, `timestamp`, `checks` |
| `/api/health/live` | `status`, `timestamp`, `uptime` |
| `/api/health/info` | `status`, `version`, `environment`, `nodeVersion`, `uptime` |

#### Health Check Flow Detail

```mermaid
flowchart TD
    Start(("Health Request")) --> RouteMatch{"Which Endpoint?"}
    
    RouteMatch -->|/api/health| BasicHealth["Basic Health Check"]
    RouteMatch -->|/api/health/ready| Readiness["Readiness Probe"]
    RouteMatch -->|/api/health/live| Liveness["Liveness Probe"]
    RouteMatch -->|/api/health/info| Info["Application Info"]
    
    BasicHealth --> BasicResp["Return 200 - status healthy"]
    
    Readiness --> BuildChecks["Build Checks Map"]
    BuildChecks --> EvalServer["Evaluate Server Check"]
    EvalServer --> FutureChecks["Future Checks Placeholder"]
    FutureChecks --> AllPass{"All Checks OK?"}
    AllPass -->|Yes| ReadyResp["Return 200 - status ready"]
    AllPass -->|No| NotReadyResp["Return 503 - status not_ready"]
    
    Liveness --> CalcUptime["Calculate process uptime"]
    CalcUptime --> LiveResp["Return 200 - status alive"]
    
    Info --> GatherMeta["Gather Application Metadata"]
    GatherMeta --> InfoResp["Return 200 - Non-sensitive metadata"]
    
    BasicResp --> EndReq((End))
    ReadyResp --> EndReq
    NotReadyResp --> EndReq
    LiveResp --> EndReq
    InfoResp --> EndReq
```

#### Readiness Check Architecture

The readiness probe includes an expandable checks map designed for future dependency validation:

```mermaid
flowchart TD
    Request["GET /api/health/ready"] --> BuildChecks["Build Checks Map"]
    BuildChecks --> ServerCheck["Server Check - Always ok"]
    ServerCheck --> FutureChecks["Future Checks Placeholder - Database, Cache"]
    FutureChecks --> Evaluate{"All Checks ok?"}
    Evaluate -->|Yes| Return200["200 - status ready"]
    Evaluate -->|No| Return503["503 - status not_ready"]
```

#### 6.5.2.2 Structured Error Logging

All errors are logged to **stderr** in JSON format, providing structured diagnostic data without exposing sensitive information to clients.

#### Error Logging Flow

```mermaid
flowchart TD
    subgraph ErrorCapture["Error Capture"]
        Thrown["Error Thrown"]
        Handler["Error Handler Middleware"]
    end
    
    subgraph Classification["Error Classification"]
        Classify["Classify Error Type"]
        Status["Determine HTTP Status"]
        Build["Build Response Message"]
    end
    
    subgraph EnvironmentBranch["Environment Specific Handling"]
        EnvCheck{"Is Production?"}
        Sanitize["Sanitize Error Response"]
        Include["Include Debug Info"]
    end
    
    subgraph Output["Output Handling"]
        LogStderr["Log to stderr"]
        SendClient["Send Response to Client"]
    end
    
    Thrown --> Handler
    Handler --> Classify
    Classify --> Status
    Status --> Build
    Build --> EnvCheck
    
    EnvCheck -->|Yes| Sanitize
    EnvCheck -->|No| Include
    
    Sanitize --> LogStderr
    Include --> LogStderr
    LogStderr --> SendClient
```

#### Error Log Field Specifications

| Field Category | Field Names | Description |
|----------------|-------------|-------------|
| **Timestamp** | `timestamp` | ISO8601 formatted timestamp |
| **Error Details** | `error.name`, `error.message` | Error identification |
| **Error Context** | `error.stack`, `error.code`, `error.status` | Stack trace (dev only), error codes |
| **Request Context** | `request.method`, `request.url`, `request.path` | Request identification |
| **Client Context** | `request.ip`, `request.userAgent`, `request.origin` | Client identification |

#### Production Error Behavior

| Error Category | Client Response | Server Log |
|---------------|-----------------|------------|
| 4xx Client Errors | Sanitized message | Full details with request context |
| 5xx Server Errors | Generic "Internal server error" | Full stack trace and metadata |
| Validation Errors | Field-level error details | Validation chain results |
| Rate Limit Errors | Rate limit info with retry-after | Client IP and limit profile |

#### Error Response Structure

All error responses follow a consistent JSON structure:

| Field | Description |
|-------|-------------|
| `success` | Always `false` for errors |
| `message` | Sanitized error message |
| `timestamp` | ISO8601 timestamp |
| `path` | Request path |
| `method` | HTTP method |

#### 6.5.2.3 Rate Limit Headers

The system exposes rate limit status through HTTP headers following the IETF draft-8 standard, enabling client-side quota tracking.

#### Rate Limit Header Specifications

| Header | Purpose | Example Value |
|--------|---------|---------------|
| `RateLimit-Limit` | Maximum requests in window | `100` |
| `RateLimit-Remaining` | Requests remaining | `95` |
| `RateLimit-Reset` | Window reset timestamp | Unix timestamp |
| `Retry-After` | Seconds until retry (on 429) | `60` |

#### Rate Limit Profiles

| Profile | Development | Production | Protection Target |
|---------|-------------|------------|-------------------|
| General | 1000 req/1min | 100 req/15min | General API abuse |
| Auth | 50 req/15min | 5 req/15min | Brute force attacks |
| Public | 300 req/1min | 30 req/1min | Health endpoint abuse |

---

### 6.5.3 Process Lifecycle Observability

#### 6.5.3.1 Graceful Shutdown Handling

The system implements graceful shutdown to ensure in-flight requests complete before process termination, providing observability for container orchestration systems.

#### Shutdown Signal Flow

```mermaid
flowchart TD
    Start([Signal Received]) --> SignalType{"Signal Type?"}
    
    SignalType -->|SIGTERM| LogSIGTERM["Log - SIGTERM - Graceful shutdown initiated"]
    SignalType -->|SIGINT| LogSIGINT["Log - SIGINT - Graceful shutdown initiated"]
    SignalType -->|uncaughtException| LogUncaught["Log - Uncaught Exception - Emergency shutdown"]
    SignalType -->|unhandledRejection| LogRejection["Log - Unhandled Rejection - Warning only"]
    
    LogSIGTERM --> CheckHTTPS{"HTTPS Server Running?"}
    LogSIGINT --> CheckHTTPS
    LogUncaught --> CheckHTTPS
    
    LogRejection --> ContinueOps["Continue Operations - Recovery Possible"]
    
    CheckHTTPS -->|Yes| CloseHTTPS["Close HTTPS Server"]
    CheckHTTPS -->|No| CloseHTTP["Close HTTP Server"]
    
    CloseHTTPS --> WaitHTTPS["Wait for HTTPS Connection Drain"]
    WaitHTTPS --> CloseHTTP
    
    CloseHTTP --> WaitHTTP["Wait for HTTP Connection Drain"]
    WaitHTTP --> LogComplete["Log - Shutdown Complete"]
    
    LogComplete --> ExitCode{"Exit Code?"}
    ExitCode -->|Normal| Exit0["Exit Code 0"]
    ExitCode -->|Error| Exit1["Exit Code 1"]
    
    ContinueOps --> Continue([Continue])
    Exit0 --> End([Exit])
    Exit1 --> End
```

#### Signal Handling Matrix

| Signal | Action | Exit Code | Observability |
|--------|--------|-----------|---------------|
| SIGTERM | Graceful shutdown | 0 | Connection draining logged |
| SIGINT | Graceful shutdown | 0 | Connection draining logged |
| uncaughtException | Emergency shutdown | 1 | Full error logged to stderr |
| unhandledRejection | Log and continue | None | Warning logged to stderr |

#### 6.5.3.2 Startup Logging

Server startup produces structured logs indicating configuration state and security features:

#### Startup Log Information

| Log Category | Information Logged |
|--------------|-------------------|
| Environment | `NODE_ENV`, port configuration |
| Security Features | Enabled middleware checklist |
| Server Status | HTTP/HTTPS binding status |
| Trust Proxy | Proxy configuration state |

---

### 6.5.4 Performance Targets and SLA Thresholds

#### 6.5.4.1 Operation Latency Targets

| Operation | Target Latency | SLA Threshold |
|-----------|---------------|---------------|
| Rate limit check | < 1ms | 5ms |
| CORS validation | < 1ms | 5ms |
| Security header injection | < 1ms | 5ms |
| Body parsing (JSON) | < 5ms | 20ms |
| Input validation | < 5ms | 25ms |
| Error processing | < 1ms | 5ms |
| Health check response | < 10ms | 50ms |
| Full request pipeline | < 20ms | 100ms |

#### 6.5.4.2 Lifecycle Performance Targets

| Lifecycle Event | Target Duration | SLA Threshold |
|----------------|-----------------|---------------|
| Server startup | < 5s | 30s |
| Graceful shutdown | < 30s | 60s |

#### 6.5.4.3 Rate Limit Window Configuration

| Profile | Window Duration | Reset Behavior |
|---------|----------------|----------------|
| General (Production) | 15 minutes | Counter resets after window |
| General (Development) | 1 minute | Counter resets after window |
| Auth (All Environments) | 15 minutes | Counter resets after window |
| Public (All Environments) | 1 minute | Counter resets after window |

---

### 6.5.5 Monitoring Infrastructure (Not Applicable)

#### 6.5.5.1 Excluded Monitoring Components

The following monitoring infrastructure components are intentionally excluded from this test project:

| Category | Excluded Components | Rationale |
|----------|---------------------|-----------|
| **Metrics Collection** | Prometheus, StatsD, CloudWatch | Test project scope |
| **Log Aggregation** | ELK Stack, Fluentd, CloudWatch Logs | No centralized logging needed |
| **Distributed Tracing** | OpenTelemetry, Jaeger, Zipkin | Single-process architecture |
| **APM Integration** | New Relic, Datadog, Dynatrace | No production deployment |
| **Alert Management** | PagerDuty, OpsGenie, alerting rules | No incident management |
| **Dashboards** | Grafana, custom dashboards | Basic health endpoints sufficient |

#### 6.5.5.2 Absent Dependencies Confirmation

The `package.json` confirms absence of monitoring libraries:

| Library | Purpose | Present |
|---------|---------|---------|
| `prom-client` | Prometheus metrics | ❌ |
| `@opentelemetry/*` | Distributed tracing | ❌ |
| `winston` / `pino` | Structured logging libraries | ❌ |
| `newrelic` / `dd-trace` | APM agents | ❌ |
| `ioredis` | Distributed state | ❌ |

#### 6.5.5.3 Future Monitoring Path

If production monitoring becomes necessary, the following components would require implementation:

```mermaid
flowchart LR
    subgraph CurrentState["Current State"]
        HealthEndpoints["Health Endpoints"]
        StderrLogging["Stderr Logging"]
        RateLimitHeaders["Rate Limit Headers"]
    end
    
    subgraph FutureState["Future Monitoring State"]
        PromMetrics["Prometheus Metrics"]
        DistributedLogs["Centralized Logging"]
        TracingSystem["Distributed Tracing"]
        AlertPlatform["Alert Platform"]
    end
    
    HealthEndpoints -->|"Add prom-client"| PromMetrics
    StderrLogging -->|"Add Fluentd/ELK"| DistributedLogs
    RateLimitHeaders -->|"Add OpenTelemetry"| TracingSystem
    PromMetrics -->|"Configure Alertmanager"| AlertPlatform
```

---

### 6.5.6 Container Orchestration Integration

#### 6.5.6.1 Kubernetes Compatibility Matrix

| Feature | Support Level | Notes |
|---------|--------------|-------|
| Health Probes | ✅ Full | K8s-compatible endpoints |
| Graceful Shutdown | ✅ Full | SIGTERM/SIGINT handling |
| Environment Config | ✅ Full | 12-factor app compliance |
| Horizontal Scaling | ⚠️ Limited | In-memory rate limits not shared |
| Multi-replica | ⚠️ Limited | Requires Redis for state sharing |

#### 6.5.6.2 Kubernetes Integration Architecture

```mermaid
flowchart TB
    subgraph K8sCluster["Kubernetes Orchestration"]
        Kubelet["kubelet"]
        Service["Service Ingress"]
    end
    
    subgraph Pod["Pod - Single Container"]
        subgraph Container["secure-express-api"]
            Process["Container Process"]
            HTTP["HTTP Port 3000"]
            HTTPS["HTTPS Port 3443"]
            Ready["Readiness Endpoint"]
            Live["Liveness Endpoint"]
        end
    end
    
    Kubelet -->|"readinessProbe"| Ready
    Kubelet -->|"livenessProbe"| Live
    Kubelet -->|"SIGTERM"| Process
    Service -->|"Traffic"| HTTP
    Service -->|"Traffic"| HTTPS
```

#### 6.5.6.3 Example Kubernetes Probe Configuration

| Probe Type | Endpoint | Initial Delay | Period | Timeout |
|-----------|----------|---------------|--------|---------|
| Readiness | `/api/health/ready` | 5s | 10s | 5s |
| Liveness | `/api/health/live` | 15s | 20s | 5s |

---

### 6.5.7 External Integration Points

#### 6.5.7.1 Monitoring System Integration

The system supports integration with external monitoring through standard HTTP endpoints:

| External System | Integration Method | Protocol | Endpoint |
|-----------------|-------------------|----------|----------|
| Kubernetes | Health probe polling | HTTP GET | `/api/health/*` |
| Reverse Proxy | Status checks | HTTP GET | `/api/health` |
| External Monitors | Status polling | HTTP GET | `/api/health/info` |
| Container Orchestration | SIGTERM signaling | OS signal | Process signal |

#### 6.5.7.2 Integration Architecture

```mermaid
flowchart LR
    subgraph ExternalSystems["External Systems"]
        Client["HTTP Clients"]
        Proxy["Reverse Proxy"]
        K8s["Kubernetes"]
        Monitor["Monitoring Tools"]
    end

    subgraph SystemBoundary["Secure Express API"]
        API["API Endpoints"]
        Health["Health Probes"]
    end

    Client --> Proxy
    Proxy --> API
    K8s --> Health
    Monitor --> Health
```

---

### 6.5.8 Scaling Constraints Affecting Observability

#### 6.5.8.1 Current Limitations

| Constraint | Impact on Monitoring | Workaround |
|------------|---------------------|------------|
| In-Memory Rate Limits | State not shared across processes | Redis integration for distributed deployment |
| Single Process | No inter-service tracing needed | N/A for current scope |
| No Auto-scaling | No metrics-based scaling triggers | External orchestration required |

#### 6.5.8.2 Scaling Evolution Path

```mermaid
flowchart LR
    subgraph Phase1["Phase 1 - Current"]
        SingleProcess["Single Process"]
        StderrLogs["Stderr Logging"]
        HealthChecks["Health Endpoints"]
    end
    
    subgraph Phase2["Phase 2 - Scaled"]
        MultiProcess["Multiple Instances"]
        RedisState["Redis Rate Limit Store"]
        CentralizedLogs["Centralized Logging"]
    end
    
    subgraph Phase3["Phase 3 - Full Observability"]
        DistributedTracing["Distributed Tracing"]
        MetricsCollection["Prometheus Metrics"]
        AlertManagement["Alert Platform"]
    end
    
    Phase1 --> |Add Redis and Log Aggregation| Phase2
    Phase2 --> |Add OpenTelemetry and Prometheus| Phase3
```

---

### 6.5.9 Observability Summary

#### 6.5.9.1 Implementation Status Matrix

| Observability Pillar | Status | Implementation |
|---------------------|--------|----------------|
| **Logging** | ✅ Basic | Structured JSON to stderr |
| **Metrics** | ⚠️ Minimal | Rate limit headers only |
| **Tracing** | ❌ None | Not applicable (single process) |
| **Health Monitoring** | ✅ Full | K8s-compatible probe endpoints |
| **Alerting** | ❌ None | Not applicable (test project) |

#### 6.5.9.2 Key Takeaways

1. **Detailed Monitoring Architecture is not applicable** — The system is a test project for Backprop integration
2. **Basic observability is implemented** — Health probes, structured logging, rate limit headers
3. **Container-ready patterns** — K8s-compatible health endpoints and graceful shutdown
4. **Production monitoring excluded by design** — No Prometheus, OpenTelemetry, or APM integration
5. **Future-capable architecture** — Stateless design enables monitoring integration if needed

---

### 6.5.10 References

#### Source Files Examined

- `src/index.js` — Application entry point, graceful shutdown, startup logging
- `src/routes/health.routes.js` — Health endpoint implementations
- `src/routes/index.js` — Route aggregation
- `src/middleware/errorHandler.js` — Error logging and handling
- `src/middleware/rateLimiter.js` — Rate limiting middleware
- `src/config/rateLimit.config.js` — Rate limit configuration profiles
- `package.json` — Dependencies confirming absence of monitoring libraries

#### Configuration Files Reviewed

- `.env.example` — Environment variable documentation

#### Technical Specification Sections Referenced

- Section 1.2 System Overview — Project context and scope
- Section 4.4 Server Lifecycle Workflows — Startup and shutdown sequences
- Section 4.5 Error Handling Flowcharts — Error classification and logging
- Section 4.6 Health Check Workflows — Health probe state machines
- Section 4.9 Timing and SLA Considerations — Performance targets
- Section 5.4 Cross-Cutting Concerns — Monitoring, logging, and error handling
- Section 6.1 Core Services Architecture — Architecture classification and scaling constraints

## 6.6 Testing Strategy

### 6.6.1 Overview

#### 6.6.1.1 Testing Strategy Context

The secure-express-api is a **test project for Backprop integration**—a focused Express.js server demonstrating security middleware implementation. Given this project scope, the testing strategy is intentionally targeted rather than comprehensive. The system implements a **security-focused regression testing approach** centered on validating the four core security middleware components: CORS protection, security headers, rate limiting, and input validation.

#### 6.6.1.2 Testing Applicability Statement

| Testing Category | Applicability | Rationale |
|-----------------|---------------|-----------|
| Unit Testing | ✅ Applicable | Middleware function validation |
| Integration Testing | ✅ Applicable | API endpoint and middleware pipeline testing |
| End-to-End Testing | ⚠️ Limited | API-level testing only (no frontend/database) |
| Performance Testing | ⚠️ Manual | No automated performance test suite |
| Security Testing | ✅ Applicable | Core focus of test suite |

#### 6.6.1.3 Test Coverage Summary

| Metric | Value |
|--------|-------|
| Total Tests | 140 |
| Passing Tests | 140 (100%) |
| Test Categories | 4 |
| Test Framework | Jest ^29.7.0 |
| HTTP Testing | Supertest ^7.0.0 |

---

### 6.6.2 Testing Approach

#### 6.6.2.1 Unit Testing

#### Testing Framework and Tools

| Tool | Version | Purpose |
|------|---------|---------|
| Jest | ^29.7.0 | Test runner and assertion framework |
| Supertest | ^7.0.0 | HTTP endpoint testing |
| Node.js Test Environment | Native | No browser DOM required |

#### Jest Configuration

The test framework is configured in `jest.config.js` with the following specifications:

| Setting | Value | Purpose |
|---------|-------|---------|
| `testEnvironment` | `node` | Server-side testing without browser |
| `transform` | `{}` (empty) | Native ES Modules—no transpilation |
| `testMatch` | `**/tests/**/*.test.js`, `**/__tests__/**/*.js` | Test file patterns |
| `moduleFileExtensions` | `['js', 'mjs', 'json']` | Module resolution |
| `verbose` | `true` | Detailed test output |
| `testTimeout` | `10000` | 10-second timeout for async tests |
| `forceExit` | `true` | Clean exit after tests |
| `detectOpenHandles` | `true` | Identify resource leaks |
| `collectCoverageFrom` | `['src/**/*.js', '!src/index.js']` | Coverage targets |
| `testPathIgnorePatterns` | `['/node_modules/', '/dist/']` | Ignored paths |

#### Test Organization Structure

```
tests/
└── security/
    ├── cors.test.js          # CORS policy validation (18+ tests)
    ├── headers.test.js       # Security header verification (10 tests)
    ├── rateLimit.test.js     # Rate limiting behavior (30+ tests)
    └── validation.test.js    # Input validation/sanitization (60+ tests)
```

#### Test Naming Conventions

| Convention | Example |
|------------|---------|
| Test file naming | `<feature>.test.js` |
| Describe block | `describe('CORS Configuration', () => {...})` |
| Test case naming | `test('should allow requests from whitelisted origins', ...)` |
| Nested describe | `describe('Preflight Handling', () => {...})` |

#### Mocking Strategy

The testing approach uses **minimal mocking** with real Express application instances:

| Mocking Approach | Implementation |
|------------------|----------------|
| App Import | Import actual Express `app` from `src/index.js` |
| Test Harness | Create lightweight Express apps for isolated middleware testing |
| External Mocking | No external mocking libraries used |
| Server Auto-start | Controlled via `NODE_ENV=test` or `NO_AUTO_START=true` |

**Test Harness Pattern:**

The test suite employs a factory pattern to create isolated test applications for middleware validation:

```mermaid
flowchart TD
    subgraph THP["Test Harness Factory Pattern"]
        Factory["createTestApp Function"]
        ExpressApp["Fresh Express App"]
        Middleware["Middleware Under Test"]
        TestRoute["Test Route Handler"]
        Supertest["Supertest Request"]
    end
    
    Assertions["Jest Assertions"]
    
    Factory --> ExpressApp
    ExpressApp --> Middleware
    Middleware --> TestRoute
    TestRoute --> Supertest
    Supertest --> Assertions
```

#### Test Data Management

| Data Category | Management Approach |
|---------------|---------------------|
| Origin Whitelists | Constants defined in test files |
| XSS Payloads | Hardcoded arrays for security testing |
| Email Test Data | Valid/invalid email arrays |
| Rate Limit Config | Per-test limiter instances with short windows |
| Window Timeouts | 100ms windows for reset testing |

#### 6.6.2.2 Integration Testing

#### Service Integration Test Approach

Integration tests verify the complete middleware pipeline using Supertest to send HTTP requests through the Express application:

```mermaid
flowchart LR
    subgraph IntegrationTestFlow["Integration Test Flow"]
        Jest["Jest Test Runner"]
        Supertest["Supertest Client"]
        Express["Express Application"]
        Middleware["Middleware Pipeline"]
        Route["Route Handler"]
        Response["HTTP Response"]
        
        Jest --> Supertest
        Supertest --> Express
        Express --> Middleware
        Middleware --> Route
        Route --> Response
        Response --> Jest
    end
```

#### API Testing Strategy

| Test Type | Verification Target |
|-----------|---------------------|
| Status Code | HTTP response codes (200, 400, 403, 429) |
| Headers | Security headers, CORS headers, rate limit headers |
| Body Content | JSON response structure and field validation |
| Error Responses | Error format consistency across error types |

#### Test Environment Management

| Environment Variable | Test Value | Purpose |
|---------------------|------------|---------|
| `NODE_ENV` | `test` | Suppress server auto-start |
| `NO_AUTO_START` | `true` | Alternative auto-start suppression |
| `START_SERVER` | `false` | Explicit server startup control |

#### Database Integration Testing

**Not Applicable.** The secure-express-api has no database layer. All state management is handled via in-memory rate limit counters that reset with each test run.

#### External Service Mocking

**Not Applicable.** The system has no external service dependencies. All functionality is self-contained within the Express middleware pipeline.

#### 6.6.2.3 End-to-End Testing

#### E2E Test Applicability Statement

**Comprehensive E2E testing is limited for this system.** As a security middleware demonstration project without frontend components or database persistence, end-to-end testing is constrained to API-level validation through Supertest integration tests.

| E2E Category | Status | Notes |
|--------------|--------|-------|
| UI Automation | ❌ Not Applicable | No frontend components |
| Cross-browser Testing | ❌ Not Applicable | Server-side only |
| Database E2E | ❌ Not Applicable | No database layer |
| API E2E | ✅ Implemented | Via Supertest integration tests |

#### E2E Test Scenarios Covered

| Scenario | Test Suite | Verification |
|----------|------------|--------------|
| Health endpoint accessibility | Integration | All 4 health endpoints respond correctly |
| Security header injection | `headers.test.js` | Headers present on all response types |
| CORS origin validation | `cors.test.js` | Allow/deny behavior for cross-origin requests |
| Rate limit enforcement | `rateLimit.test.js` | 429 responses after limit exceeded |
| Input validation chain | `validation.test.js` | 400 responses for invalid input |

---

### 6.6.3 Test Execution Flow

#### 6.6.3.1 Test Execution Architecture

```mermaid
flowchart TD
    subgraph TestExecution[Test Execution Flow]
        Start["npm test"]
        NodeOptions["Set NODE_OPTIONS flag"]
        JestInit["Jest Initialization"]
        LoadConfig["Load jest config"]
        DiscoverTests["Discover Test Files"]
    end
    
    subgraph TestSuites[Security Test Suites]
        CORS["cors.test.js"]
        Headers["headers.test.js"]
        RateLimit["rateLimit.test.js"]
        Validation["validation.test.js"]
    end
    
    subgraph Execution[Test Execution]
        CreateApp["Create Test App Instance"]
        SupertestReq["Supertest HTTP Request"]
        MiddlewarePipeline["Middleware Pipeline"]
        Assertions["Jest Assertions"]
    end
    
    subgraph Results[Results Processing]
        CollectResults["Collect Results"]
        GenerateReport["Generate Report"]
        ExitCode{"All Pass?"}
        Exit0["Exit Code 0"]
        Exit1["Exit Code 1"]
    end
    
    Start --> NodeOptions
    NodeOptions --> JestInit
    JestInit --> LoadConfig
    LoadConfig --> DiscoverTests
    DiscoverTests --> CORS
    DiscoverTests --> Headers
    DiscoverTests --> RateLimit
    DiscoverTests --> Validation
    
    CORS --> CreateApp
    Headers --> CreateApp
    RateLimit --> CreateApp
    Validation --> CreateApp
    
    CreateApp --> SupertestReq
    SupertestReq --> MiddlewarePipeline
    MiddlewarePipeline --> Assertions
    Assertions --> CollectResults
    
    CollectResults --> GenerateReport
    GenerateReport --> ExitCode
    ExitCode -->|Yes| Exit0
    ExitCode -->|No| Exit1
```

#### 6.6.3.2 Test Scripts

| Script | Command | Purpose |
|--------|---------|---------|
| `npm test` | `NODE_OPTIONS='--experimental-vm-modules' jest` | Run all tests |
| `npm run test:security` | `NODE_OPTIONS='--experimental-vm-modules' jest tests/security` | Security tests only |

---

### 6.6.4 Security Test Categories

#### 6.6.4.1 CORS Tests (`cors.test.js`)

| Test Category | Test Cases |
|---------------|------------|
| Allowed Origins | Whitelisted origins receive CORS headers |
| Blocked Origins | Non-whitelisted origins receive 403 |
| Preflight Handling | OPTIONS requests return 200 with proper headers |
| Credentials | `Access-Control-Allow-Credentials: true` present |
| Max-Age Caching | Preflight cache headers verified |
| HTTP Methods | Allowed methods in response headers |
| Allowed Headers | `Content-Type`, `Authorization` permitted |
| Edge Cases | Empty origin, malformed origin, case sensitivity |

#### 6.6.4.2 Security Headers Tests (`headers.test.js`)

| Header | Test Verification |
|--------|-------------------|
| Content-Security-Policy | CSP directive presence and format |
| Strict-Transport-Security | HSTS max-age and flags |
| X-Frame-Options | SAMEORIGIN value |
| X-Content-Type-Options | nosniff value |
| X-Powered-By | Header removal verification |
| Referrer-Policy | no-referrer value |
| X-XSS-Protection | Disabled (modern best practice) |
| X-DNS-Prefetch-Control | off value |
| X-Permitted-Cross-Domain-Policies | none value |

#### 6.6.4.3 Rate Limiting Tests (`rateLimit.test.js`)

| Test Category | Test Cases |
|---------------|------------|
| Under Limit | 200 status when within limits |
| At Limit | Boundary behavior at exact limit |
| Over Limit | 429 status when limit exceeded |
| Draft-8 Headers | `RateLimit-Limit`, `RateLimit-Remaining`, `RateLimit-Reset` |
| Legacy Headers | Absence of deprecated `X-RateLimit-*` headers |
| Window Reset | Counter reset after window expiry |
| Multiple Profiles | General, Auth, Public limiter verification |
| Custom Limiter | Factory function testing |
| Retry-After | Header presence on 429 responses |

#### 6.6.4.4 Input Validation Tests (`validation.test.js`)

| Validation Category | Test Cases |
|--------------------|------------|
| String Validation | Type, length, trim behavior |
| Email Validation | Format, normalization |
| Integer Validation | Range, type coercion |
| Boolean Validation | Type acceptance |
| ID Validation | UUID, integer, MongoDB ObjectId formats |
| XSS Prevention | Script tags, event handlers, javascript: protocol |
| SQL Injection | Common injection payload handling |
| Array Validation | Array input with per-item validation |
| Sanitization | HTML entity encoding, control character removal |

---

### 6.6.5 Test Environment Architecture

#### 6.6.5.1 Test Environment Diagram

```mermaid
flowchart TB
    subgraph TestEnvironment["Test Environment"]
        direction TB
        
        subgraph JestRunner["Jest Test Runner"]
            NodeOptions["NODE_OPTIONS: experimental-vm-modules"]
            JestConfig["jest.config.js"]
        end
        
        subgraph TestSuites["Test Suites"]
            SecurityTests["tests - security"]
        end
        
        subgraph AppUnderTest["Application Under Test"]
            ExpressApp["Express Application"]
            Middleware["Security Middleware"]
            Routes["Health Routes"]
        end
        
        subgraph Isolation["Test Isolation"]
            EnvVars["NODE_ENV = test"]
            NoAutoStart["NO_AUTO_START = true"]
            FreshLimiters["Fresh Rate Limiter Instances"]
        end
    end
    
    JestRunner --> TestSuites
    TestSuites --> AppUnderTest
    Isolation --> AppUnderTest
```

#### 6.6.5.2 Test Isolation Mechanisms

| Mechanism | Purpose |
|-----------|---------|
| `NODE_ENV=test` | Prevents server auto-start during test import |
| Fresh app instances | Each test suite creates isolated Express instances |
| Short window timeouts | 100ms windows for rapid rate limit reset testing |
| No shared state | Rate limit counters reset per limiter instance |

---

### 6.6.6 Test Automation

#### 6.6.6.1 CI/CD Integration Status

| Component | Status | Notes |
|-----------|--------|-------|
| CI/CD Pipeline | **Not Implemented** | Planned for Phase 2 |
| Estimated Effort | 5.8 hours | As documented in roadmap |
| Current Execution | Manual | `npm test` and `npm run test:security` |

#### 6.6.6.2 Automated Test Triggers

**Currently Not Implemented.** When CI/CD is implemented in Phase 2, the following triggers are recommended:

| Trigger | Recommended Action |
|---------|-------------------|
| Pull Request | Run full test suite |
| Push to main | Run full test suite + coverage report |
| Scheduled (nightly) | Run full test suite with extended timeout |
| Pre-deploy | Run security tests as quality gate |

#### 6.6.6.3 Test Execution Commands

| Command | Purpose | Coverage |
|---------|---------|----------|
| `npm test` | Full test suite execution | All 140 tests |
| `npm run test:security` | Security-focused subset | Security tests only |
| `npm test -- --coverage` | Coverage report generation | All tests with metrics |

#### 6.6.6.4 Parallel Test Execution

Jest executes tests in parallel by default within the Node.js environment:

| Configuration | Value | Impact |
|---------------|-------|--------|
| Default Workers | CPU cores - 1 | Automatic parallelization |
| `forceExit: true` | Enabled | Prevents hanging on async cleanup |
| `detectOpenHandles: true` | Enabled | Identifies resource leaks |

#### 6.6.6.5 Failed Test Handling

| Behavior | Configuration |
|----------|---------------|
| Exit Code | Non-zero on any failure |
| Verbose Output | Enabled—full test descriptions |
| Stack Traces | Included in failure output |
| Test Isolation | Failed tests don't affect other test files |

---

### 6.6.7 Quality Metrics

#### 6.6.7.1 Test Success Rate Requirements

| Metric | Target | Current Status |
|--------|--------|----------------|
| Test Pass Rate | 100% | ✅ 140/140 passing |
| Zero Failures | Required for merge | Enforced manually |
| Flaky Test Tolerance | 0% | No flaky tests identified |

#### 6.6.7.2 Code Coverage Targets

| Coverage Type | Target | Notes |
|---------------|--------|-------|
| Statement Coverage | Not enforced | Future enhancement |
| Branch Coverage | Not enforced | Future enhancement |
| Function Coverage | Not enforced | Future enhancement |
| Line Coverage | Not enforced | Future enhancement |

**Coverage Collection Configuration:**
- Collects from: `src/**/*.js`
- Excludes: `src/index.js` (entry point with server startup logic)

#### 6.6.7.3 Performance Test Thresholds

Based on the functional requirements documented in Section 2.2, the following performance targets apply to tested functionality:

| Operation | Target Latency | Validation Method |
|-----------|---------------|-------------------|
| Header injection | < 1ms | Manual verification |
| Origin validation | < 1ms | Manual verification |
| Rate check | < 1ms | Manual verification |
| Validation execution | < 5ms per request | Manual verification |
| Health check response | < 10ms | Manual verification |

#### 6.6.7.4 Quality Gates

| Gate | Criteria | Enforcement |
|------|----------|-------------|
| All Tests Pass | 140/140 tests | Manual check |
| No Security Regressions | Security test suite green | `npm run test:security` |
| No Open Handles | `detectOpenHandles` passes | Jest configuration |
| Clean Exit | `forceExit` succeeds | Jest configuration |

---

### 6.6.8 Security Testing Requirements

#### 6.6.8.1 Security Test Coverage Matrix

| Security Control | Test Suite | Requirement ID |
|-----------------|------------|----------------|
| CORS Protection | `cors.test.js` | F-002-RQ-001 through F-002-RQ-004 |
| Security Headers | `headers.test.js` | F-001-RQ-001 through F-001-RQ-005 |
| Rate Limiting | `rateLimit.test.js` | F-003-RQ-001 through F-003-RQ-004 |
| Input Validation | `validation.test.js` | F-004-RQ-001 through F-004-RQ-005 |
| Error Handling | Various | F-007-RQ-001 through F-007-RQ-005 |

#### 6.6.8.2 Security Test Data Flow

```mermaid
flowchart LR
    subgraph SecurityTestDataFlow["Security Test Data Flow"]
        direction LR
        
        subgraph TestInputs["Test Inputs"]
            Origins["Origin Headers"]
            Payloads["XSS and SQL Payloads"]
            RateRequests["Repeated Requests"]
            ValidationData["Valid and Invalid Data"]
        end
        
        subgraph Middleware["Middleware Under Test"]
            CORSMiddleware["CORS Middleware"]
            HelmetMiddleware["Helmet Middleware"]
            RateLimiter["Rate Limiter"]
            Validator["Input Validator"]
        end
        
        subgraph Verification["Verification Points"]
            HeaderCheck["Response Header Verification"]
            StatusCheck["HTTP Status Code Check"]
            BodyCheck["Response Body Validation"]
        end
        
        Origins --> CORSMiddleware
        CORSMiddleware --> HeaderCheck
        
        Payloads --> Validator
        Validator --> BodyCheck
        
        RateRequests --> RateLimiter
        RateLimiter --> StatusCheck
        
        ValidationData --> Validator
        HelmetMiddleware --> HeaderCheck
    end
```

#### 6.6.8.3 Injection Attack Test Coverage

| Attack Vector | Test Coverage | Sample Payloads |
|---------------|---------------|-----------------|
| XSS - Script Tags | ✅ Comprehensive | `<script>`, `<img onerror>` |
| XSS - Event Handlers | ✅ Comprehensive | `onclick`, `onload`, `onerror` |
| XSS - Protocol Injection | ✅ Comprehensive | `javascript:`, `data:` |
| SQL Injection | ✅ Comprehensive | `OR 1=1`, `UNION SELECT`, `DROP TABLE` |
| HTML Injection | ✅ Comprehensive | `<div>`, `<iframe>` |

---

### 6.6.9 Test Strategy Diagram

#### 6.6.9.1 Overall Test Architecture

```mermaid
flowchart TB
    subgraph TestStrategy["Testing Strategy Architecture"]
        subgraph Layer1["Unit and Integration Layer"]
            Jest["Jest Test Runner"]
            Supertest["Supertest HTTP Client"]
        end
        
        subgraph Layer2["Test Categories"]
            CORSTests["CORS Tests: 18 tests"]
            HeaderTests["Header Tests: 10 tests"]
            RateLimitTests["Rate Limit Tests: 30 tests"]
            ValidationTests["Validation Tests: 60 tests"]
        end
        
        subgraph Layer3["Application Under Test"]
            ExpressApp["Express Application"]
            SecurityMiddleware["Security Middleware Pipeline"]
            HealthRoutes["Health Endpoints"]
        end
        
        subgraph Layer4["Assertions"]
            StatusCodes["HTTP Status Codes"]
            ResponseHeaders["Response Headers"]
            ResponseBody["Response Body"]
            ErrorFormats["Error Response Format"]
        end
    end
    
    Jest --> Supertest
    Supertest --> CORSTests
    Supertest --> HeaderTests
    Supertest --> RateLimitTests
    Supertest --> ValidationTests
    
    CORSTests --> ExpressApp
    HeaderTests --> ExpressApp
    RateLimitTests --> ExpressApp
    ValidationTests --> ExpressApp
    
    ExpressApp --> SecurityMiddleware
    SecurityMiddleware --> HealthRoutes
    
    HealthRoutes --> StatusCodes
    HealthRoutes --> ResponseHeaders
    HealthRoutes --> ResponseBody
    HealthRoutes --> ErrorFormats
```

---

### 6.6.10 Test Requirements Traceability

#### 6.6.10.1 Functional Requirements to Test Mapping

| Requirement ID | Requirement Description | Test File | Test Coverage |
|----------------|------------------------|-----------|---------------|
| F-001-RQ-001 | CSP header present | `headers.test.js` | ✅ Verified |
| F-001-RQ-002 | HSTS header present | `headers.test.js` | ✅ Verified |
| F-001-RQ-003 | X-Frame-Options set | `headers.test.js` | ✅ Verified |
| F-001-RQ-004 | X-Content-Type-Options set | `headers.test.js` | ✅ Verified |
| F-001-RQ-005 | X-Powered-By removed | `headers.test.js` | ✅ Verified |
| F-002-RQ-001 | Origin whitelist validation | `cors.test.js` | ✅ Verified |
| F-002-RQ-002 | Preflight handling | `cors.test.js` | ✅ Verified |
| F-002-RQ-003 | Credentials support | `cors.test.js` | ✅ Verified |
| F-002-RQ-004 | Non-whitelisted rejection | `cors.test.js` | ✅ Verified |
| F-003-RQ-001 | Request limit enforcement | `rateLimit.test.js` | ✅ Verified |
| F-003-RQ-002 | Rate limit headers | `rateLimit.test.js` | ✅ Verified |
| F-003-RQ-003 | Multiple profiles | `rateLimit.test.js` | ✅ Verified |
| F-004-RQ-001 | String validation | `validation.test.js` | ✅ Verified |
| F-004-RQ-002 | HTML sanitization | `validation.test.js` | ✅ Verified |
| F-004-RQ-003 | Email validation | `validation.test.js` | ✅ Verified |
| F-004-RQ-004 | Numeric validation | `validation.test.js` | ✅ Verified |
| F-004-RQ-005 | Structured validation errors | `validation.test.js` | ✅ Verified |

---

### 6.6.11 Future Testing Enhancements

#### 6.6.11.1 Planned Improvements

| Enhancement | Priority | Phase | Estimated Effort |
|-------------|----------|-------|------------------|
| CI/CD Integration | High | Phase 2 | 5.8 hours |
| Code Coverage Enforcement | Medium | Phase 2 | 2 hours |
| Performance Benchmarks | Low | Phase 3 | 4 hours |
| Contract Testing | Low | Phase 3 | 6 hours |

#### 6.6.11.2 CI/CD Integration Roadmap

When CI/CD is implemented, the following pipeline stages are recommended:

```mermaid
flowchart LR
    subgraph CICDPipeline["Proposed CI/CD Pipeline"]
        Trigger["Git Push or PR"]
        Install["npm ci"]
        Lint["npm run lint"]
        Test["npm test"]
        Coverage["Coverage Report"]
        SecurityScan["npm audit"]
        Deploy{"All Passed?"}
        Success["Deploy Ready"]
        Failure["Block Merge"]
        
        Trigger --> Install
        Install --> Lint
        Lint --> Test
        Test --> Coverage
        Coverage --> SecurityScan
        SecurityScan --> Deploy
        Deploy -->|Yes| Success
        Deploy -->|No| Failure
    end
```

---

### 6.6.12 Testing Tools and Dependencies

#### 6.6.12.1 Test Dependencies

| Package | Version | Category | Purpose |
|---------|---------|----------|---------|
| jest | ^29.7.0 | devDependency | Test runner and assertion framework |
| supertest | ^7.0.0 | devDependency | HTTP endpoint testing |
| nodemon | ^3.1.0 | devDependency | Development server (not testing) |

#### 6.6.12.2 ES Modules Support

The test suite uses native ES Modules without transpilation:

| Configuration | Value | Requirement |
|---------------|-------|-------------|
| Node.js Option | `--experimental-vm-modules` | Required for Jest ES Modules |
| Transform | `{}` (empty) | No Babel or transpilation |
| File Extension | `.js` | Standard JavaScript files |

---

### 6.6.13 Summary

#### 6.6.13.1 Testing Strategy Classification

| Aspect | Classification |
|--------|---------------|
| Testing Approach | Security-focused regression testing |
| Framework | Jest with Supertest integration |
| Coverage | 4 security middleware categories |
| Automation | Manual execution (CI/CD planned) |
| Quality Gate | 100% test pass rate |

#### 6.6.13.2 Key Testing Characteristics

1. **Security-First Testing** — All 140 tests focus on validating security middleware functionality
2. **Integration-Level Focus** — Tests verify complete middleware pipeline through HTTP requests
3. **Minimal Mocking** — Uses real Express applications rather than extensive mocks
4. **ES Modules Native** — No transpilation required; runs directly on Node.js
5. **Production-Ready Patterns** — Test harness patterns suitable for expansion

#### 6.6.13.3 Test Suite Health

| Metric | Status |
|--------|--------|
| Total Tests | 140 |
| Passing Rate | 100% |
| Flaky Tests | 0 |
| Coverage Enforced | No (future enhancement) |
| CI/CD Integrated | No (Phase 2 planned) |

---

### 6.6.14 References

#### Source Files Examined

- `jest.config.js` — Jest configuration for ES Modules and test patterns
- `package.json` — Test scripts, dependencies, and versions
- `tests/security/cors.test.js` — CORS policy validation test suite
- `tests/security/headers.test.js` — Security header verification test suite
- `tests/security/rateLimit.test.js` — Rate limiting behavior test suite
- `tests/security/validation.test.js` — Input validation test suite
- `src/index.js` — Application entry point with test mode detection
- `.env.example` — Environment configuration template

#### Technical Specification Sections Referenced

- Section 2.2 FUNCTIONAL REQUIREMENTS TABLES — Test requirements and acceptance criteria
- Section 3.7 DEVELOPMENT & DEPLOYMENT — Testing framework specifications
- Section 5.2 COMPONENT DETAILS — Middleware implementations being tested
- Section 6.4 Security Architecture — Security testing coverage requirements
- Section 6.5 MONITORING AND OBSERVABILITY — Performance targets and SLA thresholds

#### Folders Examined

- `tests/` — Test folder structure
- `tests/security/` — Security test files
- `src/middleware/` — Middleware implementations under test
- `src/config/` — Configuration modules tested

# 7. User Interface Design

## 7.1 OVERVIEW

### 7.1.1 Applicability Statement

**No user interface required.**

The `secure-express-api` is a **pure backend REST API server** with no user interface components. This project is explicitly designed as a security middleware demonstration platform and Backprop integration test project, serving as a representative Node.js application for validating code analysis and AI-assisted development workflows.

### 7.1.2 Design Decision Rationale

The absence of a user interface is a deliberate architectural decision aligned with the project's scope and purpose:

| Decision Factor | Rationale |
|-----------------|-----------|
| **Project Purpose** | Test project for Backprop integration—UI is outside the validation scope |
| **Architectural Focus** | Security middleware pipeline demonstration, not application frontend |
| **System Boundaries** | API endpoints serve as the sole interaction interface |
| **Response Format** | All endpoints return JSON for programmatic consumption |
| **Deployment Context** | Backend service designed for integration with external clients |

### 7.1.3 Evidence of No UI Implementation

Analysis of the repository confirms the complete absence of frontend components:

```mermaid
flowchart TB
    subgraph RepositoryStructure["Repository Structure Analysis"]
        subgraph Present["Present - Backend Components"]
            SrcIndex["src/index.js - Express Entry Point"]
            Config["src/config/ - Security Configuration"]
            Middleware["src/middleware/ - Security Middleware"]
            Routes["src/routes/ - API Route Handlers"]
        end
        
        subgraph Absent["Absent - Frontend Components"]
            NoPublic["No public/ or static/"]
            NoViews["No views/ or templates/"]
            NoFrontend["No frontend/ or client/"]
            NoUIFiles["No .html, .css, .jsx, .tsx, .vue files"]
        end
    end
    
    subgraph Dependencies["Dependency Analysis"]
        subgraph BackendDeps["Backend Dependencies Present"]
            Express["express v4.21.0"]
            Helmet["helmet v8.1.0"]
            Cors["cors v2.8.5"]
            RateLimit["express-rate-limit v8.2.1"]
            Validator["express-validator v7.3.1"]
        end
        
        subgraph FrontendDeps["Frontend Dependencies Absent"]
            NoReact["No React/Vue/Angular"]
            NoWebpack["No Webpack/Vite"]
            NoSass["No Sass/Less/Tailwind"]
            NoTemplating["No EJS/Pug/Handlebars"]
        end
    end
```

#### Filesystem Verification

| Expected UI Folder | Status | Notes |
|-------------------|--------|-------|
| `public/` | Not present | No static file serving directory |
| `static/` | Not present | No static assets directory |
| `views/` | Not present | No server-side rendering templates |
| `templates/` | Not present | No templating directory |
| `frontend/` | Not present | No frontend application |
| `client/` | Not present | No client-side code |
| `assets/` | Not present | No asset files |

#### File Type Verification

| UI File Types | Status |
|--------------|--------|
| `.html` files | None found |
| `.css` / `.scss` / `.less` files | None found |
| `.jsx` / `.tsx` files | None found |
| `.vue` / `.svelte` files | None found |
| `.ejs` / `.pug` / `.hbs` templates | None found |

---

## 7.2 API-ONLY ARCHITECTURE

### 7.2.1 System Interface Model

The `secure-express-api` exposes a JSON-based REST API as its sole interaction interface. External systems (clients, orchestration platforms, monitoring tools) interact with the system exclusively through HTTP/HTTPS requests:

```mermaid
flowchart TB
    subgraph ExternalClients["External Clients - Not Part of This System"]
        WebApps["Web Applications - React, Vue, Angular"]
        MobileApps["Mobile Applications - iOS, Android"]
        CLITools["CLI Tools - curl, httpie"]
        TestSuites["Test Suites - Jest, Postman"]
    end
    
    subgraph InfraClients["Infrastructure Clients"]
        K8s["Kubernetes - kubelet"]
        LB["Load Balancer - Nginx, HAProxy"]
        Monitor["Monitoring - Prometheus, Datadog"]
    end
    
    subgraph SystemBoundary["secure-express-api Boundary"]
        subgraph TransportLayer["Transport Layer"]
            HTTP["HTTP Server - Port 3000"]
            HTTPS["HTTPS Server - Port 3443"]
        end
        
        subgraph APILayer["REST API Layer"]
            Discovery["GET /api - API Discovery"]
            Health["GET /api/health - Health Probes"]
        end
        
        subgraph ResponseFormat["Response Format"]
            JSON["JSON Only - application/json"]
        end
    end
    
    WebApps --> HTTP
    WebApps --> HTTPS
    MobileApps --> HTTPS
    CLITools --> HTTP
    TestSuites --> HTTP
    
    K8s --> Health
    LB --> HTTP
    Monitor --> Health
    
    HTTP --> APILayer
    HTTPS --> APILayer
    APILayer --> JSON
```

### 7.2.2 Server Configuration Analysis

The Express.js server configuration in `src/index.js` confirms no UI rendering capabilities:

| Configuration Aspect | Implementation | UI Implication |
|---------------------|----------------|----------------|
| **View Engine** | Not configured | No server-side rendering |
| **Static File Serving** | `express.static()` not invoked | No static asset delivery |
| **Body Parsing** | `express.json()`, `express.urlencoded()` | JSON/form API input only |
| **Response Methods** | `res.json()`, `res.status()` | JSON responses only |
| **Template Rendering** | `res.render()` not used | No HTML page generation |

### 7.2.3 Available API Endpoints

All system interactions occur through the following JSON API endpoints:

| Endpoint | Method | Purpose | Response Format |
|----------|--------|---------|-----------------|
| `/api` | GET | API discovery and identity metadata | JSON |
| `/api/health` | GET | Basic health status check | JSON |
| `/api/health/ready` | GET | Kubernetes readiness probe | JSON |
| `/api/health/live` | GET | Kubernetes liveness probe | JSON |
| `/api/health/info` | GET | Application metadata and version | JSON |

---

## 7.3 CLIENT INTEGRATION INTERFACE

### 7.3.1 Frontend Integration Boundaries

While this system does not include a user interface, it is designed to support integration with external frontend applications through its REST API. The following configurations facilitate client application integration:

```mermaid
flowchart LR
    subgraph FrontendApp["External Frontend Application"]
        UI["User Interface"]
        HTTPClient["HTTP Client"]
    end
    
    subgraph SecureExpressAPI["Secure Express API"]
        subgraph IntegrationLayer["Integration Support Layer"]
            CORS["CORS Configuration"]
            RateLimit["Rate Limiting"]
            SecHeaders["Security Headers"]
        end
        
        subgraph APIEndpoints["API Endpoints"]
            REST["REST API Endpoints"]
        end
    end
    
    UI --> HTTPClient
    HTTPClient -- "Cross Origin Request" --> CORS
    CORS -- "Origin Validated" --> RateLimit
    RateLimit -- "Quota Checked" --> SecHeaders
    SecHeaders -- "Headers Applied" --> REST
    REST -- "JSON Response" --> HTTPClient
```

### 7.3.2 CORS Configuration for Frontend Clients

The system's CORS configuration in `src/config/cors.config.js` pre-authorizes common development frontend origins:

| Allowed Origin | Framework | Purpose |
|----------------|-----------|---------|
| `http://localhost:3000` | React (Create React App) | React default development server |
| `http://localhost:5173` | Vite | Vite default development server |
| `http://localhost:5174` | Vite | Vite alternative port |
| `http://localhost:8080` | Vue CLI / Webpack Dev Server | Common development port |
| `http://127.0.0.1:*` variants | Various | Loopback address equivalents |

#### CORS Response Headers

| Header | Value | Purpose |
|--------|-------|---------|
| `Access-Control-Allow-Origin` | Validated origin | Permits cross-origin requests |
| `Access-Control-Allow-Methods` | GET, POST, PUT, DELETE, PATCH | Allowed HTTP methods |
| `Access-Control-Allow-Headers` | Content-Type, Authorization | Allowed request headers |
| `Access-Control-Allow-Credentials` | true | Enables cookie transmission |
| `Access-Control-Max-Age` | 86400 (24 hours) | Preflight response caching |

### 7.3.3 Rate Limit Headers for Client Awareness

External clients receive rate limit information through standardized response headers (Draft-8 specification):

| Header | Description | Client Usage |
|--------|-------------|--------------|
| `RateLimit-Limit` | Maximum requests allowed in window | Display quota limits |
| `RateLimit-Remaining` | Remaining requests in current window | Show remaining quota |
| `RateLimit-Reset` | Window reset timestamp (Unix epoch) | Calculate retry timing |
| `Retry-After` | Seconds to wait (429 responses only) | Implement backoff logic |

### 7.3.4 Security Headers for Browser Clients

All API responses include security headers via Helmet.js that protect browser-based clients:

| Header | Value | Browser Protection |
|--------|-------|--------------------|
| `Content-Security-Policy` | Environment-specific | XSS prevention |
| `Strict-Transport-Security` | max-age=31536000; includeSubDomains; preload | HTTPS enforcement |
| `X-Frame-Options` | SAMEORIGIN | Clickjacking prevention |
| `X-Content-Type-Options` | nosniff | MIME sniffing prevention |
| `Referrer-Policy` | no-referrer | Information leakage prevention |

---

## 7.4 API RESPONSE SCHEMAS

### 7.4.1 Response Format Specifications

Although no UI exists, the following JSON response schemas define the data contracts that client applications would consume:

#### Success Response Schema

```
{
  "status": string,      // Status indicator ("ok", "ready", "alive")
  "timestamp": string,   // ISO 8601 timestamp
  "uptime": number,      // Process uptime in seconds (optional)
  "version": string,     // Application version (optional)
  "environment": string, // Runtime environment (optional)
  "nodeVersion": string, // Node.js version (optional)
  "checks": object       // Dependency check results (optional)
}
```

#### Error Response Schema

```
{
  "success": false,      // Always false for errors
  "message": string,     // User-safe error description
  "timestamp": string,   // ISO 8601 timestamp
  "path": string,        // Request URL path
  "method": string       // HTTP method used
}
```

### 7.4.2 Endpoint Response Examples

| Endpoint | Response Fields |
|----------|-----------------|
| `/api` | `message`, `version`, `documentation`, `endpoints` |
| `/api/health` | `status`, `timestamp` |
| `/api/health/ready` | `status`, `timestamp`, `checks` |
| `/api/health/live` | `status`, `timestamp`, `uptime` |
| `/api/health/info` | `status`, `uptime`, `version`, `environment`, `nodeVersion` |

---

## 7.5 VISUAL DESIGN CONSIDERATIONS

### 7.5.1 Not Applicable

Visual design considerations are **not applicable** to this system. As a pure backend REST API:

- No visual styling or theming is implemented
- No CSS frameworks or design systems are included
- No responsive design or accessibility (a11y) patterns are required
- No component libraries or UI kits are present

### 7.5.2 Client Application Recommendations

For teams developing frontend applications that consume this API, the following recommendations apply:

| Consideration | Recommendation |
|---------------|----------------|
| **Error Display** | Parse error response schema to display user-friendly messages |
| **Rate Limit Feedback** | Use `RateLimit-*` headers to show quota status in UI |
| **Loading States** | Implement loading indicators during API requests |
| **Retry Logic** | Use `Retry-After` header value for exponential backoff |
| **Offline Handling** | Cache health check responses for connectivity status |

---

## 7.6 SCREENS AND USER INTERACTIONS

### 7.6.1 Not Applicable

Screen definitions and user interaction flows are **not applicable** to this system.

The `secure-express-api` provides no:
- User-facing screens or pages
- Interactive user workflows
- Form inputs or data entry interfaces
- Navigation structures
- Authentication screens (authentication is not implemented)
- Dashboard or administrative interfaces

### 7.6.2 Interaction Model Summary

All interactions with the system are programmatic API calls:

```mermaid
flowchart TB
    subgraph InteractionModel["System Interaction Model"]
        subgraph NotSupported["Not Supported"]
            Browser["Direct Browser Navigation"]
            Forms["HTML Form Submission"]
            Rendering["Server-Side Page Rendering"]
        end
        
        subgraph Supported["Supported"]
            RESTAPI["REST API Requests"]
            JSONResp["JSON Responses"]
            HealthProbes["Health Probe Polling"]
        end
    end
```

---

## 7.7 SUMMARY

### 7.7.1 UI Architecture Classification

| Aspect | Classification |
|--------|----------------|
| UI Type | **None** — Backend API only |
| Rendering | **None** — JSON responses only |
| Static Assets | **None** — No static file serving |
| Templates | **None** — No server-side rendering |
| Frontend Framework | **None** — No client-side code |

### 7.7.2 Key Findings

| Finding | Status |
|---------|--------|
| User Interface Components | **Not Implemented** — Outside project scope |
| View Engine Configuration | **Not Present** — No template rendering |
| Static File Middleware | **Not Present** — No asset serving |
| Frontend Dependencies | **Not Present** — Backend dependencies only |
| Client Integration Support | **Implemented** — CORS, rate limit headers, security headers |

### 7.7.3 Architectural Confirmation

The absence of a user interface in `secure-express-api` is:

1. **Intentional** — Explicitly aligned with the test project purpose for Backprop integration
2. **Appropriate** — Backend security middleware demonstration does not require UI
3. **Consistent** — Reflected across all configuration files, dependencies, and route handlers
4. **Integration-Ready** — CORS configuration and response headers support external client applications

---

## 7.8 REFERENCES

#### Source Files Examined

| File Path | Relevance |
|-----------|-----------|
| `src/index.js` | Confirmed no view engine, no static serving, API-only configuration |
| `src/routes/index.js` | JSON API discovery endpoint only |
| `src/routes/health.routes.js` | JSON health probe endpoints only |
| `src/config/cors.config.js` | Frontend origin whitelist configuration |
| `src/config/helmet.config.js` | Browser security header configuration |
| `src/config/rateLimit.config.js` | Client quota header configuration |
| `package.json` | Confirmed backend-only dependencies, no frontend frameworks |

#### Folders Analyzed

| Folder Path | Analysis Result |
|-------------|-----------------|
| `/` (root) | Backend project structure, no frontend folders present |
| `src/` | Express app files, config, middleware, routes only |
| `src/routes/` | API route handlers returning JSON only |
| `src/config/` | Security configuration modules for API protection |

#### Technical Specification Sections Referenced

- Section 1.2 System Overview — Confirmed API-only architecture and project scope
- Section 2.1 Feature Catalog — All features are backend security controls
- Section 3.3 Frameworks & Libraries — No frontend frameworks listed
- Section 5.1 High-Level Architecture — Security middleware pipeline, no UI layer
- Section 6.3 Integration Architecture — REST API design and client integration specifications

# 8. Infrastructure

## 8.1 OVERVIEW

### 8.1.1 Infrastructure Applicability Statement

**Detailed Infrastructure Architecture is not applicable for this system.**

The secure-express-api is a **test project for Backprop integration testing**—a "Hello World" Node.js Express.js server implemented as a single-process monolithic application designed as a reference implementation for security middleware patterns. The system intentionally excludes production infrastructure components while providing container-ready patterns for future deployment scenarios.

### 8.1.2 Rationale for Non-Applicability

| Criterion | Assessment | Evidence |
|-----------|------------|----------|
| **Project Purpose** | Test project for Backprop integration | Section 1.1 Executive Summary |
| **Architecture Style** | Single-process middleware pipeline | Not distributed services |
| **Deployment Model** | Local development / single container | No orchestration required |
| **State Management** | In-memory (rate limits) | No distributed state |
| **External Dependencies** | Zero databases, caches, queues | Self-contained application |

### 8.1.3 Infrastructure Component Status

The following infrastructure components have been explicitly evaluated and excluded from the current implementation:

| Component | Current Status | Future Phase | Rationale |
|-----------|----------------|--------------|-----------|
| **Docker** | Not Implemented | Phase 3 | Test project scope |
| **CI/CD Pipeline** | Not Implemented | Phase 2 (est. 5.8 hours) | Outside current phase |
| **Infrastructure as Code** | Not Implemented | Out of scope | Test project limitation |
| **Container Registry** | Not Implemented | Phase 3 | Requires Docker first |
| **Container Orchestration** | Not Implemented | Out of scope | Single-process design |

### 8.1.4 Explicitly Excluded Infrastructure Elements

The project scope documentation explicitly excludes the following infrastructure components:

| Feature | Reason for Exclusion |
|---------|----------------------|
| Redis Rate Limit Store | Single-process scope—in-memory sufficient |
| Message Queues (RabbitMQ, Kafka) | No asynchronous processing requirements |
| Service Mesh (Istio, Linkerd) | Not a microservices architecture |
| Secrets Management (Vault) | Environment variables sufficient for test scope |
| API Gateway | Direct HTTP/HTTPS access pattern |
| Load Balancer | Single-process deployment model |
| Service Discovery (Consul, etcd) | No distributed services |

---

## 8.2 MINIMAL BUILD AND DISTRIBUTION REQUIREMENTS

### 8.2.1 Build System Assessment

The secure-express-api requires **no build step** for execution. The application runs native ES Modules directly on the Node.js runtime without transpilation, bundling, or compilation.

#### Build System Configuration

| Aspect | Approach | Justification |
|--------|----------|---------------|
| **Transpilation** | None | Native ES Modules run directly |
| **Bundling** | None | Server-side application; no client bundle required |
| **Minification** | None | Not applicable for Node.js runtime |
| **Type Checking** | None | Pure JavaScript (no TypeScript) |
| **Asset Pipeline** | None | API-only; no static assets |

### 8.2.2 Runtime Requirements

## Node.js Runtime Specification

| Requirement | Specification | Purpose |
|-------------|---------------|---------|
| **Node.js Version** | ≥20.0.0 (LTS) | ES Module support, modern JavaScript features |
| **npm Version** | ≥10.0.0 | Package management with lock file support |
| **Module System** | ES Modules (ESM) | Modern `import`/`export` syntax |
| **Lock File** | `package-lock.json` | Reproducible dependency resolution |
| **Registry** | https://registry.npmjs.org | Official npm package registry |

```mermaid
flowchart LR
    subgraph RuntimeRequirements["Runtime Requirements"]
        NodeJS["Node.js v20.0.0+"]
        npm["npm v10.0.0+"]
        ESM["ES Modules"]
    end
    
    subgraph PackageManagement["Package Management"]
        Registry["npm Registry"]
        Lock["package-lock.json"]
        Deps["Dependencies"]
    end
    
    subgraph Application["Application"]
        Source["src/index.js"]
        Config["Configuration"]
        Routes["Route Handlers"]
    end
    
    NodeJS --> Source
    npm --> Registry
    Registry --> Deps
    Lock --> Deps
    Deps --> Source
    Source --> Config
    Source --> Routes
```

### 8.2.3 npm Scripts for Application Lifecycle

The application defines four npm scripts for development and production execution:

| Script | Command | Purpose | Environment |
|--------|---------|---------|-------------|
| `start` | `node src/index.js` | Production server startup | Production |
| `dev` | `nodemon src/index.js` | Development server with hot reload | Development |
| `test` | `NODE_OPTIONS='--experimental-vm-modules' jest` | Run all test suites | Test |
| `test:security` | `NODE_OPTIONS='--experimental-vm-modules' jest tests/security` | Security-specific tests | Test |

#### Script Execution Flow

```mermaid
flowchart TD
    subgraph DevelopmentWorkflow["Development Workflow"]
        DevStart["npm run dev"]
        Nodemon["nodemon monitors src/"]
        FileChange["File Change Detected"]
        Restart["Auto-Restart Server"]
    end
    
    subgraph ProductionWorkflow["Production Workflow"]
        ProdStart["npm start"]
        NodeRun["node src/index.js"]
        ServerUp["Server Running"]
    end
    
    subgraph TestWorkflow["Test Workflow"]
        TestStart["npm test"]
        JestRun["Jest with ES Module Support"]
        TestResults["Test Results"]
    end
    
    DevStart --> Nodemon
    Nodemon --> FileChange
    FileChange --> Restart
    Restart --> Nodemon
    
    ProdStart --> NodeRun
    NodeRun --> ServerUp
    
    TestStart --> JestRun
    JestRun --> TestResults
```

### 8.2.4 Runtime Dependencies

#### Production Dependencies

| Package | Version | Purpose | Security Function |
|---------|---------|---------|-------------------|
| `express` | ^4.21.0 | HTTP framework | Request/response handling |
| `helmet` | ^8.1.0 | Security headers | XSS, clickjacking protection |
| `cors` | ^2.8.5 | CORS middleware | Cross-origin access control |
| `express-rate-limit` | ^8.2.1 | Rate limiting | DoS protection |
| `express-validator` | ^7.3.1 | Input validation | Injection prevention |

#### Development Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| `jest` | ^29.7.0 | Testing framework |
| `supertest` | ^7.0.0 | HTTP endpoint testing |
| `nodemon` | ^3.1.0 | Development auto-reload |

### 8.2.5 Dependency Installation Workflow

```mermaid
flowchart TD
    subgraph Installation["Dependency Installation"]
        Clone["Clone Repository"]
        npmInstall["npm install"]
        LockResolve["Resolve package-lock.json"]
        FetchDeps["Fetch from npm Registry"]
        NodeModules["Populate node_modules/"]
    end
    
    subgraph Verification["Installation Verification"]
        AuditCheck["npm audit"]
        TestRun["npm test"]
        SecurityCheck["All 140 Tests Pass"]
    end
    
    Clone --> npmInstall
    npmInstall --> LockResolve
    LockResolve --> FetchDeps
    FetchDeps --> NodeModules
    NodeModules --> AuditCheck
    AuditCheck --> TestRun
    TestRun --> SecurityCheck
```

---

## 8.3 ENVIRONMENT CONFIGURATION

### 8.3.1 Environment Variables

The application follows **12-factor app principles** for configuration, using environment variables for all deployment-specific settings. The `.env.example` file documents all configurable parameters.

#### Core Environment Variables

| Variable | Development Default | Production Default | Purpose |
|----------|--------------------|--------------------|---------|
| `NODE_ENV` | `development` | `production` | Environment mode selection |
| `PORT` | `3000` | `80` | HTTP server port |
| `HTTPS_PORT` | `3443` | `443` | HTTPS server port |
| `TRUST_PROXY` | `false` | `true` | Reverse proxy IP extraction |

#### TLS/SSL Configuration

| Variable | Development Default | Production Default | Purpose |
|----------|--------------------|--------------------|---------|
| `SSL_KEY_PATH` | `./certificates/key.pem` | `/etc/ssl/private/server.key` | TLS private key location |
| `SSL_CERT_PATH` | `./certificates/cert.pem` | `/etc/ssl/certs/server.crt` | TLS certificate location |

#### CORS Configuration

| Variable | Development Default | Production Default | Purpose |
|----------|--------------------|--------------------|---------|
| `CORS_ALLOWED_ORIGINS` | localhost variants | Production domains | CORS whitelist |

#### Rate Limiting Configuration

| Variable | Development Default | Production Default | Purpose |
|----------|--------------------|--------------------|---------|
| `RATE_LIMIT_WINDOW_MS` | `60000` (1 min) | `900000` (15 min) | Rate limit window duration |
| `RATE_LIMIT_MAX` | `1000` | `100` | Maximum requests per window |

### 8.3.2 Environment-Specific Behavior

```mermaid
flowchart TD
    subgraph EnvironmentDetection["Environment Detection"]
        EnvCheck{{NODE_ENV?}}
    end
    
    subgraph DevelopmentBehavior["Development Mode"]
        DevCORS["Permissive CORS localhost variants"]
        DevRate["Higher Rate Limits 1000 req per min"]
        DevErrors["Detailed Error Messages"]
        DevLogs["Verbose Logging"]
    end
    
    subgraph ProductionBehavior["Production Mode"]
        ProdCORS["Restrictive CORS Whitelist Only"]
        ProdRate["Strict Rate Limits 100 req per 15min"]
        ProdErrors["Sanitized Error Messages"]
        ProdLogs["Minimal Logging"]
    end
    
    EnvCheck -->|development| DevCORS
    EnvCheck -->|development| DevRate
    EnvCheck -->|development| DevErrors
    EnvCheck -->|development| DevLogs
    
    EnvCheck -->|production| ProdCORS
    EnvCheck -->|production| ProdRate
    EnvCheck -->|production| ProdErrors
    EnvCheck -->|production| ProdLogs
```

### 8.3.3 Rate Limiting Profiles by Environment

| Profile | Development | Production | Protection Target |
|---------|-------------|------------|-------------------|
| **General** | 1000 req/1min | 100 req/15min | General API abuse |
| **Auth** | 50 req/15min | 5 req/15min | Brute force attacks |
| **Public** | 300 req/1min | 30 req/1min | Health endpoint abuse |

---

## 8.4 CONTAINER-READINESS FEATURES

### 8.4.1 Overview

While containerization is not implemented, the application includes **container-ready patterns** that enable deployment in orchestrated environments when Docker integration occurs in Phase 3.

### 8.4.2 Health Probe Endpoints

The system provides four Kubernetes-compatible health endpoints for container orchestration integration:

| Endpoint | Probe Type | Success Code | K8s Usage |
|----------|-----------|--------------|-----------|
| `GET /api/health` | Basic | 200 | General health check |
| `GET /api/health/ready` | Readiness | 200/503 | `readinessProbe` |
| `GET /api/health/live` | Liveness | 200 | `livenessProbe` |
| `GET /api/health/info` | Metadata | 200 | Dashboard integration |

#### Health Endpoint Response Schema

| Endpoint | Response Fields |
|----------|-----------------|
| `/api/health` | `status`, `timestamp` |
| `/api/health/ready` | `status`, `timestamp`, `checks` |
| `/api/health/live` | `status`, `timestamp`, `uptime` |
| `/api/health/info` | `status`, `version`, `environment`, `nodeVersion`, `uptime` |

#### Health Probe Architecture

```mermaid
flowchart TD
    subgraph ExternalSystems["External Monitoring Systems"]
        K8s["Kubernetes Kubelet"]
        Monitor["External Monitors"]
        Dashboard["Monitoring Dashboards"]
    end
    
    subgraph HealthRoutes["Health Endpoint Routes"]
        Basic["GET /api/health"]
        Ready["GET /api/health/ready"]
        Live["GET /api/health/live"]
        Info["GET /api/health/info"]
    end
    
    subgraph ResponseTypes["Response Handling"]
        Status200["200 OK - Healthy"]
        Status503["503 Service Unavailable"]
    end
    
    K8s -->|"Readiness Probe"| Ready
    K8s -->|"Liveness Probe"| Live
    Monitor -->|"Status Check"| Basic
    Dashboard -->|"Metadata Query"| Info
    
    Basic --> Status200
    Ready --> Status200
    Ready --> Status503
    Live --> Status200
    Info --> Status200
```

### 8.4.3 Graceful Shutdown Handling

The application implements graceful shutdown for proper container lifecycle management:

#### Signal Handling Matrix

| Signal | Action | Exit Code | Behavior |
|--------|--------|-----------|----------|
| SIGTERM | Graceful shutdown | 0 | Connection draining, clean exit |
| SIGINT | Graceful shutdown | 0 | Connection draining, clean exit |
| uncaughtException | Emergency shutdown | 1 | Error logging, immediate exit |
| unhandledRejection | Log and continue | None | Warning logged, operations continue |

#### Graceful Shutdown Flow

```mermaid
flowchart TD
    SignalReceived["Signal Received SIGTERM or SIGINT"]
    LogShutdown["Log - Graceful shutdown initiated"]
    CheckHTTPS{"HTTPS Server Running?"}
    CloseHTTPS["Close HTTPS Server"]
    WaitHTTPS["Wait for HTTPS Connection Drain"]
    CloseHTTP["Close HTTP Server"]
    WaitHTTP["Wait for HTTP Connection Drain"]
    LogComplete["Log - Shutdown Complete"]
    ExitClean["Exit Code 0"]

    SignalReceived --> LogShutdown
    LogShutdown --> CheckHTTPS
    CheckHTTPS -- Yes --> CloseHTTPS
    CheckHTTPS -- No --> CloseHTTP
    CloseHTTPS --> WaitHTTPS
    WaitHTTPS --> CloseHTTP
    CloseHTTP --> WaitHTTP
    WaitHTTP --> LogComplete
    LogComplete --> ExitClean
```

### 8.4.4 12-Factor App Compliance

The application adheres to 12-factor app principles for container-friendly design:

| Factor | Implementation Status | Evidence |
|--------|----------------------|----------|
| **Codebase** | ✅ Single repository | Git-tracked project |
| **Dependencies** | ✅ Explicitly declared | `package.json` manifest |
| **Config** | ✅ Environment variables | `.env.example` documentation |
| **Backing Services** | ✅ None required | Self-contained application |
| **Build/Release/Run** | ⚠️ Minimal | No build step, direct execution |
| **Processes** | ✅ Stateless | In-memory rate limits only |
| **Port Binding** | ✅ Self-contained | HTTP/HTTPS servers exported |
| **Concurrency** | ⚠️ Limited | Single-process design |
| **Disposability** | ✅ Fast startup/shutdown | Graceful signal handling |
| **Dev/Prod Parity** | ✅ Environment-aware | `NODE_ENV` configuration |
| **Logs** | ✅ Streams | Console/stderr output |
| **Admin Processes** | N/A | No admin tasks required |

### 8.4.5 Kubernetes Integration Architecture (Future)

When containerized, the following Kubernetes integration patterns are supported:

```mermaid
flowchart TB
    subgraph K8sOrchestration["Kubernetes Orchestration"]
        Kubelet["kubelet"]
        Service["Service Ingress"]
    end
    
    subgraph Pod["Pod - Single Container"]
        subgraph Container["secure-express-api"]
            Process["Container Process"]
            HTTP["HTTP Port 3000"]
            HTTPS["HTTPS Port 3443"]
            Ready["Readiness Endpoint"]
            Live["Liveness Endpoint"]
        end
    end
    
    Kubelet -->|"readinessProbe"| Ready
    Kubelet -->|"livenessProbe"| Live
    Kubelet -->|"SIGTERM"| Process
    Service -->|"Traffic"| HTTP
    Service -->|"Traffic"| HTTPS
```

#### Recommended Kubernetes Probe Configuration

| Probe Type | Endpoint | Initial Delay | Period | Timeout |
|-----------|----------|---------------|--------|---------|
| Readiness | `/api/health/ready` | 5s | 10s | 5s |
| Liveness | `/api/health/live` | 15s | 20s | 5s |

---

## 8.5 TECHNICAL CONSTRAINTS AFFECTING INFRASTRUCTURE

### 8.5.1 Architectural Constraints

| Constraint | Impact on Infrastructure | Workaround |
|------------|-------------------------|------------|
| **ES Modules Only** | Node.js ≥20 required | No CommonJS fallback |
| **Single-Process Design** | No horizontal scaling | PM2 cluster mode |
| **In-Memory Rate Limiting** | State not shared across processes | Redis integration |
| **PEM Certificate Format** | No PKCS#12/PFX support | Certificate conversion |
| **No Database** | Stateless operation only | Add database as needed |

### 8.5.2 Scaling Constraints

| Constraint | Description | Infrastructure Impact |
|------------|-------------|----------------------|
| **In-Memory Rate Limits** | Rate limits not shared across processes | Requires Redis for distributed deployment |
| **No Auto-scaling Rules** | No metrics-based scaling | External orchestration required |
| **Single Entry Point** | One HTTP/HTTPS binding | Deploy behind load balancer |
| **Single Thread** | I/O bound by event loop | Use PM2 cluster mode for CPU parallelism |

### 8.5.3 Assumptions Impacting Infrastructure

| ID | Assumption | Impact if Invalid |
|----|------------|-------------------|
| A-001 | Single-process deployment | Rate limiting ineffective at scale |
| A-002 | Trusted reverse proxy | Client IP detection fails |
| A-003 | Valid TLS certificates available | HTTPS unavailable |
| A-004 | Node.js 20+ runtime | Application fails to start |
| A-005 | Test project scope | Not production-hardened |

---

## 8.6 FUTURE INFRASTRUCTURE PATH

### 8.6.1 Phased Implementation Roadmap

If production deployment becomes necessary, the following infrastructure components would require implementation:

| Phase | Component | Estimated Effort | Priority |
|-------|-----------|------------------|----------|
| **Phase 2** | SSL Certificate Setup | 4.3 hours | HIGH |
| **Phase 2** | Production CORS Origins | 1.4 hours | MEDIUM |
| **Phase 2** | Production Rate Limits Tuning | 1.4 hours | MEDIUM |
| **Phase 2** | CI/CD Pipeline | 5.8 hours | MEDIUM |
| **Phase 3** | Security Audit Review | 1.4 hours | LOW |
| **Phase 3** | Performance Testing | 1.4 hours | LOW |
| **Phase 3** | Containerization (Docker) | TBD | MEDIUM |

### 8.6.2 Infrastructure Evolution Path

```mermaid
flowchart LR
    subgraph Phase1["Phase 1 - Current State"]
        P1A["Single Process"]
        P1B["In-Memory State"]
        P1C["Manual Deployment"]
        P1D["Local Certificates"]
    end
    
    subgraph Phase2["Phase 2 - Production Ready"]
        P2A["CI/CD Pipeline"]
        P2B["Production Configuration"]
        P2C["SSL Certificate Setup"]
        P2D["Rate Limit Tuning"]
    end
    
    subgraph Phase3["Phase 3 - Container Ready"]
        P3A["Docker Container"]
        P3B["Container Registry"]
        P3C["K8s Deployment"]
        P3D["Redis Rate Limit Store"]
    end
    
    Phase1 -->|"Add CI/CD and Prod Config"| Phase2
    Phase2 -->|"Containerize and Add Redis"| Phase3
```

### 8.6.3 Required Changes for Horizontal Scaling

| Current State | Required Change | Effort Level |
|--------------|-----------------|--------------|
| In-memory rate limiting | Redis/Memcached distributed store | Medium |
| Single Express process | Containerization (Docker) | Medium |
| No CI/CD | GitHub Actions / GitLab CI | Medium (5.8 hours) |
| Manual deployment | Infrastructure as Code | High |
| No service discovery | Consul/etcd integration | Medium |

### 8.6.4 Scaling Evolution Architecture

```mermaid
flowchart TD
    subgraph CurrentArchitecture["Current: Single Process"]
        SP["Single Node.js Process"]
        IM["In-Memory Rate Limits"]
        HC["Health Check Endpoints"]
    end
    
    subgraph HorizontalScaling["Future: Horizontal Scaling"]
        LB["Load Balancer"]
        P1["Process Instance 1"]
        P2["Process Instance 2"]
        P3["Process Instance N"]
        Redis["Redis Rate Limit Store"]
    end
    
    subgraph Orchestrated["Future: Orchestrated"]
        K8s["Kubernetes"]
        Ingress["Ingress Controller"]
        Pods["Pod Replicas"]
        HPA["Horizontal Pod Autoscaler"]
        PVC["Persistent Volume for Redis"]
    end
    
    CurrentArchitecture -->|Add Redis and Load Balancer| HorizontalScaling
    HorizontalScaling -->|Add K8s and HPA| Orchestrated
    
    LB --> P1
    LB --> P2
    LB --> P3
    P1 --> Redis
    P2 --> Redis
    P3 --> Redis
    
    K8s --> Ingress
    Ingress --> Pods
    HPA --> Pods
    Pods --> PVC
```

---

## 8.7 MONITORING INFRASTRUCTURE STATUS

### 8.7.1 Overview

**Detailed Monitoring Infrastructure is not applicable for this system** due to the test project scope. However, basic observability patterns are implemented for container orchestration compatibility.

### 8.7.2 Implemented Observability Features

| Feature | Status | Implementation |
|---------|--------|----------------|
| Health Probes | ✅ Implemented | K8s-compatible endpoints |
| Structured Error Logging | ✅ Implemented | JSON to stderr |
| Rate Limit Headers | ✅ Implemented | IETF draft-8 compliant |
| Graceful Shutdown | ✅ Implemented | Signal handling |

### 8.7.3 Excluded Monitoring Components

| Category | Excluded Components | Rationale |
|----------|---------------------|-----------|
| **Metrics Collection** | Prometheus, StatsD | Test project scope |
| **Log Aggregation** | ELK Stack, Fluentd | No centralized logging needed |
| **Distributed Tracing** | OpenTelemetry, Jaeger | Single-process architecture |
| **APM Integration** | New Relic, Datadog | No production deployment |
| **Alert Management** | PagerDuty, OpsGenie | No incident management |

### 8.7.4 Performance Targets (Reference)

| Operation | Target Latency | SLA Threshold |
|-----------|---------------|---------------|
| Rate limit check | < 1ms | 5ms |
| CORS validation | < 1ms | 5ms |
| Security header injection | < 1ms | 5ms |
| Body parsing (JSON) | < 5ms | 20ms |
| Input validation | < 5ms | 25ms |
| Health check response | < 10ms | 50ms |
| Full request pipeline | < 20ms | 100ms |
| Server startup | < 5s | 30s |
| Graceful shutdown | < 30s | 60s |

---

## 8.8 DEPLOYMENT WORKFLOW (MANUAL)

### 8.8.1 Current Deployment Process

Without CI/CD pipeline implementation, deployment follows a manual process:

```mermaid
flowchart TD
    subgraph Development["Development Phase"]
        Clone["Clone Repository"]
        Install["npm install"]
        Configure["Configure Environment Variables"]
        DevTest["npm run dev - Local Testing"]
        RunTests["npm test"]
    end
    
    subgraph Validation["Validation Phase"]
        SecurityTests["npm run test:security"]
        AllTestsPass{"All 140 Tests Pass?"}
        AuditCheck["npm audit"]
        VulnCheck{"Zero Vulnerabilities?"}
    end
    
    subgraph Production["Production Deployment"]
        CopyCerts["Copy TLS Certificates"]
        SetEnv["Set Production Environment Variables"]
        StartProd["npm start"]
        VerifyHealth["Verify API Health Endpoint"]
    end
    
    Clone --> Install
    Install --> Configure
    Configure --> DevTest
    DevTest --> RunTests
    
    RunTests --> SecurityTests
    SecurityTests --> AllTestsPass
    AllTestsPass -->|Yes| AuditCheck
    AllTestsPass -->|No| DevTest
    AuditCheck --> VulnCheck
    VulnCheck -->|Yes| CopyCerts
    VulnCheck -->|No| Install
    
    CopyCerts --> SetEnv
    SetEnv --> StartProd
    StartProd --> VerifyHealth
```

### 8.8.2 Environment Promotion Strategy

| Stage | Environment | Purpose | Configuration |
|-------|-------------|---------|---------------|
| **Development** | Local machine | Feature development | `NODE_ENV=development` |
| **Testing** | Local/CI environment | Automated validation | `NODE_ENV=test` |
| **Production** | Target server | Live deployment | `NODE_ENV=production` |

### 8.8.3 Pre-Deployment Checklist

| Step | Verification | Command/Action |
|------|--------------|----------------|
| 1 | Dependencies installed | `npm install` |
| 2 | All tests passing | `npm test` (140/140) |
| 3 | Security tests passing | `npm run test:security` |
| 4 | No vulnerabilities | `npm audit` |
| 5 | TLS certificates present | Verify `SSL_KEY_PATH`, `SSL_CERT_PATH` |
| 6 | Environment variables set | Review `.env` configuration |
| 7 | Production CORS origins configured | Set `CORS_ALLOWED_ORIGINS` |

---

## 8.9 COST IMPLICATIONS

### 8.9.1 Current Infrastructure Cost

| Component | Cost | Notes |
|-----------|------|-------|
| **Compute** | $0 | Local development only |
| **Storage** | $0 | No persistent storage |
| **Network** | $0 | No cloud networking |
| **Monitoring** | $0 | No external services |
| **Total** | **$0** | Test project—no production infrastructure |

### 8.9.2 Estimated Future Infrastructure Costs

If production deployment is required, estimated costs based on typical cloud pricing:

| Component | Monthly Estimate | Service Example |
|-----------|------------------|-----------------|
| **Compute (Single Instance)** | $5-20 | AWS t3.micro, DigitalOcean droplet |
| **Redis (Rate Limiting)** | $15-25 | AWS ElastiCache, Redis Cloud |
| **TLS Certificates** | $0 | Let's Encrypt (free) |
| **CI/CD** | $0 | GitHub Actions (free tier) |
| **Container Registry** | $0-5 | Docker Hub, GitHub Packages |
| **Load Balancer** | $15-20 | AWS ALB, DigitalOcean LB |
| **Total (Minimal)** | **$35-70** | Single-region, single-instance |

---

## 8.10 SUMMARY

### 8.10.1 Infrastructure Classification

| Aspect | Classification |
|--------|----------------|
| **Infrastructure Applicability** | Not applicable—test project |
| **Build System** | No build step required |
| **Deployment Model** | Manual, single-process |
| **Container Status** | Not implemented (Phase 3) |
| **CI/CD Status** | Not implemented (Phase 2) |
| **Orchestration** | Not applicable |
| **Cloud Services** | None |

### 8.10.2 Key Takeaways

1. **Detailed Infrastructure Architecture is not applicable** — The system is a test project for Backprop integration testing
2. **No build step required** — Native ES Modules run directly on Node.js ≥20.0.0
3. **Container-ready patterns implemented** — Health probes and graceful shutdown support future orchestration
4. **Manual deployment process** — npm scripts provide all lifecycle commands
5. **Future-capable architecture** — Stateless design enables production infrastructure when needed
6. **Phase 2-3 roadmap defined** — CI/CD and Docker containerization planned for future phases

---

## 8.11 REFERENCES

### 8.11.1 Source Files Examined

| File | Relevance |
|------|-----------|
| `package.json` | Runtime requirements, dependencies, npm scripts |
| `.env.example` | Environment variable documentation |
| `src/index.js` | Server lifecycle, graceful shutdown implementation |
| `src/routes/health.routes.js` | Health probe endpoint implementations |
| `src/config/ssl.config.js` | TLS/HTTPS configuration |
| `src/config/rateLimit.config.js` | Rate limiting profiles |
| `src/config/cors.config.js` | CORS configuration |
| `jest.config.js` | Test framework configuration |

### 8.11.2 Configuration Files Reviewed

| File | Purpose |
|------|---------|
| `.env.example` | Environment variable template |
| `package.json` | Package manifest with engine requirements |
| `package-lock.json` | Dependency lock file |

### 8.11.3 Technical Specification Sections Referenced

| Section | Topic |
|---------|-------|
| 1.1 Executive Summary | Project purpose and scope |
| 1.3 Scope | In-scope and out-of-scope elements |
| 2.6 Assumptions and Constraints | System limitations |
| 3.7 Development & Deployment | Build system, npm scripts, containerization status |
| 3.9 Technical Constraints Summary | Runtime constraints |
| 5.1 High-Level Architecture | System design and data flow |
| 6.1 Core Services Architecture | Monolithic architecture confirmation |
| 6.5 Monitoring and Observability | Health endpoints, monitoring status |

# 9. Appendices

## 9.1 OVERVIEW

This appendix section provides comprehensive supplementary technical reference material for the secure-express-api system. As a test project for Backprop integration, these appendices consolidate quick-reference information, terminology definitions, and acronym expansions to support developers, operators, and reviewers working with this security middleware demonstration.

### 9.1.1 Appendix Organization

| Appendix | Content | Primary Audience |
|----------|---------|------------------|
| 9.2 Technical Reference Tables | Dependencies, environment variables, HTTP status codes | Developers, DevOps |
| 9.3 Configuration Quick Reference | Security settings, rate limit profiles, TLS configuration | DevOps, Security |
| 9.4 Project Structure | File and folder organization | Developers |
| 9.5 Glossary | Technical term definitions | All stakeholders |
| 9.6 Acronyms | Acronym expansions | All stakeholders |

---

## 9.2 TECHNICAL REFERENCE TABLES

### 9.2.1 Complete Dependency Matrix

#### 9.2.1.1 Runtime Dependencies

| Package | Version | License | Purpose | Security Function |
|---------|---------|---------|---------|-------------------|
| `express` | ^4.21.0 | MIT | HTTP server framework | Core middleware architecture |
| `helmet` | ^8.1.0 | MIT | Security headers middleware | XSS, clickjacking, MIME protection |
| `cors` | ^2.8.5 | MIT | CORS protection middleware | Cross-origin attack prevention |
| `express-rate-limit` | ^8.2.1 | MIT | Request throttling | DoS/brute-force protection |
| `express-validator` | ^7.3.1 | MIT | Input validation/sanitization | Injection attack prevention |

#### 9.2.1.2 Development Dependencies

| Package | Version | License | Purpose |
|---------|---------|---------|---------|
| `jest` | ^29.7.0 | MIT | Testing framework |
| `supertest` | ^7.0.0 | MIT | HTTP assertion testing |
| `nodemon` | ^3.1.0 | MIT | Development auto-reload |

#### 9.2.1.3 Runtime Requirements

| Requirement | Minimum Version | Recommended Version |
|-------------|-----------------|---------------------|
| Node.js | ≥20.0.0 | 20.x LTS |
| npm | ≥10.0.0 | Latest stable |
| ES Modules | Native support | `type: module` |

### 9.2.2 Environment Variables Reference

#### 9.2.2.1 Server Configuration Variables

| Variable | Type | Development Default | Production Default | Description |
|----------|------|---------------------|-------------------|-------------|
| `NODE_ENV` | string | `development` | `production` | Application environment mode |
| `PORT` | integer | `3000` | `3000` | HTTP server listening port |
| `HTTPS_PORT` | integer | `3443` | `443` | HTTPS server listening port |

#### 9.2.2.2 TLS/SSL Configuration Variables

| Variable | Type | Development Default | Production Default | Description |
|----------|------|---------------------|-------------------|-------------|
| `SSL_KEY_PATH` | path | `./certificates/key.pem` | `/etc/ssl/private/server.key` | TLS private key file path |
| `SSL_CERT_PATH` | path | `./certificates/cert.pem` | `/etc/ssl/certs/server.crt` | TLS certificate file path |

#### 9.2.2.3 Security Configuration Variables

| Variable | Type | Development Default | Production Default | Description |
|----------|------|---------------------|-------------------|-------------|
| `CORS_ALLOWED_ORIGINS` | CSV | Localhost variants | Explicit whitelist | Comma-separated allowed origins |
| `RATE_LIMIT_WINDOW_MS` | integer | `60000` (1 min) | `900000` (15 min) | Rate limit window duration |
| `RATE_LIMIT_MAX` | integer | `1000` | `100` | Maximum requests per window |
| `TRUST_PROXY` | boolean | `false` | `true` | Enable X-Forwarded-* parsing |
| `RATE_LIMIT_WHITELIST` | CSV | - | - | Comma-separated exempt IPs |

### 9.2.3 HTTP Status Codes Reference

#### 9.2.3.1 Success Responses

| Status Code | Name | Usage Context | Response Body |
|-------------|------|---------------|---------------|
| `200` | OK | Health checks, API requests | JSON with `success: true` |

#### 9.2.3.2 Client Error Responses

| Status Code | Name | Trigger Condition | Response Body |
|-------------|------|-------------------|---------------|
| `400` | Bad Request | Input validation failure | Validation error details |
| `403` | Forbidden | CORS origin rejection | CORS error message |
| `404` | Not Found | Unknown route | Not found message |
| `429` | Too Many Requests | Rate limit exceeded | Rate limit message with Retry-After |

#### 9.2.3.3 Server Error Responses

| Status Code | Name | Trigger Condition | Response Body |
|-------------|------|-------------------|---------------|
| `500` | Internal Server Error | Unhandled server error | Sanitized error (production) |
| `503` | Service Unavailable | Readiness check failure | Health status with failed checks |

### 9.2.4 Health Endpoint Specifications

| Endpoint | HTTP Method | K8s Probe Type | Response Fields |
|----------|-------------|----------------|-----------------|
| `/api/health` | GET | General | `status`, `timestamp` |
| `/api/health/ready` | GET | Readiness | `status`, `timestamp`, `checks` |
| `/api/health/live` | GET | Liveness | `status`, `timestamp`, `uptime` |
| `/api/health/info` | GET | Metadata | `status`, `version`, `environment`, `nodeVersion`, `uptime` |

### 9.2.5 Signal Handling Reference

| Signal | Action | Exit Code | Behavior |
|--------|--------|-----------|----------|
| `SIGTERM` | Graceful shutdown | 0 | Connection draining, clean exit |
| `SIGINT` | Graceful shutdown | 0 | Connection draining, clean exit |
| `uncaughtException` | Emergency shutdown | 1 | Error logging, immediate exit |
| `unhandledRejection` | Log and continue | None | Warning logged, operations continue |

### 9.2.6 npm Scripts Reference

| Script | Command | Purpose |
|--------|---------|---------|
| `npm start` | `node src/index.js` | Production server start |
| `npm run dev` | `nodemon src/index.js` | Development server with auto-reload |
| `npm test` | `NODE_OPTIONS='--experimental-vm-modules' jest` | Full test suite execution |
| `npm run test:security` | `NODE_OPTIONS='--experimental-vm-modules' jest tests/security` | Security-focused test subset |

---

## 9.3 CONFIGURATION QUICK REFERENCE

### 9.3.1 Security Headers Configuration

#### 9.3.1.1 Helmet Security Headers Matrix

| Header | Production Value | Threat Mitigated |
|--------|-----------------|------------------|
| `Content-Security-Policy` | `default-src 'self'; script-src 'self'; upgrade-insecure-requests` | XSS, code injection |
| `Strict-Transport-Security` | `max-age=31536000; includeSubDomains; preload` | Protocol downgrade attacks |
| `X-Frame-Options` | `SAMEORIGIN` | Clickjacking |
| `X-Content-Type-Options` | `nosniff` | MIME type sniffing |
| `Referrer-Policy` | `no-referrer` | Information leakage |
| `X-XSS-Protection` | `0` (disabled) | Legacy XSS filter bypass |
| `X-DNS-Prefetch-Control` | `off` | DNS prefetch information leakage |
| `X-Permitted-Cross-Domain-Policies` | `none` | Adobe Flash/Reader policy injection |
| `X-Powered-By` | Removed | Technology fingerprinting |

#### 9.3.1.2 Environment-Specific CSP Configuration

| Environment | CSP Directives | Rationale |
|-------------|---------------|-----------|
| Development | `'unsafe-inline'`, `'unsafe-eval'`, `ws:/wss:` | Enables debugging tools and hot reload |
| Production | `'self'` only, `upgrade-insecure-requests` | Strict lockdown, HTTPS enforcement |

### 9.3.2 Rate Limiting Profiles

#### 9.3.2.1 Profile Comparison Matrix

| Profile | Development Window | Development Max | Production Window | Production Max | Target Endpoints |
|---------|-------------------|-----------------|-------------------|----------------|------------------|
| General | 60s (1 min) | 1,000 requests | 900s (15 min) | 100 requests | Standard API routes |
| Auth | 900s (15 min) | 50 requests | 900s (15 min) | 5 requests | Authentication endpoints |
| Public | 60s (1 min) | 300 requests | 60s (1 min) | 30 requests | Health checks, public APIs |

#### 9.3.2.2 Rate Limit Response Headers (Draft-8 Standard)

| Header | Description | Example Value |
|--------|-------------|---------------|
| `RateLimit-Limit` | Maximum requests in window | `100` |
| `RateLimit-Remaining` | Remaining requests | `95` |
| `RateLimit-Reset` | Window reset timestamp | Unix timestamp |
| `Retry-After` | Seconds until retry (429 only) | `60` |

#### 9.3.2.3 Rate Limit Skip Conditions

| Condition | Affected Items | Security Rationale |
|-----------|----------------|-------------------|
| Health Endpoints | `/health`, `/healthz`, `/ready` | Kubernetes probes must not be throttled |
| Localhost (Development) | `127.0.0.1`, `::1` | Development convenience |
| IP Whitelist | `RATE_LIMIT_WHITELIST` env var | Trusted monitoring systems |

### 9.3.3 CORS Configuration

#### 9.3.3.1 CORS Settings Reference

| Setting | Value | Security Purpose |
|---------|-------|-----------------|
| `origin` | Dynamic validator function | Prevents unauthorized cross-origin requests |
| `methods` | `GET, POST, PUT, DELETE, PATCH` | Limits allowed HTTP methods |
| `allowedHeaders` | `Content-Type, Authorization` | Restricts custom headers |
| `credentials` | `true` | Enables cookie transmission (future auth) |
| `maxAge` | `86400` (24 hours) | Reduces preflight requests |
| `optionsSuccessStatus` | `200` | IE11 compatibility |

#### 9.3.3.2 Default Development Origins

| Origin | Purpose |
|--------|---------|
| `http://localhost:3000` | React default development port |
| `http://localhost:5173` | Vite default development port |
| `http://localhost:5174` | Vite alternative port |
| `http://localhost:8080` | Common development port |
| `http://127.0.0.1:*` variants | Local IP variants |

### 9.3.4 TLS/HTTPS Configuration

#### 9.3.4.1 TLS Protocol Settings

| Setting | Value | Security Impact |
|---------|-------|-----------------|
| Minimum TLS Version | TLSv1.2 | Disables vulnerable protocols |
| Maximum TLS Version | TLSv1.3 | Enables latest protocol |
| Cipher Order | Server preference | Server controls cipher selection |
| Certificate Format | PEM | Industry-standard X.509 certificates |

#### 9.3.4.2 Mozilla Intermediate Cipher Suite

| Cipher Suite | Key Exchange | Encryption | Security Level |
|--------------|--------------|------------|----------------|
| ECDHE-ECDSA-AES128-GCM-SHA256 | ECDHE | AES-128-GCM | High |
| ECDHE-RSA-AES128-GCM-SHA256 | ECDHE | AES-128-GCM | High |
| ECDHE-ECDSA-AES256-GCM-SHA384 | ECDHE | AES-256-GCM | Very High |
| ECDHE-RSA-AES256-GCM-SHA384 | ECDHE | AES-256-GCM | Very High |
| ECDHE-ECDSA-CHACHA20-POLY1305 | ECDHE | ChaCha20-Poly1305 | Very High |
| ECDHE-RSA-CHACHA20-POLY1305 | ECDHE | ChaCha20-Poly1305 | Very High |
| DHE-RSA-AES128-GCM-SHA256 | DHE | AES-128-GCM | High |
| DHE-RSA-AES256-GCM-SHA384 | DHE | AES-256-GCM | Very High |

#### 9.3.4.3 Certificate Path Configuration

| Environment | Key Path | Certificate Path |
|-------------|----------|------------------|
| Development | `./certificates/key.pem` | `./certificates/cert.pem` |
| Production | `/etc/ssl/private/server.key` | `/etc/ssl/certs/server.crt` |

### 9.3.5 Kubernetes Integration Settings

#### 9.3.5.1 Recommended Probe Configuration

| Probe Type | Endpoint | Initial Delay | Period | Timeout |
|-----------|----------|---------------|--------|---------|
| Readiness | `/api/health/ready` | 5s | 10s | 5s |
| Liveness | `/api/health/live` | 15s | 20s | 5s |

#### 9.3.5.2 12-Factor App Compliance Status

| Factor | Status | Evidence |
|--------|--------|----------|
| Codebase | ✅ Compliant | Single Git repository |
| Dependencies | ✅ Compliant | `package.json` manifest |
| Config | ✅ Compliant | Environment variables |
| Backing Services | ✅ Compliant | Self-contained (no external services) |
| Port Binding | ✅ Compliant | Self-contained HTTP/HTTPS servers |
| Processes | ✅ Compliant | Stateless design |
| Disposability | ✅ Compliant | Fast startup/shutdown with signal handling |
| Dev/Prod Parity | ✅ Compliant | `NODE_ENV` configuration |
| Logs | ✅ Compliant | Console/stderr output |
| Concurrency | ⚠️ Limited | Single-process design |
| Build/Release/Run | ⚠️ Minimal | Direct execution (no build step) |
| Admin Processes | N/A | No admin tasks required |

---

## 9.4 PROJECT STRUCTURE

### 9.4.1 Directory Layout

```
secure-express-api/
├── .env.example              # Environment configuration template
├── README.md                 # Project documentation
├── jest.config.js            # Jest test configuration
├── package.json              # npm manifest and dependencies
├── package-lock.json         # Dependency lockfile
├── src/
│   ├── index.js              # Application entry point
│   ├── config/
│   │   ├── cors.config.js    # CORS configuration module
│   │   ├── helmet.config.js  # Security headers configuration
│   │   ├── rateLimit.config.js # Rate limiting profiles
│   │   └── ssl.config.js     # TLS/HTTPS configuration
│   ├── middleware/
│   │   ├── errorHandler.js   # Centralized error handling
│   │   ├── rateLimiter.js    # Rate limiter middleware factory
│   │   └── validator.js      # Input validation middleware
│   └── routes/
│       ├── index.js          # Route aggregator and API discovery
│       └── health.routes.js  # Health endpoint implementations
├── tests/
│   └── security/
│       ├── cors.test.js      # CORS policy validation tests
│       ├── headers.test.js   # Security header verification tests
│       ├── rateLimit.test.js # Rate limiting behavior tests
│       └── validation.test.js # Input validation tests
└── blitzy/
    └── documentation/        # Design documentation
```

### 9.4.2 Source File Responsibilities

| File | Layer | Primary Responsibility |
|------|-------|----------------------|
| `src/index.js` | Entry | Application bootstrap, middleware pipeline, server lifecycle |
| `src/config/cors.config.js` | Config | Dynamic origin validation, CORS policy |
| `src/config/helmet.config.js` | Config | Security header configuration, CSP directives |
| `src/config/rateLimit.config.js` | Config | Rate limit profiles, window settings |
| `src/config/ssl.config.js` | Config | TLS protocol settings, cipher suites |
| `src/middleware/errorHandler.js` | Middleware | Error classification, production sanitization |
| `src/middleware/rateLimiter.js` | Middleware | Rate limiter factory, profile exports |
| `src/middleware/validator.js` | Middleware | Validation chains, sanitization functions |
| `src/routes/index.js` | Routes | Route aggregation, API discovery endpoint |
| `src/routes/health.routes.js` | Routes | K8s-compatible health probe implementations |

### 9.4.3 Test Suite Organization

| Test File | Test Count | Coverage Area |
|-----------|------------|---------------|
| `cors.test.js` | ~18 tests | Origin whitelist, blocked origins, preflight behavior |
| `headers.test.js` | ~10 tests | Helmet security headers on all response types |
| `rateLimit.test.js` | ~30 tests | Rate limit enforcement, 429 responses, Draft-8 headers |
| `validation.test.js` | ~60 tests | Input validation, XSS/SQLi payload handling |
| **Total** | **140 tests** | **100% pass rate** |

---

## 9.5 GLOSSARY

### 9.5.1 Architecture and Design Terms

| Term | Definition |
|------|------------|
| **API Discovery** | An endpoint that returns metadata about available API endpoints and system identity; implemented at `GET /api` |
| **Defense-in-Depth** | A security strategy using multiple layers of controls to protect systems; implemented through ordered middleware pipeline |
| **Event Loop** | Node.js mechanism for handling asynchronous operations in a single-threaded environment |
| **Middleware Pipeline** | Sequential chain of functions that process requests before reaching route handlers |
| **Single-Process Architecture** | Application design running as one operating system process; current deployment model |

### 9.5.2 Security Terms

| Term | Definition |
|------|------------|
| **Cipher Suite** | A combination of algorithms used to secure network connections via TLS |
| **Cross-Origin Request** | An HTTP request from a web page to a different domain, port, or protocol than the one serving the page |
| **Dynamic Origin Validation** | Runtime evaluation of request origins against a configurable whitelist |
| **Key Generator** | Function that produces unique identifiers for rate limit tracking (typically client IP) |
| **Origin Whitelist** | A list of approved domains permitted to make cross-origin requests |
| **Perfect Forward Secrecy** | Cryptographic property ensuring session keys cannot be compromised even if server private key is compromised later |
| **Preflight Request** | An OPTIONS request sent by browsers before certain cross-origin requests to check permissions |
| **Request Throttling** | Limiting the rate of incoming requests to prevent abuse |
| **Sanitization** | The process of cleaning user input to remove malicious content |
| **Security Headers** | HTTP response headers that provide security instructions to browsers |
| **Trust Proxy** | Express.js setting enabling proper client IP detection behind reverse proxies |
| **Validation Chain** | A sequence of validation rules applied to a request field |

### 9.5.3 Infrastructure Terms

| Term | Definition |
|------|------------|
| **Body Parser** | Middleware that parses incoming request bodies (JSON, URL-encoded) and populates `req.body` |
| **Connection Draining** | The process of allowing in-flight requests to complete before shutting down a server |
| **Graceful Shutdown** | Controlled server termination that allows active requests to complete before process exit |
| **Health Probe** | An endpoint used by orchestration systems to determine application health status |
| **Liveness Probe** | A health check verifying the application process is running and responsive |
| **Rate Limit Window** | Time period during which request counts are tracked for throttling |
| **Readiness Probe** | A health check verifying the application is ready to accept traffic |
| **Reverse Proxy** | A server that forwards client requests to backend servers and handles concerns like TLS termination |

### 9.5.4 Development Terms

| Term | Definition |
|------|------------|
| **ES Modules (ESM)** | Modern JavaScript module system using `import`/`export` syntax; required for this project |
| **Hot Reload** | Development feature that automatically restarts the server when source files change |
| **Semantic Versioning** | Version numbering convention using MAJOR.MINOR.PATCH format (e.g., 1.0.0) |
| **Test Harness** | A factory pattern creating isolated Express applications for middleware testing |

---

## 9.6 ACRONYMS

### 9.6.1 Security Acronyms

| Acronym | Expanded Form | Context |
|---------|---------------|---------|
| **ABAC** | Attribute-Based Access Control | Future authorization pattern |
| **AES** | Advanced Encryption Standard | TLS cipher encryption algorithm |
| **CORS** | Cross-Origin Resource Sharing | Browser security mechanism |
| **CSP** | Content Security Policy | XSS protection header |
| **CVE** | Common Vulnerabilities and Exposures | Vulnerability identification |
| **CWE** | Common Weakness Enumeration | Security weakness classification |
| **DHE** | Diffie-Hellman Ephemeral | Key exchange algorithm |
| **DoS** | Denial of Service | Attack type mitigated by rate limiting |
| **ECDHE** | Elliptic Curve Diffie-Hellman Ephemeral | Key exchange algorithm |
| **GCM** | Galois/Counter Mode | Authenticated encryption mode |
| **HSTS** | HTTP Strict Transport Security | HTTPS enforcement header |
| **MAC** | Message Authentication Code | Data integrity verification |
| **MITM** | Man-in-the-Middle | Attack type mitigated by TLS |
| **OWASP** | Open Web Application Security Project | Security standards organization |
| **PFS** | Perfect Forward Secrecy | Cryptographic security property |
| **RBAC** | Role-Based Access Control | Future authorization pattern |
| **ReDoS** | Regular Expression Denial of Service | Attack type in body-parser |
| **SSRF** | Server-Side Request Forgery | Attack type (not applicable) |
| **TLS** | Transport Layer Security | Secure communication protocol |
| **XSS** | Cross-Site Scripting | Injection attack type |

### 9.6.2 Protocol and API Acronyms

| Acronym | Expanded Form | Context |
|---------|---------------|---------|
| **API** | Application Programming Interface | System interface type |
| **HTTP** | Hypertext Transfer Protocol | Application protocol |
| **HTTPS** | Hypertext Transfer Protocol Secure | Encrypted HTTP |
| **JSON** | JavaScript Object Notation | Data interchange format |
| **JWT** | JSON Web Token | Future authentication token format |
| **OAuth** | Open Authorization | Future authorization framework |
| **OIDC** | OpenID Connect | Future identity protocol |
| **REST** | Representational State Transfer | API architectural style |
| **RFC** | Request for Comments | Internet standards documents |
| **SSL** | Secure Sockets Layer | Deprecated predecessor to TLS |
| **URI** | Uniform Resource Identifier | Resource identification |
| **URL** | Uniform Resource Locator | Resource location |
| **UUID** | Universally Unique Identifier | ID format for validation |

### 9.6.3 Infrastructure Acronyms

| Acronym | Expanded Form | Context |
|---------|---------------|---------|
| **APM** | Application Performance Monitoring | Future observability (not implemented) |
| **CA** | Certificate Authority | TLS certificate issuer |
| **CDN** | Content Delivery Network | Future distribution (not implemented) |
| **CI/CD** | Continuous Integration / Continuous Deployment | Future automation (Phase 2) |
| **CLI** | Command Line Interface | npm script execution |
| **DMZ** | Demilitarized Zone | Network security zone |
| **DNS** | Domain Name System | Domain resolution |
| **ELK** | Elasticsearch, Logstash, Kibana | Future logging stack (not implemented) |
| **IP** | Internet Protocol | Network addressing |
| **K8s** | Kubernetes | Container orchestration |
| **LB** | Load Balancer | Traffic distribution |
| **LTS** | Long Term Support | Node.js release type |
| **PEM** | Privacy-Enhanced Mail | Certificate format |
| **PFX** | Personal Information Exchange | Certificate format (not supported) |
| **PM2** | Process Manager 2 | Node.js process manager |
| **SLA** | Service Level Agreement | Performance targets |

### 9.6.4 Development Acronyms

| Acronym | Expanded Form | Context |
|---------|---------------|---------|
| **ES** | ECMAScript | JavaScript standard |
| **ESM** | ECMAScript Modules | Module system |
| **ID** | Identifier | Generic identifier |
| **IETF** | Internet Engineering Task Force | Standards body (rate limit headers) |
| **KPI** | Key Performance Indicator | Success metrics |
| **MIME** | Multipurpose Internet Mail Extensions | Content type system |
| **MIT** | Massachusetts Institute of Technology | License type |
| **npm** | Node Package Manager | Package management |
| **SQL** | Structured Query Language | Database language (injection testing) |
| **V8** | JavaScript engine | Node.js runtime engine |
| **VM** | Virtual Machine | Jest execution context |

---

## 9.7 OWASP ALIGNMENT MATRIX

### 9.7.1 OWASP API Security Top 10 Mapping

| OWASP Risk | Risk ID | Mitigation Status | Implementation |
|------------|---------|-------------------|----------------|
| Broken Object Level Authorization | API1:2023 | ⚠️ Not Applicable | No protected resources (test project) |
| Broken Authentication | API2:2023 | ⚠️ Not Implemented | Excluded by design; `authLimiter` prepared |
| Broken Object Property Level Authorization | API3:2023 | ⚠️ Not Applicable | No data mutations |
| Unrestricted Resource Consumption | API4:2023 | ✅ Mitigated | Rate limiting with 3 profiles |
| Broken Function Level Authorization | API5:2023 | ⚠️ Not Applicable | All endpoints public |
| Unrestricted Access to Sensitive Business Flows | API6:2023 | ✅ Mitigated | Rate limiting, input validation |
| Server Side Request Forgery | API7:2023 | ✅ Not Applicable | No outbound HTTP client |
| Security Misconfiguration | API8:2023 | ✅ Mitigated | Helmet headers, environment-aware config |
| Improper Inventory Management | API9:2023 | ✅ Mitigated | API discovery endpoint at `/api` |
| Unsafe Consumption of APIs | API10:2023 | ✅ Not Applicable | No external API consumption |

### 9.7.2 Security Control Evidence Matrix

| Control Category | Control | File Evidence |
|-----------------|---------|---------------|
| Preventive | Rate Limiting | `src/middleware/rateLimiter.js` |
| Preventive | Input Validation | `src/middleware/validator.js` |
| Preventive | CORS Protection | `src/config/cors.config.js` |
| Preventive | Security Headers | `src/config/helmet.config.js` |
| Preventive | TLS Encryption | `src/config/ssl.config.js` |
| Detective | Error Logging | `src/middleware/errorHandler.js` |
| Corrective | Error Sanitization | `src/middleware/errorHandler.js` |
| Corrective | Graceful Shutdown | `src/index.js` |

---

## 9.8 PERFORMANCE TARGETS REFERENCE

### 9.8.1 Operation Latency Targets

| Operation | Target Latency | SLA Threshold |
|-----------|---------------|---------------|
| Rate limit check | < 1ms | 5ms |
| CORS validation | < 1ms | 5ms |
| Security header injection | < 1ms | 5ms |
| Body parsing (JSON) | < 5ms | 20ms |
| Input validation | < 5ms | 25ms |
| Error processing | < 1ms | 5ms |
| Health check response | < 10ms | 50ms |
| Full request pipeline | < 20ms | 100ms |

### 9.8.2 Lifecycle Performance Targets

| Lifecycle Event | Target Duration | SLA Threshold |
|----------------|-----------------|---------------|
| Server startup | < 5s | 30s |
| Graceful shutdown | < 30s | 60s |

---

## 9.9 ASSUMPTIONS AND CONSTRAINTS SUMMARY

### 9.9.1 System Assumptions

| ID | Assumption | Impact if Invalid |
|----|------------|-------------------|
| A-001 | Single-process deployment | Rate limiting ineffective at scale |
| A-002 | Trusted reverse proxy | Client IP detection fails |
| A-003 | Valid TLS certificates available | HTTPS unavailable |
| A-004 | Node.js 20+ runtime | Application fails to start |
| A-005 | Test project scope | Not production-hardened |

### 9.9.2 System Constraints

| ID | Constraint | Rationale |
|----|------------|-----------|
| C-001 | No database connectivity | Test project scope limitation |
| C-002 | No authentication/authorization | Outside security middleware focus |
| C-003 | No business logic | Test project limitation |
| C-004 | ES Module syntax only | Modern Node.js best practice |
| C-005 | MIT license | Open source distribution |
| C-006 | PEM certificate format only | No PKCS#12/PFX support |
| C-007 | In-memory rate limiting | Single-process deployment only |

---

## 9.10 REFERENCES

### 9.10.1 Source Files Examined

| File | Relevance |
|------|-----------|
| `package.json` | Dependency versions, npm scripts, engine requirements |
| `.env.example` | Environment variable documentation |
| `jest.config.js` | Test configuration |
| `src/index.js` | Application entry point, middleware pipeline |
| `src/config/cors.config.js` | CORS policy configuration |
| `src/config/helmet.config.js` | Security header settings |
| `src/config/rateLimit.config.js` | Rate limit profiles |
| `src/config/ssl.config.js` | TLS/HTTPS configuration |
| `src/middleware/errorHandler.js` | Error handling implementation |
| `src/middleware/rateLimiter.js` | Rate limiter exports |
| `src/middleware/validator.js` | Input validation chains |
| `src/routes/index.js` | Route aggregation |
| `src/routes/health.routes.js` | Health endpoint implementation |

### 9.10.2 Technical Specification Sections Referenced

| Section | Content Retrieved |
|---------|-------------------|
| 1.1 Executive Summary | Project overview, stakeholders, business impact |
| 1.3 Scope | In-scope/out-of-scope features |
| 2.6 Assumptions and Constraints | System assumptions and constraints |
| 3.3 Frameworks & Libraries | Security middleware details |
| 3.8 Transport Security | TLS configuration and cipher suites |
| 3.9 Technical Constraints Summary | System limitations |
| 6.4 Security Architecture | Comprehensive security implementation |
| 6.5 Monitoring and Observability | Health probes, logging |
| 6.6 Testing Strategy | Test framework and coverage |
| 8.4 Container-Readiness Features | K8s integration, 12-factor compliance |

### 9.10.3 External Standards Referenced

| Standard | Reference | Usage |
|----------|-----------|-------|
| OWASP API Security Top 10 | https://owasp.org/API-Security/ | Security control alignment |
| IETF Draft-8 Rate Limit Headers | draft-ietf-httpapi-ratelimit-headers | Rate limit header format |
| RFC 5322 | Email address format | Email validation |
| Mozilla SSL Configuration Generator | https://ssl-config.mozilla.org/ | Cipher suite selection |
| 12-Factor App Methodology | https://12factor.net/ | Application design principles |