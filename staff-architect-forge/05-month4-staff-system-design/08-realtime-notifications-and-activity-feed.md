# System Design 08 — Real-Time Notifications & Activity Feed Platform `★★★` `2024–26 · Asked ~80/100 loops`

> **Tracking:** `Version: v1.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`
> **Recency & Weightage:** `Last 2–3 Years Only (2024–2026)` | `★★★` Core (`~70–92/100 loops`) · `★★☆` Frequent (`~40–65/100 loops`) · `★☆☆` Specialist (`~15–35/100 loops`)

> **Asked at:** Atlassian, Swiggy, LinkedIn/Microsoft India, and SaaS Product interviews.

---

## 1. Requirements & Scale Math
- **Channels:** In-app real-time bell (SSE/WebSockets), Email, Push (FCM/APNs), SMS, Slack.
- **Scale:** 10M users, 50M notifications/day (~600/sec avg, 5K/sec spike on breaking alerts or flash sales).
- **Guarantees:** User preference opt-outs, per-channel rate/frequency capping, priority separation (OTPs must never wait behind marketing digests).

---

## 2. Architecture

```mermaid
flowchart LR
  Producers["Order / Auth / AI Triage Services"] --> API["Notification Ingestion API"]
  API --> Prefs["Preference & Dedup Service (Postgres + Redis)"]
  Prefs --> QHigh["Priority Queue: Critical (OTP/Alert)"]
  Prefs --> QBulk["Priority Queue: Standard/Digest"]
  QHigh & QBulk --> Workers["Channel Workers (Strategy Pattern + Circuit Breaker)"]
  Workers --> InApp["Redis Pub/Sub -> SSE/WS Gateway"]
  Workers --> Ext["SES / Twilio / FCM / Slack"]
  Workers -. Fail after N retries .-> DLQ["Dead-Letter Queue + Alert"]
```

---

## 3. Core Design Choices & Solutions
1. **Priority Lane Isolation (Bulkhead Pattern):**
   - Separate queues/worker pools for `CRITICAL` (OTPs, P1 ADEPT alerts — `< 2s` SLA) vs `BULK` (weekly summaries). A marketing blast can never starve login OTPs.
2. **In-App Real-Time Delivery (SSE vs WebSockets):**
   - Server-to-client notifications are unidirectional -> **SSE (Server-Sent Events)** over HTTP/2 is simpler than WebSockets, auto-reconnects natively with `Last-Event-ID`, and works cleanly with standard load balancers.
   - Use **Redis Pub/Sub** (or Kafka) to route an event to whichever gateway pod holds `user_id`'s active SSE connection.
3. **Activity Feed (Fanout-on-Write vs Fanout-on-Read):**
   - *Normal users (< 5K followers):* **Fanout-on-write** — push event ID into each follower's Redis sorted set (`feed:<user_id>`) for `O(1)` reads.
   - *Celebrities / System-wide announcements:* **Fanout-on-read** — merge at query time to avoid writing millions of Redis keys on a single post.
4. **Provider Resilience:**
   - Wrap SES/Twilio/FCM behind a **Circuit Breaker** + automatic secondary provider failover (e.g., SendGrid -> SES) + DLQ replay tooling.
