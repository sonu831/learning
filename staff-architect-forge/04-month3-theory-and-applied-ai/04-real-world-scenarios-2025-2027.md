# 04 — Real-World Production Scenarios (2025–2026 Asked & 2027 Forecast)

> **Tracking:** `Version: v1.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`
> **Recency & Weightage:** `Last 2–3 Years Only (2024–2026)` | `★★★` Core (`~70–92/100 loops`) · `★★☆` Frequent (`~40–65/100 loops`) · `★☆☆` Specialist (`~15–35/100 loops`)

Scenario-based grilling is the #1 differentiator for **Staff / Lead** roles in 2025–2027. Every scenario below includes **the production incident, why it happened, the architecture diagram, and exact follow-up questions interviewers ask**.

```mermaid
flowchart LR
  UI["React Streaming UI (AbortController)"] --> GW["Node.js API Gateway (Redis Lua Token Budget)"]
  GW --> Agent["Agent Runtime (max_steps=8, Loop Detector)"]
  Agent -->|K8s NetworkPolicy| MCP1["MCP Server: Datadog Read-Only"]
  Agent -->|K8s NetworkPolicy| MCP2["MCP Server: Git/Runbooks RAG"]
  Agent -->|HITL Approval Gate| Write["Write Tools (Blocked by Default)"]
```

---

### Scenario 1: Multi-Tenant AI Copilot Leaking Cross-Tenant Citations & Blocking Node.js `★★★` `2024–26 · Asked ~86/100 loops`
**Asked in 2025–2026 (Fuel-ix / AI SaaS / EPAM):**
*"Our 50-tenant React + Node.js AI Copilot uses hybrid RAG. Under peak load, users occasionally see citations from another tenant, and the Node.js API event loop stalls during document ingestion and large SSE streams. Fix both."*
**Staff Answer:**
1. **Eliminate Cross-Tenant Leakage:** Never rely on prompt-level or post-retrieval filtering. Enforce `tenant_id` + `acl_groups` inside the **vector DB query / Postgres RLS** itself, use per-tenant namespaces for regulated tenants, and include `(tenant_id, user_acl_hash)` in the Redis semantic cache key.
2. **Unblock Node.js Event Loop:** Move PDF parsing, PII scrubbing, chunking, and embedding generation completely off the Node API pods onto **SQS/RabbitMQ -> Worker Pods** (or `worker_threads` for CPU parsing). Keep API pods strictly for async retrieval + `stream.pipeline` / SSE token forwarding with `AbortController` on client disconnect.

---

### Scenario 2: Standardizing 20+ Internal Tools via Model Context Protocol (MCP) + Multi-Agent Graph `★★★` `2024–26 · Asked ~78/100 loops`
**High-Frequency in 2026–2027 (ADEPT / Agentic Platforms / EPAM):**
*"Our diagnostic multi-agent system connects to Datadog, GitHub, Jira, Postgres, and internal runbooks, but hardcoded tool schemas break every time a service changes. Design a secure MCP-based architecture on Kubernetes."*
**Staff Answer:**
- Decouple tool integrations into independent **MCP Servers** (using Streamable HTTP/SSE transport inside EKS) behind an **MCP Client/Host** in the agent runtime.
- Enforce **K8s `NetworkPolicy`** so only trusted Agent Runtime pods can call internal MCP servers (never expose MCP endpoints publicly).
- Pass scoped **per-user OAuth/JWT tokens** (never a global admin token), keep diagnostic MCP tools **read-only**, and enforce an explicit **HITL approval gate** (persisted graph checkpoint in Redis/Postgres) before any state-mutating tool runs.

---

### Scenario 3: Rogue Multi-Agent Loop Burns \$5,000 in 20 Minutes & p95 Hits 14s `★★★` `2024–26 · Asked ~84/100 loops`
**Asked in 2025–2026 (Staff AI / Solutions Architect Bar-Raiser):**
*"After a release, an agent entered a recursive tool-calling loop, burning \$5,000 in 20 minutes while spiking p95 latency to 14s. What guardrails and observability prevent this?"*
**Staff Answer:**
1. **Loop & Budget Kill-Switches:** Hard cap `max_steps` (e.g., 8), `max_wall_clock_ms` (45s), and `max_tokens_per_trace` (40K); hash `(agent, tool, normalized_args)` and trip a circuit breaker on repeated identical calls.
2. **Per-Tenant Token-Bucket Limiter:** Implement atomic **Redis Lua** token-cost rate limiting at the LLM Gateway so one runaway tenant trips `429` + Slack alert before blowing monthly spend.
3. **Latency Cuts:** Route simple classification/triage to small fast models (**model tiering**), enable provider **prefix prompt caching**, and run independent sub-agents concurrently with per-agent timeouts.
4. **Tracing:** Emit **OpenTelemetry** spans (`trace_id`, `step`, `tokens_in/out`, `tool_latency_ms`) to Datadog so runaway traces trigger automated PagerDuty/Slack kill-alerts in < 60s.

---

### Scenario 4: Micro-Frontend White-Screen & React Singleton Mismatch in Banking Prod `★★★` `2024–26 · Asked ~74/100 loops`
**Asked at Alkami / Atlassian / Enterprise Fintech (2025–2026):**
*"Team B deployed a new remote banking MFE with React 19 while the host shell uses React 18, causing 'Invalid hook call' crashes across the dashboard. How do you prevent and recover?"*
**Staff Answer:**
1. **Immediate Containment:** Wrap every remote MFE mount in `<RemoteErrorBoundary>` + `<Suspense>` + fetch timeout so a failing remote renders a graceful localized fallback instead of white-screening the entire banking app.
2. **Structural Fix:** Configure Module Federation `shared` with `react` and `react-dom` as `singleton: true, requiredVersion: '^18.2.0'`, add CI contract checks blocking mismatched React majors before deploy, and support canary/versioned remote manifests for instant rollback.

---

### Scenario 5: Next.js App Router Stale Cache Leaks User A's Portfolio to User B `★★★` `2024–26 · Asked ~72/100 loops`
**Asked in 2025–2026 (Senior/Staff Full Stack):**
*"After migrating a dashboard to Next.js App Router, User B briefly saw User A's cached account summary. Diagnose which cache layer caused it and fix it."*
**Staff Answer:**
- Explain Next.js's **4 caching layers** (Request Memoization, Data Cache, Full Route Cache, Client Router Cache).
- **Root Cause:** User-specific `fetch()` inside a Server Component was accidentally cached in the shared **Data Cache** / **Full Route Cache** (or CDN cached an unkeyed response without `Vary: Cookie/Authorization`).
- **Fix:** Mark personalized routes/fetches explicitly dynamic (`cache: 'no-store'` or `cookies()`/`headers()`), attach `Cache-Control: private, no-store` on authenticated API responses, and use `revalidateTag` on mutations.

---

### Scenario 6: Ephemeral K8s Sandbox Cluster OOM + Surprise AWS NAT Gateway Bill `★★★` `2024–26 · Asked ~76/100 loops`
**Asked at Alkami / Cloud Architect Loops (2025–2027):**
*"3,000 customers spin up ephemeral SDK sandboxes daily. Last month, one customer's buggy loop OOM'd shared nodes and our AWS NAT Gateway bill tripled. Fix both."*
**Staff Answer:**
1. **Stop Noisy Neighbors:** Enforce strict per-namespace **`ResourceQuota`** + **`LimitRange`** (CPU/RAM/pod caps) and Pod Security (`restricted`, non-root) + idle TTL reaper (`KEDA` scale-to-zero after 30 min).
2. **Cut AWS NAT Bill:** Add **VPC Gateway Endpoints** (S3/DynamoDB) and **Interface Endpoints** (ECR) so container image pulls and artifact fetches stay inside the AWS backbone instead of hairpinning through paid NAT Gateways; run sandboxes on **Graviton Spot** via Karpenter.

---

### Scenario 7: Payment Double-Charge on Retry & Poison Message Blocking RabbitMQ `★★★` `2024–26 · Asked ~86/100 loops`
**Asked at Razorpay / Fintech / Alkami (2025–2026):**
*"A mobile client retried a timed-out `POST /transfer` call and charged a user twice, while a malformed JSON event jammed a RabbitMQ consumer in an infinite requeue loop. Fix both."*
**Staff Answer:**
1. **Idempotent APIs:** Require `Idempotency-Key` + payload SHA-256 hash stored in Postgres/Redis; coalesce concurrent in-flight retries and reject payload mismatches with `422`. Wrap ledger debit/credit + `outbox_events` in one ACID transaction.
2. **Poison Message Handling:** Never `nack(requeue=true)` infinitely. Configure bounded retries (via delayed retry exchange with backoff) -> route exhausted/malformed messages to a **Dead-Letter Queue (DLQ)** with Datadog alerts + replay tooling, and deduplicate consumers via `processed_events(message_id PRIMARY KEY)`.

---

### Scenario 8: Spec-Driven AI PR Introduced a Subtle Tenant Security Bug (2026–2027 Leadership Bar) `★★☆` `2024–26 · Asked ~64/100 loops`
**Forecasted 2027 Bar-Raiser Question (Alkami / EPAM / US Remote):**
*"Your team uses Claude / GitHub Copilot heavily, PR velocity doubled, but a recent AI-generated PR slipped past review with a missing `tenant_id` filter and tests that mocked out the DB query. What guardrails do you institute as Staff Lead?"*
**Staff Answer:**
1. **Spec Before Prompt:** Require a 1-page spec (API contract, auth/tenant invariants, failure modes, non-goals) before AI code generation, backed by repo `CLAUDE.md` / rules encoding security & DB patterns.
2. **Review & Test Discipline:** Ban unit tests that mock the core logic under test—require integration tests hitting real Postgres/Redis (Testcontainers) asserting cross-tenant isolation (`tenant B` gets `0` rows).
3. **Automated Gates:** Enforce `tsc --noEmit`, Zod runtime boundary checks, Semgrep/CodeQL tenant-filter rules, and small (< 300 LOC) human-owned diffs.
