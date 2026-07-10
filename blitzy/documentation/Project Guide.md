# Blitzy Project Guide — `secure-express-api` User-Flow (API-Interaction) Analysis

> **Scope of this project (per the Agent Action Plan):** a **read-only Documentation / Analysis** task whose single in-scope deliverable is `docs/user-flow-analysis.md` — an evidence-cited API-interaction flow analysis with Mermaid diagrams and a prioritized recommendations register. No application code was to be (or was) created, modified, or deleted.

---

## Section 1 — Executive Summary

### 1.1 Project Overview

The objective was to analyze the "user flows" of `secure-express-api` — a headless, API-only Node.js/Express service — and deliver clear flow diagrams with prioritized recommendations. Because the service ships no GUI, no authentication/authorization, and no persistence, "user flows" were authoritatively reinterpreted as **API-interaction flows**: request/response paths, server-lifecycle transitions, and operational journeys for API clients, monitoring probes, operators, and the reverse proxy. The delivered artifact (`docs/user-flow-analysis.md`) maps entry points, actors, routing, workflows, decision points, and error scenarios; surfaces bottlenecks and missing states; and presents six Mermaid diagrams plus an evidence-cited recommendations register. Target audience: the service's integrating developers, operators, and maintainers.

### 1.2 Completion Status

The completion percentage is computed using the AAP-scoped, hours-based methodology (completed hours ÷ total in-scope hours). Only work defined by the AAP plus standard path-to-production activity for the deliverable is counted.

```mermaid
%%{init: {"theme":"base","themeVariables":{"pie1":"#5B39F3","pie2":"#FFFFFF","pieStrokeColor":"#B23AF2","pieStrokeWidth":"2px","pieOuterStrokeColor":"#B23AF2","pieOuterStrokeWidth":"2px","pieSectionTextColor":"#B23AF2","pieLegendTextColor":"#333333","pieOpacity":"1"}}}%%
pie showData title AAP-Scoped Completion — 90.9% (30h of 33h)
    "Completed Work (AI)" : 30
    "Remaining Work" : 3
```

| Metric | Hours |
|--------|-------|
| **Total Hours** | **33.0** |
| Completed Hours (AI + Manual) | 30.0 (AI 30.0 + Manual 0.0) |
| Remaining Hours | 3.0 |
| **Percent Complete** | **90.9%** |

> Completion formula: `30.0 ÷ 33.0 = 90.9%`. The 30.0 completed hours are the autonomous construction and validation of the deliverable; the 3.0 remaining hours are human-gated path-to-production activity (technical review, discoverability, merge/publish).

### 1.3 Key Accomplishments

- ✅ Single in-scope deliverable created: `docs/user-flow-analysis.md` (600 lines, 11 sections + table of contents).
- ✅ All **12 AAP analytical requirements** satisfied (entry points; actors/roles including the deliberate absence of authN/authZ; navigation/routing; key workflows; decision points; error scenarios 400/413/429/404/500/503; bottlenecks; missing states; optimizations; critical-flow applicability; diagrams; recommendations).
- ✅ **6 Mermaid diagrams** authored and verified to render to valid SVG (5 flowcharts + 1 sequence diagram).
- ✅ **215 `[path:locator]` citations** across 17 evidence files — every positive claim is traceable to source.
- ✅ User's example critical-flow list preserved **verbatim** and resolved item-by-item (authentication = closest applicable / configured-but-unwired; onboarding, checkout, job creation, administration = Not Applicable with justification).
- ✅ **Read-only mandate honored**: `git diff` against the merge base shows exactly one added file and zero modifications to any source, test, or configuration file.
- ✅ Autonomous production-readiness validation passed all five gates (dependencies, compilation, 140/140 tests, runtime, clean tree).

### 1.4 Critical Unresolved Issues

| Issue | Impact | Owner | ETA |
|-------|--------|-------|-----|
| None blocking. The single deliverable is complete, committed, and validated. | No release blocker for the analysis artifact. | — | — |

> There are **no critical unresolved issues** for the in-scope deliverable. The analysis *surfaces* codebase findings (e.g., absent authentication, CORS→500, README drift), but implementing those fixes is **explicitly out of scope** (AAP §0.4.2) and is captured as recommendations, not defects of this task.

### 1.5 Access Issues

| System/Resource | Type of Access | Issue Description | Resolution Status | Owner |
|-----------------|----------------|-------------------|-------------------|-------|
| — | — | No access issues identified. The repository, toolchain (Node 22, npm 11), and test/render tooling (Jest, Mermaid CLI) were all fully accessible during validation. | N/A | — |

### 1.6 Recommended Next Steps

1. **[High]** Conduct a human technical review and sign-off of `docs/user-flow-analysis.md` — read the analysis, spot-check a sample of the 215 citations against source at commit `f800d62`, and confirm the 6 diagrams render in your Markdown viewer.
2. **[Low]** Add a cross-link to `docs/user-flow-analysis.md` from `README.md` for discoverability (noted in AAP §0.5.4 as an intentionally-excluded consistency touch).
3. **[Low]** Merge the pull request and publish/distribute the analysis to stakeholders.
4. **[Medium — future scope]** Triage the analysis's P1 recommendations (wire authentication, fix the rate-limiter `skip()` path, return `403` for CORS rejection) into a follow-up implementation initiative — **out of scope for this task**.

---

## Section 2 — Project Hours Breakdown

### 2.1 Completed Work Detail

All completed hours are autonomous (AI) engineering effort. Every component traces to a specific AAP analytical requirement or the deliverable's construction.

| Component | Hours | Description |
|-----------|-------|-------------|
| Repository discovery & evidence gathering | 3.0 | Read and catalogued the 9 primary evidence files (bootstrap, routes, middleware, config) plus tests, manifest, `.env.example`, README as read-only REFERENCE. |
| Overview, entry-point inventory & actor/role model (§1–3; Actor Map) | 4.0 | Architectural reinterpretation of "user flows" → API-interaction flows; enumerated bootstrap, HTTP/HTTPS listeners, 5 GET endpoints, test export; catalogued implicit actors and the absence of authN/authZ. |
| Request-pipeline, routing & request/response sequence (§4; Pipeline + Sequence diagrams) | 4.5 | Reconstructed the fixed 9-stage middleware chain, the `/api` → `/api/health` route tree, and the terminal 404 path; authored the pipeline flowchart and the request/response sequence diagram. |
| Consolidated decision model & decision tables (§5; Decision flowchart) | 3.0 | Modelled every branch (trust-proxy, rate-limit skip/count/reject, CORS allow/reject, body-parse, route match/miss, validation, readiness, HTTPS gate, error classification). |
| Error-scenario catalog 400/413/429/404/500/503 (§6; Error-Handling flowchart) | 2.5 | Enumerated each status outcome and its cause; documented status-normalization behavior (out-of-range → 500; production 5xx → 500). |
| Server-lifecycle flow (§7; Lifecycle flowchart) | 2.0 | Startup, conditional HTTPS gate, graceful shutdown on SIGTERM/SIGINT, `uncaughtException`/`unhandledRejection` handlers. |
| Health & CORS flows (§8) | 2.0 | Health/ready/live/info probing incl. the readiness decision; CORS origin decision and preflight flow. |
| Missing states, bottlenecks & optimization opportunities (§9) | 2.5 | 4 missing-state findings + 7 bottleneck/inconsistency findings, each evidence-cited. |
| Critical-flow applicability — verbatim examples (§10) | 1.0 | Preserved the example list verbatim; resolved authentication (closest applicable) and onboarding/checkout/job-creation/administration (Not Applicable) with justification. |
| Prioritized recommendations register P1–P3 (§11) | 2.0 | 10 evidence-cited recommendations, each explicitly documented as a suggestion (not implemented). |
| Citation verification — 215 `[path:locator]` across 17 files | 1.5 | Verified each positive claim resolves exactly to source. |
| Review-fix cycle (F1–F9) + Mermaid render validation + 5-gate production-readiness validation | 2.0 | Resolved 9 code-review findings (commit `f800d62`); rendered all 6 diagrams to SVG; ran dependency/compile/test/runtime/scope gates. |
| **Total Completed** | **30.0** | |

### 2.2 Remaining Work Detail

All remaining work is human-gated path-to-production for the documentation artifact. Implementing the analysis's own recommendations is **out of AAP scope** and is intentionally excluded from these totals.

| Category | Hours | Priority |
|----------|-------|----------|
| Human technical review & sign-off of `docs/user-flow-analysis.md` (read analysis, spot-check citations at `f800d62`, confirm diagrams render) | 2.0 | High |
| Add README cross-link to `docs/user-flow-analysis.md` for discoverability (AAP §0.5.4) | 0.5 | Low |
| Merge PR & publish/distribute to stakeholders | 0.5 | Low |
| **Total Remaining** | **3.0** | |

### 2.3 Hours Reconciliation

| Check | Value | Status |
|-------|-------|--------|
| Section 2.1 completed total | 30.0 | ✅ |
| Section 2.2 remaining total | 3.0 | ✅ |
| Section 2.1 + Section 2.2 | 33.0 = Total (Section 1.2) | ✅ |
| Remaining matches Section 1.2 / Section 7 | 3.0 = 3.0 = 3.0 | ✅ |
| Completion | 30.0 ÷ 33.0 = 90.9% | ✅ |

---

## Section 3 — Test Results

All tests below originate from Blitzy's autonomous validation logs for this project and were independently re-executed during this assessment (`NODE_OPTIONS='--experimental-vm-modules' CI=true npx jest --ci`). No test is fabricated; the suites are the project's own security tests under `tests/security/`.

| Test Category | Framework | Total Tests | Passed | Failed | Coverage % (statements) | Notes |
|---------------|-----------|-------------|--------|--------|--------------------------|-------|
| Security — Input Validation | Jest + Supertest | 66 | 66 | 0 | 96.4% (validator.js) | `validateRequest`, string/email/integer/boolean validators, XSS prevention |
| Security — CORS | Jest + Supertest | 33 | 33 | 0 | 63.4% (cors.config.js) | Allowed / blocked / preflight / credentials / max-age |
| Security — Rate Limiting | Jest + Supertest | 30 | 30 | 0 | 73.7% (rateLimiter.js) | Enforcement, window reset, auth & public limiter variants |
| Security — Headers (Helmet) | Jest + Supertest | 11 | 11 | 0 | 100% (helmet.config.js) | CSP, HSTS, X-Frame-Options, X-Content-Type-Options, X-Powered-By removal |
| **Total** | **Jest + Supertest** | **140** | **140** | **0** | **62.2% overall** | **100% pass rate; 0 skipped/pending** |

**Test environment:** Node.js v22.23.1, Jest 29.7.0 (ESM mode via `--experimental-vm-modules`), Supertest 7.1.4. Runtime ≈ 3.1 s for the full suite.

**Coverage notes:** Coverage is measured over `src/**/*.js` excluding the bootstrap `src/index.js` (per `jest.config.js`). Overall statement coverage is **62.2%** (branches 47.8%, functions 57.1%). Security-critical modules are well covered (validator 96.4%, helmet 100%, routes/index 100%, rateLimiter 73.7%); `ssl.config.js` is lowest (14.6%) because the HTTPS path is not exercised in HTTP-only test mode. Note that test authorship/expansion was **not** part of this read-only analysis task — these suites pre-existed and serve as behavior corroboration for the flow analysis.

---

## Section 4 — Runtime Validation & UI Verification

**UI Verification:** ❌ **Not Applicable** — the service is headless and API-only; it ships no graphical user interface. The "interface" verified is the HTTP API surface. (Confirmed by the technical specification's "Screens and User Interactions: Not Applicable" and by the absence of any frontend asset in the repository.)

**Runtime health** (validated live: `PORT=3999 NODE_ENV=development node src/index.js`):

- ✅ **Operational** — Process bootstrap and HTTP listener start on the configured `PORT`.
- ✅ **Operational** — `GET /api` (service discovery) → `200`.
- ✅ **Operational** — `GET /api/health` → `200`, body `{"status":"healthy","timestamp":...}`.
- ✅ **Operational** — `GET /api/health/ready` → `200`.
- ✅ **Operational** — `GET /api/health/live` → `200`.
- ✅ **Operational** — `GET /api/health/info` → `200`.
- ✅ **Operational** — Unknown route (`GET /nope`) → `404` JSON error envelope.
- ⚠ **Partial (by design / documented finding)** — `POST /api` → `404` rather than `405 Method Not Allowed`; the absence of 405 handling is a documented recommendation, not a regression.
- ✅ **Operational** — Helmet security headers present (`Content-Security-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`); `X-Powered-By` correctly **absent**.
- ✅ **Operational** — Graceful shutdown: `SIGTERM` → clean process exit; port released.

**API integration outcomes:** All five documented GET endpoints respond as specified; the centralized error handler returns a consistent JSON envelope for the 404 path. HTTPS was not exercised (HTTP-only dev mode without SSL credentials) — this matches the conditional HTTPS start gate documented in the analysis.

**Diagram rendering verification:** ✅ **Operational** — all 6 Mermaid diagrams in the deliverable render to valid SVG via Mermaid CLI (`mmdc` v11.16.0, Chrome headless with `--no-sandbox --disable-dev-shm-usage`).

---

## Section 5 — Compliance & Quality Review

This matrix maps the AAP's mandated deliverable attributes to Blitzy's quality benchmarks. "Fixes applied" refers to the autonomous review-fix cycle (findings F1–F9, commit `f800d62`).

| Benchmark / AAP Requirement | Status | Progress | Evidence / Notes |
|-----------------------------|--------|----------|------------------|
| Single artifact created (`docs/user-flow-analysis.md`), no code touched | ✅ Pass | 100% | `git diff d4baaed --name-status` = `A docs/user-flow-analysis.md` only |
| Read-only mandate (AAP §0.4.2, §0.7.2) | ✅ Pass | 100% | Zero source/test/config modifications; working tree clean |
| All 12 analytical requirements covered | ✅ Pass | 100% | Sections 1–11 of the deliverable map 1:1 to AAP requirements |
| Flow diagrams as Mermaid (AAP §0.3.3) | ✅ Pass | 100% | 6/6 diagrams render to valid SVG |
| Evidence-cited claims (`[path:locator]`) | ✅ Pass | 100% | 215 citations across 17 files; verified against source |
| Critical-flow examples preserved verbatim & resolved | ✅ Pass | 100% | Section 10: verbatim list + item-by-item applicability |
| Documentation convention (Markdown + Mermaid) | ✅ Pass | 100% | Matches existing `blitzy/documentation` conventions |
| Code-review findings resolved (F1–F9) | ✅ Pass | 100% | Commit `f800d62` |
| Compilation integrity of referenced code | ✅ Pass | 100% | `node --check` clean on all 15 JS files |
| Test corroboration | ✅ Pass | 100% | 140/140 tests pass |
| Human sign-off of deliverable | ⏳ Pending | 0% | Path-to-production (Section 2.2, HT-1) |
| Discoverability (README cross-link) | ⏳ Pending | 0% | Path-to-production (Section 2.2, HT-2); AAP-excluded consistency touch |

**Outstanding compliance items:** only the two human-gated path-to-production items (sign-off, discoverability). No autonomous quality gap remains.

---

## Section 6 — Risk Assessment

Risks are split into (a) risks to **this deliverable** and (b) codebase risks the deliverable **surfaces** — the latter are informational and **out of scope to remediate** under this read-only AAP (they are captured as recommendations P1–P3).

| Risk | Category | Severity | Probability | Mitigation | Status |
|------|----------|----------|-------------|------------|--------|
| Documentation drift — line-number citations & diagrams are a point-in-time snapshot (@`f800d62`) and can go stale if source changes | Technical | Low | Medium | Anchor review to `f800d62`; regenerate on code change; optional CI staleness check | Open (inherent to docs) |
| Mermaid non-rendering in Markdown viewers that lack Mermaid support | Technical | Low | Low | View on GitHub / mermaid.live; optionally export SVGs (validated via `mmdc`) | Mitigated |
| Absent authN/authZ (configured-but-unwired `authLimiter` + CORS credentials) | Security | Medium | N/A (by design / out of scope) | Recommendation P1 (documented) | Documented / Deferred |
| CORS rejection returns `500` instead of `403` | Security | Low | Medium | Recommendation P1 (documented) | Documented / Deferred |
| 13 transitive-dependency npm audit vulnerabilities | Security | Medium | Medium | Dependency upgrade — out of scope per AAP §0.6 | Documented / Deferred |
| Observability limited to `console.*` (no structured logging / correlation IDs / metrics) | Operational | Medium | Medium | Recommendation P2 (documented) | Documented / Deferred |
| Readiness `503` branch unreachable (`checks.server` hardcoded `'ok'`) | Operational | Medium | Low | Recommendation P2 (documented) | Documented / Deferred |
| `unhandledRejection` logs only (no shutdown/alert) | Operational | Low | Low | Recommendation P3 (documented) | Documented / Deferred |
| README/`.env` drift (`/health` vs real `/api/health`; `HTTPS_PORT` 3443 vs code default 443) → integrator 404s | Integration | Low | Medium | Recommendation P3 (reconcile docs) | Documented / Deferred |
| No machine-readable API contract (OpenAPI/Swagger) | Integration | Low | Medium | Recommendation P3 (documented) | Documented / Deferred |

**Overall risk posture:** **Low** for the deliverable. The two deliverable-specific risks are Low severity; all Security/Operational/Integration items are pre-existing codebase characteristics correctly documented as out-of-scope recommendations.

---

## Section 7 — Visual Project Status

**Project hours breakdown** (Completed = Dark Blue `#5B39F3`; Remaining = White `#FFFFFF`):

```mermaid
%%{init: {"theme":"base","themeVariables":{"pie1":"#5B39F3","pie2":"#FFFFFF","pieStrokeColor":"#B23AF2","pieStrokeWidth":"2px","pieOuterStrokeColor":"#B23AF2","pieOuterStrokeWidth":"2px","pieSectionTextColor":"#B23AF2","pieLegendTextColor":"#333333","pieOpacity":"1"}}}%%
pie showData title Project Hours — Completed vs Remaining
    "Completed Work" : 30
    "Remaining Work" : 3
```

**Remaining hours by priority** (from Section 2.2):

```mermaid
%%{init: {"theme":"base","themeVariables":{"xyChart":{"plotColorPalette":"#5B39F3"}}}}%%
xychart-beta
    title "Remaining Hours by Task (Priority)"
    x-axis ["Review & Sign-off (High)", "README Link (Low)", "Merge & Publish (Low)"]
    y-axis "Hours" 0 --> 3
    bar [2.0, 0.5, 0.5]
```

- **Remaining Work total = 3.0 h** — identical to Section 1.2 (Remaining Hours) and the sum of Section 2.2 (2.0 + 0.5 + 0.5).
- **Completed Work total = 30.0 h** — identical to Section 1.2 (Completed Hours) and the sum of Section 2.1.

---

## Section 8 — Summary & Recommendations

**Achievements.** The project is **90.9% complete** (30.0 of 33.0 AAP-scoped hours). The sole in-scope deliverable — `docs/user-flow-analysis.md` — was authored, validated, and committed. It fully satisfies all 12 AAP analytical requirements, contains 6 verified Mermaid diagrams and 215 source citations, preserves the user's example critical-flow list verbatim, and strictly honors the read-only mandate (zero code changes).

**Remaining gaps (in scope).** Only 3.0 hours of human-gated path-to-production remain: a technical review & sign-off (2.0 h, High), a README discoverability link (0.5 h, Low), and merge/publish (0.5 h, Low). None are blockers; all require human judgement rather than further autonomous work.

**Critical path to production.** Human review & sign-off → merge PR → (optional) add README link and publish. Expected human effort: **~3 hours**.

**Out-of-scope future work.** The analysis surfaces a rich set of P1–P3 recommendations for the underlying service (wire authentication, fix the rate-limiter `skip()` path, return `403` for CORS rejection, implement real readiness checks, wire the validation toolkit, add `405` handling, introduce structured logging, publish OpenAPI, harden `unhandledRejection`, reconcile README/`.env` drift) plus a dependency-audit cleanup. These are **documented, not implemented** (AAP §0.4.2/§0.6) and belong to follow-up initiatives; they carry **no hours** in this project's totals.

**Success metrics.**

| Metric | Target | Actual | Status |
|--------|--------|--------|--------|
| AAP analytical requirements covered | 12 | 12 | ✅ |
| Mermaid diagrams rendering | 6 | 6 | ✅ |
| Citations verified | all | 215/215 | ✅ |
| Code files modified (read-only) | 0 | 0 | ✅ |
| Tests passing | 140 | 140 | ✅ |
| Completion (AAP-scoped) | — | 90.9% | ✅ |

**Production-readiness assessment.** The deliverable is **production-ready pending human sign-off**. It is accurate, complete, internally consistent, and renders correctly. Recommended disposition: **approve and merge** after the Section 2.2 review.

---

## Section 9 — Development Guide

All commands below were executed and verified during this assessment on Node.js v22.23.1 / npm 11.1.0. Run them from the repository root.

### 9.1 System Prerequisites

- **Node.js ≥ 20.0.0** (per `package.json` `engines`; verified on v22.23.1).
- **npm** (verified on 11.1.0).
- **git** (for cloning / diffing).
- *(Optional)* **Mermaid CLI** (`@mermaid-js/mermaid-cli`, `mmdc`) + headless Chrome to render the deliverable's diagrams outside a Mermaid-aware viewer.

```bash
node --version    # expect v20+ (validated on v22.23.1)
npm --version     # validated on 11.1.0
```

### 9.2 Environment Setup

No environment variables are required for HTTP-only development. Optional settings (see `.env.example`) tune ports, SSL, CORS, rate limiting, and trust-proxy:

```bash
# Optional: copy the template and edit as needed
cp .env.example .env

# Common overrides (all optional):
#   PORT=3000                 # HTTP port (default 3000)
#   HTTPS_PORT=3443           # HTTPS port (used only when SSL certs are present)
#   NODE_ENV=development      # development | production
#   CORS_ORIGIN=http://localhost:3000
#   TRUST_PROXY=false
```

> **Note (documented finding):** the README's `/health` example and an `HTTPS_PORT` default (`3443` in `.env.example` vs code default `443`) differ from the live behavior; the real health path is `/api/health`. Reconciliation is a documented P3 recommendation.

### 9.3 Dependency Installation

```bash
# Reproducible install from the lockfile (recommended)
CI=true npm ci
# Validated: exit 0, 381 packages. Runtime deps: express 4.22.1, helmet 8.1.0,
# cors 2.8.5, express-rate-limit 8.2.1, express-validator 7.3.1.
```

### 9.4 Compilation / Static Check

There is no transpile step (plain ESM). Verify syntax with:

```bash
# Syntax-check every source and test file
for f in $(find src tests -name '*.js') jest.config.js; do node --check "$f"; done
# Validated: 15/15 files pass, 0 errors.
```

### 9.5 Running the Tests

```bash
# Full suite (ESM mode); prevents watch mode via CI=true
NODE_OPTIONS='--experimental-vm-modules' CI=true npx jest --ci
# Validated: 140/140 passed (validation 66, cors 33, rateLimit 30, headers 11), ~3.1s.

# Or via package scripts:
npm test                 # same as above
npm run test:security    # runs only tests/security
```

### 9.6 Application Startup

```bash
# Start the API (HTTP-only in development without SSL certificates)
npm start
# Equivalent to: node src/index.js
# Boots an HTTP listener on PORT (default 3000). HTTPS starts only when
# NODE_ENV=production OR valid SSL credentials are present.

# Development with auto-reload:
npm run dev              # nodemon src/index.js
```

### 9.7 Verification / Smoke Tests

```bash
# With the server running on port 3000:
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/api               # 200
curl -s http://localhost:3000/api/health                                          # {"status":"healthy",...}
for ep in /api/health/ready /api/health/live /api/health/info; do \
  curl -s -o /dev/null -w "$ep => %{http_code}\n" "http://localhost:3000$ep"; done # 200 each
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/nope               # 404

# Confirm security headers and that X-Powered-By is absent:
curl -sI http://localhost:3000/api | grep -iE 'content-security-policy|strict-transport|x-frame-options|x-content-type-options|x-powered-by'
# Validated: CSP, HSTS, X-Frame-Options: SAMEORIGIN, X-Content-Type-Options: nosniff present; X-Powered-By absent.
```

### 9.8 Rendering the Deliverable's Diagrams (optional)

```bash
# Requires @mermaid-js/mermaid-cli (mmdc) + headless Chrome.
# Extract a fenced mermaid code block into diagram.mmd, then:
echo '{"args":["--no-sandbox","--disable-dev-shm-usage"]}' > pp.json
mmdc -i diagram.mmd -o diagram.svg -p pp.json
# Validated: all 6 deliverable diagrams render to valid SVG with mmdc v11.16.0.
```

### 9.9 Reading the Deliverable

```bash
# The analysis artifact (renders best on GitHub or any Mermaid-aware viewer):
less docs/user-flow-analysis.md
```

### 9.10 Troubleshooting

| Symptom | Likely Cause | Resolution |
|---------|--------------|------------|
| `npm ci` fails | No network / stale lockfile | Ensure registry access; confirm `package-lock.json` present; retry `CI=true npm ci` |
| Jest hangs or enters watch mode | Missing `CI=true` / ESM flag | Use `NODE_OPTIONS='--experimental-vm-modules' CI=true npx jest --ci` |
| `curl http://localhost:3000/health` → 404 | Wrong path (README drift) | Use `/api/health` — routes mount under `/api` |
| `POST /api` → 404 (not 405) | No 405 handler (documented finding) | Expected; see analysis Recommendation P2 |
| HTTPS does not start in dev | No SSL credentials present | Expected; provide certs or set `NODE_ENV=production` with valid `SSL_*` paths |
| Mermaid shows as raw code | Viewer lacks Mermaid support | Open on GitHub / mermaid.live, or render via `mmdc` |

---

## Section 10 — Appendices

### Appendix A — Command Reference

| Purpose | Command |
|---------|---------|
| Check Node version | `node --version` |
| Install dependencies (reproducible) | `CI=true npm ci` |
| Syntax-check all JS | `for f in $(find src tests -name '*.js') jest.config.js; do node --check "$f"; done` |
| Run all tests | `NODE_OPTIONS='--experimental-vm-modules' CI=true npx jest --ci` |
| Run security tests only | `npm run test:security` |
| Start API (HTTP) | `npm start` |
| Start API (auto-reload) | `npm run dev` |
| Smoke test discovery | `curl -s http://localhost:3000/api` |
| Smoke test health | `curl -s http://localhost:3000/api/health` |
| Render a diagram | `mmdc -i diagram.mmd -o diagram.svg -p pp.json` |
| Show change vs base | `git diff d4baaed --name-status` |

### Appendix B — Port Reference

| Port | Purpose | Source / Default |
|------|---------|------------------|
| 3000 | HTTP listener (default) | `PORT` env; default `3000` |
| 3443 | HTTPS listener (`.env.example`) | `HTTPS_PORT` in `.env.example` (code default is `443` — documented drift) |
| 443 | HTTPS listener (code default) | `src/index.js` default when `HTTPS_PORT` unset |

### Appendix C — Key File Locations

| Path | Role |
|------|------|
| `docs/user-flow-analysis.md` | **The deliverable** — API-interaction flow analysis (600 lines, 6 diagrams) |
| `src/index.js` | Bootstrap, 9-stage middleware pipeline, HTTP/HTTPS listeners, graceful shutdown |
| `src/routes/index.js` | `GET /api` discovery + health mounting at `/api/health` |
| `src/routes/health.routes.js` | Health / ready / live / info endpoints |
| `src/middleware/errorHandler.js` | Centralized error classification + 404 handler |
| `src/middleware/rateLimiter.js` | General / auth / public limiters + 429 path |
| `src/middleware/validator.js` | Validation toolkit (exported; currently unwired) |
| `src/config/*.js` | CORS, rate-limit, helmet, SSL configuration |
| `tests/security/*.test.js` | 140 corroborating security tests |
| `jest.config.js` | Jest configuration (ESM, coverage scope) |
| `.env.example` | Configuration surface / decision-point inputs |

### Appendix D — Technology Versions

| Component | Version | Source |
|-----------|---------|--------|
| Node.js | v22.23.1 (engines ≥ 20.0.0) | validated |
| npm | 11.1.0 | validated |
| express | 4.22.1 (manifest `^4.21.0`) | installed |
| helmet | 8.1.0 | installed |
| cors | 2.8.5 | installed |
| express-rate-limit | 8.2.1 | installed |
| express-validator | 7.3.1 | installed |
| jest | 29.7.0 | installed (dev) |
| supertest | 7.1.4 | installed (dev) |
| nodemon | 3.1.11 | installed (dev) |
| @mermaid-js/mermaid-cli (`mmdc`) | 11.16.0 | validation tool |

### Appendix E — Environment Variable Reference

| Variable | Purpose | Default |
|----------|---------|---------|
| `PORT` | HTTP listener port | `3000` |
| `HTTPS_PORT` | HTTPS listener port | `443` (code) / `3443` (`.env.example`) |
| `NODE_ENV` | Environment mode | `development` |
| `CORS_ORIGIN` | Allowed CORS origin(s) | dev: permissive; prod: whitelist |
| `TRUST_PROXY` | Trust reverse-proxy headers | `false` (forced on in production) |
| `RATE_LIMIT_WINDOW_MS` | Rate-limit window | environment-aware |
| `RATE_LIMIT_MAX` | Rate-limit threshold | environment-aware |
| `SSL_KEY_PATH` / `SSL_CERT_PATH` | TLS credential paths | unset (gates HTTPS start) |

### Appendix F — Developer Tools Guide

- **Jest + Supertest** — HTTP-level assertions for the security middleware; run in ESM mode via `NODE_OPTIONS='--experimental-vm-modules'`.
- **Mermaid CLI (`mmdc`)** — renders `mermaid` code blocks to SVG/PNG; pass `-p pp.json` with `--no-sandbox --disable-dev-shm-usage` in containers.
- **nodemon** — auto-reloading dev server (`npm run dev`).
- **git diff** — verify the read-only scope: `git diff d4baaed --name-status` should list only `A docs/user-flow-analysis.md`.

### Appendix G — Glossary

| Term | Meaning |
|------|---------|
| API-interaction flow | The reinterpretation of "user flow" for a headless service: request/response, lifecycle, and operational journeys instead of GUI navigation |
| Configured-but-unwired | A capability that is configured (e.g., `authLimiter`, CORS credentials) but not connected to any active route |
| Path-to-production | Remaining human-gated activity to move the deliverable from validated to published (review, discoverability, merge) |
| Read-only mandate | The AAP constraint that no application code be created, modified, or deleted — only the analysis document is produced |
| AAP | Agent Action Plan — the authoritative specification of this project's scope |

---

*Generated by the Blitzy Platform. Completion is measured strictly against AAP-scoped work plus path-to-production for the deliverable: **30.0 completed ÷ 33.0 total = 90.9%**.*