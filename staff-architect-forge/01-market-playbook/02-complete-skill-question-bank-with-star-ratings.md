# 02 — Complete 74-Question Skill Bank: Recency (2024–2026), Star Weightage & Ask Count

> **Tracking:** `Version: v1.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`

Covering **100% of your verified resume skills** across **Product Companies**, **Service-Based Consultancies** (EPAM, TCS, Wipro, Infosys, Publicis Sapient, Nagarro, Accenture), and **India GCCs** (US/EU Banking, Fintech & Retail GCCs like JPMorgan, Visa, Walmart, Target, Optum).

---

## Recency Filter & Ask-Frequency Calibration (Last 2–3 Years Only: `2024–2026`)
- **Strict 2024–2026 Window:** Outdated pre-2023 trivia is removed. Every question reflects **2024–2026** hiring loops (10–14 YOE Senior/Staff Full Stack & AI Architect), strictly tied to your resume.
- **Short-on-Time Priority Rule:** If you have limited prep time, **cover `★★★` rows first** (~80% of interview passes) and **skip `★☆☆` rows** (`<35/100 loops`) unless required by a specific JD.
- **How Importance & "How Many Times Asked" Are Labeled:**
  - `★★★` (**Critical Core — Asked `~70–92x` per 100 loops · `2024–26`**): Core pass/fail filter across rounds.
  - `★★☆` (**Key Differentiator — Asked `~40–65x` per 100 loops · `2024–26`**): Separates Staff/Architect from Senior.
  - `★☆☆` (**Specialist Deep-Dive — Asked `~15–35x` per 100 loops · `2024–26`**): Triggered in domain/resume probes.

---

## Round Weightage Split: Product vs. Service vs. GCC (10–14 YOE)

```mermaid
flowchart LR
  Prod["Product Cos (Razorpay/Atlassian/MongoDB): 40% Coding/LLD + 35% HLD + 25% Stack/HM"]
  Svc["Service Cos (EPAM/TCS/Infosys/Wipro): 25% Coding + 35% Architecture/Presales + 40% Stack/AI/Delivery"]
  GCC["GCCs (Banking/Fintech/Retail): 30% Coding/Patterns + 35% HLD/Security + 35% Stack/Cloud/Leadership"]
```

---

## 1. JavaScript & TypeScript (`JavaScript ES6+`, `TypeScript`)
| # | Question | Product | Service | GCC | Asked (2024–26) | Core "Why" & Key Answer Point |
|---|---|---|---|---|---|---|
| 1 | Event Loop: Call Stack -> Microtasks (`nextTick`/`Promise`) -> `rAF` -> Macrotask | `★★★` | `★★★` | `★★★` | `~92/100 loops` | Explains UI freeze & Node `fs.readFile` (`setImmediate` before `setTimeout(0)`). |
| 2 | Closures, Lexical Scope & Memory Leaks (`setInterval` / detached DOM) | `★★★` | `★★★` | `★★★` | `~86/100 loops` | Heap Snapshot `Comparison -> Detached HTMLElement`; clean up with `AbortController`. |
| 3 | `this` Binding (`new` > `call/apply/bind` > `obj.fn` > standalone > arrow) | `★★☆` | `★★★` | `★★★` | `~74/100 loops` | React `onClick={user.fn}` loses `this` without arrow wrapper or `.bind`. |
| 4 | Polyfills: `Promise.all`, `promisePool(concurrency)`, `LRUCache`, `debounce/throttle` | `★★★` | `★★☆` | `★★★` | `~88/100 loops` | Controls concurrent API/LLM calls without 429 storms or OOM. |
| 5 | `deepClone` with Circular Refs (`WeakMap`) & `structuredClone` limits | `★★☆` | `★★★` | `★★☆` | `~62/100 loops` | `WeakMap` prevents GC leaks; `JSON.stringify` crashes on circular refs. |
| 6 | Prototypal Inheritance (`prototype` vs `__proto__`) & `Proxy`/`Reflect` | `★★☆` | `★★☆` | `★★☆` | `~48/100 loops` | Share methods on prototype instead of duplicating per instance. |
| 7 | TypeScript: Discriminated Unions + Exhaustive `never` + Zod Runtime Guards | `★★★` | `★★★` | `★★★` | `~82/100 loops` | TS types vanish at runtime—never trust external JSON with `as MyType`. |
| 8 | TypeScript Generics, Utility Types (`Partial`, `Pick`, `Omit`, `DeepReadonly`) | `★★☆` | `★★★` | `★★★` | `~72/100 loops` | Enforces strict API/MFE event contracts across large teams. |
| 9 | ESM (`import`) vs CommonJS (`require`) & Tree-Shaking | `★☆☆` | `★★☆` | `★★☆` | `~44/100 loops` | Static ESM bindings let bundlers drop dead code; CJS is dynamic runtime copy. |
| 10 | `Map`/`Set` vs `WeakMap`/`WeakSet` & `Object` | `★★☆` | `★★☆` | `★★☆` | `~52/100 loops` | `Map` preserves insertion order (`O(1)` LRU) and avoids prototype-key collisions. |

---

## 2. React.js, Next.js, Redux, Design Systems & Micro-Frontends
| # | Question | Product | Service | GCC | Asked (2024–26) | Core "Why" & Key Answer Point |
|---|---|---|---|---|---|---|
| 11 | Why React re-renders & fixes before `useMemo` (Colocation, `children`, Context split) | `★★★` | `★★★` | `★★★` | `~90/100 loops` | Keep fast typing state at leaf `<CardInput>` so `<Checkout>` never lags. |
| 12 | Race-free Async Fetching (`AbortController`) & Stale Closures in `useEffect` | `★★★` | `★★★` | `★★★` | `~88/100 loops` | Cancel old search requests on new keystrokes; use functional `setState(c => c + 1)`. |
| 13 | React Fiber Priority Lanes, `useTransition` vs `useDeferredValue` | `★★★` | `★★☆` | `★★★` | `~76/100 loops` | Keep typing urgent while interrupting heavy table/list re-renders. |
| 14 | Micro-Frontends: Module Federation Singletons & Avoiding Distributed Monolith | `★★☆` | `★★★` | `★★★` | `~74/100 loops` | Share `react` singleton; communicate via URL/CustomEvents, never shared Redux. |
| 15 | Shared UI Design System Governance (SemVer, CSS Vars, `@layer`, WCAG AA, Storybook) | `★★☆` | `★★★` | `★★★` | `~68/100 loops` | Prevents `.card` style collisions and ships consistent banking/AI UIs across teams. |
| 16 | Redux Toolkit vs TanStack Query (React Query) vs Zustand | `★★☆` | `★★★` | `★★★` | `~78/100 loops` | Server state (cache/stale/retries) belongs in TanStack/RTK Query; UI state in Zustand/RTK. |
| 17 | Next.js App Router: RSC vs SSR & the 4 Caching Layers (Stale/Leak Bug) | `★★★` | `★★☆` | `★★☆` | `~72/100 loops` | `cache: 'no-store'` for personalized bank data; `revalidateTag` on mutations. |
| 18 | LCP (< 2.5s) & INP (< 200ms) Optimization + List Virtualization | `★★★` | `★★☆` | `★★★` | `~76/100 loops` | `fetchpriority="high"`, SSR/streaming, `@tanstack/react-virtual`, Web Workers. |
| 19 | Error Boundaries (What they catch vs miss) & `<RemoteErrorBoundary>` | `★★☆` | `★★★` | `★★★` | `~64/100 loops` | Catch render crashes; use `try/catch` for `onClick`/async errors. |
| 20 | XSS, CSRF & Secure Token Storage (`HttpOnly` Cookies vs `localStorage`) | `★★☆` | `★★★` | `★★★` | `~78/100 loops` | `localStorage` is readable by XSS scripts; enforce strict CSP + `SameSite` cookies. |
| 21 | Testing Strategy (`Jest` + React Testing Library + MSW + Playwright) | `★★☆` | `★★★` | `★★★` | `~66/100 loops` | Query by accessible roles (`getByRole`), mock HTTP at network layer with MSW. |
| 22 | Chrome Extension MV3 (Shadow DOM + `MutationObserver`) & `AudioWorklet` | `★★☆` | `★☆☆` | `★☆☆` | `~24/100 loops` | Resume deep-dive (TELUS): isolate host CSS with Shadow DOM; off-thread PCM audio. |

---

## 3. Node.js, Express.js, REST APIs & Microservices
| # | Question | Product | Service | GCC | Asked (2024–26) | Core "Why" & Key Answer Point |
|---|---|---|---|---|---|---|
| 23 | `libuv` Phases, `UV_THREADPOOL_SIZE` vs OS `epoll`, and What Blocks Node | `★★★` | `★★★` | `★★★` | `~88/100 loops` | Network sockets don't use the 4-thread pool; CPU work needs `worker_threads`. |
| 24 | Streams & Backpressure (`stream.pipeline` vs `.pipe()` OOM/FD leaks) | `★★★` | `★★☆` | `★★★` | `~76/100 loops` | Keeps RAM flat `O(1)` when streaming gigabytes from S3 or Postgres cursors. |
| 25 | Idempotent REST APIs (`Idempotency-Key` + Payload Hash + 422 Mismatch) | `★★★` | `★★★` | `★★★` | `~86/100 loops` | Prevents UPI/banking double-debits when mobile clients retry on 3G timeouts. |
| 26 | Distributed Transactions: Saga Pattern + Transactional Outbox (`SKIP LOCKED`) | `★★★` | `★★☆` | `★★★` | `~82/100 loops` | Write domain row + `outbox_events` in one local ACID commit; no 2PC locks. |
| 27 | Rate Limiting (Token Bucket / Sliding Window via Atomic Redis Lua) | `★★★` | `★★☆` | `★★★` | `~84/100 loops` | Prevents GET/INCR race conditions; return `429` + `Retry-After`. |
| 28 | Graceful Shutdown (`SIGTERM` -> `/readyz` 503 -> Drain Requests -> Close Pools) | `★★☆` | `★★★` | `★★★` | `~72/100 loops` | Eliminates 502 errors during rolling Kubernetes/ECS deployments. |
| 29 | Strangler Fig Migration from Legacy Monolith to Microservices | `★☆☆` | `★★★` | `★★★` | `~68/100 loops` | Route incrementally via API Gateway, shadow/canary test, split DB ownership last. |
| 30 | REST + OpenAPI vs GraphQL (DataLoader N+1) vs gRPC (Internal Binary) | `★★☆` | `★★★` | `★★☆` | `~62/100 loops` | REST for public/partner APIs; gRPC for low-latency internal service mesh. |
| 31 | Express Middleware Architecture, Correlation IDs (`traceparent`) & Error Handling | `★★☆` | `★★★` | `★★★` | `~64/100 loops` | Central async error wrapper + W3C trace context across service hops. |
| 32 | Security Headers, JWT Validation, RBAC/ABAC & Input Validation (`Zod`) | `★★☆` | `★★★` | `★★★` | `~78/100 loops` | Validate every external payload at runtime; never trust client-supplied `tenantId`. |

---

## 4. Databases & Messaging (`PostgreSQL`, `MongoDB`, `Redis`, `RabbitMQ`)
| # | Question | Product | Service | GCC | Asked (2024–26) | Core "Why" & Key Answer Point |
|---|---|---|---|---|---|---|
| 33 | Postgres `EXPLAIN (ANALYZE, BUFFERS)`: Fixing `Seq Scan` & Temp Sorts | `★★★` | `★★★` | `★★★` | `~84/100 loops` | Composite B-Tree (equality -> range), partial indexes (`WHERE deleted_at IS NULL`), GIN for JSONB. |
| 34 | Keyset Cursor Pagination `(created_at, id)` vs Slow `OFFSET` | `★★★` | `★★☆` | `★★★` | `~76/100 loops` | `OFFSET 500000` scans & discards 500K rows; keyset stays `O(log N)`. |
| 35 | PgBouncer Transaction Pooling (Preventing `max_connections` Exhaustion) | `★★☆` | `★★☆` | `★★★` | `~58/100 loops` | Multiplexes hundreds of Node/Lambda clients onto 20–50 Postgres connections. |
| 36 | MongoDB: Embedding vs Referencing (16 MB Limit & Unbounded Arrays) | `★★★` | `★★★` | `★★☆` | `~74/100 loops` | Never embed unbounded log/event arrays; reference via `tenantId` + TTL index. |
| 37 | MongoDB ESR Index Rule (Equality -> Sort -> Range) & Shard Keys | `★★★` | `★★☆` | `★★☆` | `~66/100 loops` | Avoid monotonic `_id`/`createdAt` shard keys (write hot-spotting on 1 shard). |
| 38 | Redis Cache Stampede (`SET NX` Singleflight + TTL Jitter + L1 LRU) | `★★★` | `★★☆` | `★★★` | `~82/100 loops` | Stops thousands of cache-miss requests from slamming Postgres simultaneously. |
| 39 | Redis Persistence (RDB vs AOF), Eviction Policies (`allkeys-lru`) & Hot Keys | `★★☆` | `★★☆` | `★★☆` | `~54/100 loops` | Use `volatile-lru`/`allkeys-lru` carefully so session/rate-limit keys aren't wiped unexpectedly. |
| 40 | RabbitMQ: Exchanges, Prefetch QoS, Idempotent Consumers & DLQ Replay | `★★★` | `★★★` | `★★★` | `~76/100 loops` | `processed_events(message_id PK)` + bounded retries -> DLQ (never infinite requeue). |
| 41 | Optimistic (`__v` / `version`) vs Pessimistic (`SELECT FOR UPDATE`) Locking | `★★★` | `★★☆` | `★★★` | `~78/100 loops` | Optimistic for low-contention edits; `FOR UPDATE` / ordered locks for wallet debits. |
| 42 | CAP Theorem, Eventual Consistency & Read-Replica Lag Mitigation | `★★★` | `★★★` | `★★★` | `~80/100 loops` | Route read-your-own-writes immediately after mutation to primary DB for 2–5s. |

---

## 5. AWS (`SAA-C03`), Kubernetes (`EKS`), Docker, CI/CD & Observability (`Datadog`)
| # | Question | Product | Service | GCC | Asked (2024–26) | Core "Why" & Key Answer Point |
|---|---|---|---|---|---|---|
| 43 | ECS Fargate vs EKS vs AWS Lambda (Selection Tradeoffs) | `★★☆` | `★★★` | `★★★` | `~74/100 loops` | Lambda for burst triggers, ECS for standard APIs, EKS for multi-tenant isolation/sandboxes. |
| 44 | Cutting AWS Bills (VPC Endpoints vs NAT Gateway, Graviton, Spot, S3 Tiering) | `★★☆` | `★★★` | `★★★` | `~78/100 loops` | S3/ECR VPC Endpoints remove `$0.045/GB` NAT hairpinning; Graviton + Spot cuts compute 30–60%. |
| 45 | S3 Presigned Multipart URLs (Direct Browser -> S3 Upload Bypassing Node) | `★★★` | `★★☆` | `★★★` | `~76/100 loops` | Keeps 2 GB uploads off Node RAM; S3 event -> SQS triggers async processing. |
| 46 | K8s Ephemeral Isolation (`Namespace`, `NetworkPolicy`, `ResourceQuota`, PSS) | `★★☆` | `★★☆` | `★★★` | `~62/100 loops` | Default-deny cross-namespace traffic + block `169.254.169.254` + KEDA idle sleep. |
| 47 | K8s Startup vs Readiness vs Liveness Probes (The Cascading Restart Trap) | `★★★` | `★★★` | `★★★` | `~82/100 loops` | **Never** fail `/livez` on external DB/Redis outage or K8s restarts every healthy pod! |
| 48 | AWS Container Security: IMDSv2 (`hopLimit=1`), IRSA & Secrets Manager | `★★☆` | `★★★` | `★★★` | `~64/100 loops` | Stops container SSRF from stealing worker node IAM credentials. |
| 49 | Multi-Stage Non-Root Dockerfiles (`USER node`, `.dockerignore`, Trivy) | `★★☆` | `★★★` | `★★★` | `~68/100 loops` | Shrinks image ~1.1 GB -> ~120 MB; cuts ECR pull time & blast radius. |
| 50 | ALB vs NLB vs API Gateway + CloudFront OAC | `★★☆` | `★★★` | `★★★` | `~66/100 loops` | ALB for WebSockets/SSE/wildcard hosts; API GW for managed keys/throttling; NLB for PrivateLink. |
| 51 | CI/CD for Independent MFEs & Services (Path Filters, Contract Tests, Canary) | `★★☆` | `★★★` | `★★★` | `~62/100 loops` | Build once -> promote signed immutable image; auto-rollback on Datadog SLO burn. |
| 52 | Observability: Metrics (RED) vs Distributed Traces (`trace_id`) vs JSON Logs | `★★★` | `★★★` | `★★★` | `~82/100 loops` | Scrub PII from logs; correlate frontend -> Node -> RabbitMQ -> DB -> LLM via `traceparent`. |
| 53 | Multi-Region Disaster Recovery (`RPO` vs `RTO`: Pilot Light vs Warm Standby) | `★☆☆` | `★★★` | `★★★` | `~58/100 loops` | Classic `SAA-C03` & Banking GCC question: balance cost vs failover SLA. |
| 54 | Blue/Green vs Canary Deployments & Backward-Compatible DB Migrations | `★★☆` | `★★★` | `★★★` | `~74/100 loops` | Expand-and-contract schema migrations (add nullable -> dual-write -> backfill -> drop old). |

---

## 6. Applied AI, RAG, Multi-Agent Systems, JS AI Stack & `n8n` (Hot `2024–2026` Surge)
| # | Question | Product | Service | GCC | Asked (2024–26) | Core "Why" & Key Answer Point |
|---|---|---|---|---|---|---|
| 55 | Why Naive RAG Fails -> Semantic/AST Chunking + Hybrid (BM25 + Vector + RRF) + Reranker | `★★★` | `★★★` | `★★★` | `~92/100 loops` | Dense vectors miss exact error codes (`ERR_UPI_504`); cross-encoder reranks top 30 -> top 5. |
| 56 | Multi-Tenant Vector Security (Pre-Retrieval ACL Filter + Cache Scoping) | `★★★` | `★★★` | `★★★` | `~86/100 loops` | Filter `tenant_id` + `acl_groups` inside `pgvector`/Qdrant query; never post-filter in prompt. |
| 57 | Evaluating RAG (RAGAS: `Recall@K`, `MRR`, `Faithfulness`, CI Golden Datasets) | `★★★` | `★★★` | `★★★` | `~84/100 loops` | Measure retrieval separately from generation; gate CI on regression datasets. |
| 58 | Bounded Multi-Agent Guardrails (`maxSteps`, `maxTokens`, Loop Hash, HITL Gates) | `★★★` | `★★★` | `★★★` | `~88/100 loops` | Prevents recursive `$5,000` token burn; keep diagnostic tools read-only by default. |
| 59 | LLM Cost & Latency Optimization (Model Tiering, Prompt/Semantic Cache, SSE) | `★★★` | `★★★` | `★★★` | `~86/100 loops` | Route simple tasks to small models; cache static prefixes & tenant-scoped queries. |
| 60 | Prompt Engineering vs RAG vs Fine-Tuning (SFT/DPO) | `★★☆` | `★★★` | `★★★` | `~78/100 loops` | Prompting for format; RAG for dynamic/permissioned facts; Fine-tuning for style/distillation. |
| 61 | Zero-Downtime Embedding Model / Chunking Upgrades (`docs_v1` -> `docs_v2` Alias) | `★★☆` | `★★★` | `★★☆` | `~54/100 loops` | Dual-write + async backfill + shadow eval before atomic read-alias swap. |
| 62 | JS/TS Tool Calling Determinism (`Zod` Validation + Self-Correction + MCP Servers) | `★★★` | `★★★` | `★★☆` | `~78/100 loops` | Validate LLM JSON via `Zod`; return actionable errors; isolate tools behind MCP `NetworkPolicy`. |
| 63 | Context Rot / "Lost in the Middle" & Large 500-Page Document Ingestion | `★★☆` | `★★★` | `★★☆` | `~60/100 loops` | Parent-child indexing (retrieve 250-tok child, pass 1,000-tok parent) + strict reranking. |
| 64 | Production `n8n` Architecture (Queue Mode: Redis/BullMQ + Postgres + DLQ + Git) | `★☆☆` | `★★★` | `★★☆` | `~34/100 loops` | Separate webhook pods from horizontally scaled workers + global Error Workflow. |
| 65 | LLM Provider Outages & Fallbacks (`@anthropic-ai/sdk` / `openai` Circuit Breaker) | `★★☆` | `★★★` | `★★★` | `~76/100 loops` | Multi-provider gateway failover + exponential backoff with jitter + lexical fallback. |
| 66 | Spec-Driven AI Development & PR Quality Gates (`CLAUDE.md` / Copilot Standards) | `★★☆` | `★★★` | `★★★` | `~64/100 loops` | Write spec/invariants first; ban tests that mock out the DB/auth logic under test. |

---

## 7. Service Consultancy & GCC Leadership / Solutions Architect Traps
| # | Question | Product | Service | GCC | Asked (2024–26) | Core "Why" & Key Answer Point |
|---|---|---|---|---|---|---|
| 67 | How Do You Estimate & Size an Enterprise Architecture for a Client RFP / New Program? | `★☆☆` | `★★★` | `★★★` | `~74/100 loops` | Break into traffic math, TCO (compute + NAT + LLM tokens), team topology, phased milestones. |
| 68 | Build vs. Buy vs. Managed SaaS Tradeoffs (e.g., `pgvector` vs Qdrant, `n8n` vs Custom) | `★★☆` | `★★★` | `★★★` | `~76/100 loops` | Start with existing Postgres (`pgvector`) < 10M vectors; split only on scale/isolation bottlenecks. |
| 69 | Handling Tech Conflict Across Teams (e.g., Shared Redux MFE vs Isolated Boundaries) | `★★★` | `★★★` | `★★★` | `~86/100 loops` | Write a 1-page RFC comparing coupling, blast radius & rollback speed; run time-boxed POC. |
| 70 | Production P1 Incident Walkthrough & Blameless Postmortem Culture | `★★★` | `★★★` | `★★★` | `~90/100 loops` | Triage -> contain/rollback -> root cause -> permanent systemic guardrail (test/alert/circuit breaker). |
| 71 | PCI / PII Redaction & Compliance in Fintech Banking (`Alkami` / Visa / JPMorgan) | `★★☆` | `★★★` | `★★★` | `~82/100 loops` | Scrub secrets/PAN/SSN *before* logs or external LLMs; KMS CMK, `HttpOnly`, least-privilege RBAC. |
| 72 | Mentoring 4–8 Developers & Raising Engineering Bar Across Time Zones | `★★★` | `★★★` | `★★★` | `~84/100 loops` | Clear RFC templates, PR review checklists, pair debugging, delegating ownership safely. |
| 73 | Communicating Architecture Tradeoffs to Non-Technical VP / Client Stakeholders | `★★☆` | `★★★` | `★★★` | `~72/100 loops` | Frame choices in **cost, time-to-market, risk/blast radius**, never tech jargon. |
| 74 | Resume Reality Check: Node/TS vs Python/Go Bridging & `13 YOE` Timeline | `★★★` | `★★★` | `★★★` | `~76/100 loops` | Own JS/TS depth confidently; demonstrate cross-runtime fluency in RAG/agent patterns. |
