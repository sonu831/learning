# Databases & Caching — Postgres, MongoDB, Redis

> **Tracking:** `Version: v2.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`

**Why this chapter matters:** Every backend, microservices and system design round in Indian service companies, GCCs and mid-size product firms drills into indexes, transactions, locking, caching and CAP. Dubai, EU and US loops ask the same, usually as "your API is slow — what do you check?"\
**Linked, not repeated:** saga, outbox, idempotency keys → [Microservices C6–C7](../04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#C6). RabbitMQ vs Kafka → [Microservices C9](../04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#C9). Vector indexes (pgvector) → [RAG](../04-month3-theory-and-applied-ai/01-applied-ai-rag-multi-agent.md). RDS, ElastiCache → [AWS C5](../../aws/01-aws-saa-and-microservices-qna.md#C5). Money as integer paise and ledgers → [Idempotent payments & ledger](../05-month4-staff-system-design/06-idempotent-payment-and-ledger-system.md).

**Read first (must-know):** C1–C5, C7, C10, C11, C13 · Q1–Q3 (TOP), then Q4–Q18 · **Skip if short on time:** Q19, Q24, Q26

**The big picture — where data lives in a typical Node backend.** Each box is a concept below.

```mermaid
flowchart TD
  API["Node API pods"] --> L1["In-process L1 cache: hottest keys - C11"]
  API --> RC["Redis: cache, counters, locks - C10 to C12"]
  API --> PB["PgBouncer: shares few connections - C6"]
  PB --> PR[("Postgres primary: writes, money - C2 to C5")]
  PR -.->|"WAL stream, async lag - C7"| RR[("Read replica: reports - C7")]
  PR --> PT["Partitions by month - C8"]
  API --> MG[("MongoDB: flexible documents - C9")]
```

# Part A — Concepts in plain English

## C1. SQL vs NoSQL — how to choose
`★★★ Must-know`
> **Think first:** Fuel-ix keeps tenant prompts, 1 lakh usage events a day and billing invoices. Which store would you pick for each, and why?

**What it is:** SQL databases like Postgres keep data in tables with fixed columns, joins and strong transactions. NoSQL is a family: document (MongoDB), key-value (Redis, DynamoDB), wide-column (Cassandra), graph (Neo4j).\
**Why we need the choice:** Data shape and read pattern decide cost and correctness. Pick wrong and you fight joins in a document store, or schema changes in SQL.\
**Picture it:** Postgres is the bank's ledger register — fixed columns, every entry must balance. MongoDB is a customer file folder — whatever papers that customer has, pulled out in one go.
```mermaid
flowchart TD
  Q["What does the data need?"] --> A["Money, strict rules, many joins"]
  Q --> B["Flexible shape, read as one document"]
  Q --> C["Very fast key lookups, short-lived data"]
  A --> PG["Postgres"]
  B --> MG["MongoDB, or Postgres JSONB"]
  C --> RD["Redis"]
```
**How it works:**
- Default to Postgres for business data: transactions, joins, constraints — and JSONB columns when only part of the data is flexible.
- Pick MongoDB when each entity is read and written as one self-contained document of varying shape (catalog attributes, CMS content), and you want built-in sharding.
- Redis is not the home of business truth; it's a cache, counter, lock and queue helper. Most real systems use all three — "polyglot persistence".

**Real use case:** An e-commerce GCC keeps orders and payments in Postgres, the catalog (attributes differ per category) in MongoDB, and sessions, rate limits and hot product cache in Redis.\
**Example:** A KYC store where each customer has 2–20 documents of different types → one Mongo document per customer. The loan ledger with debits and credits that must balance → Postgres.\
**From my projects:** Postgres, MongoDB and Redis are all on your profile — for each, name one real thing you stored there and why it fit.
> **Fun fact:** MongoDB's name comes from "humongous" — it was built to hold huge amounts of data.

> **Quick check:**
> 1. Name the four NoSQL families with one example each.
> 2. True or false: if part of your data is flexible, you must move to MongoDB — why?
> 3. A loan ledger whose debits and credits must balance. Which store?

> **Answers:** 1. Document (MongoDB), key-value (Redis, DynamoDB), wide-column (Cassandra), graph (Neo4j). 2. False — Postgres JSONB covers partly flexible data. 3. Postgres: transactions and constraints keep it balanced.

## C2. Indexes and EXPLAIN ANALYZE
`★★★ Must-know`
> **Think first:** An Alkami statement API — "last 7 days for account X" on 50 million rows — takes 4 s. What do you run first?

**What it is:** An index is a sorted lookup structure (usually a B-tree) that lets the database jump to matching rows instead of reading the whole table. `EXPLAIN ANALYZE` runs the query and shows the real plan, with actual row counts and timings.\
**Why we need it:** Most slow APIs are one missing or wrong index. But every index slows writes and eats memory — index real queries, not "just in case".\
**Picture it:** A phone directory sorted by surname, then first name. Finding "Sharma, Rahul" is instant. Finding everyone called "Rahul" means reading the whole book — that's why column order matters.
```mermaid
flowchart LR
  Q["Slow query"] --> E["EXPLAIN ANALYZE, BUFFERS"]
  E --> S["Seq Scan, high Rows Removed by Filter"]
  S --> I["Composite index: equality first, then range or sort"]
  I --> R["Index Scan, few rows read"]
```
**How it works:**
- **B-tree** (default) handles equality, range, sorting and prefix `LIKE 'abc%'`. A **composite** index `(a, b, c)` helps filters on `a`, `a+b`, `a+b+c` — the leftmost prefix rule. Equality columns first, then the range or sort column.
- **Partial** index covers only the rows you query (`WHERE status = 'PENDING'`) — tiny and fast. **Covering** index adds `INCLUDE (...)` columns so Postgres can answer from the index alone. **GIN** indexes JSONB keys, arrays and full-text.
- Reading a plan: Seq Scan on a big table; estimated rows far from actual (stale stats → run `ANALYZE`); `Rows Removed by Filter` in lakhs; `Sort Method: external merge Disk` (raise `work_mem` or index the sort); Nested Loop with huge `loops`. Note: `EXPLAIN ANALYZE` really runs the query — wrap writes in `BEGIN … ROLLBACK`.

**Real use case:** A bank statement API ("last 7 days for account X", 50 million rows) needs `(account_id, created_at)`. Don't over-index write-heavy tables like event logs.\
**Example:**
```sql
-- Composite: equality column first, then range/sort column
CREATE INDEX idx_txn_acct_time ON transactions (account_id, created_at DESC);
-- Partial: index only the rows you actually query
CREATE INDEX idx_jobs_pending ON jobs (created_at) WHERE status = 'PENDING';
-- Covering: answer from the index alone (index-only scan)
CREATE INDEX idx_txn_cover ON transactions (account_id, created_at)
  INCLUDE (amount_paise);
-- GIN on JSONB: fast containment queries like metadata @> '{"env":"prod"}'
CREATE INDEX idx_logs_meta_gin ON service_logs USING GIN (metadata jsonb_path_ops);
```
**From my projects:** Pick one slow Postgres query you really fixed; say what the plan showed before and after.

> **Predict the output:** Index Scan or Seq Scan? Say why before you read the answer.

```sql
-- transactions: 50 million rows; the only index is (account_id, created_at)
EXPLAIN SELECT * FROM transactions
WHERE created_at >= NOW() - INTERVAL '7 days';
```

> **Answers:** Seq Scan (often Parallel Seq Scan) — the filter skips the leftmost column `account_id`, so the composite index doesn't help. Add `account_id = $1` or a separate `created_at` index.

> **Real interview moment:** The classic opener is "your API became slow in production — where do you start?" Candidates report the follow-up is almost always "you added an index and it's still slow — now what?" (stale stats, a function on the column, type mismatch, or the problem isn't the DB at all).

> **Quick check:**
> 1. For index `(a, b, c)`, which filters can use it (leftmost prefix rule)?
> 2. True or false: `EXPLAIN ANALYZE` on a DELETE is safe because it only shows the plan — why?
> 3. Pending jobs are 1% of a 10-million-row table and you only query those. Which index?

> **Answers:** 1. `a`, `a+b`, `a+b+c` — not `b` or `c` alone. 2. False — it really runs the query; wrap it in `BEGIN … ROLLBACK`. 3. A partial index `WHERE status = 'PENDING'`.

## C3. Transactions, ACID and isolation levels
`★★★ Must-know`
> **Think first:** Two Alkami tellers credit and debit the same account in the same second. How can one change silently vanish?

**What it is:** A transaction groups statements so all happen or none do. ACID = Atomicity (all or nothing), Consistency (rules and constraints hold), Isolation (transactions don't see each other's half-done work), Durability (committed data survives a crash, thanks to the write-ahead log, WAL).\
**Why we need it:** Without isolation, two people changing one balance together can silently lose a change. Isolation levels trade safety for speed.\
**Picture it:** Two cashiers read the same passbook balance of ₹1,000. One adds ₹500, the other takes out ₹200. Each writes its own result — ₹1,500 or ₹800, never the correct ₹1,300. That's a lost update.
```mermaid
sequenceDiagram
  participant T1 as Txn 1 - deposit 500
  participant DB as Balance 1000
  participant T2 as Txn 2 - withdraw 200
  T1->>DB: read 1000
  T2->>DB: read 1000
  T1->>DB: write 1500
  T2->>DB: write 800 - deposit lost
```

| Level | Dirty read | Non-repeatable | Phantom | Postgres notes |
|---|---|---|---|---|
| Read committed | No | Possible | Possible | Default; each statement sees fresh data |
| Repeatable read | No | No | No (in PG) | Snapshot; conflicting update errors; write skew possible |
| Serializable | No | No | No | SSI; may fail with 40001 → retry |

**How it works:**
- Anomalies: **dirty read** (seeing uncommitted data), **non-repeatable read** (same row, new value on re-read), **phantom** (new rows appear when a range query re-runs), **write skew** (two transactions each check a rule, then both write, and together break it).
- Postgres defaults to Read Committed (MySQL InnoDB defaults to Repeatable Read). Postgres treats Read Uncommitted as Read Committed.
- Fix lost updates with an atomic `UPDATE … SET balance = balance - 200`, a row lock (C4), or a higher level. Serializable is safest, but the app must retry serialization failures.

> **Predict the output:** What does session A's second SELECT return? And under REPEATABLE READ?

```sql
-- Session A (READ COMMITTED, the default)  -- Session B
BEGIN;
SELECT balance FROM acct WHERE id = 1;      -- 1000
                                            UPDATE acct SET balance = 500 WHERE id = 1;
                                            -- auto-commits
SELECT balance FROM acct WHERE id = 1;      -- ?
COMMIT;
```

> **Answers:** Read Committed: 500 — each statement sees the latest committed data (a non-repeatable read). Repeatable Read: 1000 — one snapshot for the whole transaction.

**Real use case:** Hospital rule "at least one doctor on call": two doctors go off call at once under Repeatable Read → write skew. Serializable, or `FOR UPDATE` on the on-call rows, stops it.\
**Example:** In the passbook case, `UPDATE accounts SET balance = balance + 500 WHERE id = 1` from both cashiers queues on the row lock and ends at ₹1,300.\
**From my projects:** For Alkami balance-changing flows, explain the isolation level and locking you know was configured.
> **Fun fact:** Postgres started in 1986 as the POSTGRES project at UC Berkeley under Michael Stonebraker — the name means "post-Ingres", the database that came before it.

> **Quick check:**
> 1. Which anomaly lets two doctors both go off call at once?
> 2. True or false: Postgres Read Committed allows dirty reads — why?
> 3. Two cashiers update one balance. Fix it without raising the isolation level.

> **Answers:** 1. Write skew. 2. False — no level in Postgres shows uncommitted data; Read Uncommitted acts as Read Committed. 3. Atomic `UPDATE … SET balance = balance + 500`, or `SELECT … FOR UPDATE`.

## C4. Locking — optimistic, pessimistic, SKIP LOCKED
`★★★ Must-know`
> **Think first:** IRCTC Tatkal: 5,000 users click "book" for the last berth in the same second. How do you make exactly one win?

**What it is:** **Pessimistic locking** locks the row first (`SELECT … FOR UPDATE`) so others wait. **Optimistic locking** takes no lock; it checks a `version` column at write time and fails if someone changed the row. `SKIP LOCKED` lets workers skip rows that others have locked.\
**Why we need it:** Many writers on one row is normal (wallets, seats, job queues). You want one winner, no silent overwrite.\
**Picture it:** Pessimistic is locking the cash box while you count. Optimistic is the Google Docs warning "someone else edited this, reload". SKIP LOCKED is bank counters — if counter 1 is busy, you walk to counter 2 instead of waiting.
```mermaid
flowchart TD
  C["How much contention?"] --> H["High: same row hit often - wallet, last seat"]
  C --> L["Low: rare conflicts - profile edit"]
  C --> W["Many workers taking jobs from one table"]
  H --> P["Pessimistic: FOR UPDATE, short transaction"]
  L --> O["Optimistic: version column, retry on conflict"]
  W --> S["FOR UPDATE SKIP LOCKED"]
```
**How it works:**
- `FOR UPDATE` holds the lock until COMMIT — keep the transaction short, no external API calls inside. Lock rows in a fixed order (e.g. `min(acctA, acctB)` first) to avoid deadlocks; Postgres detects one and aborts a transaction.
- Optimistic: `UPDATE … WHERE id = $1 AND version = $2`; 0 rows → reload and retry, or return 409. Same idea in MongoDB with a version field (`__v`).
- `SKIP LOCKED` turns a table into a safe job queue: each worker pod claims different rows without blocking — this is how outbox relays work. Store money as `BIGINT` paise, never float.

**Real use case:** IRCTC Tatkal — thousands try for the last berth. `UPDATE seats SET status='BOOKED' … WHERE id=$1 AND status='FREE'`: one wins, the rest get 0 rows.\
**Example:**
```sql
-- Optimistic: succeeds only if nobody changed the row and funds are enough
UPDATE wallets SET balance_paise = balance_paise - $2, version = version + 1
WHERE id = $1 AND version = $3 AND balance_paise >= $2;   -- 0 rows → conflict

-- Many worker pods claim outbox rows without double-processing
WITH claimed AS (
  SELECT id FROM outbox_events
  WHERE status = 'PENDING' AND next_retry_at <= NOW()
  ORDER BY created_at ASC
  FOR UPDATE SKIP LOCKED
  LIMIT 50
)
UPDATE outbox_events o SET status = 'PROCESSING', locked_at = NOW()
FROM claimed c WHERE o.id = c.id
RETURNING o.*;
```
```js
// MongoDB optimistic update (compare-and-swap): version + funds check in one filter
const res = await db.wallets.updateOne(
  { _id: walletId, __v: expectedVersion, balanceCents: { $gte: debitCents } },
  { $inc: { balanceCents: -debitCents, __v: 1 } });
if (res.matchedCount === 0) throw new ConflictError('Changed or insufficient funds');
```
**From my projects:** Alkami money movement is the natural place for "FOR UPDATE vs version column" — choose by contention, not taste.
> **Real interview moment:** "Two users book the last seat at the same time" is asked everywhere from service companies to GCCs. Once you answer with a conditional UPDATE, the usual next question is "now seat and payment live in different services — what changes?" (→ saga, [Microservices C6](../04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#C6)).

> **Quick check:**
> 1. When do you choose optimistic over pessimistic locking?
> 2. True or false: calling the PSP API while holding `FOR UPDATE` is fine — why?
> 3. Ten outbox-relay pods poll one table. Which clause stops double processing?

> **Answers:** 1. Low contention, rare conflicts (profile edits). 2. False — the lock stays until COMMIT; keep transactions short, no external calls. 3. `FOR UPDATE SKIP LOCKED`.

## C5. N+1 queries and pagination
`★★★ Must-know`
> **Think first:** Your TELUS orders page lists 100 orders and the trace shows 101 SQL queries. What went wrong?

**What it is:** **N+1** means loading a list with 1 query, then firing 1 more query per item. **Pagination** splits a big result into pages: **OFFSET** ("skip 5 lakh, take 20") or **keyset/cursor** ("give 20 after this last-seen value").\
**Why we need it:** N+1 turns one page load into hundreds of round trips. OFFSET reads and throws away every skipped row, so deep pages get slower.\
**Picture it:** N+1 is a waiter walking to the kitchen once per dish instead of taking the whole table's order. OFFSET is counting 5 lakh pages from the start of a register every time; keyset is opening at your bookmark.
```mermaid
flowchart LR
  O["OFFSET 500000 LIMIT 20"] --> R1["Reads 500,020 rows, returns 20"]
  K["WHERE created_at, id after cursor LIMIT 20"] --> R2["Index seek, reads about 20 rows"]
```
**How it works:**
- Fix N+1 with a JOIN, one batched `WHERE id = ANY($1)` query, ORM eager loading, or DataLoader in GraphQL. In traces: many identical small queries in one request.
- Keyset needs a stable, unique sort — `(created_at, id)` with a matching index. The API returns an opaque cursor (base64 of the last row's values). Cost stays `O(log N)` per page.
- Keyset can't jump to "page 37" — fine for feeds, logs and infinite scroll. Keep OFFSET for small admin tables.

**Real use case:** A bank's transaction-history API (millions of rows per corporate account) uses keyset cursors; the app only needs "load more".\
**Example:**
```sql
CREATE INDEX idx_audit_tenant_cursor ON audit_logs (tenant_id, created_at DESC, id DESC);

SELECT id, action, created_at FROM audit_logs
WHERE tenant_id = $1 AND (created_at, id) < ($2, $3)   -- $2, $3 = last row of prev page
ORDER BY created_at DESC, id DESC
LIMIT 20;
```
```js
// N+1 fix: one batched query instead of one query per order
const ids = orders.map((o) => o.id);
const { rows } = await db.query('SELECT * FROM items WHERE order_id = ANY($1)', [ids]);
```
**From my projects:** For the TELUS translation platform's Node REST list endpoints, describe the pagination you used and why.

> **Spot the bug:** This endpoint is slow only in production, where users have many orders.

```js
// GET /orders: list a user's orders with their items
const { rows: orders } = await db.query(
  'SELECT * FROM orders WHERE user_id = $1 LIMIT 100', [userId]);
for (const o of orders) {
  const { rows } = await db.query('SELECT * FROM items WHERE order_id = $1', [o.id]);
  o.items = rows;
}
```

> **Answers:** N+1 — 1 query for orders plus 100 for items. Use one `WHERE order_id = ANY($1)` query (or a JOIN) and group in JS; index `items(order_id)` too, or each lookup is a Seq Scan.

> **Quick check:**
> 1. Why does `OFFSET 500000` get slower on deep pages?
> 2. True or false: keyset pagination lets users jump to page 37 — why?
> 3. Audit-log API, newest first, per tenant. Which index backs the cursor?

> **Answers:** 1. The DB reads and throws away every skipped row. 2. False — it only fetches "after this cursor"; fine for feeds and load-more. 3. `(tenant_id, created_at DESC, id DESC)`.

## C6. Connection pooling and PgBouncer
> **Think first:** At an Alkami peak, EKS scales to 50 pods with a pool of 10 each, and Postgres says "too many clients". Why?

**What it is:** A pool keeps a few database connections open and lends them to requests. **PgBouncer** is a small proxy that lets many app connections share a few real Postgres connections.\
**Why we need it:** Each Postgres connection is a server process using memory; default `max_connections` is 100. Fifty pods × pool 10 want 500.\
**Picture it:** A taxi stand with 20 cabs serving 500 passengers — nobody owns a cab; each takes one for the trip and brings it back.
```mermaid
flowchart LR
  P1["Node pod 1: pool 10"] --> B["PgBouncer: transaction mode"]
  P2["Node pod 2: pool 10"] --> B
  P3["Node pods 3 to 50"] --> B
  B -->|"20 to 50 real connections"| PG[("Postgres")]
```
**How it works:**
- Modes: **session** (client keeps its server connection until it disconnects), **transaction** (connection goes back after each transaction — the usual pick), **statement** (rare).
- Transaction mode breaks session features: `SET` variables, session advisory locks, `LISTEN/NOTIFY`. PgBouncer 1.21+ can handle protocol-level prepared statements *(as of Dec 2026)*.
- Size by what the DB CPU can run well, not by pod count. On AWS, RDS Proxy does the same job for Lambda and autoscaled pods ([AWS C3](../../aws/01-aws-saa-and-microservices-qna.md#C3)).

**Real use case:** In a sale, Lambdas or autoscaled pods open hundreds of connections; PgBouncer or RDS Proxy keeps Postgres alive.\
**Example:** 500 client connections → PgBouncer → 40 server connections. A slow query now queues in PgBouncer instead of crashing Postgres with "too many clients".\
**From my projects:** For your autoscaled Node services on EKS, explain how pool size × replicas stayed under the DB limit.

> **Quick check:**
> 1. Which PgBouncer mode is the usual pick?
> 2. True or false: transaction mode keeps `SET` variables and `LISTEN/NOTIFY` working — why?
> 3. 50 pods × pool 10 against `max_connections` 100. What goes in between?

> **Answers:** 1. Transaction mode. 2. False — the server connection goes back after each transaction, so session features break. 3. PgBouncer (or RDS Proxy) with 20–50 real connections.

## C7. Replication, read replicas and replica lag
`★★★ Must-know`
> **Think first:** A user updates their mobile number, refreshes, and sees the old one. The write succeeded. What happened?

**What it is:** Replication copies every change from the primary to one or more replicas (Postgres streams its WAL). Read replicas serve read queries; only the primary takes writes.\
**Why we need it:** Replicas scale reads and give a failover standby. But async replicas run slightly behind (**replica lag**), so a user may save something and not see it.\
**Picture it:** Head office updates the rate card; branches get the photocopy seconds later. A customer who just changed something at head office sees the old copy at a branch.
```mermaid
flowchart LR
  A["Node API"] --> RT{"Read or write?"}
  RT -->|"writes, money, just-changed reads"| P[("Primary")]
  RT -->|"reports, search, dashboards"| R[("Read replica")]
  P -.->|"WAL stream, async, lag"| R
```
```mermaid
sequenceDiagram
  participant U as User
  participant P as Primary
  participant R as Replica
  U->>P: update address
  P-->>R: WAL stream, arrives 2 s later
  U->>R: read profile at once
  R-->>U: old address - stale
```
**How it works:**
- Async replication (default) is fast, but a failover can lose the last few commits. Synchronous replication waits for a replica to confirm — safer, slower.
- Read-your-writes fixes: send that user's reads to the primary for 2–5 s after a write, pin the session to the primary, or compare the replica's replay position (`pg_last_wal_replay_lsn()`) with the write's.
- Monitor lag in seconds and alert on it.

**Real use case:** After a UPI payment, "recent transactions" reads the primary for that user briefly; the monthly statement job reads a replica.\
**Example:** Lag 2 s. Mobile number changed at 10:00:00; profile reads the replica at 10:00:01 → old number. Primary reads for 5 s after a write fix it.\
**From my projects:** If your AWS work (Cvent APIs, Alkami) used RDS read replicas, say where reads went — otherwise how you'd route them.

> **Quick check:**
> 1. What is replica lag?
> 2. True or false: async replication can lose the last few commits on failover — why?
> 3. Right after a UPI payment, where should "recent transactions" read from?

> **Answers:** 1. An async replica runs behind the primary, so its reads can be stale. 2. True — the primary doesn't wait for replicas to confirm. 3. The primary, for a 2–5 s read-your-writes window.

## C8. Partitioning vs sharding
> **Think first:** You must remove 300 million 2019 audit-log rows from a live table. How do you do it in seconds?

**What it is:** **Partitioning** splits one big table into smaller pieces inside the same database (by date range, list or hash). **Sharding** splits data across separate database servers using a shard key.\
**Why we need it:** Partitioning keeps huge tables fast — queries touch fewer pieces; old data drops in seconds. Sharding is for when one server can't take the writes or size.\
**Picture it:** Partitioning is one almirah with a shelf per year. Sharding is opening new branches in different cities, each with its own almirah.
```mermaid
flowchart TD
  T["transactions table, 2 billion rows"] --> P["Partitioning: one server"]
  T --> S["Sharding: many servers"]
  P --> P1["txn_2026_11, txn_2026_12 ..."]
  S --> S1["Shard A: accounts 0 to 4"]
  S --> S2["Shard B: accounts 5 to 9"]
```
**How it works:**
- Postgres declarative partitioning: `PARTITION BY RANGE (created_at)`. Partition pruning skips unrelated partitions; detach and drop an old month instead of a huge `DELETE`.
- Sharding: pick a key that spreads load and keeps most queries on one shard (tenant ID, account ID). Cross-shard joins and transactions get hard, and resharding hurts. Tools: Citus for Postgres; MongoDB has it built in.
- Order of moves: indexes and queries → pooling → caching → read replicas → partitioning → sharding last.

**Real use case:** Audit logs partitioned by month with 7-year retention; a multi-tenant SaaS shards by tenant once big tenants outgrow one server.\
**Example:** Removing 2019 logs: `DELETE` of 300 million rows bloats the table for hours; `DETACH PARTITION` + `DROP TABLE` takes seconds.\
**From my projects:** Fuel-ix AI usage analytics is a natural time-partitioning story — describe it only as it was built.

> **Quick check:**
> 1. Partitioning vs sharding — one line each.
> 2. True or false: sharding is the first fix when the DB is slow — why?
> 3. A multi-tenant SaaS outgrows one server. Which shard key?

> **Answers:** 1. Partitioning splits a table inside one server; sharding splits data across servers. 2. False — it's last, after indexes, pooling, cache, replicas, partitioning. 3. Tenant ID (or account ID).

## C9. MongoDB modelling, ESR indexes and shard keys
> **Think first:** Each Fuel-ix tenant creates 1 lakh usage events a month. Do you push them into an array inside the tenant document?

**What it is:** In MongoDB you design documents around how the app reads them: **embed** related data inside one document, or **reference** it by ID in another collection. The **ESR rule** orders compound index fields: Equality, Sort, Range. A **shard key** decides which shard holds each document.\
**Why we need it:** Embedding makes reads one fetch, but documents cap at 16 MB and ever-growing arrays are a trap. Wrong index order forces an in-memory sort; a bad shard key sends all writes to one shard.\
**Picture it:** Embedding is a tiffin box — the whole meal packed together. Referencing is a canteen token — you exchange it for the dish when you need it.
```mermaid
flowchart TD
  Q["Child data"] --> B["Few, bounded, read with parent"]
  Q --> U["Many or growing, read on its own"]
  B --> E["Embed - addresses inside customer"]
  U --> R["Reference - events in own collection with parentId"]
```
**How it works:**
- Embed one-to-few bounded data read together (addresses, a few tags). Reference growing one-to-many data — 1 lakh AI usage events per tenant go to a `usage_events` collection with `tenantId` and a TTL index, never an array in the tenant document.
- ESR: equality fields first, then the sort field, then range fields, so Mongo reads the index in sorted order. Otherwise it does a blocking in-memory sort with a memory cap (32 MB in old versions, 100 MB since 4.4).
- Shard key: high cardinality, even spread, present in most queries. Monotonic keys (`_id`, `createdAt`) send every insert to the last chunk on one shard. Use `{ tenantId: 1, _id: 'hashed' }` or `{ tenantId: 1, bucketHour: 1 }`. Multi-document transactions exist (4.0+) but cost more — design so most writes touch one document.

**Real use case:** A per-tenant prompt library: each prompt embeds its few tags and latest version; usage history lives in `usage_events`.\
**Example:**
```js
// Query: tenant's active prompts, created in the last 7 days, newest updated first
db.prompts.find({ tenantId: 't_123', status: 'ACTIVE', createdAt: { $gte: weekAgo } })
  .sort({ updatedAt: -1 });
// ESR index: Equality (tenantId, status) → Sort (updatedAt) → Range (createdAt)
db.prompts.createIndex({ tenantId: 1, status: 1, updatedAt: -1, createdAt: 1 });
// Shard key that spreads writes but keeps tenant queries targeted (no scatter-gather)
sh.shardCollection('app.usage_events', { tenantId: 1, _id: 'hashed' });
```
**From my projects:** MongoDB is on your profile — pick one collection you designed and say why you embedded or referenced.

> **Quick check:**
> 1. What does ESR stand for?
> 2. True or false: `createdAt` is a good shard key because every document has it — why?
> 3. A customer has two addresses and thousands of transactions. Embed or reference each?

> **Answers:** 1. Equality, Sort, Range — compound index field order. 2. False — it's monotonic, so every insert hits one shard. 3. Embed addresses; reference transactions in their own collection.

## C10. Redis data structures and use cases
`★★★ Must-know`
> **Think first:** You need a limit of 100 Fuel-ix API calls a minute per user across 20 pods. Which Redis type do you reach for?

**What it is:** Redis is an in-memory key-value store with rich types: String, Hash, List, Set, Sorted Set, Stream, plus Bitmap, HyperLogLog and Geo.\
**Why we need it:** Memory beats disk, and Redis runs commands one at a time on its main thread, so each is atomic — ideal for caches, counters, rate limits, locks, leaderboards.\
**Picture it:** Redis is the cashier's drawer — small, very fast, always at hand. The bank vault (Postgres) holds the real records.
```mermaid
flowchart LR
  R["Redis types"] --> S["String: cache, counter INCR"]
  R --> H["Hash: user session fields"]
  R --> Z["Sorted Set: leaderboard, delayed jobs, sliding window"]
  R --> L["List or Stream: queues, BullMQ"]
  R --> X["Set, HyperLogLog: unique visitors"]
```
**How it works:**
- Pick the type that matches the operation: `INCR` for counters, `ZADD`/`ZRANGEBYSCORE` for time-ordered data, `HSET` for partial object updates, `EXPIRE` on almost everything.
- Persistence: **RDB** snapshots (compact, can lose minutes) and **AOF** append log (`everysec` loses up to about 1 s). A pure cache can run without persistence.
- Multi-step atomic logic goes in a Lua script (e.g. rate-limit check-and-increment). Avoid big keys and `KEYS *` in production — use `SCAN`. Redis changed its licence in 2024; Valkey is the open-source fork, also offered by AWS ElastiCache *(as of Dec 2026)*.

**Real use case:** A Swiggy-style app: Sorted Set of nearby riders by distance, String cache for menus, Hash for sessions, Lua token bucket for per-user rate limits.\
**Example:** Sliding-window limit of 100 calls a minute: `ZADD rl:user1 now now`, `ZREMRANGEBYSCORE rl:user1 0 now-60000`, `ZCARD rl:user1` ≤ 100 → allow. Run all three in one Lua script so it's atomic.\
**From my projects:** Redis and BullMQ (n8n queue mode) are on your profile — say what you kept in Redis and which type.
> **Fun fact:** Salvatore Sanfilippo wrote Redis in 2009 because his small real-time web-analytics startup needed something faster than MySQL for its counters.

> **Quick check:**
> 1. Why is a single Redis command atomic?
> 2. True or false: `KEYS *` is fine in production to find session keys — why?
> 3. A leaderboard of top support agents by tickets solved. Which type?

> **Answers:** 1. Redis runs commands one at a time on its main thread. 2. False — it blocks Redis; use `SCAN`. 3. Sorted Set (`ZADD`, `ZREVRANGE`).

## C11. Caching patterns, TTL, eviction and stampede
`★★★ Must-know`
> **Think first:** Sale day: the cached product key expires at 12:00:00 and Postgres CPU jumps to 100%. What happened?

**What it is:** Caching keeps hot data in fast memory. Patterns: **cache-aside** (app reads cache; on a miss it loads the DB and fills the cache), **write-through** (write cache and DB together), **write-behind** (write cache now, DB later in batches). A **cache stampede** (thundering herd) is when a hot key expires and thousands of requests hit the DB at once.\
**Why we need it:** Caching cuts latency and DB load, but brings stale data and stampedes.\
**Picture it:** IRCTC Tatkal at 10:00 — the cached seat count expires and every user hits the DB together. Singleflight is one clerk going to check the register while everyone else waits for his answer.
```mermaid
flowchart TD
  A["Read request"] --> C{"In Redis?"}
  C -->|"hit"| R["Return cached"]
  C -->|"miss"| F["Singleflight: one loader per key"]
  F --> D["Load from Postgres"]
  D --> S["SET with TTL plus jitter"]
  S --> R
```
```mermaid
flowchart LR
  W["Write request"] --> DB[("1. Update Postgres")]
  DB --> DEL["2. DELETE cache key"]
  DEL --> N["Next read misses and reloads fresh data"]
```
**How it works:**
- Cache-aside is the default. On update, write the DB and then **delete** the key (don't update it — two racing updates can leave old data). TTL is the safety net.
- Write-through keeps the cache fresh but adds write latency; write-behind is fast but can lose writes if the cache dies — never for money.
- Eviction (`maxmemory-policy`): `noeviction` (default — writes fail when full), `allkeys-lru`/`allkeys-lfu` for pure caches, `volatile-*` evicts only keys with a TTL. Keep session and rate-limit keys in a separate instance so a cache policy can't evict them.
- Stampede fixes: singleflight (share one in-process promise, plus a short `SET NX` lock across pods), TTL jitter (`base + random(0, 60 s)`) so keys don't expire together, stale-while-revalidate, and a small in-process L1 LRU cache (5–10 s TTL) for the hottest keys.

**Real use case:** Product page on Big Billion Day-style sales: hot keys get L1 + Redis, TTL 300 s + random 0–60 s, and singleflight on a miss.

> **Spot the bug:** This works in testing. On sale day, Postgres CPU hits 100% every 5 minutes.

```js
// Hot key: 20,000 requests a second
async function getProduct(id) {
  const hit = await redis.get(`product:${id}`);
  if (hit) return JSON.parse(hit);
  const row = await db.getProduct(id);
  await redis.set(`product:${id}`, JSON.stringify(row), 'EX', 300);
  return row;
}
```

> **Answers:** Cache stampede — when the key expires, every concurrent miss hits Postgres at once, and fixed 300 s TTLs expire together. Fix: singleflight (plus `SET NX` across pods) and TTL jitter, as below.

**Example (the fix):**
```js
const inflight = new Map(); // singleflight: one DB load per key per process
async function getProduct(id) {
  const hit = await redis.get(`product:${id}`);
  if (hit) return JSON.parse(hit);
  if (!inflight.has(id)) inflight.set(id, load(id).finally(() => inflight.delete(id)));
  return inflight.get(id);
}
async function load(id) {
  const row = await db.getProduct(id);
  const ttl = 300 + Math.floor(Math.random() * 60); // jitter: 300–359 s
  await redis.set(`product:${id}`, JSON.stringify(row), 'EX', ttl);
  return row;
}
```
**From my projects:** If you cached on the TELUS platform or Cvent APIs, explain the pattern, TTL and invalidation you really used.
> **Real interview moment:** A favourite GCC question: "the cache and the DB show different values — how did that happen and how do you stop it?" The follow-up is nearly always "so do you update the key or delete it on write?" — answer delete, and explain the race.

> **Quick check:**
> 1. On update, do you update the cache key or delete it — and why?
> 2. True or false: write-behind is a good fit for wallet balances — why?
> 3. Rate-limit keys keep vanishing under `allkeys-lru`. Fix?

> **Answers:** 1. Write the DB, then delete the key — racing updates can leave old data. 2. False — it can lose writes if the cache dies; never for money. 3. Keep sessions and limits in a separate Redis instance.

## C12. Distributed locks and Redlock caveats
> **Think first:** A nightly settlement cron runs on 5 Alkami pods and settles 5 times. How do you make only one run count?

**What it is:** A distributed lock makes sure only one process across many pods does a job at a time — e.g. one nightly settlement run. With Redis: `SET key token NX PX 30000`. **Redlock** takes the lock on a majority of several independent Redis nodes.\
**Why we need it:** A cron on 5 pods fires 5 times at 2 AM — you settle five times. But a lock with a timeout can expire while a paused process still thinks it owns it.\
**Picture it:** One key to the bank's strong room that auto-returns after 30 minutes. If the officer is still inside when it returns, two people end up in the room.
```mermaid
sequenceDiagram
  participant A as Worker A
  participant R as Redis
  participant B as Worker B
  A->>R: SET lock NX PX 30000 - ok
  Note over A: long GC pause, lock expires
  B->>R: SET lock NX - ok
  A->>R: writes as if still owner
```
**How it works:**
- Use a random token per owner and release with a Lua compare-and-delete, so you never delete someone else's lock.
- Even Redlock can give two owners after a process pause or clock jump. For correctness add a **fencing token** (a number that grows each time the lock is granted; storage rejects older numbers), or rely on the database (row lock, unique constraint, advisory lock), or etcd/ZooKeeper.
- In short: a Redis lock is fine for efficiency (avoid duplicate work). For money, trust DB constraints and idempotency.

**Real use case:** A nightly reconciliation job on K8s: a Redis lock avoids duplicate runs; a unique `(job_name, run_date)` row in Postgres means a second run can't commit.\
**Example:**
```js
const token = crypto.randomUUID();
const ok = await redis.set('lock:settlement', token, 'PX', 30000, 'NX'); // null if taken
const RELEASE = `if redis.call('get', KEYS[1]) == ARGV[1]
  then return redis.call('del', KEYS[1]) else return 0 end`;
await redis.eval(RELEASE, 1, 'lock:settlement', token); // delete only if still ours
```
**From my projects:** Your scheduled and queue jobs (BullMQ, n8n queue mode) are where duplicate runs bite — explain how you prevented them.
> **Fun fact:** In 2016 Martin Kleppmann published "How to do distributed locking", arguing Redlock is unsafe for correctness; Redis creator antirez replied with a public rebuttal. Interviewers love it when you know both sides.

> **Quick check:**
> 1. Why release a Redis lock with a Lua compare-and-delete?
> 2. True or false: Redlock alone is safe for money correctness — why?
> 3. What stops a second settlement run from committing?

> **Answers:** 1. So you never delete a lock another owner now holds. 2. False — a GC pause or clock jump can give two owners; use fencing tokens or DB constraints. 3. A unique `(job_name, run_date)` row in Postgres.

## C13. CAP and PACELC in plain words
`★★★ Must-know`
> **Think first:** The network splits during a UPI payment. Should the app show a balance anyway, or say "pending"?

**What it is:** **CAP:** when the network splits (a Partition), a distributed database must pick Consistency (refuse or wait rather than return stale data) or Availability (answer, maybe stale). **PACELC** adds: Else, when the network is fine, pick Latency or Consistency.\
**Why we need it:** Network splits happen, so "CA" isn't real for distributed systems. Every replicated store makes this trade-off — chosen per feature, not per company.\
**Picture it:** Bank branches lose the link to head office. Choice C: stop withdrawals until the link is back. Choice A: allow withdrawals and settle later, risking overdrafts.
```mermaid
flowchart TD
  P{"Network partition?"} -->|"yes"| PA["Pick C: refuse or wait, or A: answer, maybe stale"]
  P -->|"no"| EL["Pick L: fast, maybe stale, or C: wait for replicas"]
  PA --> X1["Ledger, payments: C"]
  PA --> X2["Catalog, likes, feed: A"]
```
**How it works:**
- Postgres with one primary behaves CP: if the primary is unreachable, writes stop until failover. Synchronous replicas trade latency for consistency (PC/EC).
- DynamoDB and Cassandra lean to availability and low latency (PA/EL) with tunable stronger reads; MongoDB with majority write and read concern leans to consistency.
- Eventual consistency means replicas agree once writes stop — design the UI for it ("payment processing…") and make retries safe with idempotency.

**Real use case:** In one app, the wallet balance is CP (strong, primary reads); reviews and like counts are AP (eventually consistent, cached).\
**Example:** A network split during a UPI payment: the ledger refuses to confirm (C) and shows "pending"; the offers banner keeps serving from cache (A).\
**From my projects:** For Alkami, say which data must be strongly consistent and which can be eventual — that split is the senior answer.
> **Fun fact:** CAP began as Eric Brewer's conjecture in a 2000 keynote and was formally proved by Gilbert and Lynch in 2002. PACELC came from Daniel Abadi about a decade later.

> **Quick check:**
> 1. What does PACELC add to CAP?
> 2. True or false: a replicated Postgres is a "CA" system — why?
> 3. Pick C or A: wallet balance; product like count.

> **Answers:** 1. With no partition you still trade Latency vs Consistency. 2. False — CA means not distributed; during failover it behaves CP. 3. Balance: C. Likes: A.

> **Draw from memory:** Where data lives in a Node backend. Must show: Node API pods, in-process L1 cache, Redis, PgBouncer, Postgres primary, read replica with async WAL lag, MongoDB. Check against the big-picture diagram at the top of this chapter.

# Part B — Interview questions

## Q1. A query is slow. How do you find and fix it?
`★★★ Must-know` · `Asked ~80/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`\
**Concept:** C2, C5 · **In one line:** Find it (pg_stat_statements, traces), read `EXPLAIN (ANALYZE, BUFFERS)`, fix the index, query shape or stats, then measure again.
> **Say it in the interview:** "I find the top queries by total time in `pg_stat_statements`, or the slow span in Datadog. Then `EXPLAIN (ANALYZE, BUFFERS)`: Seq Scans on big tables, estimates far from actual rows, huge Rows Removed by Filter, sorts spilling to disk. Fixes are usually a composite or partial index, rewriting an N+1 or OFFSET query, or running ANALYZE. Then I compare the plan again."

**Follow-up traps:** *"Index exists but isn't used?"* → Function on the column, type mismatch, low selectivity, or stale stats.

## Q2. What is a cache stampede? How do you stop it?
`★★★ Must-know` · `Asked ~82/100 (est.)` · `India: GCC · Mid-product · Service` · `Also: EU · US`\
**Concept:** C11 · **In one line:** A hot key expires and every request hits the DB; fix with singleflight, TTL jitter, stale-while-revalidate and an L1 cache.
> **Say it in the interview:** "When a hot key expires, thousands of misses hit Postgres together. I let only one loader rebuild it — a shared promise per process and a short SET NX lock across pods — while others wait briefly or get the stale value. Random jitter on TTLs stops keys expiring together, and a 5–10 second in-process LRU cache shields the hottest keys."

## Q3. Explain the CAP theorem. What about PACELC?
`★★★ Must-know` · `Asked ~80/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`\
**Concept:** C13 · **In one line:** During a partition pick consistency or availability; otherwise pick latency or consistency — choose per feature.
> **Say it in the interview:** "Partitions will happen, so the real choice is C or A while one lasts. For a ledger I choose consistency — show 'pending' rather than a wrong balance. For a catalog or likes, availability — slightly stale is fine. PACELC adds the everyday trade-off: even without a partition, waiting for replicas costs latency."

**Follow-up traps:** *"Is Postgres CA?"* → CA only means 'not distributed'; a replicated Postgres behaves CP during failover.

## Q4. SQL vs NoSQL — how do you choose?
`★★★ Must-know` · `Asked ~75/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`\
**Concept:** C1 · **In one line:** By access pattern and consistency need: Postgres for transactional, relational data; Mongo for self-contained flexible documents; Redis for speed, not truth.
> **Say it in the interview:** "I start from how the data is read and written. Money, orders and anything with joins and strict rules go to Postgres — and JSONB covers a lot of 'we need flexibility'. If each entity is read as one self-contained document with a varying shape, Mongo fits. Redis sits in front for caching, counters and locks."

**Follow-up traps:** *"Is NoSQL always faster?"* → No; it's fast for the access pattern it was modelled for and slow for the rest.

## Q5. What is an index? When should you not add one?
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`\
**Concept:** C2 · **In one line:** A sorted B-tree lookup that avoids full scans; skip it on low-selectivity columns, tiny tables, or write-heavy tables where nobody queries that column.
> **Say it in the interview:** "An index is a sorted structure pointing to rows, so the database seeks instead of scanning. Each index costs write time, memory and vacuum work, so I add indexes for real slow queries and drop unused ones using `pg_stat_user_indexes`."

## Q6. Why does composite index column order matter?
`★★★ Must-know` · `Asked ~65/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU · US`\
**Concept:** C2 · **In one line:** Leftmost prefix rule — `(a, b)` helps `a` and `a+b`, not `b` alone; equality columns first, then range or sort.
> **Say it in the interview:** "An index on (account_id, created_at) is sorted by account first, then time. It serves 'account X in a date range', but not 'all accounts in a date range'. So equality filters go first, the range or sort column last."

## Q7. What is ACID?
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`\
**Concept:** C3 · **In one line:** Atomicity, Consistency, Isolation, Durability — all-or-nothing, rules hold, no half-done views, survives crashes.
> **Say it in the interview:** "In a fund transfer, the debit and credit happen together or not at all — atomicity. Rules like 'balance can't go negative' hold — consistency. Two transfers don't see each other's half-done work — isolation. Once committed, it survives a crash because Postgres writes the WAL first — durability."

## Q8. Explain isolation levels and anomalies. What's Postgres's default?
`★★★ Must-know` · `Asked ~60/100 (est.)` · `India: GCC · Service · Mid-product` · `Also: EU · US`\
**Concept:** C3 · **In one line:** Read Committed (PG default) → Repeatable Read (snapshot) → Serializable (retry on 40001); anomalies: dirty, non-repeatable, phantom, lost update, write skew.
> **Say it in the interview:** "Postgres defaults to Read Committed — no dirty reads, but a re-read can change. Repeatable Read gives one snapshot for the whole transaction and errors on conflicting updates, but write skew can still happen. Serializable prevents all of these, but the app must retry serialization failures. Most of my code stays at Read Committed and uses atomic updates or row locks where it matters."

**Follow-up traps:** *"What is write skew?"* → Two transactions read the same rule, each writes a different row, and together they break it.

## Q9. Optimistic vs pessimistic locking?
`★★★ Must-know` · `Asked ~78/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`\
**Concept:** C4 · **In one line:** Pessimistic locks first (`FOR UPDATE`) for high contention; optimistic checks a version at write time for rare conflicts.
> **Say it in the interview:** "For a wallet that gets hit constantly I use `SELECT … FOR UPDATE` in a short transaction, locking accounts in a fixed order. For profile edits where conflicts are rare, a version column — update where the version matches, and on zero rows return 409 or retry. Optimistic never waits on locks, but under heavy contention it retries a lot."

**Follow-up traps:** *"How do you avoid deadlocks?"* → Lock rows in a fixed order, keep transactions short, retry the one Postgres aborts.

## Q10. Two users book the last seat at once. How do you stop overselling?
`★★★ Must-know` · `Asked ~65/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`\
**Concept:** C4, C3 · **In one line:** Make the check and the write one atomic statement (conditional UPDATE), or lock the row — never read-then-write in app code.
> **Say it in the interview:** "Like Tatkal: `UPDATE seats SET status='BOOKED', user_id=$2 WHERE id=$1 AND status='FREE'`. The row lock lets one transaction win; the other sees zero rows and gets 'sold out'. For stock counts, `UPDATE inventory SET qty = qty - 1 WHERE sku=$1 AND qty > 0`. For a flash sale I add a Redis pre-check to shed load, but the DB stays the source of truth."

## Q11. What is the N+1 problem?
`★★★ Must-know` · `Asked ~65/100 (est.)` · `India: Service · Mid-product · GCC` · `Also: EU · US`\
**Concept:** C5 · **In one line:** One query for the list plus one per item; fix with a JOIN, a batched `ANY($1)` query, eager loading or DataLoader.
> **Say it in the interview:** "Listing 100 orders and then fetching items per order is 101 queries. I spot it in traces as many identical short queries in one request, and fix it with one batched query or a join. In GraphQL, DataLoader batches per request."

## Q12. Why is OFFSET pagination slow? What do you use instead?
`★★★ Must-know` · `Asked ~76/100 (est.)` · `India: GCC · Mid-product · Service` · `Also: EU · US`\
**Concept:** C5 · **In one line:** OFFSET reads and throws away all skipped rows; keyset on `(created_at, id)` with a matching index jumps straight to the page.
> **Say it in the interview:** "`OFFSET 500000` makes Postgres walk 5 lakh rows only to discard them, and pages shift when new rows arrive. Keyset pagination uses the last row's `(created_at, id)` as a cursor with a composite index, so every page costs the same. The trade-off: no jumping to page 37."

## Q13. How do you handle read replicas and replica lag?
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: GCC · Service · Mid-product` · `Also: Dubai · EU · US`\
**Concept:** C7 · **In one line:** Fresh-must reads go to the primary (read-your-writes window of 2–5 s); the rest go to replicas; alert on lag.
> **Say it in the interview:** "Async replicas lag a little, so a user may not see their own change. After a write I send that user's reads to the primary for a few seconds, or compare LSNs. Balances and anything just changed read from the primary; reports, search and dashboards read from replicas. And I alert on lag."

## Q14. Partitioning vs sharding?
`★★★ Must-know` · `Asked ~60/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`\
**Concept:** C8 · **In one line:** Partitioning splits a table inside one server; sharding splits data across servers by a key — do it last.
> **Say it in the interview:** "Partitioning by month keeps a huge audit table fast and lets me drop old months instantly. Sharding is for when one server can't take the writes — I'd shard by tenant or account so most queries hit one shard. Cross-shard joins and resharding are painful, so first I use up indexes, caching, replicas and partitioning."

## Q15. MongoDB: embed or reference?
`★★★ Must-know` · `Asked ~74/100 (est.)` · `India: Service · Mid-product · GCC` · `Also: EU · US`\
**Concept:** C9 · **In one line:** Embed small, bounded data read together; reference growing or separately-read data — 16 MB document limit.
> **Say it in the interview:** "I model for the read. A customer's two addresses are embedded — one fetch. Their thousands of transactions are referenced in their own collection with an index on customerId, because arrays that grow forever hit the 16 MB limit and make every update rewrite a bigger document."

## Q16. Why is Redis fast? Which data structures have you used?
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`\
**Concept:** C10 · **In one line:** In memory, one command at a time (so atomic), efficient structures; Strings, Hashes, Sorted Sets, Lists/Streams for real use cases.
> **Say it in the interview:** "Redis keeps data in memory and runs commands one at a time, so each command is atomic without locks. I've used Strings for cache and counters, Hashes for sessions, Sorted Sets for sliding-window rate limits and delayed jobs, and Redis behind BullMQ queues. Multi-step logic goes into Lua."

## Q17. Cache-aside vs write-through vs write-behind? How do you invalidate?
`★★★ Must-know` · `Asked ~75/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`\
**Concept:** C11 · **In one line:** Cache-aside by default; on write update the DB then delete the key; TTL as the safety net; write-behind never for money.
> **Say it in the interview:** "Cache-aside: read Redis; on a miss read Postgres and set with a TTL. On update I write the DB and delete the key instead of updating it, to avoid race overwrites. Write-through keeps the cache warm at the cost of write latency; write-behind is fast but can lose data, so not for anything financial."

**Follow-up traps:** *"Cache and DB disagree after a crash?"* → TTL limits how long; for critical data, publish invalidation events through the outbox.

## Q18. Your database is the bottleneck. How do you scale it?
`★★★ Must-know` · `Asked ~60/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`\
**Concept:** C2, C5–C8, C11 · **In one line:** Measure, then in order: queries and indexes, pooling, caching, read replicas, partitioning, bigger instance, sharding last.
> **Say it in the interview:** "First I measure — top queries in pg_stat_statements, CPU, IO, connections. Then the cheap wins: indexes, fixing N+1 and OFFSET, PgBouncer. Next, cache hot reads in Redis and move reports to replicas. Then partition the biggest tables and scale the instance up. Sharding comes last because it changes the application. At every step I show before-and-after numbers."

## Q19. What are partial, covering and GIN indexes?
`★★☆ Should-know` · `Asked ~45/100 (est.)` · `India: GCC · Mid-product` · `Also: EU · US`\
**Concept:** C2 · **In one line:** Partial = only matching rows; covering = `INCLUDE` columns for index-only scans; GIN = JSONB, arrays, full-text.
> **Say it in the interview:** "A partial index on PENDING jobs stays tiny even with millions of finished jobs. A covering index lets Postgres answer from the index without touching the table. GIN indexes the keys inside JSONB, so `@>` containment queries are fast."

## Q20. Many workers poll one table. How do they not pick the same job?
`★★☆ Should-know` · `Asked ~45/100 (est.)` · `India: GCC · Mid-product` · `Also: EU · US`\
**Concept:** C4 · **In one line:** `SELECT … FOR UPDATE SKIP LOCKED LIMIT n` — each worker claims different rows without waiting.
> **Say it in the interview:** "Each worker runs a claim query with `FOR UPDATE SKIP LOCKED`, marks rows PROCESSING and commits. Locked rows are skipped, not waited on, so pods scale out cleanly. A `locked_at` timeout sends jobs from a crashed worker back to PENDING."

## Q21. "Too many connections" — how do you fix it?
`★★☆ Should-know` · `Asked ~58/100 (est.)` · `India: GCC · Service · Mid-product` · `Also: EU · US`\
**Concept:** C6 · **In one line:** Pool in the app, put PgBouncer (transaction mode) or RDS Proxy in front, and keep pool × replicas under the DB limit.
> **Say it in the interview:** "Each Postgres connection is a process, and pods × pool size quietly multiplies. I cap each pod's pool and put PgBouncer in transaction mode in front, so hundreds of Node or Lambda clients share 20–50 real connections. I watch for session features like SET or advisory locks that transaction mode breaks."

## Q22. What is the ESR rule for MongoDB indexes?
`★★☆ Should-know` · `Asked ~66/100 (est.)` · `India: Mid-product · GCC · Service` · `Also: EU`\
**Concept:** C9 · **In one line:** Order compound index fields as Equality, then Sort, then Range, so Mongo avoids a blocking in-memory sort.
> **Say it in the interview:** "For 'active prompts of tenant X from last week, newest updated first', the index is tenantId, status, then updatedAt, then createdAt. Equality narrows the slice, the sort comes free from index order, and the range filter scans inside it."

## Q23. How do you choose a shard key?
`★★☆ Should-know` · `Asked ~50/100 (est.)` · `India: GCC · Mid-product` · `Also: EU · US`\
**Concept:** C9, C8 · **In one line:** High cardinality, even write spread, present in most queries; avoid monotonic keys like `_id` or `createdAt`.
> **Say it in the interview:** "A monotonic key sends every new insert to the last chunk on one shard — a hot spot. I'd use `{ tenantId: 1, _id: 'hashed' }` or `{ tenantId: 1, bucketHour: 1 }`: writes spread out and tenant queries still hit a few shards instead of scatter-gather."

## Q24. Redis eviction policies and persistence?
`★★☆ Should-know` · `Asked ~54/100 (est.)` · `India: GCC · Mid-product · Service` · `Also: EU`\
**Concept:** C10, C11 · **In one line:** `noeviction` is the default; `allkeys-lru/lfu` for pure caches; RDB snapshots vs AOF log for durability.
> **Say it in the interview:** "For a pure cache I set maxmemory with `allkeys-lru` or `lfu`. If the same Redis holds sessions, rate-limit or lock keys, I move those to a separate instance or use `volatile-*` carefully so they aren't wiped. For persistence, RDB gives compact snapshots; AOF with everysec loses at most about a second."

## Q25. How do you build a distributed lock with Redis? Is Redlock safe?
`★★☆ Should-know` · `Asked ~50/100 (est.)` · `India: GCC · Mid-product` · `Also: EU · US`\
**Concept:** C12 · **In one line:** `SET NX PX` with a random token, Lua compare-and-delete to release; for correctness add fencing tokens or use DB constraints.
> **Say it in the interview:** "I acquire with SET NX and an expiry, store a random token, and release with a Lua script that deletes only if the token matches. Redlock spreads it over several nodes, but a GC pause or clock jump can still give two owners. So Redis locks avoid duplicate work; for money I rely on DB constraints or fencing tokens."

## Q26. Does MongoDB support transactions?
`★☆☆ Good-to-know` · `Asked ~40/100 (est.)` · `India: Service · Mid-product` · `Also: EU`\
**Concept:** C9, C3 · **In one line:** Yes — single-document writes are always atomic; multi-document ACID transactions exist since 4.0 but cost more.
> **Say it in the interview:** "Single-document updates are atomic, so I keep related changes in one document where I can. Multi-document transactions work on replica sets and sharded clusters, but they're slower, so I use them only when the model can't avoid it."

## Quick revision (must-know)

| Question | One-line answer | ★ | Asked (est.) |
|---|---|---|---|
| Q1 Slow query | pg_stat_statements → EXPLAIN ANALYZE → index or rewrite | ★★★ | ~80 |
| Q2 Stampede | Singleflight, TTL jitter, stale-while-revalidate, L1 | ★★★ | ~82 |
| Q3 CAP | C or A during partition; pick per feature | ★★★ | ~80 |
| Q4 SQL vs NoSQL | Access pattern and consistency decide; Postgres default | ★★★ | ~75 |
| Q7 ACID | All-or-nothing, rules hold, isolated, durable via WAL | ★★★ | ~70 |
| Q8 Isolation | RC default; RR snapshot; Serializable + retry | ★★★ | ~60 |
| Q9 Locking | FOR UPDATE for hot rows; version column for rare conflicts | ★★★ | ~78 |
| Q10 Last seat | Conditional UPDATE … WHERE status = 'FREE' | ★★★ | ~65 |
| Q11 N+1 | Batch with ANY($1), JOIN or DataLoader | ★★★ | ~65 |
| Q12 Pagination | Keyset on (created_at, id), not OFFSET | ★★★ | ~76 |
| Q13 Replica lag | Read-your-writes from primary for 2–5 s; alert on lag | ★★★ | ~70 |
| Q14 Partition vs shard | One server split vs many servers; shard last | ★★★ | ~60 |
| Q15 Embed vs reference | Embed bounded, reference growing; 16 MB cap | ★★★ | ~74 |
| Q16 Redis | In memory, atomic commands, right data type | ★★★ | ~70 |
| Q17 Cache patterns | Cache-aside, delete on write, TTL safety net | ★★★ | ~75 |
| Q18 Scale the DB | Index → pool → cache → replicas → partition → shard | ★★★ | ~60 |

# Grill drill

How a senior panel drills down. Answer each in one breath, then stop.

### Grill: Slow API to the database
1. *Where do you start?* → Top queries in pg_stat_statements, or the slow span in the Datadog trace.
2. *Plan shows a Seq Scan — fix?* → Composite index, equality columns first, then range or sort.
3. *Index exists but isn't used?* → Function on the column, type mismatch, low selectivity, or stale stats (`ANALYZE`).
4. *It's fine now, but traffic goes 10x?* → PgBouncer, cache hot reads, reports on replicas, partition big tables.
5. *How do you prove the fix?* → p95/p99 before and after, rows read per call, buffer hits vs reads.

### Grill: Wallet debit under concurrency
1. *Two debits hit one wallet together?* → One atomic `UPDATE … WHERE balance_paise >= $2`, or `FOR UPDATE` in a short transaction.
2. *Optimistic or pessimistic here?* → Hot wallet → pessimistic; rarely-touched record → version column.
3. *Transfer A→B and B→A deadlock?* → Always lock the lower account ID first; retry the aborted one.
4. *Client times out and retries?* → Idempotency key; same key returns the stored result ([Microservices C7](../04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#C7)).
5. *Why BIGINT paise, not float?* → `0.1 + 0.2 !== 0.3` in JS; integers keep money exact.
6. *How do you know the books are right?* → Double-entry rows sum to zero; nightly reconciliation against PSP files.

### Grill: Cache on sale day
1. *What do you cache, what not?* → Product, menu, config: yes. Balances and stock truth: no.
2. *How do you keep it fresh?* → Write DB, then delete the key; TTL as safety net.
3. *A hot key expires at 12:00 AM?* → Stampede: singleflight, TTL jitter, stale-while-revalidate.
4. *Redis goes down?* → Fall back to DB behind a circuit breaker and rate limit, L1 cache absorbs the hottest keys.
5. *Memory full and rate-limit keys vanish?* → Wrong eviction policy; separate instance for sessions and limits.
