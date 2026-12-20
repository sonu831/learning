# 10 — MongoDB & PostgreSQL Coding / Query Drills (2026 Product & Service Rounds)

> **Tracking:** `Version: v1.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`
> **Recency & Weightage:** `Last 2–3 Years Only (2024–2026)` | `★★★` Core (`~70–92/100 loops`) · `★★☆` Frequent (`~40–65/100 loops`) · `★☆☆` Specialist (`~15–35/100 loops`)

Directly matched to your resume stack (`PostgreSQL`, `MongoDB`, `Redis`, `RabbitMQ`).

---

## Part A: MongoDB Drills (MongoDB / Swiggy / TELUS Style)

### 1. Compound Index Design — The ESR Rule (Equality, Sort, Range) `★★★` `2024–26 · Asked ~82/100 loops`
**Question:** *"Design the optimal MongoDB index for querying active tenant prompts sorted by newest, created within the last 7 days."*
```js
// Query:
db.prompts.find({
  tenantId: "t_123",          // Equality
  status: "ACTIVE",           // Equality
  createdAt: { $gte: weekAgo } // Range
}).sort({ updatedAt: -1 });   // Sort
```
**Answer (ESR Order):**
```js
db.prompts.createIndex({ tenantId: 1, status: 1, updatedAt: -1, createdAt: 1 });
```
- **Why:** Equality fields first narrow the B-tree slice; Sort (`updatedAt: -1`) comes next so Mongo avoids an in-memory blocking sort (`SORT` stage > 32MB limit); Range (`createdAt`) comes last.

### 2. Shard Key Selection (Avoiding Hot-Spotting) `★★★` `2024–26 · Asked ~78/100 loops`
**Question:** *"Why is `{ _id: 1 }` or `{ createdAt: 1 }` a terrible shard key for high-write ingestion logs?"*
- **Trap:** Monotonically increasing keys route 100% of new inserts to the **last chunk on a single shard** (write hot-spot).
- **Fix:** Use a high-cardinality compound key `{ tenantId: 1, _id: "hashed" }` or `{ tenantId: 1, bucketHour: 1 }` so writes distribute evenly while tenant-scoped reads stay targeted to fewer shards (avoiding scatter-gather).

### 3. Embedding vs. Referencing (16 MB Doc Limit & Unbounded Arrays) `★★★` `2024–26 · Asked ~76/100 loops`
- **Embed** when 1-to-few bounded data is read together atomically (e.g., prompt template + 5 version metadata tags).
- **Reference** when 1-to-many can grow unboundedly (e.g., 100K AI usage events per tenant -> separate `usage_events` collection with `tenantId` + TTL index, never an unbounded array inside the `tenants` document!).

### 4. Optimistic Concurrency Control (OCC) Without Heavy Locks `★★★` `2024–26 · Asked ~74/100 loops`
```js
// Atomic compare-and-swap update using version __v
const res = await db.wallets.updateOne(
  { _id: walletId, __v: expectedVersion, balanceCents: { $gte: debitCents } },
  { $inc: { balanceCents: -debitCents, __v: 1 } }
);
if (res.matchedCount === 0) throw new ConflictError('Concurrent modification or insufficient funds');
```

---

## Part B: PostgreSQL Drills (Alkami / Razorpay / EPAM Style)

### 1. Keyset Cursor Pagination (Replaces `OFFSET 500000`) `★★★` `2024–26 · Asked ~80/100 loops`
**Why `OFFSET` fails:** Postgres scans and discards 500,000 rows before returning 20.
```sql
-- Composite index supporting tie-breaker:
CREATE INDEX idx_audit_tenant_cursor
  ON audit_logs (tenant_id, created_at DESC, id DESC);

-- Query next page:
SELECT id, action, created_at
FROM audit_logs
WHERE tenant_id = $1
  AND (created_at, id) < ($2, $3)
ORDER BY created_at DESC, id DESC
LIMIT 20;
```

### 2. Transactional Outbox Worker Using `FOR UPDATE SKIP LOCKED` `★★★` `2024–26 · Asked ~82/100 loops`
**Question:** *"How do multiple Node.js worker pods poll a Postgres `outbox_events` table concurrently without processing the same row twice?"*
```sql
WITH claimed AS (
  SELECT id
  FROM outbox_events
  WHERE status = 'PENDING' AND next_retry_at <= NOW()
  ORDER BY created_at ASC
  FOR UPDATE SKIP LOCKED
  LIMIT 50
)
UPDATE outbox_events o
SET status = 'PROCESSING', locked_at = NOW()
FROM claimed c
WHERE o.id = c.id
RETURNING o.*;
```
- **Why `SKIP LOCKED`:** Non-blocking across concurrent worker pods—each pod claims distinct rows without waiting on row locks.

### 3. Partial + GIN Indexes (Real-World Tuning) `★★★` `2024–26 · Asked ~76/100 loops`
```sql
-- Partial index: tiny index covering only active/unprocessed rows
CREATE INDEX idx_jobs_pending ON jobs (created_at) WHERE status = 'PENDING';

-- GIN index: fast JSONB metadata containment queries (`metadata @> '{"env":"prod"}'`)
CREATE INDEX idx_logs_meta_gin ON service_logs USING GIN (metadata jsonb_path_ops);
```
