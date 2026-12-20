# 03 — Backend, Node.js, Databases, AWS & Kubernetes (15 Questions)

> **Tracking:** `Version: v1.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`
> **Recency & Weightage:** `Last 2–3 Years Only (2024–2026)` | `★★★` Core (`~70–92/100 loops`) · `★★☆` Frequent (`~40–65/100 loops`) · `★☆☆` Specialist (`~15–35/100 loops`)

### Reliable Node.js Backend Flow (Idempotency + Redis Stampede + Transactional Outbox)
**Why this architecture exists:** In Indian fintech/e-commerce (Razorpay/Flipkart/Alkami), a single payment or order API must survive duplicate client retries, Redis cache expiration spikes, and RabbitMQ worker crashes without charging twice or losing events.

```mermaid
flowchart LR
  API["Node.js / Express API (Idempotency-Key + Zod)"] --> Redis["Redis Singleflight Lock (SET NX + TTL Jitter)"]
  API --> PG[("Postgres ACID: Ledger + outbox_events")]
  PG -->|Poller / CDC| RMQ["RabbitMQ Exchange -> Consumer (processed_events)"]
  RMQ -->|Fail > N Retries| DLQ["Dead-Letter Queue + Datadog Alert"]
```

---

### 1. How does Node.js handle high concurrency on a single thread, and when does it block? `★★★` `2024–26 · Asked ~88/100 loops`
**Strong Answer:**
Node.js uses `libuv` to offload non-blocking network I/O to OS `epoll`/`kqueue` and filesystem/crypto/DNS calls to a default 4-thread `libuv` thread pool (`UV_THREADPOOL_SIZE`).
- **It blocks** on CPU-heavy synchronous JS (`JSON.parse` on huge payloads, heavy regex catastrophic backtracking, image processing, sync crypto/fs).
- **Fixes:** Offload CPU tasks to `worker_threads` or separate microservices, stream large payloads (`pipeline` + async iterators), and scale horizontally across cores/pods.

---

### 2. Explain Node.js Streams and Backpressure. `★★★` `2024–26 · Asked ~76/100 loops`
**Strong Answer:**
When a fast `Readable` stream (e.g., S3 file or DB cursor) feeds a slow `Writable` stream (HTTP response or downstream API), reading unchecked buffers gigabytes into RAM and causes OOM crashes.
- `stream.pipeline()` (or `writable.write()` returning `false` + waiting for `'drain'`) pauses the readable source until the writable buffer drains, keeping memory flat `O(1)`.

---

### 3. How do you design idempotent REST APIs and RabbitMQ consumers? `★★★` `2024–26 · Asked ~86/100 loops`
**Strong Answer:**
Network timeouts and message redeliveries mean "at-least-once" delivery is the norm:
- **REST APIs:** Require an `Idempotency-Key` header on mutations (`POST /payments`), store `(key, request_hash, response)` in Redis/Postgres inside a transaction (rejecting mismatched payloads with `409`/`422`), and return the cached response on retries.
- **RabbitMQ:** Include a unique `message_id`; process inside a DB transaction using a `processed_events(message_id PRIMARY KEY)` table (`ON CONFLICT DO NOTHING`), ACK only after commit, and route poison messages after N retries to a **Dead-Letter Queue (DLQ)** with alerts.

---

### 4. How do you solve Redis Cache Stampede (Thundering Herd) and Hot Keys? `★★★` `2024–26 · Asked ~82/100 loops`
**Strong Answer:**
When a popular cached key expires simultaneously for thousands of requests, all miss and slam Postgres at once.
- **Fixes:** Singleflight / distributed mutex lock (`SET lock NX EX`) so only one worker recomputes while others wait briefly or serve stale-while-revalidate; add **TTL jitter** (`base_ttl + random(0, 60s)`) to prevent synchronized expirations; for extreme hot keys, add a tiny in-process L1 LRU cache (5–10s TTL) in front of Redis.

---

### 5. PostgreSQL Performance: Indexing, `EXPLAIN ANALYZE`, and Connection Pooling. `★★★` `2024–26 · Asked ~84/100 loops`
**Strong Answer:**
- Inspect slow queries with `EXPLAIN (ANALYZE, BUFFERS)` — watch for `Seq Scan` on large tables, high `Rows Removed by Filter`, or temp disk sorts.
- Use **composite B-Tree indexes** following equality-then-range column order, **partial indexes** (`WHERE deleted_at IS NULL`), and **GIN indexes** for JSONB/full-text search. Avoid over-indexing write-heavy tables.
- Put **PgBouncer** (transaction pooling) in front of Postgres so hundreds of Node.js/Lambda pods don't exhaust Postgres `max_connections`.

---

### 6. How do you manage distributed transactions across microservices without 2PC? `★★★` `2024–26 · Asked ~82/100 loops`
**Strong Answer:**
Use the **Saga Pattern** (Choreography via domain events for simple flows, Orchestration via a state machine like Temporal/Step Functions for complex multi-step banking workflows) paired with the **Transactional Outbox Pattern**: write domain state + an `outbox` event row in the *same* local DB transaction, then publish asynchronously to RabbitMQ/Kafka so state and events never drift.

---

### 7. How do you design Kubernetes Ephemeral Environments for thousands of developers/customers? `★★☆` `2024–26 · Asked ~62/100 loops`
**Strong Answer:**
- **Isolation:** One namespace per PR/tenant with strict `NetworkPolicy` (default deny cross-namespace traffic), `ResourceQuota` + `LimitRange` (CPU/mem caps), and dedicated RBAC service accounts.
- **Provisioning speed:** Pre-warmed base images, shared read-only artifact caches, lightweight Helm/Kustomize charts or vCluster, and automated TTL reaper cronjobs to tear down idle environments.
- **Cost control:** Spot/Karpenter nodes for non-prod ephemeral workloads and scale-to-zero (`KEDA` / ingress wake) for idle environments.

---

### 8. Kubernetes: Liveness vs. Readiness vs. Startup Probes & Graceful Shutdown. `★★★` `2024–26 · Asked ~82/100 loops`
**Strong Answer:**
- **Startup probe:** Protects slow-booting containers before liveness/readiness start.
- **Readiness probe:** Controls whether the pod stays in Service endpoints (fail readiness if DB pool isn't ready; **don't** fail liveness on external dependency outages or you cause cascading restarts!).
- **Liveness probe:** Restarts genuinely deadlocked processes.
- **Zero-downtime deploy:** Handle `SIGTERM` in Node.js by pausing readiness -> draining in-flight HTTP requests -> closing DB/Redis connections before `terminationGracePeriodSeconds` expires.

---

### 9. How did you cut AWS deployment/cloud costs in production? What are the top levers? `★★★` `2024–26 · Asked ~78/100 loops`
**Strong Answer:**
- Right-size ECS/EKS nodes using actual P95 CPU/memory metrics (Datadog/CloudWatch) and move stateless workloads to **Graviton (ARM64)** + **Spot** with Karpenter.
- Optimize container image layers (multi-stage Alpine/distroless builds) and ECR lifecycle policies to shrink CI build & pull times.
- Eliminate NAT Gateway hairpinning (use VPC Gateway Endpoints for S3/DynamoDB), apply S3 Intelligent-Tiering/lifecycle rules, and cache hot reads in Redis/CloudFront.

---

### 10. Explain Microservices Migration Strategy (Strangler Fig Pattern) from a Legacy Monolith. `★★★` `2024–26 · Asked ~70/100 loops`
**Strong Answer:**
Never do a big-bang rewrite:
1. Put an API Gateway / reverse proxy in front of the monolith.
2. Identify high-churn or independently scaling bounded contexts first (e.g., auth, notifications, billing/reporting).
3. Extract behind clean APIs, shadow-test / canary-route small traffic percentages, keep data ownership clean (avoid shared-DB coupling), and retire legacy endpoints incrementally.

---

### 11. How do you design Rate Limiting in an API Gateway / Node.js cluster? `★★★` `2024–26 · Asked ~84/100 loops`
**Strong Answer:**
- Use **Token Bucket** or **Sliding Window Log/Counter** implemented atomically in **Redis via Lua scripts** (preventing race conditions between `GET` and `INCR`).
- Apply multi-tier limits: per-IP (DDoS protection), per-API-key/tenant (fair usage), and per-token-cost (for LLM endpoints). Return standard `429 Too Many Requests` + `Retry-After` and `X-RateLimit-*` headers.

---

### 12. Observability: Metrics vs. Logs vs. Distributed Traces (Datadog / OpenTelemetry). `★★★` `2024–26 · Asked ~82/100 loops`
**Strong Answer:**
- **Metrics:** Fast, cheap aggregates for alerting & SLOs (RED: Rate, Errors, Duration).
- **Distributed Traces:** Follow a single request (`traceparent` / `W3C Trace Context`) across React -> API Gateway -> Node microservices -> RabbitMQ -> Postgres/LLM calls to spot tail-latency bottlenecks.
- **Structured Logs:** JSON logs tagged with `trace_id` and `tenant_id` (with PII scrubbed) for deep debugging when metrics/traces pinpoint the failing span.

---

### 13. Docker Security & Production Image Optimization. `★★☆` `2024–26 · Asked ~68/100 loops`
**Strong Answer:**
- Use multi-stage builds (`builder` -> slim `distroless` or `node:alpine` runtime) with `.dockerignore` excluding `node_modules` and secrets.
- Run as a **non-root user** (`USER node`), mount root FS read-only where possible, pin base image digests, scan images in CI (Trivy/Snyk), and never bake `.env` secrets into image layers.

---

### 14. REST vs. GraphQL vs. gRPC — when do you pick each? `★★☆` `2024–26 · Asked ~62/100 loops`
**Strong Answer:**
- **REST + OpenAPI:** Best default for public/partner APIs, HTTP caching, simple tooling, and webhook ecosystems.
- **GraphQL:** Useful when diverse web/mobile clients need flexible aggregation over rich relational graphs—requires persisted queries, depth/complexity limits, and DataLoader to prevent N+1 storms.
- **gRPC:** Ideal for internal service-to-service communication needing strict Protobuf contracts, low-latency binary serialization, and bidirectional streaming.

---

### 15. How do you structure CI/CD for independent Micro-Frontends and Microservices? `★★☆` `2024–26 · Asked ~62/100 loops`
**Strong Answer:**
- Path-filtered pipelines per service/MFE + contract tests (OpenAPI / Pact) before merge.
- Build once -> promote immutable signed artifacts (`dev -> staging -> canary prod -> 100% prod`).
- Automated rollback triggers tied to Datadog error-budget/latency SLOs rather than manual babysitting.
