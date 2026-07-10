# Secure Express API — User-Flow (API-Interaction) Analysis

*This document analyzes the "user flows" of the `secure-express-api` service. Because the
service is **headless and API-only** — it ships no graphical user interface, no
authentication/authorization, and no persistence — the term "user flows" is reinterpreted
throughout as **API-interaction flows**: the request/response paths, server-lifecycle
transitions, and operational journeys travelled by API clients, monitoring probes,
operators, and the reverse proxy. See [Section 1](#section-1--overview--architectural-reinterpretation)
for the full rationale.*

> **Evidence & scope.** This is a **read-only** analysis. No application code was created,
> modified, or deleted to produce it; the only artifact introduced is this document. Every
> factual claim about the system resolves to a `[path:locator]` citation into the actual
> source (for example `[src/index.js:L143]`). Behavior is established from source and
> corroborated by the existing `tests/security/*.test.js` suites (140 tests total).

---

## Table of Contents

1. [Overview & Architectural Reinterpretation](#section-1--overview--architectural-reinterpretation)
2. [Entry-Point Inventory](#section-2--entry-point-inventory)
3. [Actor / Role Model](#section-3--actor--role-model)
4. [Request-Pipeline & Routing Flows](#section-4--request-pipeline--routing-flows)
5. [Consolidated Decision Model](#section-5--consolidated-decision-model)
6. [Error-Scenario Catalog](#section-6--error-scenario-catalog)
7. [Server-Lifecycle Flow](#section-7--server-lifecycle-flow)
8. [Health & CORS Flows](#section-8--health--cors-flows)
9. [Missing States, Bottlenecks & Optimization Opportunities](#section-9--missing-states-bottlenecks--optimization-opportunities)
10. [Applicability of the Named Critical Flows](#section-10--applicability-of-the-named-critical-flows)
11. [Prioritized Recommendations Register](#section-11--prioritized-recommendations-register)

---

## Section 1 — Overview & Architectural Reinterpretation

A single architectural fact governs this entire analysis: `secure-express-api` is a
**headless, API-only Express service** `[package.json:L2-L6]`. It exposes only read-only
service-discovery and health endpoints and intentionally ships **no GUI, no
authentication/authorization, and no persistence layer**. The technical specification
records the original constraint C-003 "No authentication/authorization" and marks it
**ACKNOWLEDGED** — the security middleware added to the project is explicitly distinguished
from an authentication system `[blitzy/documentation/Technical Specifications.md:L228, L1054]`.
There is no GUI code, no domain/business logic, and no database anywhere in the tree.

Because there is no screen-based interface, the conventional notion of a "user flow"
(screen-to-screen navigation by a human end-user) has no counterpart here. This analysis
therefore reinterprets "user flows" as **API-interaction flows** — the request/response
paths, middleware traversals, server-lifecycle transitions, and operational journeys of the
service's *implicit* actors (API clients, monitoring probes, operators, and a reverse
proxy). GUI vocabulary from the request (onboarding, checkout, navigation) is mapped onto
the API domain, and any flow with no counterpart in the codebase is explicitly marked
**Not Applicable** rather than invented (see [Section 10](#section-10--applicability-of-the-named-critical-flows)).

**Service summary.**

| Attribute | Value | Evidence |
|-----------|-------|----------|
| Package name | `secure-express-api` | `[package.json:L2]` |
| Module system | ECMAScript Modules (`"type":"module"`) | `[package.json:L5]` |
| Web framework | Express 4 (`^4.21.0`) | `[package.json:L33]` |
| Runtime floor | Node.js `>=20.0.0` | `[package.json:L7-L9]` |
| Entry point | `src/index.js` | `[package.json:L6]` |
| Security stack | helmet, cors, express-rate-limit, express-validator | `[package.json:L34-L37]` |

The security stack is the substance of nearly every flow analyzed below: the request
pipeline is a fixed chain of security middleware, and the decision points are predominantly
the accept/reject branches inside those middleware stages.

**Diagram 1 — Actor / Context Map.** Who interacts with the service and how
`[src/index.js:L64-L66]`, `[src/routes/index.js:L91]`:

```mermaid
flowchart LR
    C["Anonymous API Client"]
    P["Orchestrator / Monitor Probe"]
    O["Operator / DevOps"]
    RP["Reverse Proxy (TRUST_PROXY)"]
    subgraph API["secure-express-api"]
        MW["Security Middleware Pipeline"]
        R["Routes: GET /api and /api/health"]
    end
    C -->|"HTTP or HTTPS GET"| MW
    P -->|"GET /api/health/ready and /live"| MW
    RP -->|"forwards request"| MW
    O -->|"configures and launches"| API
    MW --> R
```

---

## Section 2 — Entry-Point Inventory

Every way the service can be entered is enumerated below. Entry is either **process-level**
(how the server comes up) or **request-level** (the HTTP surface), plus a **test-harness**
entry that imports the app without opening a listener.

| # | Entry point | Type | Trigger | Evidence | Notes |
|---|-------------|------|---------|----------|-------|
| 1 | `startServer()` bootstrap | Process | Invoked only when `shouldStart` is true | `[src/index.js:L239-L272]`, `[src/index.js:L335-L341]` | Assembles nothing new; it starts listeners and registers shutdown handlers |
| 2 | Bootstrap gate | Process (decision) | `isMainModule` (i.e. `process.argv[1]` ends with `index.js` and is not under `node_modules`) **OR** `START_SERVER==='true'` | `[src/index.js:L327-L332]` | Suppressed when `NODE_ENV==='test'` or `NO_AUTO_START==='true'` `[src/index.js:L335-L337]` |
| 3 | Always-on HTTP listener | Network | `startHttpServer(PORT)` | `[src/index.js:L50, L185-L194, L245]` | `PORT` code default `3000` `[src/index.js:L50]`; HTTP always starts |
| 4 | Conditional HTTPS listener | Network | `startHttpsServer(HTTPS_PORT)` started only if `isProduction \|\| hasSSLCredentials()` | `[src/index.js:L248-L249]` | `HTTPS_PORT` code default `443` `[src/index.js:L51]` (see [Section 9](#section-9--missing-states-bottlenecks--optimization-opportunities) for the `.env.example`/README `3443` mismatch). Gate requires both key and cert files to exist `[src/config/ssl.config.js:L166-L180]` |
| 5a | `GET /api` | Request (HTTP) | Client requests API discovery | `[src/routes/index.js:L62-L75]` | Read-only; returns version + endpoint map |
| 5b | `GET /api/health` | Request (HTTP) | Basic health check | `[src/routes/health.routes.js:L57-L62]` | Read-only |
| 5c | `GET /api/health/ready` | Request (HTTP) | Readiness probe | `[src/routes/health.routes.js:L88-L114]` | Read-only; `200`/`503` branch |
| 5d | `GET /api/health/live` | Request (HTTP) | Liveness probe | `[src/routes/health.routes.js:L133-L139]` | Read-only; reports uptime |
| 5e | `GET /api/health/info` | Request (HTTP) | Application info | `[src/routes/health.routes.js:L150-L159]` | Read-only; non-sensitive metadata |
| 6 | `export { app, startServer }` | Test harness | ESM import (e.g. Supertest) | `[src/index.js:L344]` | Enables importing `app` without starting a listener |

The five HTTP endpoints are **all `GET`** and **all read-only**. Health routes are mounted at
`/api/health` via `[src/routes/index.js:L91]`, beneath the app-level mount of the router at
`/api` `[src/index.js:L143]`.

**Operator entry points (run scripts)** — the process is normally launched via npm scripts
`[package.json:L11-L14]`: `npm start` (`node src/index.js`), `npm run dev` (nodemon watch),
`npm test`, and `npm run test:security`.

---

## Section 3 — Actor / Role Model

**Deliberate absence of identity.** The service defines **no authentication, no
authorization, no accounts, and no roles**. There is no auth middleware in the pipeline, and
there are no login, session, or token routes. The only identity-adjacent setting is the
trust-proxy toggle, which merely controls how the client IP is extracted for rate limiting
`[src/index.js:L64-L66]`. This is intentional per the acknowledged constraint C-003
`[blitzy/documentation/Technical Specifications.md:L228, L1054]`. Consequently the "roles"
that interact with the system are **implicit actors** distinguished by *how* they call the
API, not by any credential or permission the code enforces.

| Actor | Interacts via | Evidence |
|-------|---------------|----------|
| Anonymous API client / integrator | Calls `GET /api` and the health endpoints over HTTP/HTTPS; no credentials required | `[src/routes/index.js:L62-L75]` |
| Orchestrator / monitoring probe | Kubernetes/Docker/load-balancer calling `/api/health/ready` (readiness) and `/api/health/live` (liveness) | `[src/routes/health.routes.js:L88-L139]` |
| Operator / DevOps | Configures environment and launches the process; consumes `console` startup logs | `[src/index.js:L239-L268]`, `[.env.example:L29-L133]` |
| Reverse proxy | When `TRUST_PROXY==='true'` (or production), Express trusts one proxy hop for client-IP extraction | `[src/index.js:L64-L66]`, `[.env.example:L118-L133]` |

These actors and their touchpoints are depicted in
[Diagram 1 (Actor / Context Map)](#section-1--overview--architectural-reinterpretation).

---

## Section 4 — Request-Pipeline & Routing Flows

Every request traverses a **fixed nine-stage** application middleware chain, registered in
exact order at module load. The stages are the verified `app.set`/`app.use` calls:

1. **Trust proxy** — `if (TRUST_PROXY==='true' || isProduction) app.set('trust proxy', 1)` `[src/index.js:L64-L66]`
2. **`generalLimiter`** — rate limiting, applied app-level and first `[src/index.js:L79]`
3. **`cors(corsOptions)`** — origin validation and preflight handling `[src/index.js:L93]`
4. **`helmet(helmetConfig)`** — security headers `[src/index.js:L109]`
5. **`express.json({ limit: '100kb', strict: true })`** — JSON body parsing `[src/index.js:L117-L120]`
6. **`express.urlencoded({ extended: false, limit: '100kb' })`** — form body parsing `[src/index.js:L128-L131]`
7. **Router mounted at `/api`** — the API surface `[src/index.js:L143]`
8. **`notFoundHandler`** — 404 fallthrough for unmatched paths `[src/index.js:L151]`, `[src/middleware/errorHandler.js:L221-L226]`
9. **`errorHandler`** — terminal, error-only middleware `[src/index.js:L164]`, `[src/middleware/errorHandler.js:L175-L203]`

> **Nuance (7 vs 9).** The JSDoc header at the top of the entry module narrates **7
> conceptual steps** `[src/index.js:L8-L15]`, collapsing trust-proxy into the environment
> setup and combining the not-found and error handlers into one "error handling" concept.
> The **authoritative runtime count is 9** distinct `app.set`/`app.use` stages
> `[src/index.js:L64, L79, L93, L109, L117, L128, L143, L151, L164]`. This analysis uses 9.

**Route tree.** Beneath the `/api` mount `[src/index.js:L143]`:

- `GET /api` → the discovery handler, returning a success envelope, version, and an
  endpoint map `[src/routes/index.js:L62-L75]`.
- `/api/health` → the health sub-router mounted at `/health` `[src/routes/index.js:L91]`,
  which applies `publicLimiter` to **all** of its routes `[src/routes/health.routes.js:L34]`
  and serves `/`, `/ready`, `/live`, and `/info`.
- Any path not matched by the router falls through to the terminal **404** via
  `notFoundHandler` `[src/middleware/errorHandler.js:L221-L226]`.

**Diagram 3 — Request Pipeline.** The fixed nine-stage middleware chain
`[src/index.js:L64-L164]`:

```mermaid
flowchart TD
    A["Incoming request"] --> B["1. trust proxy (if TRUST_PROXY or prod)"]
    B --> C["2. generalLimiter"]
    C --> D["3. cors(corsOptions)"]
    D --> E["4. helmet(helmetConfig)"]
    E --> F["5. express.json (100kb, strict)"]
    F --> G["6. express.urlencoded (100kb)"]
    G --> H["7. Router mounted at /api"]
    H --> I{"Route matched?"}
    I -->|Yes| J["Route handler"]
    I -->|No| K["8. notFoundHandler returns 404"]
    J --> L["9. errorHandler (on thrown error)"]
    K --> L
```

A time-ordered view of a successful traversal is given by
[Diagram 6 (Request/Response Sequence)](#section-8--health--cors-flows) in Section 8.

---

## Section 5 — Consolidated Decision Model

The service's behavior is determined by a small set of decision branches. Each is
enumerated below with its condition, outcomes, and evidence.

| Decision | Condition | Outcomes | Evidence |
|----------|-----------|----------|----------|
| Trust-proxy selection | `TRUST_PROXY==='true' \|\| isProduction` | Trust one proxy hop / trust none | `[src/index.js:L64-L66]` |
| Rate-limit skip / count / reject | `skip()` true for `req.path` in `'/health'\|'/healthz'\|'/ready'`, dev-localhost, or whitelisted IP; else count; over limit | Skip → continue; Count within limit → continue; Over limit → **`429`** | `[src/config/rateLimit.config.js:L93-L119]`, `[src/middleware/rateLimiter.js:L33-L46]` |
| CORS allow / reject | no-origin → allow; whitelisted origin → allow; dev-localhost regex → allow; else reject | Allow → continue; Reject → CORS error (defaults to **`500`**, see [Section 9](#section-9--missing-states-bottlenecks--optimization-opportunities)) | `[src/config/cors.config.js:L127-L154]` |
| Body-parse accept / reject | JSON must be object/array (`strict:true`) and `≤100kb` | Parse OK → continue; malformed → **`400`**; oversize → **`413`** | `[src/index.js:L117-L120]` |
| Route match / miss | Path matches a mounted handler | Matched → handler; Miss → `notFoundHandler` → **`404`** | `[src/index.js:L143-L151]` |
| Validation pass / fail | `validateRequest` inspects `validationResult(req)` | Pass → `next()`; Fail → **`400`** returned directly | `[src/middleware/validator.js:L32-L52]` (currently wired to **zero** active routes) |
| Readiness ready / not-ready | `allChecksPass` over the `checks` map | Ready → **`200`**; Not-ready → **`503`** | `[src/routes/health.routes.js:L99-L113]` (the `503` branch is currently **unreachable** — see [Section 9](#section-9--missing-states-bottlenecks--optimization-opportunities)) |
| HTTPS start gate | `isProduction \|\| hasSSLCredentials()` | Start HTTPS listener / HTTP-only | `[src/index.js:L248-L249]`, `[src/config/ssl.config.js:L166-L180]` |
| Error-type classification | Error shape inspected in order | Maps to `400`/`429`/CORS/mapped-status/`500` | `[src/middleware/errorHandler.js:L29-L120]` (detailed in [Section 6](#section-6--error-scenario-catalog)) |

**Diagram 4 — Consolidated Decision Flow.** Key branch points and their status outcomes
`[src/config/rateLimit.config.js:L93-L119]`, `[src/config/cors.config.js:L127-L154]`,
`[src/index.js:L117-L131]`, `[src/middleware/validator.js:L32-L52]`:

```mermaid
flowchart TD
    A["Request"] --> B{"Rate limit: skip path, whitelist, or dev localhost?"}
    B -->|Skip| D["CORS check"]
    B -->|Count| C{"Over limit?"}
    C -->|Yes| C1["429 Too Many Requests"]
    C -->|No| D
    D --> E{"Origin allowed?"}
    E -->|No| E1["CORS error (defaults to 500 - see finding)"]
    E -->|Yes| F{"Body parses? JSON object/array under 100kb"}
    F -->|No| F1["400 or 413"]
    F -->|Yes| G{"Route matched?"}
    G -->|No| G1["404 Not Found"]
    G -->|Yes| H{"Validation present and failing?"}
    H -->|Yes| H1["400 Validation failed"]
    H -->|No| I["Handler executes returns 200"]
```

---

## Section 6 — Error-Scenario Catalog

Every client-facing failure status the service can emit is catalogued below with its
trigger, response shape, and evidence.

| Status | Trigger | Response shape | Evidence |
|--------|---------|----------------|----------|
| **400 Bad Request** | Validation failure via `validateRequest`; **or** malformed JSON rejected by `express.json` (`strict:true`) surfaced through `errorHandler` | Validation: `{ success:false, message:'Validation failed', errors:[...] }` returned **directly**; malformed JSON: standard error envelope | `[src/middleware/validator.js:L35-L46]`, `[src/index.js:L117-L120]` |
| **413 Payload Too Large** | Request body exceeds the `100kb` limit on either body parser | Error envelope via `errorHandler` | `[src/index.js:L117-L120, L128-L131]` |
| **429 Too Many Requests** | Any limiter (general/auth/public) exceeded | `{ success:false, message, error:'*_RATE_LIMIT_EXCEEDED', retryAfter, ... }`; draft-8 `RateLimit` headers advertised | `[src/middleware/rateLimiter.js:L33-L46, L88-L103, L122-L136]`, `[src/config/rateLimit.config.js:L171]` |
| **404 Not Found** | Unmatched route via `notFoundHandler` (creates an operational `Error` with `status=404`) | Error envelope; message `Route not found: <method> <url>` | `[src/middleware/errorHandler.js:L221-L226]` |
| **500 Internal Server Error** | Unknown/unclassified errors default; **also the CORS-rejection default** (see [Section 9](#section-9--missing-states-bottlenecks--optimization-opportunities)) | Sanitized envelope in production; detailed (with `stack`) in development | `[src/middleware/errorHandler.js:L180]`, `[src/middleware/errorHandler.js:L109-L116]` |
| **503 Service Unavailable** | Readiness not-ready branch | `{ status:'not_ready', timestamp, checks }` | `[src/routes/health.routes.js:L107-L113]` (currently **unreachable**) |

**Status normalization.** The error handler derives the status as
`statusCode = err.status || err.statusCode || 500` `[src/middleware/errorHandler.js:L180]`.
Out-of-range codes (`<100 || >599`) are coerced to `500`
`[src/middleware/errorHandler.js:L183-L185]`, and in production any `5xx` is forced to `500`
to prevent internal-detail leakage `[src/middleware/errorHandler.js:L188-L190]`.

**Error envelope.** The base response is
`{ success:false, message, timestamp, path, method }` `[src/middleware/errorHandler.js:L29-L36]`,
extended per error type (e.g. `errors[]` for validation, `error:'CORS_ERROR'` for blocked
origins). A `stack` field is included **only** in development
`[src/middleware/errorHandler.js:L109-L116]`. Note the classifier matches a CORS error by
its message containing "cors" `[src/middleware/errorHandler.js:L67-L73]`, so a blocked
origin yields a body labelled `CORS_ERROR` even though its **status** defaults to `500`.

**Validation path independence.** `validateRequest` responds `400` **directly**
(`res.status(400).json(...)`) and does **not** forward the error to `errorHandler`
`[src/middleware/validator.js:L35-L46]`; the validation `400` path is therefore independent
of the centralized error handler.

**Diagram 5 — Error-Handling Flow.** Classification order and response shaping
`[src/middleware/errorHandler.js:L29-L120, L180-L190]`:

```mermaid
flowchart TD
    A["Error reaches errorHandler"] --> B{"Type?"}
    B -->|"express-validator array()"| C["400 Validation failed"]
    B -->|"errors[] array"| C
    B -->|"429 or rate_limit"| D["429 Too Many Requests"]
    B -->|"message includes cors"| E["CORS_ERROR (status defaults 500)"]
    B -->|"isOperational / status / statusCode"| F["Mapped HTTP status"]
    B -->|"unknown"| G["500 Internal Server Error"]
    C --> H{"NODE_ENV?"}
    F --> H
    G --> H
    H -->|development| I["Include stack and details"]
    H -->|production| J["Sanitized; 5xx forced to 500"]
```

---

## Section 7 — Server-Lifecycle Flow

The process moves through **startup → conditional HTTPS → running → shutdown**.

**Startup.** `startServer()` logs a banner, starts the always-on HTTP listener on `PORT`
`[src/index.js:L245]`, then conditionally starts HTTPS on `HTTPS_PORT` when
`isProduction || hasSSLCredentials()` `[src/index.js:L248-L249]`; otherwise it logs
HTTP-only mode `[src/index.js:L251]`. It then prints the resolved configuration (environment,
ports, trust-proxy) and the enabled security features `[src/index.js:L255-L268]`, and finally
registers the shutdown handlers `[src/index.js:L271]`.

**Running.** The server serves requests through the pipeline described in
[Section 4](#section-4--request-pipeline--routing-flows).

**Graceful shutdown.** On `SIGTERM` `[src/index.js:L309]` or `SIGINT` `[src/index.js:L310]`,
the `shutdown` routine closes the **HTTPS server first** `[src/index.js:L285-L292]`, then the
**HTTP server** `[src/index.js:L295-L302]`, and finally calls `process.exit(0)`
`[src/index.js:L305]`.

**Process-level fault handlers.** `uncaughtException` logs the error and then triggers the
same graceful shutdown `[src/index.js:L313-L316]`. `unhandledRejection`, by contrast,
**logs only and does not exit** — a deliberate "allow recovery" choice
`[src/index.js:L319-L322]` (flagged as a hardening opportunity in
[Section 9](#section-9--missing-states-bottlenecks--optimization-opportunities)).

**Diagram 2 — Server Lifecycle.** Startup, conditional HTTPS, and shutdown
`[src/index.js:L239-L272, L280-L341]`:

```mermaid
flowchart TD
    A["Process start: node src/index.js"] --> B{"isMainModule and not test and not NO_AUTO_START?"}
    B -->|No| Z["App exported only (test or import)"]
    B -->|Yes| C["startServer()"]
    C --> D["Start HTTP on PORT (default 3000)"]
    D --> E{"isProduction or hasSSLCredentials()?"}
    E -->|Yes| F["Start HTTPS on HTTPS_PORT (code default 443)"]
    E -->|No| G["HTTP only"]
    F --> H["Register SIGTERM and SIGINT handlers"]
    G --> H
    H --> I["Running"]
    I -->|"SIGTERM or SIGINT"| J["Close HTTPS then HTTP"]
    I -->|"uncaughtException"| J
    J --> K["process.exit(0)"]
    I -->|"unhandledRejection"| L["Log only (no exit)"]
```

---

## Section 8 — Health & CORS Flows

### Health flows

Four endpoints are served by the health sub-router, all carrying `publicLimiter`
(30 req/min in production) `[src/routes/health.routes.js:L34]`, `[src/config/rateLimit.config.js:L263-L295]`:

| Endpoint | Status | Body | Evidence |
|----------|--------|------|----------|
| `GET /api/health` | `200` | `{ status:'healthy', timestamp }` | `[src/routes/health.routes.js:L57-L62]` |
| `GET /api/health/ready` | `200` / `503` | `{ status:'ready'\|'not_ready', timestamp, checks }` | `[src/routes/health.routes.js:L88-L114]` |
| `GET /api/health/live` | `200` | `{ status:'alive', timestamp, uptime }` | `[src/routes/health.routes.js:L133-L139]` |
| `GET /api/health/info` | `200` | `{ status, timestamp, version, environment, uptime, nodeVersion }` | `[src/routes/health.routes.js:L150-L159]` |

The **readiness** handler builds a `checks` map that is currently just
`{ server: 'ok' }` (hardcoded) `[src/routes/health.routes.js:L90-L96]`, computes
`allChecksPass = Object.values(checks).every(status => status === 'ok')`
`[src/routes/health.routes.js:L99]`, and returns `200` when all pass or `503` otherwise
`[src/routes/health.routes.js:L101-L113]`. Because the only check is a hardcoded `'ok'`,
`allChecksPass` is always true and the `503` branch is unreachable in the current code (see
[Section 9](#section-9--missing-states-bottlenecks--optimization-opportunities)).

### CORS flow

The origin decision `[src/config/cors.config.js:L127-L154]` allows a request with **no
origin** header (server-to-server, curl, Postman) `[src/config/cors.config.js:L133-L135]`,
allows any **whitelisted** origin `[src/config/cors.config.js:L138-L140]`, and — in
development only — allows any localhost/`127.0.0.1` origin via a regex
`[src/config/cors.config.js:L144-L149]`. Any other origin is **rejected** by invoking the
callback with a plain `Error` that carries no status `[src/config/cors.config.js:L152-L153]`.

The middleware options `[src/config/cors.config.js:L179-L228]`:

| Option | Value | Evidence |
|--------|-------|----------|
| `methods` | `GET, POST, PUT, DELETE, PATCH` | `[src/config/cors.config.js:L192]` |
| `allowedHeaders` | `Content-Type, Authorization` | `[src/config/cors.config.js:L200]` |
| `credentials` | `true` | `[src/config/cors.config.js:L212]` |
| `maxAge` (preflight cache) | `86400` seconds (24h) | `[src/config/cors.config.js:L220]` |
| `optionsSuccessStatus` | `200` | `[src/config/cors.config.js:L227]` |

In development, the default development origins (`localhost`/`127.0.0.1` on ports
`3000/5173/5174/8080`) are merged with any configured origins
`[src/config/cors.config.js:L41-L50, L88-L100]`.

**Diagram 6 — Request/Response Sequence.** Time-ordered traversal for a successful health
call `[src/index.js:L64-L164]`, `[src/routes/health.routes.js:L57-L62]`:

```mermaid
sequenceDiagram
    actor Client
    participant L as generalLimiter
    participant CO as cors
    participant HE as helmet
    participant BP as bodyParser
    participant RT as Router
    participant EH as errorHandler
    Client->>L: GET /api/health
    L->>CO: within limit
    CO->>HE: origin allowed
    HE->>BP: security headers set
    BP->>RT: parsed request
    RT-->>Client: 200 JSON (health status)
    Note over RT,EH: On any thrown error, errorHandler formats the response
    RT->>EH: error (if any)
    EH-->>Client: JSON error envelope (400/404/429/500)
```

---

## Section 9 — Missing States, Bottlenecks & Optimization Opportunities

All items below are **read-only observations**. None are implemented as part of this
analysis; the corresponding suggestions are prioritized in
[Section 11](#section-11--prioritized-recommendations-register).

### Missing states / gaps

| # | Finding | Evidence |
|---|---------|----------|
| 1 | **Authentication/authorization entirely absent** despite a dedicated `authLimiter` (production 5 req / 15 min) and CORS advertising `credentials:true` plus the `Authorization` header — a **configured-but-unwired** capability. | `[src/middleware/rateLimiter.js:L88-L103]`, `[src/config/rateLimit.config.js:L211-L245]`, `[src/config/cors.config.js:L200, L212]` |
| 2 | **Business/domain endpoints absent** — only commented-out `/users`, `/products`, `/orders` examples remain; the active surface is discovery + health `GET`s only. | `[src/routes/index.js:L93-L146]` |
| 3 | **Validation toolkit fully exported but consumed by zero active routes** — `validateRequest` and the validator/sanitizer chains are exported but never applied to a live endpoint. | `[src/middleware/validator.js:L518-L545]` |
| 4 | **Readiness `503` branch is unreachable** — `checks.server` is hardcoded `'ok'`, so `allChecksPass` is always true and the not-ready path can never execute. | `[src/routes/health.routes.js:L90-L96, L99-L113]` |

### Bottlenecks / inconsistencies

| # | Finding | Evidence |
|---|---------|----------|
| 5 | **Rate-limiter `skip()` never matches the real health paths.** It checks `req.path` against `'/health'`, `'/healthz'`, `'/ready'`, but health routes are mounted under `/api/health` and `generalLimiter` runs app-level, so the paths seen are `/api/health*` and the skip conditions never fire. | `[src/config/rateLimit.config.js:L93-L97]` vs `[src/routes/index.js:L91]`, `[src/index.js:L79]` |
| 6 | **CORS rejection returns `500`, not `403`.** The origin validator rejects with a plain `Error` that has no status; the error handler defaults it to `500`. (The response body is still labelled `CORS_ERROR`, but the status is `500`.) | `[src/config/cors.config.js:L152-L153]`, `[src/middleware/errorHandler.js:L180]`, `[src/middleware/errorHandler.js:L67-L73]` |
| 7 | **No `405 Method Not Allowed` handling** — non-`GET` requests to existing paths fall through to `404`. The `httpErrors` map even lists `405`, but nothing generates it. | `[src/middleware/errorHandler.js:L92]` |
| 8 | **Observability limited to `console.log`/`console.error`** — no structured logging, correlation IDs, or metrics. | `[src/middleware/errorHandler.js:L151]` |
| 9 | **No machine-readable API contract** (OpenAPI/Swagger); discovery is only the `/api` JSON payload. | `[src/routes/index.js:L62-L75]` |
| 10 | **`unhandledRejection` logs only** — it neither shuts down nor alerts, so a rejected promise can leave the process in an undefined state silently. | `[src/index.js:L319-L322]` |
| 11 | *(Supplementary)* **Documentation drift.** `README.md` shows `curl http://localhost:3000/health` and a `/health` endpoint row, but the live route is `/api/health`, so the README example would `404`. Additionally `HTTPS_PORT` is `3443` in `.env.example` versus the code default `443`. | `[README.md:L209, L289-L310]`, `[src/index.js:L143]`, `[src/routes/index.js:L91]`, `[.env.example:L47]`, `[src/index.js:L51]` |

---

## Section 10 — Applicability of the Named Critical Flows

The user's example critical-flow list is preserved verbatim:

> **"onboarding, authentication, checkout, job creation, or administration"**

Each item is resolved against the codebase below.

| Flow | Applicable? | Justification + evidence |
|------|-------------|--------------------------|
| **Authentication** | **Closest applicable** (configured-but-unwired) | Supporting configuration exists — a dedicated `authLimiter` (production 5 req / 15 min) `[src/middleware/rateLimiter.js:L88-L103]`, `[src/config/rateLimit.config.js:L211-L245]`, and CORS advertising `credentials:true` plus the `Authorization` header `[src/config/cors.config.js:L200, L212]` — but **no login/register/token/session routes exist** `[src/routes/index.js:L62-L146]`. Documented as a primary missing state. |
| **Onboarding** | **Not applicable** | No UI, no user accounts, and no persistence layer to onboard into. |
| **Checkout** | **Not applicable** | No domain/commerce endpoints; only commented-out examples remain `[src/routes/index.js:L93-L146]`. |
| **Job creation** | **Not applicable** | No job/domain resources, controllers, or queue in the codebase. |
| **Administration** | **Not applicable** | No admin console, no authentication, and no roles `[src/index.js:L64-L66]`. |

No flow is fabricated; items with no counterpart in the code are marked Not Applicable with
justification.

---

## Section 11 — Prioritized Recommendations Register

Each recommendation is a **suggestion only** (documented, **not** implemented under this
read-only analysis), evidence-cited, and prioritized `P1` (highest) → `P3`.

| Priority | Recommendation | Rationale | Evidence |
|----------|----------------|-----------|----------|
| **P1** | Add authentication (routes + middleware) and wire the existing `authLimiter`. | Auth infrastructure is configured but unreachable; wiring it closes the primary missing state. | `[src/middleware/rateLimiter.js:L88-L103]`, `[src/config/rateLimit.config.js:L211-L245]` |
| **P1** | Fix the rate-limiter `skip()` to match the real health paths (`/api/health*`), or apply the limiter at the router level. | The current `skip()` never fires, so health probes are counted against the general limit. | `[src/config/rateLimit.config.js:L93-L97]` vs `[src/routes/index.js:L91]` |
| **P1** | Return `403` for CORS rejections by assigning a status to the CORS error. | Blocked cross-origin requests currently default to `500`, misrepresenting the client-facing contract. | `[src/config/cors.config.js:L152-L153]`, `[src/middleware/errorHandler.js:L180]` |
| **P2** | Implement real readiness checks so the `503` branch is reachable. | The hardcoded `checks.server='ok'` makes readiness always report ready, defeating the probe's purpose. | `[src/routes/health.routes.js:L90-L113]` |
| **P2** | Wire the validation toolkit to routes as endpoints are added. | The exported validators/sanitizers currently protect no live route. | `[src/middleware/validator.js:L518-L545]` |
| **P2** | Add `405 Method Not Allowed` handling for non-`GET` on existing paths. | Non-`GET` requests silently become `404`; the `405` mapping already exists but is never produced. | `[src/middleware/errorHandler.js:L92]` |
| **P2** | Introduce structured logging, correlation IDs, and metrics. | Current observability is `console` output only, limiting traceability and monitoring. | `[src/middleware/errorHandler.js:L151]` |
| **P3** | Publish an OpenAPI/Swagger contract. | Discovery is only the `/api` JSON payload; a machine-readable contract improves DX. | `[src/routes/index.js:L62-L75]` |
| **P3** | Make `unhandledRejection` alert and/or shut down deliberately. | Logging only can leave the process in an undefined state after a rejected promise. | `[src/index.js:L319-L322]` |
| **P3** | Reconcile the README `/health` examples and the `HTTPS_PORT` default with the actual code. | The README `/health` example would `404` against the live `/api/health`, and `HTTPS_PORT` differs (`3443` vs `443`). | `[README.md:L209, L289-L310]`, `[src/index.js:L51]` |

### Test corroboration

The observed behavior is corroborated by the Jest + Supertest suites under
`tests/security/` — **140 tests total across four suites**: CORS
allowed/blocked/preflight/credentials/max-age `[tests/security/cors.test.js]`; helmet header
expectations `[tests/security/headers.test.js]`; rate-limit enforcement, window reset, and
the auth/public limiter variants `[tests/security/rateLimit.test.js]`; and validation of
`validateRequest`/string/email/integer/boolean plus XSS prevention
`[tests/security/validation.test.js]`.

---

*This analysis is **read-only**: no application source, configuration, test, or dependency
file was created, modified, or deleted to produce it — the sole artifact introduced is this
document, and every recommendation above is documented rather than implemented.*
