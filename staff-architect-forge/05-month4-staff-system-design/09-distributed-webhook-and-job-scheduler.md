# System Design 09 — Webhook Delivery & Distributed Job Scheduler

> **Tracking:** `Version: v2.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`

`★★★ Must-know` · `Asked ~76/100 (est.)` · `India: Mid-product · GCC · Service · AI-consult` · `Also: Dubai · EU · US`

**The prompt (as asked):** *"Design a webhook system like Razorpay's or Stripe's — we send
events to thousands of merchant URLs. Some are slow or dead. Also support delayed and cron jobs."*

> **Real interview moment:** Payment, SaaS and automation-platform loops love this. The
> trap they wait for: "One merchant's server is down for 6 hours. What happens to every
> other merchant's webhooks?" If you have no answer for noisy neighbours, the round is lost.

**Theory lives elsewhere:** outbox, DLQ, circuit breaker → [Microservices](../04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md).

## Picture it

Think of a Delhivery courier. Nobody home? He comes back tomorrow, then the day after.
After three tries the parcel goes back (RTO — return to origin). Webhooks work the same:
try, wait longer, retry, then park it in a **dead letter queue (DLQ)**. And one customer
who never opens the door must not hold up the whole route.

## Requirements

**Functional:**

- Merchants register URLs and event types; we deliver **at least once**, signed, retried
  for ~24–72 hours, with a per-attempt log (status, latency) and a **replay** button.
- Scheduler: run a job at time T (delayed) and on a cron (`0 2 * * *`).

**Non-functional:**

- One slow merchant must not delay others; p95 first attempt within **5 s** of the event.
- Safe: signed payloads, no SSRF (server-side request forgery) into our own network.

## Back-of-envelope (interview assumptions)

| Item | Assumption | Result |
| --- | --- | --- |
| Deliveries | 20M/day, burst 3K/s | ~230/s average |
| Healthy endpoint | ~300 ms response | 3K/s x 0.3 s = ~900 in flight |
| Slow endpoints | Hit 5 s timeout | 3K/s x 5 s = 15K in flight |
| Attempt logs | 20M x 1.3 tries x 1 KB | ~26 GB/day, 30 days hot |

Lesson: **slow endpoints, not volume, decide capacity** — timeouts beat adding pods.

## Architecture

```mermaid
flowchart TD
  subgraph VPC["Our VPC"]
    SVC["Domain services: payments, orders"] --> OB[("Postgres outbox")]
    OB --> DISP["Dispatcher: one delivery per endpoint"] --> DB[("Postgres: deliveries, attempts")]
    DISP --> Q["BullMQ queues on Redis"]
    CRON["Scheduler: cron and delayed jobs"] --> Q
    Q --> W["Delivery workers: sign, 5s timeout"]
    W --> RET["Delayed retry: backoff plus jitter"] --> Q
    W --> DLQ["DLQ plus replay UI"]
    W --> PX["Egress proxy: blocks private IPs"]
  end
  PX --> EP["Merchant endpoint on the internet"]
```

## Request flow

```mermaid
sequenceDiagram
  participant S as Payment Service
  participant D as Dispatcher
  participant Q as BullMQ
  participant W as Worker
  participant M as Merchant URL
  S->>D: payment.captured via outbox, event id evt_9
  D->>Q: One job per subscribed endpoint
  Q->>W: Job evt_9 for endpoint 17
  W->>M: POST with signature header, timeout 5s
  M-->>W: 503 Service Unavailable
  W->>Q: Re-queue with delay 30s plus jitter
  Q->>W: Retry attempt 2
  W->>M: POST same event id evt_9
  M-->>W: 200 OK
  W->>D: Mark delivered, log attempt
```

## Deep dive 1 — Retries: backoff, jitter, DLQ

The idea is simple: wait longer after each failure, plus a little randomness (jitter):
`delay = min(6 h, 30 s x 2^(attempt - 1))`, then add `random(0, delay / 2)`.

| Attempt | Base delay | With jitter (example) |
| --- | --- | --- |
| 1 | 30 s | 38 s |
| 6 | 16 min | 21 min |
| 10 | 4 h 16 min | 5 h 30 min |

- With the 6 h cap, ~13 attempts span about a day. **Jitter** stops 10K failed webhooks
  from retrying in the same second. Keep delays in BullMQ delayed jobs, never `sleep()`.

```mermaid
stateDiagram-v2
  [*] --> Pending
  Pending --> Delivered: 2xx reply
  Pending --> Retrying: timeout or 429 or 5xx
  Retrying --> Pending: after backoff delay
  Pending --> Failed: 400 or 401 or 404, no retry
  Retrying --> DLQ: max attempts reached
  DLQ --> Pending: merchant clicks replay
  Delivered --> [*]
```

> **Fun fact:** Stripe retries an undelivered live-mode webhook for up to three days with
> exponential backoff *(as of 2026)* — the same courier idea at global scale.

## Deep dive 2 — Noisy neighbour isolation

So what goes wrong? Merchant A's server hangs. Every worker waits 30 s on A, and
merchant B's webhooks queue up behind it. One bad customer hurts everyone.

- **Short timeouts:** 3 s connect, 5 s total. Merchant should reply 2xx fast, then process.
- **Per-endpoint cap** (~10 in flight, Redis counter); big merchants get their own queue.
- **Circuit breaker per endpoint:** after ~100 straight failures, pause it, send only
  occasional probes, and notify the merchant.

## Deep dive 3 — Signing and security

```js
import { createHmac, timingSafeEqual } from 'node:crypto';
const sign = (secret, ts, body) =>
  createHmac('sha256', secret).update(`${ts}.${body}`).digest('hex');
// Merchant side: verify signature and reject anything older than 5 minutes
function verify(secret, ts, body, sigHex) {
  if (Math.abs(Date.now() / 1000 - Number(ts)) > 300) return false;
  const a = Buffer.from(sign(secret, ts, body), 'hex');
  const b = Buffer.from(sigHex, 'hex');
  return a.length === b.length && timingSafeEqual(a, b);
}
```

- Header: `X-Signature: t=<ts>,v1=<hmac>`. Timestamp inside the signature stops **replay**; `timingSafeEqual` stops timing attacks.
- **SSRF guard:** resolve DNS, block private and metadata IPs (`10.0.0.0/8`, `127.0.0.1`,
  `169.254.169.254`), and send through an egress proxy so DNS tricks cannot bypass it.

## Deep dive 4 — The job scheduler

Two jobs in one: **delayed** ("send reminder at 6 PM") and **cron** ("every night at 2").

| Option | How | Good for |
| --- | --- | --- |
| BullMQ delayed / repeatable jobs | Redis sorted set by run time (a timing wheel works too) | Our stack, simple, fast |
| Postgres table + `SKIP LOCKED` | Poll `run_at <= now()`, no double pick | Durable, easy audit |
| SQS delay or EventBridge Scheduler | Managed AWS services | Less ops, AWS lock-in |

- Cron must run **once** even with 5 pods: use BullMQ repeatable jobs (one job id per
  schedule) or a leader lock in Redis/Postgres.
- Every job gets a **lease** (visibility timeout). If a worker dies, the lease expires and
  another worker picks the job — so handlers must be idempotent.
- **From my projects:** n8n in queue mode has this exact shape — webhook pods → BullMQ on
  Redis → worker pods → Postgres, with a global error workflow acting as the DLQ.

## Deep dive 5 — Ordering and duplicates on the receiver side

At-least-once means merchants **will** see duplicates and out-of-order events.

- Stable `event_id` to dedupe on, plus `created_at` or a version to ignore older states.
- Option: send **thin events** (id + type) and let the merchant fetch the latest object.
- **Kafka?** Only if strict per-merchant ordering or long replay is needed; BullMQ is enough.

## Failure modes and fixes

| What breaks | Effect | Fix |
| --- | --- | --- |
| Merchant endpoint hangs | Workers blocked | 5 s timeout, per-endpoint cap, breaker |
| Mass outage at a merchant | Retry storm later | Backoff + jitter, paused endpoint probes |
| Worker crashes mid-send | Event resent | Idempotent receivers on `event_id` |
| Webhook URL points inside VPC | SSRF | Egress proxy, IP blocklist after DNS |

## Say it in 2 minutes

> "Events come from services through an outbox, so nothing is lost. A dispatcher matches
> subscriptions and creates one delivery per endpoint, stored in Postgres and queued in
> BullMQ. Workers POST with an HMAC signature over timestamp plus body, 5-second timeout.
>
> Failures retry with backoff and jitter for a day or more, then go to a DLQ with replay.
> The real risk is noisy neighbours, so each endpoint gets a concurrency cap and a breaker.
>
> Delivery is at-least-once with event ids for dedupe; an egress proxy stops SSRF. The
> scheduler uses BullMQ delayed and repeatable jobs with leases — a stack I've run with n8n."

## Follow-up traps (the grill, easy to hard)

- **Basic:** *"Can you guarantee exactly-once?"* → No; at-least-once + `event_id` dedupe on
  the receiver gives exactly-once effect.
- **Why:** *"Why not retry with `setTimeout` in the worker?"* → A crash loses the retry and
  the worker sits idle; delayed jobs survive restarts.
- **Scale:** *"One merchant suddenly sends 10x events?"* → Own queue plus per-endpoint cap;
  scale workers on queue depth (KEDA or HPA on EKS).
- **Failure:** *"The Redis behind BullMQ dies?"* → Postgres deliveries table is the truth;
  re-enqueue pending rows. Turn on Redis AOF persistence.
- **Measure:** *"How do you know delivery is healthy?"* → First-attempt success rate,
  event-to-delivery p95, retries and DLQ count per endpoint, shown to merchants too.
