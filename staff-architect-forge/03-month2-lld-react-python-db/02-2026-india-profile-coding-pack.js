/**
 * Version: v2027.1.1 | Year: 2027 (#Year-2027) | Last-Read: Unread | Status: [ ] Unread
 * Tags: #2027-Plan #M2-Feb2027 #R1-Screen #R2-MachineCoding #Razorpay #EPAM #MongoDB #Swiggy
 * 08 — 2026 India Product-to-Service Profile Coding Pack (Runnable)
 * Run: node staff-architect-forge/coding/08-2026-india-profile-coding-pack.js
 *
 * Strictly mapped to Yogendra's verified stack:
 *   Node.js, TypeScript/JS, Fintech/Alkami, RAG/Multi-Agent (ADEPT/Fuel-ix), MongoDB/Postgres.
 */

const assert = require('assert');
const { Transform, Readable } = require('stream');
const { pipeline } = require('stream/promises');
const crypto = require('crypto');

// ---------------------------------------------------------------------------
// 1. KeyedTaskQueue: Sequential per userId/tenantId, Parallel across users
// (Asked at Razorpay / Fintech / RabbitMQ partitioning rounds)
// ---------------------------------------------------------------------------
class KeyedTaskQueue {
  constructor() {
    this.chains = new Map();
  }

  enqueue(key, taskFn) {
    const prev = this.chains.get(key) || Promise.resolve();
    const next = prev.then(
      () => taskFn(),
      () => taskFn() // keep queue alive even if an earlier task failed
    );
    const cleanup = next.finally(() => {
      if (this.chains.get(key) === cleanup) {
        this.chains.delete(key);
      }
    });
    this.chains.set(key, cleanup);
    return next;
  }
}

// ---------------------------------------------------------------------------
// 2. Keyset Cursor Pagination (Replaces slow OFFSET on millions of rows)
// (Asked at Flipkart / MongoDB / Postgres backend rounds)
// ---------------------------------------------------------------------------
function paginateCursor(rows, { afterCreatedAt = null, afterId = null, limit = 10 } = {}) {
  // Assume rows are sorted by (createdAt DESC, id DESC)
  const filtered = afterCreatedAt === null
    ? rows
    : rows.filter(
        (r) =>
          r.createdAt < afterCreatedAt ||
          (r.createdAt === afterCreatedAt && r.id < afterId)
      );

  const page = filtered.slice(0, limit);
  const hasMore = filtered.length > limit;
  const last = page[page.length - 1];
  const nextCursor = hasMore && last ? { afterCreatedAt: last.createdAt, afterId: last.id } : null;
  return { items: page, nextCursor, hasMore };
}

// ---------------------------------------------------------------------------
// 3. Idempotent API Executor (Payload Hash Check + In-Flight Dedup)
// (Asked at Razorpay / EPAM / Alkami Fintech rounds)
// ---------------------------------------------------------------------------
class IdempotentExecutor {
  constructor() {
    this.records = new Map(); // key -> { hash, status, promise, result }
  }

  _hash(payload) {
    return crypto.createHash('sha256').update(JSON.stringify(payload)).digest('hex');
  }

  async execute(key, payload, handlerFn) {
    const hash = this._hash(payload);
    const existing = this.records.get(key);

    if (existing) {
      if (existing.hash !== hash) {
        const err = new Error('Idempotency key reused with different payload');
        err.statusCode = 422;
        throw err;
      }
      if (existing.status === 'IN_PROGRESS') {
        return existing.promise; // coalesce duplicate concurrent retry
      }
      return existing.result;
    }

    const promise = (async () => {
      try {
        const result = await handlerFn(payload);
        this.records.set(key, { hash, status: 'COMPLETED', result });
        return result;
      } catch (err) {
        this.records.delete(key); // allow clean retry on transient failure
        throw err;
      }
    })();

    this.records.set(key, { hash, status: 'IN_PROGRESS', promise });
    return promise;
  }
}

// ---------------------------------------------------------------------------
// 4. Deep Reactive Observable using Proxy + Reflect
// (Asked at Swiggy / Senior JS internals rounds)
// ---------------------------------------------------------------------------
function createObservable(target, onChange) {
  const proxyCache = new WeakMap();

  function wrap(obj, path = []) {
    if (obj === null || typeof obj !== 'object') return obj;
    if (proxyCache.has(obj)) return proxyCache.get(obj);

    const proxy = new Proxy(obj, {
      get(t, prop, receiver) {
        const val = Reflect.get(t, prop, receiver);
        return wrap(val, [...path, String(prop)]);
      },
      set(t, prop, value, receiver) {
        const oldVal = t[prop];
        const ok = Reflect.set(t, prop, value, receiver);
        if (ok && oldVal !== value) {
          onChange({ path: [...path, String(prop)].join('.'), oldVal, newVal: value });
        }
        return ok;
      },
    });
    proxyCache.set(obj, proxy);
    return proxy;
  }

  return wrap(target);
}

// ---------------------------------------------------------------------------
// 5. Parallel Sub-Agents with Per-Agent Timeout & Fallback (ADEPT / EPAM 2026)
// ---------------------------------------------------------------------------
async function runSubAgentsWithFallback(agents, timeoutMs) {
  const withTimeout = (agent) =>
    new Promise((resolve) => {
      let settled = false;
      const timer = setTimeout(() => {
        if (!settled) {
          settled = true;
          resolve({ name: agent.name, ok: false, data: agent.fallback(), reason: 'timeout' });
        }
      }, timeoutMs);

      Promise.resolve()
        .then(() => agent.run())
        .then(
          (data) => {
            if (!settled) {
              settled = true;
              clearTimeout(timer);
              resolve({ name: agent.name, ok: true, data });
            }
          },
          (err) => {
            if (!settled) {
              settled = true;
              clearTimeout(timer);
              resolve({ name: agent.name, ok: false, data: agent.fallback(), reason: err.message });
            }
          }
        );
    });

  return Promise.all(agents.map(withTimeout));
}

// ---------------------------------------------------------------------------
// 6. Resumable Chunked File Uploader (React -> Node -> S3 Multipart Pattern)
// (Asked at EPAM Full Stack 2026)
// ---------------------------------------------------------------------------
async function uploadChunksResumable(chunks, uploadedSet, uploadChunkFn, concurrency = 2) {
  const pendingIndices = [];
  for (let i = 0; i < chunks.length; i++) {
    if (!uploadedSet.has(i)) pendingIndices.push(i);
  }

  let cursor = 0;
  async function worker() {
    while (cursor < pendingIndices.length) {
      const idx = pendingIndices[cursor++];
      await uploadChunkFn(idx, chunks[idx]);
      uploadedSet.add(idx);
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(concurrency, pendingIndices.length) }, () => worker())
  );
  return uploadedSet;
}

// ---------------------------------------------------------------------------
// 7. Sentence-Boundary Semantic Chunker with Overlap (RAG Ingestion, EPAM 2026)
// ---------------------------------------------------------------------------
function semanticSentenceChunker(text, maxChars = 100, overlapSentences = 1) {
  const sentences = text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (sentences.length === 0) return [];
  const chunks = [];
  let i = 0;

  while (i < sentences.length) {
    let curr = [];
    let len = 0;
    let j = i;
    while (j < sentences.length) {
      const addLen = (curr.length ? 1 : 0) + sentences[j].length;
      if (curr.length > 0 && len + addLen > maxChars) break;
      curr.push(sentences[j]);
      len += addLen;
      j++;
    }
    chunks.push(curr.join(' '));
    if (j >= sentences.length) break;
    i = Math.max(i + 1, j - overlapSentences);
  }
  return chunks;
}

// ---------------------------------------------------------------------------
// 8. Circular Bounded Queue using Modulo Arithmetic (MongoDB Round 1)
// ---------------------------------------------------------------------------
class CircularQueue {
  constructor(capacity) {
    if (capacity <= 0) throw new Error('Capacity must be > 0');
    this.buf = new Array(capacity);
    this.cap = capacity;
    this.head = 0;
    this.tail = 0;
    this.size = 0;
  }

  enqueue(val) {
    if (this.size === this.cap) return false;
    this.buf[this.tail] = val;
    this.tail = (this.tail + 1) % this.cap;
    this.size++;
    return true;
  }

  dequeue() {
    if (this.size === 0) return null;
    const val = this.buf[this.head];
    this.buf[this.head] = undefined;
    this.head = (this.head + 1) % this.cap;
    this.size--;
    return val;
  }
}

// ---------------------------------------------------------------------------
// 9. Node.js Backpressure Batch Transform Stream (Swiggy / Node.js 2026)
// ---------------------------------------------------------------------------
class BatchTransformStream extends Transform {
  constructor(batchSize) {
    super({ objectMode: true });
    this.batchSize = batchSize;
    this.buffer = [];
  }

  _transform(chunk, _enc, cb) {
    this.buffer.push(chunk);
    if (this.buffer.length >= this.batchSize) {
      this.push(this.buffer);
      this.buffer = [];
    }
    cb();
  }

  _flush(cb) {
    if (this.buffer.length > 0) {
      this.push(this.buffer);
      this.buffer = [];
    }
    cb();
  }
}

// ---------------------------------------------------------------------------
// Self-Tests
// ---------------------------------------------------------------------------
async function runTests() {
  // 1. KeyedTaskQueue
  const kq = new KeyedTaskQueue();
  const log = [];
  await Promise.all([
    kq.enqueue('u1', async () => { await new Promise((r) => setTimeout(r, 25)); log.push('u1-1'); }),
    kq.enqueue('u1', async () => { log.push('u1-2'); }),
    kq.enqueue('u2', async () => { log.push('u2-1'); }),
  ]);
  assert.ok(log.indexOf('u1-1') < log.indexOf('u1-2'));
  assert.strictEqual(log[0], 'u2-1'); // u2 didn't wait for u1

  // 2. paginateCursor
  const rows = [
    { createdAt: 300, id: 9 },
    { createdAt: 200, id: 5 },
    { createdAt: 200, id: 3 },
    { createdAt: 100, id: 1 },
  ];
  const p1 = paginateCursor(rows, { limit: 2 });
  assert.deepStrictEqual(p1.items.map((r) => r.id), [9, 5]);
  const p2 = paginateCursor(rows, { ...p1.nextCursor, limit: 2 });
  assert.deepStrictEqual(p2.items.map((r) => r.id), [3, 1]);
  assert.strictEqual(p2.hasMore, false);

  // 3. IdempotentExecutor
  const idem = new IdempotentExecutor();
  let execCount = 0;
  const [resA, resB] = await Promise.all([
    idem.execute('k1', { amt: 500 }, async () => {
      execCount++;
      await new Promise((r) => setTimeout(r, 15));
      return { txId: 'tx_1' };
    }),
    idem.execute('k1', { amt: 500 }, async () => {
      execCount++;
      return { txId: 'tx_2' };
    }),
  ]);
  assert.strictEqual(execCount, 1);
  assert.strictEqual(resA.txId, 'tx_1');
  assert.strictEqual(resB.txId, 'tx_1');
  await assert.rejects(() => idem.execute('k1', { amt: 999 }, async () => ({})), /different payload/);

  // 4. createObservable
  const changes = [];
  const state = createObservable({ user: { role: 'staff' } }, (c) => changes.push(c));
  state.user.role = 'principal';
  assert.deepStrictEqual(changes, [{ path: 'user.role', oldVal: 'staff', newVal: 'principal' }]);

  // 5. runSubAgentsWithFallback
  const agentOut = await runSubAgentsWithFallback([
    { name: 'logs', run: async () => ['err1'], fallback: () => [] },
    { name: 'git', run: async () => { await new Promise((r) => setTimeout(r, 60)); return ['sha']; }, fallback: () => ['timeout-fallback'] },
    { name: 'rag', run: async () => { throw new Error('503'); }, fallback: () => ['cached-runbook'] },
  ], 20);
  assert.deepStrictEqual(agentOut.map((a) => [a.name, a.ok, a.data]), [
    ['logs', true, ['err1']],
    ['git', false, ['timeout-fallback']],
    ['rag', false, ['cached-runbook']],
  ]);

  // 6. uploadChunksResumable
  const uploaded = new Set([0, 2]); // chunk 0 and 2 already uploaded before drop
  const sentNow = [];
  await uploadChunksResumable(['c0', 'c1', 'c2', 'c3'], uploaded, async (idx) => {
    sentNow.push(idx);
  }, 2);
  assert.deepStrictEqual(sentNow.sort(), [1, 3]);
  assert.strictEqual(uploaded.size, 4);

  // 7. semanticSentenceChunker
  const chunks = semanticSentenceChunker('First sentence. Second sentence. Third sentence.', 35, 1);
  assert.deepStrictEqual(chunks, [
    'First sentence. Second sentence.',
    'Second sentence. Third sentence.',
  ]);

  // 8. CircularQueue
  const cq = new CircularQueue(2);
  assert.strictEqual(cq.enqueue('a'), true);
  assert.strictEqual(cq.enqueue('b'), true);
  assert.strictEqual(cq.enqueue('c'), false);
  assert.strictEqual(cq.dequeue(), 'a');
  assert.strictEqual(cq.enqueue('c'), true);
  assert.strictEqual(cq.dequeue(), 'b');
  assert.strictEqual(cq.dequeue(), 'c');

  // 9. BatchTransformStream
  const batches = [];
  const batcher = new BatchTransformStream(2);
  batcher.on('data', (b) => batches.push(b));
  await pipeline(Readable.from([1, 2, 3, 4, 5]), batcher);
  assert.deepStrictEqual(batches, [[1, 2], [3, 4], [5]]);

  console.log('All 9 2026 India Product-to-Service coding suites passed.');
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
