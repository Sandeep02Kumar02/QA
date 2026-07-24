# Technical Specification

# 1. Introduction

This section provides stakeholders with a comprehensive understanding of the Secure Express API project, including its purpose, scope, technical context, and success criteria. As a security-hardened Express.js implementation, this project serves as a demonstration of enterprise-grade security practices for Node.js web applications.

## 1.1 Executive Summary

### 1.1.1 Project Overview

The **Secure Express API** (v1.0.0) is a production-ready Node.js/Express.js API that implements comprehensive security middleware following OWASP security guidelines. Developed using the Blitzy AI-assisted development platform, this project serves as a reference implementation demonstrating how to properly secure an Express.js application against common web vulnerabilities.

The project transforms a minimal HTTP server demonstration into a fully hardened application by implementing multiple layers of security controls. It operates as a test project for integration with Backprop, a code analysis and AI-assisted development tool, showcasing security best practices in a controlled environment.

| Attribute | Value |
|-----------|-------|
| Project Name | secure-express-api |
| Version | 1.0.0 |
| License | MIT |
| Module System | ES Modules |
| Node.js Runtime | ≥20.0.0 |

### 1.1.2 Core Business Problem

The project addresses **Configuration Weakness / Missing Security Controls** classified under **CWE-693** with a severity level of **High**. Modern web applications face numerous security threats, and Express.js applications without proper security middleware are vulnerable to:

- Cross-Site Scripting (XSS) attacks due to missing Content Security Policy
- Clickjacking attacks without X-Frame-Options protection
- MIME-type sniffing exploits when X-Content-Type-Options is absent
- Brute force and Denial of Service (DoS) attacks without rate limiting
- Data interception when TLS/SSL encryption is not enforced
- Cross-Origin Resource Sharing (CORS) misconfiguration vulnerabilities
- Injection attacks from insufficient input validation

This project provides a comprehensive solution by implementing security headers, input validation, rate limiting, HTTPS support, and proper CORS configuration as an integrated middleware stack.

### 1.1.3 Key Stakeholders and Users

| Stakeholder Group | Role | Primary Interest |
|-------------------|------|------------------|
| API Developers | End Users | Secure Express.js boilerplate and reference implementation |
| DevOps Teams | Operators | Production-ready Node.js service deployment patterns |
| Security Engineers | Reviewers | OWASP-compliant security middleware configurations |
| Blitzy Platform Users | Integrators | Test project for AI-assisted development integration |
| Backprop Users | Testers | Code analysis and refactoring integration testing |

### 1.1.4 Business Impact and Value Proposition

The Secure Express API delivers value through:

- **Security Compliance**: Implements OWASP security guidelines out-of-the-box
- **Development Acceleration**: Provides a ready-to-use security middleware template
- **Risk Mitigation**: Addresses high-severity security vulnerabilities proactively
- **Educational Resource**: Demonstrates enterprise-grade security implementation patterns
- **Integration Testing**: Serves as a controlled environment for Backprop tool validation

> **Note**: This codebase is explicitly designated as a test project for Backprop integration and is not intended for direct production deployment as a final product. It demonstrates production-ready security patterns that can be adapted for actual production systems.

---

## 1.2 System Overview

### 1.2.1 Project Context

#### Business Context and Market Positioning

The Secure Express API addresses a critical gap in the Node.js ecosystem where many Express.js applications are deployed without adequate security controls. According to the project's technical specifications, the application was originally designed as a "minimal HTTP server demonstration without production security requirements" and has been evolved into a comprehensive security reference implementation.

This project positions itself as:
- A security middleware reference architecture for Express.js applications
- A test harness for AI-assisted development tool integration (Backprop)
- A demonstration of transitioning from development to production-ready security posture

#### System Evolution

The following table illustrates the transformation from the previous state to the current security-hardened implementation:

| Characteristic | Previous State | Current State |
|---------------|----------------|---------------|
| External Dependencies | Zero | Multiple npm security packages |
| Security Headers | Not implemented | Full helmet.js configuration |
| Input Validation | Not implemented | express-validator integration |
| Rate Limiting | Not implemented | express-rate-limit protection |
| HTTPS Support | Not implemented | TLS/SSL certificate support |
| CORS Policy | Not implemented | Configured origin whitelist |

#### Integration with Enterprise Landscape

The Secure Express API is designed to integrate with:
- **Backprop**: Primary integration target for code analysis and AI-assisted development
- **Blitzy Platform**: Development toolchain used for project creation
- **Container Orchestration**: Ready for deployment behind reverse proxies with TRUST_PROXY support
- **Certificate Management**: External SSL/TLS certificate provisioning systems

### 1.2.2 High-Level Description

#### Primary System Capabilities

The system implements five core security capabilities:

```mermaid
flowchart TB
    subgraph SecurityCapabilities["Security Capabilities"]
        direction TB
        SH["Security Headers<br/>(helmet.js)"]
        IV["Input Validation<br/>(express-validator)"]
        RL["Rate Limiting<br/>(express-rate-limit)"]
        TLS["HTTPS/TLS Support<br/>(Node.js native)"]
        CORS["CORS Configuration<br/>(cors middleware)"]
    end

    subgraph ProtectionTargets["Protection Against"]
        XSS["XSS Attacks"]
        CF["Clickjacking"]
        INJ["Injection Attacks"]
        DOS["DoS/Brute Force"]
        MIM["Man-in-the-Middle"]
        CSRF["Cross-Origin Attacks"]
    end

    SH --> XSS
    SH --> CF
    IV --> INJ
    RL --> DOS
    TLS --> MIM
    CORS --> CSRF
```

**1. Security Headers (helmet.js v8.1.0)**
- Content-Security-Policy (CSP) preventing XSS and code injection
- X-Frame-Options: SAMEORIGIN protecting against clickjacking
- X-Content-Type-Options: nosniff preventing MIME-type sniffing
- Strict-Transport-Security (HSTS) enforcing HTTPS connections
- Referrer-Policy: no-referrer controlling referrer information leakage
- Automatic removal of X-Powered-By header

**2. CORS Configuration (cors v2.8.5)**
- Configurable origin whitelist with environment-based settings
- Credentials support for authenticated requests
- Preflight request handling for complex requests
- Configurable allowed methods and headers

**3. Rate Limiting (express-rate-limit v8.2.1)**
- IP-based request throttling to prevent abuse
- Configurable time windows (default: 15 minutes)
- Configurable request limits (default: 100 requests per window)
- Draft-8 RateLimit headers for client feedback
- HTTP 429 responses when limits are exceeded

**4. Input Validation (express-validator v7.3.1)**
- Server-side request validation chains
- Type, format, and length validation
- Input sanitization for XSS prevention
- Customizable validation rules per endpoint

**5. HTTPS/TLS Support**
- Minimum TLS 1.2 encryption with TLS 1.3 preferred
- Configurable certificate and key paths
- Modern cipher suite support
- Development and production configuration profiles

#### Major System Components

The system is organized into a modular architecture with clear separation of concerns:

```mermaid
flowchart TB
    subgraph Application["Application Layer"]
        Entry["src/index.js<br/>Main Entry Point"]
    end
    
    subgraph ConfigLayer["Configuration Layer"]
        CorsConfig["cors.config.js"]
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
        RouteIndex["routes/index.js"]
        HealthRoutes["health.routes.js"]
    end
    
    Entry --> ConfigLayer
    Entry --> MiddlewareLayer
    Entry --> RoutesLayer
    
    ConfigLayer --> MiddlewareLayer
    MiddlewareLayer --> RoutesLayer
```

| Component | Path | Responsibility |
|-----------|------|----------------|
| Entry Point | `src/index.js` | Application bootstrap, middleware orchestration |
| CORS Config | `src/config/cors.config.js` | Cross-origin policy definitions |
| Helmet Config | `src/config/helmet.config.js` | Security header configurations |
| Rate Limit Config | `src/config/rateLimit.config.js` | Rate limiting profiles |
| SSL Config | `src/config/ssl.config.js` | TLS/SSL certificate settings |
| Error Handler | `src/middleware/errorHandler.js` | Centralized error processing |
| Rate Limiter | `src/middleware/rateLimiter.js` | Rate limiter factory |
| Validator | `src/middleware/validator.js` | Validation chain definitions |
| Route Index | `src/routes/index.js` | Route aggregation, API surface |
| Health Routes | `src/routes/health.routes.js` | Health check endpoints |

#### Core Technical Approach

The security implementation follows a layered middleware architecture where each incoming request passes through multiple security checkpoints before reaching the route handler:

```mermaid
flowchart TD
    Request["Incoming Request"]
    
    subgraph MiddlewareStack["Middleware Processing Pipeline"]
        RL["1. Rate Limiting<br/>First line of defense"]
        CORS["2. CORS Middleware<br/>Origin validation"]
        Helmet["3. Security Headers<br/>HTTP security headers"]
        Body["4. Body Parsing<br/>JSON with 100KB limit"]
        Valid["5. Input Validation<br/>Per-route validation"]
        Route["6. Route Handlers<br/>Business logic"]
        Error["7. Error Handler<br/>Centralized error handling"]
    end
    
    Response["Response"]
    
    Request --> RL
    RL --> CORS
    CORS --> Helmet
    Helmet --> Body
    Body --> Valid
    Valid --> Route
    Route --> Error
    Error --> Response
```

This ordering ensures:
1. Malicious traffic is blocked early (rate limiting first)
2. Cross-origin policies are enforced before processing
3. Security headers are applied to all responses
4. Request bodies are safely parsed with size limits
5. Input is validated before reaching business logic
6. Errors are handled consistently and securely

### 1.2.3 Success Criteria

#### Measurable Objectives

| Objective | Target | Current Status |
|-----------|--------|----------------|
| Test Coverage | 100% of security tests passing | ✅ 140/140 tests (100%) |
| Vulnerability Count | Zero npm audit vulnerabilities | ✅ 0 vulnerabilities |
| Security Headers | All OWASP-recommended headers present | ✅ Verified via curl inspection |
| TLS Configuration | TLS 1.2+ with modern ciphers | ✅ Validated via openssl s_client |
| Application Stability | Zero runtime errors | ✅ 0 errors remaining |

#### Critical Success Factors

1. **Complete Security Middleware Integration**: All five security components (headers, CORS, rate limiting, validation, HTTPS) must be properly integrated and functional
2. **Zero Known Vulnerabilities**: npm audit must report no security vulnerabilities in dependencies
3. **Comprehensive Test Coverage**: All security tests must pass to validate middleware effectiveness
4. **Production Configuration Support**: Environment-based configuration for development and production deployments
5. **Documentation Completeness**: Clear setup instructions and configuration guidance

#### Key Performance Indicators (KPIs)

| KPI | Measurement Method | Target |
|-----|-------------------|--------|
| Security Test Pass Rate | `npm test` execution | 100% |
| Vulnerability Count | `npm audit` report | 0 |
| Application Startup | Server initialization with all features | < 5 seconds |
| Rate Limit Response Time | HTTP 429 response latency | < 100ms |
| TLS Handshake Time | openssl connection test | < 500ms |

#### Project Completion Status

The project has achieved **82% completion** (75 hours completed out of 91 total planned hours):

| Gate | Status | Verification |
|------|--------|--------------|
| Test Pass Rate | ✅ PASS | 140/140 tests (100%) |
| Application Runtime | ✅ PASS | Server starts with all security features |
| Unresolved Errors | ✅ PASS | 0 errors remaining |
| In-Scope Files | ✅ PASS | All 20 planned files + 1 supporting file |
| Git Status | ✅ PASS | Working tree clean |
| npm audit | ✅ PASS | 0 vulnerabilities |

---

## 1.3 Scope

### 1.3.1 In-Scope Elements

#### Core Features and Functionalities

The following security capabilities are fully implemented and within the scope of this project:

| Feature | Implementation | Priority |
|---------|---------------|----------|
| Security Headers | helmet.js with full configuration | Critical |
| Input Validation | express-validator setup with sanitization | Critical |
| Rate Limiting | IP-based limiting with configurable windows | High |
| HTTPS Support | TLS certificate configuration (TLS 1.2+) | Critical |
| CORS Configuration | Origin whitelist with credentials support | High |
| Dependency Security | npm audit compliance | High |

#### Primary User Workflows

1. **API Health Monitoring**
   - GET `/api` - API root/discovery endpoint
   - GET `/api/health` - Basic health check
   - GET `/api/health/ready` - Readiness probe for orchestration
   - GET `/api/health/live` - Liveness probe for orchestration
   - GET `/api/health/info` - Build and runtime information

2. **Security Middleware Testing**
   - Header verification via HTTP inspection
   - Rate limit testing via repeated requests
   - CORS policy validation via cross-origin requests
   - Input validation testing via malformed payloads

#### Essential Integrations

- **Backprop Integration**: Primary test target for code analysis tooling
- **Blitzy Platform**: Development toolchain integration
- **Container Orchestration**: Health check endpoints for Kubernetes/Docker
- **Reverse Proxy Support**: TRUST_PROXY configuration for load balancers

#### Implementation Boundaries

**File Inventory**

| Category | Count | Files |
|----------|-------|-------|
| Configuration | 5 | package.json, jest.config.js, .env.example, package-lock.json, .gitignore |
| Source Code | 9 | index.js, 4 config modules, 3 middleware modules, 2 route modules |
| Security Tests | 4 | headers.test.js, cors.test.js, rateLimit.test.js, validation.test.js |
| Documentation | 2 | README.md, Project Guide.md |
| Infrastructure | 1 | certificates/.gitkeep |

**System Boundaries**

- **Runtime**: Node.js ≥20.0.0 with ES Modules
- **Framework**: Express.js 4.21.x
- **Protocol**: HTTP (port 3000) and HTTPS (port 3443)
- **Data Format**: JSON request/response bodies (100KB limit)

**Environment Configuration**

| Variable | Development | Production |
|----------|-------------|------------|
| NODE_ENV | development | production |
| PORT | 3000 | 80 |
| HTTPS_PORT | 3443 | 443 |
| CORS_ALLOWED_ORIGINS | localhost URLs | Production domains |
| TRUST_PROXY | false | true |

### 1.3.2 Out-of-Scope Elements

#### Explicitly Excluded Features

The following capabilities are intentionally excluded from this project's scope:

| Excluded Feature | Rationale |
|-----------------|-----------|
| User Authentication/Authorization | Requires business-specific decisions; beyond security middleware scope |
| Database Integration | Not security-critical; separate data layer concern |
| User Management | Business logic feature; not a security middleware concern |
| Business Logic Implementation | Project focuses on security infrastructure only |
| Frontend/UI Components | API-only project; no user interface |
| Caching Mechanisms | Performance optimization; not security-focused |
| Comprehensive Logging Infrastructure | Operational concern beyond security error handling |
| API Versioning | Business requirement; not security-related |
| Pagination | Data management feature; not security-focused |
| File Upload Handling | Complex security concern deferred to future phases |

#### Performance Optimizations Not Included

- Response compression (gzip/brotli)
- Static file serving optimization
- Database connection pooling
- Memory caching (Redis/Memcached)
- Load balancing configuration
- CDN integration

#### Future Phase Considerations

| Deferred Item | Reason | Target Phase |
|--------------|--------|--------------|
| Authentication System | Requires business logic decisions | User Management Phase |
| Database Integration | Not security-critical for middleware demo | Data Layer Phase |
| Logging Infrastructure | Operational concern | Monitoring Phase |
| CI/CD Security Scanning | Deployment concern | DevOps Phase |
| WAF Integration | Infrastructure concern | Infrastructure Phase |
| OAuth/OIDC Integration | Identity provider decisions required | Identity Phase |

#### Unsupported Use Cases

1. **Direct Production Deployment**: This is a test project for Backprop integration; production deployments require additional configuration and security review
2. **Multi-tenant Applications**: No tenant isolation or multi-tenancy support
3. **High-Availability Clusters**: No clustering or distributed session management
4. **GraphQL APIs**: REST-only implementation
5. **WebSocket Connections**: HTTP/HTTPS only; no real-time communication
6. **Microservices Communication**: No service mesh or inter-service authentication

### 1.3.3 Remaining Work

The following items represent the remaining 18% of project completion:

| Priority | Task | Estimated Hours | Severity |
|----------|------|-----------------|----------|
| HIGH | SSL Certificate Setup | 4.3 | Critical |
| MEDIUM | Production CORS Origins | 1.4 | High |
| MEDIUM | Production Rate Limits | 1.4 | Medium |
| MEDIUM | CI/CD Pipeline | 5.8 | Medium |
| LOW | Security Audit Review | 1.4 | Low |
| LOW | Performance Testing | 1.4 | Low |

### 1.3.4 Risk Assessment

#### Technical Risks

| Risk | Severity | Likelihood | Mitigation |
|------|----------|------------|------------|
| Missing SSL certificates blocks HTTPS | Medium | High | Document certificate generation process |
| Rate limiting too aggressive | Low | Medium | Configurable limits via environment variables |
| CSP blocking legitimate resources | Low | Low | Customizable CSP directives in helmet config |

#### Security Risks

| Risk | Severity | Likelihood | Mitigation |
|------|----------|------------|------------|
| Exposed environment secrets | High | Low | .env.example template; .gitignore protection |
| Weak TLS configuration | Medium | Low | Enforced TLS 1.2 minimum; TLS 1.3 preferred |
| Rate limit bypass via IP spoofing | Medium | Low | TRUST_PROXY configuration for proxy environments |

#### Operational Risks

| Risk | Severity | Likelihood | Mitigation |
|------|----------|------------|------------|
| No monitoring/alerting | Medium | High | Defer to Monitoring Phase |
| No automated deployment | Medium | High | Defer to DevOps Phase |
| Certificate expiration | Medium | Medium | Document renewal process |

---

## 1.4 Document Conventions

### 1.4.1 Terminology

| Term | Definition |
|------|------------|
| Middleware | Express.js function that processes requests before route handlers |
| Security Header | HTTP response header that instructs browsers on security behavior |
| Rate Limiting | Technique to control request frequency from individual clients |
| CORS | Cross-Origin Resource Sharing; browser security mechanism |
| TLS | Transport Layer Security; encryption protocol for data in transit |
| OWASP | Open Web Application Security Project; security standards organization |

### 1.4.2 Technology Stack Reference

| Component | Version | Purpose |
|-----------|---------|---------|
| Node.js | ≥20.0.0 | JavaScript runtime environment |
| Express | ^4.21.0 | Web application framework |
| helmet | ^8.1.0 | Security headers middleware |
| cors | ^2.8.5 | CORS policy middleware |
| express-rate-limit | ^8.2.1 | Rate limiting middleware |
| express-validator | ^7.3.1 | Input validation/sanitization |
| jest | ^29.7.0 | Testing framework (dev) |
| supertest | ^7.0.0 | HTTP testing utility (dev) |
| nodemon | ^3.1.0 | Development auto-reload (dev) |

---

#### References

- `README.md` - Primary project documentation, security features overview, prerequisites, configuration instructions
- `package.json` - Project metadata, dependency versions, npm scripts, Node.js version requirements
- `blitzy/documentation/Technical Specifications.md` - Complete requirements specification, scope definitions, file mappings, acceptance criteria
- `blitzy/documentation/Project Guide.md` - Project completion status, operational guidelines, risk assessment, remaining work items
- `src/index.js` - Application architecture, middleware stack ordering, security implementation details
- `.env.example` - Environment configuration template, security settings, development/production profiles
- `src/config/` - Security configuration modules (CORS, helmet, rate limiting, SSL)
- `src/middleware/` - Middleware implementations (error handler, rate limiter, validator)
- `src/routes/` - Route definitions and API surface (index, health routes)
- `tests/` - Security test suites (headers, CORS, rate limiting, validation)

# 2. Product Requirements

## 2.1 Feature Catalog

### 2.1.1 Feature Overview

The Secure Express API implements six discrete, testable security features that collectively address CWE-693 (Missing Security Controls). Each feature provides a specific security capability following OWASP guidelines.

```mermaid
flowchart TB
    subgraph FeatureCatalog["Feature Catalog"]
        direction TB
        F001["F-001<br/>Security Headers"]
        F002["F-002<br/>CORS Configuration"]
        F003["F-003<br/>Rate Limiting"]
        F004["F-004<br/>Input Validation"]
        F005["F-005<br/>HTTPS/TLS Support"]
        F006["F-006<br/>Health Check Endpoints"]
    end
    
    subgraph ThreatMitigation["Threats Mitigated"]
        XSS["XSS Attacks"]
        Click["Clickjacking"]
        CSRF["Cross-Origin Attacks"]
        DoS["DoS/Brute Force"]
        Injection["Injection Attacks"]
        MitM["Man-in-the-Middle"]
    end
    
    F001 --> XSS
    F001 --> Click
    F002 --> CSRF
    F003 --> DoS
    F004 --> Injection
    F005 --> MitM
```

> **Note**: This codebase is a test project for Backprop integration and is not intended for direct production deployment. It demonstrates production-ready security patterns that can be adapted for actual production systems.

---

### 2.1.2 Feature F-001: Security Headers

#### Feature Metadata

| Attribute | Value |
|-----------|-------|
| Feature ID | F-001 |
| Feature Name | Security Headers |
| Category | HTTP Security |
| Priority Level | Critical |
| Status | Completed |

#### Description

| Aspect | Details |
|--------|---------|
| Overview | Comprehensive HTTP security header implementation via helmet.js middleware preventing common web vulnerabilities |
| Business Value | Provides OWASP-compliant security headers out-of-the-box, eliminating manual configuration errors |
| User Benefits | Protection against XSS, clickjacking, MIME-sniffing, and content injection attacks |
| Technical Context | Implemented in `src/config/helmet.config.js` and applied via `src/index.js` (line 109) |

#### Security Headers Implemented

| Header | Value | Protection |
|--------|-------|------------|
| Content-Security-Policy | `default-src 'self'` | XSS and code injection |
| X-Frame-Options | SAMEORIGIN | Clickjacking |
| X-Content-Type-Options | nosniff | MIME-type sniffing |
| Strict-Transport-Security | max-age ≥31536000 | Protocol downgrade |

| Header | Value | Protection |
|--------|-------|------------|
| Referrer-Policy | no-referrer | Information leakage |
| X-DNS-Prefetch-Control | off | DNS-based tracking |
| X-Permitted-Cross-Domain-Policies | none | Cross-domain data loading |
| X-Powered-By | (removed) | Technology fingerprinting |

#### Dependencies

| Dependency Type | Requirement |
|-----------------|-------------|
| Prerequisite Features | None |
| System Dependencies | Express.js framework |
| External Dependencies | helmet ^8.1.0 |
| Integration Requirements | Must be applied after CORS middleware in pipeline |

---

### 2.1.3 Feature F-002: CORS Configuration

#### Feature Metadata

| Attribute | Value |
|-----------|-------|
| Feature ID | F-002 |
| Feature Name | CORS Configuration |
| Category | Access Control |
| Priority Level | High |
| Status | Completed |

#### Description

| Aspect | Details |
|--------|---------|
| Overview | Dynamic Cross-Origin Resource Sharing policy enforcement with configurable origin whitelist |
| Business Value | Enables controlled API access from approved web applications while blocking unauthorized origins |
| User Benefits | Secure cross-origin requests with credentials support for authenticated API calls |
| Technical Context | Implemented in `src/config/cors.config.js` and applied via `src/index.js` (line 93) |

#### CORS Configuration Details

| Setting | Development | Production |
|---------|-------------|------------|
| Allowed Origins | localhost variants | CORS_ALLOWED_ORIGINS |
| Credentials | Enabled | Enabled |
| Max Age (Preflight Cache) | 86400 seconds | 86400 seconds |
| Options Success Status | 200 | 200 |

| Allowed Methods | Allowed Headers |
|-----------------|-----------------|
| GET | Content-Type |
| POST | Authorization |
| PUT | - |
| DELETE | - |
| PATCH | - |

#### Dependencies

| Dependency Type | Requirement |
|-----------------|-------------|
| Prerequisite Features | None |
| System Dependencies | Express.js framework |
| External Dependencies | cors ^2.8.5 |
| Integration Requirements | Must be applied after rate limiting, before helmet |

---

### 2.1.4 Feature F-003: Rate Limiting

#### Feature Metadata

| Attribute | Value |
|-----------|-------|
| Feature ID | F-003 |
| Feature Name | Rate Limiting |
| Category | DoS Protection |
| Priority Level | High |
| Status | Completed |

#### Description

| Aspect | Details |
|--------|---------|
| Overview | IP-based request throttling with configurable windows, limits, and multiple limiter profiles |
| Business Value | Protects API infrastructure from brute force attacks and resource exhaustion |
| User Benefits | Stable API availability with clear rate limit feedback via standardized headers |
| Technical Context | Implemented in `src/config/rateLimit.config.js` and `src/middleware/rateLimiter.js` |

#### Rate Limiter Profiles

| Profile | Window | Max Requests | Use Case |
|---------|--------|--------------|----------|
| generalLimiter | 15min (prod) | 100 | Default API protection |
| authLimiter | Configurable | Lower | Authentication endpoints |
| publicLimiter | 1min | 30 | Health check endpoints |

#### Environment-Aware Defaults

| Setting | Development | Production |
|---------|-------------|------------|
| Window (ms) | 60000 (1 min) | 900000 (15 min) |
| Max Requests | 1000 | 100 |
| Standard Headers | draft-8 | draft-8 |
| Legacy Headers | Disabled | Disabled |

#### Dependencies

| Dependency Type | Requirement |
|-----------------|-------------|
| Prerequisite Features | None |
| System Dependencies | Express.js framework |
| External Dependencies | express-rate-limit ^8.2.1 |
| Integration Requirements | MUST be first middleware in pipeline |

---

### 2.1.5 Feature F-004: Input Validation

#### Feature Metadata

| Attribute | Value |
|-----------|-------|
| Feature ID | F-004 |
| Feature Name | Input Validation/Sanitization |
| Category | Injection Prevention |
| Priority Level | Critical |
| Status | Completed |

#### Description

| Aspect | Details |
|--------|---------|
| Overview | Server-side request validation and sanitization preventing injection attacks |
| Business Value | Eliminates injection vulnerabilities at the application boundary |
| User Benefits | Secure data processing with clear validation error feedback |
| Technical Context | Implemented in `src/middleware/validator.js` |

#### Validation Chain Factories

| Factory | Purpose | Output |
|---------|---------|--------|
| validateString | String type/length validation | Validated string |
| validateEmail | Email format validation | Normalized email |
| validateInteger | Integer type/range validation | Parsed integer |
| validateBoolean | Boolean value validation | Boolean |
| validateId | Identifier format validation | Sanitized ID |

#### Sanitization Functions

| Sanitizer | Protection | Method |
|-----------|------------|--------|
| sanitizeString | Basic string cleaning | Trim, normalize |
| sanitizeHtml | XSS prevention | Remove scripts, handlers |
| sanitizeArray | Array element cleaning | Per-element sanitization |

#### XSS Patterns Removed

| Pattern Type | Example | Mitigation |
|--------------|---------|------------|
| Script tags | `<script>` | Tag removal |
| Event handlers | `onclick=`, `onerror=` | Attribute removal |
| JavaScript protocol | `javascript:` | Protocol filtering |

#### Dependencies

| Dependency Type | Requirement |
|-----------------|-------------|
| Prerequisite Features | None |
| System Dependencies | Express.js framework |
| External Dependencies | express-validator ^7.3.1 |
| Integration Requirements | Applied per-route before handlers |

---

### 2.1.6 Feature F-005: HTTPS/TLS Support

#### Feature Metadata

| Attribute | Value |
|-----------|-------|
| Feature ID | F-005 |
| Feature Name | HTTPS/TLS Support |
| Category | Transport Security |
| Priority Level | Critical |
| Status | Completed |

#### Description

| Aspect | Details |
|--------|---------|
| Overview | TLS-encrypted HTTPS server with modern cipher suite and certificate management |
| Business Value | Ensures data confidentiality and integrity in transit |
| User Benefits | Encrypted communications preventing eavesdropping and tampering |
| Technical Context | Implemented in `src/config/ssl.config.js` and `src/index.js` (lines 200-231) |

#### TLS Configuration

| Setting | Value |
|---------|-------|
| Minimum Version | TLS 1.2 |
| Preferred Version | TLS 1.3 |
| Cipher Suite | Mozilla "intermediate" |
| Certificate Format | PEM |

#### Certificate Path Configuration

| Environment | Key Path | Certificate Path |
|-------------|----------|------------------|
| Development | ./certificates/dev-key.pem | ./certificates/dev-cert.pem |
| Production | /etc/ssl/private/server.key | /etc/ssl/certs/server.crt |

#### Port Configuration

| Environment | HTTP Port | HTTPS Port |
|-------------|-----------|------------|
| Development | 3000 | 3443 |
| Production | 80 | 443 |

#### Dependencies

| Dependency Type | Requirement |
|-----------------|-------------|
| Prerequisite Features | SSL certificates provisioned |
| System Dependencies | Node.js native `node:https` module |
| External Dependencies | None (native) |
| Integration Requirements | HTTPS server starts only when credentials available |

---

### 2.1.7 Feature F-006: Health Check Endpoints

#### Feature Metadata

| Attribute | Value |
|-----------|-------|
| Feature ID | F-006 |
| Feature Name | Health Check Endpoints |
| Category | Observability |
| Priority Level | High |
| Status | Completed |

#### Description

| Aspect | Details |
|--------|---------|
| Overview | Standard health check endpoints for container orchestration and monitoring |
| Business Value | Enables automated health monitoring and orchestration integration |
| User Benefits | API discovery, readiness validation, and runtime information |
| Technical Context | Implemented in `src/routes/health.routes.js` |

#### Endpoint Inventory

| Endpoint | Purpose | Response |
|----------|---------|----------|
| GET /api | API discovery | Root information |
| GET /api/health | Basic health | Status check |
| GET /api/health/ready | Readiness probe | HTTP 200/503 |
| GET /api/health/live | Liveness probe | Uptime information |
| GET /api/health/info | Application metadata | Build/runtime info |

#### Orchestration Compatibility

| Platform | Probe Type | Endpoint |
|----------|------------|----------|
| Kubernetes | Readiness | /api/health/ready |
| Kubernetes | Liveness | /api/health/live |
| Docker | Health check | /api/health |

#### Dependencies

| Dependency Type | Requirement |
|-----------------|-------------|
| Prerequisite Features | None |
| System Dependencies | Express.js routing |
| External Dependencies | None |
| Integration Requirements | Rate-limited by publicLimiter (30 req/min) |

---

## 2.2 Functional Requirements

### 2.2.1 F-001: Security Headers Requirements

| Requirement ID | Description | Priority |
|----------------|-------------|----------|
| F-001-RQ-001 | Content-Security-Policy header must contain `default-src 'self'` | Must-Have |
| F-001-RQ-002 | X-Frame-Options header must be SAMEORIGIN or DENY | Must-Have |
| F-001-RQ-003 | X-Content-Type-Options header must be `nosniff` | Must-Have |
| F-001-RQ-004 | Strict-Transport-Security must have max-age ≥ 31536000 with includeSubDomains | Must-Have |

| Requirement ID | Description | Priority |
|----------------|-------------|----------|
| F-001-RQ-005 | Referrer-Policy header must be `no-referrer` | Should-Have |
| F-001-RQ-006 | X-Powered-By header must NOT be present | Must-Have |
| F-001-RQ-007 | X-DNS-Prefetch-Control header must be `off` | Should-Have |
| F-001-RQ-008 | X-Permitted-Cross-Domain-Policies must be `none` | Should-Have |
| F-001-RQ-009 | Security headers must be applied on error responses (404) | Must-Have |

#### F-001-RQ-001: Content-Security-Policy

| Aspect | Specification |
|--------|---------------|
| Acceptance Criteria | Response header contains `content-security-policy: default-src 'self'` |
| Complexity | Low |
| Input Parameters | None (automatic) |
| Output/Response | CSP header in all HTTP responses |
| Performance Criteria | < 1ms header generation overhead |
| Data Requirements | None |
| Business Rules | CSP directives may vary by environment |
| Validation Rules | Header value must be parseable CSP |
| Security Requirements | Prevents XSS and code injection |

#### F-001-RQ-006: X-Powered-By Removal

| Aspect | Specification |
|--------|---------------|
| Acceptance Criteria | X-Powered-By header is absent from all responses |
| Complexity | Low |
| Input Parameters | None (automatic) |
| Output/Response | Header removed by helmet middleware |
| Performance Criteria | Negligible overhead |
| Data Requirements | None |
| Business Rules | Technology stack should not be disclosed |
| Validation Rules | Header must not exist in response |
| Security Requirements | Prevents technology fingerprinting attacks |

---

### 2.2.2 F-002: CORS Configuration Requirements

| Requirement ID | Description | Priority |
|----------------|-------------|----------|
| F-002-RQ-001 | Allowed origins receive `access-control-allow-origin` header | Must-Have |
| F-002-RQ-002 | Blocked origins do not receive CORS headers | Must-Have |
| F-002-RQ-003 | Preflight OPTIONS returns correct CORS headers | Must-Have |
| F-002-RQ-004 | `access-control-allow-credentials` must be `true` | Should-Have |
| F-002-RQ-005 | Non-wildcard origin with credentials enabled | Must-Have |
| F-002-RQ-006 | `access-control-max-age` must be 86400 | Should-Have |

#### F-002-RQ-001: Origin Validation

| Aspect | Specification |
|--------|---------------|
| Acceptance Criteria | Request from allowed origin receives matching `access-control-allow-origin` |
| Complexity | Medium |
| Input Parameters | `Origin` request header |
| Output/Response | `access-control-allow-origin` response header |
| Performance Criteria | < 5ms origin validation |
| Data Requirements | CORS_ALLOWED_ORIGINS environment variable |
| Business Rules | Development allows localhost variants via regex |
| Validation Rules | Origin must match whitelist exactly |
| Security Requirements | Prevents unauthorized cross-origin access |

#### F-002-RQ-003: Preflight Handling

| Aspect | Specification |
|--------|---------------|
| Acceptance Criteria | OPTIONS request returns 200 with all CORS headers |
| Complexity | Medium |
| Input Parameters | OPTIONS method, Origin header |
| Output/Response | CORS headers with allowed methods/headers |
| Performance Criteria | < 10ms preflight response |
| Data Requirements | None |
| Business Rules | Preflight cached for 24 hours |
| Validation Rules | Must include all configured allowed methods |
| Security Requirements | Restricts allowed HTTP methods |

---

### 2.2.3 F-003: Rate Limiting Requirements

| Requirement ID | Description | Priority |
|----------------|-------------|----------|
| F-003-RQ-001 | Draft-8 RateLimit headers present in responses | Must-Have |
| F-003-RQ-002 | Legacy `x-ratelimit-*` headers absent | Should-Have |
| F-003-RQ-003 | HTTP 429 response when limit exceeded | Must-Have |
| F-003-RQ-004 | JSON error with RATE_LIMIT_EXCEEDED type | Must-Have |
| F-003-RQ-005 | Retry-After header guidance provided | Must-Have |
| F-003-RQ-006 | Health endpoints exempted from limits | Should-Have |

#### F-003-RQ-001: Draft-8 RateLimit Headers

| Aspect | Specification |
|--------|---------------|
| Acceptance Criteria | Response includes `ratelimit-limit`, `ratelimit-remaining`, `ratelimit-reset` |
| Complexity | Low |
| Input Parameters | Client IP address |
| Output/Response | Standard RateLimit headers |
| Performance Criteria | < 5ms rate limit check |
| Data Requirements | In-memory request counter |
| Business Rules | Per-IP tracking, configurable window |
| Validation Rules | Headers must conform to draft-8 spec |
| Security Requirements | Enables client-side rate awareness |

#### F-003-RQ-003: Rate Limit Exceeded Response

| Aspect | Specification |
|--------|---------------|
| Acceptance Criteria | Returns HTTP 429 with JSON body when limit exceeded |
| Complexity | Low |
| Input Parameters | Request count exceeds limit |
| Output/Response | `{ success: false, message, error: 'RATE_LIMIT_EXCEEDED', type, retryAfter }` |
| Performance Criteria | < 2ms rejection response |
| Data Requirements | Current request count |
| Business Rules | Clear feedback for retry timing |
| Validation Rules | Response must include retryAfter value |
| Security Requirements | Blocks abusive traffic patterns |

---

### 2.2.4 F-004: Input Validation Requirements

| Requirement ID | Description | Priority |
|----------------|-------------|----------|
| F-004-RQ-001 | HTTP 400 JSON response on validation failure | Must-Have |
| F-004-RQ-002 | Validated data attached to `req.validatedData` | Must-Have |
| F-004-RQ-003 | XSS patterns removed (scripts, handlers) | Must-Have |
| F-004-RQ-004 | Multiple validation errors accumulated | Should-Have |
| F-004-RQ-005 | SQLi pattern escaping applied | Should-Have |

#### F-004-RQ-001: Validation Error Response

| Aspect | Specification |
|--------|---------------|
| Acceptance Criteria | Invalid input returns HTTP 400 with JSON error details |
| Complexity | Medium |
| Input Parameters | Request body, query, params |
| Output/Response | `{ success: false, errors: [...] }` |
| Performance Criteria | < 10ms validation processing |
| Data Requirements | Validation chain definitions |
| Business Rules | Errors include field name and message |
| Validation Rules | All validation rules must be checked |
| Security Requirements | Prevents injection attacks |

#### F-004-RQ-003: XSS Pattern Removal

| Aspect | Specification |
|--------|---------------|
| Acceptance Criteria | Script tags, event handlers, javascript: protocol removed from input |
| Complexity | Medium |
| Input Parameters | String input containing XSS patterns |
| Output/Response | Sanitized string in `req.validatedData` |
| Performance Criteria | < 5ms sanitization |
| Data Requirements | None |
| Business Rules | All XSS vectors must be neutralized |
| Validation Rules | Output must be safe for rendering |
| Security Requirements | Prevents stored/reflected XSS |

---

### 2.2.5 F-005: HTTPS/TLS Requirements

| Requirement ID | Description | Priority |
|----------------|-------------|----------|
| F-005-RQ-001 | TLS 1.2 minimum version enforced | Must-Have |
| F-005-RQ-002 | TLS 1.3 preferred when available | Should-Have |
| F-005-RQ-003 | Mozilla intermediate cipher suite | Must-Have |
| F-005-RQ-004 | PEM format certificate validation | Must-Have |
| F-005-RQ-005 | Graceful fallback when certs unavailable | Should-Have |

#### F-005-RQ-001: TLS Version Enforcement

| Aspect | Specification |
|--------|---------------|
| Acceptance Criteria | TLS 1.0/1.1 connections rejected; TLS 1.2+ accepted |
| Complexity | Medium |
| Input Parameters | SSL_KEY_PATH, SSL_CERT_PATH environment variables |
| Output/Response | HTTPS server with TLS 1.2+ only |
| Performance Criteria | < 500ms TLS handshake |
| Data Requirements | Valid PEM certificates |
| Business Rules | Development and production paths differ |
| Validation Rules | Certificate must contain PEM markers |
| Security Requirements | Prevents protocol downgrade attacks |

#### F-005-RQ-005: Certificate Fallback

| Aspect | Specification |
|--------|---------------|
| Acceptance Criteria | HTTP server starts even when HTTPS certs unavailable |
| Complexity | Low |
| Input Parameters | Certificate file availability |
| Output/Response | HTTP-only server with warning log |
| Performance Criteria | N/A |
| Data Requirements | None |
| Business Rules | Development may operate HTTP-only |
| Validation Rules | N/A |
| Security Requirements | Production should require HTTPS |

---

### 2.2.6 F-006: Health Check Requirements

| Requirement ID | Description | Priority |
|----------------|-------------|----------|
| F-006-RQ-001 | GET /api returns API discovery information | Should-Have |
| F-006-RQ-002 | GET /api/health returns basic status | Must-Have |
| F-006-RQ-003 | GET /api/health/ready returns 200 or 503 | Must-Have |
| F-006-RQ-004 | GET /api/health/live returns uptime data | Must-Have |
| F-006-RQ-005 | Health endpoints use public rate limiter | Should-Have |

#### F-006-RQ-003: Readiness Probe

| Aspect | Specification |
|--------|---------------|
| Acceptance Criteria | Returns HTTP 200 when ready, HTTP 503 when not ready |
| Complexity | Low |
| Input Parameters | None |
| Output/Response | `{ status: "ready" }` or `{ status: "not_ready" }` |
| Performance Criteria | < 10ms response time |
| Data Requirements | Application state |
| Business Rules | Used by Kubernetes readiness probes |
| Validation Rules | Response must indicate readiness state |
| Security Requirements | Public endpoint, rate-limited |

---

## 2.3 Feature Relationships

### 2.3.1 Feature Dependencies Map

```mermaid
flowchart TD
    subgraph CoreFeatures["Core Security Features"]
        F003["F-003<br/>Rate Limiting"]
        F002["F-002<br/>CORS"]
        F001["F-001<br/>Security Headers"]
        F004["F-004<br/>Input Validation"]
    end
    
    subgraph TransportFeatures["Transport Features"]
        F005["F-005<br/>HTTPS/TLS"]
    end
    
    subgraph ObservabilityFeatures["Observability"]
        F006["F-006<br/>Health Checks"]
    end
    
    F003 -->|"Precedes"| F002
    F002 -->|"Precedes"| F001
    F001 -->|"Precedes"| F004
    F004 -->|"Precedes"| F006
    F005 -.->|"Enhances"| F003
    F005 -.->|"Enhances"| F001
```

### 2.3.2 Middleware Pipeline Order

The middleware ordering is critical for correct security behavior. As documented in `src/index.js`:

| Order | Feature | Purpose |
|-------|---------|---------|
| 1st | F-003: Rate Limiting | Block abusive traffic first |
| 2nd | F-002: CORS | Validate origin before processing |
| 3rd | F-001: Security Headers | Apply headers to all responses |
| 4th | Body Parsing | Parse JSON with 100KB limit |
| 5th | F-004: Input Validation | Validate per-route |
| 6th | F-006: Health Routes | Serve API endpoints |
| 7th | Error Handler | Centralized error handling |

### 2.3.3 Integration Points

| Integration Point | Features Involved | Shared Component |
|-------------------|-------------------|------------------|
| HTTP Response | F-001, F-002, F-003 | Response headers |
| Request Processing | F-003, F-004 | Request object |
| Error Handling | F-003, F-004, F-006 | errorHandler.js |
| Configuration | All | Environment variables |

### 2.3.4 Shared Components

| Component | Used By Features | Location |
|-----------|------------------|----------|
| Error Handler | F-003, F-004, F-006 | `src/middleware/errorHandler.js` |
| Environment Config | All | `.env.example`, process.env |
| Route Aggregator | F-006 | `src/routes/index.js` |

---

## 2.4 Implementation Considerations

### 2.4.1 Technical Constraints

| Feature | Constraint | Impact |
|---------|------------|--------|
| F-001 | Helmet.js version ^8.1.0 required | Specific configuration API |
| F-002 | Non-wildcard origin with credentials | Cannot use `*` origin |
| F-003 | In-memory rate limiting | Not distributed/cluster-aware |
| F-004 | Synchronous validation | Per-request processing overhead |
| F-005 | Certificate file availability | HTTPS fails without valid certs |
| F-006 | Rate-limited health endpoints | May affect probe frequency |

### 2.4.2 Performance Requirements

| Feature | Metric | Target |
|---------|--------|--------|
| F-001 | Header generation overhead | < 1ms |
| F-002 | Origin validation time | < 5ms |
| F-003 | Rate limit check time | < 5ms |
| F-004 | Validation processing | < 10ms |
| F-005 | TLS handshake time | < 500ms |
| F-006 | Health endpoint response | < 10ms |

### 2.4.3 Scalability Considerations

| Feature | Scalability Impact | Mitigation |
|---------|-------------------|------------|
| F-003 | In-memory counters not shared across instances | Use external store (Redis) for multi-instance |
| F-004 | Per-request CPU for validation | Keep validation chains minimal |
| F-005 | TLS termination per instance | Terminate at load balancer |

### 2.4.4 Security Implications

| Feature | Security Consideration | Verification |
|---------|----------------------|--------------|
| F-001 | CSP may block legitimate resources | Test with all application features |
| F-002 | Origin whitelist must be production-specific | Review CORS_ALLOWED_ORIGINS |
| F-003 | IP spoofing can bypass limits | Configure TRUST_PROXY correctly |
| F-004 | New injection vectors may emerge | Regular security review |
| F-005 | Certificate expiration breaks HTTPS | Implement renewal monitoring |

### 2.4.5 Maintenance Requirements

| Feature | Maintenance Task | Frequency |
|---------|-----------------|-----------|
| All | Dependency updates (npm audit) | Monthly |
| F-001 | CSP directive review | Quarterly |
| F-002 | Origin whitelist review | Per deployment |
| F-003 | Rate limit tuning | Per traffic analysis |
| F-005 | Certificate renewal | Before expiration |

---

## 2.5 Traceability Matrix

### 2.5.1 Feature to Test Mapping

| Feature ID | Test File | Test Count |
|------------|-----------|------------|
| F-001 | `tests/security/headers.test.js` | Multiple assertions |
| F-002 | `tests/security/cors.test.js` | Multiple assertions |
| F-003 | `tests/security/rateLimit.test.js` | Multiple assertions |
| F-004 | `tests/security/validation.test.js` | Multiple assertions |
| F-005 | Manual verification (openssl) | N/A |
| F-006 | Integration with other tests | Indirect |

### 2.5.2 Requirement to Source Mapping

| Requirement ID | Source File | Line Reference |
|----------------|-------------|----------------|
| F-001-RQ-001 to F-001-RQ-009 | `src/config/helmet.config.js` | Full file |
| F-002-RQ-001 to F-002-RQ-006 | `src/config/cors.config.js` | Full file |
| F-003-RQ-001 to F-003-RQ-006 | `src/config/rateLimit.config.js` | Full file |
| F-003-RQ-001 to F-003-RQ-006 | `src/middleware/rateLimiter.js` | Full file |
| F-004-RQ-001 to F-004-RQ-005 | `src/middleware/validator.js` | Full file |
| F-005-RQ-001 to F-005-RQ-005 | `src/config/ssl.config.js` | Full file |
| F-006-RQ-001 to F-006-RQ-005 | `src/routes/health.routes.js` | Full file |

### 2.5.3 Feature to Process Flow Mapping

| Feature ID | Related Process Flow |
|------------|---------------------|
| F-001, F-002, F-003 | Middleware Processing Pipeline (Section 1.2.2) |
| F-004 | Input Processing Flow |
| F-005 | Server Initialization (Section 1.2.2) |
| F-006 | Health Monitoring Workflow (Section 1.3.1) |

---

## 2.6 Assumptions and Constraints

### 2.6.1 Assumptions

| ID | Assumption | Impact if Invalid |
|----|------------|-------------------|
| A-001 | Node.js ≥20.0.0 runtime available | ES Modules will fail |
| A-002 | Valid SSL certificates for HTTPS | HTTP-only operation |
| A-003 | Single-instance deployment | Rate limiting not distributed |
| A-004 | Reverse proxy terminates client IP | Rate limiting by proxy IP |
| A-005 | Test project context | Not production-hardened |

### 2.6.2 Constraints

| ID | Constraint | Rationale |
|----|------------|-----------|
| C-001 | No database integration | Out of scope per Section 1.3.2 |
| C-002 | No authentication system | Business logic excluded |
| C-003 | REST API only | No GraphQL/WebSocket support |
| C-004 | JSON body limit 100KB | DoS protection |
| C-005 | Backprop test project | Not for direct production use |

---

## 2.7 References

### 2.7.1 Source Files Examined

| File Path | Relevance |
|-----------|-----------|
| `src/index.js` | Main entry point, middleware ordering |
| `src/config/helmet.config.js` | Security headers configuration |
| `src/config/cors.config.js` | CORS policy definitions |
| `src/config/rateLimit.config.js` | Rate limiting configuration |
| `src/config/ssl.config.js` | TLS/SSL certificate settings |
| `src/middleware/errorHandler.js` | Centralized error processing |
| `src/middleware/rateLimiter.js` | Rate limiter factory |
| `src/middleware/validator.js` | Validation chain definitions |
| `src/routes/index.js` | Route aggregation |
| `src/routes/health.routes.js` | Health check endpoints |

### 2.7.2 Test Files Referenced

| File Path | Relevance |
|-----------|-----------|
| `tests/security/headers.test.js` | Security header acceptance criteria |
| `tests/security/cors.test.js` | CORS validation criteria |
| `tests/security/rateLimit.test.js` | Rate limit acceptance criteria |
| `tests/security/validation.test.js` | Input validation criteria |

### 2.7.3 Configuration Files

| File Path | Relevance |
|-----------|-----------|
| `package.json` | Dependencies, scripts, engine requirements |
| `.env.example` | Environment variable template |

### 2.7.4 Technical Specification Sections

| Section | Relevance |
|---------|-----------|
| 1.1 Executive Summary | Business context, stakeholders |
| 1.2 System Overview | System capabilities, success criteria |
| 1.3 Scope | In-scope/out-of-scope boundaries |

---

# 3. Technology Stack

## 3.1 Overview

The Secure Express API is built on a carefully selected technology stack optimized for security middleware demonstration and Backprop integration testing. This stack prioritizes security, simplicity, and modern JavaScript standards while remaining infrastructure-agnostic to support diverse deployment environments.

```mermaid
flowchart TB
    subgraph RuntimeLayer["Runtime Environment"]
        NodeJS["Node.js ≥20.0.0<br/>ES Modules Support"]
    end
    
    subgraph FrameworkLayer["Application Framework"]
        Express["Express.js 4.21.0<br/>Web Application Framework"]
    end
    
    subgraph SecurityLayer["Security Middleware Stack"]
        Helmet["helmet 8.1.0<br/>Security Headers"]
        CORS["cors 2.8.5<br/>Cross-Origin Policy"]
        RateLimit["express-rate-limit 8.2.1<br/>Request Throttling"]
        Validator["express-validator 7.3.1<br/>Input Validation"]
    end
    
    subgraph TestingLayer["Development & Testing"]
        Jest["Jest 29.7.0<br/>Testing Framework"]
        Supertest["Supertest 7.0.0<br/>HTTP Testing"]
        Nodemon["Nodemon 3.1.0<br/>Development Server"]
    end
    
    NodeJS --> Express
    Express --> Helmet
    Express --> CORS
    Express --> RateLimit
    Express --> Validator
    Jest --> Express
    Supertest --> Express
```

### 3.1.1 Technology Selection Criteria

The technology choices for this project are governed by the following principles:

| Criterion | Description | Application |
|-----------|-------------|-------------|
| Security Focus | All components prioritize security over features | Security-specific middleware selection |
| Modern Standards | ES Modules, current LTS Node.js | Node.js 20.x requirement |
| Minimal Footprint | Only essential dependencies | 5 production dependencies |
| OWASP Compliance | Alignment with security best practices | Helmet, rate limiting, input validation |
| Test Project Suitability | Lightweight for Backprop integration testing | No database, no authentication |

---

## 3.2 Programming Languages

### 3.2.1 JavaScript (ES Modules)

The application is implemented entirely in JavaScript using the ES Modules (ESM) syntax, representing the modern standard for JavaScript module systems.

| Attribute | Value | Source |
|-----------|-------|--------|
| Language | JavaScript | All `src/**/*.js` files |
| Module System | ES Modules (ESM) | `package.json`: `"type": "module"` |
| Syntax Standard | ES2020+ | Native `import`/`export` statements |

#### Language Selection Justification

| Factor | Rationale |
|--------|-----------|
| **Ecosystem Compatibility** | Express.js and all security middleware are native JavaScript packages |
| **ES Modules Adoption** | Modern module syntax enables cleaner imports, better tree-shaking, and static analysis |
| **Backprop Integration** | JavaScript is well-suited for code analysis tooling and AI-assisted development |
| **Developer Accessibility** | JavaScript's ubiquity ensures broad accessibility for demonstration purposes |

### 3.2.2 Node.js Runtime

The application requires Node.js version 20.0.0 or higher as specified in the engine requirements.

| Attribute | Value | Source |
|-----------|-------|--------|
| Runtime | Node.js | Server-side JavaScript execution |
| Minimum Version | ≥20.0.0 | `package.json`: `"engines": { "node": ">=20.0.0" }` |
| Recommended Version | 20.x LTS | `README.md` prerequisites |

## Node.js Version Requirements

The Node.js 20.x requirement is critical for the following reasons:

| Requirement | Node.js 20+ Feature | Impact if Invalid |
|-------------|---------------------|-------------------|
| ES Modules | Native ESM support without transpilation | Application fails to start |
| Test Execution | `--experimental-vm-modules` flag | Jest ESM tests fail |
| TLS Support | Modern TLS 1.3 implementation | Degraded security |
| Performance | Latest V8 engine optimizations | Slower execution |

```mermaid
flowchart LR
    subgraph NodeRequirements["Node.js 20+ Requirements"]
        ESM["ES Modules<br/>Native Support"]
        VM["Experimental<br/>VM Modules"]
        TLS["TLS 1.3<br/>Native Support"]
        Perf["V8 Engine<br/>Optimizations"]
    end
    
    ESM --> AppStart["Application<br/>Startup"]
    VM --> Testing["Jest<br/>Test Execution"]
    TLS --> Security["HTTPS<br/>Server"]
    Perf --> Runtime["Production<br/>Performance"]
```

---

## 3.3 Frameworks & Libraries

### 3.3.1 Core Framework

## Express.js

Express.js serves as the foundational web application framework, providing the routing, middleware orchestration, and HTTP handling infrastructure.

| Attribute | Value |
|-----------|-------|
| Package | `express` |
| Version | ^4.21.0 |
| License | MIT |
| Purpose | Web application framework |

**Framework Selection Justification:**

| Factor | Rationale |
|--------|-----------|
| **Industry Standard** | "It has been called the de facto standard server framework for Node.js." |
| **Middleware Architecture** | Native support for layered security middleware composition |
| **Maturity** | Stable, well-documented, extensive ecosystem |
| **Lightweight** | Minimal core with pluggable middleware pattern |
| **Version Selection** | v4.21.0 chosen for stability; "v5.1.0 being tagged latest indicates that we moved from CURRENT to ACTIVE which starts the clock on EOL for v4 by moving it to MAINTENANCE. We recognize that v4 is a special case having been the only major version for most of the history of Node.js itself." |

**Express.js Integration Points:**

```mermaid
flowchart TD
    subgraph ExpressCore["Express.js Core"]
        App["express()"]
        Router["Router"]
        Middleware["Middleware Stack"]
        ErrorHandler["Error Handler"]
    end
    
    subgraph Integrations["Middleware Integrations"]
        HelmetInt["Helmet Integration"]
        CORSInt["CORS Integration"]
        RateLimitInt["Rate Limit Integration"]
        ValidatorInt["Validator Integration"]
    end
    
    App --> Router
    App --> Middleware
    Middleware --> HelmetInt
    Middleware --> CORSInt
    Middleware --> RateLimitInt
    Middleware --> ValidatorInt
    Router --> ErrorHandler
```

### 3.3.2 Security Libraries

The security middleware stack consists of four specialized libraries, each addressing specific OWASP security concerns.

## Helmet.js

| Attribute | Value |
|-----------|-------|
| Package | `helmet` |
| Version | ^8.1.0 |
| Purpose | HTTP security headers |
| Configuration | `src/config/helmet.config.js` |

**Security Headers Implemented:**

| Header | Configuration | Protection |
|--------|--------------|------------|
| Content-Security-Policy | Environment-aware directives | XSS, code injection |
| Strict-Transport-Security | max-age=31536000, includeSubDomains, preload | Protocol downgrade |
| X-Frame-Options | SAMEORIGIN | Clickjacking |
| X-Content-Type-Options | nosniff | MIME-type sniffing |
| Referrer-Policy | no-referrer | Information leakage |
| X-DNS-Prefetch-Control | off | DNS-based tracking |
| X-Permitted-Cross-Domain-Policies | none | Cross-domain data theft |
| X-Powered-By | Removed | Technology fingerprinting |

**Helmet v8.1.0 Selection Rationale:**

| Factor | Justification |
|--------|---------------|
| Version Constraint | Helmet.js version ^8.1.0 required for specific configuration API (Constraint F-001) |
| CSP Support | Modern Content-Security-Policy directive support |
| Default Security | Secure defaults with customization options |
| Performance | Header generation overhead target: < 1ms |

#### CORS Middleware

| Attribute | Value |
|-----------|-------|
| Package | `cors` |
| Version | ^2.8.5 |
| Purpose | Cross-Origin Resource Sharing |
| Configuration | `src/config/cors.config.js` |

**CORS Configuration:**

| Setting | Value | Rationale |
|---------|-------|-----------|
| Origin | Whitelist validation | Non-wildcard origin with credentials (Constraint F-002) |
| Methods | GET, POST, PUT, DELETE, PATCH | RESTful API support |
| Allowed Headers | Content-Type, Authorization | Standard API headers |
| Credentials | enabled | Authenticated requests support |
| Max-Age | 86400 (24 hours) | Preflight cache optimization |

**Origin Validation:**

| Environment | Default Origins | Source |
|-------------|-----------------|--------|
| Development | `http://localhost:3000`, `http://localhost:5173` | `.env.example` |
| Production | Custom domain whitelist | `CORS_ALLOWED_ORIGINS` env var |

#### Express Rate Limit

| Attribute | Value |
|-----------|-------|
| Package | `express-rate-limit` |
| Version | ^8.2.1 |
| Purpose | IP-based request throttling |
| Configuration | `src/config/rateLimit.config.js` |

**Rate Limiting Profiles:**

| Profile | Production | Development | Purpose |
|---------|------------|-------------|---------|
| General | 100 req/15 min | 1000 req/1 min | Default API protection |
| Auth | 5 req/15 min | 50 req/15 min | Authentication endpoints |
| Public | 30 req/1 min | 300 req/1 min | Public endpoints |

**Rate Limit Features:**

| Feature | Configuration | Standard |
|---------|--------------|----------|
| RateLimit Headers | `standardHeaders: 'draft-8'` | IETF Draft-8 |
| Legacy Headers | Disabled | Modern clients only |
| Storage | In-memory | Single instance (Constraint F-003) |
| Response Code | HTTP 429 | Standard rate limit exceeded |

#### Express Validator

| Attribute | Value |
|-----------|-------|
| Package | `express-validator` |
| Version | ^7.3.1 |
| Purpose | Request validation and sanitization |
| Configuration | `src/middleware/validator.js` |

**Validation Capabilities:**

| Capability | Implementation | Protection |
|------------|----------------|------------|
| Type Validation | Schema-based validation chains | Type confusion attacks |
| Format Validation | Regex and format validators | Malformed input |
| Length Validation | Min/max length constraints | Buffer overflow |
| Sanitization | XSS sanitization filters | Injection attacks |
| Custom Rules | Per-endpoint validation chains | Business logic validation |

**Performance Consideration:**

| Metric | Target | Constraint |
|--------|--------|------------|
| Validation Processing | < 10ms | Synchronous per-request processing (F-004) |

### 3.3.3 Compatibility Requirements

The following compatibility matrix documents the inter-dependencies between framework components:

| Component | Node.js | Express.js | Notes |
|-----------|---------|------------|-------|
| express@4.21.0 | ≥0.10.0 | - | Backwards compatible |
| helmet@8.1.0 | ≥18.0.0 | ≥4.0.0 | Modern Node.js required |
| cors@2.8.5 | ≥0.10.0 | ≥4.0.0 | Stable compatibility |
| express-rate-limit@8.2.1 | ≥18.0.0 | ≥4.0.0 | Modern Node.js required |
| express-validator@7.3.1 | ≥14.0.0 | ≥4.0.0 | LTS Node.js required |

---

## 3.4 Open Source Dependencies

### 3.4.1 Production Dependencies

All production dependencies are sourced from the npm registry with specific version constraints.

| Package | Version | Weekly Downloads | License | Purpose |
|---------|---------|------------------|---------|---------|
| express | ^4.21.0 | ~17M | MIT | Web framework |
| helmet | ^8.1.0 | ~1.5M | MIT | Security headers |
| cors | ^2.8.5 | ~10M | MIT | CORS middleware |
| express-rate-limit | ^8.2.1 | ~500K | MIT | Rate limiting |
| express-validator | ^7.3.1 | ~1.5M | MIT | Input validation |

**Dependency Count Analysis:**

| Category | Count | Rationale |
|----------|-------|-----------|
| Direct Production | 5 | Minimal footprint |
| Transitive Production | ~50 | Express.js ecosystem |
| Total Bundle | ~55 | Lightweight deployment |

### 3.4.2 Development Dependencies

Development dependencies support the testing and development workflow.

| Package | Version | Purpose | Source |
|---------|---------|---------|--------|
| jest | ^29.7.0 | Testing framework | `package.json` |
| supertest | ^7.0.0 | HTTP integration testing | `package.json` |
| nodemon | ^3.1.0 | Development auto-reload | `package.json` |

### 3.4.3 Package Management

| Attribute | Value | Source |
|-----------|-------|--------|
| Package Manager | npm | Default Node.js package manager |
| Registry | https://registry.npmjs.org | Default npm registry |
| Lock File | package-lock.json (v3) | Deterministic installs |
| Security Audit | npm audit | Zero vulnerabilities required |

**Dependency Security Requirements:**

| Requirement | Verification | Status |
|-------------|--------------|--------|
| Zero Vulnerabilities | `npm audit` | ✅ 0 vulnerabilities |
| Locked Versions | `package-lock.json` | ✅ Included |
| License Compliance | MIT License | ✅ All dependencies |

### 3.4.4 Dependency Tree Structure

```mermaid
flowchart TD
    subgraph Production["Production Dependencies"]
        Express["express@4.21.0"]
        Helmet["helmet@8.1.0"]
        CORS["cors@2.8.5"]
        RateLimit["express-rate-limit@8.2.1"]
        Validator["express-validator@7.3.1"]
    end
    
    subgraph Development["Development Dependencies"]
        Jest["jest@29.7.0"]
        Supertest["supertest@7.0.0"]
        Nodemon["nodemon@3.1.0"]
    end
    
    subgraph Application["Application"]
        App["secure-express-api@1.0.0"]
    end
    
    App --> Express
    App --> Helmet
    App --> CORS
    App --> RateLimit
    App --> Validator
    App -.-> Jest
    App -.-> Supertest
    App -.-> Nodemon
```

---

## 3.5 Third-Party Services

### 3.5.1 External Integrations

The Secure Express API is designed as an infrastructure-agnostic application with minimal external service dependencies. This approach supports the project's role as a Backprop integration test target.

| Integration | Type | Purpose | Status |
|-------------|------|---------|--------|
| Backprop | Code Analysis | Primary integration target | Active |
| Blitzy Platform | Development Toolchain | Project creation | Development |

### 3.5.2 Infrastructure Compatibility

While no cloud services are directly integrated, the application is designed for compatibility with common infrastructure components:

| Infrastructure Type | Compatibility | Configuration |
|---------------------|---------------|---------------|
| Reverse Proxies | Nginx, AWS ALB, Cloudflare | `TRUST_PROXY` environment variable |
| Container Orchestration | Kubernetes, Docker Swarm | Health check endpoints |
| Certificate Authorities | Let's Encrypt, Commercial CAs | External SSL/TLS provisioning |
| Load Balancers | Layer 7 load balancers | X-Forwarded-* header support |

**Proxy Trust Configuration:**

| Environment | TRUST_PROXY | Rationale |
|-------------|-------------|-----------|
| Development | false | Direct client connections |
| Production | true | Reverse proxy deployment |

### 3.5.3 Health Check Endpoints

The application provides Kubernetes-compatible health check endpoints for container orchestration integration:

| Endpoint | Purpose | Response |
|----------|---------|----------|
| `GET /api/health` | Basic health check | 200 OK |
| `GET /api/health/ready` | Readiness probe | Application ready status |
| `GET /api/health/live` | Liveness probe | Application alive status |
| `GET /api/health/info` | Runtime information | Build and environment info |

---

## 3.6 Databases & Storage

### 3.6.1 Storage Strategy

The Secure Express API explicitly excludes database integration as defined in the project constraints. This design decision aligns with the project's focus on security middleware demonstration.

| Constraint | Value | Rationale |
|------------|-------|-----------|
| C-001 | No database integration | Out of scope per Section 1.3.2 |
| C-002 | No authentication system | Business logic excluded |

### 3.6.2 In-Memory State Management

| Component | Storage Type | Limitation | Source |
|-----------|--------------|------------|--------|
| Rate Limiting | In-memory counters | Not distributed/cluster-aware | Assumption A-003 |
| Request Parsing | Memory buffers | 100KB JSON body limit | Constraint C-004 |

**Rate Limit Storage Implications:**

| Deployment | Behavior | Mitigation |
|------------|----------|------------|
| Single Instance | Full rate limiting functionality | Default configuration |
| Multi-Instance | Each instance maintains separate counters | Use external store (Redis) |
| Horizontal Scaling | Rate limits not shared across instances | Configure external rate limit store |

### 3.6.3 Data Constraints

| Constraint | Value | Purpose |
|------------|-------|---------|
| JSON Body Limit | 100KB | DoS protection |
| URL-encoded Body Limit | 100KB | DoS protection |
| Persistent Storage | None | Stateless design |

---

## 3.7 Development & Deployment

### 3.7.1 Development Tools

#### Development Server

| Tool | Version | Purpose | Command |
|------|---------|---------|---------|
| Nodemon | ^3.1.0 | Auto-reload on file changes | `npm run dev` |

**Development Workflow:**

```mermaid
flowchart LR
    subgraph DevelopmentCycle["Development Cycle"]
        Edit["Edit Source<br/>Files"]
        Nodemon["Nodemon<br/>Detects Changes"]
        Restart["Server<br/>Restart"]
        Test["Manual<br/>Testing"]
    end
    
    Edit --> Nodemon
    Nodemon --> Restart
    Restart --> Test
    Test --> Edit
```

#### Testing Framework

| Tool | Version | Purpose | Command |
|------|---------|---------|---------|
| Jest | ^29.7.0 | Unit and integration testing | `npm test` |
| Supertest | ^7.0.0 | HTTP assertion library | Security test suites |

**Jest Configuration** (from `jest.config.js`):

| Setting | Value | Purpose |
|---------|-------|---------|
| Test Environment | node | Server-side testing |
| Test Match | `tests/**/*.test.js`, `__tests__/**/*.js` | Test file discovery |
| Test Timeout | 10000ms | Extended timeout for HTTP tests |
| Force Exit | true | Clean test termination |
| Detect Open Handles | true | Resource leak detection |
| Coverage Collection | `src/**/*.js` (excluding `src/index.js`) | Code coverage |

**ESM Testing Support:**

| Requirement | Solution |
|-------------|----------|
| ES Modules in Jest | `NODE_OPTIONS='--experimental-vm-modules'` flag |
| Test Isolation | `forceExit: true` configuration |
| Async Handling | `detectOpenHandles: true` |

### 3.7.2 Build System

The application requires no build step, leveraging native ES Modules support in Node.js 20+.

| Attribute | Value | Rationale |
|-----------|-------|-----------|
| Build Required | No | Pure JavaScript ES Modules |
| Transpilation | Not needed | Node.js 20+ native ESM |
| Bundling | Not required | Server-side execution |
| Entry Point | `src/index.js` | Direct execution |

### 3.7.3 npm Scripts

| Script | Command | Purpose |
|--------|---------|---------|
| `start` | `node src/index.js` | Production server start |
| `dev` | `nodemon src/index.js` | Development server with auto-reload |
| `test` | `NODE_OPTIONS='--experimental-vm-modules' jest` | Run all tests |
| `test:security` | `NODE_OPTIONS='--experimental-vm-modules' jest tests/security` | Security-specific tests |

### 3.7.4 SSL/TLS Certificate Setup

#### Development Certificates

Self-signed certificates for local development:

| Attribute | Value |
|-----------|-------|
| Algorithm | RSA 4096-bit |
| Validity | 365 days |
| Tool | OpenSSL |

**Generation Command:**
```bash
openssl req -x509 -newkey rsa:4096 -keyout key.pem -out cert.pem -days 365 -nodes
```

#### Production Certificates

| Provider | Use Case | Automation |
|----------|----------|------------|
| Let's Encrypt | Free automated certificates | Certbot |
| Commercial CAs | Extended validation | Manual or automated |

**TLS Configuration** (from `src/config/ssl.config.js`):

| Setting | Value | Security Rationale |
|---------|-------|-------------------|
| Minimum TLS | 1.2 | Disable weak protocols |
| Maximum TLS | 1.3 | Enable latest security |
| Cipher Profile | Mozilla Intermediate | Industry standard |
| Honor Cipher Order | true | Server-preferred ciphers |

**Cipher Suite Priority:**

| Priority | Cipher Suite |
|----------|--------------|
| 1 | ECDHE-ECDSA-AES128-GCM-SHA256 |
| 2 | ECDHE-RSA-AES128-GCM-SHA256 |
| 3 | ECDHE-ECDSA-AES256-GCM-SHA384 |
| 4 | ECDHE-RSA-AES256-GCM-SHA384 |

### 3.7.5 Environment Configuration

**Environment Variables** (from `.env.example`):

| Variable | Default | Production | Description |
|----------|---------|------------|-------------|
| `NODE_ENV` | development | production | Application environment |
| `PORT` | 3000 | 80 | HTTP server port |
| `HTTPS_PORT` | 3443 | 443 | HTTPS server port |
| `SSL_KEY_PATH` | ./certificates/key.pem | /etc/ssl/private/key.pem | Private key path |
| `SSL_CERT_PATH` | ./certificates/cert.pem | /etc/ssl/certs/cert.pem | Certificate path |
| `CORS_ALLOWED_ORIGINS` | localhost URLs | Production domains | Allowed CORS origins |
| `RATE_LIMIT_WINDOW_MS` | 900000 | 900000 | Rate limit window (15 min) |
| `RATE_LIMIT_MAX` | 100 | 100 | Max requests per window |
| `TRUST_PROXY` | false | true | Trust X-Forwarded-* headers |

### 3.7.6 CI/CD Requirements

While no CI/CD pipeline is currently implemented (remaining work item), the following requirements are documented for future implementation:

| Check | Command | Success Criteria |
|-------|---------|------------------|
| Security Audit | `npm audit` | Zero vulnerabilities |
| Test Execution | `npm test` | 140/140 tests passing |
| Header Verification | `curl -I` | All security headers present |
| TLS Validation | `openssl s_client` | TLS 1.2+ with modern ciphers |

**Verification Commands:**

| Verification | Command | Expected Result |
|--------------|---------|-----------------|
| Header Check | `curl -I http://localhost:3000/api/health` | Security headers in response |
| HTTPS Test | `openssl s_client -connect localhost:3443` | Valid TLS handshake |
| Rate Limit Test | Repeated requests to `/api/health` | HTTP 429 after limit |

### 3.7.7 Deployment Architecture

```mermaid
flowchart TB
    subgraph DevelopmentEnv["Development Environment"]
        DevMachine["Developer Machine"]
        DevServer["Nodemon Server<br/>Port 3000/3443"]
        SelfSigned["Self-Signed<br/>Certificates"]
    end
    
    subgraph ProductionEnv["Production Environment"]
        LoadBalancer["Load Balancer<br/>TLS Termination"]
        AppServer["Node.js Server<br/>Express.js"]
        CertProvider["Certificate Provider<br/>Let's Encrypt/CA"]
    end
    
    DevMachine --> DevServer
    DevServer --> SelfSigned
    
    LoadBalancer --> AppServer
    CertProvider --> LoadBalancer
```

---

## 3.8 Technology Stack Summary

### 3.8.1 Complete Stack Overview

| Layer | Technology | Version | Justification |
|-------|------------|---------|---------------|
| **Runtime** | Node.js | ≥20.0.0 | ES Modules, TLS 1.3 support |
| **Language** | JavaScript (ESM) | ES2020+ | Modern module syntax |
| **Framework** | Express.js | ^4.21.0 | Industry standard, middleware architecture |
| **Security Headers** | Helmet | ^8.1.0 | OWASP-compliant headers |
| **CORS** | cors | ^2.8.5 | Cross-origin policy management |
| **Rate Limiting** | express-rate-limit | ^8.2.1 | DoS protection |
| **Validation** | express-validator | ^7.3.1 | Input sanitization |
| **Testing** | Jest + Supertest | ^29.7.0 / ^7.0.0 | Comprehensive security testing |
| **Development** | Nodemon | ^3.1.0 | Auto-reload development |

### 3.8.2 Security Implications

| Component | Security Feature | OWASP Coverage |
|-----------|------------------|----------------|
| Helmet | CSP, HSTS, X-Frame-Options | A7:2017 XSS |
| CORS | Origin whitelist | A5:2017 Broken Access Control |
| Rate Limit | Request throttling | A4:2017 DoS Protection |
| Validator | Input sanitization | A1:2017 Injection |
| TLS Config | TLS 1.2+ enforcement | A3:2017 Sensitive Data Exposure |

### 3.8.3 Integration Requirements

| Integration Point | Requirement | Configuration |
|-------------------|-------------|---------------|
| Reverse Proxy | X-Forwarded-* headers | `TRUST_PROXY=true` |
| Container Orchestration | Health check endpoints | `/api/health/*` routes |
| Certificate Management | External SSL/TLS | `SSL_KEY_PATH`, `SSL_CERT_PATH` |
| Backprop | Code analysis integration | JavaScript/Node.js compatibility |

---

## 3.9 References

### 3.9.1 Source Files Examined

| File | Purpose |
|------|---------|
| `package.json` | Dependency versions, npm scripts, engine requirements |
| `src/index.js` | Application entry point, middleware stack order |
| `src/config/helmet.config.js` | Security header configurations |
| `src/config/cors.config.js` | CORS policy configuration |
| `src/config/rateLimit.config.js` | Rate limiting profiles |
| `src/config/ssl.config.js` | TLS/SSL settings, cipher suites |
| `jest.config.js` | Test framework configuration |
| `.env.example` | Environment variable documentation |
| `README.md` | Setup instructions, prerequisites |

### 3.9.2 Source Folders Examined

| Folder | Contents |
|--------|----------|
| `src/` | Application source code |
| `src/config/` | Configuration modules |
| `src/middleware/` | Middleware implementations |
| `src/routes/` | API route definitions |
| `tests/security/` | Security test suites |

### 3.9.3 Technical Specification Sections Referenced

| Section | Content |
|---------|---------|
| 1.2 System Overview | System capabilities, component architecture |
| 1.3 Scope | In-scope/out-of-scope elements |
| 2.4 Implementation Considerations | Technical constraints, performance requirements |
| 2.6 Assumptions and Constraints | Runtime assumptions, project constraints |

### 3.9.4 External Sources

| Source | Information Retrieved |
|--------|----------------------|
| npm registry (express) | Current Express.js version information, LTS status |
| expressjs.com | Express v5 LTS timeline and migration information |

# 4. Process Flowchart

This section provides comprehensive visual documentation of all system workflows, process flows, and state transitions within the Secure Express API. The diagrams illustrate how requests traverse the middleware pipeline, how security decisions are made, and how the system handles various operational scenarios.

## 4.1 System Workflows

### 4.1.1 High-Level Request Processing Pipeline

The Secure Express API implements a strictly ordered middleware architecture where each incoming request passes through multiple security checkpoints. This layered approach ensures that malicious traffic is blocked early and that all responses include appropriate security controls.

```mermaid
flowchart TD
    subgraph Client["Client Layer"]
        REQ[/"Incoming HTTP/HTTPS Request"/]
    end

    subgraph SecurityLayer["Security Middleware Layer"]
        TP["Trust Proxy<br/>IP Extraction"]
        RL["Rate Limiting<br/>generalLimiter"]
        CORS["CORS Validation<br/>Origin Check"]
        HELMET["Security Headers<br/>Helmet.js"]
    end

    subgraph ParsingLayer["Request Parsing Layer"]
        JSON["JSON Body Parser<br/>100KB Limit"]
        URL["URL-Encoded Parser<br/>100KB Limit"]
    end

    subgraph ApplicationLayer["Application Layer"]
        ROUTES["API Routes<br/>/api/*"]
        HEALTH["Health Routes<br/>/api/health/*"]
    end

    subgraph ErrorLayer["Error Handling Layer"]
        NF["Not Found Handler<br/>404"]
        ERR["Central Error Handler<br/>All Errors"]
    end

    subgraph Response["Response Layer"]
        RES[/"HTTP Response"/]
    end

    REQ --> TP
    TP --> RL
    RL -->|Within Limit| CORS
    RL -->|Exceeded| ERR
    CORS -->|Valid Origin| HELMET
    CORS -->|Invalid| ERR
    HELMET --> JSON
    JSON --> URL
    URL --> ROUTES
    ROUTES --> HEALTH
    HEALTH -->|Not Matched| NF
    HEALTH -->|Matched| RES
    NF --> ERR
    ERR --> RES
```

**Pipeline Execution Order:**

| Order | Component | Location | SLA Target |
|-------|-----------|----------|------------|
| 1st | Trust Proxy | `src/index.js` | < 1ms |
| 2nd | Rate Limiting | `src/middleware/rateLimiter.js` | < 5ms |
| 3rd | CORS | `src/config/cors.config.js` | < 5ms |
| 4th | Security Headers | `src/config/helmet.config.js` | < 1ms |
| 5th | JSON Parser | Express built-in | < 2ms |
| 6th | URL Parser | Express built-in | < 2ms |
| 7th | API Routes | `src/routes/index.js` | Varies |
| 8th | Not Found | `src/middleware/errorHandler.js` | < 1ms |
| 9th | Error Handler | `src/middleware/errorHandler.js` | < 5ms |

### 4.1.2 Detailed Middleware Sequence Flow

The following sequence diagram shows the detailed interaction between components during a successful API request:

```mermaid
sequenceDiagram
    autonumber
    participant C as Client
    participant TP as TrustProxy
    participant RL as RateLimiter
    participant CO as CORS
    participant HE as Helmet
    participant BP as BodyParser
    participant RT as Router
    participant HC as HealthController
    participant EH as ErrorHandler

    C->>TP: HTTP Request
    Note over TP: Extract real IP<br/>from X-Forwarded-For
    TP->>RL: Forward Request

    alt Within Rate Limit
        Note over RL: Check IP counter<br/>Add RateLimit headers
        RL->>CO: Forward Request
    else Rate Limit Exceeded
        RL-->>C: 429 Too Many Requests
    end

    alt Valid Origin
        Note over CO: Validate Origin header<br/>Set CORS headers
        CO->>HE: Forward Request
    else Invalid Origin
        CO-->>C: CORS Error
    end

    Note over HE: Apply security headers<br/>CSP, HSTS, X-Frame-Options
    HE->>BP: Forward Request

    Note over BP: Parse JSON body<br/>Enforce 100KB limit
    BP->>RT: Forward Request

    RT->>HC: Route to /api/health/*
    HC->>EH: Response or Error

    alt Success Response
        EH-->>C: 200 OK + Headers
    else Error Response
        Note over EH: Format error<br/>Log details
        EH-->>C: Error Response + Headers
    end
```

### 4.1.3 Server Lifecycle Management

#### Server Startup Flow

The server initialization process handles both HTTP and HTTPS server creation with graceful degradation when SSL certificates are unavailable.

```mermaid
flowchart TD
    subgraph Initialization["Server Initialization"]
        START([Start Application])
        ENV{{"Check NODE_ENV"}}
        PROXY{{"TRUST_PROXY<br/>enabled?"}}
        MW["Apply Middleware Stack<br/>in Order"]
    end

    subgraph HTTPSetup["HTTP Server Setup"]
        HTTP["Create HTTP Server"]
        HTTPPORT["Bind to PORT<br/>default: 3000"]
        HTTPLOG["Log HTTP Ready"]
    end

    subgraph HTTPSSetup["HTTPS Server Setup"]
        SSLCHECK{{"SSL Credentials<br/>Available?"}}
        SSLLOAD["Load SSL Certificates"]
        SSLVALID{{"Valid PEM<br/>Format?"}}
        HTTPS["Create HTTPS Server<br/>TLS 1.2-1.3"]
        HTTPSPORT["Bind to HTTPS_PORT<br/>default: 443"]
        HTTPSLOG["Log HTTPS Ready"]
        SSLWARN["Log SSL Warning<br/>HTTP-only Mode"]
    end

    subgraph Finalization["Startup Finalization"]
        SIGNALS["Register Signal Handlers<br/>SIGTERM, SIGINT"]
        CONFIG["Log Configuration Summary"]
        READY([Server Ready])
    end

    START --> ENV
    ENV -->|test| MW
    ENV -->|development| PROXY
    ENV -->|production| PROXY
    PROXY -->|Yes| MW
    PROXY -->|No| MW
    MW --> HTTP
    HTTP --> HTTPPORT
    HTTPPORT --> HTTPLOG
    HTTPLOG --> SSLCHECK
    SSLCHECK -->|Yes| SSLLOAD
    SSLCHECK -->|No| SSLWARN
    SSLLOAD --> SSLVALID
    SSLVALID -->|Yes| HTTPS
    SSLVALID -->|No| SSLWARN
    HTTPS --> HTTPSPORT
    HTTPSPORT --> HTTPSLOG
    HTTPSLOG --> SIGNALS
    SSLWARN --> SIGNALS
    SIGNALS --> CONFIG
    CONFIG --> READY
```

#### Graceful Shutdown Flow

The system implements proper shutdown handling for containerized deployments, ensuring all active connections are closed before process termination.

```mermaid
flowchart TD
    subgraph SignalHandling["Signal Detection"]
        SIGNAL([Signal Received])
        SIGTYPE{{"Signal Type"}}
    end

    subgraph ShutdownSequence["Shutdown Sequence"]
        LOG1["Log: Shutdown Initiated"]
        HTTPSCLOSE{{"HTTPS Server<br/>Running?"}}
        CLOSEHTTPS["Close HTTPS Server"]
        WAITHTTPS["Wait for HTTPS<br/>Connections"]
        CLOSEHTTP["Close HTTP Server"]
        WAITHTTP["Wait for HTTP<br/>Connections"]
        LOG2["Log: Shutdown Complete"]
    end

    subgraph Termination["Process Termination"]
        EXIT0([Exit Code 0])
        EXIT1([Exit Code 1])
    end

    SIGNAL --> SIGTYPE
    SIGTYPE -->|SIGTERM| LOG1
    SIGTYPE -->|SIGINT| LOG1
    SIGTYPE -->|UNCAUGHT_EXCEPTION| EXIT1
    LOG1 --> HTTPSCLOSE
    HTTPSCLOSE -->|Yes| CLOSEHTTPS
    HTTPSCLOSE -->|No| CLOSEHTTP
    CLOSEHTTPS --> WAITHTTPS
    WAITHTTPS --> CLOSEHTTP
    CLOSEHTTP --> WAITHTTP
    WAITHTTP --> LOG2
    LOG2 --> EXIT0
```

## 4.2 Security Middleware Flows

### 4.2.1 Rate Limiting Decision Flow

The rate limiting system implements three distinct profiles optimized for different endpoint types, with intelligent skip logic for health checks and whitelisted IPs.

```mermaid
flowchart TD
    subgraph RateLimitEntry["Rate Limit Entry Point"]
        REQ([Incoming Request])
        EXTRACT["Extract Client IP"]
    end

    subgraph SkipLogic["Skip Evaluation"]
        SKIPCHK{{"Skip Function<br/>Evaluation"}}
        HEALTH{{"Health Endpoint?<br/>/health, /healthz, /ready"}}
        LOCALHOST{{"Localhost in<br/>Development?"}}
        WHITELIST{{"IP in<br/>RATE_LIMIT_WHITELIST?"}}
    end

    subgraph ProfileSelection["Limiter Profile Selection"]
        PROFILE{{"Endpoint Type"}}
        AUTH["authLimiter<br/>5 req/15min (prod)<br/>50 req/15min (dev)"]
        PUBLIC["publicLimiter<br/>30 req/min (prod)<br/>300 req/min (dev)"]
        GENERAL["generalLimiter<br/>100 req/15min (prod)<br/>1000 req/15min (dev)"]
    end

    subgraph LimitCheck["Limit Enforcement"]
        CHECK{{"Within Limit?"}}
        INCR["Increment Counter"]
        HEADERS["Add RateLimit Headers<br/>ratelimit-limit<br/>ratelimit-remaining<br/>ratelimit-reset"]
        PASS([Continue to Next Middleware])
    end

    subgraph RateLimitExceeded["Rate Limit Exceeded"]
        BLOCK["Block Request"]
        RESP429["HTTP 429 Response"]
        RESPBODY["JSON Response:<br/>success: false<br/>error: RATE_LIMIT_EXCEEDED<br/>retryAfter: seconds"]
    end

    REQ --> EXTRACT
    EXTRACT --> SKIPCHK
    SKIPCHK --> HEALTH
    HEALTH -->|Yes| PASS
    HEALTH -->|No| LOCALHOST
    LOCALHOST -->|Yes| PASS
    LOCALHOST -->|No| WHITELIST
    WHITELIST -->|Yes| PASS
    WHITELIST -->|No| PROFILE
    PROFILE -->|/auth/*| AUTH
    PROFILE -->|/health/*| PUBLIC
    PROFILE -->|Default| GENERAL
    AUTH --> CHECK
    PUBLIC --> CHECK
    GENERAL --> CHECK
    CHECK -->|Yes| INCR
    INCR --> HEADERS
    HEADERS --> PASS
    CHECK -->|No| BLOCK
    BLOCK --> RESP429
    RESP429 --> RESPBODY
```

**Rate Limiter Configuration Matrix:**

| Profile | Window | Prod Limit | Dev Limit | Use Case |
|---------|--------|------------|-----------|----------|
| `generalLimiter` | 15 min | 100 | 1000 | Default API endpoints |
| `authLimiter` | 15 min | 5 | 50 | Authentication endpoints |
| `publicLimiter` | 1 min | 30 | 300 | Health check endpoints |

### 4.2.2 CORS Validation Flow

The CORS middleware implements origin validation with special handling for development environments and same-origin requests.

```mermaid
flowchart TD
    subgraph CORSEntry["CORS Entry Point"]
        REQ([Request with Origin Header])
        ORIGIN{{"Origin Header<br/>Present?"}}
    end

    subgraph NullOriginHandling["Null Origin Handling"]
        NULLCHECK{{"Origin is<br/>null/undefined?"}}
        ALLOW_SAME["Allow Request<br/>Same-origin, Server-to-server,<br/>Mobile apps, curl"]
    end

    subgraph OriginValidation["Origin Validation"]
        PARSE["Parse CORS_ALLOWED_ORIGINS<br/>Environment Variable"]
        DEVCHECK{{"Development<br/>Mode?"}}
        MERGE["Merge with DEFAULT_DEV_ORIGINS<br/>localhost:3000, 5173, 5174, 8080"]
        INLIST{{"Origin in<br/>Allowed List?"}}
        LOCALHOST{{"Localhost Pattern<br/>Match?"}}
    end

    subgraph CORSResponse["CORS Response"]
        SETHDRS["Set CORS Headers:<br/>access-control-allow-origin<br/>access-control-allow-credentials<br/>access-control-allow-methods"]
        PREFLIGHT{{"OPTIONS<br/>Request?"}}
        PREFLIGHTRESP["Return 200 with<br/>Preflight Headers"]
        CONTINUE([Continue Processing])
        DENY["CORS Error<br/>Origin Not Allowed"]
    end

    REQ --> ORIGIN
    ORIGIN -->|No| NULLCHECK
    ORIGIN -->|Yes| PARSE
    NULLCHECK -->|Yes| ALLOW_SAME
    NULLCHECK -->|No| PARSE
    ALLOW_SAME --> SETHDRS
    PARSE --> DEVCHECK
    DEVCHECK -->|Yes| MERGE
    DEVCHECK -->|No| INLIST
    MERGE --> INLIST
    INLIST -->|Yes| SETHDRS
    INLIST -->|No| LOCALHOST
    LOCALHOST -->|Yes| SETHDRS
    LOCALHOST -->|No| DENY
    SETHDRS --> PREFLIGHT
    PREFLIGHT -->|Yes| PREFLIGHTRESP
    PREFLIGHT -->|No| CONTINUE
```

**CORS Configuration Parameters:**

| Parameter | Value | Purpose |
|-----------|-------|---------|
| `methods` | GET, POST, PUT, DELETE, PATCH | Allowed HTTP methods |
| `allowedHeaders` | Content-Type, Authorization | Permitted request headers |
| `credentials` | true | Enable cookie/auth transmission |
| `maxAge` | 86400 (24 hours) | Preflight cache duration |
| `optionsSuccessStatus` | 200 | Preflight response status |

### 4.2.3 Security Headers Application Flow

The Helmet.js middleware applies comprehensive HTTP security headers to all responses, with environment-aware Content Security Policy directives.

```mermaid
flowchart TD
    subgraph HelmetEntry["Helmet Entry Point"]
        REQ([Request Passes CORS])
        ENVCHECK{{"NODE_ENV"}}
    end

    subgraph CSPConfiguration["CSP Configuration"]
        DEVPOLICY["Development CSP:<br/>script-src: 'self' 'unsafe-inline' 'unsafe-eval'<br/>connect-src: 'self' ws: wss:"]
        PRODPOLICY["Production CSP:<br/>script-src: 'self'<br/>upgradeInsecureRequests: true"]
    end

    subgraph HeaderApplication["Security Header Application"]
        CSP["content-security-policy<br/>default-src 'self'"]
        XFO["x-frame-options<br/>SAMEORIGIN"]
        XCTO["x-content-type-options<br/>nosniff"]
        HSTS["strict-transport-security<br/>max-age=31536000; includeSubDomains; preload"]
        REF["referrer-policy<br/>no-referrer"]
        DNS["x-dns-prefetch-control<br/>off"]
        XPCDP["x-permitted-cross-domain-policies<br/>none"]
        REMOVE["REMOVE x-powered-by"]
    end

    subgraph HelmetComplete["Header Application Complete"]
        COMPLETE([Continue to Body Parser])
    end

    REQ --> ENVCHECK
    ENVCHECK -->|development| DEVPOLICY
    ENVCHECK -->|production| PRODPOLICY
    DEVPOLICY --> CSP
    PRODPOLICY --> CSP
    CSP --> XFO
    XFO --> XCTO
    XCTO --> HSTS
    HSTS --> REF
    REF --> DNS
    DNS --> XPCDP
    XPCDP --> REMOVE
    REMOVE --> COMPLETE
```

### 4.2.4 Input Validation Flow

The validation middleware provides per-route validation chains with comprehensive sanitization to prevent injection attacks.

```mermaid
flowchart TD
    subgraph ValidationEntry["Validation Entry Point"]
        REQ([Request with Body/Query/Params])
        CHAINS["Apply Validation Chains<br/>per Route Configuration"]
    end

    subgraph ValidationChains["Validation Chain Types"]
        STRING["validateString<br/>min/max length, XSS escape"]
        EMAIL["validateEmail<br/>format, normalization"]
        INT["validateInteger<br/>min/max, coercion"]
        BOOL["validateBoolean<br/>type coercion"]
        ID["validateId<br/>uuid/mongodb/int format"]
    end

    subgraph ValidationExecution["Validation Execution"]
        EXECUTE["validateRequest Middleware"]
        ERRORS{{"Validation<br/>Errors?"}}
    end

    subgraph ValidationFailure["Validation Failure"]
        ERR400["HTTP 400 Response"]
        ERRBODY["JSON Response:<br/>success: false<br/>message: 'Validation failed'<br/>errors: [{field, message, value, location}]"]
    end

    subgraph ValidationSuccess["Validation Success"]
        EXTRACT["Extract Validated Data"]
        ATTACH["Attach to req.validatedData"]
        SANITIZE["Apply Sanitization:<br/>sanitizeString<br/>sanitizeHtml<br/>sanitizeArray"]
        CONTINUE([Continue to Route Handler])
    end

    REQ --> CHAINS
    CHAINS --> STRING
    CHAINS --> EMAIL
    CHAINS --> INT
    CHAINS --> BOOL
    CHAINS --> ID
    STRING --> EXECUTE
    EMAIL --> EXECUTE
    INT --> EXECUTE
    BOOL --> EXECUTE
    ID --> EXECUTE
    EXECUTE --> ERRORS
    ERRORS -->|Yes| ERR400
    ERR400 --> ERRBODY
    ERRORS -->|No| EXTRACT
    EXTRACT --> ATTACH
    ATTACH --> SANITIZE
    SANITIZE --> CONTINUE
```

**Sanitization Functions:**

| Function | Purpose | Patterns Removed |
|----------|---------|------------------|
| `sanitizeString` | Trim and escape | Leading/trailing whitespace, HTML entities |
| `sanitizeHtml` | Remove XSS patterns | `<script>`, event handlers, `javascript:`, `data:` |
| `sanitizeArray` | Per-element sanitization | Applied recursively to array elements |

## 4.3 Error Handling Flows

### 4.3.1 Centralized Error Handler Flow

All errors in the application are processed through the centralized error handler, which provides consistent formatting, logging, and security-conscious response generation.

```mermaid
flowchart TD
    subgraph ErrorEntry["Error Entry Point"]
        ERR([Error Caught])
        LOG["logError()<br/>Timestamp, error details,<br/>request metadata"]
    end

    subgraph StatusDetermination["Status Code Determination"]
        STATUS{{"err.status or<br/>err.statusCode?"}}
        DEFAULT["Default: 500"]
        VALID{{"Valid HTTP<br/>Status Range?"}}
        FORCE500["Force 500<br/>Invalid Range"]
        PROD5XX{{"Production +<br/>5xx Error?"}}
        HIDE["Hide Internal Error<br/>Generic 500"]
    end

    subgraph ErrorClassification["Error Type Classification"]
        TYPE{{"Error Type?"}}
    end

    subgraph ValidationError["Validation Error Path"]
        VALERR["Validation Error<br/>err.array() or err.errors exists"]
        VALRESP["Response:<br/>success: false<br/>message: 'Validation failed'<br/>errors: [...]"]
    end

    subgraph RateLimitError["Rate Limit Error Path"]
        RLERR["Rate Limit Error<br/>429 or err.type === 'rate_limit'"]
        RLRESP["Response:<br/>success: false<br/>error: 'RATE_LIMIT_EXCEEDED'<br/>retryAfter: seconds"]
    end

    subgraph CORSError["CORS Error Path"]
        CORSERR["CORS Error<br/>message includes 'cors'"]
        CORSRESP["Response:<br/>success: false<br/>message: 'Cross-Origin Request Blocked'<br/>error: 'CORS_ERROR'"]
    end

    subgraph OperationalError["Operational Error Path"]
        OPERR["Operational Error<br/>err.isOperational = true"]
        OPRESP["Response:<br/>success: false<br/>message: err.message<br/>error: err.code"]
    end

    subgraph HTTPError["HTTP Error Path"]
        HTTPERR["HTTP Error<br/>err.status defined"]
        HTTPRESP["Response:<br/>success: false<br/>message: mapped message<br/>error: 'HTTP_code'"]
    end

    subgraph ResponseFinalization["Response Finalization"]
        DEVCHECK{{"Development<br/>Mode?"}}
        ADDSTACK["Add Stack Trace"]
        SETCT["Set Content-Type:<br/>application/json"]
        REMOVEX["Remove X-Powered-By"]
        SEND([Send JSON Response])
    end

    ERR --> LOG
    LOG --> STATUS
    STATUS -->|Yes| VALID
    STATUS -->|No| DEFAULT
    DEFAULT --> PROD5XX
    VALID -->|Yes| PROD5XX
    VALID -->|No| FORCE500
    FORCE500 --> PROD5XX
    PROD5XX -->|Yes| HIDE
    PROD5XX -->|No| TYPE
    HIDE --> TYPE
    TYPE --> VALERR
    TYPE --> RLERR
    TYPE --> CORSERR
    TYPE --> OPERR
    TYPE --> HTTPERR
    VALERR --> VALRESP
    RLERR --> RLRESP
    CORSERR --> CORSRESP
    OPERR --> OPRESP
    HTTPERR --> HTTPRESP
    VALRESP --> DEVCHECK
    RLRESP --> DEVCHECK
    CORSRESP --> DEVCHECK
    OPRESP --> DEVCHECK
    HTTPRESP --> DEVCHECK
    DEVCHECK -->|Yes| ADDSTACK
    DEVCHECK -->|No| SETCT
    ADDSTACK --> SETCT
    SETCT --> REMOVEX
    REMOVEX --> SEND
```

### 4.3.2 Error Response State Diagram

```mermaid
stateDiagram-v2
    [*] --> ErrorReceived

    ErrorReceived --> Logging: logError()
    
    Logging --> StatusDetermination: Determine HTTP Status
    
    StatusDetermination --> ValidationError: err.array() exists
    StatusDetermination --> RateLimitError: status = 429
    StatusDetermination --> CORSError: message contains 'cors'
    StatusDetermination --> OperationalError: err.isOperational
    StatusDetermination --> HTTPError: err.status defined
    StatusDetermination --> InternalError: Default case
    
    ValidationError --> FormatResponse: 400 Bad Request
    RateLimitError --> FormatResponse: 429 Too Many Requests
    CORSError --> FormatResponse: 403 Forbidden
    OperationalError --> FormatResponse: Custom Status
    HTTPError --> FormatResponse: Mapped Status
    InternalError --> FormatResponse: 500 Internal Error
    
    FormatResponse --> DevMode: Check NODE_ENV
    
    DevMode --> AddStackTrace: development
    DevMode --> FinalizeResponse: production
    
    AddStackTrace --> FinalizeResponse
    
    FinalizeResponse --> [*]: Send Response
```

### 4.3.3 404 Not Found Handler Flow

```mermaid
flowchart TD
    subgraph NotFoundEntry["Unmatched Route Detection"]
        REQ([Request to Unknown Route])
        NOMATCH["No Route Matched"]
    end

    subgraph NotFoundHandling["Not Found Handler"]
        CREATE["Create Error Object"]
        MESSAGE["Set Message:<br/>'Route not found: METHOD URL'"]
        STATUS["Set status = 404"]
        OPERATIONAL["Set isOperational = true"]
    end

    subgraph ErrorForward["Error Forwarding"]
        NEXT["next(error)"]
        HANDLER["Central Error Handler"]
        RESPONSE["404 JSON Response:<br/>success: false<br/>message: 'Route not found'<br/>error: 'HTTP_404'"]
    end

    REQ --> NOMATCH
    NOMATCH --> CREATE
    CREATE --> MESSAGE
    MESSAGE --> STATUS
    STATUS --> OPERATIONAL
    OPERATIONAL --> NEXT
    NEXT --> HANDLER
    HANDLER --> RESPONSE
```

## 4.4 API Endpoint Flows

### 4.4.1 Health Check Endpoints Flow

The health check system provides multiple endpoints for different monitoring scenarios, all protected by the public rate limiter.

```mermaid
flowchart TD
    subgraph HealthEntry["Health Check Entry"]
        REQ([GET /api/health/*])
        RATELIMIT["Apply publicLimiter<br/>30 req/min"]
    end

    subgraph EndpointRouting["Endpoint Routing"]
        ROUTE{{"Endpoint Path"}}
    end

    subgraph BasicHealth["Basic Health - /api/health"]
        BASIC["Return Status"]
        BASICRESP["Response:<br/>status: 'healthy'<br/>timestamp: ISO date"]
    end

    subgraph Readiness["Readiness - /api/health/ready"]
        CHECKS["Construct Checks Object:<br/>server: 'ok'<br/>database: future<br/>cache: future"]
        ALLOK{{"All Checks<br/>Pass?"}}
        READY["HTTP 200"]
        READYRESP["Response:<br/>status: 'ready'<br/>checks: {...}"]
        NOTREADY["HTTP 503"]
        NOTREADYRESP["Response:<br/>status: 'not_ready'<br/>checks: {...}"]
    end

    subgraph Liveness["Liveness - /api/health/live"]
        LIVE["Calculate Uptime"]
        LIVERESP["Response:<br/>status: 'alive'<br/>timestamp: ISO date<br/>uptime: seconds"]
    end

    subgraph Info["Info - /api/health/info"]
        INFO["Gather Metadata"]
        INFORESP["Response:<br/>status: 'healthy'<br/>version: string<br/>environment: string<br/>uptime: seconds<br/>nodeVersion: string"]
    end

    REQ --> RATELIMIT
    RATELIMIT --> ROUTE
    ROUTE -->|/api/health| BASIC
    ROUTE -->|/api/health/ready| CHECKS
    ROUTE -->|/api/health/live| LIVE
    ROUTE -->|/api/health/info| INFO
    BASIC --> BASICRESP
    CHECKS --> ALLOK
    ALLOK -->|Yes| READY
    ALLOK -->|No| NOTREADY
    READY --> READYRESP
    NOTREADY --> NOTREADYRESP
    LIVE --> LIVERESP
    INFO --> INFORESP
```

### 4.4.2 API Discovery Endpoint Flow

```mermaid
flowchart TD
    subgraph Discovery["API Discovery - GET /api"]
        REQ([GET /api])
        BUILD["Build Discovery Response"]
        RESPONSE["Response:<br/>success: true<br/>message: 'Secure Express API'<br/>version: from package.json<br/>timestamp: ISO date<br/>endpoints: {...}"]
    end

    REQ --> BUILD
    BUILD --> RESPONSE
```

**Discovered Endpoints:**

| Endpoint | Purpose |
|----------|---------|
| `/api/health` | Basic health status |
| `/api/health/ready` | Kubernetes readiness probe |
| `/api/health/live` | Kubernetes liveness probe |
| `/api/health/info` | Application metadata |

## 4.5 TLS/HTTPS Configuration Flow

### 4.5.1 SSL Credential Loading Flow

```mermaid
flowchart TD
    subgraph SSLEntry["SSL Configuration Entry"]
        START([Check SSL Availability])
        ENVCHECK{{"SSL_KEY_PATH and<br/>SSL_CERT_PATH<br/>Defined?"}}
    end

    subgraph PathResolution["Certificate Path Resolution"]
        ENVPATHS["Use Environment Paths"]
        NODEENV{{"NODE_ENV"}}
        DEVPATHS["Development Paths:<br/>./certificates/dev-key.pem<br/>./certificates/dev-cert.pem"]
        PRODPATHS["Production Paths:<br/>/etc/ssl/private/server.key<br/>/etc/ssl/certs/server.crt"]
        FALLBACK["Fallback Paths:<br/>./certificates/key.pem<br/>./certificates/cert.pem"]
    end

    subgraph CredentialValidation["Credential Validation"]
        EXISTS{{"Files Exist?"}}
        NOTEMPTY{{"Files Not Empty?"}}
        PEMFORMAT{{"Valid PEM<br/>Format?"}}
    end

    subgraph SSLResult["SSL Result"]
        LOADCREDS["Load Credentials"]
        TLSCONFIG["Apply TLS Config:<br/>minVersion: TLSv1.2<br/>maxVersion: TLSv1.3<br/>ciphers: Mozilla intermediate"]
        CREATEHTTPS["Create HTTPS Server"]
        WARN["Log Warning:<br/>HTTPS unavailable"]
        HTTPONLY["HTTP-Only Mode"]
    end

    START --> ENVCHECK
    ENVCHECK -->|Yes| ENVPATHS
    ENVCHECK -->|No| NODEENV
    NODEENV -->|development| DEVPATHS
    NODEENV -->|production| PRODPATHS
    NODEENV -->|other| FALLBACK
    ENVPATHS --> EXISTS
    DEVPATHS --> EXISTS
    PRODPATHS --> EXISTS
    FALLBACK --> EXISTS
    EXISTS -->|Yes| NOTEMPTY
    EXISTS -->|No| WARN
    NOTEMPTY -->|Yes| PEMFORMAT
    NOTEMPTY -->|No| WARN
    PEMFORMAT -->|Yes| LOADCREDS
    PEMFORMAT -->|No| WARN
    LOADCREDS --> TLSCONFIG
    TLSCONFIG --> CREATEHTTPS
    WARN --> HTTPONLY
```

### 4.5.2 TLS Configuration State Diagram

```mermaid
stateDiagram-v2
    [*] --> CheckingCredentials

    CheckingCredentials --> CredentialsAvailable: Files found
    CheckingCredentials --> HTTPOnlyMode: Files missing
    
    CredentialsAvailable --> ValidatingFormat: Check PEM markers
    
    ValidatingFormat --> LoadingCredentials: Valid PEM
    ValidatingFormat --> HTTPOnlyMode: Invalid format
    
    LoadingCredentials --> ConfiguringTLS: Credentials loaded
    
    ConfiguringTLS --> TLS12Minimum: Set minVersion
    TLS12Minimum --> TLS13Preferred: Set maxVersion
    TLS13Preferred --> CipherSuiteApplied: Apply Mozilla ciphers
    
    CipherSuiteApplied --> HTTPSServerCreated: createServer()
    
    HTTPSServerCreated --> [*]: HTTPS Ready
    HTTPOnlyMode --> [*]: HTTP Only
```

## 4.6 Integration Sequence Diagrams

### 4.6.1 Complete Request Lifecycle

```mermaid
sequenceDiagram
    autonumber
    participant Client
    participant LoadBalancer as Load Balancer
    participant TrustProxy as Trust Proxy
    participant RateLimiter as Rate Limiter
    participant CORS
    participant Helmet
    participant BodyParser as Body Parser
    participant Validator
    participant Router
    participant Controller
    participant ErrorHandler as Error Handler

    Client->>LoadBalancer: HTTPS Request
    LoadBalancer->>TrustProxy: Forward (X-Forwarded-For)
    
    Note over TrustProxy: Extract real client IP
    TrustProxy->>RateLimiter: Request + IP

    alt Rate Limit OK
        Note over RateLimiter: Check counter < limit
        RateLimiter->>CORS: Add RateLimit headers
    else Rate Limit Exceeded
        RateLimiter-->>Client: 429 + Retry-After
    end

    alt Valid Origin
        Note over CORS: Origin in whitelist
        CORS->>Helmet: Set CORS headers
    else Invalid Origin
        CORS-->>Client: CORS Error
    end

    Note over Helmet: Apply all security headers
    Helmet->>BodyParser: Forward

    Note over BodyParser: Parse JSON (100KB max)
    BodyParser->>Validator: Forward

    alt Validation Pass
        Note over Validator: Apply validation chains
        Validator->>Router: req.validatedData attached
    else Validation Fail
        Validator-->>Client: 400 + Validation errors
    end

    Router->>Controller: Route matched
    
    alt Success
        Controller->>ErrorHandler: Response
        ErrorHandler-->>Client: 200 + Response body
    else Error
        Controller->>ErrorHandler: Error thrown
        ErrorHandler-->>Client: Error response
    end
```

### 4.6.2 Health Check Probe Integration

```mermaid
sequenceDiagram
    autonumber
    participant K8s as Kubernetes
    participant LB as Load Balancer
    participant API as Secure Express API
    participant RateLimiter as Rate Limiter

    loop Every 10 seconds (Liveness)
        K8s->>LB: GET /api/health/live
        LB->>API: Forward request
        API->>RateLimiter: Check public limit
        RateLimiter-->>API: Within limit
        API-->>K8s: 200 {status: 'alive', uptime}
    end

    loop Every 5 seconds (Readiness)
        K8s->>LB: GET /api/health/ready
        LB->>API: Forward request
        API->>RateLimiter: Check public limit
        
        alt Within Limit
            RateLimiter-->>API: OK
            alt All Services Ready
                API-->>K8s: 200 {status: 'ready'}
            else Service Degraded
                API-->>K8s: 503 {status: 'not_ready'}
            end
        else Limit Exceeded
            RateLimiter-->>K8s: 429 Too Many Requests
        end
    end
```

## 4.7 State Transition Diagrams

### 4.7.1 Application State Machine

```mermaid
stateDiagram-v2
    [*] --> Initializing

    Initializing --> ConfiguringMiddleware: Load config
    ConfiguringMiddleware --> StartingHTTP: Apply middleware
    
    StartingHTTP --> HTTPReady: Bind PORT
    HTTPReady --> CheckingSSL: HTTP listening
    
    CheckingSSL --> StartingHTTPS: Credentials valid
    CheckingSSL --> Running: No credentials
    
    StartingHTTPS --> HTTPSReady: Bind HTTPS_PORT
    HTTPSReady --> Running: HTTPS listening
    
    Running --> ShuttingDown: SIGTERM/SIGINT
    
    ShuttingDown --> ClosingHTTPS: Signal received
    ClosingHTTPS --> ClosingHTTP: HTTPS closed
    ClosingHTTP --> Terminated: HTTP closed
    
    Terminated --> [*]

    Running --> Running: Processing requests
```

### 4.7.2 Request Processing State Machine

```mermaid
stateDiagram-v2
    [*] --> Received

    Received --> RateLimitCheck: Trust proxy applied
    
    RateLimitCheck --> RateLimited: Limit exceeded
    RateLimitCheck --> CORSValidation: Within limit
    
    RateLimited --> [*]: 429 Response
    
    CORSValidation --> CORSBlocked: Invalid origin
    CORSValidation --> HeadersApplied: Valid origin
    
    CORSBlocked --> [*]: CORS Error
    
    HeadersApplied --> BodyParsed: Security headers set
    
    BodyParsed --> ParseError: Invalid JSON
    BodyParsed --> Validating: JSON parsed
    
    ParseError --> ErrorHandling: Forward error
    
    Validating --> ValidationFailed: Errors found
    Validating --> Routing: Validation passed
    
    ValidationFailed --> [*]: 400 Response
    
    Routing --> NotFound: No route match
    Routing --> Executing: Route matched
    
    NotFound --> [*]: 404 Response
    
    Executing --> Success: Handler completes
    Executing --> ErrorHandling: Exception thrown
    
    Success --> [*]: 2xx Response
    
    ErrorHandling --> [*]: Error Response
```

## 4.8 Timing and SLA Considerations

### 4.8.1 Performance Budget Allocation

```mermaid
gantt
    title Request Processing Time Budget (Target: <50ms)
    dateFormat X
    axisFormat %L ms

    section Security Layer
    Trust Proxy           :0, 1
    Rate Limit Check      :1, 5
    CORS Validation       :5, 5
    Security Headers      :10, 1

    section Parsing Layer
    JSON Body Parse       :11, 2
    URL Decode            :13, 1

    section Validation
    Input Validation      :14, 10

    section Application
    Route Matching        :24, 1
    Handler Execution     :25, 20

    section Response
    Error Handling        :45, 5
```

### 4.8.2 SLA Targets Summary

| Component | Target Response Time | Critical Path |
|-----------|---------------------|---------------|
| Rate Limit Check | < 5ms | Yes |
| CORS Validation | < 5ms | Yes |
| Header Generation | < 1ms | Yes |
| Body Parsing | < 2ms | Yes |
| Input Validation | < 10ms | Yes |
| Health Endpoints | < 10ms | No |
| Error Response | < 5ms | Yes |
| TLS Handshake | < 500ms | Initial only |
| Rate Limit Rejection | < 2ms | Yes |

### 4.8.3 Timeout and Retry Specifications

| Scenario | Timeout | Retry Strategy |
|----------|---------|----------------|
| Rate Limit Exceeded | N/A | Wait for `retryAfter` seconds |
| CORS Error | N/A | No retry (configuration issue) |
| Validation Error | N/A | No retry (fix input) |
| 5xx Error | N/A | Exponential backoff recommended |
| TLS Handshake | 500ms | Immediate retry (1x) |

## 4.9 References

#### Files Examined

| File | Purpose |
|------|---------|
| `src/index.js` | Main entry point, middleware orchestration, server lifecycle |
| `src/middleware/errorHandler.js` | Centralized error handling, logging, response formatting |
| `src/middleware/rateLimiter.js` | Rate limiter factory and configuration |
| `src/middleware/validator.js` | Validation chains and sanitization functions |
| `src/config/cors.config.js` | CORS origin validation logic |
| `src/config/rateLimit.config.js` | Rate limit profiles and skip logic |
| `src/config/ssl.config.js` | TLS configuration and credential loading |
| `src/config/helmet.config.js` | Security header configurations |
| `src/routes/index.js` | Route aggregation, API discovery |
| `src/routes/health.routes.js` | Health check endpoint implementations |

#### Technical Specification Sections Referenced

- Section 1.2 System Overview - Architecture diagrams, security capabilities
- Section 2.2 Functional Requirements - Detailed requirements per feature
- Section 2.3 Feature Relationships - Middleware ordering, dependencies
- Section 2.4 Implementation Considerations - Performance targets, constraints

---

# 5. System Architecture

## 5.1 High-Level Architecture

### 5.1.1 System Overview

#### Architecture Style and Rationale

The Secure Express API implements a **layered middleware pipeline architecture** based on the Chain of Responsibility design pattern. This architecture style was selected for several critical reasons:

| Rationale | Description |
|-----------|-------------|
| **Sequential Security Processing** | Security controls are applied in a strict order, ensuring malicious traffic is blocked early before reaching route handlers |
| **Separation of Concerns** | Each middleware layer addresses a specific security domain (headers, CORS, rate limiting, validation) |
| **Composability** | Security features can be independently configured, tested, and maintained |
| **Express.js Alignment** | Native middleware architecture leverages Express.js's core design philosophy |

> **Note**: This codebase is a test project for Backprop integration and is not intended for direct production deployment without additional security review.

#### Key Architectural Principles

| Principle | Implementation |
|-----------|----------------|
| **Defense in Depth** | Multiple independent security layers that each provide protection |
| **Fail-Safe Defaults** | Strict production settings with relaxed development configurations |
| **Least Privilege** | Minimal allowed headers, methods, and origins by default |
| **Secure by Default** | All security middleware enabled at startup |
| **Environment Awareness** | Configuration adapts based on NODE_ENV |

#### System Boundaries and Major Interfaces

```mermaid
flowchart TB
    subgraph External[External Boundary]
        LB[Load Balancer / Reverse Proxy]
        Clients[HTTP/HTTPS Clients]
    end

    subgraph APIBoundary[API Boundary]
        HTTP[HTTP Server :3000]
        HTTPS[HTTPS Server :443]
    end

    subgraph ApplicationCore[Application Core]
        MW[Middleware Pipeline]
        Routes[API Routes]
    end

    subgraph ConfigBoundary[Configuration Boundary]
        ENV[Environment Variables]
        Certs[TLS Certificates]
    end

    Clients --> LB
    LB --> HTTP
    LB --> HTTPS
    HTTP --> MW
    HTTPS --> MW
    MW --> Routes
    ENV --> ApplicationCore
    Certs --> HTTPS
```

The system defines four primary boundaries:

1. **External Boundary**: Client connections via load balancer/reverse proxy
2. **API Boundary**: HTTP (port 3000) and HTTPS (port 443) server interfaces
3. **Application Core**: Middleware pipeline and route handlers
4. **Configuration Boundary**: Environment variables and TLS certificate management

### 5.1.2 Core Components Table

| Component | Primary Responsibility | Key Dependencies | Critical Considerations |
|-----------|----------------------|------------------|------------------------|
| `src/index.js` | Application bootstrap, middleware orchestration, server lifecycle | express, helmet, cors, node:http/https | Entry point; defines middleware order |
| `src/config/helmet.config.js` | HTTP security header configuration | helmet | CSP varies by environment |
| `src/config/cors.config.js` | Cross-origin policy with origin validation | cors | Development origins auto-included |
| `src/config/rateLimit.config.js` | Rate limiting profiles and configuration | express-rate-limit | Three distinct limiter profiles |
| `src/config/ssl.config.js` | TLS/SSL credential loading and policy | node:fs, node:https | Graceful fallback to HTTP-only |
| `src/middleware/rateLimiter.js` | Rate limiter factory with skip logic | config module | Health endpoints exempt |
| `src/middleware/errorHandler.js` | Centralized error handling | - | Security-conscious responses |
| `src/middleware/validator.js` | Input validation and sanitization | express-validator | XSS and injection prevention |
| `src/routes/index.js` | Route aggregation, API discovery | express.Router | API endpoint inventory |
| `src/routes/health.routes.js` | Health check endpoints | publicLimiter | Kubernetes probe compatibility |

### 5.1.3 Data Flow Description

#### Primary Request Processing Flow

Requests traverse the middleware pipeline in a strictly defined sequence, with each layer performing specific security validation before passing control to the next:

1. **HTTP/HTTPS Entry**: Requests enter via `http.createServer` or `https.createServer` based on available TLS credentials
2. **Trust Proxy Processing**: When deployed behind a reverse proxy, extracts real client IP from X-Forwarded-* headers
3. **Rate Limiting**: First security checkpoint; IP-based throttling returns 429 if limits exceeded
4. **CORS Validation**: Origin whitelist enforcement; blocks cross-origin requests from unauthorized domains
5. **Security Headers**: Helmet.js applies OWASP-compliant HTTP security headers to all responses
6. **Body Parsing**: JSON and URL-encoded body parsing with 100KB size limits for DoS protection
7. **Route Matching**: Request matched to `/api/*` routes
8. **Input Validation**: Per-route validation chains apply sanitization and type checking
9. **Route Handler**: Business logic execution (health endpoints in current implementation)
10. **Error Handler**: Centralized error processing with security-conscious response formatting

#### Data Transformation Points

| Stage | Transformation | Purpose |
|-------|---------------|---------|
| Trust Proxy | IP extraction from headers | Accurate client identification |
| Body Parser | Raw body → JSON object | Request data access |
| Validator | Input → Sanitized/validated data | Injection prevention |
| Error Handler | Error → Standardized JSON | Consistent error responses |

#### Key Data Stores and Caches

| Store Type | Implementation | Scope |
|------------|---------------|-------|
| Rate Limit Counters | In-memory (express-rate-limit) | Per-instance; not distributed |
| Preflight Cache | Browser-side (CORS maxAge) | 24-hour client-side caching |

### 5.1.4 External Integration Points

| System Name | Integration Type | Data Exchange | Protocol/Format |
|-------------|-----------------|---------------|-----------------|
| Reverse Proxy (Nginx/ALB) | Header forwarding | X-Forwarded-* headers | HTTP headers |
| Kubernetes | Health probes | Readiness/Liveness status | HTTP JSON |
| Certificate Authority | Certificate provisioning | PEM-formatted certs | File-based |
| Backprop | Code analysis integration | Source code analysis | JavaScript/Node.js |

---

## 5.2 Component Details

### 5.2.1 Application Entry Point

#### Purpose and Responsibilities

The main entry point (`src/index.js`) serves as the application orchestrator responsible for:

- Loading and validating environment configuration
- Applying middleware in the correct security order
- Creating and managing HTTP/HTTPS servers
- Registering graceful shutdown handlers
- Logging configuration and startup status

#### Technologies and Frameworks

| Technology | Version | Purpose |
|------------|---------|---------|
| Express.js | ^4.21.0 | Web application framework |
| Node.js HTTP/HTTPS | Native (≥20.0.0) | Server creation |
| ES Modules | ES2020+ | Module system |

#### Key Interfaces and APIs

| Interface | Type | Description |
|-----------|------|-------------|
| HTTP Server | Network | Listens on PORT (default: 3000) |
| HTTPS Server | Network | Listens on HTTPS_PORT (default: 443) |
| `/api/*` | REST API | All API routes mounted under /api prefix |

#### Middleware Stack Sequence

```mermaid
flowchart TD
    subgraph MiddlewareOrdering[Middleware Execution Order]
        TP[1. Trust Proxy Configuration]
        RL[2. Rate Limiting - generalLimiter]
        CORS[3. CORS Validation]
        HEL[4. Security Headers - Helmet]
        JSON[5. JSON Body Parser - 100KB]
        URL[6. URL-Encoded Parser - 100KB]
        API[7. API Routes /api/*]
        NF[8. Not Found Handler - 404]
        ERR[9. Error Handler - Centralized]
    end

    TP --> RL
    RL --> CORS
    CORS --> HEL
    HEL --> JSON
    JSON --> URL
    URL --> API
    API --> NF
    NF --> ERR
```

### 5.2.2 Security Headers Component (Helmet.js)

#### Purpose and Responsibilities

Applies comprehensive HTTP security headers to all responses, implementing OWASP-recommended protections against common web vulnerabilities including XSS, clickjacking, and MIME-type sniffing attacks.

#### Headers Applied

| Header | Value | Protection |
|--------|-------|------------|
| Content-Security-Policy | Environment-aware directives | XSS, code injection |
| Strict-Transport-Security | max-age=31536000; includeSubDomains; preload | HTTPS enforcement |
| X-Frame-Options | SAMEORIGIN | Clickjacking |
| X-Content-Type-Options | nosniff | MIME-type sniffing |
| Referrer-Policy | no-referrer | Information leakage |
| X-DNS-Prefetch-Control | off | DNS prefetch prevention |
| X-Permitted-Cross-Domain-Policies | none | Adobe product restriction |
| X-Powered-By | REMOVED | Server fingerprinting |

#### Content Security Policy by Environment

```mermaid
flowchart TD
    subgraph CSPDecision[CSP Configuration Decision]
        ENV{{NODE_ENV}}
        DEV[Development CSP:<br/>script-src: self unsafe-inline unsafe-eval<br/>connect-src: self ws: wss:]
        PROD[Production CSP:<br/>script-src: self<br/>upgradeInsecureRequests: true<br/>No unsafe directives]
    end

    ENV -->|development| DEV
    ENV -->|production| PROD
```

### 5.2.3 CORS Component

#### Purpose and Responsibilities

Manages Cross-Origin Resource Sharing policy with environment-aware origin validation, supporting both development flexibility and production security.

#### Configuration Parameters

| Parameter | Value | Purpose |
|-----------|-------|---------|
| methods | GET, POST, PUT, DELETE, PATCH | Allowed HTTP methods |
| allowedHeaders | Content-Type, Authorization | Permitted request headers |
| credentials | true | Enable authenticated requests |
| maxAge | 86400 seconds | Preflight cache (24 hours) |
| optionsSuccessStatus | 200 | Legacy browser compatibility |

#### Origin Validation Flow

```mermaid
flowchart TD
    subgraph OriginValidation[CORS Origin Validation]
        REQ[Incoming Request]
        HAS_ORIGIN{{Origin Header Present?}}
        SAME[Allow: Same-origin request]
        PARSE[Parse CORS_ALLOWED_ORIGINS]
        DEV_MODE{{Development Mode?}}
        MERGE[Merge with localhost patterns]
        IN_LIST{{Origin in Whitelist?}}
        ALLOW[Set CORS Headers]
        DENY[Block: CORS Error]
    end

    REQ --> HAS_ORIGIN
    HAS_ORIGIN -->|No| SAME
    HAS_ORIGIN -->|Yes| PARSE
    SAME --> ALLOW
    PARSE --> DEV_MODE
    DEV_MODE -->|Yes| MERGE
    DEV_MODE -->|No| IN_LIST
    MERGE --> IN_LIST
    IN_LIST -->|Yes| ALLOW
    IN_LIST -->|No| DENY
```

### 5.2.4 Rate Limiting Component

#### Purpose and Responsibilities

Implements IP-based request throttling with three distinct profiles optimized for different endpoint types, providing DoS protection while allowing legitimate traffic.

#### Rate Limiter Profiles

| Profile | Window | Prod Limit | Dev Limit | Use Case |
|---------|--------|------------|-----------|----------|
| generalLimiter | 15 min | 100 requests | 1000 requests | Default API endpoints |
| authLimiter | 15 min | 5 requests | 50 requests | Authentication endpoints |
| publicLimiter | 1 min | 30 requests | 300 requests | Health check endpoints |

#### Skip Logic

Requests bypass rate limiting when:
- Targeting health endpoints (`/health`, `/healthz`, `/ready`)
- Originating from localhost in development mode
- IP address is in `RATE_LIMIT_WHITELIST` environment variable

#### 429 Response Format

```json
{
  "success": false,
  "message": "Too many requests",
  "error": "RATE_LIMIT_EXCEEDED",
  "type": "general|auth|public",
  "retryAfter": "See Retry-After header"
}
```

### 5.2.5 Input Validation Component

#### Purpose and Responsibilities

Provides server-side request validation and sanitization chains to prevent injection attacks and ensure data integrity.

#### Validation Functions

| Function | Purpose | Key Options |
|----------|---------|-------------|
| validateString | String field validation | min/max length, XSS escape |
| validateEmail | Email format validation | normalization, format check |
| validateInteger | Numeric validation | min/max bounds, coercion |
| validateBoolean | Boolean validation | type coercion |
| validateId | ID format validation | uuid/mongodb/integer formats |

#### Sanitization Functions

| Function | Purpose | Patterns Removed |
|----------|---------|------------------|
| sanitizeString | Trim and escape | Whitespace, HTML entities |
| sanitizeHtml | XSS prevention | `<script>`, event handlers, javascript: |
| sanitizeArray | Array processing | Applied recursively per element |

### 5.2.6 SSL/TLS Component

#### Purpose and Responsibilities

Manages TLS/SSL credential loading with environment-aware path resolution and configures secure cipher suites following the Mozilla Intermediate profile.

#### TLS Configuration

| Parameter | Value | Purpose |
|-----------|-------|---------|
| minVersion | TLSv1.2 | Minimum protocol version |
| maxVersion | TLSv1.3 | Preferred protocol version |
| honorCipherOrder | true | Server cipher preference |
| ciphers | Mozilla Intermediate | Balanced security/compatibility |

#### Certificate Path Resolution

```mermaid
flowchart TD
    subgraph PathResolution[Certificate Path Resolution]
        START[Check SSL Credentials]
        ENV_PATH{{SSL_KEY_PATH + SSL_CERT_PATH set?}}
        USE_ENV[Use environment paths]
        CHECK_NODE{{NODE_ENV}}
        DEV_PATH[./certificates/dev-key.pem<br/>./certificates/dev-cert.pem]
        PROD_PATH[/etc/ssl/private/server.key<br/>/etc/ssl/certs/server.crt]
        FALLBACK[./certificates/key.pem<br/>./certificates/cert.pem]
        VALIDATE{{Files exist and valid PEM?}}
        HTTPS_MODE[Start HTTPS Server]
        HTTP_ONLY[HTTP-only mode warning]
    end

    START --> ENV_PATH
    ENV_PATH -->|Yes| USE_ENV
    ENV_PATH -->|No| CHECK_NODE
    CHECK_NODE -->|development| DEV_PATH
    CHECK_NODE -->|production| PROD_PATH
    CHECK_NODE -->|other| FALLBACK
    USE_ENV --> VALIDATE
    DEV_PATH --> VALIDATE
    PROD_PATH --> VALIDATE
    FALLBACK --> VALIDATE
    VALIDATE -->|Yes| HTTPS_MODE
    VALIDATE -->|No| HTTP_ONLY
```

### 5.2.7 Error Handling Component

#### Purpose and Responsibilities

Provides centralized error processing with security-conscious response generation, ensuring internal details are not exposed in production while providing useful debugging information in development.

#### Error Classification

| Error Type | Detection Method | HTTP Status |
|------------|-----------------|-------------|
| Validation Error | `err.array()` or `err.errors` exists | 400 |
| Rate Limit Error | Status 429 or `err.type === 'rate_limit'` | 429 |
| CORS Error | Message contains 'cors' | 403 |
| Operational Error | `err.isOperational === true` | Custom |
| HTTP Error | `err.status` defined | Mapped |
| Default | Catch-all | 500 |

#### Error Response Formatting

```mermaid
flowchart TD
    subgraph ErrorFormatting[Error Response Flow]
        ERR[Error Received]
        LOG[Log error with metadata]
        CLASSIFY{{Classify Error Type}}
        VAL[Validation: 400]
        RATE[Rate Limit: 429]
        CORS[CORS: 403]
        OP[Operational: Custom]
        HTTP[HTTP: Mapped]
        DEFAULT[Internal: 500]
        DEV_CHECK{{Development mode?}}
        ADD_STACK[Add stack trace]
        RESPONSE[Send JSON Response]
    end

    ERR --> LOG
    LOG --> CLASSIFY
    CLASSIFY --> VAL
    CLASSIFY --> RATE
    CLASSIFY --> CORS
    CLASSIFY --> OP
    CLASSIFY --> HTTP
    CLASSIFY --> DEFAULT
    VAL --> DEV_CHECK
    RATE --> DEV_CHECK
    CORS --> DEV_CHECK
    OP --> DEV_CHECK
    HTTP --> DEV_CHECK
    DEFAULT --> DEV_CHECK
    DEV_CHECK -->|Yes| ADD_STACK
    DEV_CHECK -->|No| RESPONSE
    ADD_STACK --> RESPONSE
```

### 5.2.8 Health Check Endpoints

#### Purpose and Responsibilities

Provides multiple health check endpoints for monitoring and container orchestration integration, including Kubernetes-compatible readiness and liveness probes.

#### Endpoint Specifications

| Endpoint | Purpose | Response Fields |
|----------|---------|-----------------|
| GET /api/health | Basic health status | status, timestamp |
| GET /api/health/ready | Kubernetes readiness probe | status, checks object |
| GET /api/health/live | Kubernetes liveness probe | status, timestamp, uptime |
| GET /api/health/info | Application metadata | version, environment, nodeVersion |

### 5.2.9 Component Interaction Sequence

```mermaid
sequenceDiagram
    autonumber
    participant C as Client
    participant TP as TrustProxy
    participant RL as RateLimiter
    participant CO as CORS
    participant HE as Helmet
    participant BP as BodyParser
    participant VAL as Validator
    participant RT as Router
    participant EH as ErrorHandler

    C->>TP: HTTP/HTTPS Request
    Note over TP: Extract client IP
    TP->>RL: Forward request

    alt Within Rate Limit
        RL->>CO: Add RateLimit headers
    else Exceeded
        RL-->>C: 429 Too Many Requests
    end

    alt Valid Origin
        CO->>HE: Set CORS headers
    else Invalid Origin
        CO-->>C: CORS Error
    end

    Note over HE: Apply security headers
    HE->>BP: Forward request

    Note over BP: Parse JSON body
    BP->>VAL: Forward request

    alt Validation Pass
        VAL->>RT: req.validatedData attached
    else Validation Fail
        VAL-->>C: 400 Validation Error
    end

    RT->>EH: Response or Error
    EH-->>C: Final Response
```

---

## 5.3 Technical Decisions

### 5.3.1 Architecture Style Decisions

| Decision | Choice | Alternatives Considered | Rationale |
|----------|--------|------------------------|-----------|
| Architecture Pattern | Layered Middleware Pipeline | Microservices, Monolithic MVC | Express.js native pattern; optimal for security middleware composition |
| Module System | ES Modules | CommonJS | Node.js 20+ standard; better tree-shaking and static analysis |
| Server Model | Dual HTTP/HTTPS | HTTPS-only, HTTP-only | Graceful degradation when certificates unavailable |
| Configuration | Environment Variables | Config files, Secrets manager | 12-factor app compliance; container-friendly |

### 5.3.2 Communication Pattern Choices

| Pattern | Implementation | Justification |
|---------|---------------|---------------|
| Request/Response | Synchronous REST API | Simple, stateless, industry standard |
| Error Propagation | Express next(error) | Native Express pattern; centralized handling |
| Middleware Chain | Sequential execution | Chain of Responsibility for security ordering |

### 5.3.3 Security Mechanism Selection

```mermaid
flowchart TD
    subgraph SecurityDecisions[Security Mechanism Selection]
        HEADERS[Security Headers]
        CORS_D[CORS Policy]
        RATE[Rate Limiting]
        VALID[Input Validation]
        TLS[TLS Configuration]
    end

    subgraph HeaderDecision[Header Selection]
        H1[Helmet.js chosen for<br/>OWASP compliance]
        H2[CSP varies by environment<br/>for dev flexibility]
        H3[HSTS with preload<br/>for maximum protection]
    end

    subgraph CORSDecision[CORS Selection]
        C1[Origin whitelist<br/>over wildcard]
        C2[Credentials enabled<br/>for authenticated flows]
        C3[24-hour preflight cache<br/>for performance]
    end

    subgraph RateDecision[Rate Limit Selection]
        R1[IP-based limiting<br/>simple and effective]
        R2[Three profiles for<br/>different endpoint types]
        R3[Draft-8 headers<br/>for modern clients]
    end

    subgraph ValidationDecision[Validation Selection]
        V1[express-validator for<br/>Express.js integration]
        V2[Sanitization functions<br/>for XSS prevention]
        V3[Per-route chains<br/>for flexibility]
    end

    subgraph TLSDecision[TLS Selection]
        T1[TLS 1.2 minimum<br/>for security baseline]
        T2[TLS 1.3 preferred<br/>for performance]
        T3[Mozilla Intermediate<br/>for compatibility]
    end

    HEADERS --> HeaderDecision
    CORS_D --> CORSDecision
    RATE --> RateDecision
    VALID --> ValidationDecision
    TLS --> TLSDecision
```

### 5.3.4 Architecture Decision Records

#### ADR-001: Middleware Ordering

| Attribute | Value |
|-----------|-------|
| Status | Accepted |
| Context | Multiple security middlewares require coordination |
| Decision | Rate limiting executes first, followed by CORS, headers, parsing, routes, error handling |
| Rationale | Block malicious traffic before expensive processing; ensure all responses include security headers |
| Consequences | Strict ordering must be maintained; middleware changes require architecture review |

#### ADR-002: Environment-Aware Configuration

| Attribute | Value |
|-----------|-------|
| Status | Accepted |
| Context | Development flexibility vs production security |
| Decision | CSP, CORS origins, and rate limits vary by NODE_ENV |
| Rationale | Developers need relaxed settings; production requires strict security |
| Consequences | NODE_ENV must be correctly set; production misconfiguration risk |

#### ADR-003: Graceful SSL Degradation

| Attribute | Value |
|-----------|-------|
| Status | Accepted |
| Context | SSL certificates may not always be available |
| Decision | System operates HTTP-only when certificates are missing or invalid |
| Rationale | Enables development without certificates; warns but doesn't fail |
| Consequences | Production deployments must verify HTTPS is active; monitoring required |

#### ADR-004: In-Memory Rate Limiting

| Attribute | Value |
|-----------|-------|
| Status | Accepted with Limitations |
| Context | Rate limiting storage mechanism |
| Decision | Use express-rate-limit default in-memory store |
| Rationale | Simple implementation for single-instance deployment; no external dependencies |
| Consequences | Not suitable for distributed deployments; counters reset on restart |

---

## 5.4 Cross-Cutting Concerns

### 5.4.1 Monitoring and Observability

#### Health Check Strategy

The system provides four health endpoints for comprehensive monitoring:

| Probe Type | Endpoint | Check Frequency | Purpose |
|------------|----------|-----------------|---------|
| Basic Health | /api/health | On-demand | Quick status verification |
| Readiness | /api/health/ready | Every 5 seconds | Traffic routing decision |
| Liveness | /api/health/live | Every 10 seconds | Container restart trigger |
| Info | /api/health/info | On-demand | Build and runtime metadata |

#### Kubernetes Integration

```mermaid
sequenceDiagram
    participant K8s as Kubernetes
    participant API as Secure Express API

    loop Liveness Probe (10s)
        K8s->>API: GET /api/health/live
        API-->>K8s: 200 {status: 'alive', uptime}
    end

    loop Readiness Probe (5s)
        K8s->>API: GET /api/health/ready
        alt All Checks Pass
            API-->>K8s: 200 {status: 'ready'}
        else Service Degraded
            API-->>K8s: 503 {status: 'not_ready'}
        end
    end
```

### 5.4.2 Logging and Tracing Strategy

#### Current Implementation

| Log Type | Mechanism | Content |
|----------|-----------|---------|
| Error Logging | console.error (JSON) | Timestamp, error details, request metadata |
| Startup Logging | console.log | Configuration summary, port bindings |
| Shutdown Logging | console.log | Shutdown initiation and completion |

#### Logged Metadata

| Field | Source | Purpose |
|-------|--------|---------|
| Timestamp | ISO 8601 | Chronological ordering |
| Request IP | req.ip | Client identification |
| User-Agent | req.headers['user-agent'] | Client identification |
| Path | req.path | Request context |
| Query | req.query | Request context |

> **Note**: Request bodies are intentionally excluded from logs to prevent sensitive data exposure.

### 5.4.3 Error Handling Patterns

#### Centralized Error Handling Flow

```mermaid
flowchart TD
    subgraph ErrorSources[Error Sources]
        VAL_ERR[Validation Error]
        RATE_ERR[Rate Limit Error]
        CORS_ERR[CORS Error]
        ROUTE_ERR[Route Error]
        UNHANDLED[Unhandled Error]
    end

    subgraph CentralHandler[Central Error Handler]
        LOG[Log Error with Metadata]
        CLASSIFY[Classify Error Type]
        FORMAT[Format Response]
        SECURE[Remove Sensitive Data]
    end

    subgraph Responses[Response Generation]
        PROD_RESP[Production: Generic Message]
        DEV_RESP[Development: Full Details + Stack]
    end

    VAL_ERR --> LOG
    RATE_ERR --> LOG
    CORS_ERR --> LOG
    ROUTE_ERR --> LOG
    UNHANDLED --> LOG
    LOG --> CLASSIFY
    CLASSIFY --> FORMAT
    FORMAT --> SECURE
    SECURE --> PROD_RESP
    SECURE --> DEV_RESP
```

#### Error Response Patterns

| Error Category | HTTP Status | Response Structure |
|---------------|-------------|-------------------|
| Validation | 400 | `{success: false, message, errors: [...]}` |
| Rate Limit | 429 | `{success: false, error: 'RATE_LIMIT_EXCEEDED', retryAfter}` |
| CORS | 403 | `{success: false, error: 'CORS_ERROR'}` |
| Not Found | 404 | `{success: false, error: 'HTTP_404'}` |
| Internal | 500 | `{success: false, message: 'Internal Server Error'}` |

### 5.4.4 Authentication and Authorization Framework

The current implementation intentionally excludes authentication and authorization systems as they are outside the scope of this security middleware demonstration project.

| Aspect | Status | Rationale |
|--------|--------|-----------|
| Authentication | Not Implemented | Requires business-specific decisions |
| Authorization | Not Implemented | Beyond security middleware scope |
| Session Management | Not Implemented | No user state management required |

**Future-Ready Design Elements:**
- Authorization header included in CORS `allowedHeaders`
- authLimiter profile available for authentication endpoints
- Error handler supports custom operational errors for auth flows

### 5.4.5 Performance Requirements and SLAs

#### Response Time Budget

| Component | Target | Critical Path |
|-----------|--------|---------------|
| Trust Proxy | < 1ms | Yes |
| Rate Limit Check | < 5ms | Yes |
| CORS Validation | < 5ms | Yes |
| Security Headers | < 1ms | Yes |
| Body Parsing | < 2ms | Yes |
| Input Validation | < 10ms | Yes |
| Route Handling | < 20ms | Varies |
| Error Response | < 5ms | Yes |
| **Total Target** | **< 50ms** | - |

#### System Constraints

| Constraint | Value | Rationale |
|------------|-------|-----------|
| JSON Body Limit | 100KB | DoS protection |
| Rate Limit (General) | 100 req/15min | Abuse prevention |
| Rate Limit (Auth) | 5 req/15min | Brute force prevention |
| TLS Handshake | < 500ms | Initial connection only |

### 5.4.6 Disaster Recovery Procedures

#### Graceful Shutdown Sequence

```mermaid
flowchart TD
    subgraph SignalHandling[Signal Reception]
        SIG[SIGTERM or SIGINT Received]
        LOG_START[Log: Shutdown Initiated]
    end

    subgraph ShutdownSequence[Shutdown Sequence]
        HTTPS_CHECK{{HTTPS Server Running?}}
        CLOSE_HTTPS[Close HTTPS Server]
        DRAIN_HTTPS[Drain HTTPS Connections]
        CLOSE_HTTP[Close HTTP Server]
        DRAIN_HTTP[Drain HTTP Connections]
        LOG_COMPLETE[Log: Shutdown Complete]
    end

    subgraph Termination[Process Exit]
        EXIT_0[Exit Code 0: Clean Shutdown]
    end

    SIG --> LOG_START
    LOG_START --> HTTPS_CHECK
    HTTPS_CHECK -->|Yes| CLOSE_HTTPS
    HTTPS_CHECK -->|No| CLOSE_HTTP
    CLOSE_HTTPS --> DRAIN_HTTPS
    DRAIN_HTTPS --> CLOSE_HTTP
    CLOSE_HTTP --> DRAIN_HTTP
    DRAIN_HTTP --> LOG_COMPLETE
    LOG_COMPLETE --> EXIT_0
```

#### Recovery Scenarios

| Scenario | Detection | Recovery Action |
|----------|-----------|-----------------|
| SSL Certificate Missing | Startup validation | Operates in HTTP-only mode with warning |
| Rate Limit Store Reset | Server restart | Counters reset; clients retry after window |
| Uncaught Exception | Process crash | Container orchestration restarts pod |
| Port Already Bound | Startup failure | Log error; exit code 1 |

---

## 5.5 Assumptions and Constraints

### 5.5.1 Architectural Assumptions

| ID | Assumption | Impact if Invalid |
|----|------------|-------------------|
| A-001 | Node.js ≥20.0.0 runtime available | ES Modules will fail to load |
| A-002 | Valid SSL certificates for HTTPS | HTTP-only operation |
| A-003 | Single-instance deployment | Rate limiting counters not distributed |
| A-004 | Reverse proxy terminates client IP | Rate limiting by proxy IP, not client |
| A-005 | Test project context | Not production-hardened |

### 5.5.2 Architectural Constraints

| ID | Constraint | Rationale |
|----|------------|-----------|
| C-001 | No database integration | Out of scope; pure security middleware demo |
| C-002 | No authentication system | Business logic excluded |
| C-003 | REST API only | No GraphQL/WebSocket support |
| C-004 | JSON body limit 100KB | DoS protection requirement |
| C-005 | Backprop test project | Not intended for direct production use |

---

## 5.6 References

#### Source Files Examined

- `src/index.js` - Main entry point, middleware orchestration, server lifecycle management
- `src/config/helmet.config.js` - Security header configuration with environment-aware CSP
- `src/config/cors.config.js` - CORS policy with origin validation logic
- `src/config/rateLimit.config.js` - Rate limiting profiles and configuration
- `src/config/ssl.config.js` - TLS/SSL credential loading and cipher configuration
- `src/middleware/rateLimiter.js` - Rate limiter factory with skip logic
- `src/middleware/errorHandler.js` - Centralized error handling with security-conscious responses
- `src/middleware/validator.js` - Input validation and sanitization chains
- `src/routes/index.js` - Route aggregation and API discovery endpoint
- `src/routes/health.routes.js` - Health check endpoints for orchestration
- `package.json` - Dependencies, versions, scripts, Node.js requirements
- `.env.example` - Environment configuration template

#### Folders Explored

- `src/` - Application source code root
- `src/config/` - Configuration modules for security middleware
- `src/middleware/` - Custom middleware implementations
- `src/routes/` - API route definitions

#### Technical Specification Sections Referenced

- Section 1.2 System Overview - Project context and high-level description
- Section 1.3 Scope - In-scope and out-of-scope elements
- Section 2.6 Assumptions and Constraints - Project limitations
- Section 3.8 Technology Stack Summary - Technology choices and justification
- Section 4.1 System Workflows - Request processing pipeline
- Section 4.2 Security Middleware Flows - Detailed security component flows
- Section 4.3 Error Handling Flows - Error classification and response formatting
- Section 4.4 API Endpoint Flows - Health check and discovery endpoints
- Section 4.5 TLS/HTTPS Configuration Flow - SSL credential loading
- Section 4.6 Integration Sequence Diagrams - Complete request lifecycle
- Section 4.7 State Transition Diagrams - Application and request state machines
- Section 4.8 Timing and SLA Considerations - Performance requirements

# 6. SYSTEM COMPONENTS DESIGN

## 6.1 Core Services Architecture

#### INFRASTRUCTURE & DEPLOYMENT

## 6.1 Core Services Architecture

### 6.1.1 Applicability Assessment

**Core Services Architecture is not applicable for this system.**

The Secure Express API is a single-instance, monolithic application implementing a layered middleware pipeline architecture rather than a microservices or distributed service-oriented architecture. This section documents why traditional Core Services Architecture patterns do not apply and provides guidance for future evolution if distributed deployment becomes necessary.

#### Architectural Style Confirmation

| Aspect | Current Implementation | Microservices Alternative |
|--------|----------------------|---------------------------|
| **Architecture Pattern** | Layered Middleware Pipeline | Distributed Service Components |
| **Deployment Model** | Single-instance | Multi-instance with service mesh |
| **State Management** | In-memory per instance | Distributed cache/store |
| **Inter-component Communication** | Direct function calls | Network-based protocols |
| **Service Discovery** | Not required | Required for dynamic routing |

#### Architecture Decision Reference

As documented in ADR-001 (Middleware Ordering) from Section 5.3, the system explicitly chose the **Layered Middleware Pipeline** pattern over Microservices or Monolithic MVC. The rationale states this is the "Express.js native pattern; optimal for security middleware composition."

### 6.1.2 Non-Applicability Justification

#### Evidence from Technical Decisions

The following architectural decisions confirm the single-instance, non-distributed nature of this system:

| Decision ID | Decision Summary | Impact on Core Services |
|-------------|-----------------|------------------------|
| **ADR-004** | In-Memory Rate Limiting | Rate limit counters are stored in local memory, explicitly "not suitable for distributed deployments" |
| **A-003** | Single-instance deployment assumption | Rate limiting counters are not distributed across instances |
| **A-005** | Test project context | System is not production-hardened for distributed scenarios |
| **C-005** | Backprop test project constraint | Not intended for direct production use |

#### Absence of Microservices Infrastructure

The system lacks all standard microservices components:

```mermaid
flowchart TB
    subgraph NotImplemented[Components NOT Present]
        direction TB
        SD[Service Discovery<br/>Consul/Eureka]
        LB[Load Balancer<br/>Integration]
        CB[Circuit Breakers<br/>Hystrix/Resilience4j]
        MQ[Message Queues<br/>RabbitMQ/Kafka]
        DC[Distributed Cache<br/>Redis/Memcached]
        SM[Service Mesh<br/>Istio/Linkerd]
        DT[Distributed Tracing<br/>Jaeger/Zipkin]
    end

    subgraph Implemented[Components Present]
        direction TB
        MW[Middleware Pipeline]
        IMC[In-Memory Rate Limiting]
        SS[Single HTTP/HTTPS Server]
        LC[Local Configuration]
    end

    NotImplemented -.->|Not Required| SingleInstance{{Single Instance<br/>Architecture}}
    Implemented -->|Supports| SingleInstance
```

#### Dependency Analysis

Analysis of `package.json` confirms no microservices-related dependencies:

| Dependency Category | Expected Libraries | Present in System |
|--------------------|-------------------|-------------------|
| Service Discovery | consul, eureka-js-client | ❌ Not present |
| Circuit Breakers | opossum, hystrixjs | ❌ Not present |
| Message Queues | amqplib, kafkajs | ❌ Not present |
| Distributed Cache | ioredis, memcached | ❌ Not present |
| HTTP Clients | axios, node-fetch | ❌ Not present |
| Tracing | jaeger-client, zipkin | ❌ Not present |

### 6.1.3 Current Architecture Overview

#### What This System Implements

Instead of Core Services Architecture, the system implements a **Chain of Responsibility** pattern within a single Express.js application process:

```mermaid
flowchart LR
    subgraph SingleProcess[Single Node.js Process]
        direction LR
        REQ[Request] --> RL[Rate Limiter]
        RL --> CORS[CORS]
        CORS --> HEL[Helmet]
        HEL --> BP[Body Parser]
        BP --> RT[Routes]
        RT --> EH[Error Handler]
        EH --> RES[Response]
    end
    
    Client((Client)) --> SingleProcess
    SingleProcess --> Client
```

#### Component Boundaries Within Single Instance

All components exist within a single application boundary:

| Component | Location | Responsibility |
|-----------|----------|----------------|
| Entry Point | `src/index.js` | Bootstrap, middleware orchestration |
| Configuration | `src/config/` | CORS, Helmet, Rate Limit, SSL configs |
| Middleware | `src/middleware/` | Rate limiter, validator, error handler |
| Routes | `src/routes/` | API endpoints, health checks |

#### Communication Pattern

The system uses **synchronous, in-process communication** exclusively:

```mermaid
sequenceDiagram
    participant C as Client
    participant MW as Middleware Pipeline
    participant RT as Route Handler
    
    Note over MW,RT: All within single process
    C->>MW: HTTP Request
    MW->>MW: Rate Limit Check
    MW->>MW: CORS Validation
    MW->>MW: Security Headers
    MW->>RT: Validated Request
    RT->>MW: Response/Error
    MW->>C: HTTP Response
```

### 6.1.4 Why Core Services Patterns Are Not Required

#### Project Context

This codebase is explicitly a **test project for Backprop integration** and is not intended for production deployment. The architectural constraints documented in Section 5.5 include:

| Constraint ID | Description | Implication |
|---------------|-------------|-------------|
| C-001 | No database integration | No persistent state requiring distribution |
| C-002 | No authentication system | No session state management needed |
| C-003 | REST API only | No complex event-driven patterns |
| C-005 | Backprop test project | Simplified architecture appropriate |

#### Scalability Requirements

The current design assumes:

1. **Single-instance deployment** with rate limiting counters local to each instance
2. **Reverse proxy handling** external load balancing concerns
3. **Stateless request processing** with no shared state requirements
4. **Test/demonstration context** without high-availability requirements

### 6.1.5 Future Evolution Considerations

Should this system evolve to require Core Services Architecture, the following changes would be necessary:

#### Required Infrastructure Additions

```mermaid
flowchart TB
    subgraph FutureState[Future Distributed Architecture]
        direction TB
        
        subgraph ServiceMesh[Service Mesh Layer]
            SM[Istio/Linkerd Sidecar]
        end
        
        subgraph Discovery[Service Discovery]
            SD[Consul/Eureka Registry]
        end
        
        subgraph Resilience[Resilience Patterns]
            CB[Circuit Breaker]
            RT[Retry Logic]
            FB[Fallback Handlers]
        end
        
        subgraph StateManagement[Distributed State]
            RC[Redis Cluster]
            MQ[Message Queue]
        end
        
        subgraph Observability[Distributed Tracing]
            JG[Jaeger/Zipkin]
        end
    end
    
    CurrentApp[Current Single Instance] -.->|Evolution Path| FutureState
```

#### Migration Checklist

| Area | Current State | Required for Distribution |
|------|--------------|--------------------------|
| **Rate Limiting** | In-memory store | Redis or distributed store backend |
| **Session State** | None | Redis session store or JWT tokens |
| **Configuration** | Environment variables | Centralized config service |
| **Health Checks** | Local probes | Service mesh health management |
| **Logging** | Console output | Centralized log aggregation |
| **Tracing** | None | Distributed tracing headers |

#### Rate Limiting Evolution

The current ADR-004 explicitly notes limitations for distributed deployment:

| Current Implementation | Distributed Requirement |
|-----------------------|------------------------|
| express-rate-limit in-memory store | Redis store (`rate-limit-redis`) |
| Per-instance counters | Shared counter across instances |
| Counters reset on restart | Persistent rate limit state |
| No synchronization | Atomic increment operations |

### 6.1.6 Comparison: Current vs. Microservices Architecture

#### Architectural Characteristics

```mermaid
flowchart TB
    subgraph Current[Current: Monolithic Pipeline]
        direction LR
        C1[Single Process]
        C2[In-Memory State]
        C3[Direct Calls]
        C4[Single Deploy Unit]
    end
    
    subgraph Microservices[Alternative: Microservices]
        direction LR
        M1[Multiple Processes]
        M2[Distributed State]
        M3[Network Calls]
        M4[Independent Deploy]
    end
    
    Decision{{Architecture<br/>Decision}}
    Decision -->|Chosen| Current
    Decision -.->|Not Chosen| Microservices
    
    Rationale[Express.js native pattern<br/>Optimal for security middleware]
    Current --> Rationale
```

#### Trade-off Analysis

| Characteristic | Current Approach | Microservices Approach |
|---------------|-----------------|----------------------|
| **Complexity** | Low - single codebase | High - multiple services |
| **Deployment** | Simple - single unit | Complex - orchestration needed |
| **Scaling** | Vertical only | Horizontal per service |
| **Resilience** | Process-level | Service-level isolation |
| **Development** | Fast iteration | Team independence |
| **Testing** | Integration focused | Service contract testing |

### 6.1.7 Summary

The Secure Express API intentionally implements a **single-instance, layered middleware pipeline architecture** rather than a distributed Core Services Architecture. This design choice is appropriate because:

1. **Project Context**: This is a test project for Backprop integration, not a production system
2. **Scope**: Security middleware demonstration without business logic complexity
3. **Simplicity**: Express.js native middleware pattern provides optimal composition
4. **Constraints**: No database, authentication, or persistent state requirements

For production systems requiring horizontal scaling, high availability, or service isolation, the evolution path outlined in Section 6.1.5 provides guidance on migrating to a distributed architecture.

### 6.1.8 References

#### Technical Specification Sections

- `Section 5.1 High-Level Architecture` - Layered middleware pipeline architecture documentation
- `Section 5.2 Component Details` - Single-instance component specifications
- `Section 5.3 Technical Decisions` - ADR-001 through ADR-004 architecture decisions
- `Section 5.5 Assumptions and Constraints` - Single-instance deployment assumptions

#### Source Files Referenced

- `src/index.js` - Application entry point demonstrating single-process architecture
- `src/config/` - Configuration modules for single-instance deployment
- `src/middleware/` - Middleware components with in-memory state
- `src/routes/` - Route handlers without inter-service communication
- `package.json` - Dependency manifest confirming absence of microservices libraries

## 6.2 Database Design

### 6.2.1 Applicability Assessment

**Database Design is not applicable to this system.**

The Secure Express API explicitly excludes database integration as a documented project constraint. This design decision aligns with the project's purpose as a security middleware demonstration and test project for Backprop integration, not a data-driven application.

#### 6.2.1.1 Executive Determination

| Assessment Criteria | Finding | Evidence |
|--------------------|---------|----------|
| Database Dependencies | None present | `package.json` contains no database drivers |
| Schema Definitions | Not implemented | No ORM models or migration files |
| Persistent Storage | Explicitly excluded | Constraint C-001 |
| Data Layer Requirements | Out of scope | Section 1.3.2 exclusions |

#### 6.2.1.2 Project Context

This codebase is a simple "Hello World" Node.js server intended as a test project for integrating with Backprop, a tool or service used for code analysis and AI-assisted development. The project's scope is limited to demonstrating security middleware patterns, not data persistence capabilities.

| Project Attribute | Value | Implication for Database Design |
|------------------|-------|--------------------------------|
| Project Type | Security middleware demonstration | No business data to persist |
| Primary Purpose | Backprop integration testing | Database adds unnecessary complexity |
| Architectural Style | Stateless API | No session or data storage required |
| Target Environment | Test/demonstration | Production database patterns not needed |

---

### 6.2.2 Non-Applicability Justification

#### 6.2.2.1 Documented Constraints

The Technical Specification explicitly excludes database integration through multiple formal constraints:

```mermaid
flowchart TB
    subgraph Constraints[Documented Constraints Excluding Database]
        direction TB
        C001[C-001: No Database Integration<br/>Out of scope per Section 1.3.2]
        C002[C-002: No Authentication System<br/>No user data to store]
        C005[C-005: Backprop Test Project<br/>Not intended for production use]
    end
    
    subgraph Rationale[Design Rationale]
        direction TB
        R1[Pure Security<br/>Middleware Demo]
        R2[Stateless API<br/>Design Pattern]
        R3[Minimal<br/>Complexity]
    end
    
    Constraints --> Decision{{Database<br/>Excluded}}
    Rationale --> Decision
    
    Decision --> Result[No Database<br/>Design Required]
```

#### Constraint Details

| Constraint ID | Statement | Source | Rationale |
|--------------|-----------|--------|-----------|
| C-001 | No database integration | Section 5.5.2 | Out of scope; pure security middleware demo |
| C-002 | No authentication system | Section 5.5.2 | Business logic excluded; no user data |
| C-005 | Backprop test project | Section 5.5.2 | Not intended for direct production use |

#### 6.2.2.2 Excluded Features Analysis

The following database-related capabilities are explicitly documented as out-of-scope in Section 1.3.2:

| Excluded Feature | Category | Rationale |
|-----------------|----------|-----------|
| Database Integration | Data Layer | Not security-critical; separate data layer concern |
| User Authentication | Identity | Requires business-specific decisions |
| User Management | Business Logic | Not a security middleware concern |
| Caching Mechanisms | Performance | Performance optimization; not security-focused |
| Session Management | State | No session state requirements |

#### Performance Optimizations Not Included

Section 1.3.2 explicitly excludes database-related performance features:

| Excluded Optimization | Description |
|----------------------|-------------|
| Database connection pooling | No database connections to pool |
| Memory caching (Redis/Memcached) | No data requiring distributed cache |
| Response caching | No cacheable data responses |

#### 6.2.2.3 Dependency Verification

Analysis of `package.json` confirms the complete absence of database-related dependencies:

```mermaid
flowchart LR
    subgraph Present[Dependencies Present]
        direction TB
        E[express ^4.21.0]
        H[helmet ^8.1.0]
        C[cors ^2.8.5]
        RL[express-rate-limit ^8.2.1]
        EV[express-validator ^7.3.1]
    end
    
    subgraph Absent[Database Dependencies Absent]
        direction TB
        MG[mongoose/mongodb ❌]
        PG[pg/knex ❌]
        MY[mysql/mysql2 ❌]
        SQ[sequelize ❌]
        PR[prisma ❌]
        TO[typeorm ❌]
        RD[redis/ioredis ❌]
        SL[sqlite3 ❌]
    end
    
    PKG[package.json] --> Present
    PKG -.->|Not Found| Absent
```

#### Comprehensive Dependency Audit

| Dependency Category | Expected Libraries | Present | Status |
|--------------------|-------------------|---------|--------|
| SQL Databases | pg, mysql2, sqlite3, mssql | No | ❌ Not required |
| NoSQL Databases | mongodb, mongoose, couchdb | No | ❌ Not required |
| ORMs/Query Builders | sequelize, prisma, typeorm, knex | No | ❌ Not required |
| In-Memory Stores | redis, ioredis, memcached | No | ❌ Not required |
| Connection Pooling | generic-pool, pg-pool | No | ❌ Not required |
| Migration Tools | db-migrate, flyway, liquibase | No | ❌ Not required |

---

### 6.2.3 Current State Management

#### 6.2.3.1 In-Memory Storage Overview

While the system excludes persistent database storage, it does implement minimal in-memory state management for specific operational requirements:

```mermaid
flowchart TB
    subgraph InMemory[In-Memory State Management]
        direction TB
        
        subgraph RateLimiting[Rate Limiting State]
            RLC[Rate Limit Counters<br/>Per IP Address]
            RLW[Window Timestamps<br/>Request Timing]
        end
        
        subgraph RequestProcessing[Request Processing]
            RB[Request Body Buffers<br/>100KB Limit]
            RP[Request Parsing State<br/>Temporary]
        end
    end
    
    subgraph Characteristics[State Characteristics]
        direction TB
        NP[Non-Persistent<br/>Lost on Restart]
        NI[Not Distributed<br/>Instance-Local]
        NB[Not Backed Up<br/>Ephemeral]
    end
    
    InMemory --> Characteristics
    
    Note[Stateless Design:<br/>No Persistent Storage]
    Characteristics --> Note
```

#### 6.2.3.2 State Management Components

| Component | Storage Type | Data Stored | Lifecycle | Limitation |
|-----------|-------------|-------------|-----------|------------|
| Rate Limiting | In-memory counters | Request counts per IP | Window duration | Not distributed/cluster-aware |
| Request Parsing | Memory buffers | Request body data | Single request | 100KB JSON body limit |
| Configuration | Environment variables | Runtime settings | Process lifetime | Read-only during runtime |

#### 6.2.3.3 Rate Limiting Storage Details

The rate limiting implementation uses in-memory storage provided by `express-rate-limit`:

| Configuration | Value | Purpose |
|--------------|-------|---------|
| Storage Backend | Default in-memory store | Simple deployment model |
| Counter Scope | Per-instance | Local rate enforcement |
| Reset Behavior | Counters reset on restart | Ephemeral by design |
| Window Duration | Configurable (default: 15 minutes) | Memory bounded |

#### Deployment Behavior Matrix

| Deployment Model | Rate Limiting Behavior | Mitigation Strategy |
|-----------------|----------------------|---------------------|
| Single Instance | Full functionality | Default configuration |
| Multi-Instance | Separate counters per instance | External store required |
| Horizontal Scaling | Rate limits not shared | Configure Redis backend |
| Container Restart | Counters reset to zero | Expected behavior |

#### 6.2.3.4 Data Constraints

| Constraint | Value | Purpose | Source |
|------------|-------|---------|--------|
| JSON Body Limit | 100KB | DoS protection | Section 3.6.3 |
| URL-encoded Body Limit | 100KB | DoS protection | Section 3.6.3 |
| Persistent Storage | None | Stateless design | Section 3.6.3 |
| Session State | None | No authentication | Constraint C-002 |

---

### 6.2.4 Database Architecture Diagram

The following diagram illustrates the intentional absence of database components in the system architecture:

```mermaid
flowchart TB
    subgraph System[Secure Express API]
        direction TB
        
        subgraph Present[Implemented Components]
            direction LR
            MW[Middleware Pipeline]
            RT[Route Handlers]
            CF[Configuration]
            EH[Error Handling]
        end
        
        subgraph Storage[State Storage]
            direction LR
            IM[In-Memory Only<br/>Rate Limit Counters]
        end
    end
    
    subgraph NotPresent[Not Implemented - By Design]
        direction TB
        
        subgraph Databases[Database Layer]
            RDB[(Relational DB)]
            NDB[(NoSQL DB)]
            Cache[(Cache Layer)]
        end
        
        subgraph DataManagement[Data Management]
            MIG[Migrations]
            BKP[Backups]
            REP[Replication]
        end
    end
    
    Client((Client)) --> System
    System --> Client
    
    System -.->|Excluded| NotPresent
    
    style NotPresent fill:#f9f9f9,stroke:#ccc,stroke-dasharray: 5 5
    style Databases fill:#f0f0f0,stroke:#999,stroke-dasharray: 3 3
    style DataManagement fill:#f0f0f0,stroke:#999,stroke-dasharray: 3 3
```

---

### 6.2.5 Future Evolution Considerations

#### 6.2.5.1 Deferred Database Integration

Should database functionality be required in future iterations, Section 1.3.2 documents the planned evolution path:

| Deferred Item | Reason for Exclusion | Target Phase |
|--------------|---------------------|--------------|
| Database Integration | Not security-critical for middleware demo | Data Layer Phase |
| Authentication System | Requires business logic decisions | User Management Phase |
| Session Management | No current requirements | Identity Phase |

#### 6.2.5.2 Potential Database Requirements

If the system evolves beyond its current test project scope, the following database components would need consideration:

```mermaid
flowchart TB
    subgraph FutureState[Future Database Architecture - If Required]
        direction TB
        
        subgraph DataStores[Potential Data Stores]
            RDB[(PostgreSQL/MySQL<br/>Relational Data)]
            Cache[(Redis<br/>Rate Limit Store)]
        end
        
        subgraph DataAccess[Data Access Layer]
            ORM[ORM Layer<br/>Prisma/Sequelize]
            POOL[Connection Pool<br/>Managed Connections]
        end
        
        subgraph Operations[Data Operations]
            MIG[Migration System<br/>Version Control]
            BKP[Backup Strategy<br/>Point-in-Time]
        end
        
        DataStores --> DataAccess
        DataAccess --> Operations
    end
    
    Current[Current System<br/>No Database] -.->|Evolution Path| FutureState
    
    style FutureState fill:#f9f9f9,stroke:#ccc,stroke-dasharray: 5 5
```

#### 6.2.5.3 Rate Limiting Store Evolution

The most likely database addition would be for distributed rate limiting:

| Current Implementation | Future Requirement | Migration Path |
|-----------------------|-------------------|----------------|
| `express-rate-limit` in-memory store | Redis-backed store | Install `rate-limit-redis` package |
| Per-instance counters | Shared counters | Configure Redis connection |
| Counters reset on restart | Persistent counters | Redis persistence configuration |
| No synchronization | Atomic operations | Redis INCR commands |

---

### 6.2.6 Schema Design - Not Applicable

#### 6.2.6.1 Entity Relationships

No entity relationships exist as the system contains no database entities.

| Schema Component | Status | Rationale |
|-----------------|--------|-----------|
| Entity Definitions | Not applicable | No persistent data models |
| Relationships | Not applicable | No entities to relate |
| Foreign Keys | Not applicable | No relational constraints |
| Junction Tables | Not applicable | No many-to-many relationships |

#### 6.2.6.2 Data Models

The system operates without data models:

| Model Category | Status | Alternative |
|---------------|--------|-------------|
| Domain Models | Not implemented | Stateless request/response |
| DTOs | Inline validation schemas | express-validator rules |
| Persistence Models | Not implemented | In-memory state only |

#### 6.2.6.3 Indexing Strategy

No indexing strategy is required:

| Index Type | Status | Rationale |
|-----------|--------|-----------|
| Primary Keys | Not applicable | No database tables |
| Secondary Indexes | Not applicable | No query optimization needed |
| Composite Indexes | Not applicable | No complex queries |
| Full-text Indexes | Not applicable | No search functionality |

---

### 6.2.7 Data Management - Not Applicable

#### 6.2.7.1 Migration Procedures

| Migration Aspect | Status | Notes |
|-----------------|--------|-------|
| Schema Migrations | Not applicable | No schema to migrate |
| Data Migrations | Not applicable | No data to migrate |
| Version Control | Not applicable | No database versions |
| Rollback Procedures | Not applicable | No migration history |

#### 6.2.7.2 Data Archival

| Archival Component | Status | Notes |
|-------------------|--------|-------|
| Archival Policies | Not applicable | No data to archive |
| Retention Rules | Not applicable | No persistent data |
| Historical Data | Not applicable | Stateless design |

---

### 6.2.8 Compliance Considerations - Limited Scope

#### 6.2.8.1 Data Retention

| Retention Aspect | Current State | Notes |
|-----------------|---------------|-------|
| Persistent Data | None | No long-term storage |
| Request Data | Ephemeral only | Discarded after response |
| Rate Limit Data | In-memory | Reset on restart |
| Audit Logs | Not implemented | Deferred to Monitoring Phase |

#### 6.2.8.2 Privacy Controls

| Privacy Control | Status | Rationale |
|-----------------|--------|-----------|
| PII Storage | Not applicable | No personal data stored |
| Data Encryption at Rest | Not applicable | No persistent data |
| Access Controls | Not applicable | No database access |
| Data Masking | Not applicable | No sensitive fields |

#### 6.2.8.3 Backup and Fault Tolerance

| Backup Component | Status | Rationale |
|-----------------|--------|-----------|
| Database Backups | Not applicable | No database present |
| Point-in-Time Recovery | Not applicable | No persistent state |
| Replication | Not applicable | Single-instance design |
| Disaster Recovery | Not applicable | Stateless; rebuild on failure |

---

### 6.2.9 Performance Optimization - Not Applicable

#### 6.2.9.1 Query Optimization

| Optimization Area | Status | Notes |
|------------------|--------|-------|
| Query Analysis | Not applicable | No database queries |
| Execution Plans | Not applicable | No SQL execution |
| Index Optimization | Not applicable | No indexes |
| Query Caching | Not applicable | No queries to cache |

#### 6.2.9.2 Connection Management

| Connection Aspect | Status | Notes |
|------------------|--------|-------|
| Connection Pooling | Not applicable | No database connections |
| Connection Limits | Not applicable | No connections to limit |
| Read/Write Splitting | Not applicable | No read/write operations |
| Load Balancing | Not applicable | No database load |

#### 6.2.9.3 Caching Strategy

| Caching Component | Status | Notes |
|------------------|--------|-------|
| Query Result Cache | Not applicable | No query results |
| Application Cache | Not implemented | Excluded per Section 1.3.2 |
| Distributed Cache | Not implemented | Redis/Memcached excluded |
| Cache Invalidation | Not applicable | No cached data |

---

### 6.2.10 Summary

#### 6.2.10.1 Key Findings

The Secure Express API intentionally excludes database design and implementation based on the following documented decisions:

| Finding | Evidence | Impact |
|---------|----------|--------|
| Database integration excluded | Constraint C-001 | No schema design required |
| Authentication excluded | Constraint C-002 | No user data storage |
| Test project scope | Constraint C-005 | Simplified architecture appropriate |
| Stateless design | Section 3.6 | No persistent state requirements |
| In-memory state only | Section 3.6.2 | Rate limiting counters, not database |

#### 6.2.10.2 Design Decision Summary

```mermaid
flowchart TB
    subgraph Decision[Database Design Decision]
        direction TB
        
        Q1{{Is persistent<br/>data required?}}
        Q2{{Is authentication<br/>required?}}
        Q3{{Is caching<br/>required?}}
        
        Q1 -->|No - C-001| R1[No Database<br/>Integration]
        Q2 -->|No - C-002| R2[No User Data<br/>Storage]
        Q3 -->|No - Section 1.3.2| R3[No Cache<br/>Layer]
    end
    
    subgraph Result[Outcome]
        R1 --> Final[Database Design<br/>Not Applicable]
        R2 --> Final
        R3 --> Final
    end
    
    Final --> Impl[Implementation:<br/>Stateless Middleware<br/>In-Memory Rate Limiting Only]
```

#### 6.2.10.3 Recommendation

This section correctly documents that **Database Design is not applicable** to the Secure Express API. The system's design as a security middleware demonstration and Backprop integration test project does not require persistent data storage. Should future requirements necessitate database functionality, the evolution path documented in Section 6.2.5 provides guidance for implementation.

---

### 6.2.11 References

#### Technical Specification Sections

- `Section 1.1 Executive Summary` - Project context as test project for Backprop integration
- `Section 1.3.2 Out-of-Scope Elements` - Database Integration explicitly excluded
- `Section 3.6 Databases & Storage` - Storage strategy and constraints documentation
- `Section 5.5 Assumptions and Constraints` - Constraint C-001 formal definition
- `Section 6.1 Core Services Architecture` - Single-instance architecture confirmation

#### Source Files Referenced

- `package.json` - Dependency manifest confirming no database libraries present

#### Constraints Referenced

| Constraint ID | Description | Source |
|--------------|-------------|--------|
| C-001 | No database integration | Section 5.5.2 |
| C-002 | No authentication system | Section 5.5.2 |
| C-005 | Backprop test project | Section 5.5.2 |

#### Configuration Files Examined

- `src/config/cors.config.js` - CORS configuration (no database config)
- `src/config/helmet.config.js` - Security headers (no database config)
- `src/config/rateLimit.config.js` - Rate limiting (in-memory store)
- `src/config/ssl.config.js` - TLS configuration (no database config)

## 6.3 Integration Architecture

### 6.3.1 Applicability Assessment

#### Overview

The Secure Express API implements limited Integration Architecture patterns appropriate for its role as a test project for Backprop integration. As a single-instance, stateless Express.js application, the system does not integrate with external services, databases, message queues, or third-party APIs in the traditional sense.

**Integration Architecture Scope:**

| Integration Domain | Applicability | Rationale |
|-------------------|---------------|-----------|
| API Design | **Applicable** | REST API endpoints with security middleware |
| Message Processing | **Not Applicable** | No message queues or event processing |
| External Systems | **Limited** | Infrastructure compatibility only |

#### Integration Boundary Definition

```mermaid
flowchart TB
    subgraph ExternalLayer["External Integration Layer"]
        ReverseProxy["Reverse Proxy<br/>(Nginx, ALB, Cloudflare)"]
        K8s["Container Orchestration<br/>(Kubernetes)"]
        CA["Certificate Authority<br/>(Let's Encrypt, Commercial)"]
        Backprop["Backprop<br/>(Code Analysis)"]
    end

    subgraph APILayer["API Boundary"]
        HTTP["HTTP Server<br/>Port 3000"]
        HTTPS["HTTPS Server<br/>Port 443"]
    end

    subgraph ApplicationLayer["Application Core"]
        MW["Middleware Pipeline"]
        Routes["API Routes"]
    end

    ReverseProxy -->|X-Forwarded-* Headers| HTTP
    ReverseProxy -->|X-Forwarded-* Headers| HTTPS
    K8s -->|Health Probes| HTTP
    K8s -->|Health Probes| HTTPS
    CA -.->|Certificate Files| HTTPS
    Backprop -.->|Source Analysis| ApplicationLayer
    HTTP --> MW
    HTTPS --> MW
    MW --> Routes
```

#### Non-Applicability Justification

The following architectural constraints define why full Integration Architecture is not required:

| Constraint ID | Description | Integration Impact |
|---------------|-------------|-------------------|
| C-001 | No database integration | No data persistence layer |
| C-002 | No authentication system | No identity provider integration |
| C-003 | REST API only | No WebSocket/GraphQL protocols |
| C-005 | Backprop test project | Simplified integration scope |

---

### 6.3.2 API Design

#### 6.3.2.1 Protocol Specifications

The Secure Express API exposes REST endpoints over both HTTP and HTTPS protocols with environment-aware configuration.

#### Transport Layer Configuration

| Protocol | Port | Environment | TLS Version |
|----------|------|-------------|-------------|
| HTTP | 3000 (default) | Development/Production | N/A |
| HTTPS | 443 (default) | Production (when certs available) | TLS 1.2 - 1.3 |

#### Request/Response Format

| Aspect | Specification |
|--------|---------------|
| Content-Type | `application/json` |
| Character Encoding | UTF-8 |
| Body Size Limit | 100KB (DoS protection) |
| Response Format | JSON with `success` boolean wrapper |

#### Standard Response Structure

**Success Response:**
```
{
  "success": true,
  "data": { ... },
  "timestamp": "ISO-8601 date"
}
```

**Error Response:**
```
{
  "success": false,
  "message": "Human-readable error",
  "error": "ERROR_CODE"
}
```

#### 6.3.2.2 API Endpoint Inventory

The system exposes a minimal set of endpoints focused on health monitoring and API discovery:

| Endpoint | Method | Purpose | Rate Limit |
|----------|--------|---------|------------|
| `/api` | GET | API discovery and version info | General (100/15min) |
| `/api/health` | GET | Basic health status | Public (30/min) |
| `/api/health/ready` | GET | Kubernetes readiness probe | Public (30/min) |
| `/api/health/live` | GET | Kubernetes liveness probe | Public (30/min) |
| `/api/health/info` | GET | Application metadata | Public (30/min) |

#### Health Endpoint Response Specifications

| Endpoint | Success Status | Failure Status | Response Fields |
|----------|----------------|----------------|-----------------|
| `/api/health` | 200 | N/A | `status`, `timestamp` |
| `/api/health/ready` | 200 | 503 | `status`, `checks` |
| `/api/health/live` | 200 | N/A | `status`, `uptime`, `timestamp` |
| `/api/health/info` | 200 | N/A | `status`, `version`, `environment`, `nodeVersion` |

#### 6.3.2.3 Authentication Methods

**Authentication is not implemented in this system** per Constraint C-002.

The CORS configuration allows the `Authorization` header for future integration compatibility, but no authentication middleware processes these headers in the current implementation.

| Aspect | Status | Configuration |
|--------|--------|---------------|
| Authentication Middleware | Not present | N/A |
| Authorization Header | Allowed (passthrough) | CORS `allowedHeaders` |
| Session Management | Not implemented | Stateless design |
| Token Validation | Not implemented | N/A |

#### 6.3.2.4 Rate Limiting Strategy

The system implements tiered rate limiting using `express-rate-limit` with three distinct profiles optimized for different endpoint types.

#### Rate Limiter Profiles

| Profile | Window | Production Limit | Development Limit | Target Endpoints |
|---------|--------|------------------|-------------------|------------------|
| `generalLimiter` | 15 minutes | 100 requests | 1000 requests | Default API routes |
| `authLimiter` | 15 minutes | 5 requests | 50 requests | Future auth endpoints |
| `publicLimiter` | 1 minute | 30 requests | 300 requests | Health check endpoints |

#### Rate Limit Response Headers

The system implements draft-8 RateLimit headers for client consumption:

| Header | Description | Example Value |
|--------|-------------|---------------|
| `RateLimit-Limit` | Maximum requests allowed | `100` |
| `RateLimit-Remaining` | Remaining requests in window | `87` |
| `RateLimit-Reset` | Seconds until window reset | `543` |

#### Skip Logic

Rate limiting is bypassed for specific scenarios:

```mermaid
flowchart TD
    Request["Incoming Request"] --> HealthCheck{"Health Endpoint?<br/>/health, /healthz, /ready"}
    HealthCheck -->|Yes| Skip["Skip Rate Limiting"]
    HealthCheck -->|No| DevCheck{"Development Mode +<br/>Localhost?"}
    DevCheck -->|Yes| Skip
    DevCheck -->|No| WhitelistCheck{"IP in<br/>RATE_LIMIT_WHITELIST?"}
    WhitelistCheck -->|Yes| Skip
    WhitelistCheck -->|No| ApplyLimit["Apply Rate Limiting"]
    Skip --> Continue["Continue Processing"]
    ApplyLimit --> Continue
```

#### Rate Limit Exceeded Response

When rate limits are exceeded, the system returns:

| Aspect | Value |
|--------|-------|
| HTTP Status | 429 Too Many Requests |
| Response Body | `{"success": false, "error": "RATE_LIMIT_EXCEEDED", "retryAfter": <seconds>}` |
| Retry-After Header | Seconds until reset |

#### 6.3.2.5 CORS Framework

Cross-Origin Resource Sharing (CORS) is configured via environment variables with development-friendly defaults.

#### CORS Configuration Matrix

| Parameter | Value | Purpose |
|-----------|-------|---------|
| `origin` | Whitelist from `CORS_ALLOWED_ORIGINS` | Origin validation |
| `methods` | GET, POST, PUT, DELETE, PATCH | Allowed HTTP methods |
| `allowedHeaders` | Content-Type, Authorization | Permitted request headers |
| `credentials` | true | Enable cookie/auth transmission |
| `maxAge` | 86400 (24 hours) | Preflight cache duration |
| `optionsSuccessStatus` | 200 | Preflight response status |

#### Origin Validation Flow

```mermaid
flowchart TD
    Request["Request with Origin Header"] --> OriginPresent{"Origin Header<br/>Present?"}
    OriginPresent -->|No| NullCheck{"Null/Undefined?"}
    NullCheck -->|Yes| AllowSameOrigin["Allow: Same-origin,<br/>Server-to-server, Mobile"]
    OriginPresent -->|Yes| ParseWhitelist["Parse CORS_ALLOWED_ORIGINS"]
    ParseWhitelist --> DevMode{"Development Mode?"}
    DevMode -->|Yes| MergeDevOrigins["Merge DEFAULT_DEV_ORIGINS<br/>localhost:3000, 5173, 5174, 8080"]
    DevMode -->|No| CheckWhitelist{"Origin in<br/>Allowed List?"}
    MergeDevOrigins --> CheckWhitelist
    CheckWhitelist -->|Yes| SetHeaders["Set CORS Headers"]
    CheckWhitelist -->|No| LocalhostPattern{"Localhost<br/>Pattern Match?"}
    LocalhostPattern -->|Yes| SetHeaders
    LocalhostPattern -->|No| DenyCORS["CORS Error:<br/>Origin Not Allowed"]
    AllowSameOrigin --> SetHeaders
    SetHeaders --> Continue["Continue Processing"]
```

#### 6.3.2.6 Versioning Approach

The system implements a simple version field exposed via the API discovery endpoint rather than URL-based versioning.

| Versioning Aspect | Implementation |
|-------------------|----------------|
| Strategy | Response field versioning |
| Version Source | `package.json` or `APP_VERSION` env |
| URL Versioning | Not implemented (e.g., no `/api/v1/`) |
| Header Versioning | Not implemented |

#### Version Exposure

The `/api` discovery endpoint returns version information:

```
GET /api
Response: {
  "success": true,
  "message": "Secure Express API",
  "version": "1.0.0",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "endpoints": { ... }
}
```

#### 6.3.2.7 Security Headers

All API responses include OWASP-compliant security headers via Helmet.js:

| Header | Value | Security Purpose |
|--------|-------|------------------|
| `Content-Security-Policy` | Environment-specific | XSS protection |
| `X-Frame-Options` | SAMEORIGIN | Clickjacking prevention |
| `X-Content-Type-Options` | nosniff | MIME sniffing prevention |
| `Strict-Transport-Security` | max-age=31536000; includeSubDomains; preload | HTTPS enforcement |
| `Referrer-Policy` | no-referrer | Referrer leakage prevention |
| `X-DNS-Prefetch-Control` | off | DNS prefetch control |
| `X-Powered-By` | (removed) | Server fingerprinting prevention |

---

### 6.3.3 Message Processing

#### 6.3.3.1 Non-Applicability Statement

**Message Processing is not applicable for this system.**

The Secure Express API is designed as a synchronous, request-response HTTP server without any asynchronous message processing capabilities. Analysis of the system dependencies confirms the absence of message processing infrastructure:

| Message Component | Expected Libraries | Present in System |
|-------------------|-------------------|-------------------|
| Message Queues | amqplib, kafkajs, bull | ❌ Not present |
| Event Streaming | kafka-streams, rxjs | ❌ Not present |
| Pub/Sub | redis (pub/sub), mqtt | ❌ Not present |
| Background Jobs | agenda, bee-queue | ❌ Not present |

#### 6.3.3.2 Request Processing Model

Instead of asynchronous message processing, the system uses a **synchronous middleware pipeline** for all request handling:

```mermaid
sequenceDiagram
    autonumber
    participant Client
    participant RateLimiter as Rate Limiter
    participant CORS
    participant Helmet
    participant BodyParser as Body Parser
    participant Validator
    participant Router
    participant ErrorHandler as Error Handler

    Client->>RateLimiter: HTTP Request
    
    alt Rate Limit OK
        RateLimiter->>CORS: Add RateLimit Headers
    else Rate Limit Exceeded
        RateLimiter-->>Client: 429 + Retry-After
    end

    alt Valid Origin
        CORS->>Helmet: Set CORS Headers
    else Invalid Origin
        CORS-->>Client: CORS Error
    end

    Helmet->>BodyParser: Apply Security Headers
    BodyParser->>Validator: Parse JSON Body
    
    alt Validation Pass
        Validator->>Router: req.validatedData
    else Validation Fail
        Validator-->>Client: 400 + Errors
    end

    Router->>ErrorHandler: Process Route
    ErrorHandler-->>Client: Response
```

#### 6.3.3.3 Error Handling Strategy

While message processing is not implemented, the system includes a comprehensive error handling strategy for synchronous request processing.

#### Error Classification

| Error Type | HTTP Status | Detection Method | Response Format |
|------------|-------------|------------------|-----------------|
| Validation Error | 400 | `err.array()` exists | Field-level error details |
| Rate Limit Error | 429 | status or `err.type === 'rate_limit'` | Retry-After included |
| CORS Error | 403 | Message contains 'cors' | Origin rejection |
| Operational Error | Custom | `err.isOperational = true` | Custom error code |
| HTTP Error | Varies | `err.status` defined | Mapped status message |
| Internal Error | 500 | Default case | Generic message (production) |

#### Error Processing Flow

```mermaid
flowchart TD
    Error["Error Caught"] --> Log["Log Error<br/>Timestamp, Request Metadata"]
    Log --> StatusCheck{"Status Code<br/>Defined?"}
    StatusCheck -->|Yes| ValidRange{"Valid HTTP<br/>Range?"}
    StatusCheck -->|No| Default500["Default: 500"]
    ValidRange -->|Yes| ProdCheck{"Production +<br/>5xx Error?"}
    ValidRange -->|No| Force500["Force 500"]
    Force500 --> ProdCheck
    Default500 --> ProdCheck
    ProdCheck -->|Yes| HideInternal["Hide Internal Details"]
    ProdCheck -->|No| Classify["Classify Error Type"]
    HideInternal --> Classify
    Classify --> Format["Format JSON Response"]
    Format --> DevCheck{"Development<br/>Mode?"}
    DevCheck -->|Yes| AddStack["Add Stack Trace"]
    DevCheck -->|No| Send["Send Response"]
    AddStack --> Send
```

#### Security-Conscious Error Responses

| Environment | Stack Trace | Internal Details | Error Codes |
|-------------|-------------|------------------|-------------|
| Development | Included | Exposed | Detailed |
| Production | Hidden | Hidden | Generic for 5xx |

---

### 6.3.4 External Systems Integration

#### 6.3.4.1 Integration Overview

The Secure Express API maintains minimal external system dependencies, limited to infrastructure-level integrations:

| Integration | Type | Data Exchange | Protocol |
|-------------|------|---------------|----------|
| Reverse Proxy | Header Forwarding | X-Forwarded-* headers | HTTP headers |
| Kubernetes | Health Probes | Readiness/Liveness status | HTTP JSON |
| Certificate Authority | Credential Provisioning | PEM certificates | File-based |
| Backprop | Code Analysis | Source code | JavaScript/Node.js |

#### 6.3.4.2 Reverse Proxy Integration

The system supports deployment behind reverse proxies (Nginx, AWS ALB, Cloudflare) through configurable proxy trust.

#### Trust Proxy Configuration

| Environment | TRUST_PROXY | Behavior |
|-------------|-------------|----------|
| Development | `false` | Direct client IP from socket |
| Production | `true` | Client IP from X-Forwarded-For |

#### Supported Headers

| Header | Purpose | Usage |
|--------|---------|-------|
| `X-Forwarded-For` | Real client IP | Rate limiting key |
| `X-Forwarded-Proto` | Original protocol | HTTPS detection |
| `X-Forwarded-Host` | Original host | Request routing |

#### Reverse Proxy Integration Flow

```mermaid
sequenceDiagram
    participant Client
    participant Proxy as Reverse Proxy
    participant API as Secure Express API

    Client->>Proxy: HTTPS Request<br/>IP: 203.0.113.50
    Proxy->>Proxy: Terminate TLS
    Proxy->>API: HTTP Request<br/>X-Forwarded-For: 203.0.113.50<br/>X-Forwarded-Proto: https
    
    alt TRUST_PROXY = true
        API->>API: Extract IP from X-Forwarded-For
        Note over API: Rate limiting uses: 203.0.113.50
    else TRUST_PROXY = false
        API->>API: Use socket remote address
        Note over API: Rate limiting uses: Proxy IP
    end
    
    API-->>Proxy: Response + Security Headers
    Proxy-->>Client: Forwarded Response
```

#### 6.3.4.3 Container Orchestration Integration

The system provides Kubernetes-compatible health check endpoints for container lifecycle management.

#### Health Probe Endpoints

| Endpoint | Probe Type | Interval | Timeout |
|----------|------------|----------|---------|
| `/api/health/live` | Liveness | 10 seconds (recommended) | 5 seconds |
| `/api/health/ready` | Readiness | 5 seconds (recommended) | 3 seconds |

#### Kubernetes Probe Integration

```mermaid
sequenceDiagram
    autonumber
    participant K8s as Kubernetes
    participant LB as Load Balancer
    participant API as Secure Express API

    loop Every 10 seconds (Liveness)
        K8s->>LB: GET /api/health/live
        LB->>API: Forward request
        API-->>K8s: 200 {"status": "alive", "uptime": ...}
    end

    loop Every 5 seconds (Readiness)
        K8s->>LB: GET /api/health/ready
        LB->>API: Forward request
        
        alt All Services Ready
            API-->>K8s: 200 {"status": "ready", "checks": {...}}
        else Service Degraded
            API-->>K8s: 503 {"status": "not_ready", "checks": {...}}
        end
    end
```

#### Recommended Kubernetes Configuration

```yaml
# Example Kubernetes probe configuration

livenessProbe:
  httpGet:
    path: /api/health/live
    port: 3000
  initialDelaySeconds: 30
  periodSeconds: 10
  timeoutSeconds: 5
  failureThreshold: 3

readinessProbe:
  httpGet:
    path: /api/health/ready
    port: 3000
  initialDelaySeconds: 5
  periodSeconds: 5
  timeoutSeconds: 3
  failureThreshold: 3
```

#### 6.3.4.4 TLS Certificate Integration

The system supports external certificate provisioning from Certificate Authorities through file-based configuration.

#### Certificate Configuration

| Variable | Purpose | Default Path |
|----------|---------|--------------|
| `SSL_KEY_PATH` | Private key location | `./certificates/key.pem` |
| `SSL_CERT_PATH` | Certificate location | `./certificates/cert.pem` |

#### Environment-Specific Paths

| Environment | Key Path | Certificate Path |
|-------------|----------|------------------|
| Development | `./certificates/dev-key.pem` | `./certificates/dev-cert.pem` |
| Production | `/etc/ssl/private/server.key` | `/etc/ssl/certs/server.crt` |
| Fallback | `./certificates/key.pem` | `./certificates/cert.pem` |

#### TLS Configuration Parameters

| Parameter | Value | Purpose |
|-----------|-------|---------|
| `minVersion` | TLSv1.2 | Minimum TLS version |
| `maxVersion` | TLSv1.3 | Maximum TLS version |
| `ciphers` | Mozilla intermediate suite | Cipher selection |

#### Certificate Loading Flow

```mermaid
flowchart TD
    Start["Check SSL Availability"] --> EnvCheck{"SSL_KEY_PATH and<br/>SSL_CERT_PATH<br/>Defined?"}
    
    EnvCheck -->|Yes| UseEnvPaths["Use Environment Paths"]
    EnvCheck -->|No| CheckNodeEnv{"NODE_ENV?"}
    
    CheckNodeEnv -->|development| DevPaths["Dev Paths:<br/>./certificates/dev-*.pem"]
    CheckNodeEnv -->|production| ProdPaths["Prod Paths:<br/>/etc/ssl/..."]
    CheckNodeEnv -->|other| FallbackPaths["Fallback Paths:<br/>./certificates/*.pem"]
    
    UseEnvPaths --> ValidateFiles{"Files Exist +<br/>Valid PEM?"}
    DevPaths --> ValidateFiles
    ProdPaths --> ValidateFiles
    FallbackPaths --> ValidateFiles
    
    ValidateFiles -->|Yes| LoadCreds["Load Credentials"]
    ValidateFiles -->|No| HTTPOnly["HTTP-Only Mode<br/>(Log Warning)"]
    
    LoadCreds --> ApplyTLS["Apply TLS Config:<br/>TLS 1.2-1.3<br/>Mozilla Ciphers"]
    ApplyTLS --> CreateHTTPS["Create HTTPS Server"]
```

#### 6.3.4.5 Third-Party Integration Patterns

**No third-party API integrations are implemented** in this system. The absence of HTTP client libraries confirms this:

| Expected Library | Purpose | Present |
|-----------------|---------|---------|
| axios | HTTP client | ❌ No |
| node-fetch | Fetch API | ❌ No |
| got | HTTP requests | ❌ No |
| request | HTTP client | ❌ No |

#### 6.3.4.6 Legacy System Interfaces

**Not Applicable** - This is a new test project without legacy system integration requirements.

#### 6.3.4.7 API Gateway Configuration

The system does not include API gateway functionality. When deployed behind an API gateway, the following considerations apply:

| Consideration | Recommendation |
|---------------|----------------|
| Rate Limiting | Disable internal rate limiting if gateway provides it |
| Authentication | Add auth middleware if gateway doesn't validate tokens |
| TLS Termination | Set `TRUST_PROXY=true` if gateway terminates TLS |
| CORS | Configure at gateway level for consistency |

---

### 6.3.5 Integration Configuration Reference

#### 6.3.5.1 Environment Variables

The following environment variables control integration behavior:

| Variable | Default | Purpose |
|----------|---------|---------|
| `PORT` | `3000` | HTTP server port |
| `HTTPS_PORT` | `3443` | HTTPS server port |
| `TRUST_PROXY` | `false` | Enable reverse proxy support |
| `CORS_ALLOWED_ORIGINS` | `localhost` variants | CORS origin whitelist |
| `RATE_LIMIT_WINDOW_MS` | `900000` (15 min) | Rate limit window |
| `RATE_LIMIT_MAX` | `100` | Max requests per window |
| `SSL_KEY_PATH` | `./certificates/key.pem` | TLS private key path |
| `SSL_CERT_PATH` | `./certificates/cert.pem` | TLS certificate path |

#### 6.3.5.2 Integration Checklist

| Integration | Configuration Required | Status |
|-------------|----------------------|--------|
| Reverse Proxy | `TRUST_PROXY=true` | Optional |
| Kubernetes Probes | None (endpoints always available) | Ready |
| HTTPS/TLS | Valid certificates at configured paths | Optional |
| CORS | `CORS_ALLOWED_ORIGINS` for production domains | Required |
| Rate Limiting | Adjust `RATE_LIMIT_*` for traffic patterns | Optional |

---

### 6.3.6 Future Integration Considerations

Should the system evolve to require additional integration capabilities, the following changes would be necessary:

#### 6.3.6.1 Database Integration Path

| Component | Current State | Required Addition |
|-----------|---------------|-------------------|
| Database Driver | Not present | `pg`, `mysql2`, or `mongodb` |
| Connection Pool | Not present | Pool configuration |
| ORM/Query Builder | Not present | `knex`, `sequelize`, or `prisma` |
| Health Checks | Server only | Database connectivity checks |

#### 6.3.6.2 Message Queue Integration Path

| Component | Current State | Required Addition |
|-----------|---------------|-------------------|
| Queue Client | Not present | `amqplib` (RabbitMQ) or `kafkajs` |
| Producer Pattern | Not present | Message publishing middleware |
| Consumer Pattern | Not present | Background worker process |
| Dead Letter Queue | Not present | Failed message handling |

#### 6.3.6.3 External API Integration Path

| Component | Current State | Required Addition |
|-----------|---------------|-------------------|
| HTTP Client | Not present | `axios` with interceptors |
| Circuit Breaker | Not present | `opossum` for resilience |
| Retry Logic | Not present | Exponential backoff |
| Timeout Configuration | Not present | Per-endpoint timeouts |

---

### 6.3.7 Summary

The Secure Express API implements a minimal Integration Architecture appropriate for its role as a **test project for Backprop integration**. The system provides:

| Integration Domain | Status | Implementation |
|-------------------|--------|----------------|
| REST API Design | ✅ Implemented | Express.js with security middleware |
| Rate Limiting | ✅ Implemented | Three-tier limiter profiles |
| CORS | ✅ Implemented | Configurable origin whitelist |
| Health Endpoints | ✅ Implemented | Kubernetes-compatible probes |
| Reverse Proxy | ✅ Supported | Configurable trust proxy |
| TLS/HTTPS | ✅ Supported | External certificate loading |
| Message Processing | ❌ Not Applicable | No async messaging requirements |
| External APIs | ❌ Not Applicable | No outbound integrations |
| Database | ❌ Not Applicable | Stateless design |

The architecture prioritizes **simplicity, security, and infrastructure compatibility** over complex integration patterns, which is appropriate given the project constraints and test-project context.

---

### 6.3.8 References

#### Technical Specification Sections

- `Section 3.5 Third-Party Services` - External integration overview
- `Section 3.8 Technology Stack Summary` - Integration requirements
- `Section 4.2 Security Middleware Flows` - Rate limiting and CORS flows
- `Section 4.3 Error Handling Flows` - Error processing patterns
- `Section 4.4 API Endpoint Flows` - Health check endpoint specifications
- `Section 4.5 TLS/HTTPS Configuration Flow` - SSL credential loading
- `Section 4.6 Integration Sequence Diagrams` - Request lifecycle diagrams
- `Section 5.1 High-Level Architecture` - System boundaries and interfaces
- `Section 5.5 Assumptions and Constraints` - Architectural constraints
- `Section 6.1 Core Services Architecture` - Non-applicability justification

#### Source Files Referenced

- `src/index.js` - Application entry point, middleware orchestration, proxy trust configuration
- `src/config/cors.config.js` - CORS origin whitelist and allowed headers configuration
- `src/config/rateLimit.config.js` - Rate limiter profiles and window configuration
- `src/config/ssl.config.js` - TLS certificate path resolution and loading
- `src/config/helmet.config.js` - Security headers configuration
- `src/middleware/rateLimiter.js` - Rate limiter factory with skip logic
- `src/middleware/errorHandler.js` - Centralized error handling patterns
- `src/middleware/validator.js` - Input validation and sanitization
- `src/routes/index.js` - API discovery endpoint and route aggregation
- `src/routes/health.routes.js` - Kubernetes-compatible health check endpoints
- `package.json` - Dependency manifest confirming absence of integration libraries
- `.env.example` - Environment variable configuration options

## 6.4 Security Architecture

### 6.4.1 Overview

#### 6.4.1.1 Security Architecture Scope

This section documents the security architecture for the Secure Express API, a security middleware demonstration project designed primarily as a test harness for Backprop integration. The system implements comprehensive **transport-layer** and **application-layer** security through a hardened Express.js middleware stack.

> **Important Note**: This is a test project not intended for production use. While it demonstrates production-grade security middleware patterns, it serves as a reference implementation for security best practices rather than a deployed production system.

#### 6.4.1.2 Authentication and Authorization Status

| Security Domain | Implementation Status | Rationale |
|-----------------|----------------------|-----------|
| Authentication | **Not Implemented** | Requires business-specific decisions beyond middleware scope |
| Authorization | **Not Implemented** | Beyond security middleware demonstration scope |
| Session Management | **Not Implemented** | No user state management required for test project |
| Identity Management | **Not Implemented** | Outside scope of middleware demonstration |

The project intentionally excludes authentication and authorization systems as documented in section 5.4.4 of the Technical Specification. However, the architecture includes **future-ready design elements**:

- Authorization header included in CORS `allowedHeaders` configuration
- `authLimiter` profile pre-configured for authentication endpoints (5 requests/15 minutes in production)
- Error handler supports custom operational errors for future auth flow integration

#### 6.4.1.3 Security Capabilities Implemented

The system provides five core security capabilities focused on transport and application-layer protection:

```mermaid
flowchart TB
    subgraph SecurityCapabilities["Implemented Security Capabilities"]
        direction TB
        SH["Security Headers<br/>(Helmet.js v8.1.0)"]
        IV["Input Validation<br/>(express-validator v7.3.1)"]
        RL["Rate Limiting<br/>(express-rate-limit v8.2.1)"]
        TLS["HTTPS/TLS Support<br/>(Node.js native)"]
        CORS["CORS Configuration<br/>(cors v2.8.5)"]
    end

    subgraph ProtectionTargets["Threats Mitigated"]
        XSS["XSS Attacks"]
        CF["Clickjacking"]
        INJ["Injection Attacks"]
        DOS["DoS/Brute Force"]
        MIM["Man-in-the-Middle"]
        CSRF["Cross-Origin Attacks"]
    end

    SH --> XSS
    SH --> CF
    IV --> INJ
    RL --> DOS
    TLS --> MIM
    CORS --> CSRF
```

---

### 6.4.2 Security Middleware Architecture

#### 6.4.2.1 Defense-in-Depth Pipeline

The security architecture implements a layered defense model through a carefully ordered middleware pipeline. The ordering is critical—each middleware serves as a security checkpoint that must be passed before processing continues.

```mermaid
flowchart TD
    subgraph Client["External Request"]
        REQ([Incoming HTTP/HTTPS Request])
    end

    subgraph SecurityZone1["Zone 1: Network Protection"]
        TP["1. Trust Proxy<br/>IP Extraction"]
        RL["2. Rate Limiting<br/>DoS Protection"]
    end

    subgraph SecurityZone2["Zone 2: Origin Validation"]
        CORS["3. CORS Middleware<br/>Origin Whitelist"]
    end

    subgraph SecurityZone3["Zone 3: Response Hardening"]
        HELMET["4. Security Headers<br/>Helmet.js"]
    end

    subgraph SecurityZone4["Zone 4: Input Processing"]
        JSON["5. JSON Body Parser<br/>100KB Limit"]
        URL["6. URL-Encoded Parser<br/>100KB Limit"]
    end

    subgraph SecurityZone5["Zone 5: Application Layer"]
        ROUTES["7. API Routes<br/>Per-Route Validation"]
        NF["8. Not Found Handler"]
        ERR["9. Error Handler<br/>Security-Conscious"]
    end

    subgraph Response["Secured Response"]
        RESP([JSON Response with Security Headers])
    end

    REQ --> TP
    TP --> RL
    RL --> CORS
    CORS --> HELMET
    HELMET --> JSON
    JSON --> URL
    URL --> ROUTES
    ROUTES --> NF
    NF --> ERR
    ERR --> RESP
```

#### 6.4.2.2 Middleware Execution Order

| Order | Middleware | Security Function | Failure Response |
|-------|------------|-------------------|------------------|
| 1 | Trust Proxy | Extract real client IP behind proxies | N/A |
| 2 | Rate Limiting | Block DoS/brute force attempts | 429 Too Many Requests |
| 3 | CORS | Validate request origin against whitelist | 403 CORS Error |
| 4 | Helmet | Apply HTTP security headers | N/A |
| 5 | JSON Parser | Parse body with 100KB size limit | 413 Payload Too Large |
| 6 | URL Parser | Parse URL-encoded data securely | 413 Payload Too Large |
| 7 | Routes | Execute per-route validation chains | 400 Validation Error |
| 8 | Not Found | Handle unmatched routes | 404 Not Found |
| 9 | Error Handler | Centralized security-conscious errors | Varies |

#### 6.4.2.3 Security Design Rationale

The middleware ordering ensures:

1. **Early Rejection**: Malicious traffic is blocked at the rate limiter before consuming server resources
2. **Origin Control**: Cross-origin requests are validated before any processing occurs
3. **Universal Headers**: All responses—including errors—receive security headers from Helmet
4. **Size Limits**: Request body limits prevent large payload DoS attacks
5. **Safe Failures**: The error handler never exposes internal details in production

---

### 6.4.3 Data Protection

#### 6.4.3.1 Transport Layer Security (TLS)

The system implements HTTPS/TLS encryption following the Mozilla Intermediate profile for balanced security and browser compatibility.

#### TLS Configuration Parameters

| Parameter | Value | Security Purpose |
|-----------|-------|------------------|
| Minimum Version | TLSv1.2 | Disables vulnerable SSLv3, TLS 1.0, TLS 1.1 |
| Maximum Version | TLSv1.3 | Enables latest secure protocol |
| Honor Cipher Order | `true` | Server controls cipher selection |
| Cipher Suite | Mozilla Intermediate | Industry-standard cipher selection |

#### Mozilla Intermediate Cipher Suite

The following cipher suites are enabled in priority order:

| Priority | Cipher Suite | Key Exchange | Encryption |
|----------|-------------|--------------|------------|
| 1 | ECDHE-ECDSA-AES128-GCM-SHA256 | ECDHE | AES-128-GCM |
| 2 | ECDHE-RSA-AES128-GCM-SHA256 | ECDHE | AES-128-GCM |
| 3 | ECDHE-ECDSA-AES256-GCM-SHA384 | ECDHE | AES-256-GCM |
| 4 | ECDHE-RSA-AES256-GCM-SHA384 | ECDHE | AES-256-GCM |
| 5 | ECDHE-ECDSA-CHACHA20-POLY1305 | ECDHE | ChaCha20 |
| 6 | ECDHE-RSA-CHACHA20-POLY1305 | ECDHE | ChaCha20 |
| 7 | DHE-RSA-AES128-GCM-SHA256 | DHE | AES-128-GCM |
| 8 | DHE-RSA-AES256-GCM-SHA384 | DHE | AES-256-GCM |

#### 6.4.3.2 Certificate Path Resolution Flow

```mermaid
flowchart TD
    subgraph SSLEntry["SSL Configuration Entry"]
        START([Check SSL Availability])
        ENVCHECK{{"SSL_KEY_PATH and<br/>SSL_CERT_PATH<br/>Defined?"}}
    end

    subgraph PathResolution["Certificate Path Resolution"]
        ENVPATHS["Use Environment Paths"]
        NODEENV{{"NODE_ENV"}}
        DEVPATHS["Development Paths:<br/>./certificates/dev-key.pem<br/>./certificates/dev-cert.pem"]
        PRODPATHS["Production Paths:<br/>/etc/ssl/private/server.key<br/>/etc/ssl/certs/server.crt"]
        FALLBACK["Fallback Paths:<br/>./certificates/key.pem<br/>./certificates/cert.pem"]
    end

    subgraph CredentialValidation["Credential Validation"]
        EXISTS{{"Files Exist?"}}
        PEMFORMAT{{"Valid PEM Format?"}}
    end

    subgraph SSLResult["SSL Result"]
        LOADCREDS["Load Credentials"]
        TLSCONFIG["Apply TLS Config"]
        CREATEHTTPS["Create HTTPS Server"]
        WARN["Log Warning"]
        HTTPONLY["HTTP-Only Mode"]
    end

    START --> ENVCHECK
    ENVCHECK -->|Yes| ENVPATHS
    ENVCHECK -->|No| NODEENV
    NODEENV -->|development| DEVPATHS
    NODEENV -->|production| PRODPATHS
    NODEENV -->|other| FALLBACK
    ENVPATHS --> EXISTS
    DEVPATHS --> EXISTS
    PRODPATHS --> EXISTS
    FALLBACK --> EXISTS
    EXISTS -->|Yes| PEMFORMAT
    EXISTS -->|No| WARN
    PEMFORMAT -->|Yes| LOADCREDS
    PEMFORMAT -->|No| WARN
    LOADCREDS --> TLSCONFIG
    TLSCONFIG --> CREATEHTTPS
    WARN --> HTTPONLY
```

#### 6.4.3.3 Certificate Path Matrix

| Environment | Key Path | Certificate Path |
|-------------|----------|------------------|
| Custom (via ENV) | `SSL_KEY_PATH` | `SSL_CERT_PATH` |
| Development | `./certificates/dev-key.pem` | `./certificates/dev-cert.pem` |
| Production | `/etc/ssl/private/server.key` | `/etc/ssl/certs/server.crt` |
| Fallback | `./certificates/key.pem` | `./certificates/cert.pem` |

#### 6.4.3.4 Data Protection Controls

| Control | Implementation | Configuration |
|---------|---------------|---------------|
| Request Size Limit | JSON body parsing | 100KB maximum |
| URL-Encoded Limit | URL parser | 100KB maximum |
| Nested Object Prevention | `extended: false` | Prevents prototype pollution |
| Strict JSON Parsing | `strict: true` | Only arrays and objects accepted |

---

### 6.4.4 HTTP Security Headers

#### 6.4.4.1 Helmet.js Security Headers Matrix

All HTTP responses include comprehensive security headers applied by Helmet.js v8.1.0:

| Header | Value | Threat Mitigated |
|--------|-------|------------------|
| Content-Security-Policy | Environment-aware directives | XSS, code injection |
| Strict-Transport-Security | `max-age=31536000; includeSubDomains; preload` | Protocol downgrade |
| X-Frame-Options | `SAMEORIGIN` | Clickjacking |
| X-Content-Type-Options | `nosniff` | MIME-type sniffing |
| Referrer-Policy | `no-referrer` | Information leakage |
| X-DNS-Prefetch-Control | `off` | DNS-based tracking |
| X-Permitted-Cross-Domain-Policies | `none` | Cross-domain data theft |
| X-Powered-By | **REMOVED** | Technology fingerprinting |
| X-XSS-Protection | **Disabled** | Modern best practice (legacy header) |

#### 6.4.4.2 Content Security Policy Configuration

#### Production CSP (Strict)

| Directive | Value | Purpose |
|-----------|-------|---------|
| `default-src` | `'self'` | Restrict all resources to same origin |
| `script-src` | `'self'` | No inline or eval scripts |
| `style-src` | `'self' 'unsafe-inline'` | Allow inline styles for flexibility |
| `img-src` | `'self' data:` | Allow data: URIs for images |
| `connect-src` | `'self'` | Restrict API connections |
| `font-src` | `'self'` | Same-origin fonts only |
| `object-src` | `'none'` | Block plugins |
| `media-src` | `'self'` | Same-origin media |
| `frame-src` | `'none'` | Block iframe embedding |
| `worker-src` | `'self'` | Same-origin workers |
| `upgrade-insecure-requests` | Enabled | Auto-upgrade HTTP to HTTPS |

#### Development CSP (Relaxed)

| Directive | Value | Purpose |
|-----------|-------|---------|
| `script-src` | `'self' 'unsafe-inline' 'unsafe-eval'` | Development tooling support |
| `connect-src` | `'self' ws: wss:` | WebSocket for hot reload |
| `img-src` | `'self' data: blob:` | Extended image sources |
| `worker-src` | `'self' blob:` | Development workers |

#### 6.4.4.3 Security Headers Application Flow

```mermaid
flowchart TD
    subgraph HelmetEntry["Helmet Entry Point"]
        REQ([Request Passes CORS])
        ENVCHECK{{"NODE_ENV"}}
    end

    subgraph CSPConfiguration["CSP Configuration"]
        DEVPOLICY["Development CSP:<br/>unsafe-inline, unsafe-eval allowed"]
        PRODPOLICY["Production CSP:<br/>Strict, no unsafe directives"]
    end

    subgraph HeaderApplication["Security Header Application"]
        CSP["content-security-policy"]
        XFO["x-frame-options: SAMEORIGIN"]
        XCTO["x-content-type-options: nosniff"]
        HSTS["strict-transport-security"]
        REF["referrer-policy: no-referrer"]
        DNS["x-dns-prefetch-control: off"]
        XPCDP["x-permitted-cross-domain-policies: none"]
        REMOVE["REMOVE x-powered-by"]
    end

    subgraph HelmetComplete["Header Application Complete"]
        COMPLETE([Continue to Body Parser])
    end

    REQ --> ENVCHECK
    ENVCHECK -->|development| DEVPOLICY
    ENVCHECK -->|production| PRODPOLICY
    DEVPOLICY --> CSP
    PRODPOLICY --> CSP
    CSP --> XFO
    XFO --> XCTO
    XCTO --> HSTS
    HSTS --> REF
    REF --> DNS
    DNS --> XPCDP
    XPCDP --> REMOVE
    REMOVE --> COMPLETE
```

---

### 6.4.5 Cross-Origin Resource Sharing (CORS)

#### 6.4.5.1 CORS Configuration Parameters

| Parameter | Value | Security Purpose |
|-----------|-------|------------------|
| `origin` | Dynamic validator function | Whitelist-based origin validation |
| `methods` | GET, POST, PUT, DELETE, PATCH | RESTful API method support |
| `allowedHeaders` | Content-Type, Authorization | API header whitelist |
| `credentials` | `true` | Enable authenticated requests |
| `maxAge` | 86400 (24 hours) | Preflight response cache |
| `optionsSuccessStatus` | 200 | Legacy browser compatibility |

#### 6.4.5.2 Origin Validation Flow

```mermaid
flowchart TD
    subgraph CORSEntry["CORS Entry Point"]
        REQ([Request with Origin Header])
        ORIGIN{{"Origin Header<br/>Present?"}}
    end

    subgraph NullOriginHandling["Null Origin Handling"]
        NULLCHECK{{"Origin is<br/>null/undefined?"}}
        ALLOW_SAME["Allow Request<br/>Same-origin, Server-to-server"]
    end

    subgraph OriginValidation["Origin Validation"]
        PARSE["Parse CORS_ALLOWED_ORIGINS"]
        DEVCHECK{{"Development<br/>Mode?"}}
        MERGE["Merge with DEFAULT_DEV_ORIGINS"]
        INLIST{{"Origin in<br/>Allowed List?"}}
        LOCALHOST{{"Localhost Pattern<br/>Match?"}}
    end

    subgraph CORSResponse["CORS Response"]
        SETHDRS["Set CORS Headers"]
        PREFLIGHT{{"OPTIONS<br/>Request?"}}
        PREFLIGHTRESP["Return 200 with<br/>Preflight Headers"]
        CONTINUE([Continue Processing])
        DENY["CORS Error<br/>Origin Not Allowed"]
    end

    REQ --> ORIGIN
    ORIGIN -->|No| NULLCHECK
    ORIGIN -->|Yes| PARSE
    NULLCHECK -->|Yes| ALLOW_SAME
    NULLCHECK -->|No| PARSE
    ALLOW_SAME --> SETHDRS
    PARSE --> DEVCHECK
    DEVCHECK -->|Yes| MERGE
    DEVCHECK -->|No| INLIST
    MERGE --> INLIST
    INLIST -->|Yes| SETHDRS
    INLIST -->|No| LOCALHOST
    LOCALHOST -->|Yes| SETHDRS
    LOCALHOST -->|No| DENY
    SETHDRS --> PREFLIGHT
    PREFLIGHT -->|Yes| PREFLIGHTRESP
    PREFLIGHT -->|No| CONTINUE
```

#### 6.4.5.3 Default Development Origins

| Origin | Port | Purpose |
|--------|------|---------|
| `http://localhost:3000` | 3000 | React development server |
| `http://localhost:5173` | 5173 | Vite development server |
| `http://localhost:5174` | 5174 | Vite secondary port |
| `http://localhost:8080` | 8080 | Generic development |
| `http://127.0.0.1:3000` | 3000 | IP-based localhost |
| `http://127.0.0.1:5173` | 5173 | IP-based Vite |
| `http://127.0.0.1:5174` | 5174 | IP-based Vite secondary |
| `http://127.0.0.1:8080` | 8080 | IP-based generic |

---

### 6.4.6 Rate Limiting and DoS Protection

#### 6.4.6.1 Rate Limiter Profiles

| Profile | Window | Production Limit | Development Limit | Target Endpoints |
|---------|--------|------------------|-------------------|------------------|
| `generalLimiter` | 15 minutes | 100 requests | 1000 requests | Default API endpoints |
| `authLimiter` | 15 minutes | 5 requests | 50 requests | Authentication endpoints |
| `publicLimiter` | 1 minute | 30 requests | 300 requests | Health check endpoints |

#### 6.4.6.2 Rate Limit Decision Flow

```mermaid
flowchart TD
    subgraph RateLimitEntry["Rate Limit Entry Point"]
        REQ([Incoming Request])
        EXTRACT["Extract Client IP"]
    end

    subgraph SkipLogic["Skip Evaluation"]
        SKIPCHK{{"Skip Function<br/>Evaluation"}}
        HEALTH{{"Health Endpoint?<br/>/health, /healthz, /ready"}}
        LOCALHOST{{"Localhost in<br/>Development?"}}
        WHITELIST{{"IP in<br/>RATE_LIMIT_WHITELIST?"}}
    end

    subgraph ProfileSelection["Limiter Profile Selection"]
        PROFILE{{"Endpoint Type"}}
        AUTH["authLimiter<br/>5 req/15min (prod)"]
        PUBLIC["publicLimiter<br/>30 req/min (prod)"]
        GENERAL["generalLimiter<br/>100 req/15min (prod)"]
    end

    subgraph LimitCheck["Limit Enforcement"]
        CHECK{{"Within Limit?"}}
        INCR["Increment Counter"]
        HEADERS["Add RateLimit Headers"]
        PASS([Continue to Next Middleware])
    end

    subgraph RateLimitExceeded["Rate Limit Exceeded"]
        BLOCK["Block Request"]
        RESP429["HTTP 429 Response"]
    end

    REQ --> EXTRACT
    EXTRACT --> SKIPCHK
    SKIPCHK --> HEALTH
    HEALTH -->|Yes| PASS
    HEALTH -->|No| LOCALHOST
    LOCALHOST -->|Yes| PASS
    LOCALHOST -->|No| WHITELIST
    WHITELIST -->|Yes| PASS
    WHITELIST -->|No| PROFILE
    PROFILE -->|/auth/*| AUTH
    PROFILE -->|/health/*| PUBLIC
    PROFILE -->|Default| GENERAL
    AUTH --> CHECK
    PUBLIC --> CHECK
    GENERAL --> CHECK
    CHECK -->|Yes| INCR
    INCR --> HEADERS
    HEADERS --> PASS
    CHECK -->|No| BLOCK
    BLOCK --> RESP429
```

#### 6.4.6.3 Rate Limit Headers (IETF Draft-8)

| Header | Description | Example |
|--------|-------------|---------|
| `RateLimit-Limit` | Maximum requests allowed | `100` |
| `RateLimit-Remaining` | Requests remaining in window | `95` |
| `RateLimit-Reset` | Seconds until window resets | `900` |
| `Retry-After` | Seconds to wait (on 429) | `900` |

#### 6.4.6.4 Skip Logic Configuration

| Skip Condition | Check | Behavior |
|----------------|-------|----------|
| Health Endpoints | Path matches `/health`, `/healthz`, `/ready` | Always skip |
| Localhost (Dev) | IP is `127.0.0.1` or `::1` in development | Skip counting |
| Whitelisted IPs | IP in `RATE_LIMIT_WHITELIST` env var | Skip counting |

#### 6.4.6.5 Rate Limit Response (429)

| Field | Value | Description |
|-------|-------|-------------|
| `success` | `false` | Request failed |
| `message` | `"Too many requests"` | Human-readable message |
| `error` | `"RATE_LIMIT_EXCEEDED"` | Error code |
| `type` | `"general"` / `"auth"` / `"public"` | Limiter profile |
| `retryAfter` | `"See Retry-After header"` | Wait guidance |

---

### 6.4.7 Input Validation and Sanitization

#### 6.4.7.1 Validation Functions

| Function | Purpose | Key Options |
|----------|---------|-------------|
| `validateString` | String field validation | min/max length, XSS escape |
| `validateEmail` | Email format validation | normalization, format check |
| `validateInteger` | Numeric validation | min/max bounds, coercion |
| `validateBoolean` | Boolean validation | type coercion |
| `validateId` | ID format validation | uuid/mongodb/integer formats |

#### 6.4.7.2 Sanitization Functions

| Function | Purpose | Patterns Removed |
|----------|---------|------------------|
| `sanitizeString` | Trim and escape | Whitespace, HTML entities |
| `sanitizeHtml` | XSS prevention | Script tags, event handlers |
| `sanitizeArray` | Array processing | Applied recursively |

#### 6.4.7.3 XSS Pattern Removal (sanitizeHtml)

The `sanitizeHtml` function removes the following dangerous patterns:

| Pattern Category | Patterns Removed |
|------------------|------------------|
| Script Tags | `<script>`, `</script>`, script content |
| Event Handlers | `onclick`, `onerror`, `onload`, `onmouseover`, etc. |
| Protocol URLs | `javascript:`, `vbscript:`, `data:` |
| Dangerous Tags | `<iframe>`, `<object>`, `<embed>`, `<form>` |
| Form Elements | `<input>`, `<button>`, `<textarea>`, `<select>` |
| Meta Elements | `<link>`, `<meta>`, `<style>`, `<base>` |

#### 6.4.7.4 Input Validation Flow

```mermaid
flowchart TD
    subgraph ValidationEntry["Validation Entry Point"]
        REQ([Request with Body/Query/Params])
        CHAINS["Apply Validation Chains"]
    end

    subgraph ValidationChains["Validation Chain Types"]
        STRING["validateString"]
        EMAIL["validateEmail"]
        INT["validateInteger"]
        BOOL["validateBoolean"]
        ID["validateId"]
    end

    subgraph ValidationExecution["Validation Execution"]
        EXECUTE["validateRequest Middleware"]
        ERRORS{{"Validation<br/>Errors?"}}
    end

    subgraph ValidationFailure["Validation Failure"]
        ERR400["HTTP 400 Response"]
    end

    subgraph ValidationSuccess["Validation Success"]
        EXTRACT["Extract Validated Data"]
        ATTACH["Attach to req.validatedData"]
        SANITIZE["Apply Sanitization"]
        CONTINUE([Continue to Route Handler])
    end

    REQ --> CHAINS
    CHAINS --> STRING
    CHAINS --> EMAIL
    CHAINS --> INT
    CHAINS --> BOOL
    CHAINS --> ID
    STRING --> EXECUTE
    EMAIL --> EXECUTE
    INT --> EXECUTE
    BOOL --> EXECUTE
    ID --> EXECUTE
    EXECUTE --> ERRORS
    ERRORS -->|Yes| ERR400
    ERRORS -->|No| EXTRACT
    EXTRACT --> ATTACH
    ATTACH --> SANITIZE
    SANITIZE --> CONTINUE
```

---

### 6.4.8 Security-Conscious Error Handling

#### 6.4.8.1 Error Response Security Controls

| Environment | Behavior | Rationale |
|-------------|----------|-----------|
| Production | Generic messages, no stack traces | Prevents information leakage |
| Development | Full error details included | Enables debugging |
| All Environments | 5xx errors forced to generic 500 | Hides internal details |

#### 6.4.8.2 Error Classification Matrix

| Error Type | Detection Method | HTTP Status | Production Message |
|------------|------------------|-------------|-------------------|
| Validation Error | `err.array()` or `err.errors` exists | 400 | `"Validation failed"` |
| Rate Limit Error | Status 429 or `err.type === 'rate_limit'` | 429 | `"Too many requests"` |
| CORS Error | Message contains 'cors' | 403 | `"Cross-Origin Request Blocked"` |
| Operational Error | `err.isOperational === true` | Custom | `err.message` |
| HTTP Error | `err.status` defined | Mapped | Standard HTTP message |
| Internal Error | Default case | 500 | `"Internal Server Error"` |

#### 6.4.8.3 Security Measures in Error Handler

| Measure | Implementation | Purpose |
|---------|---------------|---------|
| Header Removal | Removes `X-Powered-By` | Prevents fingerprinting |
| Status Validation | Validates range 100-599 | Prevents invalid responses |
| Body Exclusion | Logs exclude request body | Prevents sensitive data logging |
| Stack Hiding | Production omits stack trace | Prevents code structure exposure |

#### 6.4.8.4 Error Logging Schema

| Field | Source | Security Note |
|-------|--------|---------------|
| `timestamp` | ISO 8601 | Chronological ordering |
| `error.name` | Error object | Error classification |
| `error.message` | Error object | Truncated in production |
| `error.stack` | Error object | Development only |
| `request.ip` | `req.ip` | Client identification |
| `request.userAgent` | Header | Client identification |
| `request.path` | `req.path` | Request context |
| `request.query` | `req.query` | Request context |
| `request.body` | **EXCLUDED** | Prevents sensitive data exposure |

---

### 6.4.9 Security Zone Architecture

#### 6.4.9.1 Security Zone Diagram

```mermaid
flowchart TB
    subgraph External["External Zone (Untrusted)"]
        CLIENT([Client Requests])
        PROXY["Reverse Proxy / Load Balancer"]
    end

    subgraph Perimeter["Perimeter Zone"]
        TRUST["Trust Proxy Configuration"]
        RATE["Rate Limiting<br/>DoS Protection"]
    end

    subgraph DMZ["DMZ Zone"]
        CORS["CORS Validation<br/>Origin Whitelist"]
        HELMET["Security Headers<br/>Response Hardening"]
    end

    subgraph Application["Application Zone"]
        BODY["Body Parsing<br/>Size Limits"]
        VALID["Input Validation<br/>XSS Sanitization"]
        ROUTES["API Routes<br/>Business Logic"]
    end

    subgraph Response["Response Zone"]
        ERROR["Error Handler<br/>Security-Conscious"]
        OUTPUT([Secured JSON Response])
    end

    CLIENT --> PROXY
    PROXY --> TRUST
    TRUST --> RATE
    RATE --> CORS
    CORS --> HELMET
    HELMET --> BODY
    BODY --> VALID
    VALID --> ROUTES
    ROUTES --> ERROR
    ERROR --> OUTPUT
```

#### 6.4.9.2 Zone Security Controls

| Zone | Security Controls | Failure Behavior |
|------|-------------------|------------------|
| **Perimeter** | Rate limiting, IP extraction | 429 Too Many Requests |
| **DMZ** | CORS validation, security headers | 403 CORS Error |
| **Application** | Body limits, input validation | 400 Validation Error |
| **Response** | Error sanitization, header cleanup | 500 Generic Error |

---

### 6.4.10 Security Control Matrix

#### 6.4.10.1 OWASP Top 10 Coverage

| OWASP Risk | Control Implementation | Status |
|------------|----------------------|--------|
| A01 Broken Access Control | Not applicable (no auth) | N/A |
| A02 Cryptographic Failures | TLS 1.2+, Modern ciphers | ✅ Implemented |
| A03 Injection | Input validation, sanitization | ✅ Implemented |
| A04 Insecure Design | Defense-in-depth middleware | ✅ Implemented |
| A05 Security Misconfiguration | Environment-aware config | ✅ Implemented |
| A06 Vulnerable Components | npm audit enforcement | ✅ Implemented |
| A07 Auth Failures | Not applicable (no auth) | N/A |
| A08 Software Integrity | Not applicable | N/A |
| A09 Logging Failures | Structured error logging | ✅ Implemented |
| A10 SSRF | Not applicable (no outbound) | N/A |

#### 6.4.10.2 Security Test Coverage

| Test Suite | File | Coverage Area |
|------------|------|---------------|
| CORS Tests | `tests/security/cors.test.js` | Origin validation, preflight |
| Header Tests | `tests/security/headers.test.js` | All Helmet headers |
| Rate Limit Tests | `tests/security/rateLimit.test.js` | Limits, 429, Draft-8 headers |
| Validation Tests | `tests/security/validation.test.js` | XSS, SQLi, type validation |

---

### 6.4.11 Environment Security Configuration

#### 6.4.11.1 Security Environment Variables

| Variable | Purpose | Production Value |
|----------|---------|------------------|
| `NODE_ENV` | Controls security strictness | `production` |
| `PORT` | HTTP port | `80` |
| `HTTPS_PORT` | HTTPS port | `443` |
| `SSL_KEY_PATH` | Private key location | `/etc/ssl/private/server.key` |
| `SSL_CERT_PATH` | Certificate location | `/etc/ssl/certs/server.crt` |
| `CORS_ALLOWED_ORIGINS` | Whitelist (comma-separated) | HTTPS origins only |
| `RATE_LIMIT_WINDOW_MS` | Window duration | `900000` (15 min) |
| `RATE_LIMIT_MAX` | Max requests per window | `100` |
| `RATE_LIMIT_WHITELIST` | Exempt IPs (comma-separated) | Trusted IPs |
| `TRUST_PROXY` | Proxy trust for IP | `true` (if behind proxy) |

#### 6.4.11.2 Production Security Checklist

| Requirement | Configuration | Verification |
|-------------|--------------|--------------|
| HTTPS Enabled | Valid SSL certificates | `openssl s_client` test |
| Production CORS | HTTPS origins only | No HTTP origins |
| Strict Rate Limits | 100 req/15 min default | Load testing |
| TLS 1.2+ | `minVersion: TLSv1.2` | `openssl` cipher test |
| Key Permissions | `600` on private key | `ls -la` verification |
| ENV Security | `.env` in `.gitignore` | Repository check |

---

### 6.4.12 Compliance and Standards

#### 6.4.12.1 Standards Compliance

| Standard | Compliance Status | Implementation |
|----------|------------------|----------------|
| OWASP Security Headers | ✅ Compliant | Helmet.js configuration |
| Mozilla TLS Guidelines | ✅ Intermediate Profile | SSL config with modern ciphers |
| IETF Draft-8 RateLimit | ✅ Compliant | express-rate-limit headers |
| 12-Factor App (Config) | ✅ Compliant | Environment variables |

#### 6.4.12.2 Security Testing Results

| Metric | Target | Achieved |
|--------|--------|----------|
| Security Test Pass Rate | 100% | ✅ 140/140 tests |
| npm Audit Vulnerabilities | 0 | ✅ 0 vulnerabilities |
| OWASP Headers Present | All | ✅ Verified via curl |
| TLS Configuration | 1.2+ | ✅ Validated via openssl |

---

### 6.4.13 Limitations and Future Considerations

#### 6.4.13.1 Known Limitations

| Limitation | Impact | Mitigation |
|------------|--------|------------|
| In-Memory Rate Limiting | Counters reset on restart | Single-instance only |
| No Distributed Rate Limiting | Not suitable for clusters | External store required |
| No Authentication | No user identification | Out of scope for test project |
| No Authorization | No resource protection | Out of scope for test project |

#### 6.4.13.2 Future-Ready Design Elements

| Element | Current State | Future Use |
|---------|--------------|------------|
| Authorization header in CORS | Allowed but unused | Authentication integration |
| authLimiter profile | Configured, not applied | Auth endpoint protection |
| Operational error support | Error handler ready | Custom auth errors |

---

#### References

- `src/index.js` - Main application entry point, middleware stack ordering
- `src/config/helmet.config.js` - Helmet security headers configuration
- `src/config/ssl.config.js` - TLS/SSL configuration, cipher suites
- `src/config/cors.config.js` - CORS configuration, origin validation
- `src/config/rateLimit.config.js` - Rate limiting profiles
- `src/middleware/validator.js` - Input validation and XSS sanitization
- `src/middleware/errorHandler.js` - Security-conscious error handling
- `tests/security/` - Security test suites (cors, headers, rateLimit, validation)
- `.env.example` - Security environment configuration template
- Technical Specification Section 4.2 - Security Middleware Flows
- Technical Specification Section 4.3 - Error Handling Flows
- Technical Specification Section 4.5 - TLS/HTTPS Configuration Flow
- Technical Specification Section 5.2 - Component Details
- Technical Specification Section 5.3 - Technical Decisions
- Technical Specification Section 5.4 - Cross-Cutting Concerns

## 6.5 Monitoring and Observability

### 6.5.1 Applicability Assessment

#### 6.5.1.1 Monitoring Scope Determination

**Detailed Monitoring Architecture is not applicable for this system.**

The Secure Express API is a test project for Backprop integration, not a production enterprise system requiring comprehensive monitoring infrastructure. However, the system implements **basic monitoring practices** suitable for container orchestration environments and development/testing scenarios.

#### Project Context Confirmation

| Aspect | Current Implementation | Enterprise Alternative |
|--------|----------------------|------------------------|
| **Project Purpose** | Backprop integration test harness | Production service |
| **Deployment Model** | Single-instance demonstration | Multi-instance with APM |
| **Monitoring Needs** | Basic health checks and logging | Full observability stack |
| **Incident Response** | Manual troubleshooting | Automated alerting |

> **Important Note**: This system is clearly marked as a test project and not intended for production use. The monitoring capabilities documented here are intentionally lightweight and focused on the essentials needed for container orchestration and development workflows.

#### 6.5.1.2 What Is Implemented vs. What Is Not

#### Implemented Monitoring Capabilities

| Capability | Implementation | Purpose |
|------------|---------------|---------|
| Health Check Endpoints | Four dedicated endpoints | Container orchestration |
| Structured Error Logging | JSON-formatted console output | Debugging and diagnostics |
| Rate Limit Headers | IETF Draft-8 standard headers | Client-side observability |
| Graceful Shutdown | Signal handlers with logging | Clean termination |
| Startup Logging | Configuration summary output | Deployment verification |

#### Not Implemented (Out of Scope)

| Capability | Status | Rationale |
|------------|--------|-----------|
| Metrics Collection (Prometheus/StatsD) | Not Implemented | Test project - beyond scope |
| Log Aggregation (ELK/Splunk) | Not Implemented | Console output only |
| Distributed Tracing (Jaeger/Zipkin) | Not Implemented | Single service - no distribution |
| Alert Management (PagerDuty/OpsGenie) | Not Implemented | Not production system |
| APM Integration (Datadog/New Relic) | Not Implemented | Test project context |
| Custom Dashboards | Not Implemented | Not production system |

---

### 6.5.2 Health Check Architecture

#### 6.5.2.1 Health Endpoint Overview

The system provides four dedicated health check endpoints designed for container orchestration integration and operational verification:

```mermaid
flowchart TB
    subgraph HealthEndpoints[Health Check Endpoints]
        direction TB
        BASIC["/api/health<br/>Basic Status"]
        READY["/api/health/ready<br/>Readiness Probe"]
        LIVE["/api/health/live<br/>Liveness Probe"]
        INFO["/api/health/info<br/>Runtime Metadata"]
    end

    subgraph Consumers[Monitoring Consumers]
        K8S[Kubernetes<br/>Orchestrator]
        LB[Load Balancer<br/>Health Checks]
        OPS[Operations<br/>Manual Checks]
        CI[CI/CD<br/>Pipelines]
    end

    subgraph ResponseTypes[Response Categories]
        STATUS[Status Information]
        CHECKS[Subsystem Checks]
        META[Runtime Metadata]
    end

    K8S --> LIVE
    K8S --> READY
    LB --> BASIC
    OPS --> INFO
    CI --> READY
    
    BASIC --> STATUS
    READY --> CHECKS
    LIVE --> STATUS
    INFO --> META
```

#### 6.5.2.2 Health Endpoint Specifications

| Endpoint | HTTP Method | Success Status | Failure Status | Purpose |
|----------|-------------|----------------|----------------|---------|
| `/api/health` | GET | 200 | N/A | Quick status verification |
| `/api/health/ready` | GET | 200 | 503 | Traffic routing decisions |
| `/api/health/live` | GET | 200 | N/A | Container restart triggers |
| `/api/health/info` | GET | 200 | N/A | Build/runtime metadata |

#### 6.5.2.3 Health Response Schemas

#### Basic Health Response (`/api/health`)

| Field | Type | Description |
|-------|------|-------------|
| `status` | string | Always `"healthy"` |
| `timestamp` | ISO 8601 | Current server timestamp |

#### Readiness Response (`/api/health/ready`)

| Field | Type | Description |
|-------|------|-------------|
| `status` | string | `"ready"` or `"not_ready"` |
| `timestamp` | ISO 8601 | Current server timestamp |
| `checks` | object | Subsystem check results |
| `checks.server` | string | Server status (`"ok"`) |

#### Liveness Response (`/api/health/live`)

| Field | Type | Description |
|-------|------|-------------|
| `status` | string | Always `"alive"` |
| `timestamp` | ISO 8601 | Current server timestamp |
| `uptime` | number | Process uptime in seconds |

#### Info Response (`/api/health/info`)

| Field | Type | Description |
|-------|------|-------------|
| `status` | string | Always `"ok"` |
| `version` | string | Application version from `package.json` |
| `environment` | string | Current `NODE_ENV` value |
| `uptime` | number | Process uptime in seconds |
| `nodeVersion` | string | Node.js runtime version |

#### 6.5.2.4 Health Check Extensibility

The readiness endpoint is designed to be extensible for future subsystem checks:

```mermaid
flowchart TD
    subgraph ReadinessEntry[Readiness Check Entry]
        REQ([GET /api/health/ready])
        INIT[Initialize Checks Object]
    end

    subgraph CurrentChecks[Current Implementation]
        SERVER[Server Check: ok]
    end

    subgraph FutureChecks[Future Extension Points]
        DB[Database Connection Check]
        CACHE[Cache Connection Check]
        EXT[External API Check]
    end

    subgraph Aggregation[Result Aggregation]
        EVAL{{All Checks Pass?}}
        SUCCESS[HTTP 200<br/>status: ready]
        FAILURE[HTTP 503<br/>status: not_ready]
    end

    REQ --> INIT
    INIT --> SERVER
    SERVER -.-> DB
    SERVER -.-> CACHE
    SERVER -.-> EXT
    DB -.-> EVAL
    CACHE -.-> EVAL
    EXT -.-> EVAL
    SERVER --> EVAL
    EVAL -->|Yes| SUCCESS
    EVAL -->|No| FAILURE
```

The `src/routes/health.routes.js` implementation includes commented extension points for adding database, cache, and external service checks when the system evolves beyond its current test project scope.

---

### 6.5.3 Kubernetes Integration

#### 6.5.3.1 Container Orchestration Probe Configuration

The health endpoints are designed for Kubernetes liveness and readiness probe integration:

| Probe Type | Endpoint | Recommended Interval | Initial Delay | Timeout |
|------------|----------|---------------------|---------------|---------|
| Liveness | `/api/health/live` | 10 seconds | 15 seconds | 5 seconds |
| Readiness | `/api/health/ready` | 5 seconds | 5 seconds | 3 seconds |

#### 6.5.3.2 Kubernetes Probe Sequence

```mermaid
sequenceDiagram
    participant K8s as Kubernetes<br/>Controller
    participant Pod as API Pod
    participant Health as Health Routes

    Note over K8s,Health: Initial Startup Phase
    K8s->>Pod: Create Pod
    Pod->>Health: Initialize Express App
    Health-->>Pod: Server Ready

    Note over K8s,Health: Continuous Monitoring
    
    loop Liveness Probe (Every 10s)
        K8s->>Health: GET /api/health/live
        alt Server Responsive
            Health-->>K8s: 200 {status: alive, uptime: n}
        else Server Unresponsive
            Health--xK8s: No Response / Timeout
            K8s->>Pod: Restart Container
        end
    end

    loop Readiness Probe (Every 5s)
        K8s->>Health: GET /api/health/ready
        alt All Checks Pass
            Health-->>K8s: 200 {status: ready}
            K8s->>K8s: Route Traffic to Pod
        else Subsystem Degraded
            Health-->>K8s: 503 {status: not_ready}
            K8s->>K8s: Remove Pod from Service
        end
    end
```

#### 6.5.3.3 Example Kubernetes Manifest Configuration

For reference, the following probe configuration aligns with the health endpoint design:

| Configuration Key | Liveness Value | Readiness Value |
|-------------------|----------------|-----------------|
| `httpGet.path` | `/api/health/live` | `/api/health/ready` |
| `httpGet.port` | 3000 | 3000 |
| `initialDelaySeconds` | 15 | 5 |
| `periodSeconds` | 10 | 5 |
| `timeoutSeconds` | 5 | 3 |
| `failureThreshold` | 3 | 3 |
| `successThreshold` | 1 | 1 |

---

### 6.5.4 Logging Strategy

#### 6.5.4.1 Current Logging Implementation

The system implements structured console-based logging appropriate for containerized deployments where logs are collected by the orchestration platform:

| Log Category | Mechanism | Output Format | Destination |
|--------------|-----------|---------------|-------------|
| Error Logs | `console.error` | JSON structured | stderr |
| Startup Logs | `console.log` | Plain text formatted | stdout |
| Shutdown Logs | `console.log` | Plain text formatted | stdout |

#### 6.5.4.2 Error Logging Architecture

```mermaid
flowchart TD
    subgraph ErrorSources[Error Entry Points]
        VAL[Validation Errors]
        RATE[Rate Limit Errors]
        CORS[CORS Errors]
        ROUTE[Route Errors]
        UNCAUGHT[Uncaught Exceptions]
    end

    subgraph ErrorHandler[Central Error Handler]
        LOG[logError Function]
        BUILD[Build Log Object]
        OUTPUT[console.error JSON]
    end

    subgraph LogStructure[Log Content]
        TS[Timestamp ISO 8601]
        ERR[Error Details]
        REQ[Request Metadata]
    end

    subgraph Security[Security Controls]
        NOBODY[Exclude Request Body]
        NOSTACK[Hide Stack in Production]
    end

    VAL --> LOG
    RATE --> LOG
    CORS --> LOG
    ROUTE --> LOG
    UNCAUGHT --> LOG
    
    LOG --> BUILD
    BUILD --> TS
    BUILD --> ERR
    BUILD --> REQ
    
    BUILD --> NOBODY
    BUILD --> NOSTACK
    
    NOBODY --> OUTPUT
    NOSTACK --> OUTPUT
```

#### 6.5.4.3 Error Log Schema

The error logging system captures comprehensive diagnostic information while maintaining security:

#### Error Object Fields

| Field | Source | Description |
|-------|--------|-------------|
| `timestamp` | `new Date().toISOString()` | ISO 8601 timestamp |
| `error.name` | `err.name` | Error type identifier |
| `error.message` | `err.message` | Error description |
| `error.stack` | `err.stack` | Stack trace (dev only) |
| `error.code` | `err.code` | Application error code |
| `error.status` | `err.status` | HTTP status code |

#### Request Metadata Fields

| Field | Source | Description |
|-------|--------|-------------|
| `request.method` | `req.method` | HTTP method |
| `request.url` | `req.originalUrl` | Full request URL |
| `request.path` | `req.path` | URL path component |
| `request.query` | `req.query` | Query parameters |
| `request.ip` | `req.ip` | Client IP address |
| `request.userAgent` | `req.headers['user-agent']` | Client identifier |
| `request.contentType` | `req.headers['content-type']` | Request content type |
| `request.origin` | `req.headers.origin` | Request origin |

#### 6.5.4.4 Security Controls in Logging

| Control | Implementation | Purpose |
|---------|---------------|---------|
| Body Exclusion | Request body never logged | Prevent sensitive data exposure |
| Stack Hiding | Stack traces hidden in production | Prevent code structure leakage |
| Error Sanitization | Generic messages for 5xx errors | Prevent internal detail exposure |

#### 6.5.4.5 Startup Logging

The application logs a comprehensive configuration summary at startup:

| Log Section | Content |
|-------------|---------|
| Header | Application name, version |
| Server Configuration | Environment, ports, proxy status |
| Security Features | Enabled/disabled status for each feature |
| Feature Icons | Visual indicators (✓/✗) for feature status |

---

### 6.5.5 Rate Limit Observability

#### 6.5.5.1 Rate Limit Headers

The system exposes rate limiting state through IETF Draft-8 standard headers, enabling client-side monitoring and adaptive behavior:

| Header | Description | Example Value |
|--------|-------------|---------------|
| `RateLimit-Limit` | Maximum requests per window | `100` |
| `RateLimit-Remaining` | Requests remaining in window | `95` |
| `RateLimit-Reset` | Seconds until window resets | `900` |
| `Retry-After` | Wait time (on 429 response) | `900` |

#### 6.5.5.2 Rate Limit Response Structure

When rate limits are exceeded, clients receive detailed information for observability:

| Field | Type | Description |
|-------|------|-------------|
| `success` | boolean | Always `false` |
| `message` | string | Human-readable message |
| `error` | string | `"RATE_LIMIT_EXCEEDED"` |
| `type` | string | Limiter profile name |
| `retryAfter` | number | Seconds until retry allowed |
| `limit` | number | Maximum requests allowed |
| `remaining` | number | Requests remaining (0) |
| `resetTime` | ISO 8601 | Window reset timestamp |

#### 6.5.5.3 Rate Limit Monitoring Flow

```mermaid
flowchart TD
    subgraph ClientRequest[Client Request]
        REQ([API Request])
        EXTRACT[Extract Client IP]
    end

    subgraph RateLimitCheck[Rate Limit Processing]
        CHECK{{Within Limit?}}
        INCR[Increment Counter]
        BLOCK[Block Request]
    end

    subgraph HeaderGeneration[Response Headers]
        LIMIT[RateLimit-Limit Header]
        REMAIN[RateLimit-Remaining Header]
        RESET[RateLimit-Reset Header]
        RETRY[Retry-After Header]
    end

    subgraph Responses[Response Types]
        OK[HTTP 200/201<br/>Normal Response]
        DENIED[HTTP 429<br/>Rate Limited]
    end

    REQ --> EXTRACT
    EXTRACT --> CHECK
    CHECK -->|Yes| INCR
    CHECK -->|No| BLOCK
    INCR --> LIMIT
    INCR --> REMAIN
    INCR --> RESET
    LIMIT --> OK
    REMAIN --> OK
    RESET --> OK
    BLOCK --> RETRY
    RETRY --> DENIED
```

---

### 6.5.6 SLA Targets and Performance Metrics

#### 6.5.6.1 Response Time Budget

The system defines target response times for each processing layer:

| Component | Target Time | Critical Path |
|-----------|-------------|---------------|
| Trust Proxy | < 1ms | Yes |
| Rate Limit Check | < 5ms | Yes |
| CORS Validation | < 5ms | Yes |
| Security Headers | < 1ms | Yes |
| Body Parsing | < 2ms | Yes |
| Input Validation | < 10ms | Yes |
| Route Handling | < 20ms | Varies |
| Error Response | < 5ms | Yes |
| **Total Target** | **< 50ms** | — |

#### 6.5.6.2 Performance Budget Visualization

```mermaid
gantt
    title Request Processing Time Budget (Target: < 50ms)
    dateFormat X
    axisFormat %L ms

    section Security Layer
    Trust Proxy           :0, 1
    Rate Limit Check      :1, 5
    CORS Validation       :6, 5
    Security Headers      :11, 1

    section Parsing Layer
    JSON Body Parse       :12, 2
    URL Decode            :14, 1

    section Validation
    Input Validation      :15, 10

    section Application
    Route Matching        :25, 1
    Handler Execution     :26, 19

    section Response
    Error Handling        :45, 5
```

#### 6.5.6.3 System Constraints

| Constraint | Value | Monitoring Relevance |
|------------|-------|---------------------|
| JSON Body Limit | 100KB | Request size tracking |
| Rate Limit (General) | 100 req/15min | Traffic monitoring |
| Rate Limit (Auth) | 5 req/15min | Security monitoring |
| Rate Limit (Public) | 30 req/min | Health check traffic |
| TLS Handshake | < 500ms | Initial connection only |

#### 6.5.6.4 Health Endpoint SLA

| Endpoint | Target Response | Rate Limit |
|----------|-----------------|------------|
| `/api/health` | < 10ms | 30 req/min |
| `/api/health/ready` | < 10ms | 30 req/min |
| `/api/health/live` | < 10ms | 30 req/min |
| `/api/health/info` | < 10ms | 30 req/min |

---

### 6.5.7 Graceful Shutdown Observability

#### 6.5.7.1 Signal Handling

The system handles process signals with appropriate logging for operational visibility:

| Signal | Trigger | Behavior |
|--------|---------|----------|
| `SIGTERM` | Container orchestration | Clean shutdown sequence |
| `SIGINT` | User interrupt (Ctrl+C) | Clean shutdown sequence |
| `uncaughtException` | Unhandled error | Log then shutdown |
| `unhandledRejection` | Unhandled promise | Log, allow recovery |

#### 6.5.7.2 Shutdown Sequence Flow

```mermaid
flowchart TD
    subgraph SignalReception[Signal Reception]
        SIG([SIGTERM or SIGINT])
        LOG_START[Log: Shutdown Initiated]
    end

    subgraph HTTPSShutdown[HTTPS Server Shutdown]
        HTTPS_CHECK{{HTTPS Server<br/>Running?}}
        CLOSE_HTTPS[Close HTTPS Server]
        DRAIN_HTTPS[Drain HTTPS Connections]
        LOG_HTTPS[Log: HTTPS Closed]
    end

    subgraph HTTPShutdown[HTTP Server Shutdown]
        CLOSE_HTTP[Close HTTP Server]
        DRAIN_HTTP[Drain HTTP Connections]
        LOG_HTTP[Log: HTTP Closed]
    end

    subgraph Termination[Process Exit]
        LOG_COMPLETE[Log: Shutdown Complete]
        EXIT_0([Exit Code 0])
    end

    SIG --> LOG_START
    LOG_START --> HTTPS_CHECK
    HTTPS_CHECK -->|Yes| CLOSE_HTTPS
    HTTPS_CHECK -->|No| CLOSE_HTTP
    CLOSE_HTTPS --> DRAIN_HTTPS
    DRAIN_HTTPS --> LOG_HTTPS
    LOG_HTTPS --> CLOSE_HTTP
    CLOSE_HTTP --> DRAIN_HTTP
    DRAIN_HTTP --> LOG_HTTP
    LOG_HTTP --> LOG_COMPLETE
    LOG_COMPLETE --> EXIT_0
```

#### 6.5.7.3 Shutdown Logging Events

| Event | Log Level | Message Pattern |
|-------|-----------|-----------------|
| Shutdown Started | INFO | "Shutdown initiated" |
| HTTPS Closed | INFO | "HTTPS server closed" |
| HTTP Closed | INFO | "HTTP server closed" |
| Shutdown Complete | INFO | "Shutdown complete" |

---

### 6.5.8 Basic Monitoring Practices

#### 6.5.8.1 Recommended Monitoring Approach

For this test project, the following basic monitoring practices are appropriate:

| Practice | Implementation | Responsibility |
|----------|---------------|----------------|
| Health Probes | Kubernetes liveness/readiness | Container orchestrator |
| Log Collection | Container stdout/stderr capture | Platform log driver |
| Uptime Monitoring | External health check polling | Operations team |
| Error Tracking | Console error log inspection | Development team |

#### 6.5.8.2 Monitoring Architecture Overview

```mermaid
flowchart TB
    subgraph SecureExpressAPI[Secure Express API]
        APP[Express Application]
        HEALTH[Health Endpoints]
        LOGS[Console Logging]
    end

    subgraph ContainerPlatform[Container Platform]
        K8S[Kubernetes]
        DOCKER[Container Runtime]
        LOGDRIVER[Log Driver]
    end

    subgraph BasicMonitoring[Basic Monitoring]
        PROBES[Health Probes]
        STDOUT[Stdout/Stderr Collection]
        MANUAL[Manual Inspection]
    end

    APP --> HEALTH
    APP --> LOGS
    HEALTH --> K8S
    LOGS --> DOCKER
    K8S --> PROBES
    DOCKER --> LOGDRIVER
    LOGDRIVER --> STDOUT
    STDOUT --> MANUAL
```

#### 6.5.8.3 Monitoring Checklist for Test Environments

| Checkpoint | Verification Method | Expected Result |
|------------|--------------------|-----------------| 
| Server Running | `GET /api/health` | 200 status, healthy |
| Ready for Traffic | `GET /api/health/ready` | 200 status, ready |
| Process Alive | `GET /api/health/live` | 200 status, alive |
| Version Deployed | `GET /api/health/info` | Correct version |
| Logs Accessible | Container log inspection | JSON error logs visible |

---

### 6.5.9 Future Evolution Considerations

#### 6.5.9.1 Production Monitoring Evolution Path

Should this system evolve beyond its test project scope, the following monitoring capabilities would be recommended:

| Capability | Recommended Solution | Integration Point |
|------------|---------------------|-------------------|
| Metrics Collection | Prometheus + prom-client | Custom middleware |
| Log Aggregation | ELK Stack or Loki | Container log driver |
| Distributed Tracing | Jaeger or Zipkin | OpenTelemetry SDK |
| APM Integration | Datadog or New Relic | Application agent |
| Alerting | PagerDuty or OpsGenie | Prometheus Alertmanager |

#### 6.5.9.2 Metrics Extension Points

The current architecture supports future metrics collection through:

| Extension Point | Current State | Future Enhancement |
|-----------------|--------------|-------------------|
| Request Duration | Not tracked | Histogram metric |
| Request Counter | Not tracked | Counter by endpoint |
| Error Counter | Console logged | Counter by type |
| Rate Limit Hits | Header exposed | Gauge metric |
| Active Connections | Not tracked | Gauge metric |

#### 6.5.9.3 Observability Maturity Model

| Level | Capabilities | Current State |
|-------|-------------|---------------|
| Level 0 | No monitoring | ❌ Not applicable |
| **Level 1** | **Health checks, basic logging** | **✅ Current state** |
| Level 2 | Metrics, structured logging | Future enhancement |
| Level 3 | Distributed tracing, APM | Production requirement |
| Level 4 | AIOps, predictive monitoring | Enterprise scale |

---

### 6.5.10 Summary

#### 6.5.10.1 Key Findings

The Secure Express API implements **basic monitoring practices** appropriate for its role as a test project for Backprop integration:

| Category | Implementation Status | Notes |
|----------|----------------------|-------|
| Health Checks | ✅ Fully Implemented | Four endpoints, K8s-ready |
| Error Logging | ✅ Fully Implemented | Structured JSON, security-aware |
| Rate Limit Observability | ✅ Fully Implemented | Draft-8 headers |
| Graceful Shutdown | ✅ Fully Implemented | Signal handling with logging |
| Startup Logging | ✅ Fully Implemented | Configuration summary |
| Advanced Monitoring | ❌ Not Applicable | Beyond test project scope |

#### 6.5.10.2 Monitoring Capability Matrix

| Capability | Available | Source |
|------------|-----------|--------|
| Basic Health Check | ✅ | `/api/health` |
| Readiness Probe | ✅ | `/api/health/ready` |
| Liveness Probe | ✅ | `/api/health/live` |
| Runtime Metadata | ✅ | `/api/health/info` |
| Error Logging | ✅ | `errorHandler.js` |
| Rate Limit Status | ✅ | HTTP headers |
| Shutdown Events | ✅ | `src/index.js` |
| Metrics Export | ❌ | Not implemented |
| Distributed Tracing | ❌ | Not applicable |
| Alerting | ❌ | Not applicable |

#### 6.5.10.3 Conclusion

This monitoring documentation reflects the appropriate scope for a security middleware demonstration project. The implemented health checks, structured logging, and rate limit observability provide sufficient visibility for development, testing, and container orchestration scenarios without the overhead of enterprise monitoring infrastructure.

---

### 6.5.11 References

#### Source Files Referenced

- `src/routes/health.routes.js` - Health check endpoint implementations
- `src/middleware/errorHandler.js` - Centralized error handling and logging
- `src/index.js` - Server initialization, graceful shutdown, startup logging
- `src/middleware/rateLimiter.js` - Rate limiting middleware with metrics headers
- `src/config/rateLimit.config.js` - Rate limit configuration and skip logic
- `.env.example` - Environment configuration options
- `package.json` - Dependencies and versions

#### Technical Specification Sections Referenced

- Section 1.2 System Overview - Project context and capabilities
- Section 4.3 Error Handling Flows - Error processing and logging flows
- Section 4.8 Timing and SLA Considerations - Performance budgets and targets
- Section 5.4 Cross-Cutting Concerns - Monitoring, logging, error handling patterns
- Section 6.1 Core Services Architecture - Single-instance architecture context
- Section 6.4 Security Architecture - Security-conscious error handling

#### External Standards Referenced

- IETF Draft-8 RateLimit Headers specification
- Kubernetes probe configuration best practices
- ISO 8601 timestamp format standard

## 6.6 Testing Strategy

### 6.6.1 Overview

#### 6.6.1.1 Testing Scope and Applicability

The Secure Express API is a **test project for Backprop integration**, not a production system. This context fundamentally shapes the testing strategy, focusing on security middleware validation rather than comprehensive enterprise-level testing.

> **Important Note**: This documentation describes a testing strategy appropriate for a security middleware demonstration project. Certain testing types commonly found in production systems (E2E testing, performance testing, browser automation) are intentionally not applicable.

| Testing Type | Applicability | Rationale |
|--------------|---------------|-----------|
| Unit Testing | ✅ **Applicable** | Core security middleware testing |
| Integration Testing | ✅ **Applicable** | HTTP endpoint and middleware chain testing |
| Security Testing | ✅ **Applicable** | Primary focus of this project |
| End-to-End Testing | ❌ **Not Applicable** | API-only system, no UI |
| Performance Testing | ❌ **Not Applicable** | Beyond test project scope |
| Browser Testing | ❌ **Not Applicable** | No frontend components |
| Database Testing | ❌ **Not Applicable** | No database integration |

#### 6.6.1.2 Testing Philosophy

The testing approach follows a **security-first integration testing** philosophy where security middleware components are tested through actual HTTP requests, validating real-world behavior rather than isolated unit functionality.

```mermaid
flowchart TB
    subgraph TestingPhilosophy["Testing Philosophy"]
        direction TB
        FOCUS["Security-First<br/>Integration Testing"]
        REAL["Real HTTP Requests<br/>via Supertest"]
        MIDDLEWARE["Middleware Chain<br/>Validation"]
        HEADERS["Response Header<br/>Verification"]
    end
    
    subgraph TestTargets["Primary Test Targets"]
        CORS["CORS Policy<br/>Enforcement"]
        SEC["Security Headers<br/>(Helmet.js)"]
        RATE["Rate Limiting<br/>Behavior"]
        VAL["Input Validation<br/>& Sanitization"]
    end
    
    FOCUS --> REAL
    REAL --> MIDDLEWARE
    MIDDLEWARE --> HEADERS
    
    MIDDLEWARE --> CORS
    MIDDLEWARE --> SEC
    MIDDLEWARE --> RATE
    MIDDLEWARE --> VAL
```

---

### 6.6.2 Testing Approach

#### 6.6.2.1 Unit Testing

#### Testing Frameworks and Tools

| Tool | Version | Purpose | Installation |
|------|---------|---------|-------------|
| Jest | ^29.7.0 | Primary test framework | `npm install --save-dev jest` |
| Supertest | ^7.0.0 | HTTP assertion library | `npm install --save-dev supertest` |
| Node.js | >=20.0.0 | Runtime environment | System requirement |

#### Jest Configuration

The testing framework is configured in `jest.config.js` to support ES Modules and server-side testing:

| Setting | Value | Purpose |
|---------|-------|---------|
| `testEnvironment` | `'node'` | Server-side testing context |
| `transform` | `{}` | No transforms needed (native ESM) |
| `testMatch` | `['**/tests/**/*.test.js', '**/__tests__/**/*.js']` | Test file discovery patterns |
| `moduleFileExtensions` | `['js', 'mjs', 'json']` | Supported module types |
| `verbose` | `true` | Detailed test output |
| `testTimeout` | `10000` (10s) | Extended timeout for HTTP operations |
| `forceExit` | `true` | Clean test termination |
| `detectOpenHandles` | `true` | Resource leak detection |

#### ESM Testing Requirements

The project uses ES Modules, requiring special configuration for Jest:

| Requirement | Solution |
|-------------|----------|
| ES Modules Support | `NODE_OPTIONS='--experimental-vm-modules'` flag |
| Test Isolation | `forceExit: true` configuration |
| Async Handling | `detectOpenHandles: true` |

**npm Scripts for Testing:**

| Script | Command | Purpose |
|--------|---------|---------|
| `test` | `NODE_OPTIONS='--experimental-vm-modules' jest` | Execute all tests |
| `test:security` | `NODE_OPTIONS='--experimental-vm-modules' jest tests/security` | Security-focused tests only |

#### 6.6.2.2 Test Organization Structure

The project follows a domain-organized test structure within a dedicated `tests/` directory:

```
tests/
└── security/                    # Security regression test suite
    ├── cors.test.js             # CORS policy validation (16+ assertions)
    ├── headers.test.js          # Security headers tests (18+ assertions)
    ├── rateLimit.test.js        # Rate limiting tests (25+ assertions)
    └── validation.test.js       # Input validation tests (80+ assertions)
```

| Test File | Coverage Domain | Test Count |
|-----------|-----------------|------------|
| `cors.test.js` | CORS middleware, origin validation, preflight | Multiple assertions |
| `headers.test.js` | Helmet.js security headers, CSP | Multiple assertions |
| `rateLimit.test.js` | Rate limiting, 429 responses, headers | Multiple assertions |
| `validation.test.js` | Input validation, XSS sanitization, SQLi | Multiple assertions |

#### 6.6.2.3 Mocking Strategy

The project uses a **minimal mocking approach** that prioritizes testing real middleware behavior:

| Strategy | Usage | Description |
|----------|-------|-------------|
| No Mocks | Primary approach | Test real middleware with actual HTTP requests |
| Fixture Apps | Isolated middleware testing | Create dedicated Express instances per test |
| Real App Import | Integration testing | Import main application for full-stack tests |

#### Fixture App Pattern

For isolated middleware testing, dedicated Express instances are created:

```mermaid
flowchart LR
    subgraph FixturePattern["Fixture App Pattern"]
        CREATE["createTestApp()"]
        EXPRESS["Fresh Express<br/>Instance"]
        MIDDLEWARE["Target<br/>Middleware"]
        ROUTE["Test<br/>Route"]
    end
    
    subgraph TestExecution["Test Execution"]
        SUPERTEST["Supertest<br/>Request"]
        ASSERTION["Jest<br/>Assertions"]
    end
    
    CREATE --> EXPRESS
    EXPRESS --> MIDDLEWARE
    MIDDLEWARE --> ROUTE
    ROUTE --> SUPERTEST
    SUPERTEST --> ASSERTION
```

**Pattern Characteristics:**
- Each test file creates its own Express instance
- Middleware under test is applied in isolation
- Test routes return predictable responses
- No state shared between test files

#### 6.6.2.4 Code Coverage Configuration

| Setting | Value | Description |
|---------|-------|-------------|
| `collectCoverageFrom` | `['src/**/*.js', '!src/index.js']` | Coverage targets |
| Excluded | `src/index.js` | Server startup logic |
| Excluded | `/node_modules/`, `/dist/` | External dependencies |

#### 6.6.2.5 Test Naming Conventions

Tests follow descriptive naming patterns with JSDoc-style documentation:

| Pattern | Example |
|---------|---------|
| Positive behavior | `'should include Content-Security-Policy header'` |
| Negative behavior | `'should NOT include X-Powered-By header'` |
| Conditional behavior | `'should allow requests under the rate limit'` |
| Error handling | `'should reject request with missing required fields'` |
| Boundary testing | `'should return 429 when limit is exceeded'` |

#### 6.6.2.6 Test Data Management

| Strategy | Implementation | Use Case |
|----------|---------------|----------|
| Constants | Origin URLs, test endpoints | CORS testing |
| Inline Data | Request bodies, headers | Validation testing |
| Factory Functions | `createTestApp()` patterns | Middleware isolation |
| No External Fixtures | All data in test files | Simplicity, portability |

---

### 6.6.3 Integration Testing

#### 6.6.3.1 Service Integration Test Approach

Integration tests validate the complete middleware pipeline through HTTP requests:

```mermaid
flowchart TD
    subgraph IntegrationTestFlow["Integration Test Flow"]
        TEST["Test Case"]
        SUPERTEST["Supertest<br/>HTTP Client"]
        APP["Express<br/>Application"]
        MIDDLEWARE["Middleware<br/>Pipeline"]
        ROUTE["Route<br/>Handler"]
        RESPONSE["HTTP<br/>Response"]
        ASSERT["Jest<br/>Assertions"]
    end
    
    TEST --> SUPERTEST
    SUPERTEST --> APP
    APP --> MIDDLEWARE
    MIDDLEWARE --> ROUTE
    ROUTE --> RESPONSE
    RESPONSE --> ASSERT
    ASSERT --> TEST
```

#### 6.6.3.2 API Testing Strategy

#### Security Headers Testing

| Test Category | Verification Points |
|---------------|---------------------|
| Content-Security-Policy | Presence, `default-src 'self'` directive |
| X-Frame-Options | `SAMEORIGIN` value |
| X-Content-Type-Options | `nosniff` value |
| Strict-Transport-Security | `max-age`, `includeSubDomains` |
| Referrer-Policy | `no-referrer` value |
| X-Powered-By | **Absence** verification |

#### CORS Testing

| Test Category | Verification Points |
|---------------|---------------------|
| Allowed Origins | Correct `access-control-allow-origin` header |
| Blocked Origins | No CORS headers returned |
| Preflight Requests | OPTIONS returns 200 with all CORS headers |
| Credentials | `access-control-allow-credentials: true` |
| Max-Age Caching | `access-control-max-age: 86400` |

#### Rate Limiting Testing

| Test Category | Verification Points |
|---------------|---------------------|
| Under Limit | Request succeeds with 200 status |
| At Limit | Request succeeds, counter at max |
| Over Limit | HTTP 429 response |
| Headers | Draft-8 RateLimit headers present |
| Retry-After | Header present on 429 responses |

#### Input Validation Testing

| Test Category | Verification Points |
|---------------|---------------------|
| Valid Input | Request succeeds, validated data attached |
| Invalid Input | HTTP 400 with error details |
| XSS Patterns | Script tags, event handlers removed |
| SQLi Patterns | Dangerous characters escaped |
| Type Validation | Correct type coercion and rejection |

#### 6.6.3.3 Test Environment Management

| Environment Variable | Test Value | Purpose |
|----------------------|------------|---------|
| `NODE_ENV` | `test` | Activates test mode |
| Rate Limit Settings | Relaxed | Faster test execution |
| CORS Origins | Test origins | Controlled validation |

---

### 6.6.4 End-to-End Testing

#### 6.6.4.1 Applicability Statement

**Detailed End-to-End Testing is not applicable for this system.**

| Reason | Explanation |
|--------|-------------|
| No User Interface | API-only system, no browser interaction |
| Test Project Scope | Not a production application requiring E2E coverage |
| No External Services | No service integrations to validate |
| No Database | No data persistence layer to test |
| No User Flows | No multi-step user journeys to validate |

#### 6.6.4.2 Manual E2E Verification

For deployment validation, manual verification procedures are documented:

#### Security Header Verification

```bash
curl -I https://localhost:3443/api/health
```

**Expected Headers:**
- `content-security-policy: default-src 'self'...`
- `x-frame-options: SAMEORIGIN`
- `strict-transport-security: max-age=31536000...`
- No `x-powered-by` header

#### Rate Limit Testing

```bash
for i in {1..15}; do 
  curl -w "%{http_code}\n" -s -o /dev/null http://localhost:3000/api/test
done
```

**Expected Behavior:**
- First 100 requests: HTTP 200
- Subsequent requests: HTTP 429

#### TLS Verification

```bash
openssl s_client -connect localhost:3443 -tls1_2
```

**Expected Results:**
- TLS 1.2+ handshake successful
- Modern cipher suite negotiated

---

### 6.6.5 Test Automation

#### 6.6.5.1 CI/CD Integration Status

| Aspect | Status | Details |
|--------|--------|---------|
| CI/CD Pipeline | **Planned** | Documented as remaining work item |
| Automated Triggers | **Planned** | On push, pull request |
| Pipeline Configuration | **Not Implemented** | Future enhancement |

#### 6.6.5.2 Planned CI/CD Integration

```mermaid
flowchart LR
    subgraph CICDPipeline["Planned CI/CD Pipeline"]
        PUSH["Git Push"]
        INSTALL["npm install"]
        AUDIT["npm audit"]
        TEST["npm test"]
        VERIFY["Security<br/>Verification"]
        DEPLOY["Deploy<br/>(if pass)"]
    end
    
    PUSH --> INSTALL
    INSTALL --> AUDIT
    AUDIT --> TEST
    TEST --> VERIFY
    VERIFY --> DEPLOY
```

#### 6.6.5.3 Verification Commands for CI/CD

| Check | Command | Success Criteria |
|-------|---------|------------------|
| Dependency Audit | `npm audit` | Zero vulnerabilities |
| Test Execution | `npm test` | 140/140 tests passing |
| Header Verification | `curl -I localhost:3000/api/health` | Security headers present |
| TLS Validation | `openssl s_client -connect localhost:3443` | TLS 1.2+ handshake |

#### 6.6.5.4 Test Execution Configuration

| Setting | Value | Rationale |
|---------|-------|-----------|
| Parallel Execution | Supported by Jest | Faster test runs |
| Force Exit | `true` | Clean CI termination |
| Detect Open Handles | `true` | Catch resource leaks |
| Verbose Output | `true` | Detailed CI logs |
| Extended Timeout | 10 seconds | Accommodate HTTP operations |

#### 6.6.5.5 Test Reporting

| Report Type | Mechanism | Output |
|-------------|-----------|--------|
| Console Output | Jest verbose mode | Pass/fail per test |
| Coverage Report | Jest coverage | Line, branch, function coverage |
| Audit Report | `npm audit --json` | JSON vulnerability report |

---

### 6.6.6 Quality Metrics

#### 6.6.6.1 Current Test Results

| Metric | Target | Achieved | Status |
|--------|--------|----------|--------|
| Test Pass Rate | 100% | 140/140 (100%) | ✅ **Pass** |
| npm Audit Vulnerabilities | 0 | 0 | ✅ **Pass** |
| Security Headers Present | All OWASP headers | All verified | ✅ **Pass** |
| TLS Configuration | TLS 1.2+ | TLS 1.2/1.3 enabled | ✅ **Pass** |

#### 6.6.6.2 Code Coverage Targets

| Coverage Type | Target | Configuration |
|---------------|--------|---------------|
| Line Coverage | Measured | `collectCoverageFrom` enabled |
| Branch Coverage | Measured | Jest default |
| Function Coverage | Measured | Jest default |
| Excluded Files | `src/index.js` | Server startup logic |

#### 6.6.6.3 Quality Gates

| Gate | Criteria | Enforcement |
|------|----------|-------------|
| Test Success | 100% pass rate | `npm test` must exit 0 |
| No Vulnerabilities | `npm audit` clean | Zero known vulnerabilities |
| Security Headers | All present | Manual/automated curl check |
| TLS Version | 1.2 minimum | OpenSSL verification |

#### 6.6.6.4 Security Testing Requirements

| Requirement | Test Coverage | Verification Method |
|-------------|--------------|---------------------|
| CORS Policy | `cors.test.js` | Automated integration tests |
| Security Headers | `headers.test.js` | Automated integration tests |
| Rate Limiting | `rateLimit.test.js` | Automated integration tests |
| Input Validation | `validation.test.js` | Automated integration tests |
| TLS Configuration | Manual | OpenSSL s_client command |
| Dependency Security | `npm audit` | Command-line audit |

---

### 6.6.7 Test Execution Flow

#### 6.6.7.1 Test Execution Architecture

```mermaid
flowchart TB
    subgraph TestExecution["Test Execution Flow"]
        CMD["npm test"]
        NODE["Node.js<br/>--experimental-vm-modules"]
        JEST["Jest Test Runner"]
    end
    
    subgraph TestDiscovery["Test Discovery"]
        PATTERN["Match: **/tests/**/*.test.js"]
        FILES["4 Security Test Files"]
    end
    
    subgraph TestRun["Test Execution"]
        PARALLEL["Parallel Test<br/>Execution"]
        CORS_TEST["cors.test.js"]
        HEADERS_TEST["headers.test.js"]
        RATE_TEST["rateLimit.test.js"]
        VAL_TEST["validation.test.js"]
    end
    
    subgraph Assertions["Assertion Layer"]
        SUPERTEST["Supertest<br/>HTTP Assertions"]
        JEST_EXPECT["Jest<br/>Expect Matchers"]
    end
    
    subgraph Results["Test Results"]
        REPORT["Console<br/>Report"]
        EXIT["Exit Code<br/>0 = Pass"]
    end
    
    CMD --> NODE
    NODE --> JEST
    JEST --> PATTERN
    PATTERN --> FILES
    FILES --> PARALLEL
    PARALLEL --> CORS_TEST
    PARALLEL --> HEADERS_TEST
    PARALLEL --> RATE_TEST
    PARALLEL --> VAL_TEST
    CORS_TEST --> SUPERTEST
    HEADERS_TEST --> SUPERTEST
    RATE_TEST --> SUPERTEST
    VAL_TEST --> SUPERTEST
    SUPERTEST --> JEST_EXPECT
    JEST_EXPECT --> REPORT
    REPORT --> EXIT
```

#### 6.6.7.2 Test Environment Architecture

```mermaid
flowchart TB
    subgraph TestEnvironment["Test Environment"]
        direction TB
        JEST_ENV["Jest Test Environment<br/>(Node.js)"]
        MEMORY["In-Memory<br/>Test Execution"]
    end
    
    subgraph ApplicationUnderTest["Application Under Test"]
        EXPRESS["Express.js<br/>Application"]
        MIDDLEWARE["Security<br/>Middleware Stack"]
        ROUTES["API<br/>Routes"]
    end
    
    subgraph TestPatterns["Testing Patterns"]
        REAL_APP["Real App Import<br/>Integration Tests"]
        FIXTURE["Fixture Apps<br/>Isolated Tests"]
    end
    
    subgraph Assertions["HTTP Assertions"]
        SUPERTEST_REQ["Supertest<br/>HTTP Requests"]
        STATUS["Status Code<br/>Verification"]
        HEADERS["Header<br/>Assertions"]
        BODY["Response Body<br/>Validation"]
    end
    
    JEST_ENV --> MEMORY
    MEMORY --> REAL_APP
    MEMORY --> FIXTURE
    REAL_APP --> EXPRESS
    FIXTURE --> EXPRESS
    EXPRESS --> MIDDLEWARE
    MIDDLEWARE --> ROUTES
    ROUTES --> SUPERTEST_REQ
    SUPERTEST_REQ --> STATUS
    SUPERTEST_REQ --> HEADERS
    SUPERTEST_REQ --> BODY
```

#### 6.6.7.3 Test Data Flow

```mermaid
flowchart LR
    subgraph TestDataFlow["Test Data Flow"]
        direction TB
        
        subgraph Input["Test Input"]
            REQ_BODY["Request Bodies"]
            REQ_HEADERS["Request Headers"]
            ORIGINS["Origin URLs"]
        end
        
        subgraph Processing["Request Processing"]
            SUPERTEST["Supertest<br/>Request Builder"]
            EXPRESS["Express<br/>Middleware"]
        end
        
        subgraph Output["Response Validation"]
            STATUS["Status Codes"]
            RES_HEADERS["Response Headers"]
            RES_BODY["Response Bodies"]
        end
        
        subgraph Assertions["Jest Assertions"]
            EXPECT["expect()"]
            MATCHERS["toBe()<br/>toBeDefined()<br/>toEqual()"]
        end
    end
    
    REQ_BODY --> SUPERTEST
    REQ_HEADERS --> SUPERTEST
    ORIGINS --> SUPERTEST
    SUPERTEST --> EXPRESS
    EXPRESS --> STATUS
    EXPRESS --> RES_HEADERS
    EXPRESS --> RES_BODY
    STATUS --> EXPECT
    RES_HEADERS --> EXPECT
    RES_BODY --> EXPECT
    EXPECT --> MATCHERS
```

---

### 6.6.8 Test Strategy Matrix

#### 6.6.8.1 Feature to Test Mapping

| Feature ID | Feature Name | Test File | Test Type |
|------------|--------------|-----------|-----------|
| F-001 | Security Headers | `tests/security/headers.test.js` | Integration |
| F-002 | CORS Configuration | `tests/security/cors.test.js` | Integration |
| F-003 | Rate Limiting | `tests/security/rateLimit.test.js` | Integration |
| F-004 | Input Validation | `tests/security/validation.test.js` | Integration |
| F-005 | HTTPS/TLS | Manual verification (openssl) | Manual |
| F-006 | Health Checks | Indirect via integration tests | Integration |

#### 6.6.8.2 Requirement to Test Mapping

| Requirement ID | Description | Test Coverage |
|----------------|-------------|---------------|
| F-001-RQ-001 | CSP header present | `headers.test.js` |
| F-001-RQ-006 | X-Powered-By removed | `headers.test.js` |
| F-002-RQ-001 | Allowed origins receive CORS headers | `cors.test.js` |
| F-002-RQ-002 | Blocked origins denied | `cors.test.js` |
| F-003-RQ-001 | Draft-8 RateLimit headers | `rateLimit.test.js` |
| F-003-RQ-003 | HTTP 429 on limit exceeded | `rateLimit.test.js` |
| F-004-RQ-001 | HTTP 400 on validation failure | `validation.test.js` |
| F-004-RQ-003 | XSS patterns removed | `validation.test.js` |

#### 6.6.8.3 OWASP Coverage Testing Matrix

| OWASP Risk | Control | Test Coverage |
|------------|---------|---------------|
| A02 Cryptographic Failures | TLS 1.2+ | Manual (openssl) |
| A03 Injection | Input validation | `validation.test.js` |
| A04 Insecure Design | Defense-in-depth | All test files |
| A05 Security Misconfiguration | Environment config | Implicit in tests |
| A06 Vulnerable Components | Dependency audit | `npm audit` |
| A09 Logging Failures | Error handling | Implicit in tests |

---

### 6.6.9 Testing Tools Summary

#### 6.6.9.1 Development Testing Tools

| Tool | Version | Purpose | Command |
|------|---------|---------|---------|
| Jest | ^29.7.0 | Test framework | `npm test` |
| Supertest | ^7.0.0 | HTTP assertions | Used in test files |
| curl | System | Manual header testing | `curl -I` |
| openssl | System | TLS verification | `openssl s_client` |

#### 6.6.9.2 Security Testing Tools

| Tool | Purpose | Usage |
|------|---------|-------|
| `npm audit` | Dependency vulnerability scanning | `npm audit` |
| `npm audit --json` | Machine-readable audit report | CI/CD integration |
| curl | Security header verification | Manual testing |
| openssl | TLS configuration validation | Manual testing |

#### 6.6.9.3 Test Patterns Reference

| Pattern | Description | Use Case |
|---------|-------------|----------|
| Real App Import | `import { app } from '../../src/index.js'` | Full middleware chain testing |
| Fixture App Factory | `const createTestApp = (middleware) => {...}` | Isolated middleware testing |
| Async/Await Tests | `test('...', async () => {...})` | All HTTP tests |
| Supertest Chaining | `request(app).get('/').expect(200)` | Standard assertion pattern |

---

### 6.6.10 Limitations and Future Considerations

#### 6.6.10.1 Current Testing Limitations

| Limitation | Impact | Mitigation |
|------------|--------|------------|
| No CI/CD Pipeline | Manual test execution | Planned future implementation |
| In-Memory Rate Limiting | Counters reset between tests | Use fixture apps for isolation |
| Manual TLS Testing | Not automated | Document manual procedures |
| Single Environment | Only test environment | Production testing via deployment |

#### 6.6.10.2 Future Testing Enhancements

| Enhancement | Priority | Benefit |
|-------------|----------|---------|
| CI/CD Integration | High | Automated test execution |
| Coverage Reporting | Medium | Visibility into coverage gaps |
| Performance Benchmarks | Low | Baseline performance metrics |
| Automated TLS Tests | Medium | Eliminate manual TLS verification |

#### 6.6.10.3 Test Project Scope Acknowledgment

This testing strategy is appropriate for a **test project for Backprop integration**. For production systems, additional considerations would include:

| Production Consideration | Current Status |
|--------------------------|----------------|
| Load/Stress Testing | Not applicable |
| Chaos Engineering | Not applicable |
| Contract Testing | Not applicable |
| Mutation Testing | Not applicable |
| Visual Regression | Not applicable (no UI) |

---

### 6.6.11 References

#### Files Examined

- `jest.config.js` - Jest configuration for ESM and security testing
- `package.json` - Test scripts, dependencies (Jest ^29.7.0, Supertest ^7.0.0)
- `tests/security/headers.test.js` - Security headers test patterns
- `tests/security/rateLimit.test.js` - Rate limiting test patterns with fixture apps
- `tests/security/validation.test.js` - Input validation and sanitization tests
- `tests/security/cors.test.js` - CORS policy validation tests
- `README.md` - Testing documentation and verification procedures
- `.env.example` - Test environment configuration

#### Folders Referenced

- `tests/` - Root test directory
- `tests/security/` - Security test suite location
- `src/` - Application source being tested
- `src/middleware/` - Middleware components under test
- `src/config/` - Configuration modules under test

#### Technical Specification Cross-References

- Section 1.2 System Overview - Project context and success criteria
- Section 2.2 Functional Requirements - Testing acceptance criteria
- Section 2.5 Traceability Matrix - Feature to test mapping
- Section 3.7 Development & Deployment - Testing framework configuration
- Section 6.4 Security Architecture - Security test coverage requirements

#### External References

- [Jest Documentation](https://jestjs.io/docs/getting-started) - Test framework reference
- [Supertest Documentation](https://github.com/ladjs/supertest) - HTTP assertion library
- [Express.js Testing Guide](https://expressjs.com/en/guide/testing.html) - Framework testing patterns

# 7. User Interface Design

## 7.1 Overview

**No user interface required.**

The Secure Express API is an API-only backend service that provides security-hardened HTTP/HTTPS endpoints. This project explicitly excludes any frontend or user interface components by design.

### 7.1.1 Scope Exclusion Statement

As documented in the project scope (Section 1.3.2), frontend/UI components are explicitly excluded from this project:

| Excluded Feature | Rationale |
|------------------|-----------|
| Frontend/UI Components | API-only project; no user interface |

This architectural decision reflects the project's purpose as a security middleware reference implementation and test harness for Backprop integration, rather than a user-facing application.

### 7.1.2 Project Purpose Context

The Secure Express API serves three primary purposes, none of which require a user interface:

1. **Security Middleware Reference Architecture**: Demonstrates production-ready security patterns for Express.js applications
2. **Backprop Integration Test Harness**: Provides a test project for AI-assisted development tool integration
3. **Container Orchestration Ready**: Exposes RESTful health check and API discovery endpoints for automated monitoring

### 7.1.3 Architectural Confirmation

The system architecture confirms the API-only nature of this project. The middleware processing pipeline handles all requests programmatically:

```mermaid
flowchart TD
    subgraph ExternalConsumers["External Consumers"]
        API_Client["API Clients<br/>(External Applications)"]
        Container["Container Orchestrators<br/>(Kubernetes/Docker)"]
        Monitor["Monitoring Systems"]
    end
    
    subgraph SecureExpressAPI["Secure Express API<br/>(No UI Layer)"]
        subgraph MiddlewarePipeline["Middleware Pipeline"]
            RL["Rate Limiting"]
            CORS["CORS Middleware"]
            Helmet["Security Headers"]
            Body["Body Parsing"]
            Valid["Input Validation"]
        end
        
        subgraph Routes["API Routes"]
            Health["Health Endpoints"]
            Discovery["API Discovery"]
        end
    end
    
    subgraph Responses["JSON Responses"]
        JSON["JSON Data<br/>(No HTML/Templates)"]
    end
    
    API_Client --> RL
    Container --> RL
    Monitor --> RL
    RL --> CORS
    CORS --> Helmet
    Helmet --> Body
    Body --> Valid
    Valid --> Routes
    Routes --> JSON
    JSON --> ExternalConsumers
```

---

## 7.2 API-Only Architecture Justification

### 7.2.1 Dependency Analysis

The project's `package.json` contains exclusively backend dependencies, confirming the absence of any UI framework:

| Category | Dependencies Present | UI Frameworks Absent |
|----------|---------------------|---------------------|
| Server Framework | Express.js 4.21.x | React, Vue, Angular, Svelte |
| Security | Helmet 8.1.x, CORS 2.8.x | - |
| Validation | express-validator 7.3.x | - |
| Rate Limiting | express-rate-limit 8.2.x | - |
| Build Tools | None required | Webpack, Vite, Parcel |
| Styling | None | Bootstrap, Tailwind, CSS modules |
| Template Engines | None | EJS, Pug, Handlebars |

### 7.2.2 Repository Structure Confirmation

The repository structure contains only backend components with no UI-related directories:

| Directory | Contents | UI Components |
|-----------|----------|---------------|
| `src/` | Server application code | None |
| `src/config/` | Security configurations | None |
| `src/middleware/` | Express middleware | None |
| `src/routes/` | API route handlers | None |
| `tests/` | Security test suites | None |

**Notably Absent Directories:**
- No `views/` or `templates/` folder for server-side rendering
- No `public/` or `static/` folder for static assets
- No `client/` or `frontend/` folder for SPA code
- No HTML, CSS, or JavaScript bundles for browser consumption

### 7.2.3 Feature Set Analysis

All six implemented features (F-001 through F-006) are server-side security features with no UI components:

| Feature ID | Feature Name | Category | UI Component |
|------------|--------------|----------|--------------|
| F-001 | Security Headers | HTTP Security | None |
| F-002 | CORS Configuration | Access Control | None |
| F-003 | Rate Limiting | DoS Protection | None |
| F-004 | Input Validation | Injection Prevention | None |
| F-005 | HTTPS/TLS Support | Transport Security | None |
| F-006 | Health Check Endpoints | Observability | None |

---

## 7.3 API Consumer Interface

### 7.3.1 Intended Consumption Model

While this project has no user interface, it is designed to be consumed by external systems through its RESTful API endpoints:

```mermaid
flowchart LR
    subgraph Consumers["API Consumers (External)"]
        FrontendApps["Frontend Applications<br/>(Separate Projects)"]
        MobileApps["Mobile Applications"]
        ServiceClients["Service Clients"]
        Orchestrators["Container Orchestrators"]
    end
    
    subgraph SecureAPI["Secure Express API"]
        Endpoints["RESTful Endpoints<br/>/api/*"]
    end
    
    FrontendApps -->|"HTTP/HTTPS"| Endpoints
    MobileApps -->|"HTTP/HTTPS"| Endpoints
    ServiceClients -->|"HTTP/HTTPS"| Endpoints
    Orchestrators -->|"Health Probes"| Endpoints
```

### 7.3.2 Available API Endpoints

The following endpoints are available for programmatic consumption by external applications:

| Endpoint | Method | Purpose | Response Format |
|----------|--------|---------|-----------------|
| `/api` | GET | API discovery and root information | JSON |
| `/api/health` | GET | Basic health status check | JSON |
| `/api/health/ready` | GET | Readiness probe for orchestration | JSON (HTTP 200/503) |
| `/api/health/live` | GET | Liveness probe with uptime | JSON |
| `/api/health/info` | GET | Build and runtime metadata | JSON |

### 7.3.3 Response Format

All API responses are in JSON format with no HTML rendering:

```
Content-Type: application/json
```

This ensures consistent machine-readable responses suitable for programmatic consumption by client applications, monitoring systems, and container orchestrators.

---

## 7.4 Integration Guidance for Frontend Applications

### 7.4.1 Separation of Concerns

Any user interface for this system would be implemented as a separate project, maintaining clear separation between:

| Layer | Responsibility | Project Scope |
|-------|---------------|---------------|
| Backend API | Security middleware, validation, rate limiting | This project (Secure Express API) |
| Frontend UI | User interface, client-side logic, presentation | Separate project (out of scope) |

### 7.4.2 CORS Support for Frontend Integration

The API includes CORS configuration (Feature F-002) to support cross-origin requests from frontend applications:

| CORS Setting | Development | Production |
|--------------|-------------|------------|
| Allowed Origins | `http://localhost:*` variants | Configurable via `CORS_ALLOWED_ORIGINS` |
| Credentials | Enabled | Enabled |
| Preflight Cache | 86400 seconds | 86400 seconds |

### 7.4.3 Security Headers for Embedded Content

The Content-Security-Policy header (Feature F-001) is configured as `default-src 'self'`, which:
- Prevents loading external resources by default
- Requires explicit configuration for frontend integration
- Protects against XSS and code injection attacks

---

## 7.5 Summary

The Secure Express API is intentionally designed as an API-only backend service without any user interface components. This design decision:

1. **Aligns with project purpose**: Serves as a security middleware reference implementation
2. **Supports test harness requirements**: Provides programmatic endpoints for Backprop integration testing
3. **Enables flexibility**: Allows any frontend technology to consume the API
4. **Maintains separation of concerns**: Keeps security middleware isolated from presentation logic

Any frontend applications requiring a user interface to interact with this API should be developed as separate projects, consuming the secure RESTful endpoints provided by this service.

---

## 7.6 References

#### Technical Specification Sections

- **Section 1.2 System Overview** - Backend architecture confirmation, middleware pipeline diagram
- **Section 1.3 Scope** - Explicit exclusion of Frontend/UI Components from project scope
- **Section 2.1 Feature Catalog** - Server-side feature inventory (F-001 through F-006)

#### Repository Files

- `package.json` - Dependency analysis confirming backend-only libraries
- `src/` - Application source directory containing only server-side code
- `src/config/cors.config.js` - CORS configuration for cross-origin frontend integration
- `src/routes/health.routes.js` - Health check endpoints for programmatic consumption

# 8. Infrastructure

## 8.1 Infrastructure Applicability Assessment

### 8.1.1 Executive Determination

**Detailed Infrastructure Architecture is not applicable for this system.**

The Secure Express API is explicitly designated as a **test project for Backprop integration** and is not intended for direct production deployment. The codebase serves as a security middleware demonstration and reference implementation rather than a deployable production service requiring comprehensive infrastructure architecture.

| Assessment Criterion | Finding | Implication |
|---------------------|---------|-------------|
| **Project Purpose** | Backprop integration test harness | No production infrastructure required |
| **Deployment Intent** | Reference implementation / demonstration | Single-instance execution sufficient |
| **Architecture Pattern** | Layered middleware pipeline | No distributed infrastructure needed |
| **State Management** | In-memory rate limiting | Not suitable for distributed deployment |
| **External Dependencies** | None (no database, cache, external services) | No infrastructure integration points |

### 8.1.2 Non-Applicability Justification

The following infrastructure categories are **not applicable** to this system:

```mermaid
flowchart TB
    subgraph NotApplicable[Infrastructure Categories - Not Applicable]
        direction TB
        CLOUD[Cloud Services<br/>No AWS/GCP/Azure config]
        CONTAINER[Containerization<br/>No Dockerfile present]
        ORCH[Orchestration<br/>No Kubernetes manifests]
        CICD[CI/CD Pipeline<br/>Planned but not implemented]
        IAC[Infrastructure as Code<br/>No Terraform/CloudFormation]
    end

    subgraph Rationale[Rationale]
        TEST[Test Project<br/>for Backprop]
        SINGLE[Single-Instance<br/>Architecture]
        MEMORY[In-Memory<br/>State Only]
    end

    subgraph MinimalReqs[Minimal Requirements Documented]
        RUNTIME[Node.js Runtime]
        BUILD[Build System]
        ENV[Environment Config]
        TLS[TLS Certificates]
    end

    TEST --> NotApplicable
    SINGLE --> NotApplicable
    MEMORY --> NotApplicable
    
    NotApplicable -.->|Instead| MinimalReqs
```

#### 8.1.2.1 Evidence from Repository Analysis

| Infrastructure Component | Search Result | Status |
|-------------------------|---------------|--------|
| Docker configuration (`Dockerfile`, `docker-compose.yml`) | No files found | ❌ Not Present |
| Kubernetes manifests (`*.yaml` in k8s folders) | No files found | ❌ Not Present |
| CI/CD pipelines (`.github/workflows`, `Jenkinsfile`, `.gitlab-ci.yml`) | No files found | ❌ Not Present |
| Cloud configurations (AWS, GCP, Azure) | No files found | ❌ Not Present |
| Infrastructure as Code (Terraform, CloudFormation) | No files found | ❌ Not Present |
| Container orchestration (Helm charts, Kustomize) | No files found | ❌ Not Present |

#### 8.1.2.2 Architectural Constraints

The following documented constraints confirm infrastructure non-applicability:

| Constraint ID | Description | Infrastructure Impact |
|---------------|-------------|----------------------|
| C-001 | No database integration | No database infrastructure needed |
| C-002 | No authentication system | No identity provider integration |
| C-003 | REST API only | No message queue or event infrastructure |
| C-005 | Backprop test project | Not intended for production deployment |
| A-003 | Single-instance deployment assumption | Distributed infrastructure not required |
| A-005 | Test project context | Not production-hardened |

---

## 8.2 Minimal Build and Distribution Requirements

### 8.2.1 Runtime Environment Requirements

The Secure Express API requires minimal runtime infrastructure focused on Node.js execution:

#### 8.2.1.1 Core Runtime Requirements

| Requirement | Specification | Purpose |
|-------------|--------------|---------|
| **Node.js Version** | ≥20.0.0 | Native ES Modules support, modern JavaScript features |
| **npm Version** | 10.x or compatible | Dependency management |
| **Operating System** | Any Node.js-supported OS | Cross-platform compatibility |
| **Memory** | Minimum 128MB RAM | Basic Express.js operation |
| **Storage** | ~50MB | Application and dependencies |

#### 8.2.1.2 Runtime Architecture

```mermaid
flowchart TB
    subgraph RuntimeEnvironment[Minimal Runtime Environment]
        direction TB
        
        subgraph OSLayer[Operating System Layer]
            OS[Linux/macOS/Windows]
        end
        
        subgraph RuntimeLayer[Node.js Runtime Layer]
            NODE[Node.js ≥20.0.0]
            NPM[npm Package Manager]
            ESM[ES Modules Loader]
        end
        
        subgraph ApplicationLayer[Application Layer]
            APP[Secure Express API]
            DEPS[Production Dependencies]
        end
        
        subgraph NetworkLayer[Network Layer]
            HTTP[HTTP Server :3000]
            HTTPS[HTTPS Server :3443/443]
        end
    end
    
    OS --> NODE
    NODE --> NPM
    NODE --> ESM
    NPM --> DEPS
    ESM --> APP
    APP --> HTTP
    APP --> HTTPS
```

### 8.2.2 Build System Architecture

#### 8.2.2.1 Zero-Build Configuration

The application requires **no build step**, leveraging native ES Modules support in Node.js 20+:

| Build Attribute | Value | Rationale |
|-----------------|-------|-----------|
| Build Required | **No** | Pure JavaScript ES Modules |
| Transpilation | Not needed | Node.js 20+ native ESM support |
| Bundling | Not required | Server-side execution (no browser bundling) |
| Minification | Not applicable | Development readability preserved |
| Entry Point | `src/index.js` | Direct execution without compilation |

#### 8.2.2.2 Dependency Installation

| Step | Command | Output |
|------|---------|--------|
| Install Dependencies | `npm install` | `node_modules/` directory populated |
| Production Install | `npm install --production` | Production dependencies only |
| Audit Dependencies | `npm audit` | Security vulnerability report |

### 8.2.3 npm Scripts Configuration

The following npm scripts define the application lifecycle:

| Script | Command | Purpose | Environment |
|--------|---------|---------|-------------|
| `start` | `node src/index.js` | Production server execution | Production |
| `dev` | `nodemon src/index.js` | Development server with auto-reload | Development |
| `test` | `NODE_OPTIONS='--experimental-vm-modules' jest` | Execute all test suites | Test |
| `test:security` | `NODE_OPTIONS='--experimental-vm-modules' jest tests/security` | Security-focused tests only | Test |

#### 8.2.3.1 Script Execution Flow

```mermaid
flowchart LR
    subgraph DevelopmentFlow[Development Workflow]
        DEV_CMD[npm run dev]
        NODEMON[Nodemon<br/>File Watcher]
        AUTO_RELOAD[Auto-Reload<br/>on Changes]
    end
    
    subgraph ProductionFlow[Production Workflow]
        START_CMD[npm start]
        NODE_EXEC[Node.js<br/>Direct Execution]
        SERVERS[HTTP/HTTPS<br/>Servers]
    end
    
    subgraph TestFlow[Test Workflow]
        TEST_CMD[npm test]
        JEST[Jest Runner<br/>ESM Mode]
        RESULTS[140/140<br/>Tests Pass]
    end
    
    DEV_CMD --> NODEMON
    NODEMON --> AUTO_RELOAD
    AUTO_RELOAD -.-> NODEMON
    
    START_CMD --> NODE_EXEC
    NODE_EXEC --> SERVERS
    
    TEST_CMD --> JEST
    JEST --> RESULTS
```

### 8.2.4 Dependency Manifest

#### 8.2.4.1 Production Dependencies

| Package | Version | Purpose | Security Role |
|---------|---------|---------|---------------|
| `express` | ^4.21.0 | Web framework | Core application framework |
| `helmet` | ^8.1.0 | Security headers | OWASP-compliant HTTP headers |
| `cors` | ^2.8.5 | CORS middleware | Cross-origin policy enforcement |
| `express-rate-limit` | ^8.2.1 | Rate limiting | DoS/brute-force protection |
| `express-validator` | ^7.3.1 | Input validation | Injection attack prevention |

#### 8.2.4.2 Development Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| `jest` | ^29.7.0 | Testing framework |
| `supertest` | ^7.0.0 | HTTP assertion library |
| `nodemon` | ^3.1.0 | Development auto-reload |

---

## 8.3 Environment Configuration

### 8.3.1 Environment Variable Specification

The application is configured entirely through environment variables, following the twelve-factor app methodology:

| Variable | Default | Production | Description |
|----------|---------|------------|-------------|
| `NODE_ENV` | `development` | `production` | Application environment mode |
| `PORT` | `3000` | `80` | HTTP server listening port |
| `HTTPS_PORT` | `3443` | `443` | HTTPS server listening port |
| `SSL_KEY_PATH` | `./certificates/key.pem` | `/etc/ssl/private/server.key` | TLS private key file path |
| `SSL_CERT_PATH` | `./certificates/cert.pem` | `/etc/ssl/certs/server.crt` | TLS certificate file path |
| `CORS_ALLOWED_ORIGINS` | `localhost URLs` | `Production domains` | Comma-separated allowed origins |
| `RATE_LIMIT_WINDOW_MS` | `900000` | `900000` | Rate limit window (15 minutes) |
| `RATE_LIMIT_MAX` | `100` | `100` | Maximum requests per window |
| `TRUST_PROXY` | `false` | `true` | Trust X-Forwarded-* headers |

### 8.3.2 Environment Profiles

```mermaid
flowchart TB
    subgraph EnvironmentProfiles[Environment Configuration Profiles]
        direction TB
        
        subgraph Development[Development Profile]
            DEV_ENV[NODE_ENV=development]
            DEV_PORT[PORT=3000]
            DEV_HTTPS[HTTPS_PORT=3443]
            DEV_CORS[Relaxed CORS<br/>localhost origins]
            DEV_CERT[Self-signed<br/>Certificates]
        end
        
        subgraph Production[Production Profile]
            PROD_ENV[NODE_ENV=production]
            PROD_PORT[PORT=80]
            PROD_HTTPS[HTTPS_PORT=443]
            PROD_CORS[Strict CORS<br/>Production origins only]
            PROD_CERT[CA-signed<br/>Certificates]
            PROD_PROXY[TRUST_PROXY=true]
        end
        
        subgraph Test[Test Profile]
            TEST_ENV[NODE_ENV=test]
            TEST_RATE[Relaxed rate limits]
            TEST_CORS[Test origins]
        end
    end
    
    Development -.->|Promotion| Production
    Development -.->|CI/CD| Test
```

### 8.3.3 Configuration Source Files

| File | Purpose | Environment |
|------|---------|-------------|
| `.env.example` | Template for environment variables | Documentation |
| `src/config/helmet.config.js` | Security header configuration | All |
| `src/config/cors.config.js` | CORS policy configuration | All |
| `src/config/rateLimit.config.js` | Rate limiting profiles | All |
| `src/config/ssl.config.js` | TLS/SSL configuration | Production |

---

## 8.4 TLS Certificate Infrastructure

### 8.4.1 Certificate Provisioning Strategy

The system supports TLS encryption with certificates provisioned through two methods:

| Environment | Certificate Source | Tool | Validity |
|-------------|-------------------|------|----------|
| Development | Self-signed certificates | OpenSSL | 365 days |
| Production | Certificate Authority | Let's Encrypt (Certbot) or Commercial CA | 90 days (LE) / 1-2 years (Commercial) |

### 8.4.2 TLS Configuration

#### 8.4.2.1 Protocol and Cipher Settings

| Setting | Value | Security Rationale |
|---------|-------|-------------------|
| Minimum TLS Version | TLSv1.2 | Disable weak protocols (SSLv3, TLS 1.0/1.1) |
| Maximum TLS Version | TLSv1.3 | Enable latest security features |
| Honor Cipher Order | `true` | Server-preferred cipher negotiation |
| Cipher Profile | Mozilla Intermediate | Industry-standard cipher suite |

#### 8.4.2.2 Cipher Suite Priority

| Priority | Cipher Suite | Key Exchange | Encryption |
|----------|--------------|--------------|------------|
| 1 | ECDHE-ECDSA-AES128-GCM-SHA256 | ECDHE | AES-128-GCM |
| 2 | ECDHE-RSA-AES128-GCM-SHA256 | ECDHE | AES-128-GCM |
| 3 | ECDHE-ECDSA-AES256-GCM-SHA384 | ECDHE | AES-256-GCM |
| 4 | ECDHE-RSA-AES256-GCM-SHA384 | ECDHE | AES-256-GCM |

### 8.4.3 Certificate Generation

#### 8.4.3.1 Development Certificate Generation

```bash
# Generate self-signed certificate for development

openssl req -x509 -newkey rsa:4096 -keyout key.pem -out cert.pem -days 365 -nodes
```

| Attribute | Value |
|-----------|-------|
| Algorithm | RSA 4096-bit |
| Validity | 365 days |
| Output | `key.pem`, `cert.pem` |

#### 8.4.3.2 Certificate Path Configuration

| Environment | Key Path | Certificate Path |
|-------------|----------|------------------|
| Development | `./certificates/key.pem` | `./certificates/cert.pem` |
| Production | `/etc/ssl/private/server.key` | `/etc/ssl/certs/server.crt` |

---

## 8.5 Health Check Infrastructure

### 8.5.1 Container Orchestration Compatibility

Although the system does not include Kubernetes manifests, it implements health check endpoints compatible with container orchestration platforms:

| Endpoint | HTTP Method | Purpose | Recommended Use |
|----------|-------------|---------|-----------------|
| `/api/health` | GET | Basic status verification | Load balancer health checks |
| `/api/health/ready` | GET | Readiness for traffic | Kubernetes readiness probe |
| `/api/health/live` | GET | Liveness verification | Kubernetes liveness probe |
| `/api/health/info` | GET | Runtime metadata | Operations and debugging |

### 8.5.2 Health Check Architecture

```mermaid
flowchart TB
    subgraph HealthInfrastructure[Health Check Infrastructure]
        direction TB
        
        subgraph Endpoints[Health Endpoints]
            BASIC[/api/health<br/>HTTP 200: healthy]
            READY[/api/health/ready<br/>HTTP 200: ready<br/>HTTP 503: not_ready]
            LIVE[/api/health/live<br/>HTTP 200: alive]
            INFO[/api/health/info<br/>HTTP 200: metadata]
        end
        
        subgraph Consumers[Potential Consumers]
            K8S[Kubernetes<br/>Controller]
            LB[Load Balancer]
            OPS[Operations<br/>Team]
            CICD[CI/CD<br/>Pipeline]
        end
        
        subgraph Responses[Response Data]
            STATUS[Status Information]
            CHECKS[Subsystem Checks]
            META[Runtime Metadata]
        end
    end
    
    K8S --> LIVE
    K8S --> READY
    LB --> BASIC
    OPS --> INFO
    CICD --> READY
    
    BASIC --> STATUS
    READY --> CHECKS
    LIVE --> STATUS
    INFO --> META
```

### 8.5.3 Kubernetes Probe Configuration Reference

For future container deployments, the following probe configurations are recommended:

| Configuration | Liveness Probe | Readiness Probe |
|---------------|----------------|-----------------|
| `httpGet.path` | `/api/health/live` | `/api/health/ready` |
| `httpGet.port` | 3000 | 3000 |
| `initialDelaySeconds` | 15 | 5 |
| `periodSeconds` | 10 | 5 |
| `timeoutSeconds` | 5 | 3 |
| `failureThreshold` | 3 | 3 |
| `successThreshold` | 1 | 1 |

---

## 8.6 CI/CD Pipeline Requirements

### 8.6.1 Current Implementation Status

| Component | Status | Notes |
|-----------|--------|-------|
| CI/CD Pipeline | **Planned** | Documented as remaining work item |
| Pipeline Configuration Files | **Not Implemented** | No `.github/workflows`, `Jenkinsfile`, etc. |
| Automated Testing | **Defined** | Test commands documented |
| Security Scanning | **Defined** | `npm audit` integration planned |

### 8.6.2 Planned Pipeline Architecture

```mermaid
flowchart LR
    subgraph CICDPipeline[Planned CI/CD Pipeline]
        TRIGGER[Git Push<br/>Trigger]
        INSTALL[npm install<br/>Dependencies]
        AUDIT[npm audit<br/>Security Scan]
        TEST[npm test<br/>140 Tests]
        VERIFY[Security<br/>Verification]
        DEPLOY[Deploy<br/>if Pass]
    end
    
    subgraph QualityGates[Quality Gates]
        GATE1{Zero<br/>Vulnerabilities?}
        GATE2{100% Tests<br/>Pass?}
        GATE3{Headers<br/>Present?}
    end
    
    TRIGGER --> INSTALL
    INSTALL --> AUDIT
    AUDIT --> GATE1
    GATE1 -->|Yes| TEST
    GATE1 -->|No| FAIL1[Pipeline Fail]
    TEST --> GATE2
    GATE2 -->|Yes| VERIFY
    GATE2 -->|No| FAIL2[Pipeline Fail]
    VERIFY --> GATE3
    GATE3 -->|Yes| DEPLOY
    GATE3 -->|No| FAIL3[Pipeline Fail]
```

### 8.6.3 Quality Gates

| Gate | Verification Command | Success Criteria |
|------|---------------------|------------------|
| Dependency Security | `npm audit` | Zero known vulnerabilities |
| Test Execution | `npm test` | 140/140 tests passing (100%) |
| Security Headers | `curl -I http://localhost:3000/api/health` | All OWASP headers present |
| TLS Configuration | `openssl s_client -connect localhost:3443` | TLS 1.2+ with modern ciphers |

### 8.6.4 Verification Commands

| Verification | Command | Expected Result |
|--------------|---------|-----------------|
| Header Check | `curl -I http://localhost:3000/api/health` | Security headers in response |
| HTTPS Test | `openssl s_client -connect localhost:3443` | Valid TLS handshake |
| Rate Limit Test | Repeated requests to `/api/health` | HTTP 429 after limit exceeded |
| Health Check | `curl http://localhost:3000/api/health` | `{"status":"healthy",...}` |

---

## 8.7 Deployment Architecture Reference

### 8.7.1 Single-Instance Deployment Model

The system is designed for single-instance deployment due to its in-memory rate limiting implementation:

| Characteristic | Value | Limitation |
|----------------|-------|------------|
| Deployment Model | Single-instance | Rate limit counters are per-instance |
| State Storage | In-memory | Counters reset on restart |
| Scaling Approach | Vertical only | Horizontal scaling not supported |
| Load Balancing | External (reverse proxy) | Not built-in |

### 8.7.2 Reference Deployment Topology

```mermaid
flowchart TB
    subgraph DevelopmentDeployment[Development Deployment]
        DEV_MACHINE[Developer Machine]
        DEV_SERVER[Nodemon Server<br/>Port 3000/3443]
        DEV_CERTS[Self-Signed<br/>Certificates]
        
        DEV_MACHINE --> DEV_SERVER
        DEV_CERTS --> DEV_SERVER
    end
    
    subgraph ProductionReference[Production Reference Architecture]
        CLIENTS[HTTP/HTTPS<br/>Clients]
        LB[Load Balancer<br/>TLS Termination]
        APP_SERVER[Node.js Server<br/>Express.js]
        CERT_PROVIDER[Certificate Provider<br/>Let's Encrypt/CA]
        
        CLIENTS --> LB
        LB --> APP_SERVER
        CERT_PROVIDER --> LB
    end
    
    DevelopmentDeployment -.->|Reference Only| ProductionReference
```

### 8.7.3 Reverse Proxy Integration

When deployed behind a reverse proxy, the following configuration is required:

| Configuration | Setting | Purpose |
|---------------|---------|---------|
| `TRUST_PROXY` | `true` | Enable X-Forwarded-* header parsing |
| Proxy Headers | `X-Forwarded-For`, `X-Forwarded-Proto` | Client IP and protocol forwarding |
| Rate Limit Key | Client IP from headers | Accurate per-client rate limiting |

---

## 8.8 Infrastructure Monitoring

### 8.8.1 Monitoring Applicability

**Detailed Infrastructure Monitoring is not applicable for this system.**

The following monitoring capabilities are documented for reference:

| Capability | Status | Notes |
|------------|--------|-------|
| Health Check Endpoints | ✅ Implemented | Four endpoints, container-ready |
| Structured Error Logging | ✅ Implemented | JSON-formatted console output |
| Rate Limit Observability | ✅ Implemented | IETF Draft-8 headers |
| Graceful Shutdown | ✅ Implemented | Signal handling with logging |
| Startup Logging | ✅ Implemented | Configuration summary output |
| Metrics Collection (Prometheus) | ❌ Not Implemented | Beyond test project scope |
| Log Aggregation (ELK/Splunk) | ❌ Not Implemented | Console output only |
| Distributed Tracing | ❌ Not Implemented | Single-instance system |
| APM Integration | ❌ Not Implemented | Test project context |

### 8.8.2 Logging Infrastructure

| Log Category | Mechanism | Format | Destination |
|--------------|-----------|--------|-------------|
| Error Logs | `console.error` | Structured JSON | stderr |
| Startup Logs | `console.log` | Formatted text | stdout |
| Shutdown Logs | `console.log` | Formatted text | stdout |

### 8.8.3 Observability Flow

```mermaid
flowchart TB
    subgraph Application[Secure Express API]
        APP[Express Application]
        HEALTH[Health Endpoints]
        LOGS[Console Logging]
    end
    
    subgraph ContainerRuntime[Container Runtime - Future]
        RUNTIME[Docker/Containerd]
        LOGDRIVER[Log Driver]
    end
    
    subgraph BasicMonitoring[Basic Monitoring]
        PROBES[Health Probes]
        STDOUT[Stdout/Stderr<br/>Collection]
        MANUAL[Manual<br/>Inspection]
    end
    
    APP --> HEALTH
    APP --> LOGS
    HEALTH --> PROBES
    LOGS --> RUNTIME
    RUNTIME --> LOGDRIVER
    LOGDRIVER --> STDOUT
    STDOUT --> MANUAL
```

---

## 8.9 Future Infrastructure Evolution

### 8.9.1 Evolution Path

Should this system evolve beyond its test project scope, the following infrastructure enhancements would be required:

| Category | Current State | Production Requirement |
|----------|--------------|----------------------|
| **Containerization** | Not implemented | Docker with multi-stage builds |
| **Orchestration** | Not implemented | Kubernetes with Helm charts |
| **CI/CD** | Planned only | GitHub Actions/GitLab CI |
| **Rate Limiting** | In-memory store | Redis-backed distributed store |
| **Logging** | Console output | ELK Stack or cloud logging |
| **Monitoring** | Health endpoints | Prometheus + Grafana |

### 8.9.2 Distributed Deployment Migration

```mermaid
flowchart TB
    subgraph CurrentState[Current: Single Instance]
        CURRENT_APP[Single Node.js<br/>Process]
        CURRENT_MEM[In-Memory<br/>Rate Limiting]
    end
    
    subgraph FutureState[Future: Distributed Architecture]
        direction TB
        
        subgraph Orchestration[Container Orchestration]
            K8S[Kubernetes Cluster]
        end
        
        subgraph StateManagement[Distributed State]
            REDIS[Redis Cluster]
        end
        
        subgraph Observability[Observability Stack]
            PROM[Prometheus]
            GRAF[Grafana]
            ELK[ELK Stack]
        end
    end
    
    CurrentState -.->|Evolution Path| FutureState
```

### 8.9.3 Rate Limiting Evolution Requirements

| Current Implementation | Distributed Requirement |
|-----------------------|------------------------|
| `express-rate-limit` in-memory store | Redis store via `rate-limit-redis` |
| Per-instance counters | Shared counters across instances |
| Counters reset on restart | Persistent rate limit state |
| No synchronization | Atomic increment operations |

---

## 8.10 Infrastructure Cost Considerations

### 8.10.1 Minimal Infrastructure Costs

Given the test project nature, infrastructure costs are minimal:

| Resource | Requirement | Estimated Cost |
|----------|-------------|----------------|
| Development Machine | Standard developer workstation | Existing infrastructure |
| Node.js Runtime | Open source | Free |
| npm Dependencies | Open source (MIT licensed) | Free |
| TLS Certificates (Dev) | Self-signed | Free |
| TLS Certificates (Prod) | Let's Encrypt | Free |

### 8.10.2 Future Production Estimates

For reference, production infrastructure would require:

| Resource | Specification | Monthly Estimate |
|----------|--------------|------------------|
| Compute (AWS t3.small) | 2 vCPU, 2GB RAM | ~$15-20 |
| Load Balancer (ALB) | Single region | ~$20-25 |
| TLS Certificate | Let's Encrypt | Free |
| Container Registry | ECR/Docker Hub | ~$5-10 |
| **Total (minimal)** | | **~$40-55/month** |

---

## 8.11 Summary

### 8.11.1 Key Findings

The Secure Express API infrastructure requirements are intentionally minimal, reflecting its purpose as a test project for Backprop integration:

| Category | Status | Summary |
|----------|--------|---------|
| Cloud Services | ❌ Not Applicable | No cloud provider configuration |
| Containerization | ❌ Not Applicable | No Docker/container files |
| Orchestration | ❌ Not Applicable | No Kubernetes manifests |
| CI/CD Pipeline | ⏳ Planned | Commands documented, not implemented |
| Infrastructure as Code | ❌ Not Applicable | No Terraform/CloudFormation |
| Health Checks | ✅ Implemented | Container-orchestration ready |
| TLS Support | ✅ Implemented | Development and production paths |
| Monitoring | ⚠️ Basic Only | Console logging, health endpoints |

### 8.11.2 Infrastructure Readiness Matrix

| Capability | Implemented | Production-Ready |
|------------|-------------|------------------|
| Node.js Runtime Execution | ✅ Yes | ✅ Yes |
| Environment Configuration | ✅ Yes | ✅ Yes |
| TLS/HTTPS Support | ✅ Yes | ✅ Yes |
| Health Check Endpoints | ✅ Yes | ✅ Yes |
| Graceful Shutdown | ✅ Yes | ✅ Yes |
| Containerization | ❌ No | ❌ No |
| CI/CD Automation | ❌ No | ❌ No |
| Distributed State | ❌ No | ❌ No |
| Infrastructure Monitoring | ❌ No | ❌ No |

---

## 8.12 References

### 8.12.1 Source Files Examined

| File | Relevance |
|------|-----------|
| `package.json` | Dependencies, npm scripts, Node.js version requirements |
| `.env.example` | Environment variable configuration template |
| `src/index.js` | Server initialization, startup, graceful shutdown |
| `src/config/ssl.config.js` | TLS configuration, certificate paths |
| `src/config/helmet.config.js` | Security header configuration |
| `src/config/cors.config.js` | CORS policy configuration |
| `src/config/rateLimit.config.js` | Rate limiting profiles |
| `src/routes/health.routes.js` | Health check endpoint implementations |
| `jest.config.js` | Testing framework configuration |

### 8.12.2 Folders Examined

| Folder | Contents |
|--------|----------|
| `src/` | Application source code |
| `src/config/` | Configuration modules |
| `src/middleware/` | Middleware implementations |
| `src/routes/` | API route definitions |
| `tests/security/` | Security test suites |

### 8.12.3 Technical Specification Cross-References

| Section | Relevance |
|---------|-----------|
| 1.1 Executive Summary | Project purpose and Backprop integration context |
| 3.7 Development & Deployment | Build system, npm scripts, certificate setup |
| 5.1 High-Level Architecture | System boundaries and deployment model |
| 5.5 Assumptions and Constraints | Single-instance and test project constraints |
| 6.1 Core Services Architecture | Non-distributed architecture justification |
| 6.5 Monitoring and Observability | Health checks and logging infrastructure |
| 6.6 Testing Strategy | CI/CD integration status and quality gates |

# 9. Appendices

## 9.1 ADDITIONAL TECHNICAL INFORMATION

### 9.1.1 Complete Dependency Version Matrix

This section provides a consolidated reference of all package dependencies used in the Secure Express API project, including version constraints, purposes, and licensing information.

#### 9.1.1.1 Production Dependencies

| Package | Version Constraint | License | Weekly Downloads | Purpose |
|---------|-------------------|---------|------------------|---------|
| express | ^4.21.0 | MIT | ~17M | Web application framework |
| helmet | ^8.1.0 | MIT | ~1.5M | HTTP security headers middleware |
| cors | ^2.8.5 | MIT | ~10M | Cross-Origin Resource Sharing |
| express-rate-limit | ^8.2.1 | MIT | ~500K | Request rate limiting |
| express-validator | ^7.3.1 | MIT | ~1.5M | Input validation and sanitization |

#### 9.1.1.2 Development Dependencies

| Package | Version Constraint | License | Purpose |
|---------|-------------------|---------|---------|
| jest | ^29.7.0 | MIT | Testing framework |
| supertest | ^7.0.0 | MIT | HTTP assertion library |
| nodemon | ^3.1.0 | MIT | Development auto-reload |

#### 9.1.1.3 Dependency Bundle Summary

| Category | Count | Description |
|----------|-------|-------------|
| Direct Production | 5 | Minimal, focused footprint |
| Transitive Production | ~50 | Express.js ecosystem |
| Direct Development | 3 | Testing and development tools |
| Total Bundle | ~55 | Lightweight deployment |

---

### 9.1.2 Environment Variable Reference

Complete reference of all environment variables supported by the application with default values and configuration guidance.

#### 9.1.2.1 Core Configuration Variables

| Variable | Type | Development Default | Production Default | Description |
|----------|------|--------------------|--------------------|-------------|
| `NODE_ENV` | String | `development` | `production` | Runtime environment mode |
| `PORT` | Integer | `3000` | `80` | HTTP server port |
| `HTTPS_PORT` | Integer | `3443` | `443` | HTTPS server port |

#### 9.1.2.2 TLS/SSL Configuration Variables

| Variable | Type | Development Default | Production Default |
|----------|------|--------------------|--------------------|
| `SSL_KEY_PATH` | Path | `./certificates/key.pem` | `/etc/ssl/private/server.key` |
| `SSL_CERT_PATH` | Path | `./certificates/cert.pem` | `/etc/ssl/certs/server.crt` |

#### 9.1.2.3 CORS Configuration Variables

| Variable | Type | Development Default | Production Recommendation |
|----------|------|--------------------|-----------------------------|
| `CORS_ALLOWED_ORIGINS` | Comma-separated | localhost URLs | HTTPS production domains only |

#### 9.1.2.4 Rate Limiting Variables

| Variable | Type | Development Default | Production Default |
|----------|------|--------------------|--------------------|
| `RATE_LIMIT_WINDOW_MS` | Integer | `60000` (1 min) | `900000` (15 min) |
| `RATE_LIMIT_MAX` | Integer | `1000` | `100` |
| `RATE_LIMIT_WHITELIST` | Comma-separated | (empty) | Trusted IPs |

#### 9.1.2.5 Proxy Configuration Variables

| Variable | Type | Development Default | Production Default | Description |
|----------|------|--------------------|--------------------|-------------|
| `TRUST_PROXY` | Boolean | `false` | `true` | Enable behind reverse proxy |

---

### 9.1.3 TLS Cipher Suite Reference

The application implements the Mozilla Intermediate TLS profile, supporting modern browsers while maintaining broad compatibility.

#### 9.1.3.1 Enabled Cipher Suites (Priority Order)

| Priority | Cipher Suite | Key Exchange | Encryption | Auth |
|----------|-------------|--------------|------------|------|
| 1 | ECDHE-ECDSA-AES128-GCM-SHA256 | ECDHE | AES-128-GCM | ECDSA |
| 2 | ECDHE-RSA-AES128-GCM-SHA256 | ECDHE | AES-128-GCM | RSA |
| 3 | ECDHE-ECDSA-AES256-GCM-SHA384 | ECDHE | AES-256-GCM | ECDSA |
| 4 | ECDHE-RSA-AES256-GCM-SHA384 | ECDHE | AES-256-GCM | RSA |
| 5 | ECDHE-ECDSA-CHACHA20-POLY1305 | ECDHE | ChaCha20 | ECDSA |
| 6 | ECDHE-RSA-CHACHA20-POLY1305 | ECDHE | ChaCha20 | RSA |
| 7 | DHE-RSA-AES128-GCM-SHA256 | DHE | AES-128-GCM | RSA |
| 8 | DHE-RSA-AES256-GCM-SHA384 | DHE | AES-256-GCM | RSA |

#### 9.1.3.2 TLS Protocol Configuration

| Parameter | Value | Security Rationale |
|-----------|-------|-------------------|
| Minimum Version | TLSv1.2 | Disables vulnerable TLS 1.0/1.1 |
| Maximum Version | TLSv1.3 | Enables latest secure protocol |
| Honor Cipher Order | `true` | Server controls cipher selection |

---

### 9.1.4 Rate Limiter Profiles Reference

Complete documentation of all configured rate limiting profiles with environment-specific thresholds.

#### 9.1.4.1 Profile Configuration Matrix

| Profile | Window Duration | Production Limit | Development Limit | Target Endpoints |
|---------|----------------|-----------------|-------------------|------------------|
| `generalLimiter` | 15 minutes | 100 requests | 1000 requests | Default API routes |
| `authLimiter` | 15 minutes | 5 requests | 50 requests | Authentication endpoints |
| `publicLimiter` | 1 minute | 30 requests | 300 requests | Health check probes |

#### 9.1.4.2 Skip Conditions

| Condition | Check Logic | Behavior |
|-----------|-------------|----------|
| Health Endpoints | Path matches `/health`, `/healthz`, `/ready` | Always skip |
| Localhost (Dev) | IP is `127.0.0.1` or `::1` in development | Skip counting |
| Whitelisted IPs | IP in `RATE_LIMIT_WHITELIST` | Skip counting |

#### 9.1.4.3 Rate Limit Response Headers (IETF Draft-8)

| Header | Description | Example Value |
|--------|-------------|---------------|
| `RateLimit-Limit` | Maximum requests in window | `100` |
| `RateLimit-Remaining` | Requests remaining | `95` |
| `RateLimit-Reset` | Seconds until reset | `900` |
| `Retry-After` | Wait time (on 429) | `900` |

---

### 9.1.5 Default Development Origins

The following origins are automatically allowed in development mode for frontend development server compatibility.

| Origin URL | Port | Typical Use Case |
|------------|------|------------------|
| `http://localhost:3000` | 3000 | React development server |
| `http://localhost:5173` | 5173 | Vite development server |
| `http://localhost:5174` | 5174 | Vite secondary instance |
| `http://localhost:8080` | 8080 | Generic development server |
| `http://127.0.0.1:3000` | 3000 | IP-based React server |
| `http://127.0.0.1:5173` | 5173 | IP-based Vite server |
| `http://127.0.0.1:5174` | 5174 | IP-based Vite secondary |
| `http://127.0.0.1:8080` | 8080 | IP-based generic server |

---

### 9.1.6 HTTP Status Code Reference

Complete reference of HTTP status codes used by the application with triggering conditions.

| Code | Status Text | Triggering Condition | Response Type |
|------|-------------|---------------------|---------------|
| 200 | OK | Successful request | Success response |
| 400 | Bad Request | Input validation failure | Error response |
| 403 | Forbidden | CORS policy violation | Error response |
| 404 | Not Found | Route not matched | Error response |
| 413 | Payload Too Large | Body exceeds 100KB | Error response |
| 429 | Too Many Requests | Rate limit exceeded | Error response |
| 500 | Internal Server Error | Unhandled exception | Error response |
| 503 | Service Unavailable | Health check failure | Health response |

---

### 9.1.7 npm Scripts Reference

| Script | Command | Description |
|--------|---------|-------------|
| `start` | `node src/index.js` | Start production server |
| `dev` | `nodemon src/index.js` | Start development server with hot reload |
| `test` | `NODE_OPTIONS='--experimental-vm-modules' jest` | Execute all test suites |
| `test:security` | `NODE_OPTIONS='--experimental-vm-modules' jest tests/security` | Execute security tests only |

---

### 9.1.8 Verification Command Reference

Complete list of commands for verifying system configuration and functionality.

#### 9.1.8.1 Runtime Verification

| Task | Command | Expected Result |
|------|---------|-----------------|
| Check Node.js version | `node --version` | `v20.x.x` or higher |
| Check npm version | `npm --version` | Any recent version |
| Install dependencies | `npm install` | Zero errors |
| Run all tests | `npm test` | 140/140 tests pass |
| Security audit | `npm audit` | 0 vulnerabilities |

#### 9.1.8.2 Security Verification

| Task | Command | Expected Result |
|------|---------|-----------------|
| Verify security headers | `curl -I http://localhost:3000/api/health` | All OWASP headers present |
| Test TLS configuration | `openssl s_client -connect localhost:3443 -tls1_2` | TLS 1.2+ handshake |
| Generate self-signed cert | `openssl req -x509 -newkey rsa:4096 -keyout key.pem -out cert.pem -days 365 -nodes` | Certificate files created |
| Test rate limiting | `for i in {1..15}; do curl -w "%{http_code}\n" -s -o /dev/null http://localhost:3000/api/test; done` | 429 after limit |

---

### 9.1.9 Complete File Inventory

Comprehensive listing of all files in the repository organized by category.

| Category | File Path | Description |
|----------|-----------|-------------|
| **Configuration** | `package.json` | Project metadata, dependencies, scripts |
| | `package-lock.json` | Locked dependency versions |
| | `jest.config.js` | Jest testing configuration |
| | `.env.example` | Environment variable template |
| **Source - Entry** | `src/index.js` | Application entry point |
| **Source - Config** | `src/config/cors.config.js` | CORS policy configuration |
| | `src/config/helmet.config.js` | Security headers configuration |
| | `src/config/rateLimit.config.js` | Rate limiting profiles |
| | `src/config/ssl.config.js` | TLS/SSL configuration |
| **Source - Middleware** | `src/middleware/errorHandler.js` | Error handling middleware |
| | `src/middleware/rateLimiter.js` | Rate limiting middleware |
| | `src/middleware/validator.js` | Input validation middleware |
| **Source - Routes** | `src/routes/index.js` | Route aggregation |
| | `src/routes/health.routes.js` | Health check endpoints |
| **Tests** | `tests/security/headers.test.js` | Security headers tests |
| | `tests/security/cors.test.js` | CORS policy tests |
| | `tests/security/rateLimit.test.js` | Rate limiting tests |
| | `tests/security/validation.test.js` | Input validation tests |
| **Documentation** | `README.md` | Project documentation |
| | `blitzy/documentation/Project Guide.md` | Project guide |
| | `blitzy/documentation/Technical Specifications.md` | Technical specifications |
| **Infrastructure** | `certificates/.gitkeep` | TLS certificate placeholder |

**Total Files**: 23

---

### 9.1.10 OWASP Top 10 (2021) Coverage Matrix

Summary of how the implemented security controls map to OWASP Top 10 risks.

| OWASP Risk ID | Risk Name | Control Implementation | Status |
|---------------|-----------|----------------------|--------|
| A01:2021 | Broken Access Control | Not applicable (no authentication) | N/A |
| A02:2021 | Cryptographic Failures | TLS 1.2+, Modern cipher suites | ✅ Implemented |
| A03:2021 | Injection | Input validation, XSS sanitization | ✅ Implemented |
| A04:2021 | Insecure Design | Defense-in-depth middleware pipeline | ✅ Implemented |
| A05:2021 | Security Misconfiguration | Environment-aware configuration | ✅ Implemented |
| A06:2021 | Vulnerable Components | npm audit enforcement, zero vulnerabilities | ✅ Implemented |
| A07:2021 | Identification and Authentication Failures | Not applicable (no authentication) | N/A |
| A08:2021 | Software and Data Integrity Failures | Not applicable | N/A |
| A09:2021 | Security Logging and Monitoring Failures | Structured error logging | ✅ Implemented |
| A10:2021 | Server-Side Request Forgery | Not applicable (no outbound requests) | N/A |

---

### 9.1.11 Feature-to-Test Traceability Matrix

| Feature ID | Feature Name | Test File | Test Count |
|------------|--------------|-----------|------------|
| F-001 | Security Headers | `tests/security/headers.test.js` | 18+ assertions |
| F-002 | CORS Configuration | `tests/security/cors.test.js` | 16+ assertions |
| F-003 | Rate Limiting | `tests/security/rateLimit.test.js` | 25+ assertions |
| F-004 | Input Validation | `tests/security/validation.test.js` | 80+ assertions |
| F-005 | HTTPS/TLS Support | Manual verification (openssl) | Manual |
| F-006 | Health Check Endpoints | Indirect via integration tests | Multiple |

---

### 9.1.12 Project Assumptions and Constraints Summary

#### 9.1.12.1 Assumptions

| ID | Assumption | Impact if Invalid |
|----|------------|-------------------|
| A-001 | Node.js ≥20.0.0 runtime available | ES Modules will fail to load |
| A-002 | Valid SSL certificates for HTTPS | HTTP-only operation with warning |
| A-003 | Single-instance deployment | Rate limiting counters not distributed |
| A-004 | Reverse proxy terminates client IP | Rate limiting applied by proxy IP |
| A-005 | Test project context | Not production-hardened |

#### 9.1.12.2 Constraints

| ID | Constraint | Rationale |
|----|------------|-----------|
| C-001 | No database integration | Out of scope for middleware demonstration |
| C-002 | No authentication system | Business logic excluded |
| C-003 | REST API only | No GraphQL/WebSocket support required |
| C-004 | JSON body limit 100KB | DoS protection |
| C-005 | Backprop test project | Not for direct production use |

---

## 9.2 GLOSSARY

This glossary defines technical terms used throughout the Technical Specification document.

### 9.2.1 Security Terms

| Term | Definition |
|------|------------|
| **Brute Force Attack** | An attack method using repeated attempts to discover credentials, encryption keys, or other protected values through systematic trial |
| **Clickjacking** | A malicious technique tricking users into clicking on hidden elements by overlaying invisible content over legitimate interface elements |
| **Code Injection** | An attack technique that introduces malicious code through data input paths, exploiting improper input handling |
| **Content Security Policy (CSP)** | An HTTP response header that controls which resources (scripts, styles, images) browsers are permitted to load for a page |
| **Cross-Origin Request** | An HTTP request made from one domain (origin) to a different domain, requiring CORS validation |
| **Defense-in-Depth** | A security strategy implementing multiple layers of protection so that if one layer fails, others remain |
| **Denial of Service (DoS)** | An attack intended to make a service unavailable to legitimate users by overwhelming resources |
| **Fail-Safe Default** | A security principle where systems default to a secure state when failures or unexpected conditions occur |
| **Fingerprinting** | A technique used to identify server software, versions, or configurations through response characteristics |
| **Injection Attack** | An attack that exploits improper handling of user input to execute malicious commands or code |
| **Input Sanitization** | The process of cleaning user input by removing or encoding potentially dangerous content |
| **Input Validation** | The process of verifying that input data meets expected criteria (type, format, range) before processing |
| **Least Privilege** | A security principle of granting the minimum access or permissions required for functionality |
| **Man-in-the-Middle (MITM)** | An attack where communication between two parties is secretly intercepted and potentially altered |
| **MIME-type Sniffing** | Browser behavior of determining content type from actual content rather than declared headers |
| **Protocol Downgrade** | An attack forcing the use of older, less secure protocols by exploiting backward compatibility |
| **XSS Prevention** | Techniques and controls to prevent Cross-Site Scripting attacks through proper encoding and CSP |

### 9.2.2 Architecture Terms

| Term | Definition |
|------|------------|
| **12-Factor App** | A methodology for building software-as-a-service apps emphasizing declarative configuration, stateless processes, and portability |
| **Chain of Responsibility** | A design pattern where handlers are organized as a chain, each able to process or forward requests |
| **Express Middleware** | Functions in Express.js that process requests between receiving and sending responses, with access to request, response, and next function |
| **Graceful Degradation** | A system's ability to continue operating with reduced functionality when components fail |
| **Graceful Shutdown** | An orderly termination process that completes pending operations and releases resources cleanly before stopping |
| **Middleware Pipeline** | A sequential chain of middleware functions that process HTTP requests in order |
| **Reverse Proxy** | A server positioned in front of backend servers that forwards client requests and returns responses |
| **Skip Logic** | Conditional logic that bypasses middleware execution for specific requests (e.g., health checks) |

### 9.2.3 Infrastructure Terms

| Term | Definition |
|------|------------|
| **Body Parsing** | The process of extracting and deserializing data from HTTP request bodies (JSON, URL-encoded) |
| **Environment Variable** | Dynamic configuration values set outside the application code, typically in the operating system environment |
| **Health Check** | An endpoint that reports service availability and readiness status for monitoring and orchestration |
| **Hot Reload** | A development feature that automatically detects code changes and restarts the application |
| **Liveness Probe** | A health check indicating if a service process is running and responsive |
| **Origin Whitelist** | A list of approved domain origins allowed to make cross-origin requests |
| **Preflight Request** | An HTTP OPTIONS request browsers send before actual cross-origin requests to verify CORS permissions |
| **Readiness Probe** | A health check indicating if a service is ready to receive and process traffic |
| **Test Fixture** | An isolated test environment with controlled initial conditions for repeatable testing |
| **Trust Proxy** | Configuration to extract real client information from proxy-forwarded headers |

### 9.2.4 Cryptography Terms

| Term | Definition |
|------|------------|
| **AEAD** | Authenticated Encryption with Associated Data - cryptographic modes providing both confidentiality and data integrity |
| **Certificate Authority (CA)** | An entity that issues digital certificates, vouching for the binding between public keys and identities |
| **Cipher Suite** | A set of algorithms defining how encryption, authentication, and key exchange occur during a TLS connection |
| **PEM Format** | Privacy Enhanced Mail - a base64-encoded file format for cryptographic keys and certificates |
| **Self-Signed Certificate** | A TLS certificate signed by its own creator rather than a trusted Certificate Authority |
| **Transport Layer Security (TLS)** | A cryptographic protocol providing secure communication over networks, successor to SSL |

---

## 9.3 ACRONYMS

Complete listing of acronyms and abbreviations used throughout this Technical Specification document.

### 9.3.1 Security Acronyms

| Acronym | Expansion |
|---------|-----------|
| **AEAD** | Authenticated Encryption with Associated Data |
| **AES** | Advanced Encryption Standard |
| **CORS** | Cross-Origin Resource Sharing |
| **CSP** | Content Security Policy |
| **CSRF** | Cross-Site Request Forgery |
| **CWE** | Common Weakness Enumeration |
| **DoS** | Denial of Service |
| **HSTS** | HTTP Strict Transport Security |
| **MITM** | Man-in-the-Middle |
| **OWASP** | Open Web Application Security Project |
| **SQLi** | SQL Injection |
| **SSRF** | Server-Side Request Forgery |
| **SSL** | Secure Sockets Layer |
| **TLS** | Transport Layer Security |
| **WAF** | Web Application Firewall |
| **XSS** | Cross-Site Scripting |

### 9.3.2 Protocol & Network Acronyms

| Acronym | Expansion |
|---------|-----------|
| **CDN** | Content Delivery Network |
| **DNS** | Domain Name System |
| **HTTP** | Hypertext Transfer Protocol |
| **HTTPS** | Hypertext Transfer Protocol Secure |
| **IP** | Internet Protocol |
| **REST** | Representational State Transfer |
| **URI** | Uniform Resource Identifier |
| **URL** | Uniform Resource Locator |

### 9.3.3 Cryptography Acronyms

| Acronym | Expansion |
|---------|-----------|
| **CA** | Certificate Authority |
| **CSR** | Certificate Signing Request |
| **DHE** | Diffie-Hellman Ephemeral |
| **ECDHE** | Elliptic Curve Diffie-Hellman Ephemeral |
| **ECDSA** | Elliptic Curve Digital Signature Algorithm |
| **GCM** | Galois/Counter Mode |
| **PEM** | Privacy Enhanced Mail |
| **RSA** | Rivest-Shamir-Adleman |

### 9.3.4 Development & Infrastructure Acronyms

| Acronym | Expansion |
|---------|-----------|
| **ALB** | Application Load Balancer |
| **API** | Application Programming Interface |
| **CI/CD** | Continuous Integration / Continuous Deployment |
| **ESM** | ECMAScript Modules |
| **IAC** | Infrastructure as Code |
| **JSON** | JavaScript Object Notation |
| **K8s** | Kubernetes |
| **LB** | Load Balancer |
| **LTS** | Long-Term Support |
| **MIME** | Multipurpose Internet Mail Extensions |
| **MVC** | Model-View-Controller |
| **npm** | Node Package Manager |
| **SPA** | Single Page Application |
| **UUID** | Universally Unique Identifier |

### 9.3.5 Standards & Organization Acronyms

| Acronym | Expansion |
|---------|-----------|
| **IETF** | Internet Engineering Task Force |
| **ISO** | International Organization for Standardization |
| **KPI** | Key Performance Indicator |
| **MIT** | Massachusetts Institute of Technology (License) |
| **OIDC** | OpenID Connect |
| **RFC** | Request for Comments |
| **SLA** | Service Level Agreement |
| **SQL** | Structured Query Language |

### 9.3.6 Header Acronyms

| Acronym | Expansion |
|---------|-----------|
| **XCTO** | X-Content-Type-Options |
| **XFO** | X-Frame-Options |

---

## 9.4 SECURITY HEADERS QUICK REFERENCE

Consolidated reference of all security headers implemented by the application.

```mermaid
flowchart TB
    subgraph HelmetHeaders["Security Headers (Helmet.js v8.1.0)"]
        direction TB
        CSP["Content-Security-Policy<br/>Controls resource loading"]
        HSTS["Strict-Transport-Security<br/>Forces HTTPS"]
        XFO["X-Frame-Options<br/>Prevents clickjacking"]
        XCTO["X-Content-Type-Options<br/>Prevents MIME sniffing"]
        REF["Referrer-Policy<br/>Controls referrer info"]
        DNS["X-DNS-Prefetch-Control<br/>Prevents DNS tracking"]
        XPCDP["X-Permitted-Cross-Domain-Policies<br/>Blocks cross-domain data"]
    end
    
    subgraph Removed["Headers Removed"]
        XPB["X-Powered-By<br/>REMOVED (fingerprinting)"]
    end
    
    subgraph Disabled["Headers Disabled"]
        XXSS["X-XSS-Protection<br/>DISABLED (legacy)"]
    end
    
    HelmetHeaders --> |"Applied to<br/>all responses"| Response([HTTP Response])
    Removed --> |"Never sent"| Response
    Disabled --> |"Not included"| Response
```

| Header | Value | Threat Mitigated |
|--------|-------|------------------|
| `content-security-policy` | Environment-aware directives | XSS, code injection |
| `strict-transport-security` | `max-age=31536000; includeSubDomains; preload` | Protocol downgrade |
| `x-frame-options` | `SAMEORIGIN` | Clickjacking |
| `x-content-type-options` | `nosniff` | MIME-type sniffing |
| `referrer-policy` | `no-referrer` | Information leakage |
| `x-dns-prefetch-control` | `off` | DNS-based tracking |
| `x-permitted-cross-domain-policies` | `none` | Cross-domain data theft |
| `x-powered-by` | **REMOVED** | Server fingerprinting |

---

## 9.5 MIDDLEWARE EXECUTION ORDER QUICK REFERENCE

```mermaid
flowchart TD
    subgraph Pipeline["Middleware Pipeline (Execution Order)"]
        M1["1️⃣ Trust Proxy<br/>IP Extraction"]
        M2["2️⃣ Rate Limiting<br/>DoS Protection"]
        M3["3️⃣ CORS<br/>Origin Validation"]
        M4["4️⃣ Helmet<br/>Security Headers"]
        M5["5️⃣ JSON Parser<br/>100KB Limit"]
        M6["6️⃣ URL Parser<br/>100KB Limit"]
        M7["7️⃣ Routes<br/>Per-route Validation"]
        M8["8️⃣ Not Found<br/>404 Handler"]
        M9["9️⃣ Error Handler<br/>Security-Conscious"]
    end
    
    REQ([Incoming Request]) --> M1
    M1 --> M2
    M2 --> M3
    M3 --> M4
    M4 --> M5
    M5 --> M6
    M6 --> M7
    M7 --> M8
    M8 --> M9
    M9 --> RES([JSON Response])
```

| Order | Middleware | Security Function | Failure Response |
|-------|------------|-------------------|------------------|
| 1 | Trust Proxy | Extract real client IP | N/A |
| 2 | Rate Limiting | Block DoS/brute force | 429 Too Many Requests |
| 3 | CORS | Validate origin whitelist | 403 CORS Error |
| 4 | Helmet | Apply security headers | N/A |
| 5 | JSON Parser | Parse with 100KB limit | 413 Payload Too Large |
| 6 | URL Parser | Parse URL-encoded data | 413 Payload Too Large |
| 7 | Routes | Per-route validation | 400 Validation Error |
| 8 | Not Found | Handle unmatched routes | 404 Not Found |
| 9 | Error Handler | Centralized error responses | Varies |

---

## 9.6 PROJECT CONTEXT NOTICE

> **Important**: This codebase is explicitly designated as a **test project for Backprop integration**. While it demonstrates production-grade security middleware patterns and follows OWASP security guidelines, it is intended as a reference implementation and test harness rather than a system for direct production deployment.

| Aspect | Status | Notes |
|--------|--------|-------|
| Production Intent | Test Project | Not for production deployment |
| Security Patterns | Production-Grade | Demonstrates best practices |
| Authentication | Not Implemented | Out of scope |
| Authorization | Not Implemented | Out of scope |
| Database | Not Integrated | Out of scope |
| Distributed State | Not Supported | Single-instance only |

---

## 9.7 REFERENCES

### 9.7.1 Files Examined

| File Path | Description |
|-----------|-------------|
| `README.md` | Project documentation, security features, prerequisites |
| `package.json` | Dependency versions, npm scripts, Node.js requirements |
| `.env.example` | Environment variable template with security guidance |
| `src/index.js` | Application entry point, middleware stack ordering |
| `src/config/cors.config.js` | CORS policy configuration |
| `src/config/helmet.config.js` | Security headers configuration |
| `src/config/rateLimit.config.js` | Rate limiting profiles |
| `src/config/ssl.config.js` | TLS/SSL configuration |
| `src/middleware/errorHandler.js` | Error handling middleware |
| `src/middleware/rateLimiter.js` | Rate limiting middleware |
| `src/middleware/validator.js` | Input validation middleware |
| `src/routes/index.js` | Route aggregation |
| `src/routes/health.routes.js` | Health check endpoints |
| `tests/security/headers.test.js` | Security headers tests |
| `tests/security/cors.test.js` | CORS policy tests |
| `tests/security/rateLimit.test.js` | Rate limiting tests |
| `tests/security/validation.test.js` | Input validation tests |
| `jest.config.js` | Jest testing configuration |

### 9.7.2 Folders Referenced

| Folder Path | Description |
|-------------|-------------|
| `src/` | Application source code |
| `src/config/` | Security configuration modules |
| `src/middleware/` | Middleware implementations |
| `src/routes/` | Route definitions |
| `tests/` | Test suite root |
| `tests/security/` | Security test suites |
| `blitzy/documentation/` | Technical documentation |
| `certificates/` | TLS certificate placeholder |

### 9.7.3 Technical Specification Cross-References

| Section | Content Retrieved |
|---------|-------------------|
| 1.1 Executive Summary | Project overview, business context |
| 1.4 Document Conventions | Terminology, technology references |
| 2.6 Assumptions and Constraints | Runtime assumptions, scope constraints |
| 3.4 Open Source Dependencies | Dependency details, licensing |
| 3.8 Technology Stack Summary | Complete stack overview |
| 5.4 Cross-Cutting Concerns | Monitoring, logging, error handling |
| 6.4 Security Architecture | Comprehensive security documentation |
| 6.6 Testing Strategy | Test approach, tools, coverage |
| 7.2 API-Only Architecture | No UI confirmation |
| 8.1 Infrastructure Assessment | Infrastructure scope determination |

### 9.7.4 External Standards Referenced

| Standard | Reference |
|----------|-----------|
| OWASP Top 10 (2021) | Security risk coverage |
| Mozilla TLS Guidelines | Intermediate cipher profile |
| IETF Draft-8 | RateLimit header specification |
| 12-Factor App | Configuration methodology |
| CWE-693 | Security weakness classification |