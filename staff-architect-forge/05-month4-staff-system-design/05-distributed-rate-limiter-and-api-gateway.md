# System Design 05 — Distributed Rate Limiter & API Gateway

> **Tracking:** `Version: v3.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`

`★★★ Must-know` · `Asked ~86/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**The prompt (as asked):** *"Design a rate limiter for our public APIs. Each tenant gets a quota, bursts should be allowed, and it must work across many gateway pods."*

> **Real interview moment:** In Indian product and GCC HLD rounds this often comes as
> "Design an API gateway" or "limit LLM spend per tenant". Once you say "token bucket in
> Redis", the next question is almost always: "And what if Redis goes down?"

**Theory lives elsewhere:** gateway, BFF, circuit breaker → [Microservices](../04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md);
Redis basics → [Databases and Caching](../03-month2-lld-react-python-db/05-db-mongo-postgres-coding-drills.md).

## Picture it

Think of IRCTC Tatkal at 10 AM. Lakhs of people and bots hit "Book" in the same second.
Let everyone through and the database falls over. So a gatekeeper gives each user a few
"tokens" that refill slowly — use them up and you wait. That gatekeeper is the rate
limiter; the counter where it sits is the API gateway.

> **Fun fact:** GitHub's REST API gives a logged-in user 5,000 requests per hour, but an
> anonymous caller only 60 per hour *(as of 2026)* — a rate limiter you meet every day.

## Requirements

**Functional:**

- Limit by API key, tenant, user, IP and route (for example, 100 req/min on `/payments`).
- Allow short bursts, then hold a steady rate.
- On reject: `429 Too Many Requests` with `Retry-After` and `X-RateLimit-Remaining`.
- For AI APIs: limit by **LLM tokens per minute**, not only requests.

**Non-functional:**

- Adds **< 2 ms at p99** to each request. The limiter must never be the slow part.
- Correct across **N gateway pods** (global limit); if Redis is down, act **per route**.

## Back-of-envelope (interview assumptions)

| Item | Assumption | Result |
| --- | --- | --- |
| Peak traffic | Mid-size SaaS / fintech, sale-day spike | 100K+ req/s at gateway |
| Limiter calls | 1 Redis call per request | 100K+ Redis ops/s |
| Redis capacity | ~80–100K simple ops/s per primary (rule of thumb) | 4-shard cluster gives headroom |
| Active keys | 1M keys x ~100 bytes | ~100 MB RAM — tiny |
| Latency | Same-AZ Redis round trip ~0.3–1 ms | Fits the 2 ms budget |

## Architecture

```mermaid
flowchart TD
  C["Client or partner app"] --> W["CDN plus WAF: block IP-level DDoS"]
  subgraph VPC["Private VPC"]
    LB["Load balancer (ALB)"] --> GW["Gateway pods: auth, limit check, route"]
    GW --> RC["Rules cache in pod: refresh 30s"] --> PG[("Postgres: limit rules per plan")]
    GW --> R[("Redis Cluster: token buckets per tenant key")]
    GW --> UP["Upstream microservices"]
    GW --> LLM["LLM gateway: token budgets"]
  end
  W --> LB
  GW -.-> M["Metrics: 429 rate, Redis latency"]
```

## Request flow

```mermaid
sequenceDiagram
  participant C as Client
  participant G as Gateway Pod
  participant R as Redis
  participant S as Upstream Service
  C->>G: POST /payments with API key
  G->>G: Auth, resolve tenant, look up rule from cache
  G->>R: EVALSHA token bucket script (key, cost 1)
  R-->>G: allowed 1, remaining 42
  alt allowed
    G->>S: Forward request
    S-->>G: 200 OK
    G-->>C: 200 plus RateLimit headers
  else limited
    G-->>C: 429 with Retry-After 3
  end
```

## Deep dive 1 — Which algorithm?

| Algorithm | How it works | Good | Weak spot |
| --- | --- | --- | --- |
| Fixed window | Counter per minute | Dead simple | 2x burst at window edge |
| Sliding log | Store every timestamp (ZSET) | Exact | Memory O(requests) |
| Sliding window counter | Weighted prev + current window | O(1), smooth | Approximate |
| Token bucket | Tokens refill at rate r, cap b | Bursts plus steady rate | Two numbers to tune |
| Leaky bucket | Queue drains at fixed rate | Smooth output | Adds waiting, not rejection |

**My default: token bucket.** APIs need bursts (a mobile app opening fires 5 calls),
and capacity `b` plus refill `r` map directly to a plan: "burst 20, 5 per second".

```mermaid
flowchart TD
  A["Request arrives"] --> B["Refill: add rate x seconds since last call"]
  B --> C["Cap tokens at bucket size"]
  C --> D{"Enough tokens for this request?"}
  D -->|"yes"| E["Take tokens and allow"]
  D -->|"no"| F["Reject with 429 and Retry-After"]
```

**Sliding window counter, worked example:** limit 100/min; last minute had 80, this minute
has 30, and we are 25% in. Estimate = `80 x 0.75 + 30 = 90` < 100, so allow.

## Deep dive 2 — Atomic check in Redis

So what goes wrong with `GET` then `SET` from Node.js? Two pods read "1 token left"
at the same time, both allow, and the limit leaks. The fix is to do read, refill,
decrement and write in **one Lua script** — Redis runs a script without interleaving.

```lua
-- KEYS[1] = bucket key, ARGV = capacity, refillPerSec, cost
local cap, rate, cost = tonumber(ARGV[1]), tonumber(ARGV[2]), tonumber(ARGV[3])
local t = redis.call('TIME')                       -- Redis clock, not pod clock
local now = t[1] * 1000 + math.floor(t[2] / 1000)
local b = redis.call('HMGET', KEYS[1], 'tokens', 'ts')
local tokens = tonumber(b[1]) or cap
local ts = tonumber(b[2]) or now
tokens = math.min(cap, tokens + (now - ts) / 1000 * rate)
local ok = 0
if tokens >= cost then tokens = tokens - cost; ok = 1 end
redis.call('HSET', KEYS[1], 'tokens', tokens, 'ts', now)
redis.call('PEXPIRE', KEYS[1], math.ceil(cap / rate * 1000) + 1000)
return { ok, math.floor(tokens) }
```

- Key `rl:{tenant42}:payments` — `{…}` pins it to one cluster slot. `EVALSHA` = one round trip.

## Deep dive 3 — Local, central, or both?

| Option | Accuracy | Latency | Use when |
| --- | --- | --- | --- |
| Local in-pod only | Limit x N pods (wrong) | ~0 ms | Rough DDoS guard only |
| Central Redis | Exact | +0.5–1 ms | Paid quotas, billing |
| Hybrid (pod grabs 10 tokens at once) | Near-exact | ~0 ms most calls | Very high RPS keys |

**Redis down — fail open or closed?** Decide per route, not globally:

- Read APIs, search: **fail open** with a local per-pod bucket (`limit / pods`).
- Login, OTP, payments, LLM spend: **fail closed** — abuse here costs real money.

## Deep dive 4 — Limiting LLM token spend

For AI APIs one request can cost 200 tokens or 20,000. Count tokens, not requests.

1. **Reserve** before the call: estimated input tokens + `max_tokens` from the request.
2. Call the model; read real `usage` from the response.
3. **Reconcile**: refund unused tokens. Monthly **budgets** for billing live in Postgres.

## Deep dive 5 — What else the gateway does

Gateway jobs, in order: TLS end → auth (JWT or API key) → rate limit → routing →
size limits → correlation ID → metrics. Keep business logic out of it.

**Build or buy?** AWS API Gateway (usage plans), Kong, Envoy and NGINX all have limiters.
Buy for routing and auth; build a **custom Redis limiter** only for tenant plans and LLM budgets.

## Failure modes and fixes

| What breaks | Effect | Fix |
| --- | --- | --- |
| Redis primary fails | Limit checks error out | Replica failover; per-route fail-open or closed |
| Hot key (one big tenant) | One shard overloaded | Hybrid local batching; split key by route |
| Retry storm after 429s | Traffic doubles | `Retry-After` header; clients back off with jitter |

## Say it in 2 minutes

> "I would put the limiter inside the API gateway, after authentication, so I know the
> tenant and plan. For the algorithm I'd use a token bucket, because APIs need short
> bursts but a steady average — capacity and refill rate map neatly to pricing plans.
>
> State lives in Redis Cluster, keyed by tenant and route. The check is one Lua script —
> refill, compare, decrement — atomic across all pods, one round trip, under a millisecond.
>
> Rules sit in Postgres and are cached in each pod. On reject we send 429 with Retry-After.
> If Redis is down, search fails open with a local bucket; login, payments and LLM calls
> fail closed. For AI APIs I limit tokens, not requests — reserve before, reconcile after.
> In short: token bucket, atomic in Redis, per-route failure policy."

## Follow-up traps (the grill, easy to hard)

- **Basic:** *"Token bucket vs sliding window?"* → Token bucket allows controlled bursts;
  sliding window gives a smoother hard cap. Both are O(1) in Redis.
- **Why:** *"Why Lua and not MULTI/EXEC?"* → MULTI cannot branch on a value read inside
  the transaction; Lua reads, decides and writes atomically.
- **Why:** *"Why not counters in each pod's memory?"* → 10 pods give the tenant 10x the
  limit, and it changes every time HPA scales the pods.
- **Scale:** *"One tenant sends 20K req/s to one key?"* → Hot shard. Pods grab tokens in
  batches (hybrid), or split the key by route.
- **Failure:** *"Redis primary dies mid-sale?"* → Replica takes over in seconds; meanwhile
  each route follows its fail-open or fail-closed rule.
- **Measure:** *"How do you know limits are right?"* → 429 rate per tenant and route,
  limiter p99, Redis latency in Datadog; review false rejects with support tickets.
