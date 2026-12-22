# System Design: The 45-Minute Framework

> **Tracking:** `Version: v3.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`

[Root README](../README.md) | [Blueprints folder](../staff-architect-forge/05-month4-staff-system-design/README.md)

**Why this chapter matters:** every lead or architect loop has one design round. In Indian service companies and GCCs it is often a client-style case ("a bank wants…"); in mid-size product firms it is a classic HLD (high-level design); in AI consultancies it is an agent or RAG design. Dubai, EU and US loops add compliance and cost on top.

**Read first (must-know):** §2 framework, §3 numbers, §6 question list · **Skip if short on time:** §7 outlines you have already practised.

---

## 1. How the design round runs in Indian loops

The idea is simple: the same 45 minutes, but each company type is listening for something different. Know who is in front of you.

| Company type | What the round looks like | What they really grade |
|---|---|---|
| Service (TCS, Infosys, Wipro, HCLTech, LTIMindtree) | Client case: "A bank wants to move loan processing to cloud and add a GenAI assistant." Architect panel; sometimes the client joins. | Can you gather requirements, pick cloud services, plan a migration, talk cost and risk — and face a client? |
| Digital-engineering mid-size (EPAM, Nagarro, Thoughtworks, Publicis Sapient) | Classic HLD plus a deep dive into your own project | Tradeoffs, clean boxes, failure handling, how you led |
| GCC (BFSI, retail) | Domain HLD: payments, notifications, KYC, rate limiter | Consistency, security, compliance, observability |
| Mid-size product / SaaS | Classic HLD at moderate scale: chat, booking, feed | Data model, APIs, bottlenecks, numbers |
| AI consultancy (Fractal, Tiger, Quantiphi) | "Design an agentic or RAG solution for a BFSI client" | Agent control, evals, guardrails, cost per task, human approval |

**Two flavours, two openings.** For a classic HLD, open with users, flows and scale. For a client case, open with the business goal, today's system, constraints (budget, team, regulation), then target design, a phased migration and risks. Same framework, different first five minutes.

> **Real interview moment:** candidates at service companies often report a client-style opener like "A mid-size bank wants to modernise its loan system and add an AI assistant — what would you propose?" The usual follow-up: "What will it cost per month, and how will you migrate without downtime?"

**Practical tip:** most rounds are on Excalidraw or draw.io over screen share. Practise drawing 8–10 boxes in under three minutes — slow drawing eats your deep-dive time.

## 2. The framework, minute by minute

```mermaid
flowchart TD
  subgraph Frame["Frame the problem - 15 min"]
    A["0-5 min: Clarify flows, scale, NFRs"] --> B["5-10 min: Numbers"]
    B --> C["10-15 min: APIs and data model"]
  end
  subgraph Build["Build the design - 23 min"]
    D["15-25 min: Block diagram plus one request flow"] --> E["25-38 min: 2-3 deep dives"]
  end
  subgraph Close["Close strong - 7 min"]
    F["38-43 min: Failures, security, cost"] --> G["43-45 min: Summary and next steps"]
  end
  C --> D
  E --> F
```

Every blueprint in this book follows this order: requirements → numbers → **architecture block diagram** → **request-flow sequence** → deep dives → failures → "Say it in 2 minutes" → follow-up grill.

| Minutes | Step | What you do | Say it |
|---|---|---|---|
| 0–5 | Clarify | 3–4 core flows, users, scale, NFRs (non-functional requirements), out of scope | "Before I draw, let me confirm the top flows and the scale." |
| 5–10 | Numbers | QPS, storage, bandwidth, tokens and cost if AI | "Let me do quick maths so the design fits the load." |
| 10–15 | APIs and data | 3–5 endpoints, main tables, keys, indexes | "These are the APIs; here is the main table and its key." |
| 15–25 | Architecture | Boxes, then trace one write and one read | "Let me walk one request end to end." |
| 25–38 | Deep dives | Pick 2–3: hot spot, consistency, isolation, agent control | "The hardest part here is X — let me go deep on it." |
| 38–43 | Failures | What breaks, how we detect it, how we degrade | "If Redis dies, this is what the user sees." |
| 43–45 | Summary | Recap, tradeoffs, what you'd do with more time | "In short: … Next I'd add …" |

**In short:** never draw before you clarify, never deep-dive before one full request flow, and always leave five minutes for failures.

## 3. Back-of-envelope cheat sheet

State your assumptions out loud. Interviewers grade the method, not the exact number.

**Traffic.** One day ≈ 86,400 s ≈ 10⁵ s. So **average QPS ≈ daily requests ÷ 10⁵**, and **peak ≈ 2–5× average**. Indian spikes are sharper: IRCTC Tatkal at 10 a.m., Big Billion Days, IPL final on a streaming app — plan for 10–50× on those.

- *Example:* 10M daily users × 20 reads = 2 × 10⁸/day ÷ 10⁵ = **2,000 QPS avg**, ~10K peak.

**Storage.** writes/day × size × retention × replicas.

- *Example:* 1M orders/day × 1 KB = 1 GB/day ≈ 365 GB/year ≈ **~1.1 TB with 3 replicas**.

**Bandwidth.** QPS × payload. 2,000 QPS × 50 KB = 100 MB/s — that is why images go to a CDN, not your API.

**Concurrency (Little's law).** In-flight requests = arrival rate × time each request takes. 12 QPS of LLM answers × 8 s each = ~100 open streams — the real sizing number for AI apps.

> **Fun fact:** Little's law is named after John Little, who published its proof in 1961. The same formula sizes a bank queue, a restaurant kitchen and your LLM streaming pods.

**Typical latencies** *(rough, for planning only)*:

| Operation | Rough time |
|---|---|
| Read from RAM | ~100 ns |
| Redis GET, same availability zone | ~0.5–1 ms |
| Postgres indexed read | ~1–5 ms |
| S3 GET, first byte | ~20–100 ms |
| Mumbai ↔ Singapore round trip | ~50–70 ms |
| Mumbai ↔ US East round trip | ~200–250 ms |
| LLM time to first token | ~0.3–2 s |
| LLM output speed | ~30–150 tokens/s |

**LLM tokens and cost.** 1 token ≈ 4 English characters ≈ 0.75 words. Hindi and other Indic scripts usually need several times more tokens per word — check with the provider's tokenizer.

- **Cost per request** = input tokens × input price + output tokens × output price.
- *Example (assumed $3 input / $15 output per 1M tokens):* a RAG answer with 4K in and 500 out = $0.012 + $0.0075 ≈ **$0.02**. At 100K requests/day ≈ $2,000/day — about ₹1.8 lakh at an assumed ₹88/$.
- **Embeddings:** 1536 dimensions × 4 bytes ≈ 6 KB per vector; 10M chunks ≈ 60 GB raw, ~1.5–2× with an HNSW index.

Prices change every few months — always say "assumed price" *(as of Dec 2026)*.

## 4. Default building blocks

Start with the boring default. Upgrade only when a number forces you. Most designs in this book are some version of this reference architecture — draw it first, then change only the boxes that matter for the question.

```mermaid
flowchart TD
  C["Client: web or mobile app"]
  subgraph Edge["Public edge"]
    CDN["CDN plus WAF: static files, edge cache, DDoS block"]
    GW["API gateway: auth, rate limit, routing"]
  end
  subgraph VPC["Private VPC - one region, multi-AZ"]
    S["Stateless services: Node.js on EKS"]
    R["Redis: cache, locks, counters"]
    DB["PostgreSQL: source of truth"]
    Q["Queue: BullMQ, SQS or Kafka"]
    W["Background workers: slow or retryable work"]
  end
  O["Observability: logs, metrics, traces"]
  C --> CDN --> GW --> S
  S --> R
  S --> DB
  S --> Q --> W --> DB
  S -.-> O
  W -.-> O
```

**Say the path out loud:** "Client hits the CDN, the gateway checks who you are and how fast you may call, stateless services read Redis first and Postgres for truth, anything slow goes on a queue to workers, and every hop sends traces to observability."

| Need | Default pick | Why | Upgrade when |
|---|---|---|---|
| Entry point | API gateway / ALB + WAF | Auth, rate limit, TLS in one place | Multi-region → global load balancer |
| Services | Node.js on EKS or ECS | Your stack; easy scaling | CPU-heavy work → worker pools or Go |
| Main database | PostgreSQL | ACID, joins, mature | Write limits → partition, then shard |
| Flexible documents | MongoDB | Schema changes often | Huge scale → shard on `tenantId` |
| Cache, locks, counters | Redis | Sub-ms, atomic Lua scripts | Hot keys → local cache + Redis Cluster |
| Background jobs | BullMQ / SQS / RabbitMQ | Retries, DLQ (dead-letter queue) | Event replay needed → Kafka |
| Event stream | Kafka (MSK) | Replay, many consumers, ordering per key | — |
| Text search | OpenSearch | BM25, filters, facets | — |
| Vectors | pgvector | Same DB as ACLs; simple ops | ~50M+ vectors → Qdrant or similar |
| Analytics | ClickHouse | Fast aggregations | Data lake → S3 + Athena |
| Files and media | S3 + CloudFront | Cheap, durable, CDN | — |
| Real-time push | WebSocket / SSE + Redis pub/sub | Simple fan-out | Millions of sockets → managed service |
| LLM access | LLM gateway | Routing, fallback, budgets, metering | — |
| Agents | `@langchain/langgraph` + `zod` | State graph, checkpoints, human approval | Cross-team agents → A2A |

## 5. How to talk about NFRs

Put a number on every non-functional requirement and name the mechanism. "Highly available" means nothing; "99.9%, multi-AZ, ~43 min downtime a month" means something.

| NFR | Say a number | Mechanism |
|---|---|---|
| Availability | 99.9% ≈ 43 min/month; 99.99% ≈ 4.3 min/month | Multi-AZ, health checks, no single point of failure |
| Latency | p95 < 200 ms for APIs; TTFT < 1.5 s for AI chat | Cache, indexes, async work, streaming |
| Consistency | Strong for money and seats; eventual for feeds and counts | Transactions, idempotency keys, outbox |
| Security | AuthN, AuthZ per tenant, encryption at rest and in transit | OIDC, RBAC, KMS, secrets manager, WAF |
| Compliance | Where data lives, who can see it, how long it stays | Region pinning, masking, audit logs, retention jobs |
| Cost | Cost per request or per tenant per month | Right-sizing, Spot, caching, model tiering |

**Compliance names to drop (only where they apply)** *(as of Dec 2026)*:

| Rule | Applies when | Design impact |
|---|---|---|
| DPDP Act 2023 + DPDP Rules 2025 (India) | Personal data of Indians | Consent, purpose limits, erasure, breach reporting |
| RBI payment data storage (2018) | Payment system data | Store payment data only in India |
| PCI DSS | Card data | Tokenise; keep card data out of your systems |
| GDPR (EU) | EU residents' data | EU region, data processing agreements, right to erasure |
| UAE PDPL; DIFC / ADGM rules | Dubai / Abu Dhabi clients | Check residency per free zone; keep data in-region |
| RBI FREE-AI report (2025), EU AI Act | AI in lending, credit, KYC | Explainability, human oversight, audit trail |

**Say it:** *"For NFRs I'm assuming 99.9% availability, p95 under 200 ms on reads, strong consistency for the payment path and eventual for notifications, data pinned to the Mumbai region for DPDP and RBI, and cost tracked per tenant."*

## 6. Most-asked HLD questions (2024–26 Indian loops)

Frequencies are estimates from public interview reports for 10–15 YOE lead/architect roles — a study-priority signal, not measured data.

| Question | ★ | Asked (est.) | Where asked | In this book |
|---|---|---|---|---|
| Rate limiter / API gateway | ★★★ | ~86/100 | All | [05 Rate limiter](../staff-architect-forge/05-month4-staff-system-design/05-distributed-rate-limiter-and-api-gateway.md) |
| Payment / wallet / ledger (UPI-like) | ★★★ | ~84/100 | GCC · Mid-product | [06 Payments ledger](../staff-architect-forge/05-month4-staff-system-design/06-idempotent-payment-and-ledger-system.md) |
| Enterprise RAG / knowledge assistant | ★★★ | ~80/100 | AI-consult · GCC · Service | [01 Fuel-ix RAG](../staff-architect-forge/05-month4-staff-system-design/01-fuelix-multi-tenant-rag-platform.md) |
| Notification system | ★★★ | ~80/100 | All | [08 Notifications](../staff-architect-forge/05-month4-staff-system-design/08-realtime-notifications-and-activity-feed.md) |
| Autocomplete / hybrid search | ★★★ | ~78/100 | Mid-product · AI-consult | [10 Search](../staff-architect-forge/05-month4-staff-system-design/10-scalable-autocomplete-and-hybrid-search.md) |
| Webhook delivery / job scheduler | ★★★ | ~76/100 | GCC · Mid-product | [09 Webhooks](../staff-architect-forge/05-month4-staff-system-design/09-distributed-webhook-and-job-scheduler.md) |
| Multi-agent system (ops, support, triage) | ★★★ | ~75/100 | AI-consult · GCC · Mid-product | [02 ADEPT agents](../staff-architect-forge/05-month4-staff-system-design/02-adept-multi-agent-log-triage.md) |
| Monolith to microservices (client case) | ★★★ | ~55/100 | Service · GCC | [Microservices chapter](../staff-architect-forge/04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md) |
| URL shortener | ★★★ | ~55/100 | Service · Mid-product | §7 outline |
| Agentic loan / KYC onboarding (BFSI) | ★★★ | ~55/100 | AI-consult · BFSI GCC | [11 Agentic BFSI](../staff-architect-forge/05-month4-staff-system-design/11-agentic-loan-kyc-automation-bfsi.md) |
| Chat app (WhatsApp-like) | ★★★ | ~50/100 | Mid-product · GCC | §7 outline |
| LLM gateway (multi-provider) | ★★★ | ~45/100 | AI-consult · GCC | §7 outline |
| Food delivery (Swiggy-like) | ★★☆ | ~45/100 | Mid-product · Service | §7 outline |
| Seat booking (BookMyShow / IRCTC) | ★★☆ | ~45/100 | Mid-product · Service | §7 outline |
| Ephemeral envs / internal dev platform | ★★☆ | ~45/100 | GCC · Mid-product | [03 K8s sandboxes](../staff-architect-forge/05-month4-staff-system-design/03-alkami-k8s-ephemeral-sandboxes.md) |
| E-commerce flash sale | ★★☆ | ~40/100 | Mid-product · GCC | §7 outline |
| File storage (Drive-like) | ★★☆ | ~30/100 | Mid-product | §7 outline |

## 7. Five-line outlines (no blueprint needed)

Each outline is enough for a 45-minute answer if you follow §2. Numbers are assumptions.

### URL shortener

`★★★ Must-know` · `Asked ~55/100 (est.)` · `India: Service · Mid-product`

- **Scope:** create short link, redirect, expiry, click counts. Reads ≫ writes (~100:1).
- **Key:** 7-char Base62 ≈ 3.5 trillion codes; pre-generate ranges per server (no collisions, no DB round trip).
- **Store:** Postgres or DynamoDB `code → url`; Redis cache for hot codes; 302 redirect if you need click counts.
- **Analytics:** click events to a queue → ClickHouse; never count clicks in the OLTP row.
- **Trap:** "custom alias already taken?" → unique constraint, return 409 Conflict. (Longer version: blueprint 07, repo only.)

### Chat app (WhatsApp-like)

`★★★ Must-know` · `Asked ~50/100 (est.)` · `India: Mid-product · GCC`

- **Scope:** 1:1 and group chat, delivered/read ticks, offline delivery, media.
- **Connections:** WebSocket gateways; Redis maps `userId → gateway node`.
- **Messages:** written once to Cassandra/ScyllaDB keyed by `(chatId, time)`; per-chat sequence numbers for ordering.
- **Offline:** undelivered messages wait in an inbox; push via FCM/APNs; client syncs from the last sequence it saw.
- **Trap:** "group of 1,000?" → fan-out on read for big groups, fan-out on write for small ones; media goes to S3 + CDN, only the link travels.

### Food delivery (Swiggy-like)

`★★☆ Should-know` · `Asked ~45/100 (est.)` · `India: Mid-product · Service`

- **Scope:** browse restaurants, place order, assign rider, live tracking, payment.
- **Order service:** Postgres with an order state machine (placed → accepted → picked → delivered); saga for payment and refund.
- **Location:** rider GPS every ~5 s into Redis GEO / geohash cells; assignment = nearest free riders in the cell plus ETA.
- **Tracking:** WebSocket or SSE to the customer; only the latest position is stored hot, history goes to cheap storage.
- **Trap:** "Friday 8 p.m. rush?" → queue orders per city, autoscale, show honest delivery times instead of failing.

### Seat booking (BookMyShow / IRCTC Tatkal)

`★★☆ Should-know` · `Asked ~45/100 (est.)` · `India: Mid-product · Service`

- **Scope:** show seats, hold seats for ~10 min, pay, confirm; no double booking ever.
- **Hold:** Redis `SET seat:<show>:<seat> userId NX EX 600`, or a row lock `SELECT … FOR UPDATE SKIP LOCKED` in Postgres.
- **Confirm:** payment success → one transaction marks seats booked; an idempotency key stops double charges.
- **Spike (Tatkal 10 a.m.):** virtual waiting room plus rate limit at the gateway; cache the seat map, lock only at selection.
- **Trap:** "payment succeeds after the hold expired?" → auto-refund flow, or extend the hold while payment is in progress.

### E-commerce flash sale

`★★☆ Should-know` · `Asked ~40/100 (est.)` · `India: Mid-product · GCC`

- **Scope:** 1,000 phones, 1M users at 12:00:00, no overselling.
- **Stock:** pre-load stock into Redis; atomic `DECR` (or a Lua script) decides who wins.
- **Orders:** winners go to a queue; workers create orders in Postgres; losers get "sold out" instantly.
- **Front door:** CDN for static pages, waiting room, per-user rate limit, bot checks.
- **Trap:** "Redis and DB disagree?" → Redis is the gate, DB is the truth; reconcile afterwards and release unpaid stock after a timeout.

### File storage (Drive-like)

`★★☆ Should-know` · `Asked ~30/100 (est.)` · `India: Mid-product`

- **Scope:** upload, download, share, versions, sync across devices.
- **Upload:** client splits into ~4–8 MB chunks; pre-signed S3 URLs, so bytes never pass through your API.
- **Metadata:** Postgres for files, folders, versions, sharing ACLs; content hash per chunk enables dedup.
- **Sync:** change log per user; clients pull changes since their last cursor; notify via WebSocket.
- **Trap:** "two devices edit offline?" → keep both as versions ("conflicted copy"); never silently overwrite.

### LLM gateway (multi-provider)

`★★★ Must-know` · `Asked ~45/100 (est.)` · `India: AI-consult · GCC`

- **Scope:** one API in front of Claude, OpenAI, Bedrock and others for every team.
- **Routing:** pick model by task tier and tenant policy; fallback provider on 429/5xx with a circuit breaker.
- **Budgets:** Redis token buckets per tenant and per key; soft alert at 80%, hard stop or downgrade at 100%.
- **Metering:** async usage event per call (tokens, cost, latency, model) → ClickHouse; PII redaction and audit logs in the middle.
- **Trap:** "fallback model gives different output?" → keep prompts per model, eval both in CI, and stream the same response shape.

## 8. Blueprints in this book

**Other chapters in this folder (Vol 3):**

| Chapter | What it covers |
|---|---|
| [02 — Architecture Styles & Design Patterns](./02-architecture-styles-and-design-patterns.md) | Layered, monolith vs microservices, event-driven, serverless, hexagonal, CQRS, SOLID, design patterns |
| [03 — Distributed Systems Building Blocks](./03-distributed-systems-building-blocks.md) | Consistent hashing, unique IDs, leader election, discovery, quorum, SLOs, Bloom filters |
| [04 — Most-Asked System Design Questions](./04-most-asked-system-design-questions.md) | How to tackle each common design question and the follow-ups that come |

**Full design blueprints:**

| # | Blueprint | Type | File |
|---|---|---|---|
| 01 | Multi-tenant RAG and prompt platform (Fuel-ix) | Profile anchor | [01-fuelix-multi-tenant-rag-platform.md](../staff-architect-forge/05-month4-staff-system-design/01-fuelix-multi-tenant-rag-platform.md) |
| 02 | Multi-agent log triage (ADEPT) | Profile anchor | [02-adept-multi-agent-log-triage.md](../staff-architect-forge/05-month4-staff-system-design/02-adept-multi-agent-log-triage.md) |
| 11 | Agentic loan and KYC automation (BFSI) | JD-aligned | [11-agentic-loan-kyc-automation-bfsi.md](../staff-architect-forge/05-month4-staff-system-design/11-agentic-loan-kyc-automation-bfsi.md) |
| 03 | Ephemeral K8s environments (Alkami SDK) | Profile anchor | [03-alkami-k8s-ephemeral-sandboxes.md](../staff-architect-forge/05-month4-staff-system-design/03-alkami-k8s-ephemeral-sandboxes.md) |
| 05 | Distributed rate limiter and API gateway | Classic | [05-distributed-rate-limiter-and-api-gateway.md](../staff-architect-forge/05-month4-staff-system-design/05-distributed-rate-limiter-and-api-gateway.md) |
| 06 | Idempotent payments and double-entry ledger | Fintech | [06-idempotent-payment-and-ledger-system.md](../staff-architect-forge/05-month4-staff-system-design/06-idempotent-payment-and-ledger-system.md) |
| 08 | Real-time notifications and activity feed | Classic | [08-realtime-notifications-and-activity-feed.md](../staff-architect-forge/05-month4-staff-system-design/08-realtime-notifications-and-activity-feed.md) |
| 09 | Webhook delivery and job scheduler | Fintech | [09-distributed-webhook-and-job-scheduler.md](../staff-architect-forge/05-month4-staff-system-design/09-distributed-webhook-and-job-scheduler.md) |
| 10 | Autocomplete and hybrid search | AI search | [10-scalable-autocomplete-and-hybrid-search.md](../staff-architect-forge/05-month4-staff-system-design/10-scalable-autocomplete-and-hybrid-search.md) |
| 04 | Real-time text and voice translation (TELUS) | Repo only | [04-telus-realtime-text-voice-translation.md](../staff-architect-forge/05-month4-staff-system-design/04-telus-realtime-text-voice-translation.md) |
| 07 | URL shortener and analytics pipeline | Repo only | [07-url-shortener-and-analytics-pipeline.md](../staff-architect-forge/05-month4-staff-system-design/07-url-shortener-and-analytics-pipeline.md) |
