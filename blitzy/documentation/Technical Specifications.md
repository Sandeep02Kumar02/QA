# Technical Specification

# 0. Agent Action Plan

## 0.1 Intent Clarification

### 0.1.1 Core Documentation Objective

Based on the provided requirements, the Blitzy platform understands that the documentation objective is to enrich the existing inline JSDoc on the application's main server bootstrap file with comprehensive function-level annotations, and to publish a single, all-encompassing `README.md` that consolidates setup instructions, API endpoint reference material, a deployment runbook, and explanatory inline code commentary into one authoritative onboarding artifact for the `secure-express-api` repository.

**Request Categorization:** This is an **Update existing documentation + Fix documentation gaps** task. The repository already contains JSDoc comments and a `README.md`, but the user has explicitly requested both an enhancement of JSDoc on server-bootstrap functions and a "comprehensive" rewrite/expansion of the README to cover four specific dimensions (setup, API, deployment, inline code explanations).

**Documentation Type:** Hybrid task spanning **API/code reference docs (JSDoc)** and a **README that consolidates User Guide + API Reference + Deployment Guide + Code Walkthrough** sections.

**Critical Filename Interpretation — `server.js` → `src/index.js`:**

The user's prompt names the target file `server.js`. The Blitzy platform's repository scan (`find . -name "server.js" -not -path "./node_modules/*"`) confirms that **no file named `server.js` exists** in this codebase. Per `package.json`, the canonical server bootstrap is `"main": "src/index.js"`, started via `"start": "node src/index.js"` and `"dev": "nodemon src/index.js"`. The Blitzy platform therefore interprets "server.js" as the conventional shorthand for the application entry point and will apply all JSDoc enhancements to `src/index.js`, which is the file containing the server lifecycle functions (`startHttpServer`, `startHttpsServer`, `startServer`, `setupGracefulShutdown`).

### 0.1.2 Discrete Documentation Requirements (Enhanced Clarity)

Each requirement from the user prompt is enumerated below with its precise technical interpretation:

- **Requirement R1 — JSDoc on server.js functions:** Add or enhance JSDoc blocks for every named function, every exported symbol, and every exported configuration object in `src/index.js`. Each block must include `@param` tags with type and description, `@returns` (or `@returns {void}` where applicable), `@throws` for error-emitting paths, `@example` for non-trivial functions, and `@module` at the file head. The four functions explicitly requiring deeper JSDoc are `startHttpServer(port)`, `startHttpsServer(port)`, `startServer()`, and `setupGracefulShutdown()`.

- **Requirement R2 — Comprehensive README setup instructions:** Expand the existing setup content in `README.md` to cover prerequisite installation (Node.js 20.x+, npm 10+, optional certificate tooling), repository cloning, dependency installation, environment variable configuration via `.env.example`, TLS certificate generation (development self-signed and production CA-issued), and a verification step that exercises `/api/health`.

- **Requirement R3 — API documentation in README:** Document every endpoint exposed by the routers in `src/routes/index.js` and `src/routes/health.routes.js` — `GET /api`, `GET /api/health`, `GET /api/health/ready`, `GET /api/health/live`, `GET /api/health/info` — including HTTP method, path, request semantics, response schema with example JSON payload, applicable rate limit profile, and error response shapes from `src/middleware/errorHandler.js`.

- **Requirement R4 — Deployment guide in README:** Add a deployment section covering production environment preparation (`NODE_ENV=production`, `TRUST_PROXY=true`), CA-signed TLS certificate provisioning (Let's Encrypt and commercial CA paths), reverse-proxy considerations, the manual deployment workflow described in tech spec section 8.8, graceful shutdown signal handling (SIGTERM/SIGINT), and post-deploy smoke tests using `/api/health/ready` and `/api/health/live`.

- **Requirement R5 — Inline code explanations:** Augment the README with explanatory walk-throughs of the security middleware pipeline (the nine-step middleware stack documented in `src/index.js` lines 53–164), the CORS origin validator behavior, the helmet CSP directive split between development and production, and the rate limiter profiles. Where prose alone is insufficient, embed short fenced JavaScript snippets (no more than 3 lines) that mirror the actual repository code with file-path/line-number citations.

### 0.1.3 Special Instructions and Constraints

- **Filename Ambiguity Flag:** The user-stated `server.js` does not exist in the repository; all JSDoc work is applied to `src/index.js`. This interpretation is documented in the README's "Project Structure" section so future readers are not misled.

- **Existing Style Preservation:** The current `README.md` and source files use a consistent style — Markdown tables for environment variables, fenced code blocks for shell and JavaScript, OWASP-aligned terminology, and JSDoc using `@param`/`@returns`/`@example`/`@module`. New content MUST match this style exactly.

- **Minimal Source-Code Mutation:** The user request is documentation-only. The only permitted source-code edits are JSDoc comment additions/expansions inside `src/index.js`. No executable JavaScript statements, exports, or import lines may be modified.

- **Markdown + Mermaid Defaults:** All documentation is authored in CommonMark/GFM Markdown. Workflow and architecture visuals use fenced Mermaid blocks rather than image binaries.

- **No User-Provided Templates:** The user did not supply a documentation template; the existing `README.md` structure serves as the de-facto template and SHALL be extended rather than replaced.

- **No User-Provided Examples Beyond the Prompt:** The literal user prompt is preserved verbatim as the system-of-record requirement: *"Add JSDoc comments to server.js functions, create a comprehensive README with setup instructions, API documentation, deployment guide, and inline code explanations."*

- **User-Specified Rules File:** A rules object named `Test` was attached. Its full content is reproduced verbatim in sub-section 0.10 Rules.

### 0.1.4 Technical Interpretation

These documentation requirements translate to the following technical documentation strategy:

- To document the server bootstrap file's functions, the platform will modify `src/index.js` by adding JSDoc blocks above each top-level `const`/`function` declaration and exported symbol, using `@module src/index`, `@param`/`@returns`/`@throws`/`@example`/`@type` tags, and cross-references via `@see` to related modules in `src/config/` and `src/middleware/`.

- To produce a comprehensive README, the platform will update `README.md` by introducing or expanding eleven canonical sections (Overview, Architecture, Prerequisites, Installation, Configuration, Running, API Reference, Code Walkthrough, Deployment, Troubleshooting, License) and embedding Mermaid diagrams for the middleware pipeline and request lifecycle.

- To document the deployment guide, the platform will create new content under a `## Deployment` heading in `README.md` covering production hardening, certificate procurement, reverse proxy configuration, signal handling, rollback, and verification.

- To deliver inline code explanations, the platform will weave short fenced JavaScript blocks (no more than 3 lines, mirroring repository code) and source-code citations of the form `Source: src/index.js:LINE_NUMBER` directly into the README walk-through, so the README becomes a self-contained narrative tour of the real codebase.

### 0.1.5 Inferred Documentation Needs

The user prompt is intentionally narrow, but a thorough repository analysis surfaces additional implicit documentation work that MUST be performed to make the four named deliverables credible and complete:

- **Implicit Need IN1 — Project Structure Map:** A comprehensive README must explain the relationship between `src/index.js` and the four `src/config/*.config.js`, three `src/middleware/*.js`, and two `src/routes/*.js` files. Without this map, the API and code-walkthrough sections cannot reference module boundaries cleanly.

- **Implicit Need IN2 — Mermaid Diagrams:** The middleware stack documented in lines 53–164 of `src/index.js` is inherently sequential. A Mermaid `sequenceDiagram` of an inbound request and a Mermaid `flowchart` of `startServer()` lifecycle are required so the prose remains tractable.

- **Implicit Need IN3 — Environment Variable Reference Table:** The deployment guide presupposes a single canonical table of every environment variable (`NODE_ENV`, `PORT`, `HTTPS_PORT`, `SSL_KEY_PATH`, `SSL_CERT_PATH`, `CORS_ALLOWED_ORIGINS`, `RATE_LIMIT_WINDOW_MS`, `RATE_LIMIT_MAX`, `TRUST_PROXY`, `START_SERVER`, `NO_AUTO_START`, `APP_VERSION`, `RATE_LIMIT_WHITELIST`) that consolidates information currently scattered across `.env.example`, `src/config/cors.config.js`, `src/config/rateLimit.config.js`, and `src/config/ssl.config.js`.

- **Implicit Need IN4 — Error Response Schema:** The API reference cannot be authoritative without documenting the error envelope produced by `src/middleware/errorHandler.js` (`{ success: false, message, timestamp, path, method, errors?, error?, retryAfter? }`) and the discrete error codes (`RATE_LIMIT_EXCEEDED`, `AUTH_RATE_LIMIT_EXCEEDED`, `PUBLIC_RATE_LIMIT_EXCEEDED`, `CORS_ERROR`, `OPERATIONAL_ERROR`).

- **Implicit Need IN5 — Health Probe Semantics:** The deployment guide must document the distinction between `/api/health/ready` (returns 503 if `checks` map contains non-`ok` values) and `/api/health/live` (always 200 if the process is responsive) so orchestration platforms (Kubernetes, ECS) can be configured correctly.

- **Implicit Need IN6 — JSDoc on Module-Head Comment:** The current `src/index.js` already has a `@module src/index` block; this should be preserved and extended rather than rewritten.

- **Implicit Need IN7 — Server.js Filename Note:** Because the user named a non-existent file, the README MUST contain a small explanatory note (e.g., a "Note on Filenames" callout in the Project Structure section) clarifying that `src/index.js` is the bootstrap and that there is no separate `server.js`.

## 0.2 Documentation Discovery and Analysis

### 0.2.1 Existing Documentation Infrastructure Assessment

A repository-wide search using `find . -name "*.md" -not -path "./node_modules/*" -not -path "./.git/*"` and `find . -name ".blitzyignore"` produced the following findings:

- No `.blitzyignore` files exist; therefore no path-pattern exclusions apply to this documentation analysis.
- No documentation generator configuration files were found (no `mkdocs.yml`, `docusaurus.config.js`, `sphinx/conf.py`, or `typedoc.json`). The project does not currently emit a generated documentation site.
- Documentation is delivered exclusively through Markdown files committed to the repository root and the `blitzy/documentation/` design bundle.

Repository analysis reveals a minimal, README-centric documentation surface with comprehensive existing coverage of security topics, but with notable gaps around server-lifecycle internals, the full API surface, and a dedicated deployment runbook.

| Documentation Asset | Path | Purpose | Status |
|---|---|---|---|
| Project Onboarding README | `README.md` | Security feature catalogue, prerequisites, installation, configuration, running, security testing, security headers, TLS setup, environment-specific config, troubleshooting, license | Exists; broad but not aligned with the requested "comprehensive" four-pillar structure |
| Environment Template | `.env.example` | Annotated environment variable template with security notes and production checklist | Exists; complete and authoritative — to be referenced from the new README |
| Project Guide (design bundle) | `blitzy/documentation/Project Guide.md` | Internal design guide produced by Blitzy delivery process | Exists; design artifact only, not a published documentation deliverable |
| Technical Specifications (design bundle) | `blitzy/documentation/Technical Specifications.md` | Authoritative technical specification consumed by this Agent Action Plan | Exists; design artifact, not user-facing documentation |
| JSDoc — `src/index.js` | inline | Module-head doc, middleware-step comments, function blocks for `startHttpServer`, `startHttpsServer`, `startServer`, `setupGracefulShutdown` | Partial: most blocks present but lack `@throws`, `@example`, and complete `@returns` types — the explicit target of R1 |
| JSDoc — `src/config/cors.config.js` | inline | Comprehensive `@module`, `@param`, `@returns`, `@example`, `@see` coverage | Already exemplary — reference for style consistency |
| JSDoc — `src/config/helmet.config.js` | inline | `@module`, `@constant`, `@property`, `@see` coverage on `helmetConfig` | Already exemplary |
| JSDoc — `src/config/rateLimit.config.js` | inline | `@module`, `@type`, `@returns` on internal helpers and three exported configs | Already exemplary |
| JSDoc — `src/config/ssl.config.js` | inline | `@module`, `@returns`, `@param`, `@see` on `hasSSLCredentials`, `getSSLCredentials`, `getHTTPSOptions`, `getValidatedSSLCredentials`, `logSSLConfiguration` | Already exemplary |
| JSDoc — `src/middleware/errorHandler.js` | inline | `@module`, `@param`, `@returns` on `formatErrorResponse`, `logError`, `errorHandler`, `notFoundHandler`, `asyncHandler`, `createError` | Already exemplary |
| JSDoc — `src/middleware/rateLimiter.js` | inline | `@module`, `@type`, `@example` on `generalLimiter`, `authLimiter`, `publicLimiter`, `createCustomLimiter` | Already exemplary |
| JSDoc — `src/middleware/validator.js` | inline | `@module`, `@param`, `@returns` on `validateRequest`, validators, sanitizers | Already exemplary |
| JSDoc — `src/routes/index.js` | inline | `@module`, `@route`, `@returns`, `@example` on the API root and validation usage guide | Already exemplary |
| JSDoc — `src/routes/health.routes.js` | inline | `@module`, `@route`, `@example` on `/`, `/ready`, `/live`, `/info` | Already exemplary |

**Documentation Tooling Detected:**

| Concern | Tool | Configuration Location | Status |
|---|---|---|---|
| Documentation framework | None (Markdown-only delivery) | n/a | No site generator in use |
| API documentation tool | None (inline JSDoc only, no generator step) | n/a | JSDoc tags present; no `jsdoc.json` or `tsconfig.json` configured for emit |
| Diagram tool | Mermaid (Markdown-embedded, GitHub-rendered) | inline in Markdown | No external diagram source files; render is implicit |
| Documentation hosting | GitHub-rendered Markdown | repository root | No external hosting (e.g., Read the Docs, GitHub Pages) configured |

### 0.2.2 Repository Code Analysis for Documentation

The Blitzy platform inspected every source file relevant to the documentation deliverables. The full inventory of reads is recorded in sub-section 0.11 References. The discoverable surface that requires documentation is:

- **Public API endpoints** are defined in `src/routes/index.js` (`GET /`) and `src/routes/health.routes.js` (`GET /`, `GET /ready`, `GET /live`, `GET /info`). When mounted via `app.use('/api', routes)` in `src/index.js`, the externally visible URLs become `/api`, `/api/health`, `/api/health/ready`, `/api/health/live`, and `/api/health/info`.

- **Server lifecycle functions** are defined in `src/index.js` and include the constants `app`, `isProduction`, `PORT`, `HTTPS_PORT`, `servers`, the functions `startHttpServer(port)`, `startHttpsServer(port)`, `startServer()`, `setupGracefulShutdown()`, and the gating predicates `isMainModule` and `shouldStart`. All of these are surface-level identifiers that must be covered by JSDoc per R1.

- **Configuration options** are exposed through environment variables consumed by `src/index.js`, `src/config/cors.config.js`, `src/config/rateLimit.config.js`, and `src/config/ssl.config.js`. The full set is enumerated in sub-section 0.1.5 Implicit Need IN3 and consolidated in the new README's "Configuration Reference" table.

- **Middleware pipeline** (the nine-step ordered stack) is documented as comments in `src/index.js`. The README walk-through reproduces the same ordering with explicit numbered steps and a Mermaid sequence diagram.

- **No CLI commands** are exposed by this project; the only `npm` scripts are `start`, `dev`, `test`, and `test:security` declared in `package.json`. These are referenced in the Running section and Deployment section.

| Search Pattern | Locations Examined | Documentation Relevance |
|---|---|---|
| Public exports (`export const`, `export default`, `export {…}`) | `src/index.js`, `src/config/*.js`, `src/middleware/*.js`, `src/routes/*.js` | Exported symbols are JSDoc targets and API reference candidates |
| Express route handlers (`router.get`, `router.post`, `router.use`) | `src/routes/index.js`, `src/routes/health.routes.js` | Each handler is an API endpoint requiring documentation |
| Environment variable reads (`process.env.*`) | `src/index.js`, `src/config/cors.config.js`, `src/config/helmet.config.js`, `src/config/rateLimit.config.js`, `src/config/ssl.config.js`, `src/routes/index.js`, `src/routes/health.routes.js` | Every reference is a configuration option requiring a row in the Configuration Reference table |
| Error class/factory definitions (`createError`, error factory) | `src/middleware/errorHandler.js` | Defines error envelope schema referenced by API reference |
| Module-level JSDoc tags (`@module`, `@returns`, `@param`) | All `src/**/*.js` files | Existing JSDoc style template for new annotations |

### 0.2.3 Web Search Research Conducted

The Blitzy platform conducted targeted web research to verify tool versions and best-practice conventions used in the documentation strategy:

- **JSDoc latest stable version (npm package `jsdoc`):** Verified that <cite index="1-1">JSDoc supports stable versions of Node.js 12.0.0 and later</cite>, with the 4.x release line being current. The repository's runtime (Node 20+) is comfortably above the supported floor. JSDoc 4.0.x is the recommended optional addition if a generator step is later introduced; for the current deliverables, JSDoc-style annotation tags are used inline without invoking a generator.

- **JSDoc tag conventions:** Verified that the standard tag set documented at jsdoc.app — including `@param`, `@returns`, `@throws`, `@example`, `@module`, `@type`, `@see`, `@todo` — is the canonical vocabulary. The platform applies these tags exclusively, matching the style already in use across `src/config/` and `src/middleware/`.

- **README documentation conventions:** Standard four-pillar README structure for Node.js services consists of Setup → Configuration → API Reference → Deployment, with troubleshooting and license at the end. This convention is adopted as the target structure for the consolidated `README.md`.

- **Mermaid diagrams in GitHub Markdown:** GitHub natively renders fenced Mermaid blocks since 2022, so embedded Mermaid diagrams in `README.md` will render directly on the repository home page without any build step. This eliminates the need for a documentation generator or external image assets.

## 0.3 Documentation Scope Analysis

### 0.3.1 Code-to-Documentation Mapping

This sub-section enumerates every source-code element that the documentation deliverables must cover, paired with its current documentation status and the specific documentation work required.

**Modules Requiring Documentation:**

| Source Module | Public Symbols / Routes | Current Documentation | Documentation Action |
|---|---|---|---|
| `src/index.js` | `app` (Express instance), `startServer` (function), `startHttpServer`, `startHttpsServer`, `setupGracefulShutdown`, env-driven gating (`isMainModule`, `shouldStart`) | Existing JSDoc on most blocks; missing `@throws`, complete `@returns` types on all paths, and `@example` for `startServer`/`setupGracefulShutdown` | Enhance JSDoc (R1); cite from README "Code Walkthrough" |
| `src/config/cors.config.js` | `corsOptions`, `getConfiguredOrigins`, `getAllowedOrigins`, `isOriginAllowed` | JSDoc complete | Reference from README "Configuration Reference" and "Code Walkthrough"; do not modify source |
| `src/config/helmet.config.js` | `helmetConfig` | JSDoc complete | Reference from README "Security Headers" sub-section; do not modify source |
| `src/config/rateLimit.config.js` | `rateLimitConfig`, `authLimiterConfig`, `publicLimiterConfig`, `getWindowMs`, `getLimit` | JSDoc complete | Reference from README "Rate Limiting" walkthrough; do not modify source |
| `src/config/ssl.config.js` | `sslConfig`, `hasSSLCredentials`, `getSSLCredentials`, `getHTTPSOptions`, `getValidatedSSLCredentials`, `logSSLConfiguration` | JSDoc complete | Reference from README "TLS/SSL Certificate Setup" and "Deployment" sections; do not modify source |
| `src/middleware/errorHandler.js` | `errorHandler` (default export), `notFoundHandler`, `asyncHandler`, `createError` | JSDoc complete | Cite error envelope schema in README "API Reference → Error Responses"; do not modify source |
| `src/middleware/rateLimiter.js` | `generalLimiter`, `authLimiter`, `publicLimiter`, `createCustomLimiter` | JSDoc complete | Cite limiter profiles in README "API Reference → Rate Limits" table; do not modify source |
| `src/middleware/validator.js` | `validateRequest`, `validateString`, `validateEmail`, `validateInteger`, `validateBoolean`, `validateId`, `sanitizeString`, `sanitizeHtml`, `sanitizeArray`, `createPaginationValidators` | JSDoc complete | Cite validation pipeline in README "Code Walkthrough"; do not modify source |
| `src/routes/index.js` | API root handler `GET /`, `validateRequest` re-export, default router | JSDoc complete | Document `GET /api` and aggregator behavior in README "API Reference"; do not modify source |
| `src/routes/health.routes.js` | `GET /`, `GET /ready`, `GET /live`, `GET /info` | JSDoc complete | Document all four endpoints in README "API Reference → Health"; do not modify source |

**Public API Endpoints Requiring User-Facing Documentation:**

| Endpoint | HTTP Method | Source | Rate Limit Profile | Current README Coverage | Documentation Required |
|---|---|---|---|---|---|
| `/api` | GET | `src/routes/index.js` lines 62–75 | `generalLimiter` | Not documented | Add to API Reference with response example |
| `/api/health` | GET | `src/routes/health.routes.js` lines 57–62 | `publicLimiter` | Mentioned at lines 207–221 of README | Expand: response schema, status codes, rate limit |
| `/api/health/ready` | GET | `src/routes/health.routes.js` lines 88–114 | `publicLimiter` | Not documented | Add: 200 vs 503 semantics, `checks` map shape |
| `/api/health/live` | GET | `src/routes/health.routes.js` lines 133–139 | `publicLimiter` | Not documented | Add: liveness probe semantics, uptime field |
| `/api/health/info` | GET | `src/routes/health.routes.js` lines 150–159 | `publicLimiter` | Not documented | Add: non-sensitive metadata schema |
| `* (404 catchall)` | * | `notFoundHandler` from `src/middleware/errorHandler.js` | n/a | Not documented | Add: 404 error envelope shape |

**Server Lifecycle Functions Requiring Enhanced JSDoc (R1 target):**

| Function | File / Line | Existing JSDoc Coverage | JSDoc Enhancements Required |
|---|---|---|---|
| `startHttpServer(port)` | `src/index.js:185` | `@param`, `@returns` | Add `@example`, `@throws` for `EADDRINUSE`/`EACCES`, expand `@returns` description |
| `startHttpsServer(port)` | `src/index.js:202` | `@param`, `@returns` | Add `@example`, `@throws` for credential read failures, document early return paths in description |
| `startServer()` | `src/index.js:239` | Description block only | Add `@returns {void}`, `@example`, document side effects (mutates `servers` holder, registers signal handlers) |
| `setupGracefulShutdown()` | `src/index.js:280` | Description block only | Add `@returns {void}`, `@example`, document each registered signal handler (`SIGTERM`, `SIGINT`, `uncaughtException`, `unhandledRejection`) |
| Module-level constants `app`, `isProduction`, `PORT`, `HTTPS_PORT`, `servers` | `src/index.js:44, 49, 50, 51, 174` | Some `@type` tags present | Ensure each has `@type`, `@constant`, and a one-line description |
| Default export object `{ app, startServer }` | `src/index.js:344` | Inline comment only | Add `@exports` block enumerating exported names and intended consumers |

**Configuration Options Requiring Documentation:**

| Configuration Variable | Default | Source File | Currently Documented In |
|---|---|---|---|
| `NODE_ENV` | `development` | `src/index.js:49` | `.env.example`, README (partial) |
| `PORT` | `3000` | `src/index.js:50` | `.env.example`, README |
| `HTTPS_PORT` | `443` | `src/index.js:51` | `.env.example`, README |
| `SSL_KEY_PATH` | env-dependent | `src/config/ssl.config.js` | `.env.example`, README |
| `SSL_CERT_PATH` | env-dependent | `src/config/ssl.config.js` | `.env.example`, README |
| `CORS_ALLOWED_ORIGINS` | empty (prod), defaults+empty (dev) | `src/config/cors.config.js:62` | `.env.example`, README |
| `RATE_LIMIT_WINDOW_MS` | 60s (dev) / 900s (prod) | `src/config/rateLimit.config.js:47` | `.env.example`, README |
| `RATE_LIMIT_MAX` | 1000 (dev) / 100 (prod) | `src/config/rateLimit.config.js` | `.env.example`, README |
| `TRUST_PROXY` | `false` | `src/index.js:64` | `.env.example`, README |
| `START_SERVER` | unset | `src/index.js:331` | Not documented |
| `NO_AUTO_START` | unset | `src/index.js:337` | Not documented |
| `APP_VERSION` | unset | `src/routes/index.js:66`, `src/routes/health.routes.js:40` | Not documented |
| `RATE_LIMIT_WHITELIST` | unset | `src/config/rateLimit.config.js` (skip helper) | Not documented |
| `npm_package_version` | npm-injected | `src/routes/index.js:66`, `src/routes/health.routes.js:40` | Not documented |

The currently undocumented variables (`START_SERVER`, `NO_AUTO_START`, `APP_VERSION`, `RATE_LIMIT_WHITELIST`, `npm_package_version`) are added to the new "Configuration Reference" table in `README.md`.

**Features Requiring User-Facing Walkthroughs:**

| Feature | Source Location(s) | Current Coverage | Documentation Gap |
|---|---|---|---|
| Nine-step middleware pipeline | `src/index.js:53–164` | High-level mention in README | Step-by-step prose + Mermaid sequence diagram |
| CORS origin validation flow | `src/config/cors.config.js:127–154` | Not documented as a flow | Mermaid flowchart in Code Walkthrough |
| HTTP+HTTPS dual-server bootstrap | `src/index.js:174–272` | Brief sentence in README | Lifecycle Mermaid + step-by-step explanation |
| Graceful shutdown sequence | `src/index.js:280–323` | Not documented | Sequence diagram + signal-handler matrix |
| Rate limit error response envelope | `src/middleware/rateLimiter.js:33–46` | Not documented | API Reference → Error Responses table |
| Validation error response envelope | `src/middleware/validator.js:32–50` | Not documented | API Reference → Error Responses table |

### 0.3.2 Documentation Gap Analysis

Given the requirements and repository analysis, documentation gaps include:

**Undocumented public API endpoints:** `/api`, `/api/health/ready`, `/api/health/live`, `/api/health/info` — none currently have a documented response schema in `README.md`. The Blitzy platform fills these gaps in the new "API Reference" section.

**Missing user guides:**

- No deployment guide exists — addressed by the new `## Deployment` section.
- No code walkthrough exists — addressed by the new `## Code Walkthrough` section.
- No documented error response catalogue exists — addressed by the new "API Reference → Error Responses" sub-section.

**Incomplete server-lifecycle documentation:**

- `startServer()` lacks an `@returns` tag, `@example`, and prose explaining the order in which it starts HTTP, attempts HTTPS, logs configuration, and registers shutdown handlers.
- `setupGracefulShutdown()` does not enumerate all four signal/error sources it handles (`SIGTERM`, `SIGINT`, `uncaughtException`, `unhandledRejection`).

**Outdated/scattered configuration documentation:** Environment variables `START_SERVER`, `NO_AUTO_START`, `APP_VERSION`, `RATE_LIMIT_WHITELIST`, and `npm_package_version` are read by the codebase but absent from `.env.example` and `README.md`. These variables are surfaced in the new consolidated Configuration Reference table.

**Missing diagrams:** No visual representations of the middleware pipeline, request lifecycle, or graceful-shutdown sequence currently exist anywhere in the repository's user-facing documentation. Mermaid diagrams are added to fill this gap.

**Filename mismatch:** The user prompt's `server.js` does not exist. The new README documents the actual entry point (`src/index.js`) and contains a brief explanatory note so future readers searching for `server.js` are immediately redirected.

## 0.4 Documentation Implementation Design

### 0.4.1 Documentation Structure Planning

The Blitzy platform consolidates all user-facing documentation into a single comprehensive `README.md` at the repository root rather than creating a `docs/` folder hierarchy. This decision is driven by:

- The user's prompt explicitly requests "a comprehensive README" — a single artifact, not a documentation site.
- The repository has no documentation generator configured (no `mkdocs.yml`, no `docusaurus.config.js`).
- A single Markdown file is GitHub-renderable, version-controlled, and discoverable without additional tooling.

The target structure for the consolidated `README.md` is:

```
README.md
├── # Secure Express.js API (Title + tagline)
├── ## Table of Contents
├── ## Overview                           (project purpose, security posture, status)
├── ## Architecture                       (component map, mermaid diagrams)
├── ## Project Structure                  (directory layout + server.js → src/index.js note)
├── ## Prerequisites                      (Node 20+, npm 10+, OpenSSL)
├── ## Installation                       (clone, install, .env, certs)
├── ## Configuration                      (full env-var reference table)
├── ## Running the Application            (dev, production, npm scripts)
├── ## API Reference                      (every endpoint, response, error envelope)
│   ├── Conventions
│   ├── Endpoints
│   │   ├── GET /api
│   │   ├── GET /api/health
│   │   ├── GET /api/health/ready
│   │   ├── GET /api/health/live
│   │   └── GET /api/health/info
│   ├── Rate Limit Profiles
│   └── Error Responses
├── ## Code Walkthrough                   (inline explanations of pipeline + bootstrap)
│   ├── Server Bootstrap (src/index.js)
│   ├── Middleware Pipeline
│   ├── CORS Origin Validation
│   ├── Helmet Security Headers
│   ├── Rate Limiting Profiles
│   ├── Input Validation
│   └── Error Handling
├── ## Security Features                  (preserved from existing README)
├── ## Security Testing                   (preserved from existing README)
├── ## TLS/SSL Certificate Setup          (preserved + cross-linked from Deployment)
├── ## Environment-Specific Configuration (preserved)
├── ## Deployment                         (NEW: production hardening, certs, proxy, signals, smoke tests)
│   ├── Pre-Deployment Checklist
│   ├── Production Environment Variables
│   ├── TLS Certificate Provisioning
│   ├── Reverse Proxy Configuration
│   ├── Process Management & Signal Handling
│   ├── Manual Deployment Workflow
│   └── Post-Deployment Verification
├── ## Troubleshooting                    (preserved + extended)
└── ## License                            (preserved)
```

The existing eleven sections of `README.md` are preserved by either retaining their content verbatim or extending them; three new top-level sections are added: `## Architecture`, `## Project Structure`, `## API Reference`, `## Code Walkthrough`, and `## Deployment`.

### 0.4.2 Content Generation Strategy

**Information Extraction Approach:**

- Extract API signatures, route paths, and response shapes from `src/routes/index.js` and `src/routes/health.routes.js` by reading the literal `router.get(...)` handler bodies and the `res.status(...).json({...})` payloads.
- Extract environment variable defaults and parsing logic from `src/index.js`, `src/config/cors.config.js`, `src/config/rateLimit.config.js`, and `src/config/ssl.config.js` by reading the `process.env.*` access points and the helper functions that parse them.
- Extract the middleware ordering from `src/index.js` lines 53–164 (the nine-step `// MIDDLEWARE STACK (Security Order)` block) and convert it into both prose and a Mermaid sequence diagram.
- Extract error response shapes from `src/middleware/errorHandler.js` lines 22–110 (the `formatErrorResponse` function) and convert them into a Markdown table mapping error type → status code → JSON envelope.
- Generate examples for each API endpoint by issuing the same `curl` requests already documented in `README.md` lines 207–213 and capturing the actual response shape from the route handlers.

**Template Application:** No user-supplied template exists. The de-facto template is the existing `README.md` style — Markdown tables for variables, fenced shell blocks for commands, and second-level headings for major sections. New content matches this style.

**Documentation Standards:**

- All Markdown is CommonMark/GFM-compatible and uses `#`/`##`/`###` heading hierarchy.
- Mermaid diagrams are embedded in fenced blocks tagged with the `mermaid` language identifier so GitHub renders them inline.
- Code examples use fenced blocks tagged with the appropriate language (`bash`, `javascript`, `json`).
- Source citations are inline parenthetical references in the form `(Source: src/index.js:LINE_NUMBER)` immediately after a claim, or as a "Source:" line below a code snippet.
- Tables are used for parameter descriptions, environment variables, return values, and rate limit profiles.
- Terminology is consistent with the existing codebase: "middleware", "router", "limiter", "validator", "credentials" (for TLS), "origin" (for CORS), "envelope" (for response shape).

### 0.4.3 Diagram and Visual Strategy

The Blitzy platform produces the following Mermaid diagrams. Each is embedded directly in `README.md`.

**Diagram D1 — Architecture & Component Relationships (in `## Architecture`):**

```mermaid
graph TB
    Client[HTTP/HTTPS Client] --> Bootstrap[src/index.js<br/>Express App]
    Bootstrap --> RL[generalLimiter<br/>src/middleware/rateLimiter.js]
    RL --> CORS[cors corsOptions<br/>src/config/cors.config.js]
    CORS --> Helmet[helmet helmetConfig<br/>src/config/helmet.config.js]
    Helmet --> Body[express.json + urlencoded]
    Body --> Routes[/api router<br/>src/routes/index.js/]
    Routes --> Health[/api/health router<br/>src/routes/health.routes.js/]
    Routes --> NotFound[notFoundHandler]
    NotFound --> ErrHandler[errorHandler<br/>src/middleware/errorHandler.js]
```

**Diagram D2 — Inbound Request Lifecycle (in `## Code Walkthrough → Middleware Pipeline`):**

```mermaid
sequenceDiagram
    participant C as Client
    participant L as generalLimiter
    participant CO as cors
    participant H as helmet
    participant B as bodyParser
    participant R as router
    participant E as errorHandler
    C->>L: HTTP request
    L->>CO: pass (or 429)
    CO->>H: pass (or CORS error)
    H->>B: pass (sets sec headers)
    B->>R: pass (parsed body)
    R->>C: 200/2xx response
    R->>E: forwards thrown errors
    E->>C: JSON error envelope
```

**Diagram D3 — Server Bootstrap & Graceful Shutdown (in `## Code Walkthrough → Server Bootstrap`):**

```mermaid
flowchart TD
    Main[Main module entry] --> Gate{shouldStart?}
    Gate -- no --> Export[export app, startServer]
    Gate -- yes --> StartHttp[startHttpServer PORT]
    StartHttp --> CheckSSL{hasSSLCredentials?}
    CheckSSL -- yes --> StartHttps[startHttpsServer HTTPS_PORT]
    CheckSSL -- no --> LogHttp[Log: HTTP-only mode]
    StartHttps --> LogConfig[Log effective config]
    LogHttp --> LogConfig
    LogConfig --> Shutdown[setupGracefulShutdown]
    Shutdown --> Wait[Listen for SIGTERM/SIGINT]
    Wait --> CloseHttps[Close HTTPS first]
    CloseHttps --> CloseHttp[Close HTTP]
    CloseHttp --> Exit[process.exit 0]
```

**Diagram D4 — CORS Origin Validation Decision Flow (in `## Code Walkthrough → CORS Origin Validation`):**

```mermaid
flowchart TD
    Req[Incoming request] --> HasOrigin{Origin header present?}
    HasOrigin -- no --> Allow[Allow: same-origin or non-browser]
    HasOrigin -- yes --> InList{Origin in allowlist?}
    InList -- yes --> Allow
    InList -- no --> IsDev{Development mode?}
    IsDev -- yes --> Localhost{Matches localhost regex?}
    Localhost -- yes --> Allow
    Localhost -- no --> Reject[Reject with CORS error]
    IsDev -- no --> Reject
```

**Visual Asset Inventory:**

- No screenshots are required; the API has no UI surface.
- No external image binaries are introduced; all visuals are inline Mermaid blocks rendered by GitHub.
- No architecture diagrams beyond the four Mermaid blocks above are required for the user's prompt.

## 0.5 Documentation File Transformation Mapping

### 0.5.1 File-by-File Documentation Plan

The table below enumerates every documentation file that will be created, updated, deleted, or referenced. The target documentation file is listed first in each row.

Documentation Transformation Modes:

- **CREATE** — Create a new documentation file
- **UPDATE** — Update an existing documentation file
- **DELETE** — Remove an obsolete documentation file
- **REFERENCE** — Use as an example for documentation style and structure

| Target Documentation File | Transformation | Source Code/Docs | Content / Changes |
|---|---|---|---|
| `README.md` | UPDATE | `README.md` (existing), `src/index.js`, `src/routes/index.js`, `src/routes/health.routes.js`, `src/config/*.config.js`, `src/middleware/*.js`, `.env.example`, `package.json` | Restructure into eleven canonical sections; add `## Architecture`, `## Project Structure` (with server.js → src/index.js note), `## API Reference`, `## Code Walkthrough`, `## Deployment`; preserve existing `Security Features`, `Security Testing`, `Security Headers`, `TLS/SSL Certificate Setup`, `Environment-Specific Configuration`, `Troubleshooting`, and `License` content; embed Mermaid diagrams D1–D4; consolidate full env-var reference; document all five `/api` endpoints with response examples; add error envelope catalogue |
| `src/index.js` | UPDATE | `src/index.js` (existing) | Documentation-only edits: enhance JSDoc on `startHttpServer`, `startHttpsServer`, `startServer`, `setupGracefulShutdown` with `@example`, `@throws`, full `@returns` types; add JSDoc tags on module-level constants `app`, `isProduction`, `PORT`, `HTTPS_PORT`, `servers`; document `isMainModule`/`shouldStart` gating; preserve all existing JSDoc verbatim and ALL executable JavaScript verbatim |
| `.env.example` | UPDATE | `.env.example` (existing) | Add documentation comments for the four currently undocumented variables: `START_SERVER`, `NO_AUTO_START`, `APP_VERSION`, `RATE_LIMIT_WHITELIST`; preserve all existing entries verbatim. (This update keeps the README's Configuration Reference table consistent with the canonical environment template.) |
| `src/config/cors.config.js` | REFERENCE | n/a | Use as the JSDoc style exemplar (rich `@param`/`@returns`/`@example`/`@see` annotations) when enhancing `src/index.js` |
| `src/config/helmet.config.js` | REFERENCE | n/a | Use as the style exemplar for documenting configuration-object exports with `@property` tags |
| `src/middleware/errorHandler.js` | REFERENCE | n/a | Use as the source of truth for the error response envelope schema cited in README "API Reference → Error Responses" |
| `src/routes/health.routes.js` | REFERENCE | n/a | Use as the source of truth for response payloads cited in README "API Reference → Health" |

There are **no CREATE rows** in this transformation map: the user's request explicitly names a comprehensive `README.md` (singular), and the repository has no documentation generator that would benefit from a `docs/` folder. There are **no DELETE rows**: no obsolete documentation files were detected.

The `.env.example` UPDATE row is included as a tightly-scoped documentation-comment change so the README's Configuration Reference table can authoritatively cite `.env.example` as the canonical template. This change adds only `# ...` comment lines; it does not alter any variable values.

This list is exhaustive — no documentation file is left as "pending" or "to be discovered".

### 0.5.2 New Documentation Files Detail

No new documentation files are created in this task. All deliverables are expressed as updates to `README.md` and `src/index.js` (with a small ancillary update to `.env.example`).

### 0.5.3 Documentation Files to Update Detail

**File: `README.md`**

- Type: User-facing onboarding + API reference + deployment runbook + code walkthrough
- Source(s) cited: `src/index.js`, `src/routes/index.js`, `src/routes/health.routes.js`, `src/config/cors.config.js`, `src/config/helmet.config.js`, `src/config/rateLimit.config.js`, `src/config/ssl.config.js`, `src/middleware/errorHandler.js`, `src/middleware/rateLimiter.js`, `src/middleware/validator.js`, `.env.example`, `package.json`
- New sections to add:
    - `## Overview` — concise project summary, license, status
    - `## Architecture` — Mermaid Diagram D1, narrative description of the layered design (entry → config → middleware → routes)
    - `## Project Structure` — directory tree (mirroring tech spec section 9.4.1) and the explanatory note that the server bootstrap file is `src/index.js` (there is no `server.js`)
    - `## API Reference` — endpoints, request/response examples, rate limit profiles, error envelope catalogue
    - `## Code Walkthrough` — narrated tour of `src/index.js` with citations, Mermaid Diagrams D2–D4, short JS snippets (no more than 3 lines)
    - `## Deployment` — pre-deployment checklist, production env vars, TLS provisioning options, reverse-proxy considerations, signal handling, manual deployment workflow, post-deployment verification
- Sections to update in place:
    - `## Table of Contents` — regenerate to reflect the new structure
    - `## Prerequisites`, `## Installation`, `## Configuration`, `## Running the Application` — reorganize and lightly extend; ensure variable references match the new Configuration Reference table
    - `## Troubleshooting` — extend with deployment-specific issues (missing CA certs, proxy IP issues, signal-handling timeouts)
- Sections to preserve verbatim: `## Security Features`, `## Security Testing`, `## Security Headers`, `## TLS/SSL Certificate Setup`, `## Environment-Specific Configuration`, `## License`
- Diagrams to embed: Mermaid D1, D2, D3, D4 (defined in 0.4.3)
- Source citations: every claim about behavior is cited with `(Source: <relative-path>:<line>)`
- Key citations: `src/index.js:44`, `src/index.js:174`, `src/index.js:185`, `src/index.js:202`, `src/index.js:239`, `src/index.js:280`, `src/routes/health.routes.js:57`, `src/middleware/errorHandler.js:29`, `src/config/cors.config.js:127`

**File: `src/index.js`**

- Type: JSDoc enhancement (documentation comments only; no executable code mutation)
- Source: `src/index.js` itself
- Annotations to add or expand:
    - `@module src/index` (preserve existing module-head block; ensure `@module` is present)
    - On `app` (line 44): add `@type {express.Application}` (preserve existing) and `@constant`
    - On `isProduction`, `PORT`, `HTTPS_PORT` (lines 49–51): add `@constant`, `@type`, and one-line description
    - On `servers` holder (line 174): add `@type` and a description of its lifecycle role
    - On `startHttpServer(port)` (line 185): expand with `@example`, `@throws {Error} EADDRINUSE`, full `@returns {http.Server}`
    - On `startHttpsServer(port)` (line 202): expand with `@example`, `@throws {Error}` for SSL credential failures, document the early-return paths in the description
    - On `startServer()` (line 239): add `@returns {void}`, `@example`, document side effects (mutates `servers`, registers signal handlers via `setupGracefulShutdown`)
    - On `setupGracefulShutdown()` (line 280): add `@returns {void}`, `@example`, enumerate every registered handler (`SIGTERM`, `SIGINT`, `uncaughtException`, `unhandledRejection`)
    - On `isMainModule` / `shouldStart` (lines 327, 335): add JSDoc explaining the auto-start gating logic and the `START_SERVER`/`NO_AUTO_START` environment variables
    - On the `export { app, startServer }` line: add a JSDoc block with `@exports` tag explaining intended consumers (tests, embedders)
- Constraint: no executable JavaScript may be modified — only `/** ... */` comment blocks may be added or expanded
- Key citations: cross-references to `src/config/ssl.config.js` (`hasSSLCredentials`, `getSSLCredentials`), `src/middleware/rateLimiter.js` (`generalLimiter`), `src/middleware/errorHandler.js` (`notFoundHandler`, `errorHandler`)

**File: `.env.example`**

- Type: Documentation-comment additions
- Source: `.env.example` itself, plus `src/index.js` and `src/config/rateLimit.config.js`
- Comments to add (above any newly documented variable; variable lines may be added in commented-out form for the four currently undocumented variables):
    - `START_SERVER` — explain the explicit start trigger when `process.argv[1]` does not point to `index.js`
    - `NO_AUTO_START` — explain the suppression mechanism for tests and embedders
    - `APP_VERSION` — fallback when `npm_package_version` is unavailable
    - `RATE_LIMIT_WHITELIST` — comma-separated list of trusted IPs to skip rate limiting
- Constraint: existing variable values and existing comments are preserved verbatim

### 0.5.4 Documentation Configuration Updates

No documentation generator is configured for this repository. Therefore there are no `mkdocs.yml`, `docusaurus.config.js`, `sphinx/conf.py`, `.readthedocs.yml`, or `typedoc.json` updates.

The `package.json` `"scripts"` block is **not** modified by this task. The user did not request a documentation build pipeline; the README is consumed directly by GitHub's Markdown renderer and Mermaid renderer.

### 0.5.5 Cross-Documentation Dependencies

- **Shared content:** The Configuration Reference table in `README.md` is the single source of truth for environment variables and is cross-referenced from `## Installation`, `## Running the Application`, `## Deployment`, and `## Troubleshooting`. `.env.example` remains the canonical template and is hyperlinked from `## Configuration` and `## Deployment`.
- **Navigation links between documents:** The new Code Walkthrough section uses anchor-style internal links (`[middleware pipeline](#middleware-pipeline)`) for intra-document navigation. `## Project Structure` links externally to `src/index.js`, `src/config/`, `src/middleware/`, `src/routes/` paths so readers can follow citations.
- **Table of contents:** `## Table of Contents` is regenerated to mirror the new section order. All entries are anchor links to GFM-slugified headings.
- **No glossary or index updates required:** No standalone glossary or index file exists; defined terms remain in-place where first used.

## 0.6 Dependency Inventory

### 0.6.1 Documentation Dependencies

This task introduces **no new runtime or build-time dependencies**. The deliverables are plain Markdown (consumed by GitHub's Markdown renderer) and JSDoc-style comment blocks (parsed by IDEs and any future JSDoc-emit step). The repository's existing dependencies are sufficient for both.

The table below lists the documentation-relevant tools and packages that are referenced by the Documentation Implementation Design. None are added to `package.json` for this task; they are listed for completeness so an operator can later add a generator step without re-discovering versions.

| Registry | Package Name | Version | Purpose | Status |
|---|---|---|---|---|
| n/a | Markdown (CommonMark + GFM) | n/a | README format, rendered by GitHub | Native (no dependency) |
| n/a | Mermaid (GitHub-rendered) | Native to GitHub since 2022 | Diagrams D1–D4 in `README.md` | Native (no dependency) |
| n/a | JSDoc tag syntax | n/a | Inline annotations in `src/index.js` | Native (no dependency) |
| npm | `jsdoc` | 4.0.x (latest stable, optional) | Optional future addition for emitting browseable HTML API docs from JSDoc tags; **not** added by this task | Not installed; recommended floor if introduced |
| npm | `jsdoc-to-markdown` | 9.x (optional) | Optional future addition for emitting `api.md` from JSDoc; **not** added by this task | Not installed |
| npm | `express` | ^4.21.0 | Already declared in `package.json`; documented by README API Reference | Installed (existing) |
| npm | `helmet` | ^8.1.0 | Already declared; documented in README Security Headers and Code Walkthrough | Installed (existing) |
| npm | `cors` | ^2.8.5 | Already declared; documented in README CORS walkthrough | Installed (existing) |
| npm | `express-rate-limit` | ^8.2.1 | Already declared; documented in README Rate Limit Profiles | Installed (existing) |
| npm | `express-validator` | ^7.3.1 | Already declared; documented in README Code Walkthrough → Input Validation | Installed (existing) |
| npm | `jest` | ^29.7.0 | Already declared (devDependency); referenced by README Security Testing | Installed (existing) |
| npm | `supertest` | ^7.0.0 | Already declared (devDependency); referenced by README Security Testing | Installed (existing) |
| npm | `nodemon` | ^3.1.0 | Already declared (devDependency); referenced by README Running the Application | Installed (existing) |
| platform | Node.js | `>=20.0.0` (per `package.json` `engines`); current sandbox: 22.22.2 | Runtime for documented commands (`npm run dev`, `npm start`, `npm test`) | Installed (sandbox v22.22.2) |
| platform | npm | 10.x or higher | Package manager used for documented installation steps | Installed (sandbox v11.1.0) |
| system tool | OpenSSL | system-provided | Generates self-signed development TLS certificates as documented in README TLS/SSL Certificate Setup | Available on most Linux/macOS hosts |
| system tool | Certbot (Let's Encrypt) | distribution-provided | Optional production TLS provisioning path documented in README Deployment | Operator-installed |

The exact existing-dependency versions above are sourced from `package.json` (`dependencies` and `devDependencies` blocks, lines 32–43) and verified against `package-lock.json`. JSDoc 4.0.x is the recommended floor based on web research confirming Node.js 12+ support; the project's Node.js 20+ runtime is comfortably supported.

### 0.6.2 Documentation Reference Updates

**Documentation files requiring link updates:**

- `README.md` — the regenerated Table of Contents must point to the new section anchors (`#overview`, `#architecture`, `#project-structure`, `#api-reference`, `#code-walkthrough`, `#deployment`) in addition to the preserved anchors.
- All existing internal anchor links in `README.md` (e.g., `(#tlsssl-certificate-setup)`, `(#troubleshooting)`) remain valid because the target headings are preserved.

**Link transformation rules:**

| Old Reference | New Reference | Apply To |
|---|---|---|
| Implicit "the server file" / "server.js" (if any) | `src/index.js` | All new prose in `README.md` |
| External library docs (Helmet, CORS, express-rate-limit, express-validator) | Same `https://...` URLs already cited in source-code `@see` tags | Cross-link from README walkthrough |
| Source-file citations | `(Source: src/<path>:<line>)` inline | All new prose in `README.md` |

**Anchors and slugs:** GFM auto-generates anchor slugs from heading text (lowercase, spaces → hyphens, punctuation stripped). The new sections produce these anchors:

- `#overview`
- `#architecture`
- `#project-structure`
- `#api-reference`
- `#code-walkthrough`
- `#deployment`
- `#prerequisites` (existing)
- `#installation` (existing)
- `#configuration` (existing)
- `#running-the-application` (existing)
- `#security-testing` (existing)
- `#security-headers` (existing)
- `#tlsssl-certificate-setup` (existing)
- `#environment-specific-configuration` (existing)
- `#troubleshooting` (existing)
- `#license` (existing)

No anchors are removed or renamed; backward compatibility for any external links to existing sections is preserved.

## 0.7 Coverage and Quality Targets

### 0.7.1 Documentation Coverage Metrics

**Current coverage analysis (pre-task baseline):**

| Coverage Domain | Currently Documented | Total | Coverage % |
|---|---|---|---|
| `src/index.js` server-bootstrap functions with full JSDoc (`@param`, `@returns`, `@example`, `@throws`) | 0 of 4 (description blocks present, but no `@example`/`@throws`) | 4 (`startHttpServer`, `startHttpsServer`, `startServer`, `setupGracefulShutdown`) | 0% (full JSDoc) / 100% (description-only) |
| `src/index.js` exported symbols documented | 1 of 2 (`app` partially, `startServer` not) | 2 (`app`, `startServer`) | 50% |
| Public API endpoints documented in `README.md` | 1 of 5 (`/health` mentioned only) | 5 (`/api`, `/api/health`, `/api/health/ready`, `/api/health/live`, `/api/health/info`) | 20% |
| Environment variables documented in README Configuration | 9 of 13 | 13 (full set listed in 0.3.1) | 69% |
| Error envelope schemas documented | 0 of 5 (validation, rate-limit, CORS, operational, generic) | 5 | 0% |
| Diagrams in user-facing documentation | 0 | At least 4 required (D1–D4) | 0% |

**Target coverage (post-task):**

| Coverage Domain | Target | Rationale |
|---|---|---|
| `src/index.js` server-bootstrap function JSDoc | 100% with `@param`, `@returns`, `@example`, `@throws`, `@see` | User R1 explicitly requests JSDoc on server.js functions |
| `src/index.js` exported symbols | 100% (`app`, `startServer`) | Required for any future JSDoc-to-HTML emit step |
| Public API endpoints documented in `README.md` | 100% (5 of 5) | User R3 explicitly requests API documentation |
| Environment variables in Configuration Reference | 100% (13 of 13) | Required for the deployment guide to be complete |
| Error envelope schemas documented | 100% (5 of 5: validation, rate-limit, CORS, operational, generic 4xx/5xx) | Required for API consumers to handle failures |
| Mermaid diagrams in `README.md` | 4 of 4 (D1 architecture, D2 request lifecycle, D3 server bootstrap, D4 CORS validation) | Required for inline code explanations to be tractable |
| Source citations on behavioral claims | 100% (every behavioral claim cites `<file>:<line>`) | Required for auditability |

**Coverage gaps to address:**

- `src/index.js` lifecycle functions: currently 0% with full JSDoc → target 100%. Focus on `@example` and `@throws`.
- API Reference: currently 20% (one endpoint loosely covered) → target 100% for all five endpoints with full request/response schemas.
- Error response catalogue: currently 0% → target 100% (five envelope shapes from `src/middleware/errorHandler.js`).
- Configuration Reference: currently 69% → target 100% by adding `START_SERVER`, `NO_AUTO_START`, `APP_VERSION`, `RATE_LIMIT_WHITELIST`.
- Visual diagrams: currently 0 → target 4 (D1, D2, D3, D4 from sub-section 0.4.3).

### 0.7.2 Documentation Quality Criteria

**Completeness requirements:**

- Every JSDoc block on a function in `src/index.js` includes a description, all `@param` tags with type and prose, an `@returns` tag (use `@returns {void}` where applicable), at least one `@example` for non-trivial functions, and `@throws` for any function that can propagate an Error.
- The README's `## API Reference → Endpoints` sub-section documents every route with: HTTP method, path, request semantics, request example (`curl`), response status code(s), response example (JSON), and the rate-limit profile applied.
- The README's `## Deployment` section covers pre-deployment checklist, production environment variables, TLS certificate provisioning (development self-signed + Let's Encrypt + commercial CA), reverse proxy configuration including `TRUST_PROXY=true` rationale, signal handling (SIGTERM/SIGINT/`uncaughtException`/`unhandledRejection` per `src/index.js:308–321`), manual deployment workflow, and post-deployment smoke tests.
- The README's `## Code Walkthrough` covers the nine-step middleware pipeline, the dual HTTP/HTTPS server bootstrap, the CORS origin validator, the helmet CSP environment-aware split, the three rate-limit profiles, the validation pipeline, and the centralized error handler — each with at least one source citation.

**Accuracy validation:**

- All code examples in `README.md` are verified to compile/execute against the current repository (`npm run dev`, `npm start`, `npm test`, `curl http://localhost:3000/api/health`).
- All API request/response examples are verified by reading the actual handler in `src/routes/index.js` and `src/routes/health.routes.js` and reproducing the exact JSON shape the handler emits.
- All environment variable defaults in the Configuration Reference table are verified by tracing them to their `process.env.*` access point and the parsing helper in the relevant config module.
- All JSDoc `@param` types in `src/index.js` are verified against the actual call sites (e.g., `port` is a `number`, the return is a Node `http.Server` or `https.Server`).
- All Mermaid diagrams are verified to render in the GitHub Markdown renderer (no unsupported features used).

**Clarity standards:**

- Technical accuracy with accessible language; OWASP terminology is used where relevant (e.g., "CSP", "HSTS", "CSRF", "MIME sniffing").
- Progressive disclosure: each section starts with a one-paragraph summary, then drills into detail, then provides examples.
- Consistent terminology across the README and the JSDoc: "middleware", "router", "limiter", "validator", "envelope", "credentials" (TLS), "origin" (CORS), "probe" (health), "shutdown signal" (process control).

**Maintainability:**

- Source citations of the form `(Source: src/<path>:<line>)` are placed inline so a future maintainer can locate the canonical source quickly.
- Configuration Reference table cites `.env.example` so the table and the template are kept in sync by mutual reference.
- A "Last reviewed" comment block at the head of `README.md` is **not** added (the user did not request one); the existing "Created by Blitzy" line remains as authorship signal.
- All examples derived from real repository code are kept short (no more than 3 lines per snippet) so they can be re-verified at a glance.

### 0.7.3 Example and Diagram Requirements

**Minimum examples per API endpoint:** at least one `curl` example AND one JSON response example per endpoint. For endpoints with multiple status codes (e.g., `/api/health/ready` returns 200 or 503), a separate response example is provided per status code.

**Minimum examples per JSDoc-annotated function:** at least one `@example` block for `startHttpServer`, `startHttpsServer`, `startServer`, and `setupGracefulShutdown`. Module-level constants do not require `@example`.

**Diagram types required:**

- Architecture / component diagram (Mermaid `graph TB`)
- Sequence diagram for inbound request lifecycle (Mermaid `sequenceDiagram`)
- Flowchart for server bootstrap & graceful shutdown (Mermaid `flowchart TD`)
- Flowchart for CORS origin validation decision logic (Mermaid `flowchart TD`)

**Code example testing:** All shell examples are runnable as documented; all JSON response examples are byte-equivalent (modulo dynamic timestamp/uptime fields) to what `src/routes/index.js` and `src/routes/health.routes.js` emit. JavaScript snippets in the Code Walkthrough are direct excerpts from the repository (no synthetic code) and are therefore implicitly tested by the existing 140-test Jest suite.

**Visual content freshness:** Diagrams are versioned alongside the README in Git; any future code change that alters the middleware order, the server bootstrap, or the CORS validator MUST be accompanied by a corresponding diagram update. This expectation is recorded in the `## Code Walkthrough` introduction.

## 0.8 Scope Boundaries

### 0.8.1 Exhaustively In Scope

**Documentation files to update (the only documentation files touched by this task):**

- `README.md` (root) — restructured and extended per 0.5.3
- `src/index.js` — JSDoc-only edits per 0.5.3 (no executable code changes)
- `.env.example` — explanatory comments added for `START_SERVER`, `NO_AUTO_START`, `APP_VERSION`, `RATE_LIMIT_WHITELIST` per 0.5.3

**JSDoc enhancements within `src/index.js`:**

- Module-head `@module` tag (preserve existing)
- Block above `app` constant (line 44) — `@type {express.Application}`, `@constant`
- Block above `isProduction`, `PORT`, `HTTPS_PORT` (lines 49–51) — `@type`, `@constant`, description
- Block above `servers` holder (line 174) — `@type`, lifecycle description
- Block above `startHttpServer(port)` (line 185) — `@param`, `@returns`, `@throws`, `@example`
- Block above `startHttpsServer(port)` (line 202) — `@param`, `@returns`, `@throws`, `@example`, document early-return paths
- Block above `startServer()` (line 239) — `@returns {void}`, `@example`, side-effects description
- Block above `setupGracefulShutdown()` (line 280) — `@returns {void}`, `@example`, full handler enumeration
- Block above `isMainModule` / `shouldStart` predicates (lines 327, 335) — auto-start gating description with cross-reference to `START_SERVER` and `NO_AUTO_START`
- Block above `export { app, startServer }` (line 344) — `@exports` enumeration

**README content additions:**

- `## Overview` (NEW)
- `## Architecture` (NEW) including Mermaid Diagram D1
- `## Project Structure` (NEW) including the directory tree and the server.js → src/index.js note
- `## API Reference` (NEW) including:
    - `### Conventions`
    - `### Endpoints` covering `GET /api`, `GET /api/health`, `GET /api/health/ready`, `GET /api/health/live`, `GET /api/health/info` (each with `curl`, response JSON, status codes)
    - `### Rate Limit Profiles` (general / auth / public)
    - `### Error Responses` (envelope schema + five error classes)
- `## Code Walkthrough` (NEW) including:
    - `### Server Bootstrap (src/index.js)` with Mermaid Diagram D3
    - `### Middleware Pipeline` with Mermaid Diagram D2
    - `### CORS Origin Validation` with Mermaid Diagram D4
    - `### Helmet Security Headers`
    - `### Rate Limiting Profiles`
    - `### Input Validation`
    - `### Error Handling`
- `## Deployment` (NEW) including:
    - `### Pre-Deployment Checklist`
    - `### Production Environment Variables`
    - `### TLS Certificate Provisioning` (self-signed dev / Let's Encrypt / commercial CA)
    - `### Reverse Proxy Configuration`
    - `### Process Management & Signal Handling`
    - `### Manual Deployment Workflow`
    - `### Post-Deployment Verification`

**README content updates (in place):**

- `## Table of Contents` — regenerated to reflect new and existing sections
- `## Prerequisites` — verified against `package.json` `engines`
- `## Installation` — referenced from new `## Configuration` section
- `## Configuration` — replaced with the consolidated 13-row Configuration Reference table sourced from `.env.example`, `src/config/cors.config.js`, `src/config/rateLimit.config.js`, `src/config/ssl.config.js`, and `src/index.js`
- `## Running the Application` — cross-linked to new `## Deployment` section
- `## Troubleshooting` — extended with deployment-specific scenarios (proxy IP, missing CA, signal-handling timeouts)

**README content preserved verbatim:**

- `# Secure Express.js API` title and tagline (lines 1–5)
- `## Security Features` (lines 22–56)
- `## Security Testing` (lines 223–287)
- `## Security Headers` (lines 318–355)
- `## TLS/SSL Certificate Setup` (lines 357–416)
- `## Environment-Specific Configuration` (lines 418–472)
- `## License` (lines 525–527)
- The closing security-note paragraph (line 531)

**Diagrams:**

- Mermaid D1 (Architecture)
- Mermaid D2 (Request Lifecycle)
- Mermaid D3 (Server Bootstrap & Graceful Shutdown)
- Mermaid D4 (CORS Origin Validation)

**Glob patterns explicitly in scope (no other files touched):**

- `README.md`
- `src/index.js`
- `.env.example`

### 0.8.2 Explicitly Out of Scope

The following items are explicitly excluded from this task and MUST NOT be touched:

- **All source code modifications other than JSDoc comments inside `src/index.js`** — no changes to `src/index.js` executable JavaScript (imports, declarations, function bodies, exports), no changes to `src/config/*.config.js`, `src/middleware/*.js`, `src/routes/*.js`. JSDoc in those modules is already exemplary and is referenced rather than rewritten.
- **Test file modifications** — `tests/security/*.test.js` are not modified (the user did not request test-documentation updates and the existing 140-test suite must remain stable).
- **`jest.config.js` and `package.json`** — no script additions, no dependency additions, no engine field changes. The user did not request a documentation build pipeline.
- **`package-lock.json`** — automatic regeneration is not triggered because no dependencies are added/removed.
- **`blitzy/documentation/Project Guide.md` and `blitzy/documentation/Technical Specifications.md`** — these are design artifacts maintained by the Blitzy delivery process, not user-facing documentation. They are referenced for context only.
- **Any feature additions, refactoring, performance work, or behavior changes** — this task is documentation-only.
- **Deployment configuration files (Dockerfiles, k8s manifests, CI/CD pipelines)** — none exist in the repository today and the user did not request creation of any.
- **Documentation generators (`mkdocs.yml`, `docusaurus.config.js`, `sphinx/conf.py`, `typedoc.json`, `jsdoc.json`)** — not in repository, not added.
- **External documentation hosting (Read the Docs, GitHub Pages, Vercel, Netlify)** — not configured, not added.
- **Documentation in languages other than English** — only the existing English README is maintained.
- **Authorship/license/contribution files (`CONTRIBUTING.md`, `CHANGELOG.md`, `CODE_OF_CONDUCT.md`)** — not requested by the user; not present in the repository today; not created.
- **Any item explicitly excluded by user instructions** — none beyond the above.

## 0.9 Execution Parameters

### 0.9.1 Documentation-Specific Instructions

**Documentation build command:** None. The `README.md` is rendered directly by GitHub's Markdown engine (with native Mermaid support). No build step is required.

If the operator later opts in to a JSDoc emit pipeline (out of scope for this task), the recommended invocation would be `npx jsdoc src/ -d docs/api` after adding `jsdoc@^4.0.0` as a devDependency. This is informational only.

**Documentation preview command:**

```bash
# Preview README.md locally as GitHub would render it (using grip; optional, operator-installed)

pip install grip && grip README.md
# Or open via VS Code: "Markdown: Open Preview" (Ctrl+Shift+V)

```

**Diagram generation command:** None. Mermaid diagrams are embedded as fenced Mermaid blocks (language identifier `mermaid`) and rendered by GitHub natively. No CLI generation step is required.

**Documentation deployment command:** None. The README is deployed implicitly when committed to the repository's default branch.

**Default format:** Markdown (CommonMark + GFM) with embedded Mermaid diagrams (rendered natively by GitHub since 2022).

**Citation requirement:** Every behavioral claim in `README.md` cites its source as `(Source: <relative-path>:<line>)` inline, or as a "Source:" line below a code snippet. Every JSDoc enhancement in `src/index.js` cross-references related modules via `@see`.

**Style guide to follow:**

- Markdown: existing `README.md` style (Markdown tables for env vars, fenced code blocks for shell/JS, sentence-case headings, Oxford comma).
- JSDoc: existing `src/config/cors.config.js` and `src/config/helmet.config.js` style — `@module` at file head, blank line between block description and `@param`/`@returns`/`@example`/`@see` tags, type annotations in `{Type}` form.

**Documentation validation:**

- Markdown lint (advisory): `npx markdownlint-cli2 README.md` (the operator may run this; not required by the task).
- Internal link checking (advisory): `npx markdown-link-check README.md` (the operator may run this; not required).
- JSDoc tag validation (advisory): the existing IDE/JSDoc tooling will surface any tag errors; no separate command is invoked.
- Mermaid syntax validation: GitHub's Markdown renderer surfaces syntax errors at render time; the operator confirms diagrams render after merge.

**Verification commands (post-task smoke tests):**

```bash
# Verify README renders (any of):

grip README.md                       # if grip is installed
cat README.md | head -50             # quick sanity check
# Verify the code in JSDoc-cited locations still compiles:

node --check src/index.js
# Verify the existing test suite still passes (documentation changes must not regress):

CI=true npm test -- --watchAll=false --ci
# Verify the security suite still passes:

CI=true npm run test:security -- --watchAll=false --ci
# Verify the API examples in the README produce the documented responses:

node src/index.js & SERVER_PID=$!
sleep 2
curl -s http://localhost:3000/api | python -m json.tool
curl -s http://localhost:3000/api/health | python -m json.tool
curl -s http://localhost:3000/api/health/ready | python -m json.tool
curl -s http://localhost:3000/api/health/live | python -m json.tool
curl -s http://localhost:3000/api/health/info | python -m json.tool
kill $SERVER_PID
```

**Pinned tool versions for any operator-side commands:**

| Tool | Version | Source |
|---|---|---|
| Node.js | `>=20.0.0` | `package.json` `engines.node` |
| npm | `>=10.0.0` | implied by Node 20 LTS bundling |
| OpenSSL | system-provided | optional, only for self-signed dev cert generation |

The Blitzy platform itself does not need any new tooling installed to author the documentation; the deliverables are plain text files.

## 0.10 Rules

### 0.10.1 User-Specified Implementation Rules

The user attached a single rules object to this project. Its contents are reproduced verbatim below as required by the section prompt's directive to capture all user-specified rules. Note that the rules content appears to contain placeholder/test text (including typos such as `ule 4`, repeated `Rule 3` and `Rule 4` entries, and a literal `asd`); the Blitzy platform preserves it exactly as supplied without inference, redaction, or correction.

**Rules Object — Name: `Test`**

```text
# New Rule

- Rule 1
- Rule 2
- Rule 3
- ule 4
- Rule 5424asdasd
- Rule 3
- Rule 4
- Rule 5424asdasd
- asd
```

**Operational handling of the user-specified rules:**

Because the rules content does not contain actionable, machine-interpretable directives (the entries are placeholders such as "Rule 1", "Rule 2", etc., with no verb-object structure), it cannot be mapped to specific implementation actions on the documentation deliverables. The Blitzy platform therefore proceeds with the documentation strategy as defined in sub-sections 0.1 through 0.9, while honouring the verbatim-preservation requirement above.

If at any later point the user replaces the placeholder content with concrete documentation directives (e.g., "All API responses MUST include a `requestId` field", "Every JSDoc block MUST cite the OWASP Top 10 category it addresses", or "Documentation MUST be authored in British English"), those directives would supersede the corresponding implicit choices made in this Agent Action Plan and the deliverables would be regenerated accordingly.

### 0.10.2 Implicit Documentation Rules Adopted by the Blitzy Platform

In the absence of actionable user-specified rules, the Blitzy platform applies the following self-imposed rules to ensure the documentation deliverables remain coherent and maintainable. These are derived from the section prompt's "RULES FOR DOCUMENTATION" guidance and the existing repository conventions:

- **Follow existing documentation style and structure** — the new content matches the table-driven, fenced-code-block style of the existing `README.md`.
- **Include Mermaid diagrams for all workflows** — the four diagrams D1–D4 cover architecture, request lifecycle, server bootstrap, and CORS validation.
- **Provide working code examples for every API endpoint** — each of the five `/api*` endpoints documented in the API Reference section has at least one `curl` example and one JSON response example.
- **Maintain minimal changes to existing documentation** — preserved sections are left verbatim; only the new sections introduce new prose, and existing prose is rewritten only where required by the new section structure.
- **Document all configuration options in table format** — the consolidated Configuration Reference table covers all 13 environment variables in a single Markdown table.
- **Include a troubleshooting subsection in the deployment guide** — common deployment issues (missing CA certs, proxy IP misconfiguration, signal-handling timeouts) are added to the existing `## Troubleshooting` section.
- **Add source-code citations for all technical details** — every behavioral claim cites the `<file>:<line>` location of its canonical source.
- **Keep documentation synchronized with code changes** — the `## Code Walkthrough` introduction explicitly notes that any change to the middleware order, the bootstrap, or the CORS validator MUST be accompanied by a corresponding diagram update.
- **Use consistent terminology** — terms like "middleware", "router", "limiter", "validator", "envelope", "credentials", "origin", "probe", and "shutdown signal" are used identically across the README and the JSDoc.
- **Preserve the user's literal prompt as the system-of-record requirement** — the original sentence ("Add JSDoc comments to server.js functions, create a comprehensive README with setup instructions, API documentation, deployment guide, and inline code explanations.") is preserved verbatim in 0.1.3 for traceability.

## 0.11 References

### 0.11.1 Files Examined in the Repository

Every file inspected during the preparation of this Agent Action Plan is enumerated below, grouped by purpose. All paths are relative to the repository root.

**Repository root inventory (used to identify scope):**

- `.env.example` — environment variable template; canonical source for the Configuration Reference table
- `README.md` — existing onboarding and security runbook; UPDATE target
- `jest.config.js` — Jest configuration (referenced for completeness; not modified)
- `package.json` — npm manifest, scripts (`start`, `dev`, `test`, `test:security`), engines (`>=20.0.0`), dependencies (express, helmet, cors, express-rate-limit, express-validator), devDependencies (jest, supertest, nodemon)
- `package-lock.json` — dependency lockfile (referenced for version verification; not modified)

**Source folder `src/`:**

- `src/index.js` — application entry point; UPDATE target for JSDoc enhancements (R1)
- `src/config/cors.config.js` — CORS configuration; REFERENCE only (JSDoc style exemplar)
- `src/config/helmet.config.js` — Helmet configuration; REFERENCE only
- `src/config/rateLimit.config.js` — rate-limit configuration; REFERENCE only
- `src/config/ssl.config.js` — TLS/HTTPS configuration; REFERENCE only
- `src/middleware/errorHandler.js` — centralized error handler; REFERENCE only (error envelope source)
- `src/middleware/rateLimiter.js` — rate-limiter middleware factory; REFERENCE only
- `src/middleware/validator.js` — input validator/sanitizer; REFERENCE only
- `src/routes/index.js` — `/api` router and `GET /api` endpoint; REFERENCE only (API Reference source)
- `src/routes/health.routes.js` — health probe routes; REFERENCE only (API Reference source)

**Test folder `tests/` (inspected for context only; not modified):**

- `tests/security/` — Jest + Supertest security regression suite (CORS, headers, rate limit, validation tests)

**Design documentation bundle `blitzy/documentation/` (referenced for background context only; not part of the user-facing deliverables):**

- `blitzy/documentation/Project Guide.md`
- `blitzy/documentation/Technical Specifications.md`

### 0.11.2 Tech Spec Sections Retrieved

The following sections of the Technical Specification document were retrieved via `get_tech_spec_section` for additional context during preparation:

- `1.1 Executive Summary` — confirms project name (`secure-express-api`), version (1.0.0), license (MIT), business purpose, and stakeholder map
- `9.4 PROJECT STRUCTURE` — confirms directory layout used in the new README's `## Project Structure` section, source-file responsibility table, and test suite organization
- `3.4 OPEN SOURCE DEPENDENCIES` — confirms exact versions of express (^4.21.0), helmet (^8.1.0), cors (^2.8.5), express-rate-limit (^8.2.1), express-validator (^7.3.1), jest (^29.7.0), supertest (^7.0.0), nodemon (^3.1.0) and the dependency security posture (zero npm-audit vulnerabilities)
- `3.3 FRAMEWORKS & LIBRARIES` — referenced via the section heading list for context (content already provided to the agent in prior context)

### 0.11.3 Web Searches Conducted

- **JSDoc latest stable version (npm):** confirmed JSDoc 4.0.x as the current stable release line and that <cite index="1-1">JSDoc supports stable versions of Node.js 12.0.0 and later</cite>, ensuring compatibility with the project's Node.js 20+ runtime requirement.
- **JSDoc tag conventions:** verified the canonical tag set (`@param`, `@returns`, `@throws`, `@example`, `@module`, `@type`, `@see`) used by the existing `src/config/` and `src/middleware/` modules and adopted as the standard for `src/index.js` enhancements.

### 0.11.4 User-Provided Attachments

Per the user's project setup, no file attachments were uploaded for this task. The following user-side metadata were considered:

| Item | Value | Notes |
|---|---|---|
| Setup Instructions | `npm` | Indicates npm is the package manager; satisfied by the existing `package.json` and `package-lock.json` |
| Environment Variables (names) | (none provided) | No additional secrets or env vars beyond those already declared in `.env.example` |
| Secrets (names) | (none provided) | n/a |
| Attached Files | (none) | The `/tmp/environments_files` directory does not exist in this environment |
| Implementation Rules | One rule object named `Test` | Reproduced verbatim in sub-section 0.10.1 |

### 0.11.5 Figma References

No Figma URLs, frames, or screens were provided for this task. Because the project is an API-only backend with no UI surface, no design-system alignment, no Figma analysis, and no `Design System Compliance` sub-section is required.

### 0.11.6 External Documentation URLs Cited in Source `@see` Tags

For completeness, the existing `@see` cross-references in the codebase that the new README walkthrough will hyperlink to are:

- `https://www.npmjs.com/package/cors` — cors middleware (cited in `src/config/cors.config.js`)
- `https://expressjs.com/en/resources/middleware/cors.html` — Express CORS docs (cited in `src/config/cors.config.js`)
- `https://helmetjs.github.io/` — Helmet documentation (cited in `src/config/helmet.config.js`)
- `https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP` — MDN CSP reference (cited in `src/config/helmet.config.js`)
- `https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Strict-Transport-Security` — MDN HSTS reference
- `https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-Frame-Options` — MDN X-Frame-Options reference
- `https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-Content-Type-Options` — MDN X-Content-Type-Options reference
- `https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Referrer-Policy` — MDN Referrer-Policy reference
- `https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-XSS-Protection` — MDN X-XSS-Protection reference
- `https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-DNS-Prefetch-Control` — MDN DNS-Prefetch reference
- `https://expressjs.com/en/advanced/best-practice-security.html` — Express security best practices
- `https://owasp.org/www-project-secure-headers/` — OWASP Secure Headers Project
- `https://ssl-config.mozilla.org/` — Mozilla SSL Configuration Generator
- `https://www.npmjs.com/package/express-rate-limit` — express-rate-limit package
- `https://express-validator.github.io/docs/` — express-validator documentation

These URLs are referenced as `@see` tags in the existing JSDoc and re-surfaced as Markdown hyperlinks in the new README's Code Walkthrough section so readers can drill from prose into authoritative external documentation.

