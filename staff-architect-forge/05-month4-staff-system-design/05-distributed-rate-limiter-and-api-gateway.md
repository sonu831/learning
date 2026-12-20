# System Design 05 — Distributed Rate Limiter & API Gateway `★★★` `2024–26 · Asked ~86/100 loops`

> **Tracking:** `Version: v1.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`
> **Recency & Weightage:** `Last 2–3 Years Only (2024–2026)` | `★★★` Core (`~70–92/100 loops`) · `★★☆` Frequent (`~40–65/100 loops`) · `★☆☆` Specialist (`~15–35/100 loops`)

> **Asked at:** Atlassian, Razorpay, MongoDB, Kong/Envoy SaaS, and LLM Gateway roles.

---

## 1. Requirements & Scale Math
- **Functional:** Rate-limit by IP, `tenant_id`, API key, or LLM token cost (`tokens/min`); support burst traffic; return `429 Too Many Requests` + `X-RateLimit-Remaining` + `Retry-After`.
- **Non-Functional:** **< 2ms overhead p99** at gateway, **100K+ RPS**, fail-open vs fail-closed configurable by endpoint (fail-open for read search, fail-closed for auth/LLM spend).

---

## 2. Architecture

```mermaid
flowchart LR
  Client --> Edge["Cloudflare / WAF (L7 DDoS)"]
  Edge --> GW["API Gateway Pods (Local L1 Cache + Token Rules)"]
  GW -->|Atomic Lua Script| Redis["Redis Cluster (Sharded by tenant_id/key)"]
  GW -->|Allow| Upstream["Microservices / LLM Gateway"]
```

---

## 3. Core Design Choices & Solutions
1. **Algorithm Choice:**
   - **Token Bucket** (best for APIs needing short bursts + sustained cap).
   - **Sliding Window Counter** (approximates sliding log with just 2 Redis keys `prev_window` and `curr_window`, `O(1)` memory vs `O(N)` sorted set!).
2. **Atomicity (Preventing Race Conditions):**
   - Never do `GET` -> compute -> `SET` in app code (race condition under concurrent pods!).
   - Execute a single **Redis Lua script** (runs atomically on Redis single-threaded event loop) to read tokens, refill by `(now - last_ts) * rate`, decrement, and set TTL.
3. **LLM Token-Cost Rate Limiting:**
   - Estimate input+max_output tokens pre-request (reservation), then reconcile actual `usage.total_tokens` post-response!
4. **Redis Outage / Hot Key:**
   - Shard Redis by hash `{tenant_id}`. If Redis is unreachable, fall back to **in-memory local token bucket** per gateway pod (`limit / num_pods`) so the site stays protected without dropping all traffic.
