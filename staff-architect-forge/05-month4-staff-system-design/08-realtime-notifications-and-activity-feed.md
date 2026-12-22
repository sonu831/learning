# System Design 08 — Real-Time Notifications & Activity Feed

> **Tracking:** `Version: v3.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`

`★★★ Must-know` · `Asked ~80/100 (est.)` · `India: Mid-product · GCC · Service` · `Also: Dubai · EU · US`

**The prompt (as asked):** *"Design a notification service that sends push, SMS, email and
in-app alerts. OTPs must be instant; marketing can wait. Also show an activity feed."*

> **Real interview moment:** Food-delivery, e-commerce and SaaS GCC loops ask this a lot.
> The follow-up candidates report most: "A promo blast to 5M users is running right now —
> how does a login OTP still arrive in 2 seconds?" (Answer: priority lanes, Deep dive 1.)

**Theory lives elsewhere:** queues, DLQ, circuit breaker → [Microservices](../04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md); Redis → [Databases and Caching](../03-month2-lld-react-python-db/05-db-mongo-postgres-coding-drills.md).

## Picture it

Think of Zomato. "Your rider is 2 minutes away" must reach you **now**. "50% off on
biryani tonight" can come any time — and should not come at 2 AM.

So build a post office with an **express counter** and a **bulk counter** — the express
line never waits behind bulk sacks. That one idea solves half the design.

## Requirements

**Functional:**

- Channels: in-app (bell + inbox), push (FCM for Android, APNs for iOS), SMS, email, Slack.
- Producers send an event (`ORDER_OUT_FOR_DELIVERY`); we pick template, channel, language.
- User preferences: opt-out per channel and type, quiet hours, frequency caps.
- Unread count, delivery status; activity feed ("people you follow did X"), newest first.

**Non-functional:**

- Critical (OTP, fraud alert): delivered to provider in **< 2 s p95**.
- No duplicates the user can notice; no lost critical messages.
- India rules: respect DND (Do Not Disturb) and DLT templates for SMS.

> **Fun fact:** Since 2021, every commercial SMS in India must match a template registered
> on TRAI's DLT platform (a blockchain-based registry). Unregistered texts are blocked.

## Back-of-envelope (interview assumptions)

| Item | Assumption | Result |
| --- | --- | --- |
| Users | 10M total, 3M daily active | — |
| Notifications | 50M/day, flash-sale or alert spike | ~600/s avg, ~5K/s spike |
| Live connections | ~1M users online at peak | ~25–50 gateway pods at 20–40K each |
| Feed fan-out | 500 posts/s x 200 followers avg | 100K feed inserts/s |
| Feed cache | 3M active users x 200 ids x ~40 B | ~24 GB in Redis |

So the feed's write volume is the scary number, not the notifications.

## Architecture

```mermaid
flowchart TD
  subgraph Platform["Notification platform - our VPC"]
    API["Notification API: save inbox, pick lane"] --> DB[("MongoDB: inbox and status")]
    API --> Q1["RabbitMQ critical lane: OTP, fraud"]
    API --> Q2["RabbitMQ bulk lane: promos"]
    Q1 --> RT["Router workers: prefs, dedup, template"]
    Q2 --> RT
    RT --> PREF[("Redis: prefs cache, dedup keys")]
    RT --> PS["Redis Pub/Sub: live nudge"] --> SSE["SSE gateway pods: bell updates"]
    RT --> CH["Channel workers: push, SMS, email"] --> DLQ["DLQ after max retries"]
  end
  P["Producers: order, auth, AI triage alerts"] --> API
  CH --> EXT["Providers: FCM, APNs, SMS, SES"]
```

## Request flow

```mermaid
sequenceDiagram
  participant O as Order Service
  participant N as Notification API
  participant Q as RabbitMQ
  participant R as Router Worker
  participant G as SSE Gateway
  participant B as Browser
  participant F as FCM
  O->>N: event OUT_FOR_DELIVERY, user 42, dedupKey order9-ofd
  N->>N: Save to inbox, unread count plus 1
  N->>Q: Publish to critical queue
  Q->>R: Deliver message
  R->>R: Check prefs, quiet hours, dedup key in Redis
  R->>G: Redis publish user 42 channel
  G-->>B: SSE event, bell count updates
  R->>F: Push via channel worker
  F-->>R: Accepted, message id stored
```

## Deep dive 1 — Priority lanes (bulkhead)

So what goes wrong with one queue? A 5M-user marketing blast sits in front of an OTP.
The OTP arrives after 10 minutes and login fails.

- Separate **queues and worker pools** per priority: `critical`, `standard`, `bulk`.
- Bulk workers have a hard concurrency cap; critical workers (OTPs, P1 alerts from a log
  triage agent like ADEPT) are always warm, with a < 2 s target.
- Big campaigns are **pre-split into batches** and scheduled, not dumped at once.

## Deep dive 2 — In-app real time: SSE vs WebSocket vs polling

| Option | Direction | Good | Watch out |
| --- | --- | --- | --- |
| Short polling | Client asks every N s | Simplest | Wasteful, slow |
| Long polling | Server holds request | Works everywhere | Reconnect churn |
| SSE (Server-Sent Events) | Server to client | Plain HTTP, auto-reconnect | One-way only |
| WebSocket | Both ways | Chat, live collab | Sticky, more infra |

**My pick: SSE over HTTP/2.** A bell icon only needs server-to-client. SSE reconnects by itself and
resends `Last-Event-ID`, so we replay missed events from the inbox.

**Which pod holds user 42?** Each SSE pod subscribes to Redis Pub/Sub channels for its
connected users. The router publishes to `user:42`; whichever pod has that user pushes it.
Pub/Sub is fire-and-forget — fine, because the **inbox in MongoDB is the source of truth**.

## Deep dive 3 — Activity feed: fan-out on write vs read

Think of newspapers. **Fan-out on write** = the paper boy drops a copy at every house each
morning. **Fan-out on read** = you walk to the newsstand and pick it up when you want.

| Approach | Write cost | Read cost | Best for |
| --- | --- | --- | --- |
| Fan-out on write | One insert per follower | One Redis read | Normal users |
| Fan-out on read | One insert | Merge many lists | Celebrities, brands |
| Hybrid | Push for normal, pull for big | Merge few lists | Real systems |

```mermaid
flowchart TD
  P["New post"] --> Q{"Author has over 5K followers?"}
  Q -->|"no"| W["Push post id into each follower feed (Redis)"]
  Q -->|"yes"| S["Store once in author post list"]
  R["User opens feed"] --> M["Read own Redis feed"]
  M --> X["Merge latest posts of followed big accounts"]
  X --> O["Sorted feed page"]
```

- On write: push `post_id` into each follower's Redis sorted set `feed:<userId>`
  (score = timestamp), trim to latest 200.
- Accounts above ~5K followers (and system-wide announcements) skip fan-out; merged at read.
- Only fan out to **active users** (last 30 days); rebuild cold users' feeds on login.

## Deep dive 4 — Preferences, dedup and frequency caps

- **Preferences** live in Postgres or MongoDB, cached in Redis (read on every message).
- **Dedup:** router does Redis `SET dedupKey NX EX 86400`; key exists → drop (no double SMS).
- **Frequency cap:** "max 3 promos per user per day" — a Redis counter with daily TTL.
- **Quiet hours:** bulk messages in 10 PM–8 AM are delayed, not dropped. Critical ignore it.

## Deep dive 5 — Delivery, retries and provider failover

- At-least-once inside our system; dedup keys make it look exactly-once to users.
- Retries with exponential backoff and jitter; after N tries → **DLQ** + alert + replay tool.
- One adapter per channel (strategy pattern), each with a **circuit breaker** and a backup
  vendor (for example SendGrid → SES for email).
- Store provider message ids; delivery receipts (DLRs for SMS, FCM responses) update status.
- **RabbitMQ or Kafka?** RabbitMQ fits routing and priorities; Kafka for many consumers or replay.

## Failure modes and fixes

| What breaks | Effect | Fix |
| --- | --- | --- |
| Marketing blast | OTP delayed | Separate critical lane and workers |
| SSE pod dies | Users miss live events | Auto-reconnect plus replay from inbox |
| Producer retries | Duplicate SMS | `dedupKey` with Redis `SET NX` |
| SMS vendor outage | Messages stuck | Circuit breaker, backup vendor, DLQ |
| Celebrity post | Millions of writes | Hybrid fan-out, pull for big accounts |

## Say it in 2 minutes

> "I'd split the system into ingest, route and deliver. Producers call one Notification API
> with an event and a dedup key. I save it to the user's inbox in MongoDB first — that is the
> source of truth — then publish to RabbitMQ.
>
> The key decision is priority lanes: critical, standard and bulk get separate queues and
> worker pools, so a marketing blast can never delay an OTP. Router workers check preferences,
> quiet hours, frequency caps and dedup in Redis, render the template, and hand off to channel
> workers for push, SMS and email, each with retries, a DLQ and a backup vendor.
>
> For the bell I use SSE, since it is one-way; Redis Pub/Sub finds the user's pod, and on
> reconnect we replay from the inbox. The feed uses hybrid fan-out: push for normal users,
> pull for huge accounts. In short: separate lanes, inbox as truth, SSE, hybrid fan-out."

## Follow-up traps (the grill, easy to hard)

- **Basic:** *"Why SSE and not WebSocket?"* → We push one way only; SSE is plain HTTP, works
  behind any load balancer and reconnects with `Last-Event-ID` for free.
- **Why:** *"Redis Pub/Sub can lose messages — problem?"* → No; it is only the live nudge.
  The inbox is durable and the client re-syncs on reconnect.
- **Why:** *"Exactly-once SMS?"* → Not possible with outside vendors; at-least-once plus
  dedup keys keeps duplicates rare.
- **Scale:** *"1M live connections?"* → ~20–40K per Node.js pod, so 25–50 pods; heartbeat
  every 30 s; raise load balancer idle timeouts.
- **Failure:** *"SMS vendor dies during an OTP peak?"* → Breaker trips, backup vendor takes
  over; the critical queue keeps flowing.
- **Measure:** *"How do you know it works?"* → Event-to-provider p95 for critical, delivery
  rate per channel, DLQ depth, and opt-out rate after each campaign.
