# Blitzy Project Guide — secure-express-api: Greeting Endpoints Feature

> **Brand legend:** <span style="color:#5B39F3">■ Dark Blue (#5B39F3) = Completed / AI Work</span> · <span style="color:#000000;background:#FFFFFF;border:1px solid #B23AF2">□ White (#FFFFFF) = Remaining / Not Completed</span> · Headings/accents Violet-Black (#B23AF2) · Highlight Mint (#A8FDD9)

---

## 1. Executive Summary

### 1.1 Project Overview

`secure-express-api` is a security-hardened, ES-Module Express.js API (Node ≥20). This project delivers a small, strictly **additive** feature: two new HTTP greeting endpoints — `GET /api/greeting/evening` returning "Good evening" and `GET /api/greeting/hello` returning "Hello world" — mounted beneath the existing secured `/api` pipeline. The endpoints inherit the full security stack (Helmet, CORS, rate limiting, body parsing) without any modification. Target users are API consumers and developers following the tutorial framing. Technical scope: one new modular router, aggregator integration with a self-documenting discovery entry, README documentation, and automated Jest + Supertest tests. Business impact is intentionally minimal; the change demonstrates safe, convention-driven extension of a production-grade secured API with zero regressions.

### 1.2 Completion Status

```mermaid
%%{init: {'theme':'base', 'themeVariables': {'pie1':'#5B39F3','pie2':'#FFFFFF','pieStrokeColor':'#B23AF2','pieStrokeWidth':'2px','pieOuterStrokeColor':'#B23AF2','pieTitleTextColor':'#B23AF2','pieSectionTextColor':'#B23AF2','pieLegendTextColor':'#000000'}}}%%
pie showData
    title Completion Status — 75.0% Complete
    "Completed Work (AI)" : 9
    "Remaining Work" : 3
```

| Metric | Value |
|--------|-------|
| **Total Hours** | 12.0 |
| **Completed Hours (AI + Manual)** | 9.0 (AI 9.0 + Manual 0.0) |
| **Remaining Hours** | 3.0 |
| **Percent Complete** | **75.0%** |

> Completion is computed with the AAP-scoped, hours-based methodology: `9.0 / (9.0 + 3.0) = 75.0%`. All AAP engineering deliverables are complete and validated; the remaining 3.0h is path-to-production human sign-off.

### 1.3 Key Accomplishments

- ✅ `GET /api/greeting/evening` implemented — returns HTTP 200, `text/plain`, exact body "Good evening" (12 bytes)
- ✅ `GET /api/greeting/hello` implemented — returns HTTP 200, `text/plain`, exact body "Hello world" (11 bytes)
- ✅ New modular router `src/routes/greeting.routes.js` created following the repository's `Router` + `default` export convention
- ✅ Aggregator `src/routes/index.js` updated: router mounted at `/greeting`; `GET /api` discovery object extended with `greetingEvening` and `greetingHello`
- ✅ Automated tests `tests/routes/greeting.test.js` (Jest + Supertest, ESM) — 100% coverage of the new router
- ✅ README "API Routes" table documents both endpoints (Standard rate-limit tier)
- ✅ "add expressjs" requirement verified satisfied (express `^4.21.0`, installed 4.22.1) — no dependency mutation
- ✅ Full security-stack inheritance verified on the new endpoint (Helmet CSP/HSTS/X-Frame-Options/X-Content-Type-Options, rate-limit headers; `X-Powered-By` stripped)
- ✅ Zero regressions — all 140 pre-existing security tests remain green (142/142 total)

### 1.4 Critical Unresolved Issues

| Issue | Impact | Owner | ETA |
|-------|--------|-------|-----|
| _None — no blocking issues_ | The feature compiles, passes 142/142 tests, and runs correctly with full security inheritance | — | — |

> There are **no critical unresolved issues**. Non-blocking, out-of-scope items (13 transitive npm audit findings; pre-existing README curl inconsistencies) are documented in Sections 6 and 8 and are explicitly excluded per AAP §0.5.2.

### 1.5 Access Issues

| System/Resource | Type of Access | Issue Description | Resolution Status | Owner |
|-----------------|----------------|-------------------|-------------------|-------|
| Repository | Git read/write | Full access — branch, history, and working tree all reachable | ✅ Resolved | — |
| npm registry / node_modules | Dependency install | `npm ci` succeeded (381 packages) | ✅ Resolved | — |
| Node/Jest toolchain | Build/test execution | `node --check` and `npm test` executed successfully | ✅ Resolved | — |

> **No access issues identified.** All resources required for build, test, and runtime validation were fully accessible.

### 1.6 Recommended Next Steps

1. **[High]** Perform human code review of the 4-file diff (+194/-2) — confirm exact strings, security inheritance, and additive-only scope.
2. **[High]** Approve the PR and merge branch `blitzy-73eddd60-046b-427f-b9bd-fc5af8010d31` into the mainline/protected branch.
3. **[Medium]** Deploy to the target environment and run the smoke tests (Section 9) to verify both endpoints post-deploy, including under HTTPS/TLS if used.
4. **[Low]** Add a CI workflow (`.github/workflows`) running `npm ci` && `npm test` to gate future merges on the 142-test suite.

---

## 2. Project Hours Breakdown

### 2.1 Completed Work Detail

| Component | Hours | Description |
|-----------|-------|-------------|
| Repository scope discovery & pattern analysis | 1.5 | Traversed the codebase; identified the modular-Router convention, the `/api` aggregator mount point, the discovery object, and the `health.routes.js` exemplar to mirror (AAP §0.2) |
| Web search research | 0.5 | Confirmed Express 4 vs 5 landscape, idiomatic `res.send()` handler pattern, and Node compatibility to justify staying on the pinned Express 4 line (AAP §0.2.2) |
| `src/routes/greeting.routes.js` (CREATE) | 1.5 | Modular Router with two GET handlers returning the exact strings via `res.status(200).type('text/plain').send(...)`; `default` export; full JSDoc (79 LOC) |
| `src/routes/index.js` integration (UPDATE) | 1.0 | Imported and mounted the greeting router at `/greeting`; extended the `GET /api` discovery `endpoints` object; refreshed the header doc comment |
| `tests/routes/greeting.test.js` (CREATE) | 1.5 | Jest + Supertest (ESM) suite asserting status 200, exact `response.text` bodies, and `text/plain` content-type for both endpoints (101 LOC) |
| `README.md` documentation (UPDATE) | 0.5 | Added two rows to the "API Routes" table with the Standard rate-limit tier |
| Express dependency verification | 0.5 | Confirmed `express@^4.21.0` declared and installed (4.22.1); `npm ci` deterministic install |
| Comprehensive 5-gate validation | 2.0 | Dependencies, compilation (`node --check` 16/16), tests (142/142), runtime smoke on an isolated port with security-header inheritance + 404 fallthrough + clean shutdown, and in-scope git audit |
| **Total Completed** | **9.0** | |

> **Validation:** the Hours column sums to **9.0**, matching Completed Hours in Section 1.2.

### 2.2 Remaining Work Detail

| Category | Hours | Priority |
|----------|-------|----------|
| Human code review of the feature diff (4 files, +194/-2) | 1.0 | High |
| PR approval & merge to mainline/protected branch | 0.5 | High |
| Post-deploy verification of both endpoints in the target environment | 1.0 | Medium |
| Add/verify CI gate (`npm ci` && `npm test`) — no workflow currently exists | 0.5 | Low |
| **Total Remaining** | **3.0** | |

> **Validation:** the Hours column sums to **3.0**, matching Remaining Hours in Section 1.2 and the "Remaining Work" value in Section 7. Section 2.1 (9.0) + Section 2.2 (3.0) = **12.0** Total Project Hours.

---

## 3. Test Results

All tests below originate from Blitzy's autonomous validation logs and were independently re-executed during this assessment (`npm test`, exit 0, ~3.2s).

| Test Category | Framework | Total Tests | Passed | Failed | Coverage % | Notes |
|---------------|-----------|-------------|--------|--------|------------|-------|
| Greeting Routes (API / Integration) | Jest + Supertest | 2 | 2 | 0 | 100% (greeting.routes.js) | **New.** Asserts status 200, exact `response.text`, and `text/plain` content-type for both endpoints |
| Security — CORS | Jest + Supertest | 33 | 33 | 0 | — | Pre-existing; origin whitelist policy validation |
| Security — Headers | Jest + Supertest | 11 | 11 | 0 | — | Pre-existing; Helmet security headers |
| Security — Rate Limiting | Jest + Supertest | 30 | 30 | 0 | — | Pre-existing; draft-8 rate-limit headers |
| Security — Validation | Jest + Supertest | 66 | 66 | 0 | — | Pre-existing; express-validator input validation |
| **TOTAL** | **Jest + Supertest (ESM)** | **142** | **142** | **0** | **100% (new module)** | 5 suites; zero regressions |

**Notes:**
- Execution: `NODE_OPTIONS='--experimental-vm-modules' jest` (native ESM, `transform: {}`); Jest auto-discovers `**/tests/**/*.test.js`.
- Coverage was measured for the in-scope module (`greeting.routes.js`) at **100%** across statements, branches, functions, and lines. Global coverage is not collected in the default run.
- The `console.error` stack traces observed in test output are **intentional** CORS-rejection logging from the error handler during passing security tests (disallowed origins) — not failures. Confirmed across two independent runs (142/142 both times).

---

## 4. Runtime Validation & UI Verification

**Runtime health** (live smoke tests on isolated `PORT=3999`, HTTP-only dev mode):

- ✅ **Application boot** — clean startup; `[HTTPS] Development mode without SSL certificates. HTTP-only mode.` (HTTPS auto-skipped without certs)
- ✅ `GET /api/greeting/evening` → **200**, `Content-Type: text/plain; charset=utf-8`, body exactly `Good evening`
- ✅ `GET /api/greeting/hello` → **200**, `text/plain`, body exactly `Hello world`
- ✅ `GET /api` (discovery) → **200** JSON; `endpoints.greetingEvening` and `endpoints.greetingHello` present
- ✅ **Security header inheritance** on the new endpoint — `Content-Security-Policy`, `Strict-Transport-Security` (max-age=31536000), `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `RateLimit: 1000-in-1min`; `X-Powered-By` **absent** (stripped)
- ✅ `GET /api/greeting/nonexistent` → **404** via `notFoundHandler` (fallthrough intact)
- ✅ `GET /api/health` → **200** (no regression)
- ✅ **Graceful shutdown** — terminated the spawned process cleanly; port freed

**API integration:**

- ✅ Endpoints reachable through the existing `/api` aggregator with no bootstrap changes
- ✅ Plain-text content contract honored (`text/plain; charset=utf-8`)

**UI verification:**

- ⚠ **Not applicable** — this is an API-only service. It registers no view engine, serves no static assets, and never calls `res.render()`; response methods are limited to `res.json()`/`res.send()`/`res.status()` (AAP §0.4.3). There is no visual component to verify.

---

## 5. Compliance & Quality Review

AAP deliverables and constraints cross-mapped to Blitzy quality/compliance benchmarks. No fixes were required during autonomous validation — the implementation was correct and complete as committed.

| Benchmark / AAP Requirement | Status | Progress | Notes |
|-----------------------------|--------|----------|-------|
| Exact response strings ("Good evening" / "Hello world") | ✅ Pass | 100% | Byte-exact verified (12 / 11 bytes) at runtime and in tests |
| Backward compatibility (140 pre-existing tests green) | ✅ Pass | 100% | 142/142 total; zero regressions |
| Modular-Router convention + `default` export | ✅ Pass | 100% | Mirrors `health.routes.js`; mounted via `router.use('/greeting', …)` |
| ES Modules (`import`/`export`) | ✅ Pass | 100% | Consistent with `"type": "module"` |
| Security inheritance (no duplication) | ✅ Pass | 100% | Helmet/CORS/rate-limit headers verified on the new endpoint |
| Discoverability (`GET /api` discovery object) | ✅ Pass | 100% | `greetingEvening` / `greetingHello` advertised |
| Automated test coverage (Jest + Supertest ESM) | ✅ Pass | 100% | 2 tests; 100% router coverage |
| Documentation (README "API Routes") | ✅ Pass | 100% | +2 rows, Standard tier |
| Compilation (`node --check`) | ✅ Pass | 100% | 16/16 src + test files |
| Additive scope only (no out-of-scope edits) | ✅ Pass | 100% | Git-verified: exactly 4 files touched |
| Human code review & merge | ⬜ Pending | 0% | Path-to-production (Section 2.2) |

**Fixes applied during autonomous validation:** none required.
**Outstanding compliance items:** human code review and merge (path-to-production only).

---

## 6. Risk Assessment

| Risk | Category | Severity | Probability | Mitigation | Status |
|------|----------|----------|-------------|------------|--------|
| T1 — Plain-text (`text/plain`) responses differ from the JSON-only convention of other endpoints | Technical | Low | Low | Documented design choice (AAP §0.4.2) honoring the literal request; switch to `res.json({ message })` if strict JSON consistency is later required | Accepted (by design) |
| T2 — No route-level rate limiter on the greeting router | Technical | Low | Low | Inherits the global `generalLimiter` (Standard tier) automatically; add `publicLimiter` if a distinct tier is desired | Accepted |
| S1 — 13 transitive npm audit findings (1 low / 6 moderate / 6 high) | Security | Moderate | N/A (pre-existing, transitive) | Separate remediation effort; `npm audit fix` is forbidden here (would break the pinned Express 4 line). Not introduced by this feature | Open / Deferred |
| S2 — New endpoint attack surface | Security | Low | Low | Static handlers, no request input, no I/O; full security stack inherited and verified | Mitigated / Verified |
| O1 — No CI pipeline; tests are not auto-gated on merge | Operational | Low-Medium | Medium | Add a CI workflow running `npm ci` && `npm test` (Section 2.2, HT-4) | Open |
| O2 — No container/PM2 process config in repo | Operational | Low | Low | Pre-existing project posture, unchanged by this feature; deploy via `npm start` / `node src/index.js` | Accepted (out of feature scope) |
| I1 — Post-deploy environment verification not yet performed | Integration | Low | Low | Run the smoke tests from Section 9 against the deployed instance (Section 2.2, HT-3) | Open |
| I2 — HTTPS/TLS mode requires certificates; local validation used HTTP-only | Integration | Low | Low | Endpoints are transport-agnostic; verify under HTTPS in the target environment (certs in `certificates/` + `ssl.config.js`) | Accepted |

---

## 7. Visual Project Status

```mermaid
%%{init: {'theme':'base', 'themeVariables': {'pie1':'#5B39F3','pie2':'#FFFFFF','pieStrokeColor':'#B23AF2','pieStrokeWidth':'2px','pieOuterStrokeColor':'#B23AF2','pieTitleTextColor':'#B23AF2','pieSectionTextColor':'#B23AF2','pieLegendTextColor':'#000000'}}}%%
pie showData
    title Project Hours Breakdown (Total 12.0h)
    "Completed Work" : 9
    "Remaining Work" : 3
```

**Remaining hours by category** (from Section 2.2; sums to 3.0h):

```mermaid
xychart-beta
    title "Remaining Hours by Category"
    x-axis ["Code Review", "PR Merge", "Deploy Verify", "CI Gate"]
    y-axis "Hours" 0 --> 1.5
    bar [1.0, 0.5, 1.0, 0.5]
```

| Category | Hours | Priority |
|----------|-------|----------|
| Code review | 1.0 | High |
| PR merge | 0.5 | High |
| Deploy verify | 1.0 | Medium |
| CI gate | 0.5 | Low |
| **Total** | **3.0** | |

> **Integrity:** "Remaining Work" = **3.0h** here equals Section 1.2 Remaining Hours and the Section 2.2 Hours total. "Completed Work" = **9.0h** equals Section 1.2 Completed Hours.

---

## 8. Summary & Recommendations

**Achievements.** The feature requested in the prompt — adding a greeting endpoint returning "Good evening" (plus the reconciled "Hello world" baseline) to the existing Node.js/Express server — is fully implemented, tested, and runtime-validated. Both endpoints resolve through the existing secured `/api` pipeline, inherit the complete security stack, and are self-advertised in the API discovery response. The "add expressjs" requirement was already satisfied and was verified rather than mutated.

**Completion.** The project is **75.0% complete** (9.0h of 12.0h). This reflects that **100% of the AAP engineering deliverables are done and validated**, while the remaining 3.0h is path-to-production human work.

**Remaining gaps (3.0h, path-to-production).** Human code review (1.0h), PR approval & merge (0.5h), post-deploy verification (1.0h), and an optional CI gate (0.5h). None are engineering defects.

**Critical path to production.** Review → merge → deploy → smoke-verify the two endpoints in the target environment (including HTTPS if used). This is a low-risk sequence for a small, additive, fully-tested change.

**Explicitly out of scope (per AAP §0.5.2; not counted in remaining hours).** Express 5 upgrade; remediation of the 13 transitive npm audit findings; fixing pre-existing README curl inconsistencies (`/health`, `/api/test`); any security config/middleware or env/secrets/cert changes. These are documented for awareness and can be scheduled as separate, discretionary efforts.

**Success metrics.**

| Metric | Result |
|--------|--------|
| AAP deliverables completed | 12 / 12 (100%) |
| Test pass rate | 142 / 142 (100%) |
| New-module coverage | 100% |
| Regressions introduced | 0 |
| Files changed (in scope) | 4 (2 CREATE, 2 UPDATE), +194/-2 |
| Production-readiness gates passed | 5 / 5 |

**Production readiness assessment.** The change is **production-ready pending human review and merge**. Confidence is **High** — the scope is small and well-defined, the implementation follows repository conventions exactly, and every claim is backed by live evidence (compilation, 142/142 tests, runtime smoke with security-header verification).

---

## 9. Development Guide

### 9.1 System Prerequisites

- **Node.js** ≥ 20.0.0 (per `engines.node`) — validated on **v22.23.1**
- **npm** — validated on **11.1.0**
- **OS**: Linux/macOS/Windows (POSIX shell recommended for the sample commands)
- No database, cache, or message queue is required (the service has no persistence layer)

### 9.2 Environment Setup

```bash
# From the repository root
# (Optional) Copy the environment template and adjust for your target environment.
cp .env.example .env
# Key variables (see Appendix E): NODE_ENV, PORT (default 3000), HTTPS_PORT (default 3443),
# TLS certificate paths, CORS allowed origins, trust-proxy toggle.
# For local HTTP-only development, no changes are strictly required.
```

> HTTPS is optional: without certificates in `certificates/`, the server automatically runs in HTTP-only mode.

### 9.3 Dependency Installation

```bash
# Deterministic install from package-lock.json (recommended)
npm ci
# Expected: "added 381 packages", exit code 0

# Alternative (updates lockfile if needed)
npm install
```

### 9.4 Application Startup

```bash
# Production-style start (HTTP :3000, HTTPS :3443 only if certs present)
npm start

# Development with auto-reload (nodemon)
npm run dev

# Start on an isolated port (useful for smoke testing)
PORT=3999 node src/index.js
```

Expected startup banner:

```
==================================================
Secure Express.js API Starting...
==================================================
[HTTPS] Development mode without SSL certificates. HTTP-only mode.
```

### 9.5 Verification Steps

```bash
# Run the full test suite (native ESM via the preconfigured NODE_OPTIONS flag)
npm test
# Expected: Test Suites: 5 passed, 5 total | Tests: 142 passed, 142 total

# Security-only subset
npm run test:security

# Static syntax check of every source/test file
for f in $(find ./src ./tests -name '*.js'); do node --check "$f"; done
# Expected: no output (all files valid)
```

### 9.6 Example Usage

```bash
# Assuming the server is running on port 3999
curl http://localhost:3999/api/greeting/evening
# → Good evening

curl http://localhost:3999/api/greeting/hello
# → Hello world

# API discovery (JSON) — advertises the new endpoints
curl http://localhost:3999/api
# → { ... "endpoints": { ... "greetingEvening": "/api/greeting/evening",
#      "greetingHello": "/api/greeting/hello" } }

# Inspect inherited security headers on the new endpoint
curl -I http://localhost:3999/api/greeting/evening
# → HTTP/1.1 200 OK; Content-Type: text/plain; charset=utf-8
#   Content-Security-Policy: ...; Strict-Transport-Security: max-age=31536000; ...
#   X-Content-Type-Options: nosniff; X-Frame-Options: SAMEORIGIN; RateLimit: 1000-in-1min
#   (X-Powered-By is stripped)
```

### 9.7 Troubleshooting

- **Port already in use** → start with a different port: `PORT=<n> node src/index.js`.
- **HTTPS not starting** → expected without certificates; the server falls back to HTTP-only. Provide certs in `certificates/` and set the paths in `ssl.config.js` (via `.env`) to enable TLS.
- **`jest` fails when run bare / ESM errors** → always run via `npm test`; the `--experimental-vm-modules` flag is already baked into the `test` script.
- **404 on a greeting path** → confirm the full path includes the `/api` prefix: `/api/greeting/evening` (not `/greeting/evening`).
- **`console.error` stack traces during tests** → benign; they are intentional CORS-rejection logs from passing security tests, not failures.

---

## 10. Appendices

### A. Command Reference

| Command | Purpose |
|---------|---------|
| `npm ci` | Deterministic dependency install (381 packages) |
| `npm install` | Install dependencies (may update lockfile) |
| `npm start` | Start the server (`node src/index.js`) |
| `npm run dev` | Start with auto-reload (nodemon) |
| `npm test` | Run the full Jest + Supertest suite (142 tests) |
| `npm run test:security` | Run the security test subset only |
| `PORT=3999 node src/index.js` | Start on an isolated port |
| `node --check <file>` | Static syntax check of a JS file |
| `curl http://localhost:<port>/api/greeting/evening` | Smoke test the evening endpoint |

### B. Port Reference

| Port | Role | Source |
|------|------|--------|
| 3000 | HTTP (default) | `.env.example` `PORT=3000` |
| 3443 | HTTPS (default, if certs present) | `.env.example` `HTTPS_PORT=3443` |
| 3999 | Isolated port used for smoke testing in this assessment | ad-hoc `PORT` override |

### C. Key File Locations

| File | Role | Disposition |
|------|------|-------------|
| `src/routes/greeting.routes.js` | Greeting router (both endpoints) | CREATE (79 LOC) |
| `src/routes/index.js` | `/api` aggregator; mount + discovery object | UPDATE (+12/-2) |
| `tests/routes/greeting.test.js` | Jest + Supertest tests | CREATE (101 LOC) |
| `README.md` | "API Routes" documentation table | UPDATE (+2) |
| `src/index.js` | Express bootstrap; mounts `app.use('/api', routes)` | Reference (unchanged) |
| `src/routes/health.routes.js` | Modular-router exemplar | Reference (unchanged) |
| `jest.config.js` | Test discovery + ESM config | Reference (unchanged) |
| `package.json` / `package-lock.json` | Manifests (express verified, not mutated) | Reference (unchanged) |

### D. Technology Versions

| Technology | Version | Notes |
|------------|---------|-------|
| Node.js | v22.23.1 (req. ≥20.0.0) | Runtime |
| npm | 11.1.0 | Package manager |
| express | 4.22.1 (declared `^4.21.0`) | Core framework (installed, verified) |
| helmet | 8.1.0 | Security headers |
| cors | 2.8.5 | CORS policy |
| express-rate-limit | 8.2.1 | Rate limiting |
| express-validator | 7.3.1 | Input validation (unused by greeting routes) |
| jest | 29.7.0 | Test runner |
| supertest | 7.1.4 | HTTP assertion harness |
| nodemon | 3.1.11 | Dev auto-reload |
| package-lock | lockfileVersion 3 | Deterministic installs |

### E. Environment Variable Reference

Sourced from `.env.example` (9 configuration keys). No new variables are introduced by this feature.

| Variable | Example | Purpose |
|----------|---------|---------|
| `NODE_ENV` | `development` | Environment mode; `test` disables server auto-start |
| `PORT` | `3000` | HTTP listen port |
| `HTTPS_PORT` | `3443` | HTTPS listen port (if TLS enabled) |
| TLS certificate paths | (cert/key file paths) | Enable HTTPS via `ssl.config.js` |
| CORS allowed origins | (origin list) | Origin whitelist for CORS policy |
| Trust-proxy toggle | `false` | Enable only behind a trusted reverse proxy |

### F. Developer Tools Guide

- **Jest** — test runner; ESM enabled via `NODE_OPTIONS='--experimental-vm-modules'` (baked into `npm test`). Config in `jest.config.js` (`transform: {}`, `testMatch: **/tests/**/*.test.js`).
- **Supertest** — issues in-process HTTP requests against the imported `app` without binding a persistent listener; assert on `response.text` for `text/plain` responses (`response.body` is `{}` for non-JSON).
- **nodemon** — file-watching auto-reload for local development (`npm run dev`).
- **`node --check`** — fast static syntax validation (no transpile step; the project is native ESM).

### G. Glossary

| Term | Definition |
|------|------------|
| **Aggregator router** | `src/routes/index.js`, mounted at `/api`, which composes feature routers via `router.use()` |
| **Discovery endpoint** | `GET /api`, returning a JSON map of available endpoints (extended to advertise the greeting routes) |
| **`generalLimiter`** | The global "Standard" rate-limit tier applied to the `/api` pipeline and inherited by the greeting routes |
| **ESM** | ECMAScript Modules (`import`/`export`); enabled by `"type": "module"` |
| **Security inheritance** | New routes automatically receive trust-proxy, rate limiting, CORS, Helmet, and body parsing by mounting beneath `/api` — never duplicated |
| **`notFoundHandler`** | Middleware returning HTTP 404 for unmatched routes |
| **Path-to-production** | Standard human activities (review, merge, deploy verification, CI) required to ship completed engineering work |