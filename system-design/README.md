# Staff System Design Track & 45-Min Whiteboard Framework (`system-design/`)

> **Tracking:** `Version: v2027.1.6 | Year: 2027 (#Year-2027) | Last-Read: Unread | Status: [ ] Unread`
[Root README](../README.md) | [Month 4 Blueprints Folder](../staff-architect-forge/05-month4-staff-system-design/README.md)

## Table of Contents (All 10 Blueprints)
| # | Blueprint | Category | File |
|---|---|---|---|
| 0 | 45-Min Whiteboard Framework & Decision Matrix | Reference | *(Below)* |
| 1 | Multi-Tenant RAG & Prompt Platform (Fuel-ix) | Resume Anchor | [01-fuelix-multi-tenant-rag-platform.md](../staff-architect-forge/05-month4-staff-system-design/01-fuelix-multi-tenant-rag-platform.md) |
| 2 | Multi-Agent Production Log Triage (ADEPT) | Resume Anchor | [02-adept-multi-agent-log-triage.md](../staff-architect-forge/05-month4-staff-system-design/02-adept-multi-agent-log-triage.md) |
| 3 | Ephemeral K8s Developer Sandboxes (Alkami SDK) | Resume Anchor | [03-alkami-k8s-ephemeral-sandboxes.md](../staff-architect-forge/05-month4-staff-system-design/03-alkami-k8s-ephemeral-sandboxes.md) |
| 4 | Real-Time 70+ Lang Text & Voice Translation (TELUS) | Resume Anchor | [04-telus-realtime-text-voice-translation.md](../staff-architect-forge/05-month4-staff-system-design/04-telus-realtime-text-voice-translation.md) |
| 5 | Distributed Rate Limiter & API Gateway | Classic HLD | [05-distributed-rate-limiter-and-api-gateway.md](../staff-architect-forge/05-month4-staff-system-design/05-distributed-rate-limiter-and-api-gateway.md) |
| 6 | Idempotent Payment & Double-Entry Ledger | Fintech HLD | [06-idempotent-payment-and-ledger-system.md](../staff-architect-forge/05-month4-staff-system-design/06-idempotent-payment-and-ledger-system.md) |
| 7 | URL Shortener & ClickHouse Analytics | Scale HLD | [07-url-shortener-and-analytics-pipeline.md](../staff-architect-forge/05-month4-staff-system-design/07-url-shortener-and-analytics-pipeline.md) |
| 8 | Real-Time Notifications & Activity Feed | Scale HLD | [08-realtime-notifications-and-activity-feed.md](../staff-architect-forge/05-month4-staff-system-design/08-realtime-notifications-and-activity-feed.md) |
| 9 | Distributed Webhook Delivery & Job Scheduler | Fintech / n8n | [09-distributed-webhook-and-job-scheduler.md](../staff-architect-forge/05-month4-staff-system-design/09-distributed-webhook-and-job-scheduler.md) |
| 10 | Scalable Autocomplete & Hybrid Search | AI Search HLD | [10-scalable-autocomplete-and-hybrid-search.md](../staff-architect-forge/05-month4-staff-system-design/10-scalable-autocomplete-and-hybrid-search.md) |

---

## 45-Minute Staff Whiteboard Pacing
1. **0–5 min — Clarify & Scope:** Functional (top 3–4 flows), Non-functional (QPS, p95 latency, consistency vs availability, multi-tenancy/security), out-of-scope.
2. **5–10 min — Back-of-the-Envelope Math:** Avg vs Peak QPS ($2\times$–$5\times$ peak), storage over 5 years, bandwidth / vector RAM / LLM token cost per query.
3. **10–22 min — High-Level Architecture:** Draw clean boxes (Client -> Gateway -> Services -> Cache/Queue -> DB/Vector Store -> Observability), walk through happy-path write & read flows.
4. **22–38 min — Staff Deep Dives (Pick 2–3):** Bottlenecks, DB sharding/indexing, race conditions/idempotency, multi-tenant ACLs, RAG evals/reranking, or cost levers.
5. **38–45 min — Failure Modes & Observability:** Provider outage circuit breakers, DLQ replay, OTel traces/SLOs, graceful degradation.

## Quick Decision Matrix
| Need | Default Pick | Watch-Out / Scale Upgrade |
|---|---|---|
| Relational ACID + Ledger | PostgreSQL + PgBouncer | Partitioning + `FOR UPDATE SKIP LOCKED` |
| Flexible Schema / High-Write Docs | MongoDB (ESR Index) | Compound Shard Key (`{ tenantId, _id: "hashed" }`) |
| Caching / Rate Limit / Locks | Redis Cluster + Lua | TTL jitter + Singleflight (`SET NX`) against stampede |
| Async Jobs / Outbox | RabbitMQ / SQS + DLQ | Idempotent consumers (`processed_events`) |
| Analytics / Telemetry | ClickHouse | Never run heavy `GROUP BY` over OLTP Postgres |
| Hybrid Search + Vectors | `pgvector` + BM25 (< 10M) | Dedicated Qdrant/Milvus (> 20M vectors) |
