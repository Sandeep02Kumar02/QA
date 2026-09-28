# Blitzy Project Guide — secure-express-api Documentation Enhancement

> **Scope:** comprehensive documentation of `secure-express-api` plus a behavior-preserving refactor of its ten `src/` modules, measured against the Agent Action Plan (AAP) and the refinement instruction that followed it.
> Brand color legend — **Completed / AI Work:** Dark Blue `#5B39F3` · **Remaining / Not Completed:** White `#FFFFFF` · Headings/Accents: Violet-Black `#B23AF2` · Highlight: Mint `#A8FDD9`.

---

# 1. Executive Summary

## 1.1 Project Overview

`secure-express-api` is a security-hardened Node.js/Express API (Helmet, CORS, rate limiting, input validation, optional HTTPS). For backend engineers and operators, this project delivered two things. The first is comprehensive documentation: JSDoc on the `src/index.js` bootstrap, and a single `README.md` with setup, a five-endpoint API reference, a deployment runbook, and a source-cited code walkthrough with four Mermaid diagrams. The second is a behavior-preserving refactor of all ten `src/` modules, with the README re-synced to it. The result is faster onboarding, safer deployments, and 15.8% less executable code, with external behavior unchanged.

## 1.2 Completion Status

```mermaid
%%{init: {'theme':'base', 'themeVariables': {'pie1':'#5B39F3','pie2':'#FFFFFF','pieStrokeColor':'#B23AF2','pieStrokeWidth':'2px','pieOuterStrokeColor':'#B23AF2','pieTitleTextSize':'16px','pieSectionTextSize':'14px'}}}%%
pie showData
    title 87.0% Complete (AAP-scoped hours)
    "Completed Hours" : 93.5
    "Remaining Hours" : 14.0
```

| Metric | Value |
|---|---|
| **Total Hours** | **107.5** |
| **Completed Hours (AI + Manual)** | **93.5** (AI: 93.5 · Manual: 0.0) |
| **Remaining Hours** | **14.0** |
| **Percent Complete** | **87.0%** |

> `93.5 ÷ (93.5 + 14.0) = 87.0%`. Only AAP work, the refinement instruction and their path-to-production work are counted.

## 1.3 Key Accomplishments

- ✅ All ten `src/` modules refactored; non-comment code reduced from 1,046 to 881 lines.
- ✅ Behavior identical to the pre-refactor code: ~2,900 differential runtime cases, byte-identical exports, 140/140 unchanged tests.
- ✅ `src/index.js` JSDoc complete: `@param`/`@returns`/`@throws`/`@example`, `@constant`/`@type`, `@module`, `@exports`.
- ✅ API Reference: `curl` and JSON examples for five endpoints match the running server.
- ✅ Deployment runbook (seven subsections); its smoke commands pass over HTTP and HTTPS.
- ✅ ~150 walkthrough citations land on their code; excerpts are literal source; preserved sections are byte-identical.
- ✅ The 13-variable Configuration Reference and `.env.example` describe real loading and whitelist behavior.
- ✅ `npm audit`: 0 vulnerabilities; `node --check`: 14/14 files pass.

## 1.4 Critical Unresolved Issues

Nothing blocks release. **30 items are open**:
- 9 documentation-accuracy items across 7 of the 17 scoped deliverables and one preserved README section; 4 deliverables (R3, IN4, R5, IN2) are Partially Completed as a result.
- 21 pre-existing runtime behaviors kept unchanged by instruction (Section 5.2).

| Issue | Impact | Owner | ETA |
|---|---|---|---|
| **Documentation accuracy (9):** Error Responses CORS row says "4xx" (always 500); 404 row ignores the CORS-precedence edge case (`GET /api/cors` → 404 `CORS_ERROR`); Mermaid D3 omits the production HTTPS branch; `authLimiter` walkthrough omits its development limit of 50; `SSL_*` defaults omit the `./certificates/` fallback; Prerequisites and version pins are uncited; the preserved Security Headers table lists `X-XSS-Protection: 0` for a header that is not sent; `.env.example:78` says empty or `*` allows all origins; `.env.example:125,132` describe proxy trust as off in production | Readers can misconfigure CORS or proxy trust, or misread error codes; no runtime effect | Documentation maintainer | 2.5 h |
| **Preserved behaviors, security-relevant (8):** production passes operational and validation messages through even at 500; regex-only `sanitizeHtml`; no Helmet headers on 429, CORS-500 and preflight responses; 404 echoes the request path; development exposes `stack` and raw messages; no `next(err)` once headers are sent; CORS treats any non-production `NODE_ENV` as development (unbounded localhost port, any preflight method); an empty whitelist entry matches an empty `req.ip` | Information-disclosure and hardening gaps once real routes are added | Security owner | Triage 1.5 h (covers all 21) |
| **Preserved behaviors, robustness (6):** NaN, string or BigInt status, or a non-string message, yields a non-JSON 500; a forwarded validator `Result` or status-less `rate_limit` error returns 500; a store without `resetTime` returns 500; `EADDRINUSE` exits 0; invalid PEM aborts startup; unhandled rejections are only logged, and gating/`TRUST_PROXY` flags are case-sensitive | Supervisors and clients can see unexpected exit codes or error bodies | Backend owner | Within triage |
| **Preserved behaviors, functional (7):** dual-stack IPv4 loopback (`::ffff:127.0.0.1`) is not dev-exempt and `'localhost'` never matches; `skip` health paths never match `/api/health`; pagination defaults never apply; custom validator messages are ignored in three cases; DHE suites are unusable without `dhparam`; prototype-key `NODE_ENV` values yield undefined certificate paths; the general limiter's config `message` differs from the body it sends | Surprising limits and messages for integrators | Backend owner | Within triage |

## 1.5 Access Issues

| System/Resource | Type of Access | Issue Description | Resolution Status | Owner |
|---|---|---|---|---|
| Git repository (branch `blitzy-3be2f8f5-…`) | Read/Write | None: 26 commits ahead of `origin/Main`, working tree clean | ✅ No issue | Maintainer |
| npm registry | Read | None: `npm ci` installs 383 packages from the lockfile; `npx` fetched the advisory linters | ✅ No issue | — |
| Runtime host (Node.js 22.23.2) | Execute | None: server boots over HTTP and HTTPS on private ports | ✅ No issue | — |

**No access issues identified.** The API needs no credentials or external services.

## 1.6 Recommended Next Steps

1. **[High]** Sign off the refactor (`git diff 6678701..HEAD -- src/`) against the behavior contract in Appendix G (4.0 h).
2. **[High]** Have a subject-matter expert review the README, JSDoc and runbook, then merge (4.0 h).
3. **[Medium]** Correct the nine documentation items, deciding first on the preserved Security Headers row (2.5 h).
4. **[Medium]** Triage the 21 preserved behaviors; start a hardening change with production message pass-through and the regex sanitizer (1.5 h).
5. **[Medium]** Approve the `package-lock.json` refresh; add `npm audit` to CI (0.5 h).

---

# 2. Project Hours Breakdown

## 2.1 Completed Work Detail

| Component | Hours | Description |
|---|---|---|
| R1 — JSDoc enhancement (`src/index.js`) | 6.5 | `@param`/`@returns`/`@throws`/`@example`/`@see` on `startHttpServer`, `startHttpsServer`, `startServer`, `setupGracefulShutdown`; `@constant`/`@type` on module constants; `isMainModule`/`shouldStart` gating; `@exports` block; `@module src/index` head (IN6). |
| R2 — README setup (Prerequisites / Installation / Running) | 4.0 | Node 20+/npm 10+/OpenSSL prerequisites, clone and install, environment configuration, certificate generation, `/api/health` verification. |
| R3 — API Reference (5 endpoints + error catalogue) | 9.0 | Conventions; per-endpoint method, path, `curl`, JSON, status codes and rate-limit profile; Rate Limit Profiles; Error Responses envelope and five error codes (IN4). |
| R4 — Deployment guide (7 subsections) | 7.0 | Checklist, production variables, TLS provisioning (self-signed, Let's Encrypt, commercial CA), reverse proxy, signal handling, manual workflow, post-deployment smoke tests. |
| R5 — Code Walkthrough | 6.0 | Nine-step middleware pipeline, CORS validator, Helmet CSP split, rate limiters, input validation, error handling, with source citations and ≤3-line excerpts. |
| Architecture, Project Structure, Mermaid D1–D4 | 5.5 | Component map, module-responsibility table, four diagrams, "no `server.js`" filename note (IN1, IN2, IN7). |
| Configuration Reference (13 variables) | 2.0 | Single environment-variable table traced to source defaults (IN3). |
| Health-probe semantics | 1.0 | `/ready` 200/503 versus `/live` liveness guidance for orchestrators (IN5). |
| `.env.example` documentation | 1.5 | `START_SERVER`, `NO_AUTO_START`, `APP_VERSION`, `RATE_LIMIT_WHITELIST` templates and security notes. |
| Overview, Table of Contents, cross-links | 2.0 | Overview section, regenerated TOC, anchors and connecting prose. |
| Documentation verification | 6.0 | Test-suite, endpoint, shutdown and citation checks for the documentation deliverables. |
| Refactor — bootstrap, TLS, routes (`src/index.js`, `ssl.config.js`, `routes/*.js`) | 8.0 | `BANNER_RULE`, `logStartupSummary`, `closeServer`, HTTPS options via `getHTTPSOptions`, `logMissingFile` credential checks, `API_ENDPOINTS` with a per-response copy, single `/ready` response path. |
| Refactor — traffic policy (`rateLimit.config.js`, `rateLimiter.js`, `cors.config.js`, `helmet.config.js`) | 7.0 | Shared `createRateLimitHandler`, auth/public envelopes drawn from their configs, `readPositiveIntEnv`, lazy `req.ip` reads in `skip`, single `isOriginAllowed` policy, shared `baseCSPDirectives`. |
| Refactor — validation and errors (`validator.js`, `errorHandler.js`) | 6.0 | `bodyField`/`definedBounds`/`boundHint`/`arrayItemChain` helpers, hoisted `DANGEROUS_HTML_PATTERNS`, `HTTP_STATUS_TEXT`, `getErrorStatus`, `resolveStatusCode`, separate guard and value reads documented in JSDoc. |
| README and `.env.example` re-sync and accuracy corrections | 7.0 | ~150 citation sites re-derived; literal excerpts; accurate `.env` loading model, certificate troubleshooting text, loopback exemption and whitelist semantics. |
| Source JSDoc accuracy (7 modules) | 4.0 | Startup branches, limiter composition on health probes, production exposure per error rule, TLS cipher order, `resetTime` store requirement. |
| Behavior-equivalence verification | 10.0 | Differential runtime comparison with the pre-refactor code (~2,900 cases across bootstrap, TLS, traffic policy, validation and errors), export snapshots in four `NODE_ENV` modes, HTTPS and lifecycle scenarios. |
| Dependency lockfile refresh | 1.0 | Semver-compatible `package-lock.json` update (express 4.22.3, express-rate-limit 8.7.0, qs 6.16.0), bringing `npm audit` to 0 vulnerabilities. |
| **Total Completed** | **93.5** | |

## 2.2 Remaining Work Detail

| Category | Hours | Priority |
|---|---|---|
| Refactor code review and behavior sign-off (10 modules, +1,650/−1,547 lines) | 4.0 | High |
| Documentation SME review (README, JSDoc, deployment runbook against real infrastructure) | 3.0 | High |
| Branch merge to `main` and review feedback | 1.0 | High |
| Correct the 9 open documentation-accuracy items | 2.5 | Medium |
| Triage the 21 preserved runtime behaviors into a hardening backlog | 1.5 | Medium |
| Approve the lockfile refresh and add `npm audit` to CI | 0.5 | Medium |
| Post-merge Mermaid D1–D4 render check on GitHub | 0.5 | Low |
| Advisory Markdown lint and link check triage | 1.0 | Low |
| **Total Remaining** | **14.0** | |

## 2.3 Hours Summary

| Bucket | Hours | Share |
|---|---|---|
| Completed (AI) | 93.5 | 87.0% |
| Remaining (Human) | 14.0 | 13.0% |
| **Total Project** | **107.5** | **100%** |

Formula: `93.5 ÷ (93.5 + 14.0) = 93.5 ÷ 107.5 = 87.0%`.

---

# 3. Test Results

Every row below was executed on the current branch (Node.js 22.23.2, npm 11.18.0). The security suite itself is unchanged, so it acts as a fixed oracle for the refactored code.

| Area / Category | Framework | Tests | Passed | Failed | Coverage | What This Proves |
|---|---|---|---|---|---|---|
| Security — Input validation (`tests/security/validation.test.js`) | Jest 29 | 66 | 66 | 0 | `validator.js` 98.75% stmts | Validators, sanitizers and the 400 envelope reject and clean hostile input |
| Security — CORS (`tests/security/cors.test.js`) | Jest 29 + Supertest | 33 | 33 | 0 | `cors.config.js` 95.83% | Origin allowlist, development localhost rule and preflight behave as documented |
| Security — Rate limiting (`tests/security/rateLimit.test.js`) | Jest 29 + Supertest | 30 | 30 | 0 | `rateLimiter.js` 100%; `rateLimit.config.js` 83.33% | General, auth, public and custom limiters trip at their quotas with their distinct 429 envelopes |
| Security — Headers (`tests/security/headers.test.js`) | Jest 29 + Supertest | 11 | 11 | 0 | `helmet.config.js` 100% | CSP, HSTS, `nosniff`, `SAMEORIGIN` and `no-referrer` are sent; `X-Powered-By` is absent |
| **Security suite total** (`npm test`, repeated with `npm run test:security`) | Jest 29 + Supertest | **140** | **140** | **0** | 68.4% stmts · 55.98% branches · 65.57% funcs · 69.17% lines | The unchanged 140-test oracle passes on the refactored code |
| Syntax check (`node --check`) | Node.js 22.23.2 | 14 files | 14 | 0 | — | Every source and test file parses |
| Dependency audit (`npm audit`) | npm 11.18.0 | 1 audit (384 packages) | 1 | 0 | — | The locked dependency tree has no known vulnerabilities |

Coverage comes from `npm test -- --coverage`. `jest.config.js` excludes `src/index.js` from collection and sets no threshold.

**Not Covered — test these before release:**
- **Server lifecycle:** `startServer`, `startHttpServer`, `startHttpsServer`, `setupGracefulShutdown` and the auto-start gate have no committed test; the suite imports `app` only. They were exercised only at runtime (Section 4). Add boot and shutdown tests in CI.
- **TLS credential loading:** `src/config/ssl.config.js` has 16.21% statement and 0% function coverage. HTTPS startup and missing, empty or unreadable certificate paths are untested.
- **Health probes:** `src/routes/health.routes.js` has 57.14% coverage. Only `/api/health` is asserted. The `/ready` 503 branch is unreachable in shipped code (the only check is `server: 'ok'`).
- **Error-handler edge branches:** `src/middleware/errorHandler.js` has 66.66% coverage. Getter-backed error properties, NaN or string statuses, and production 5xx normalization have no committed test.
- **`GET /api` isolation:** no test shows that each response gets its own endpoint map under a mutating JSON replacer (`src/routes/index.js:79`).
- **`authLimiter`:** not mounted on any route; it is tested only on isolated apps.
- **Documentation-only claims:** `node --env-file=.env` on Node.js 20.6–20.x, the Mermaid D1–D4 renders, the certbot, commercial-CA and nginx runbook steps, and the IPv6 `::1` loopback exemption.

---

# 4. Runtime Validation & UI Verification

The service is API-only; it has no UI or authentication flow. Runtime checks were driven with `curl` and `openssl` against `node src/index.js` on private ports, in development and production modes.

- ✅ **Startup (HTTP)** — Banner, configuration summary and `[HTTP] Server running on port <n>`; without certificates, development logs `HTTP-only mode` and `HTTPS Port: disabled`.
- ✅ **HTTPS (self-signed)** — `[HTTPS] Secure server running`, `TLSv1.2 - TLSv1.3`; `openssl s_client -tls1_2` negotiates `ECDHE-RSA-AES128-GCM-SHA256`; `/api/health/ready` returns 200 over HTTPS.
- ✅ **API endpoints** — `/api`, `/api/health`, `/api/health/ready`, `/api/health/live`, `/api/health/info` all return 200, with key order and static values matching the README examples.
- ✅ **Error envelopes** — `/api/nope` returns 404 `OPERATIONAL_ERROR` (`Route not found: GET /api/nope`); a disallowed `Origin` returns 500 `CORS_ERROR`, with a JSON `[ERROR]` record on stderr.
- ✅ **Security headers** — CSP, HSTS (`max-age=31536000; includeSubDomains; preload`), `nosniff`, `SAMEORIGIN`, `no-referrer`; `X-Powered-By` is absent; draft-8 `RateLimit` headers from both the general and public limiters on `/api/health/*`.
- ✅ **Graceful shutdown** — SIGTERM and SIGINT log `[HTTPS] Server closed` before `[HTTP] Server closed`, then `Graceful shutdown complete`; exit 0 and the port is released.
- ✅ **Behavior equivalence** — Compared with the pre-refactor code in development and production, the responses, headers, console output and exit codes were identical: rate-limit trips, preflight, TLS failure modes, auto-start gating, and `PORT`/`EADDRINUSE` edge cases.
- ⚠ **Development loopback exemption** — IPv4 clients reach the dual-stack listener as `::ffff:127.0.0.1` and are rate-limited even in development, as the README now states.
- ⚠ **Readiness 503** — Unreachable in shipped code; the 503 body was only confirmed with a modified `checks` map.
- ❌ **Never exercised at runtime** — `authLimiter` on a live route (none is mounted), deployment behind a real reverse proxy, certbot or commercial-CA provisioning, Node.js 20.x, and Mermaid rendering.

---

# 5. Compliance & Quality Review

## 5.1 Compliance Matrix

| AAP Deliverable | Benchmark | Status | Progress | Evidence |
|---|---|---|---|---|
| R1 — JSDoc on server bootstrap | Required tags, house style (`@module`, `{Type}`, `@see`) | ✅ Pass | 100% | `src/index.js:19` (`@module`), lifecycle functions at `:264`, `:306`, `:404`, `:467`; 9 `@example`, 5 `@throws`; `@exports` at `:572–573` |
| R2 — Setup instructions | Complete and cited | ✅ Pass with note | 100% | README Prerequisites, Installation, Configuration; `.env` loading model cited at `README.md:164`; version pins uncited |
| R3 / IN4 — API reference and error catalogue | Examples match runtime | ⚠ Pass with gaps | 98% | Five endpoints match the running server; CORS and 404 rows at `README.md:469`, `:472` are imprecise |
| R4 — Deployment guide | Runbook complete; smoke tests work | ✅ Pass | 100% | README Deployment (seven subsections); live, ready, TLS and header checks executed |
| R5 / IN2 — Code walkthrough and diagrams | Citations land; excerpts literal; diagrams accurate | ⚠ Pass with gaps | 97% | ~150 citations verified; excerpts `src/index.js:538–540`, `src/middleware/validator.js:49–51`; D3 at `README.md:500–502` omits the production branch; not rendered |
| IN1, IN3, IN5, IN6, IN7 — Structure map, 13-variable table, probe semantics, module head, filename note | Present and accurate | ✅ Pass with note | 100% | README Project Structure and Configuration; `SSL_*` fallback note outstanding (`README.md:173–174`) |
| `.env.example` — optional variables | New comments accurate; variable lines untouched | ✅ Pass with note | 100% | Four variables documented, whitelist block accurate (lines 180–204); pre-existing comments at `:78`, `:125`, `:132`, kept verbatim, remain inaccurate |
| Refinement — behavior preserved | Tests, exports, runtime identical to pre-refactor code | ✅ Pass | 100% | 140/140 unchanged tests; byte-identical exports in four `NODE_ENV` modes; identical differential runs |
| Refinement — cleaner, simpler, maintainable | Duplication and dead indirection removed; no new files or exports | ✅ Pass | 100% | Non-comment code 1,046 → 881 lines; e.g. `src/middleware/rateLimiter.js:68`, `src/config/cors.config.js:120`, `src/config/helmet.config.js:39` |
| Protected surfaces | Tests, `package.json`, `jest.config.js` unchanged; preserved README sections byte-identical | ⚠ Pass with note | 100% | Empty diff for tests and manifests; `package-lock.json` refreshed (Section 5.2) |
| Code hygiene | No TODO/FIXME, placeholders or hard-coded secrets | ✅ Pass | 100% | `grep` of `src/` finds none |
| Dependency security | `npm audit` clean | ✅ Pass | 100% | 0 vulnerabilities across 384 audited packages |

## 5.2 AAP & Rule Divergences and Gaps

The user-supplied rules object ("Test") contains only placeholder entries and imposes no actionable rule, so every divergence below is measured against the AAP.

| What the AAP/Rule Required | What Was Delivered Instead | Why It Diverged | Impact | Remediation |
|---|---|---|---|---|
| Documentation-only change; no executable JavaScript modified; config, middleware and route modules reference-only (§0.1.3, §0.5.3, §0.8.2) | Behavior-preserving refactor of all ten `src/` modules | **Sanctioned** — owner's refinement instruction | Smaller, deduplicated code; behavior unchanged | Code-owner sign-off (4.0 h) |
| Citations fixed to specific lines; existing `.env.example` comments verbatim (§0.1.2 R5, §0.5.3) | Citations, excerpts and identifiers re-derived; README prose and the `.env.example` whitelist comment block rewritten to match runtime | **Sanctioned** — consequence of the refactor, plus the AAP accuracy rule (§0.7.2) | Documentation matches the code | Covered by SME review |
| Existing JSDoc preserved verbatim and extended (§0.5.1, IN6) | JSDoc rewritten or trimmed in all ten modules, R1 coverage kept | **Sanctioned** — owner's refinement instruction | More accurate comments that must track the code | None required |
| `package-lock.json` not modified (§0.8.2) | Lockfile refreshed twice; `package.json` unchanged | npm-audit advisories contradicted the README's "zero vulnerabilities" checklist; no owner instruction authorized it | Transitive versions changed; audit 0; 140/140 pass | Approve (0.5 h) |
| Every documented claim accurate (§0.7.2) | Nine claims remain inaccurate | Verbatim-preservation rules (§0.8.1, §0.5.3) for three; not implemented in this run for six | Can mislead on CORS, proxy trust and error codes | Correct (2.5 h) |
| Known issues fixed or documented | 21 pre-existing runtime behaviors kept unchanged and documented | **Sanctioned** — "without changing the existing behavior" | Security-relevant gaps persist | Triage (1.5 h) |

**1 — Executable refactor (Sanctioned).** The AAP allowed only JSDoc edits in `src/index.js` and treated every other module as reference material. The owner then asked to "refine the code for cleaner, simpler, and more maintainable implementation without changing the existing behavior", which overrides that restriction. All ten modules were restructured: for example, the shared 429 responder at `src/middleware/rateLimiter.js:68`, the single origin policy at `src/config/cors.config.js:120`, and `resolveStatusCode` at `src/middleware/errorHandler.js:247`. The `app.disable('x-powered-by')` line at `src/index.js:64` falls under the same override. Every comparison with the pre-refactor code matched. A code owner must still review `git diff 6678701..HEAD -- src/` and sign it off.

**2 — Citations and documentation prose (Sanctioned).** The AAP pinned citations to pre-refactor lines such as `src/index.js:185` and `:239`, and kept existing `.env.example` comments verbatim. Once the refactor moved code, those pins no longer pointed at their constructs, so about 150 README citation sites were re-derived. The two walkthrough excerpts now quote `src/index.js:538–540` and `src/middleware/validator.js:49–51` literally. Under the AAP's own accuracy rule, README prose now describes runtime as observed: `.env` loading (`README.md:164`), certificate troubleshooting, the loopback exemption and the `RATE_LIMIT_WHITELIST` row (`:182`). The `.env.example` whitelist comments (lines 180–204) were rewritten on the same basis; variable lines are byte-identical. The SME review should confirm this prose.

**3 — JSDoc rewritten rather than preserved (Sanctioned).** IN6 and §0.5.1 asked for existing JSDoc to be preserved verbatim and extended. Under the refinement instruction, comments that described changed, redundant or stale code were rewritten or removed, because verbatim text would have described code that no longer exists. R1 coverage is intact: `@module src/index` (`src/index.js:19`), nine `@example` and five `@throws` tags, `@constant`/`@type` on nine constants, and the `@exports` block (`:572–573`). `src/middleware/errorHandler.js` now carries detailed precedence and production-exposure notes (`:18–31`). Any future change to that file must keep them current. No action is needed beyond normal review.

**4 — Lockfile refreshed (not sanctioned by the owner).** §0.8.2 states that `package-lock.json` is not regenerated. It was updated in commits `65a118e` and `6678701`: semver-compatible, lockfile-only, with `package.json` unchanged. The upgrades include express 4.22.3, express-rate-limit 8.7.0 and qs 6.16.0. The reason was that published npm-audit advisories, including one affecting per-IP limiting on dual-stack networks, contradicted the README pre-deployment checklist item "`npm audit` reports zero vulnerabilities" (`README.md:887`). No owner instruction authorized the change. The suite still passes 140/140 and the audit reports 0. The maintainer should accept the upgraded versions and enforce `npm audit` in CI.

**5 — Nine documentation claims still inaccurate.** §0.7.2 requires every claim to be verified against the code, yet nine remain wrong (listed in Section 1.4). Three sit under verbatim-preservation rules. The `X-XSS-Protection: 0` row (`README.md:730`) is inside the Security Headers section that §0.8.1 keeps byte-identical. `.env.example:78` and `:125,132` are original comments that §0.5.3 keeps verbatim. The other six were not implemented in this run: the CORS and 404 rows (`README.md:469`, `:472`), diagram D3 (`:500–502`), the `authLimiter` limit (`:590`), the `SSL_*` defaults (`:173–174`) and the uncited version pins. The owner must decide whether accuracy outranks verbatim preservation for the first three, then correct all nine (2.5 h).

**6 — Pre-existing runtime behaviors kept (Sanctioned).** Twenty-one behaviors predate the refactor and are identical in the old and new code. They are grouped in Section 1.4. Changing any of them would alter observable behavior, which the instruction "without changing the existing behavior" rules out, so they were documented instead. Examples are the production-exposure list in `src/middleware/errorHandler.js:18–31` and the dual-stack loopback note in the README Rate Limit Profiles section. The security-relevant ones matter most: production passes operational messages through at status 500, and `sanitizeHtml` is regex-only. Triage all 21 (1.5 h) and handle the fixes as a separate, explicitly approved behavior change.

# 6. Risk Assessment

| Risk | Category | Severity | Probability | Mitigation | Status |
|---|---|---|---|---|---|
| Production error responses pass operational and validation `message`/`code` values through even at status 500 (`src/middleware/errorHandler.js:18–31`) | Security | Medium | Medium (once real routes use `createError`) | Never put secrets or internal detail in error messages; schedule a hardening change | Open (preserved behavior) |
| `sanitizeHtml` is regex-only and leaves constructs such as `<img src=x>` (`src/middleware/validator.js`) | Security | Medium | Low (no route renders HTML) | Use a parser-based sanitizer before any HTML-rendering feature | Open (preserved behavior) |
| Rate-limit whitelist and loopback exemptions can be spoofed through `X-Forwarded-For`, because trust proxy is always on in production (`src/index.js:116–118`) | Security | Medium | Low–Medium | Deploy only behind a proxy that overwrites `X-Forwarded-For`; block direct access to the app port | Documented (README, `.env.example`) |
| Refactored lifecycle, TLS and health paths have no committed regression tests (`ssl.config.js` 16%, `health.routes.js` 57%, `src/index.js` excluded) | Technical | Medium | Medium | Add boot, HTTPS and shutdown tests in a follow-up change; review TLS edits carefully | Open |
| Health probes count against both the general limiter (100 per 15 min) and the public limiter (30 per min) in production | Operational | Medium | Medium | Whitelist probe source IPs (exact `req.ip`, including the `::ffff:` form) or lengthen probe intervals | Documented |
| `EADDRINUSE` at startup exits with code 0, and an invalid PEM aborts startup | Operational | Medium | Low | Supervise on health probes rather than exit codes; validate certificates before deploying | Open (preserved behavior) |
| Documentation drift: ~150 line citations, four diagrams, nine open inaccuracies | Technical | Low | High | Correct the open items; re-verify citations whenever `src/` changes | Open |
| Runbook steps for certbot, commercial CA and reverse proxy, and the refreshed dependencies, are not exercised in target infrastructure | Integration | Low–Medium | Medium | Staging dry run of the runbook before first production deploy | Open |

---

# 7. Visual Project Status

**Project hours breakdown** (Completed = Dark Blue `#5B39F3`, Remaining = White `#FFFFFF`):

```mermaid
%%{init: {'theme':'base', 'themeVariables': {'pie1':'#5B39F3','pie2':'#FFFFFF','pieStrokeColor':'#B23AF2','pieStrokeWidth':'2px','pieOuterStrokeColor':'#B23AF2'}}}%%
pie showData
    title Project Hours Breakdown
    "Completed Work" : 93.5
    "Remaining Work" : 14.0
```

**Remaining hours by priority** (of 14.0):

```mermaid
%%{init: {'theme':'base', 'themeVariables': {'pie1':'#5B39F3','pie2':'#A8FDD9','pie3':'#FFFFFF','pieStrokeColor':'#B23AF2'}}}%%
pie showData
    title Remaining Hours by Priority
    "High (review, sign-off, merge)" : 8.0
    "Medium (docs, triage, lockfile)" : 4.5
    "Low (render check, lint)" : 1.5
```

**Remaining hours per Section 2.2 category:**

| Category | Hours | Bar |
|---|---|---|
| Refactor review and sign-off | 4.0 | ████████████████████ |
| Documentation SME review | 3.0 | ███████████████ |
| Correct 9 documentation items | 2.5 | ████████████▌ |
| Triage 21 preserved behaviors | 1.5 | ███████▌ |
| Branch merge and feedback | 1.0 | █████ |
| Advisory lint and link check | 1.0 | █████ |
| Lockfile approval and CI audit | 0.5 | ██▌ |
| Mermaid render check | 0.5 | ██▌ |
| **Total** | **14.0** | |

> "Remaining Work" (14.0) equals Section 1.2 Remaining Hours and the Section 2.2 total; "Completed Work" (93.5) equals Section 1.2 Completed Hours and the Section 2.1 total.

---

# 8. Summary & Recommendations

**Delivered and verified.** The project is **87.0% complete** by AAP-scoped hours (93.5 of 107.5). All five explicit requirements (R1–R5), all seven implicit needs (IN1–IN7) and the owner's refinement instruction are delivered; four of them (R3, R5, IN2, IN4) still carry documentation-accuracy gaps. `README.md` is now a 1,069-line, 18-section onboarding artifact: a five-endpoint API reference whose examples match the running server, a seven-part deployment runbook, and a code walkthrough whose ~150 citations land on the code they describe. All ten `src/` modules were refactored, cutting non-comment code by 15.8%. External behavior was unchanged: 140/140 unchanged tests pass, exports are byte-identical, and differential runtime comparison with the pre-refactor code found no difference.

**Remaining gaps.** The 14.0 remaining hours are path-to-production work: code-owner sign-off of the refactor, SME review of the documentation, and the merge. Nine documentation claims are still inaccurate. Three of them sit under the AAP's verbatim-preservation rules, so the owner has to decide which rule wins. Twenty-one pre-existing runtime behaviors were deliberately left unchanged and need triage. The lockfile refresh needs approval. The committed suite does not cover the server lifecycle, TLS loading or most health-probe code; those paths are proven only at runtime.

**Critical path to production.** Refactor review and sign-off (4.0 h) and documentation SME review (3.0 h) → merge (1.0 h) → documentation corrections, behavior triage and lockfile approval (4.5 h) → render check and advisory lint (1.5 h). No step on this path changes runtime code; the documentation corrections touch only `README.md` and `.env.example` comments.

| Metric | Result |
|---|---|
| AAP-scoped completion | 87.0% (93.5 / 107.5 h) |
| Scoped deliverables complete | 13 of 17 (4 partially complete) |
| Tests passing | 140 / 140 (68.4% statement coverage) |
| Endpoints matching README examples | 5 / 5, plus 404 and CORS envelopes |
| `npm audit` vulnerabilities | 0 |
| Open items | 30 (9 documentation, 21 preserved behaviors); 0 release-blocking |

**Production readiness.** The documentation and the refactored code are ready for review and merge. Before the first production deployment, add boot, HTTPS and shutdown tests. Whitelist or pace orchestrator health probes, because they count against two limiters. Handle production error-message pass-through as a separate, approved hardening change.

---

# 9. Development Guide

The install, check, test, startup, verification and shutdown commands below were executed against this branch. HTTPS was exercised with a self-signed certificate passed through `SSL_KEY_PATH`/`SSL_CERT_PATH`. All commands are non-interactive and run from the repository root.

## 9.1 System Prerequisites

- **Node.js** `>=20.0.0` (`package.json` `engines`; verified on v22.23.2)
- **npm** `>=10` (verified on 11.18.0)
- **git**, and **curl** for smoke tests
- **OpenSSL**: optional; needed only for self-signed development certificates
- No database, cache or external service is required

## 9.2 Environment Setup

The application reads `process.env` directly and does **not** load `.env` by itself.

```bash
git clone <repository-url>
cd secure-express-api
cp .env.example .env          # edit as needed; .env is gitignored
set -a; . ./.env; set +a      # export the values into the current shell
# Alternative on Node.js >= 20.6: node --env-file=.env src/index.js
```

Always set `NODE_ENV=development` explicitly for local work. If it is unset, the rate limiter uses production limits (100 requests per 15 minutes), and repeated `curl` calls will soon return 429.

Optional: create a self-signed development certificate. `certificates/*.pem` is gitignored, and `certificates/dev-key.pem` / `certificates/dev-cert.pem` are the development defaults, so with these files present HTTPS starts without `SSL_KEY_PATH`/`SSL_CERT_PATH`. To keep them elsewhere, point those two variables at the files instead.

```bash
openssl req -x509 -newkey rsa:2048 -nodes -days 30 -subj '/CN=localhost' \
  -keyout certificates/dev-key.pem -out certificates/dev-cert.pem
```

## 9.3 Dependency Installation

```bash
CI=true npm ci --no-fund      # 383 packages from package-lock.json, ~1-2 s
npm audit                     # expected: found 0 vulnerabilities
```

## 9.4 Compile / Static Check

There is no build step. Syntax-check every source and test file:

```bash
for f in $(git ls-files 'src/*.js' 'tests/*.js'); do node --check "$f" || echo "FAIL $f"; done
# expected: no output (14 files pass)
```

## 9.5 Run the Test Suite

```bash
CI=true npm test -- --watchAll=false --ci
# expected: Test Suites: 4 passed, 4 total / Tests: 140 passed, 140 total (~3 s)

CI=true npm run test:security -- --watchAll=false --ci      # same 140 security tests
CI=true npm test -- --watchAll=false --ci --coverage        # optional: 68.4% statements
```

The output contains `ExperimentalWarning: VM Modules`, CORS rejection stack traces and 429 responses. These come from deliberate error-path assertions and are not failures.

## 9.6 Application Startup

The default ports are 3000 (HTTP) and 443 (HTTPS). Set your own if those are taken or privileged.

```bash
NODE_ENV=development PORT=28731 HTTPS_PORT=28732 \
  nohup node src/index.js > server.log 2>&1 &
SPID=$!
```

Expected log lines: `[HTTPS] Development mode without SSL certificates. HTTP-only mode.` (or `[HTTPS] Secure server running on port 28732` when certificates exist), the configuration summary, then `[HTTP] Server running on port 28731`. `npm start` (`node src/index.js`) and `npm run dev` (nodemon) start the same entry point on the default ports.

## 9.7 Verification Steps

```bash
curl -s http://127.0.0.1:28731/api              | python3 -m json.tool
curl -s http://127.0.0.1:28731/api/health       | python3 -m json.tool
curl -s http://127.0.0.1:28731/api/health/ready | python3 -m json.tool
curl -s http://127.0.0.1:28731/api/health/live  | python3 -m json.tool
curl -s http://127.0.0.1:28731/api/health/info  | python3 -m json.tool
# All five return HTTP 200. An unknown route returns the 404 envelope:
curl -s http://127.0.0.1:28731/api/nope          # error: "OPERATIONAL_ERROR"
# A disallowed origin returns 500 CORS_ERROR:
curl -s -H 'Origin: https://evil.example' http://127.0.0.1:28731/api/health
# Security headers:
curl -sI http://127.0.0.1:28731/api/health | grep -iE "content-security-policy|strict-transport|x-content-type|x-frame|referrer-policy|x-powered-by|^ratelimit"
# HTTPS (when certificates exist):
curl -sk https://127.0.0.1:28732/api/health/ready
echo | openssl s_client -connect 127.0.0.1:28732 -tls1_2 2>/dev/null | grep -E "Protocol|Cipher"
```

## 9.8 Example Usage

`GET /api` returns the discovery document:

```json
{
  "success": true,
  "message": "Secure Express API",
  "version": "1.0.0",
  "timestamp": "2026-09-28T20:36:03.081Z",
  "endpoints": {
    "health": "/api/health",
    "healthReady": "/api/health/ready",
    "healthLive": "/api/health/live",
    "healthInfo": "/api/health/info"
  }
}
```

`GET /api/health/info` returns `{status, timestamp, version, environment, uptime, nodeVersion}`. `GET /api/health/live` returns `{status: "alive", timestamp, uptime}`.

## 9.9 Graceful Shutdown

```bash
kill -TERM "$SPID"
tail -4 server.log
# [SERVER] SIGTERM received. Shutting down gracefully...
# [HTTPS] Server closed      (only when HTTPS was running; always before HTTP)
# [HTTP] Server closed
# [SERVER] Graceful shutdown complete
```

If the port still answers after the signal, `$!` captured a wrapper process rather than `node`. Stop the process that owns the port instead, for example `kill -TERM "$(lsof -ti :28731)"` where `lsof` is available. Never kill by process name.

## 9.10 Troubleshooting

- **`EADDRINUSE` on start**: the port is taken. Choose another `PORT`/`HTTPS_PORT`. The process exits with code 0 in this case, so do not rely on the exit code.
- **429 from local `curl` in development**: IPv4 clients reach the dual-stack listener as `::ffff:127.0.0.1`, which is not in the loopback exemption. Add it to `RATE_LIMIT_WHITELIST`, or raise `RATE_LIMIT_MAX`.
- **429 everywhere**: `NODE_ENV` is unset, so production limits apply. Set `NODE_ENV=development`.
- **"HTTP-only mode" on boot**: expected when no certificates are configured. In production without certificates, two `[HTTPS] SSL certificates not found` warnings appear instead.
- **Startup crash `ERR_OSSL_*`**: the key or certificate file is not valid PEM. Regenerate it; the server does not fall back to HTTP.
- **Settings in `.env` ignored**: the app does not load `.env`. Export the values (Section 9.2).
- **Mermaid shows as code**: view `README.md` on GitHub or in another Mermaid-capable renderer.

---

# 10. Appendices

## Appendix A — Command Reference

| Purpose | Command |
|---|---|
| Install dependencies (lockfile) | `CI=true npm ci --no-fund` |
| Dependency audit | `npm audit` |
| Syntax check all JS | `for f in $(git ls-files 'src/*.js' 'tests/*.js'); do node --check "$f"; done` |
| Run all tests | `CI=true npm test -- --watchAll=false --ci` |
| Run security tests | `CI=true npm run test:security -- --watchAll=false --ci` |
| Coverage report | `CI=true npm test -- --watchAll=false --ci --coverage` |
| Start (explicit ports) | `NODE_ENV=development PORT=<p> HTTPS_PORT=<p2> node src/index.js` |
| Start (defaults) | `npm start` / `npm run dev` |
| Smoke test | `curl -s http://127.0.0.1:<p>/api/health` |
| Review the refactor | `git diff 6678701..HEAD -- src/` |
| Advisory Markdown lint | `npx --yes markdownlint-cli2 README.md` (240 style findings, mostly line length and table style) |
| Advisory link check | `npx --yes markdown-link-check README.md` (26 links; the two npmjs.com links return bot-blocking 403) |

## Appendix B — Port Reference

| Port | Purpose | Source / Env |
|---|---|---|
| 3000 | HTTP listener (default) | `PORT` (`src/index.js`) |
| 443 | HTTPS listener (default; started when certificates exist, and always attempted in production) | `HTTPS_PORT` (`src/index.js`) |

## Appendix C — Key File Locations

| Path | Role |
|---|---|
| `src/index.js` | Bootstrap, nine-step middleware stack, lifecycle and auto-start gate. This is the entry point; there is no `server.js`. |
| `src/config/cors.config.js` | Origin allowlist and the `isOriginAllowed` policy |
| `src/config/helmet.config.js` | Shared CSP base with development and production variants |
| `src/config/rateLimit.config.js` | Limiter windows and limits, `readPositiveIntEnv`, `skip` helper |
| `src/config/ssl.config.js` | TLS options, certificate discovery and loading, `getHTTPSOptions` |
| `src/middleware/rateLimiter.js` | `createRateLimitHandler`; general, auth, public and custom limiters |
| `src/middleware/validator.js` | Validators, sanitizers, `validateRequest` |
| `src/middleware/errorHandler.js` | Error envelope rules, `resolveStatusCode`, `notFoundHandler`, `asyncHandler`, `createError` |
| `src/routes/index.js`, `src/routes/health.routes.js` | `/api` and `/api/health*` routers |
| `README.md` | Onboarding, API reference, deployment runbook, code walkthrough |
| `.env.example` | Annotated environment-variable template |
| `tests/security/*.test.js` | 140-test Jest + Supertest security suite |

## Appendix D — Technology Versions

| Component | Declared | Installed | Source |
|---|---|---|---|
| Node.js | `>=20.0.0` | 22.23.2 | `package.json` `engines` |
| npm | `>=10` | 11.18.0 | host |
| express | ^4.21.0 | 4.22.3 | `package.json` / `package-lock.json` |
| helmet | ^8.1.0 | 8.1.0 | same |
| cors | ^2.8.5 | 2.8.5 | same |
| express-rate-limit | ^8.2.1 | 8.7.0 | same |
| express-validator | ^7.3.1 | 7.3.1 | same |
| jest (dev) | ^29.7.0 | 29.7.0 | same |
| supertest (dev) | ^7.0.0 | 7.1.4 | same |
| nodemon (dev) | ^3.1.0 | 3.1.11 | same |
| OpenSSL (optional) | — | 3.5.3 | host |

## Appendix E — Environment Variable Reference (13)

| Variable | Default | Purpose |
|---|---|---|
| `NODE_ENV` | unset | `production` enables production CSP, trust proxy and HTTPS attempt. The rate limiter uses development limits only when `development`; CORS treats anything other than `production` as development. |
| `PORT` | `3000` | HTTP listener port (`parseInt`; non-numeric input fails at startup) |
| `HTTPS_PORT` | `443` | HTTPS listener port |
| `SSL_KEY_PATH` | `./certificates/dev-key.pem` (dev), `/etc/ssl/private/server.key` (prod), `./certificates/key.pem` (other) | TLS private key (PEM) |
| `SSL_CERT_PATH` | `./certificates/dev-cert.pem` (dev), `/etc/ssl/certs/server.crt` (prod), `./certificates/cert.pem` (other) | TLS certificate (PEM) |
| `CORS_ALLOWED_ORIGINS` | empty | Comma-separated origin allowlist. In production an empty list blocks all cross-origin requests; development adds localhost defaults. |
| `RATE_LIMIT_WINDOW_MS` | 60,000 (dev) / 900,000 (other) | General limiter window |
| `RATE_LIMIT_MAX` | 1,000 (dev) / 100 (other) | General limiter quota |
| `TRUST_PROXY` | `false` | Trust `X-Forwarded-*`; always on in production |
| `START_SERVER` | unset | `true` forces auto-start when the entry file is not `index.js` |
| `NO_AUTO_START` | unset | `true` suppresses auto-start (tests, embedders); must be set before import |
| `APP_VERSION` | unset | Version fallback after `npm_package_version`; `GET /api` reads it per request, `/info` at load |
| `RATE_LIMIT_WHITELIST` | unset | Client IPs (exact `req.ip`) exempt from the general limiter in every environment |

## Appendix F — Developer Tools Guide

- **Diagrams:** Mermaid inside `README.md` (D1–D4), rendered natively by GitHub; no build step.
- **API docs:** inline JSDoc; no generator is configured. An optional future step is `jsdoc@^4` (`npx jsdoc src/ -d docs/api`).
- **Markdown QA (advisory):** `markdownlint-cli2`, `markdown-link-check`, `grip`.
- **Testing:** Jest in ES-module mode (`NODE_OPTIONS=--experimental-vm-modules`) with Supertest against the exported `app`.
- **Refactor review:** compare against commit `6678701`, the last commit before the refactor. `tests/`, `package.json` and `jest.config.js` are unchanged since then.

## Appendix G — Glossary

| Term | Meaning |
|---|---|
| AAP | Agent Action Plan: the agreed requirements for this project |
| Behavior contract | Everything observable that the refactor had to keep identical: responses, headers, middleware order, exports, environment semantics, console output and lifecycle |
| Preserved behavior | A pre-existing quirk kept unchanged because changing it would alter observable behavior |
| Middleware pipeline | The ordered nine-step security stack in `src/index.js` |
| Envelope | A standardized JSON response shape (error, 400 validation, or 429) |
| Origin | The `scheme://host:port` value checked by the CORS policy |
| Probe | A health endpoint for orchestrators: `/ready` (readiness) or `/live` (liveness) |
| Shutdown signal | `SIGTERM`/`SIGINT` triggering graceful shutdown |
| Path-to-production | Review, merge and verification activities needed to deploy the deliverables |
