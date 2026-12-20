# System Design 09 — Distributed Webhook Delivery & Job Scheduler `★★★` `2024–26 · Asked ~76/100 loops`

> **Tracking:** `Version: v1.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`
> **Recency & Weightage:** `Last 2–3 Years Only (2024–2026)` | `★★★` Core (`~70–92/100 loops`) · `★★☆` Frequent (`~40–65/100 loops`) · `★☆☆` Specialist (`~15–35/100 loops`)

> **Asked at:** Razorpay, Stripe, n8n/Workflow SaaS, and Solutions Architect interviews.

---

## 1. Requirements & Scale Math
- **Functional:** Reliable outbound webhook delivery (`at-least-once` with HMAC signature), cron & delayed jobs, exponential backoff retries, per-endpoint circuit breaking so 1 dead customer server doesn't clog the global queue.
- **Scale:** 20M deliveries/day (~230/sec avg, 3,000/sec burst).

---

## 2. Architecture

```mermaid
flowchart LR
  Svc["Domain Event / Cron Trigger"] --> Store[("Postgres Jobs / Outbox (Sharded by tenant)")]
  Store --> Poller["Time-Wheel / Redis ZSET Delay Scheduler"]
  Poller --> DispatchQ["Per-Tier / Fair-Share RabbitMQ/SQS"]
  DispatchQ --> Workers["Webhook Delivery Workers (HMAC-SHA256 + Timeout 5s)"]
  Workers -->|2xx| Done["Mark Delivered"]
  Workers -->|429/5xx/Timeout| Retry["Backoff + Jitter -> Delay ZSET"]
  Workers -->|Dead Endpoint| CB["Per-Endpoint Circuit Breaker + DLQ"]
```

---

## 3. Core Design Choices & Solutions
1. **Noisy-Neighbor Isolation (Crucial Webhook Trap!):**
   - If Merchant A's webhook endpoint hangs for 30s and times out, a shared worker pool fills up and delays Merchant B's webhooks.
   - **Solution:** Enforce strict **5s connect/read timeouts**, use **fair-share per-tenant virtual queues / concurrency caps**, and trip a **per-endpoint Circuit Breaker** (auto-pause after 100 consecutive failures + notify tenant).
2. **Delayed Retry Scheduling:**
   - Store next retry timestamp (`now + min(max, base * 2^attempt) + jitter`) in a partitioned **Redis Sorted Set (`ZSET`)** or Postgres time-partitioned table (`SKIP LOCKED`) rather than `sleep()` inside workers.
   - Note for `n8n` Production: Run **Queue Mode** (Webhook receiver pods + Redis BullMQ + horizontal worker pods + Postgres + Global Error Workflow -> DLQ).
3. **Security (SSRF & Verification):**
   - Sign every payload with `X-Signature: t=<ts>,v1=HMAC_SHA256(secret, ts + "." + body)` to prevent replay/spoofing.
   - Validate outbound webhook URLs against **private CIDR blocks** (`10.0.0.0/8`, `127.0.0.1`, `169.254.169.254`) via DNS-pinned HTTP proxy to prevent **SSRF**!
