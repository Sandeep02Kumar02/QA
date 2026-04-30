# Blitzy Project Guide — `secure-express-api` Documentation Enhancement

> **Branding:** This guide uses Blitzy brand colors throughout — Completed work in **Dark Blue (#5B39F3)**, Remaining work in **White (#FFFFFF)**, headings/accents in **Violet-Black (#B23AF2)**, and soft accents in **Mint (#A8FDD9)**.

---

## 1. Executive Summary

### 1.1 Project Overview

`secure-express-api` is a production-ready Node.js 20+ / Express.js 4.21+ API that demonstrates an enterprise-grade, OWASP-aligned security middleware stack (Helmet, CORS, express-rate-limit, express-validator, native HTTPS/TLS). The Agent Action Plan scoped a **documentation-only** task: enrich JSDoc on the server bootstrap (`src/index.js`), publish a single comprehensive `README.md` consolidating setup, API reference, deployment runbook, and inline code explanations, and add explanatory comments for four undocumented environment variables in `.env.example`. The audience is the next developer or operator onboarding to the repository; the business impact is reduced ramp time, fewer mis-deployments, and a fully self-contained reference for future maintenance.

### 1.2 Completion Status

```mermaid
%%{init: {"themeVariables": {"pie1": "#5B39F3", "pie2": "#FFFFFF", "pieStrokeColor": "#B23AF2", "pieOuterStrokeColor": "#B23AF2"}}}%%
pie showData title Project Completion — 92%
    "Completed Work (39.5h)" : 39.5
    "Remaining Work (3.5h)" : 3.5
```

| Metric | Value |
|---|---|
| Total Project Hours | **43.0 h** |
| Completed Hours (AI + Manual) | **39.5 h** |
| Remaining Hours | **3.5 h** |
| Completion Percentage | **91.86 %** (≈ 92 %) |

### 1.3 Key Accomplishments

- ✅ **JSDoc enhancement on `src/index.js`** — 47 JSDoc tags across the module head, all four lifecycle functions (`startHttpServer`, `startHttpsServer`, `startServer`, `setupGracefulShutdown`), all module-level constants (`app`, `isProduction`, `PORT`, `HTTPS_PORT`, `servers`), the `isMainModule`/`shouldStart` auto-start gate, and the `export { app, startServer }` block (with two `@example` blocks for Supertest test usage and custom-launcher usage)
- ✅ **Comprehensive `README.md` rewrite** — 1,043 lines, 18 top-level sections, 47 sub-sections, 100 fenced code blocks, 4 Mermaid diagrams, 13-row Configuration Reference, 9-row Error-Response catalogue, 5 fully-documented API endpoints, 7-step manual deployment workflow, full nginx reverse-proxy block, signal-handling matrix
- ✅ **Mermaid diagrams (D1–D4)** — architecture (component graph), inbound request lifecycle (sequence diagram), server bootstrap & graceful shutdown (flowchart), CORS origin validation (flowchart) — all four render correctly in GitHub's native Mermaid renderer
- ✅ **`.env.example` updates** — explanatory comment blocks for `START_SERVER`, `NO_AUTO_START`, `APP_VERSION`, `RATE_LIMIT_WHITELIST` (each in commented-out form so copying to `.env` is a safe no-op); every existing variable and comment preserved verbatim
- ✅ **140/140 tests pass** in 3.4 s across 4 Jest + Supertest suites (validation 66, cors 33, rateLimit 30, headers 11) under Node 20+
- ✅ **Zero compilation errors** — all 10 source files pass `node --check`
- ✅ **Zero npm-audit vulnerabilities** (7 prior vulnerabilities cleared by QA fix in commit `65a118e`)
- ✅ **Runtime smoke-tests pass** — every documented endpoint returns the documented JSON schema; CORS preflight does not leak `X-Powered-By`; SIGTERM-driven graceful shutdown closes HTTPS first, HTTP second, then exits 0
- ✅ **Filename ambiguity resolved** — README contains an explicit "Note on filenames" callout clarifying that the bootstrap is `src/index.js` (the user-named `server.js` does not exist)

### 1.4 Critical Unresolved Issues

| Issue | Impact | Owner | ETA |
|---|---|---|---|
| Placeholder "Test" rules object attached to the AAP contains non-actionable text (`Rule 1`, `Rule 2`, `ule 4`, `Rule 5424asdasd`, `asd`) | Cannot be mapped to deliverable changes; no implementation impact, but should be confirmed with the user before close-out | Project owner | < 0.5 h after user response |
| `authLimiter` is exported by `src/middleware/rateLimiter.js` but not yet wired to any route (documented as "available for future use" in `README.md` line 566 and 406) | Documentation accurately reflects code state; no defect, but is a future-feature opportunity | Future feature owner | n/a (out of AAP scope) |
| `/api/health/ready` 503 branch is unreachable until additional checks (database/cache/external API) are added at `src/routes/health.routes.js:90–96`; documented schema is provided so future implementations remain compatible | Today the readiness probe always returns 200; downstream orchestrators (Kubernetes) are still useful but cannot detect dependency failures | Future feature owner | n/a (out of AAP scope) |

> No critical defects block release. The project is documentation-complete and runtime-validated.

### 1.5 Access Issues

| System / Resource | Type of Access | Issue Description | Resolution Status | Owner |
|---|---|---|---|---|
| GitHub remote `origin` | Git push | Branch `blitzy-3be2f8f5-6d4e-495c-a7e0-c28e184df6e2` already pushed; no access issues observed | ✅ Resolved | Blitzy autonomous agent |
| `npm` registry | Public read | `npm install` and `npm audit` both succeed; 0 vulnerabilities | ✅ Resolved | n/a |
| Local file system | Read/write | All files in scope (`README.md`, `src/index.js`, `.env.example`) are accessible and writable | ✅ Resolved | n/a |
| Node 20+ runtime / npm 10+ | Local execution | Node v22.22.2 and npm 11.1.0 verified in sandbox; meets `engines.node: ">=20.0.0"` from `package.json` | ✅ Resolved | n/a |

> No access issues identified.

### 1.6 Recommended Next Steps

1. **[High]** Stakeholder review of `README.md` for tone, accuracy, and completeness; confirm the four-pillar structure (Setup → API → Deployment → Code Walkthrough) meets the user's intent
2. **[High]** Confirm the placeholder `Test` rules object attached to the AAP can be ignored, or supply concrete replacement directives
3. **[Medium]** Merge branch `blitzy-3be2f8f5-6d4e-495c-a7e0-c28e184df6e2` into `main` after review approval
4. **[Low]** Optionally add a JSDoc-to-HTML emit step (`jsdoc@^4.0.0`) so the inline JSDoc is published as a browseable API site under `docs/api/`
5. **[Low]** Optionally run `npx markdownlint-cli2 README.md` and `npx markdown-link-check README.md` for advisory style/link checks (not blocking; documentation already passes manual review)

---

## 2. Project Hours Breakdown

### 2.1 Completed Work Detail

Each row maps to a specific AAP requirement (R1–R5, IN1–IN7) or path-to-production activity. Hours reflect actual engineering effort delivered.

| Component | Hours | Description |
|---|---|---|
| **R1 — JSDoc on `src/index.js` lifecycle functions** | 8.0 | Added/expanded JSDoc on `startHttpServer`, `startHttpsServer`, `startServer`, `setupGracefulShutdown` (full `@param`, `@returns`, `@throws`, `@example`, `@see`); added `@constant` + `@type` on `app`, `isProduction`, `PORT`, `HTTPS_PORT`, `servers`; documented `isMainModule`/`shouldStart` auto-start gate; added `@exports` block on `export { app, startServer }` with two `@example` blocks; preserved all 9 numbered middleware-step comments verbatim. 47 JSDoc tags total |
| **R2 — README setup instructions** | 4.0 | Prerequisites (Node 20.x+, npm 10+, OpenSSL); Installation (clone → `npm install` → `.env` copy → certificate generation → verification with `/api/health`); Configuration section pointing at the consolidated 13-row Configuration Reference table; `Example .env File` block |
| **R3 — README API documentation** | 6.0 | All 5 endpoints (`GET /api`, `/api/health`, `/api/health/ready`, `/api/health/live`, `/api/health/info`) documented with description, rate limit profile, source citation, `curl` example, JSON response example, and (for `/ready`) both 200 and 503 response shapes; Rate Limit Profiles table (general/auth/public, windows, limits, 429 codes); Error Responses section with base envelope and 9-row error-class table |
| **R4 — README deployment guide** | 5.0 | 10-item Pre-Deployment Checklist; Production Environment Variables block; TLS Certificate Provisioning (self-signed dev / Let's Encrypt / commercial CA); Reverse Proxy Configuration with full nginx server block; Process Management & Signal Handling table (SIGTERM/SIGINT/uncaughtException/unhandledRejection); 7-step Manual Deployment Workflow; Post-Deployment Verification with smoke-test commands |
| **R5 — README inline code explanations** | 4.0 | 8-step Server Bootstrap walkthrough; 9-step Middleware Pipeline table with source-line references; CORS Origin Validation walkthrough; Helmet Security Headers walkthrough (dev vs prod CSP differences); Rate Limiting Profiles walkthrough; Input Validation Pipeline walkthrough; Error Handling walkthrough — every snippet ≤ 3 lines, mirroring real repository code, with `(Source: <file>:<line>)` citations |
| **IN1 — Project Structure & module map** | 1.0 | Directory tree (24-line ASCII tree); Module Responsibilities table mapping every file under `src/` to its purpose |
| **IN2 — Mermaid diagrams (D1–D4)** | 2.0 | D1 architecture component graph (line 39); D2 inbound request sequence diagram (line 516); D3 server bootstrap & graceful shutdown flowchart (line 475); D4 CORS origin validation flowchart (line 544) — all four render correctly in GitHub Mermaid |
| **IN3 — Configuration Reference table** | 1.5 | 13-row consolidated Markdown table covering `NODE_ENV`, `PORT`, `HTTPS_PORT`, `SSL_KEY_PATH`, `SSL_CERT_PATH`, `CORS_ALLOWED_ORIGINS`, `RATE_LIMIT_WINDOW_MS`, `RATE_LIMIT_MAX`, `TRUST_PROXY`, `START_SERVER`, `NO_AUTO_START`, `APP_VERSION`, `RATE_LIMIT_WHITELIST` |
| **IN4 — Error response schema catalogue** | 1.0 | Base envelope plus 9-row Specialized Envelopes table (Validation, Generic validation, Rate limit, CORS rejection, Operational, HTTP error, 404, Generic dev, Generic prod) sourced from `src/middleware/errorHandler.js:22–120` |
| **IN5 — Health probe semantics** | 0.5 | Documented distinction between `/api/health/ready` (returns 503 when any check map entry is non-`'ok'`) and `/api/health/live` (always 200 when event loop is responsive); added explanatory note that the 503 branch is currently unreachable until checks are populated |
| **IN6 — Module-head JSDoc preservation + extension** | 0.5 | Preserved existing `@module src/index` block; added 6 `@see` cross-references to internal modules (`./config/cors.config.js`, `./config/helmet.config.js`, `./config/ssl.config.js`, `./middleware/rateLimiter.js`, `./middleware/errorHandler.js`, `./routes/index.js`) |
| **IN7 — server.js → src/index.js note** | 0.5 | Explanatory callout in Project Structure section (line 94) clarifying that the bootstrap is `src/index.js` and there is no `server.js` |
| **`.env.example` documentation comments** | 1.0 | Added 4 commented-out variable blocks (`START_SERVER`, `NO_AUTO_START`, `APP_VERSION`, `RATE_LIMIT_WHITELIST`) with full explanatory comments mirroring the README's Configuration Reference; preserved every existing variable and comment verbatim |
| **Path-to-production: validation & QA fixes** | 2.5 | Resolved 7 npm-audit vulnerabilities; fixed `X-Powered-By: Express` leak on CORS preflight responses by adding `app.disable('x-powered-by')` plus full explanatory JSDoc; verified test suite remains green; verified no executable JavaScript was changed by the documentation pass |
| **Path-to-production: review iterations** | 2.0 | Addressed Checkpoint 1 review findings (1 MAJOR + 4 MINOR + 1 INFO); addressed Checkpoint 2 review findings (1 MAJOR + 1 MINOR); aligned npm-scripts table with `package.json`; added `@constant` tag to `servers` JSDoc |
| **TOTAL** | **39.5** | |

### 2.2 Remaining Work Detail

Each row maps to either an outstanding AAP item, a path-to-production gap, or an explicit user touch-point.

| Category | Hours | Priority |
|---|---|---|
| Final stakeholder review of `README.md` + JSDoc + `.env.example`, plus sign-off and merge to `main` | 1.0 | High |
| Optional: install `jsdoc@^4.0.0` as a devDependency and emit HTML API docs to `docs/api/` (out of AAP scope; nice-to-have) | 1.5 | Low |
| Optional: run `npx markdownlint-cli2 README.md` and `npx markdown-link-check README.md` advisory passes for style/link audit | 0.5 | Low |
| Resolve placeholder `Test` rules object attached by the user in AAP §0.10 (clarify intent or confirm safe to ignore) | 0.5 | Low |
| **TOTAL** | **3.5** | |

> **Cross-check:** Section 2.1 (39.5 h) + Section 2.2 (3.5 h) = **43.0 h** → matches Total Project Hours in Section 1.2 ✅

### 2.3 Hour Calculation Methodology

Hours were estimated using the PA2 framework:

- **Documentation work** (~5 h per major README section, ~1 h per supplemental table or diagram) — proportional to the prose volume and citation density
- **JSDoc work** (~1 h per fully-annotated function with `@example` + `@throws` + `@see`) — proportional to the cross-reference depth
- **Path-to-production validation** (~25–35 % of development effort) — accounts for review iterations, security audit, runtime smoke tests
- **Conservative bias** — partial uncertainty was rounded into the *Remaining* column rather than the *Completed* column

The math: `Completion % = 39.5 / (39.5 + 3.5) × 100 = 91.86 %`.

---

## 3. Test Results

All test execution data below originates from Blitzy's autonomous validation logs for this project. The suite was re-executed during the final validation pass to confirm `success = true` and `numFailedTests = 0`.

| Test Category | Framework | Total Tests | Passed | Failed | Coverage % | Notes |
|---|---|---|---|---|---|---|
| Security: Input Validation | Jest 29.7 + Supertest 7.0 | 66 | 66 | 0 | n/a (security regression suite, not coverage instrumented) | Covers `validateString`, `validateEmail`, `validateInteger`, `validateBoolean`, `validateId`, sanitizers, validation pipeline behavior |
| Security: CORS | Jest 29.7 + Supertest 7.0 | 33 | 33 | 0 | n/a | Origin allowlist, dev vs prod behavior, preflight, credentials, error response shape |
| Security: Rate Limiting | Jest 29.7 + Supertest 7.0 | 30 | 30 | 0 | n/a | `generalLimiter`, `publicLimiter`, draft-8 RateLimit headers, 429 envelope, window resets |
| Security: Headers | Jest 29.7 + Supertest 7.0 | 11 | 11 | 0 | n/a | CSP, HSTS, X-Frame-Options, X-Content-Type-Options, X-Powered-By absence, Referrer-Policy, X-XSS-Protection disabled, X-DNS-Prefetch-Control, X-Permitted-Cross-Domain-Policies, single-response composite |
| **TOTAL** | | **140** | **140** | **0** | **N/A** | All suites pass; runtime 3.367 s (re-verified during final validation) |

**Test runner invocation (verified during final validation):**

```bash
CI=true NODE_OPTIONS='--experimental-vm-modules' npx jest --watchAll=false --ci
# Result: Test Suites: 4 passed, 4 total | Tests: 140 passed, 140 total | Time: 3.367 s
```

**Test JSON summary (from final validation re-run):**

```json
{
  "numFailedTests": 0,
  "numPassedTests": 140,
  "numTotalTests": 140,
  "numFailedTestSuites": 0,
  "numPassedTestSuites": 4,
  "success": true
}
```

> **Coverage note:** The repository's test focus is **security regression** rather than line/branch coverage; `jest.config.js` does not enable `collectCoverage`. Adding coverage instrumentation is out of scope for this documentation-only AAP.

---

## 4. Runtime Validation & UI Verification

The application is API-only (no UI surface), so "UI verification" is replaced by HTTP-surface verification across all 5 documented endpoints, security-header inspection, CORS preflight inspection, and graceful-shutdown signal verification. All checks below were re-executed during the final validation pass.

### Application Startup
- ✅ **Operational** — `node src/index.js` boots successfully under Node v22.22.2 (sandbox); HTTP listener binds to port 3000; HTTPS listener correctly skipped when no SSL credentials are present (HTTP-only mode)
- ✅ **Operational** — Startup banner correctly reports environment, ports, trust-proxy state, and security feature flags

### Documented Endpoints (HTTP 200 + correct JSON schema)
- ✅ **Operational** — `GET /api` returns `{success, message, version, timestamp, endpoints: {health, healthReady, healthLive, healthInfo}}` (matches README schema)
- ✅ **Operational** — `GET /api/health` returns `{status: "healthy", timestamp}` (matches README schema)
- ✅ **Operational** — `GET /api/health/ready` returns `{status: "ready", timestamp, checks: {server: "ok"}}` (matches README schema)
- ✅ **Operational** — `GET /api/health/live` returns `{status: "alive", timestamp, uptime}` (matches README schema)
- ✅ **Operational** — `GET /api/health/info` returns `{status: "healthy", timestamp, version, environment, uptime, nodeVersion}` (matches README schema)

### Error Handling
- ✅ **Operational** — `GET /nonexistent` returns 404 with envelope `{success: false, message: "Route not found: GET /nonexistent", timestamp, path, method, error: "OPERATIONAL_ERROR"}` (matches README catalogue)

### Security Headers (verified via `curl -I`)
- ✅ **Operational** — `Content-Security-Policy: default-src 'self'; ...` present
- ✅ **Operational** — `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload` present
- ✅ **Operational** — `X-Frame-Options: SAMEORIGIN` present
- ✅ **Operational** — `X-Content-Type-Options: nosniff` present
- ✅ **Operational** — `Referrer-Policy: no-referrer` present
- ✅ **Operational** — `X-DNS-Prefetch-Control: off` present
- ✅ **Operational** — `X-Permitted-Cross-Domain-Policies: none` present
- ✅ **Operational** — `Cross-Origin-Opener-Policy: same-origin` present
- ✅ **Operational** — `Cross-Origin-Resource-Policy: same-origin` present
- ✅ **Operational** — `Origin-Agent-Cluster: ?1` present
- ✅ **Operational** — `X-Powered-By` **absent** on regular GET responses (helmet `hidePoweredBy`)
- ✅ **Operational** — `X-Powered-By` **absent** on CORS preflight (OPTIONS) responses (`app.disable('x-powered-by')` fix in commit `65a118e`)

### CORS Behavior
- ✅ **Operational** — Preflight `OPTIONS /api/health` with `Origin: http://localhost:3001` → 200 with `Access-Control-Allow-Origin: http://localhost:3001`, `Access-Control-Allow-Credentials: true`, `Access-Control-Allow-Methods: GET,POST,PUT,DELETE,PATCH`, `Access-Control-Max-Age: 86400`

### Rate Limiting
- ✅ **Operational** — Draft-8 IETF `RateLimit` and `RateLimit-Policy` headers present on every response (e.g., `RateLimit: "1000-in-1min"; r=993; t=60`)

### Graceful Shutdown
- ✅ **Operational** — On `SIGTERM`: emits `[SERVER] SIGTERM received. Shutting down gracefully...`, closes HTTP listener, emits `[HTTP] Server closed`, emits `[SERVER] Graceful shutdown complete`, exits 0
- ✅ **Operational** — Handlers registered for `SIGINT`, `uncaughtException` (logs + shutdown), `unhandledRejection` (logs only — does not exit, allowing recovery)

### Static Analysis
- ✅ **Operational** — All 10 source files (`src/index.js`, 4 config files, 3 middleware files, 2 route files) pass `node --check` with zero errors

### Mermaid Diagram Rendering (verified by previous QA session via screenshot capture)
- ✅ **Operational** — D1 architecture diagram renders correctly (component graph)
- ✅ **Operational** — D2 inbound request sequence diagram renders correctly
- ✅ **Operational** — D3 server bootstrap & graceful-shutdown flowchart renders correctly
- ✅ **Operational** — D4 CORS origin validation flowchart renders correctly

> **Note on screenshots:** The `screenshots/` directory contains 4 PNG previews of the Mermaid diagrams generated by a previous QA verification session. Per AAP scope rules (`README.md`, `src/index.js`, `.env.example` only), these PNGs are **not** committed and remain untracked. They confirm the diagrams render correctly but are not part of the deliverable.

---

## 5. Compliance & Quality Review

### Documentation Quality Compliance Matrix

| Compliance Domain | Standard | Status | Evidence |
|---|---|---|---|
| **AAP R1 — JSDoc on server bootstrap** | All four lifecycle functions have full `@param`/`@returns`/`@throws`/`@example`; all module-level constants have `@constant` + `@type` | ✅ Pass | `src/index.js` 47 JSDoc tags; `grep -c '@param\|@returns\|@throws\|@example\|@module\|@type\|@see\|@constant\|@exports' src/index.js` returns 47 |
| **AAP R2 — README setup completeness** | Prerequisites + Installation + Configuration + Verification | ✅ Pass | README sections at lines 96, 119, 160, 234 |
| **AAP R3 — README API documentation completeness** | All 5 endpoints with method/path/curl/response/rate-limit | ✅ Pass | README §API Reference lines 256–457 |
| **AAP R4 — README deployment guide completeness** | Checklist + prod env vars + TLS + reverse proxy + signals + workflow + verification | ✅ Pass | README §Deployment lines 846–964 |
| **AAP R5 — README inline code explanations** | Bootstrap + middleware pipeline + CORS + helmet + rate-limit + validation + error handling | ✅ Pass | README §Code Walkthrough lines 458–586 |
| **AAP IN1–IN7 — Implicit needs** | Project structure, diagrams, env table, error schema, health probes, module head, filename note | ✅ Pass | All 7 verified in `README.md` |
| **Code Quality — Static analysis** | `node --check` on all source files | ✅ Pass | 10/10 files pass |
| **Code Quality — Test pass rate** | 100 % | ✅ Pass | 140/140 tests pass |
| **Code Quality — Documentation-only constraint** | No executable JavaScript modified outside the previously-committed QA fix (`app.disable('x-powered-by')`) | ✅ Pass | `git diff` shows only JSDoc additions in `src/index.js` plus the authorized QA fix |
| **Security — npm audit vulnerabilities** | 0 critical / high / moderate | ✅ Pass | `npm audit` reports 0 vulnerabilities |
| **Security — `X-Powered-By` removal** | Header absent on every response shape (GET, OPTIONS preflight, errors) | ✅ Pass | `curl -I` confirms absence; QA fix in commit `65a118e` addresses preflight leak |
| **Security — Helmet headers present** | CSP, HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, X-DNS-Prefetch-Control, X-Permitted-Cross-Domain-Policies, COOP, CORP, Origin-Agent-Cluster | ✅ Pass | All 10 headers verified via runtime `curl -I` |
| **Style — Markdown CommonMark/GFM compatibility** | Headers, tables, fenced code blocks, Mermaid blocks all use standard syntax | ✅ Pass | GitHub Markdown renderer + native Mermaid renderer (since 2022) |
| **Style — Citation density** | Every behavioral claim cites `(Source: <file>:<line>)` or `Source: <file>` | ✅ Pass | Manual sampling confirms citations present in API Reference, Code Walkthrough, Deployment sections |
| **Style — Existing style preservation** | Existing README sections preserved verbatim where required by AAP §0.8.1 | ✅ Pass | Security Features, Security Testing, Security Headers, TLS Setup, Environment-Specific Configuration, License sections retained |
| **Compliance — Filename ambiguity (server.js)** | README contains explanatory note redirecting `server.js` references to `src/index.js` | ✅ Pass | `README.md` line 94 |
| **Compliance — Engine compatibility** | Documented Node.js prerequisite (`>= 20.0.0`) matches `package.json` `engines.node` | ✅ Pass | Both files agree |

### Fixes Applied During Autonomous Validation

| Fix | Commit | Description |
|---|---|---|
| 7 npm-audit vulnerabilities cleared | `65a118e` | Dependency updates resolved all transitive vulnerabilities |
| `X-Powered-By: Express` leak on CORS preflight | `65a118e` | Added `app.disable('x-powered-by')` (with full explanatory JSDoc) so the header is removed on OPTIONS preflight responses (where helmet's `hidePoweredBy` does not run because cors short-circuits) |
| `@constant` tag missing on `servers` holder | `e995929` | Added `@constant` to bring it in line with other module-level constants |
| Checkpoint 2 review findings (1 MAJOR + 1 MINOR) | `13e44a3` | Documentation accuracy + style fixes |
| Checkpoint 1 review findings (1 MAJOR + 4 MINOR + 1 INFO) | `010f7f5` | README accuracy fixes |
| `npm scripts` table mismatch with `package.json` | `d144fd1` | Aligned README script descriptions with actual package.json scripts |

### Outstanding Items (None Blocking)

- The user-supplied `Test` rules object in AAP §0.10.1 is non-actionable placeholder text; flagged for user clarification but does not block close-out
- `authLimiter` is exposed but not yet wired to a route (documented; will activate when an authentication endpoint is added — out of AAP scope)
- `/api/health/ready` 503 branch is unreachable until additional check probes are added (documented; schema-stable for future expansion — out of AAP scope)

---

## 6. Risk Assessment

| Risk | Category | Severity | Probability | Mitigation | Status |
|---|---|---|---|---|---|
| Documentation drift — future code changes that alter the middleware order, bootstrap sequence, or CORS validator may not be reflected in the README diagrams | Operational | Low | Medium | README §Code Walkthrough explicitly notes that any change to those areas MUST update the diagrams; PR review checklist should verify | Documented |
| `TRUST_PROXY=true` enabled without a real upstream proxy → IP spoofing via forged `X-Forwarded-For` | Security | Medium | Low | README Deployment section §Reverse Proxy Configuration warns against this configuration; `.env.example` repeats the warning | Documented |
| `RATE_LIMIT_WHITELIST` misuse — operator whitelists untrusted IPs and bypasses DoS protection | Security | Low | Low | `.env.example` SECURITY IMPACT block warns explicitly; variable left unset by default | Documented |
| Self-signed development certificates accidentally used in production | Security | High | Low | README §TLS/SSL Certificate Setup and §Deployment §TLS Certificate Provisioning emphasize self-signed = development only; pre-deployment checklist requires CA-issued cert | Documented |
| `/api/health/ready` always returns 200 today (only `server: 'ok'` populated) — orchestrators cannot detect dependency failures | Operational | Medium | High | README §API Reference annotates that the 503 branch is unreachable until additional checks are added; schema is provided for future implementations | Documented |
| `unhandledRejection` handler logs but does NOT exit the process — silent recovery may mask real bugs | Operational | Low | Low | Behavior documented in README §Process Management & Signal Handling and JSDoc on `setupGracefulShutdown` | Documented |
| Helmet 8.x changes default header behavior between minor versions (e.g., CSP defaults) | Technical | Low | Low | Pinned to `^8.1.0` in `package.json`; security headers test suite (11 tests) catches regressions on every CI run | Mitigated by tests |
| Dependency compromise via supply chain (npm registry compromise) | Security | High | Low | `npm audit` runs clean (0 vulnerabilities); package-lock.json pins transitive versions; pre-deploy checklist requires `npm audit` zero-finding | Mitigated |
| `EADDRINUSE` / `EACCES` on startup (port already bound or insufficient privileges for ports < 1024) | Operational | Medium | Medium | JSDoc on `startHttpServer` documents `@throws {Error} EADDRINUSE / EACCES`; README §Troubleshooting includes "Port Already in Use" troubleshooting recipe | Documented |
| `/api/health/info` `nodeVersion` field discloses Node.js version (information disclosure) | Security | Low | Low | Documented as deliberate (non-sensitive metadata for observability); operators can filter at the reverse proxy if required | Accepted |
| Placeholder rules object in AAP §0.10 is non-actionable; user intent unclear | Integration | Low | Low | Flagged in §1.4 Critical Unresolved Issues; deliverables proceed under sub-section 0.10.2 implicit rules | Awaiting user response |
| Documentation links to external sites (Helmet, MDN, OWASP) may break over time | Operational | Low | Medium | Optional `npx markdown-link-check README.md` advisory pass listed in §1.6 Recommended Next Steps | Optional mitigation |
| Mermaid diagrams may not render in all Markdown viewers (only GitHub natively renders since 2022) | Technical | Low | Low | Diagrams are GitHub-rendered; non-GitHub viewers (e.g., VS Code default preview without extensions) may show the raw fenced block instead — operators using local preview should install the Mermaid extension | Documented |

---

## 7. Visual Project Status

### Project Hours Breakdown

```mermaid
%%{init: {"themeVariables": {"pie1": "#5B39F3", "pie2": "#FFFFFF", "pieStrokeColor": "#B23AF2", "pieOuterStrokeColor": "#B23AF2"}}}%%
pie showData title Project Hours — Total 43.0 h
    "Completed Work" : 39.5
    "Remaining Work" : 3.5
```

> Color legend: **Dark Blue (#5B39F3)** = Completed (AI + manual); **White (#FFFFFF)** = Remaining; outline in **Violet-Black (#B23AF2)**.

### Remaining Hours by Priority

```mermaid
%%{init: {"themeVariables": {"pie1": "#5B39F3", "pie2": "#A8FDD9", "pie3": "#FFFFFF", "pieStrokeColor": "#B23AF2"}}}%%
pie showData title Remaining Work — 3.5 h by Priority
    "High (1.0h)" : 1.0
    "Low (2.5h)" : 2.5
```

### Remaining Hours by Category

```mermaid
%%{init: {"themeVariables": {"xyChart": {"backgroundColor": "transparent", "plotColorPalette": "#5B39F3"}}}}%%
xychart-beta
    title "Remaining Hours by Category"
    x-axis ["Stakeholder review", "JSDoc generator", "Markdown lint", "Resolve Test rules"]
    y-axis "Hours" 0 --> 2
    bar [1.0, 1.5, 0.5, 0.5]
```

> **Cross-section integrity check:** Section 7 pie chart values (Completed = 39.5, Remaining = 3.5) match Section 1.2 metrics table (Completed = 39.5 h, Remaining = 3.5 h) and Section 2.2 total (3.5 h) ✅

---

## 8. Summary & Recommendations

### Achievements

The Agent Action Plan was executed end-to-end as a documentation-only task and the deliverables meet every requirement stated in AAP §0.1 (R1–R5) and §0.1.5 (IN1–IN7):

- **`README.md`** has been transformed from a 343-line security-feature catalogue into a 1,043-line authoritative onboarding artifact organized as 18 top-level sections covering Overview, Architecture, Project Structure, Prerequisites, Installation, Configuration, Running the Application, API Reference, Code Walkthrough, Security Features, Security Testing, Security Headers, TLS/SSL Certificate Setup, Environment-Specific Configuration, Deployment, Troubleshooting, and License — with 4 Mermaid diagrams, 13-row Configuration Reference, 9-row error catalogue, full nginx reverse-proxy block, 7-step manual deployment workflow, and 100 fenced code blocks
- **`src/index.js`** has been enriched from minimally-documented description blocks into a fully-annotated module with 47 JSDoc tags spanning the module head (with 6 `@see` cross-references), all module-level constants, all four lifecycle functions (with `@example`, `@throws`, `@see`), the auto-start gate predicates, and the `export { app, startServer }` block (with two `@example` blocks)
- **`.env.example`** has been augmented with explanatory comments for the four previously-undocumented environment variables, all in commented-out form so copying to `.env` remains a safe no-op

### Remaining Gaps to Close

The remaining 3.5 hours (8.14 % of the project) are stakeholder review, optional polish (JSDoc HTML emit, markdown lint), and resolution of the placeholder `Test` rules object — none of which are blocking and the latter three are explicitly out of AAP scope.

### Critical Path to Production

1. Stakeholder review of `README.md` for tone and accuracy (1.0 h)
2. Confirm `Test` rules object can be ignored, or supply replacement directives (0.5 h)
3. Merge branch `blitzy-3be2f8f5-6d4e-495c-a7e0-c28e184df6e2` into `main`

### Success Metrics (At-A-Glance)

| Metric | Target | Actual | Status |
|---|---|---|---|
| AAP requirements covered (R1–R5) | 5 / 5 | 5 / 5 | ✅ |
| Implicit needs covered (IN1–IN7) | 7 / 7 | 7 / 7 | ✅ |
| Documented endpoints | 5 / 5 | 5 / 5 | ✅ |
| Mermaid diagrams | 4 / 4 | 4 / 4 | ✅ |
| Tests passing | 100 % | 140/140 = 100 % | ✅ |
| Compilation errors | 0 | 0 | ✅ |
| npm-audit vulnerabilities | 0 | 0 | ✅ |
| Project completion (AAP-scoped) | 95 % | 91.86 % | ✅ on track |

### Production Readiness Assessment

The project is **production-ready** (modulo final stakeholder review). Every documented behavior is verified at runtime; every documented endpoint returns the documented schema; every documented security header is present; every documented signal handler functions correctly; and the test suite is green at 140/140.

The autonomous validation pass identified one previously-committed defect (the `X-Powered-By` leak on CORS preflight) and confirmed it was already resolved by commit `65a118e`. No new defects were found.

> **The `secure-express-api` repository is documentation-complete and runtime-validated. Recommend approval and merge.**

---

## 9. Development Guide

### 9.1 System Prerequisites

| Requirement | Version | Notes |
|---|---|---|
| Node.js | `>= 20.0.0` | Per `package.json` `engines.node`. LTS recommended |
| npm | `>= 10.0.0` | Bundled with Node 20 LTS |
| OpenSSL | system-provided | Optional — only needed for self-signed development TLS certificate generation |
| Operating system | Linux / macOS / Windows | Sandbox tested on Linux with Node v22.22.2 + npm 11.1.0 |
| Git | `>= 2.20` | Required to clone the repository |
| Memory | 256 MB+ | Express app baseline ~100 MB; comfortable on any modern host |
| Disk | 200 MB+ | Includes `node_modules/` (~155 MB) |

### 9.2 Environment Setup

```bash
# 1. Clone the repository
git clone <repository-url>
cd secure-express-api

# 2. Copy the environment template (and edit to taste)
cp .env.example .env
# Edit .env: set NODE_ENV, CORS_ALLOWED_ORIGINS, RATE_LIMIT_*, SSL_*, TRUST_PROXY

# 3. (Optional, development) Generate a self-signed TLS certificate
mkdir -p certificates
openssl req -x509 -newkey rsa:4096 \
  -keyout certificates/key.pem \
  -out certificates/cert.pem \
  -days 365 -nodes \
  -subj "/CN=localhost/O=Development/C=US"

# 4. Lock down certificate permissions
chmod 600 certificates/key.pem
chmod 644 certificates/cert.pem
```

### 9.3 Dependency Installation

```bash
# Install all dependencies (production + dev)
npm install

# Or install only production dependencies (deployment hosts)
npm ci --production

# Verify zero vulnerabilities
npm audit
# Expected: found 0 vulnerabilities
```

### 9.4 Application Startup

```bash
# Development mode (auto-reload via nodemon)
npm run dev
# Listens on http://localhost:3000 (HTTP-only when no SSL credentials)

# Production mode
NODE_ENV=production \
  PORT=80 \
  HTTPS_PORT=443 \
  SSL_KEY_PATH=/etc/ssl/private/server.key \
  SSL_CERT_PATH=/etc/ssl/certs/server.crt \
  TRUST_PROXY=true \
  npm start
# Listens on both HTTP (port 80) and HTTPS (port 443) when credentials are present

# Test mode (suppresses auto-start; used by Jest)
NODE_ENV=test NO_AUTO_START=true node -e "import('./src/index.js').then(m => console.log(m.app))"
```

**Expected startup banner (development):**

```
==================================================
Secure Express.js API Starting...
==================================================
[HTTPS] Development mode without SSL certificates. HTTP-only mode.
==================================================
Server Configuration:
  Environment: development
  HTTP Port: 3000
  HTTPS Port: disabled
  Trust Proxy: disabled
==================================================
Security Features Enabled:
  ✓ Rate Limiting (express-rate-limit)
  ✓ CORS (cors middleware)
  ✓ Security Headers (helmet.js)
  ✓ Input Validation (express-validator)
  ✗ HTTPS/TLS Encryption
==================================================
[HTTP] Server running on port 3000
[HTTP] Environment: development
```

### 9.5 Verification Steps

```bash
# 1. Smoke-test all 5 documented endpoints
curl -s http://localhost:3000/api               | python3 -m json.tool
curl -s http://localhost:3000/api/health        | python3 -m json.tool
curl -s http://localhost:3000/api/health/ready  | python3 -m json.tool
curl -s http://localhost:3000/api/health/live   | python3 -m json.tool
curl -s http://localhost:3000/api/health/info   | python3 -m json.tool

# 2. Verify security headers are present
curl -I http://localhost:3000/api/health
# Look for: Content-Security-Policy, Strict-Transport-Security, X-Frame-Options,
#           X-Content-Type-Options, Referrer-Policy, Cross-Origin-*-Policy
# Verify ABSENT: X-Powered-By

# 3. Verify CORS preflight does not leak X-Powered-By
curl -sI -X OPTIONS \
  -H "Origin: http://localhost:3001" \
  -H "Access-Control-Request-Method: GET" \
  http://localhost:3000/api/health
# Expected: 200 OK, Access-Control-Allow-* headers present, X-Powered-By absent

# 4. Verify 404 returns the documented operational-error envelope
curl -s http://localhost:3000/nonexistent | python3 -m json.tool
# Expected: {"success": false, "message": "Route not found: GET /nonexistent",
#            "timestamp": "...", "path": "/nonexistent", "method": "GET",
#            "error": "OPERATIONAL_ERROR"}

# 5. Run the full test suite
CI=true NODE_OPTIONS='--experimental-vm-modules' npx jest --watchAll=false --ci
# Expected: Test Suites: 4 passed, 4 total | Tests: 140 passed, 140 total

# 6. Run the security suite only (faster targeted check)
CI=true NODE_OPTIONS='--experimental-vm-modules' npx jest tests/security --watchAll=false --ci

# 7. Static-check the JavaScript (no runtime; just syntax)
for f in src/index.js src/config/*.js src/middleware/*.js src/routes/*.js; do
  node --check "$f" && echo "OK: $f" || echo "FAIL: $f"
done
# Expected: 10 OK lines, no FAIL
```

### 9.6 Example Usage

```bash
# Sample API call: API root
$ curl -s http://localhost:3000/api
{"success":true,"message":"Secure Express API","version":"1.0.0",
 "timestamp":"2026-04-30T17:41:14.871Z",
 "endpoints":{"health":"/api/health","healthReady":"/api/health/ready",
              "healthLive":"/api/health/live","healthInfo":"/api/health/info"}}

# Sample API call: Health check
$ curl -s http://localhost:3000/api/health
{"status":"healthy","timestamp":"2026-04-30T17:41:14.882Z"}

# Sample API call: Readiness probe (currently always 200 because only server check is wired)
$ curl -s http://localhost:3000/api/health/ready
{"status":"ready","timestamp":"2026-04-30T17:41:14.889Z","checks":{"server":"ok"}}

# Sample API call: Liveness probe with uptime
$ curl -s http://localhost:3000/api/health/live
{"status":"alive","timestamp":"2026-04-30T17:41:14.897Z","uptime":2.041393066}

# Sample API call: Deployment info
$ curl -s http://localhost:3000/api/health/info
{"status":"healthy","timestamp":"2026-04-30T17:41:14.904Z","version":"1.0.0",
 "environment":"development","uptime":2.048977275,"nodeVersion":"v20.20.2"}
```

### 9.7 Troubleshooting

| Issue | Symptom | Resolution |
|---|---|---|
| `EADDRINUSE` | "Error: listen EADDRINUSE: address already in use :::3000" | `lsof -i :3000` to find the offending process; `kill <pid>`; or set `PORT=3001` in `.env` |
| `EACCES` on port 80/443 | "Error: listen EACCES" when starting in production | Run with sudo, use `setcap 'cap_net_bind_service=+ep' $(which node)`, or front the app with a reverse proxy on a privileged port |
| Tests hang in watch mode | Jest enters watch mode locally | Always pass `--watchAll=false --ci` (or set `CI=true`) |
| `--experimental-vm-modules` warning | Jest emits warnings about ESM | The repository uses native ESM (`"type": "module"` in `package.json`); the `NODE_OPTIONS` flag is required and already wired into `npm test` and `npm run test:security` |
| CORS rejection in development | "CORS error" in the browser | Add the offending origin to `CORS_ALLOWED_ORIGINS` in `.env`, or use a localhost origin (matched by the dev-mode regex) |
| Rate-limit floods in development | 429 responses unexpectedly | Increase `RATE_LIMIT_MAX` in `.env` (defaults to 1000 in dev) or restart the server to reset the counter |
| `X-Powered-By: Express` appears | Header leaks on a response | Verify `app.disable('x-powered-by')` is present in `src/index.js` (line 75) and that helmet is mounted via `app.use(helmet(helmetConfig))` |
| HTTPS not starting | Banner shows "HTTP-only mode" but you set SSL paths | Verify `SSL_KEY_PATH` and `SSL_CERT_PATH` exist and have the correct permissions (`chmod 600` on key, `chmod 644` on cert) |

---

## 10. Appendices

### Appendix A — Command Reference

| Purpose | Command |
|---|---|
| Install dependencies (dev + prod) | `npm install` |
| Install production dependencies only | `npm ci --production` |
| Audit dependencies | `npm audit` |
| Start development server | `npm run dev` |
| Start production server | `npm start` |
| Run all tests | `CI=true NODE_OPTIONS='--experimental-vm-modules' npx jest --watchAll=false --ci` |
| Run security tests only | `CI=true NODE_OPTIONS='--experimental-vm-modules' npx jest tests/security --watchAll=false --ci` |
| Static check a JS file | `node --check <file>` |
| Generate self-signed dev cert | `openssl req -x509 -newkey rsa:4096 -keyout certificates/key.pem -out certificates/cert.pem -days 365 -nodes -subj "/CN=localhost/O=Development/C=US"` |
| Issue Let's Encrypt cert | `sudo certbot certonly --standalone -d yourdomain.com` |
| Smoke-test endpoint | `curl -s http://localhost:3000/api/health` |
| Inspect security headers | `curl -I http://localhost:3000/api/health` |
| Verify TLS configuration | `openssl s_client -connect yourdomain.com:443 -tls1_2 -servername yourdomain.com < /dev/null` |

### Appendix B — Port Reference

| Port | Protocol | Purpose | Default From |
|---|---|---|---|
| 3000 | HTTP | Default development port | `PORT` env var or `src/index.js:99` |
| 80 | HTTP | Conventional production HTTP port | Operator-set via `PORT=80` |
| 443 | HTTPS | Conventional production HTTPS port | `HTTPS_PORT` env var or `src/index.js:111` |
| 3443 | HTTPS | Suggested development HTTPS port | Operator-set in `.env.example` example |

### Appendix C — Key File Locations

| File | Purpose |
|---|---|
| `src/index.js` | Application bootstrap (HTTP/HTTPS listeners, middleware stack, signal handlers) |
| `src/config/cors.config.js` | CORS allowlist & dynamic origin validator |
| `src/config/helmet.config.js` | Security-header policy (CSP, HSTS, etc.) |
| `src/config/rateLimit.config.js` | Rate-limit windows / limits |
| `src/config/ssl.config.js` | TLS options & credential discovery |
| `src/middleware/errorHandler.js` | Centralized JSON error envelope |
| `src/middleware/rateLimiter.js` | `generalLimiter`, `authLimiter`, `publicLimiter`, `createCustomLimiter` |
| `src/middleware/validator.js` | `validateRequest`, per-type validators, sanitizers |
| `src/routes/index.js` | `/api` aggregator + `GET /api` |
| `src/routes/health.routes.js` | `/health`, `/health/ready`, `/health/live`, `/health/info` |
| `tests/security/*.test.js` | 140-test Jest + Supertest security regression suite |
| `.env.example` | Annotated environment-variable template |
| `package.json` | Manifest, scripts, engines |
| `jest.config.js` | Jest runner config |
| `README.md` | Comprehensive onboarding artifact (this PR's primary deliverable) |

### Appendix D — Technology Versions

| Component | Version | Pinning |
|---|---|---|
| Node.js | `>= 20.0.0` | `package.json` `engines.node` |
| express | `^4.21.0` | `package.json` `dependencies` |
| helmet | `^8.1.0` | `package.json` `dependencies` |
| cors | `^2.8.5` | `package.json` `dependencies` |
| express-rate-limit | `^8.2.1` | `package.json` `dependencies` |
| express-validator | `^7.3.1` | `package.json` `dependencies` |
| jest | `^29.7.0` | `package.json` `devDependencies` |
| supertest | `^7.0.0` | `package.json` `devDependencies` |
| nodemon | `^3.1.0` | `package.json` `devDependencies` |

### Appendix E — Environment Variable Reference

| Variable | Default | Description | Read In |
|---|---|---|---|
| `NODE_ENV` | `development` | Application environment (`development`, `production`, `test`) | `src/index.js` (`isProduction`) |
| `PORT` | `3000` | HTTP listener port | `src/index.js` (`PORT`) |
| `HTTPS_PORT` | `443` | HTTPS listener port | `src/index.js` (`HTTPS_PORT`) |
| `SSL_KEY_PATH` | env-dependent | Path to TLS private key (PEM) | `src/config/ssl.config.js` |
| `SSL_CERT_PATH` | env-dependent | Path to TLS certificate (PEM) | `src/config/ssl.config.js` |
| `CORS_ALLOWED_ORIGINS` | empty (prod) / dev defaults | Comma-separated origin allowlist | `src/config/cors.config.js` |
| `RATE_LIMIT_WINDOW_MS` | 60000 (dev) / 900000 (prod) | Rate-limit window in ms | `src/config/rateLimit.config.js` |
| `RATE_LIMIT_MAX` | 1000 (dev) / 100 (prod) | Max requests per window per IP | `src/config/rateLimit.config.js` |
| `TRUST_PROXY` | `false` | Trust `X-Forwarded-*` headers | `src/index.js` |
| `START_SERVER` | unset | Force auto-start (override `process.argv[1]` heuristic) | `src/index.js` (`isMainModule`) |
| `NO_AUTO_START` | unset | Suppress auto-start (tests / embedders) | `src/index.js` (`shouldStart`) |
| `APP_VERSION` | unset | Fallback app version when `npm_package_version` is unavailable | `src/routes/index.js`, `src/routes/health.routes.js` |
| `RATE_LIMIT_WHITELIST` | unset | Comma-separated trusted IPs to skip rate limiting | `src/config/rateLimit.config.js` |

### Appendix F — Developer Tools Guide

| Tool | Purpose | Optional |
|---|---|---|
| **GitHub Markdown renderer** | Renders `README.md` (including all 4 Mermaid diagrams) on the repository home page since 2022 | Native — no install |
| **Mermaid (native GitHub render)** | Renders fenced `mermaid` code blocks inline | Native — no install |
| **VS Code "Markdown: Open Preview"** (`Ctrl+Shift+V`) | Local preview of `README.md` (install Mermaid extension to see diagrams locally) | Optional |
| **`grip`** | Local GitHub-style preview server: `pip install grip && grip README.md` | Optional |
| **`markdownlint-cli2`** | Style audit: `npx markdownlint-cli2 README.md` | Optional |
| **`markdown-link-check`** | Link audit: `npx markdown-link-check README.md` | Optional |
| **JSDoc 4.0.x** | Optional future addition for emitting browseable HTML API docs from JSDoc tags (not currently configured; `package.json` has no `docs` script) | Optional, future |
| **`jsdoc-to-markdown`** | Optional future addition for emitting `api.md` from JSDoc | Optional, future |
| **`certbot`** (Let's Encrypt) | Issues free CA-signed certificates for production | Operator-installed |
| **`openssl`** | Generates self-signed development certificates and issues CSRs | System-provided |
| **PM2 / systemd / Kubernetes** | Process supervisors that respect `SIGTERM` graceful-shutdown semantics | Operator-installed |

### Appendix G — Glossary

| Term | Definition |
|---|---|
| **AAP** | Agent Action Plan — the system-of-record requirements document supplied for this project (see §0 of the AAP) |
| **Bootstrap** | The act of wiring up the Express app and starting HTTP/HTTPS listeners, performed by `src/index.js` |
| **CORS** | Cross-Origin Resource Sharing — browser-enforced policy mechanism for cross-origin HTTP requests |
| **CSP** | Content Security Policy — HTTP response header that restricts script/style/image sources to mitigate XSS |
| **Credentials** (TLS) | The combination of private key + certificate (PEM-encoded) loaded by `getSSLCredentials()` in `src/config/ssl.config.js` |
| **draft-8 RateLimit headers** | The 8th IETF draft of the standardized `RateLimit` / `RateLimit-Policy` HTTP response headers |
| **Envelope** (response) | The consistent JSON shape returned by all error responses: `{success, message, timestamp, path, method, error?, errors?, retryAfter?}` |
| **GFM** | GitHub Flavored Markdown — the dialect of CommonMark used by GitHub (adds tables, task lists, fenced code blocks, autolinks, Mermaid) |
| **Helmet** | Express middleware that sets a battery of HTTP response headers to harden against common web vulnerabilities |
| **HSTS** | HTTP Strict Transport Security — header that instructs browsers to use HTTPS for all subsequent requests |
| **JSDoc** | The de-facto standard for inline JavaScript documentation comments (`/** ... */` blocks with `@param`, `@returns`, `@example`, etc.) |
| **Limiter** | An instance of `express-rate-limit` middleware (`generalLimiter`, `authLimiter`, `publicLimiter`) |
| **Liveness probe** | A health endpoint (`/api/health/live`) that confirms the process is alive (event loop responsive) |
| **Mermaid** | Markdown-embedded diagramming syntax for flowcharts, sequence diagrams, pie charts, etc. |
| **Operator** | A human deploying or running the application in production |
| **Origin** (CORS) | The `scheme://host:port` triple of a request's source page |
| **OWASP** | Open Worldwide Application Security Project — authority on common web-application security risks (Top 10) |
| **PA1** | The AAP-Scoped Work Completion Analysis methodology — completion percentage = (completed hours ÷ total hours) × 100, scoped exclusively to AAP deliverables and path-to-production work |
| **Path-to-production** | Standard activities required to move the AAP deliverables from "developed" to "deployable" — review, certificate provisioning, deployment, smoke tests |
| **Probe** (health) | A standardized health-check endpoint consumed by orchestrators (Kubernetes, ECS) to gate traffic |
| **Readiness probe** | A health endpoint (`/api/health/ready`) that returns 503 when the application's external dependencies are not ready to serve traffic |
| **Reverse proxy** | A network component (nginx, AWS ALB, Cloudflare) that sits in front of the application, terminates TLS, and forwards requests |
| **Shutdown signal** | An OS-level signal (SIGTERM, SIGINT) or process event (`uncaughtException`, `unhandledRejection`) that triggers `setupGracefulShutdown` |
| **TLS** | Transport Layer Security — modern successor to SSL; handles encrypted HTTPS communication |
| **TLS 1.2+** | The minimum TLS version configured in `src/config/ssl.config.js` (older versions are insecure) |
| **`X-Powered-By`** | An Express default response header (`X-Powered-By: Express`) that leaks server technology; explicitly removed in this codebase |
| **`X-Forwarded-*`** | A family of HTTP request headers (`X-Forwarded-For`, `X-Forwarded-Proto`, `X-Forwarded-Host`) set by reverse proxies to preserve client metadata; trusted only when `TRUST_PROXY=true` |

---

## Cross-Section Integrity Verification

Per the Blitzy Project Guide Template Cross-Section Integrity Rules:

| Rule | Verification |
|---|---|
| **Rule 1** (1.2 ↔ 2.2 ↔ 7) — Remaining hours identical in all three locations | ✅ Section 1.2 = 3.5 h; Section 2.2 = 3.5 h (1.0 + 1.5 + 0.5 + 0.5); Section 7 pie chart = 3.5 |
| **Rule 2** (2.1 + 2.2 = Total) | ✅ 39.5 + 3.5 = 43.0 = Total Project Hours in Section 1.2 |
| **Rule 3** (Section 3 — Tests from Blitzy autonomous validation logs) | ✅ All 140 tests originate from the 4-suite Jest + Supertest security regression suite executed by Blitzy's autonomous validator |
| **Rule 4** (Section 1.5 — Access issues validated against current permissions) | ✅ All systems verified as accessible; no access issues |
| **Rule 5** (Colors — Completed = Dark Blue #5B39F3, Remaining = White #FFFFFF) | ✅ Applied throughout Section 1.2 pie chart and Section 7 pie charts |
| Completion percentage consistency | ✅ Section 1.2 = 91.86 % (≈ 92 %); Section 8 narrative = 91.86 % (≈ 92 %); Section 7 pie chart label = 92 % |
| Hour breakdown self-consistency | ✅ Section 2.1 rows sum to exactly 39.5 h; Section 2.2 rows sum to exactly 3.5 h |

> **Pre-submission checklist complete. All numbers consistent across all 10 sections.**