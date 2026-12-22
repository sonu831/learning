# System Design 07 — URL Shortener & Click Analytics

> **Tracking:** `Version: v3.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`

`★★★ Must-know` · `Asked ~74/100 (est.)` · `India: Service · Mid-product · GCC` · `Also: Dubai · EU · US`

**The prompt (as asked):** *"Design a URL shortener like bit.ly, with click analytics."*

> **Real interview moment:** Service companies and GCCs often use this as the first HLD
> question. Finish the basics in 15 minutes; the push that follows is usually: "How do 10
> servers create unique codes without hitting the DB every time?" (Deep dive 1.)

## Picture it

Think of a PNR number. A 10-digit code stands for your whole booking — train, coach, seat.
A short link is the same: `sho.rt/aZ3kP9q` stands for a long URL. Every time someone
clicks, we also count it — like a ticket checker noting who boarded where.

> **Fun fact:** Twitter (now X) wraps every posted link in its own `t.co` short link —
> even links that are already short — so it can count clicks and check for bad sites.

## Requirements

**Functional:**

- Create short link (optional custom alias, expiry); redirect; per-link click stats.

**Non-functional:**

- Redirect **< 20 ms p95**, very high availability; analytics can lag by a minute.
- Codes must not be guessable in sequence.

## Back-of-envelope (interview assumptions)

| Item | Assumption | Result |
| --- | --- | --- |
| New links | 100M/month | ~40 writes/s |
| Redirects | 100:1 read-to-write | ~4K/s avg, ~15K/s peak |
| Storage | 6B links in 5 years x 500 B | ~3 TB |
| Code space | 7 chars Base62 | 62^7 = ~3.5 trillion codes |

Read-heavy, tiny writes. So: **cache hard, and never block redirects on analytics.**

## Architecture

```mermaid
flowchart TD
  U["User clicks link"] --> CDN["CDN edge (cache popular codes)"]
  CDN --> API["Redirect Service (Node.js)"]
  API --> R[("Redis hot cache (top 20% codes)")]
  API --> DB[("Postgres, MongoDB or DynamoDB, sharded by code")]
  KGS["Key Generation Service (ID ranges)"] --> API
  API --> MQ["RabbitMQ click events"]
  MQ --> AGG["Batch Aggregator"]
  AGG --> CH[("ClickHouse analytics")]
```

## Request flow

```mermaid
sequenceDiagram
  participant U as User
  participant S as Redirect Service
  participant R as Redis
  participant D as Database
  participant Q as RabbitMQ
  U->>S: GET /aZ3kP9q
  S->>R: GET code
  R-->>S: Miss
  S->>D: Find by code
  D-->>S: Long URL
  S->>R: SET code with TTL
  S-->>U: 302 Found, Location long URL
  S-)Q: Click event, async
```

## Deep dive 1 — Generating short codes

| Option | Problem |
| --- | --- |
| Hash the URL (MD5, first 7 chars) | Collisions; need a check-and-retry |
| One DB auto-increment | Single bottleneck, guessable sequence |
| Snowflake or ULID id + Base62 | Fine too; codes get longer (9–11 chars) |
| **ID ranges from a key service + Base62** | None serious — my pick |

Each app node takes a block of 10,000 IDs from the key service, then hands them out from
memory. Shuffle or salt the ID before Base62 so codes are not sequential.

**Sharding:** hash of `short_code`, so a redirect hits exactly one shard. A separate
`user_id → codes` table serves the "my links" dashboard.

## Deep dive 2 — Fast redirects

- **302 vs 301:** 301 is cached by browsers, so later clicks never reach us — no analytics.
  Use 302 when stats matter — or serve 301 at the CDN edge and count clicks from CDN logs.
- Cache hot codes in Redis and at the CDN; most clicks hit a small set of links.
- **Bots probing random codes** (cache penetration): cache "not found" for 60 s, or use a
  Bloom filter (a compact "definitely not present" check).

## Deep dive 3 — Analytics without slowing clicks

- Publish click events asynchronously; buffer and batch-insert into ClickHouse (a columnar
  database built for counting and grouping).
- **RabbitMQ or Kafka?** RabbitMQ handles ~15K/s with batching. Kafka + Flink is better
  if many teams need to replay raw clicks or run streaming rollups.

## Failure modes and fixes

| What breaks | Effect | Fix |
| --- | --- | --- |
| Redis down | DB load jumps | Replicas, CDN absorbs hot links |
| Key service down | No new links | Nodes hold pre-fetched ID blocks |
| Queue backs up | Stats delayed | Redirects unaffected; scale consumers |
| Malicious URLs | Phishing via our domain | Safe-browsing check at create time |

## Say it in 2 minutes

> "It is a read-heavy system — about 100 redirects per write. For codes I use a key
> service that hands out ID ranges, encoded as 7-character Base62, salted so they are not
> guessable. Redirects check Redis, then the database sharded by code, and return a 302 so
> clicks still reach us. Popular links are also cached at the CDN. Click events go
> asynchronously to RabbitMQ and are batch-loaded into ClickHouse, so analytics never slow
> a redirect. I cache not-found results to stop bots scanning random codes."

## Follow-up traps (the grill, easy to hard)

- **Basic:** *"Same long URL twice — same code?"* → Optional; it costs a lookup by URL
  hash. Most products give a new code per user. Custom alias clash → `409`.
- **Why:** *"Why not UUIDs?"* → Too long; the whole point is a short code.
- **Why:** *"Why 302 and not 301?"* → 301 is cached by browsers, so repeat clicks skip us.
- **Scale:** *"One link goes viral during an IPL final?"* → CDN serves it; add an
  in-process LRU cache per pod so even Redis is not hit for that code.
- **Failure:** *"Key service is down?"* → Pods still hold pre-fetched ID blocks; creation
  continues for a while, redirects are untouched.
- **Measure:** *"What do you watch?"* → Cache hit ratio, redirect p95, 404 rate (bot
  scans), and click-event lag in the queue. Expired links: check `expires_at` on read.
