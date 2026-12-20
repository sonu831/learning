# System Design 07 — URL Shortener & Real-Time Click Analytics Pipeline `★★★` `2024–26 · Asked ~74/100 loops`

> **Tracking:** `Version: v1.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`
> **Recency & Weightage:** `Last 2–3 Years Only (2024–2026)` | `★★★` Core (`~70–92/100 loops`) · `★★☆` Frequent (`~40–65/100 loops`) · `★☆☆` Specialist (`~15–35/100 loops`)

> **Asked at:** MongoDB, Flipkart, EPAM, and classic Staff/Solutions Architect screens.

---

## 1. Requirements & Scale Math
- **Traffic:** 100M new URLs/month (~40 writes/sec); **100:1 read-to-write ratio** -> ~4,000 redirects/sec avg, ~15,000 RPS peak.
- **Storage (5 years):** $100\text{M} \times 12 \times 5 = 6\text{B}$ URLs. At ~500 bytes/record $\approx 3\text{ TB}$.
- **Latency SLO:** Redirect `< 20ms p95` globally.

---

## 2. Architecture

```mermaid
flowchart LR
  User --> CDN["CloudFront / Edge Redirect Cache"]
  CDN -->|Cache Miss| API["Redirect / Shorten Service"]
  API --> Redis["Redis Hot Cache (Top 20% URLs)"]
  Redis -->|Miss| DB[("Sharded Postgres / DynamoDB / MongoDB")]
  API -. Async Fire & Forget .-> Kafka["Kafka Click Events"]
  Kafka --> Flink["Stream Aggregator"] --> CH[("ClickHouse Analytics DB")]
```

---

## 3. Core Design Choices & Solutions
1. **Short Code Generation (7 chars Base62 = $62^7 \approx 3.5\text{ trillion}$ keys):**
   - *Avoid* hashing URL directly (collisions) or single auto-increment DB sequence (bottleneck + predictable enumeration).
   - **Solution:** Pre-generated **Key Generation Service (KGS)** handing out disjoint 10,000-ID ranges to app nodes (or Snowflake/ULID + Base62 + hash salt) -> zero DB coordination on writes!
2. **Sharding Strategy (MongoDB / Postgres):**
   - Shard by `short_code` hash so redirect lookups hit **1 shard** (`O(1)`). Keep a secondary index/lookup table for `user_id` -> `short_codes` for user dashboards.
3. **Read Scaling (`< 20ms`):**
   - Return `302 Found` (not `301`) when real-time click analytics are required so browsers don't bypass the server, *or* serve `301` at CDN edge with log shipping for max speed.
   - Protect DB against **Cache Penetration** (bot scanning random non-existent codes) using a **Bloom Filter** or caching negative `404` results with short 60s TTL.
4. **Decoupled Analytics:**
   - Never block `302` redirect on analytics DB writes. Emit click event asynchronously to Kafka -> batch-insert into **ClickHouse** for fast time-series/geo rollups.
