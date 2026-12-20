# 02 — Complete Skill-by-Skill Question Bank & Weightage Ratings (`★★★` / `★★☆` / `★☆☆`)

> **Tracking:** `Version: v2027.1.7 | Year: 2027 (#Year-2027) | Last-Read: Unread | Status: [ ] Unread`
> **Tags:** `#2027-Plan` `#R1-Screen` `#R2-MachineCoding` `#R2-R3-HLD` `#Product` `#Service` `#GCC` | **Status:** `[ ] Mastered`

Covering **100% of your verified resume skills** across **Product Companies**, **Service-Based Consultancies** (EPAM, Publicis Sapient, Thoughtworks, Accenture, Deloitte, Cognizant), and **India GCCs** (US/EU Banking, Fintech & Retail GCCs like JPMorgan, Visa, Walmart, Target, Optum, Alkami-style engineering centers).

---

## Star Rating Legend (Interview Weightage)
- `★★★` (**High Weightage — 70–90% Asked):** Core filter across rounds. Missing this usually rejects a Staff/Lead candidate.
- `★★☆` (**Medium-High Weightage — 40–65% Asked):** Key differentiator separating Staff/Architect from Senior.
- `★☆☆` (**Specialist / Deep-Dive — 15–35% Asked):** Probed in architecture deep-dives or specific company loops.

---

## Round Weightage Split: Product vs. Service vs. GCC (10–14 YOE)

```mermaid
flowchart LR
  Prod["Product Cos (Razorpay/Atlassian/MongoDB): 40% Coding/LLD + 35% HLD + 25% Stack/HM"]
  Svc["Service Cos (EPAM/Sapient/Thoughtworks): 25% Coding + 35% Architecture/Presales + 40% Stack/AI/Delivery"]
  GCC["GCCs (Banking/Fintech/Retail): 30% Coding/Patterns + 35% HLD/Security + 35% Stack/Cloud/Leadership"]
```

---

## 1. JavaScript & TypeScript (`JavaScript ES6+`, `TypeScript`)
| # | Question | Product | Service | GCC | Core "Why" & Key Answer Point |
|---|---|---|---|---|---|
| 1 | Event Loop: Call Stack -> Microtasks (`nextTick`/`Promise`) -> `rAF` -> Macrotask | `★★★` | `★★★` | `★★★` | Explains UI freeze & Node `fs.readFile` (`setImmediate` before `setTimeout(0)`). |
| 2 | Closures, Lexical Scope & Memory Leaks (`setInterval` / detached DOM) | `★★★` | `★★★` | `★★★` | Heap Snapshot `Comparison -> Detached HTMLElement`; clean up with `AbortController`. |
| 3 | `this` Binding (`new` > `call/apply/bind` > `obj.fn` > standalone > arrow) | `★★☆` | `★★★` | `★★★` | React `onClick={user.fn}` loses `this` without arrow wrapper or `.bind`. |
| 4 | Polyfills: `Promise.all`, `promisePool(concurrency)`, `LRUCache`, `debounce/throttle` | `★★★` | `★★☆` | `★★★` | Controls concurrent API/LLM calls without 429 storms or OOM. |
| 5 | `deepClone` with Circular Refs (`WeakMap`) & `structuredClone` limits | `★★☆` | `★★★` | `★★☆` | `WeakMap` prevents GC leaks; `JSON.stringify` crashes on circular refs. |
| 6 | Prototypal Inheritance (`prototype` vs `__proto__`) & `Proxy`/`Reflect` | `★★☆` | `★★☆` | `★★☆` | Share methods on prototype instead of duplicating per instance. |
| 7 | TypeScript: Discriminated Unions + Exhaustive `never` + Zod Runtime Guards | `★★★` | `★★★` | `★★★` | TS types vanish at runtime—never trust external JSON with `as MyType`. |
| 8 | TypeScript Generics, Utility Types (`Partial`, `Pick`, `Omit`, `DeepReadonly`) | `★★☆` | `★★★` | `★★★` | Enforces strict API/MFE event contracts across large teams. |
| 9 | ESM (`import`) vs CommonJS (`require`) & Tree-Shaking | `★☆☆` | `★★☆` | `★★☆` | Static ESM bindings let bundlers drop dead code; CJS is dynamic runtime copy. |
| 10 | `Map`/`Set` vs `WeakMap`/`WeakSet` & `Object` | `★★☆` | `★★☆` | `★★☆` | `Map` preserves insertion order (`O(1)` LRU) and avoids prototype-key collisions. |

---

## 2. React.js, Next.js, Redux, Design Systems & Micro-Frontends
| # | Question | Product | Service | GCC | Core "Why" & Key Answer Point |
|---|---|---|---|---|---|
| 11 | Why React re-renders & fixes before `useMemo` (Colocation, `children`, Context split) | `★★★` | `★★★` | `★★★` | Keep fast typing state at leaf `<CardInput>` so `<Checkout>` never lags. |
| 12 | Race-free Async Fetching (`AbortController`) & Stale Closures in `useEffect` | `★★★` | `★★★` | `★★★` | Cancel old search requests on new keystrokes; use functional `setState(c => c + 1)`. |
| 13 | React Fiber Priority Lanes, `useTransition` vs `useDeferredValue` | `★★★` | `★★☆` | `★★★` | Keep typing urgent while interrupting heavy table/list re-renders. |
| 14 | Micro-Frontends: Module Federation Singletons & Avoiding Distributed Monolith | `★★☆` | `★★★` | `★★★` | Share `react` singleton; communicate via URL/CustomEvents, never shared Redux. |
| 15 | Shared UI Design System Governance (SemVer, CSS Vars, `@layer`, WCAG AA, Storybook) | `★★☆` | `★★★` | `★★★` | Prevents `.card` style collisions and ships consistent banking/AI UIs across teams. |
| 16 | Redux Toolkit vs TanStack Query (React Query) vs Zustand | `★★☆` | `★★★` | `★★★` | Server state (cache/stale/retries) belongs in TanStack/RTK Query; UI state in Zustand/RTK. |
| 17 | Next.js App Router: RSC vs SSR & the 4 Caching Layers (Stale/Leak Bug) | `★★★` | `★★☆` | `★★☆` | `cache: 'no-store'` for personalized bank data; `revalidateTag` on mutations. |
| 18 | LCP (< 2.5s) & INP (< 200ms) Optimization + List Virtualization | `★★★` | `★★☆` | `★★★` | `fetchpriority="high"`, SSR/streaming, `@tanstack/react-virtual`, Web Workers. |
| 19 | Error Boundaries (What they catch vs miss) & `<RemoteErrorBoundary>` | `★★☆` | `★★★` | `★★★` | Catch render crashes; use `try/catch` for `onClick`/async errors. |
| 20 | XSS, CSRF & Secure Token Storage (`HttpOnly` Cookies vs `localStorage`) | `★★☆` | `★★★` | `★★★` | `localStorage` is readable by XSS scripts; enforce strict CSP + `SameSite` cookies. |
| 21 | Testing Strategy (`Jest` + React Testing Library + MSW + Playwright) | `★★☆` | `★★★` | `★★★` | Query by accessible roles (`getByRole`), mock HTTP at network layer with MSW. |
| 22 | Chrome Extension MV3 (Shadow DOM + `MutationObserver`) & `AudioWorklet` | `★★☆` | `★☆☆` | `★☆☆` | Resume deep-dive (TELUS): isolate host CSS with Shadow DOM; off-thread PCM audio. |

---

## 3. Node.js, Express.js, REST APIs & Microservices
| # | Question | Product | Service | GCC | Core "Why" & Key Answer Point |
|---|---|---|---|---|---|
| 23 | `libuv` Phases, `UV_THREADPOOL_SIZE` vs OS `epoll`, and What Blocks Node | `★★★` | `★★★` | `★★★` | Network sockets don't use the 4-thread pool; CPU work needs `worker_threads`. |
| 24 | Streams & Backpressure (`stream.pipeline` vs `.pipe()` OOM/FD leaks) | `★★★` | `★★☆` | `★★★` | Keeps RAM flat `O(1)` when streaming gigabytes from S3 or Postgres cursors. |
| 25 | Idempotent REST APIs (`Idempotency-Key` + Payload Hash + 422 Mismatch) | `★★★` | `★★★` | `★★★` | Prevents UPI/banking double-debits when mobile clients retry on 3G timeouts. |
| 26 | Distributed Transactions: Saga Pattern + Transactional Outbox (`SKIP LOCKED`) | `★★★` | `★★☆` | `★★★` | Write domain row + `outbox_events` in one local ACID commit; no 2PC locks. |
| 27 | Rate Limiting (Token Bucket / Sliding Window via Atomic Redis Lua) | `★★★` | `★★☆` | `★★★` | Prevents GET/INCR race conditions; return `429` + `Retry-After`. |
| 28 | Graceful Shutdown (`SIGTERM` -> `/readyz` 503 -> Drain Requests -> Close Pools) | `★★☆` | `★★★` | `★★★` | Eliminates 502 errors during rolling Kubernetes/ECS deployments. |
| 29 | Strangler Fig Migration from Legacy Monolith to Microservices | `★☆☆` | `★★★` | `★★★` | Route incrementally via API Gateway, shadow/canary test, split DB ownership last. |
| 30 | REST + OpenAPI vs GraphQL (DataLoader N+1) vs gRPC (Internal Binary) | `★★☆` | `★★★` | `★★☆` | REST for public/partner APIs; gRPC for low-latency internal service mesh. |
| 31 | Express Middleware Architecture, Correlation IDs (`traceparent`) & Error Handling | `★★☆` | `★★★` | `★★★` | Central async error wrapper + W3C trace context across service hops. |
| 32 | Security Headers, JWT Validation, RBAC/ABAC & Input Validation (`Zod`) | `★★☆` | `★★★` | `★★★` | Validate every external payload at runtime; never trust client-supplied `tenantId`. |

---

## 4. Databases & Messaging (`PostgreSQL`, `MongoDB`, `Redis`, `RabbitMQ`)
| # | Question | Product | Service | GCC | Core "Why" & Key Answer Point |
|---|---|---|---|---|---|
| 33 | Postgres `EXPLAIN (ANALYZE, BUFFERS)`: Fixing `Seq Scan` & Temp Sorts | `★★★` | `★★★` | `★★★` | Composite B-Tree (equality -> range), partial indexes (`WHERE deleted_at IS NULL`), GIN for JSONB. |
| 34 | Keyset Cursor Pagination `(created_at, id)` vs Slow `OFFSET` | `★★★` | `★★☆` | `★★★` | `OFFSET 500000` scans & discards 500K rows; keyset stays `O(log N)`. |
| 35 | PgBouncer Transaction Pooling (Preventing `max_connections` Exhaustion) | `★★☆` | `★★☆` | `★★★` | Multiplexes hundreds of Node/Lambda clients onto 20–50 Postgres connections. |
| 36 | MongoDB: Embedding vs Referencing (16 MB Limit & Unbounded Arrays) | `★★★` | `★★★` | `★★☆` | Never embed unbounded log/event arrays; reference via `tenantId` + TTL index. |
| 37 | MongoDB ESR Index Rule (Equality -> Sort -> Range) & Shard Keys | `★★★` | `★★☆` | `★★☆` | Avoid monotonic `_id`/`createdAt` shard keys (write hot-spotting on 1 shard). |
| 38 | Redis Cache Stampede (`SET NX` Singleflight + TTL Jitter + L1 LRU) | `★★★` | `★★☆` | `★★★` | Stops thousands of cache-miss requests from slamming Postgres simultaneously. |
| 39 | Redis Persistence (RDB vs AOF), Eviction Policies (`allkeys-lru`) & Hot Keys | `★★☆` | `★★☆` | `★★☆` | Use `volatile-lru`/`allkeys-lru` carefully so session/rate-limit keys aren't wiped unexpectedly. |
| 40 | RabbitMQ: Exchanges, Prefetch QoS, Idempotent Consumers & DLQ Replay | `★★★` | `★★★` | `★★★` | `processed_events(message_id PK)` + bounded retries -> DLQ (never infinite requeue). |
| 41 | Optimistic (`__v` / `version`) vs Pessimistic (`SELECT FOR UPDATE`) Locking | `★★★` | `★★☆` | `★★★` | Optimistic for low-contention edits; `FOR UPDATE` / ordered locks for wallet debits. |
| 42 | CAP Theorem, Eventual Consistency & Read-Replica Lag Mitigation | `★★★` | `★★★` | `★★★` | Route read-your-own-writes immediately after mutation to primary DB for 2–5s. |

---

## 5. AWS (`SAA-C03`), Kubernetes (`EKS`), Docker, CI/CD & Observability (`Datadog`)
| # | Question | Product | Service | GCC | Core "Why" & Key Answer Point |
|---|---|---|---|---|---|
| 43 | ECS Fargate vs EKS vs AWS Lambda (Selection Tradeoffs) | `★★☆` | `★★★` | `★★★` | Lambda for burst triggers, ECS for standard APIs, EKS for multi-tenant isolation/sandboxes. |
| 44 | Cutting AWS Bills (VPC Endpoints vs NAT Gateway, Graviton, Spot, S3 Tiering) | `★★☆` | `★★★` | `★★★` | S3/ECR VPC Endpoints remove `$0.045/GB` NAT hairpinning; Graviton + Spot cuts compute 30–60%. |
| 45 | S3 Presigned Multipart URLs (Direct Browser -> S3 Upload Bypassing Node) | `★★★` | `★★★` | `★★★` | Keeps 2 GB uploads off Node RAM; S3 event -> SQS triggers async processing. |
| 46 | K8s Ephemeral Isolation (`Namespace`, `NetworkPolicy`, `ResourceQuota`, PSS) | `★★☆` | `★★☆` | `★★★` | Default-deny cross-namespace traffic + block `169.254.169.254` + KEDA idle sleep. |
| 47 | K8s Startup vs Readiness vs Liveness Probes (The Cascading Restart Trap) | `★★★` | `★★★` | `★★★` | **Never** fail `/livez` on external DB/Redis outage or K8s restarts every healthy pod! |
| 48 | AWS Container Security: IMDSv2 (`hopLimit=1`), IRSA & Secrets Manager | `★★☆` | `★★★` | `★★★` | Stops container SSRF from stealing worker node IAM credentials. |
| 49 | Multi-Stage Non-Root Dockerfiles (`USER node`, `.dockerignore`, Trivy) | `★★☆` | `★★★` | `★★★` | Shrinks image ~1.1 GB -> ~120 MB; cuts ECR pull time & blast radius. |
| 50 | ALB vs NLB vs API Gateway + CloudFront OAC | `★★☆` | `★★★` | `★★★` | ALB for WebSockets/SSE/wildcard hosts; API GW for managed keys/throttling; NLB for PrivateLink. |
| 51 | CI/CD for Independent MFEs & Services (Path Filters, Contract Tests, Canary) | `★★☆` | `★★★` | `★★★` | Build once -> promote signed immutable image; auto-rollback on Datadog SLO burn. |
| 52 | Observability: Metrics (RED) vs Distributed Traces (`trace_id`) vs JSON Logs | `★★★` | `★★★` | `★★★` | Scrub PII from logs; correlate frontend -> Node -> RabbitMQ -> DB -> LLM via `traceparent`. |
| 53 | Multi-Region Disaster Recovery (`RPO` vs `RTO`: Pilot Light vs Warm Standby) | `★☆☆` | `★★★` | `★★★` | Classic `SAA-C03` & Banking GCC question: balance cost vs failover SLA. |
| 54 | Blue/Green vs Canary Deployments & Backward-Compatible DB Migrations | `★★☆` | `★★★` | `★★★` | Expand-and-contract schema migrations (add nullable -> dual-write -> backfill -> drop old). |

---

## 6. Applied AI, RAG, Multi-Agent Systems, JS AI Stack & `n8n`
| # | Question | Product | Service | GCC | Core "Why" & Key Answer Point |
|---|---|---|---|---|---|
| 55 | Why Naive RAG Fails -> Semantic/AST Chunking + Hybrid (BM25 + Vector + RRF) + Reranker | `★★★` | `★★★` | `★★★` | Dense vectors miss exact error codes (`ERR_UPI_504`); cross-encoder reranks top 30 -> top 5. |
| 56 | Multi-Tenant Vector Security (Pre-Retrieval ACL Filter + Cache Scoping) | `★★★` | `★★★` | `★★★` | Filter `tenant_id` + `acl_groups` inside `pgvector`/Qdrant query; never post-filter in prompt. |
| 57 | Evaluating RAG (RAGAS: `Recall@K`, `MRR`, `Faithfulness`, CI Golden Datasets) | `★★★` | `★★★` | `★★★` | Measure retrieval separately from generation; gate CI on regression datasets. |
| 58 | Bounded Multi-Agent Guardrails (`maxSteps`, `maxTokens`, Loop Hash, HITL Gates) | `★★★` | `★★★` | `★★★` | Prevents recursive `$5,000` token burn; keep diagnostic tools read-only by default. |
| 59 | LLM Cost & Latency Optimization (Model Tiering, Prompt/Semantic Cache, SSE) | `★★★` | `★★★` | `★★★` | Route simple tasks to small models; cache static prefixes & tenant-scoped queries. |
| 60 | Prompt Engineering vs RAG vs Fine-Tuning (SFT/DPO) | `★★☆` | `★★★` | `★★★` | Prompting for format; RAG for dynamic/permissioned facts; Fine-tuning for style/distillation. |
| 61 | Zero-Downtime Embedding Model / Chunking Upgrades (`docs_v1` -> `docs_v2` Alias) | `★★☆` | `★★★` | `★★☆` | Dual-write + async backfill + shadow eval before atomic read-alias swap. |
| 62 | JS/TS Tool Calling Determinism (`Zod` Validation + Self-Correction + MCP Servers) | `★★★` | `★★★` | `★★☆` | Validate LLM JSON via `Zod`; return actionable errors; isolate tools behind MCP `NetworkPolicy`. |
| 63 | Context Rot / "Lost in the Middle" & Large 500-Page Document Ingestion | `★★☆` | `★★★` | `★★☆` | Parent-child indexing (retrieve 250-tok child, pass 1,000-tok parent) + strict reranking. |
| 64 | Production `n8n` Architecture (Queue Mode: Redis/BullMQ + Postgres + DLQ + Git) | `★☆☆` | `★★★` | `★★☆` | Separate webhook pods from horizontally scaled workers + global Error Workflow. |
| 65 | LLM Provider Outages & Fallbacks (`@anthropic-ai/sdk` / `openai` Circuit Breaker) | `★★☆` | `★★★` | `★★★` | Multi-provider gateway failover + exponential backoff with jitter + lexical fallback. |
| 66 | Spec-Driven AI Development & PR Quality Gates (`CLAUDE.md` / Copilot Standards) | `★★☆` | `★★★` | `★★★` | Write spec/invariants first; ban tests that mock out the DB/auth logic under test. |

---

## 7. Service Consultancy & GCC Leadership / Solutions Architect Traps
| # | Question | Product | Service | GCC | Core "Why" & Key Answer Point |
|---|---|---|---|---|---|
| 67 | How Do You Estimate & Size an Enterprise Architecture for a Client RFP / New Program? | `★☆☆` | `★★★` | `★★★` | Break into traffic math, TCO (compute + NAT + LLM tokens), team topology, phased milestones. |
| 68 | Build vs. Buy vs. Managed SaaS Tradeoffs (e.g., `pgvector` vs Qdrant, `n8n` vs Custom) | `★★☆` | `★★★` | `★★★` | Start with existing Postgres (`pgvector`) < 10M vectors; split only on scale/isolation bottlenecks. |
| 69 | Handling Tech Conflict Across Teams (e.g., Shared Redux MFE vs Isolated Boundaries) | `★★★` | `★★★` | `★★★` | Write a 1-page RFC comparing coupling, blast radius & rollback speed; run time-boxed POC. |
| 70 | Production P1 Incident Walkthrough & Blameless Postmortem Culture | `★★★` | `★★★` | `★★★` | Triage -> contain/rollback -> root cause -> permanent systemic guardrail (test/alert/circuit breaker). |
| 71 | PCI / PII Redaction & Compliance in Fintech Banking (`Alkami` / Visa / JPMorgan) | `★★☆` | `★★★` | `★★★` | Scrub secrets/PAN/SSN *before* logs or external LLMs; KMS CMK, `HttpOnly`, least-privilege RBAC. |
| 72 | Mentoring 4–8 Developers & Raising Engineering Bar Across Time Zones | `★★★` | `★★★` | `★★★` | Clear RFC templates, PR review checklists, pair debugging, delegating ownership safely. |
| 73 | Communicating Architecture Tradeoffs to Non-Technical VP / Client Stakeholders | `★★☆` | `★★★` | `★★★` | Frame choices in **cost, time-to-market, risk/blast radius**, never tech jargon. |
| 74 | Resume Reality Check: Node/TS vs Python/Go Bridging & `13 YOE` Timeline | `★★★` | `★★★` | `★★★` | Own JS/TS depth confidently; demonstrate cross-runtime fluency in RAG/agent patterns. |
