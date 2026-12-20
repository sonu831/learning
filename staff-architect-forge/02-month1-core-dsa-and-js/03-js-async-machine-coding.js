/**
 * Version: v2027.1.8 | Year: 2027 (#Year-2027) | Last-Read: Unread | Status: [ ] Unread
 * Tags: #2027-Plan #M1-Jan2027 #R1-Screen #JS-Async #Concurrency #Atlassian #Flipkart
 * Staff Full Stack & AI Engineer — Runnable JS Coding Interview Practice
 * Run: node interview-prep/04-js-coding-practice.js
 */

const assert = require('assert');

// ---------------------------------------------------------------------------
// 1. O(1) LRU Cache (Map preserves insertion order in JS)
// Time: O(1) get/put | Space: O(capacity)
// ---------------------------------------------------------------------------
class LRUCache {
  constructor(capacity) {
    if (capacity <= 0) throw new Error('Capacity must be > 0');
    this.capacity = capacity;
    this.cache = new Map();
  }

  get(key) {
    if (!this.cache.has(key)) return -1;
    const val = this.cache.get(key);
    this.cache.delete(key);
    this.cache.set(key, val);
    return val;
  }

  put(key, value) {
    if (this.cache.has(key)) {
      this.cache.delete(key);
    } else if (this.cache.size >= this.capacity) {
      const oldestKey = this.cache.keys().next().value;
      this.cache.delete(oldestKey);
    }
    this.cache.set(key, value);
  }
}

// ---------------------------------------------------------------------------
// 2. Async Concurrency Pool (essential for LLM / API batching)
// Preserves input order, rejects fast on first error or collects settled.
// ---------------------------------------------------------------------------
async function promisePool(tasks, concurrency) {
  if (concurrency <= 0) throw new Error('Concurrency must be > 0');
  const results = new Array(tasks.length);
  let nextIndex = 0;

  async function worker() {
    while (nextIndex < tasks.length) {
      const idx = nextIndex++;
      results[idx] = await tasks[idx]();
    }
  }

  const workers = Array.from(
    { length: Math.min(concurrency, tasks.length) },
    () => worker()
  );
  await Promise.all(workers);
  return results;
}

// ---------------------------------------------------------------------------
// 3. Retry with Exponential Backoff + Full Jitter (for 429 / 503 resilience)
// ---------------------------------------------------------------------------
async function retryWithBackoff(fn, { retries = 3, baseDelayMs = 20, maxDelayMs = 500 } = {}) {
  let attempt = 0;
  while (true) {
    try {
      return await fn(attempt);
    } catch (err) {
      if (attempt >= retries) throw err;
      const cap = Math.min(maxDelayMs, baseDelayMs * 2 ** attempt);
      const jitterDelay = Math.floor(Math.random() * cap);
      await new Promise((r) => setTimeout(r, jitterDelay));
      attempt++;
    }
  }
}

// ---------------------------------------------------------------------------
// 4. Sliding Window Rate Limiter (per-key / per-tenant)
// ---------------------------------------------------------------------------
class SlidingWindowRateLimiter {
  constructor(maxRequests, windowMs) {
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;
    this.hits = new Map();
  }

  allow(key, now = Date.now()) {
    const cutoff = now - this.windowMs;
    const timestamps = (this.hits.get(key) || []).filter((t) => t > cutoff);
    if (timestamps.length >= this.maxRequests) {
      this.hits.set(key, timestamps);
      return false;
    }
    timestamps.push(now);
    this.hits.set(key, timestamps);
    return true;
  }
}

// ---------------------------------------------------------------------------
// 5. Debounce with Cancel & Flush
// ---------------------------------------------------------------------------
function debounce(fn, waitMs) {
  let timer = null;
  let lastArgs = null;
  let lastThis = null;

  function debounced(...args) {
    lastArgs = args;
    lastThis = this;
    clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
      fn.apply(lastThis, lastArgs);
    }, waitMs);
  }

  debounced.cancel = () => {
    clearTimeout(timer);
    timer = null;
  };

  debounced.flush = () => {
    if (timer) {
      clearTimeout(timer);
      timer = null;
      fn.apply(lastThis, lastArgs);
    }
  };

  return debounced;
}

// ---------------------------------------------------------------------------
// 6. Deep Clone (Handles Arrays, Objects, Date, RegExp, Map, Set & Circular Refs)
// ---------------------------------------------------------------------------
function deepClone(value, seen = new WeakMap()) {
  if (value === null || typeof value !== 'object') return value;
  if (seen.has(value)) return seen.get(value);

  if (value instanceof Date) return new Date(value.getTime());
  if (value instanceof RegExp) return new RegExp(value.source, value.flags);

  if (value instanceof Map) {
    const copy = new Map();
    seen.set(value, copy);
    for (const [k, v] of value.entries()) {
      copy.set(deepClone(k, seen), deepClone(v, seen));
    }
    return copy;
  }

  if (value instanceof Set) {
    const copy = new Set();
    seen.set(value, copy);
    for (const v of value.values()) {
      copy.add(deepClone(v, seen));
    }
    return copy;
  }

  const copy = Array.isArray(value) ? [] : Object.create(Object.getPrototypeOf(value));
  seen.set(value, copy);
  for (const key of Reflect.ownKeys(value)) {
    copy[key] = deepClone(value[key], seen);
  }
  return copy;
}

// ---------------------------------------------------------------------------
// 7. Topological Sort (Agent Workflow / Task DAG Execution Order)
// Time: O(V + E) | Detects cycles
// ---------------------------------------------------------------------------
function topoSort(nodes, edges) {
  const adj = new Map(nodes.map((n) => [n, []]));
  const inDegree = new Map(nodes.map((n) => [n, 0]));

  for (const [from, to] of edges) {
    adj.get(from).push(to);
    inDegree.set(to, inDegree.get(to) + 1);
  }

  const queue = [];
  for (const [node, deg] of inDegree.entries()) {
    if (deg === 0) queue.push(node);
  }

  const order = [];
  while (queue.length > 0) {
    const curr = queue.shift();
    order.push(curr);
    for (const next of adj.get(curr)) {
      inDegree.set(next, inDegree.get(next) - 1);
      if (inDegree.get(next) === 0) queue.push(next);
    }
  }

  if (order.length !== nodes.length) {
    throw new Error('Cycle detected in workflow DAG');
  }
  return order;
}

// ---------------------------------------------------------------------------
// 8. Merge Overlapping Intervals (Calendar / Log Window Correlation)
// Time: O(n log n) | Space: O(n)
// ---------------------------------------------------------------------------
function mergeIntervals(intervals) {
  if (intervals.length <= 1) return intervals.map((i) => [...i]);
  const sorted = [...intervals].sort((a, b) => a[0] - b[0]);
  const merged = [[...sorted[0]]];

  for (let i = 1; i < sorted.length; i++) {
    const [start, end] = sorted[i];
    const last = merged[merged.length - 1];
    if (start <= last[1]) {
      last[1] = Math.max(last[1], end);
    } else {
      merged.push([start, end]);
    }
  }
  return merged;
}

// ---------------------------------------------------------------------------
// 9. Token Bucket Rate Limiter (Burst + Sustained Refill for LLM / API Gateway)
// Time: O(1) | Space: O(tenants)
// ---------------------------------------------------------------------------
class TokenBucketLimiter {
  constructor(capacity, refillPerSec) {
    this.capacity = capacity;
    this.refillPerSec = refillPerSec;
    this.buckets = new Map();
  }

  allow(key, cost = 1, nowMs = Date.now()) {
    const state = this.buckets.get(key) || { tokens: this.capacity, lastMs: nowMs };
    const elapsedSec = Math.max(0, (nowMs - state.lastMs) / 1000);
    state.tokens = Math.min(this.capacity, state.tokens + elapsedSec * this.refillPerSec);
    state.lastMs = nowMs;

    if (state.tokens < cost) {
      this.buckets.set(key, state);
      return false;
    }
    state.tokens -= cost;
    this.buckets.set(key, state);
    return true;
  }
}

// ---------------------------------------------------------------------------
// 10. Circuit Breaker (CLOSED -> OPEN -> HALF_OPEN for LLM / Downstream APIs)
// ---------------------------------------------------------------------------
class CircuitBreaker {
  constructor({ failureThreshold = 3, cooldownMs = 1000, nowFn = () => Date.now() } = {}) {
    this.failureThreshold = failureThreshold;
    this.cooldownMs = cooldownMs;
    this.nowFn = nowFn;
    this.state = 'CLOSED';
    this.failures = 0;
    this.openedAt = 0;
  }

  async exec(fn) {
    if (this.state === 'OPEN') {
      if (this.nowFn() - this.openedAt < this.cooldownMs) {
        throw new Error('Circuit is OPEN');
      }
      this.state = 'HALF_OPEN';
    }

    try {
      const result = await fn();
      this.failures = 0;
      this.state = 'CLOSED';
      return result;
    } catch (err) {
      this.failures++;
      if (this.state === 'HALF_OPEN' || this.failures >= this.failureThreshold) {
        this.state = 'OPEN';
        this.openedAt = this.nowFn();
      }
      throw err;
    }
  }
}

// ---------------------------------------------------------------------------
// 11. Trie (Prefix Autocomplete / Prompt & Command Search)
// ---------------------------------------------------------------------------
class Trie {
  constructor() {
    this.root = { children: new Map(), isEnd: false };
  }

  insert(word) {
    let node = this.root;
    for (const ch of word) {
      if (!node.children.has(ch)) {
        node.children.set(ch, { children: new Map(), isEnd: false });
      }
      node = node.children.get(ch);
    }
    node.isEnd = true;
  }

  autocomplete(prefix, limit = 5) {
    let node = this.root;
    for (const ch of prefix) {
      if (!node.children.has(ch)) return [];
      node = node.children.get(ch);
    }
    const results = [];
    const dfs = (curr, path) => {
      if (results.length >= limit) return;
      if (curr.isEnd) results.push(path);
      for (const [ch, next] of curr.children.entries()) {
        dfs(next, path + ch);
      }
    };
    dfs(node, prefix);
    return results;
  }
}

// ---------------------------------------------------------------------------
// 12. Incremental SSE Chunk Parser (Streaming LLM Responses Across TCP Chunks)
// ---------------------------------------------------------------------------
function createSSEParser(onEvent) {
  let buffer = '';
  return (chunk) => {
    buffer += chunk;
    const frames = buffer.split('\n\n');
    buffer = frames.pop() || '';
    for (const frame of frames) {
      const dataLines = frame
        .split('\n')
        .filter((line) => line.startsWith('data:'))
        .map((line) => line.slice(5).trimStart());
      if (dataLines.length > 0) {
        onEvent(dataLines.join('\n'));
      }
    }
  };
}

// ---------------------------------------------------------------------------
// 13. Promise.all & Promise.allSettled Polyfills (Classic JS Round 1)
// ---------------------------------------------------------------------------
function myPromiseAll(items) {
  return new Promise((resolve, reject) => {
    const arr = Array.from(items);
    if (arr.length === 0) return resolve([]);
    const results = new Array(arr.length);
    let done = 0;
    arr.forEach((p, idx) => {
      Promise.resolve(p).then(
        (val) => {
          results[idx] = val;
          done++;
          if (done === arr.length) resolve(results);
        },
        (err) => reject(err)
      );
    });
  });
}

function myPromiseAllSettled(items) {
  return myPromiseAll(
    Array.from(items).map((p) =>
      Promise.resolve(p).then(
        (value) => ({ status: 'fulfilled', value }),
        (reason) => ({ status: 'rejected', reason })
      )
    )
  );
}

// ---------------------------------------------------------------------------
// 14. EventEmitter (on / off / once / emit — Micro-Frontend Pub/Sub)
// ---------------------------------------------------------------------------
class EventEmitter {
  constructor() {
    this.events = new Map();
  }
  on(event, fn) {
    if (!this.events.has(event)) this.events.set(event, new Set());
    this.events.get(event).add(fn);
    return () => this.off(event, fn);
  }
  off(event, fn) {
    this.events.get(event)?.delete(fn);
  }
  once(event, fn) {
    const wrapper = (...args) => {
      this.off(event, wrapper);
      fn(...args);
    };
    return this.on(event, wrapper);
  }
  emit(event, ...args) {
    const listeners = this.events.get(event);
    if (!listeners) return;
    for (const fn of [...listeners]) fn(...args);
  }
}

// ---------------------------------------------------------------------------
// 15. Flatten Nested Object with Dot Keys (Classic Indian JS Screen)
// ---------------------------------------------------------------------------
function flattenObject(obj, prefix = '', out = {}) {
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
      flattenObject(v, key, out);
    } else if (Array.isArray(v)) {
      v.forEach((item, idx) => {
        if (item !== null && typeof item === 'object') {
          flattenObject(item, `${key}.${idx}`, out);
        } else {
          out[`${key}.${idx}`] = item;
        }
      });
    } else {
      out[key] = v;
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// 16. LRU + TTL Cache (Atlassian / Flipkart Round 1-2 Favorite)
// ---------------------------------------------------------------------------
class TTLCache {
  constructor(capacity, nowFn = () => Date.now()) {
    this.capacity = capacity;
    this.nowFn = nowFn;
    this.map = new Map();
  }
  get(key) {
    const entry = this.map.get(key);
    if (!entry) return null;
    if (entry.expiresAt <= this.nowFn()) {
      this.map.delete(key);
      return null;
    }
    this.map.delete(key);
    this.map.set(key, entry);
    return entry.value;
  }
  put(key, value, ttlMs) {
    if (this.map.has(key)) this.map.delete(key);
    else if (this.map.size >= this.capacity) {
      // Evict first expired or oldest entry
      const now = this.nowFn();
      let evicted = false;
      for (const [k, v] of this.map.entries()) {
        if (v.expiresAt <= now) {
          this.map.delete(k);
          evicted = true;
          break;
        }
      }
      if (!evicted) this.map.delete(this.map.keys().next().value);
    }
    this.map.set(key, { value, expiresAt: this.nowFn() + ttlMs });
  }
}

// ---------------------------------------------------------------------------
// 17. Singleflight Async Memoization (Prevents Cache Stampede in Node.js)
// ---------------------------------------------------------------------------
function memoizeSingleflight(asyncFn) {
  const inflight = new Map();
  return async (key) => {
    if (inflight.has(key)) return inflight.get(key);
    const promise = Promise.resolve()
      .then(() => asyncFn(key))
      .finally(() => inflight.delete(key));
    inflight.set(key, promise);
    return promise;
  };
}

// ---------------------------------------------------------------------------
// 18. Throttle (Leading + Trailing for Scroll / Resize / Telemetry)
// ---------------------------------------------------------------------------
function throttle(fn, waitMs) {
  let lastCall = 0;
  let timer = null;
  let pendingArgs = null;

  return function throttled(...args) {
    const now = Date.now();
    const remaining = waitMs - (now - lastCall);
    if (remaining <= 0) {
      clearTimeout(timer);
      timer = null;
      lastCall = now;
      fn.apply(this, args);
    } else {
      pendingArgs = args;
      if (!timer) {
        timer = setTimeout(() => {
          lastCall = Date.now();
          timer = null;
          fn.apply(this, pendingArgs);
          pendingArgs = null;
        }, remaining);
      }
    }
  };
}

// ---------------------------------------------------------------------------
// Self-Tests
// ---------------------------------------------------------------------------
async function runTests() {
  // 1. LRUCache
  const lru = new LRUCache(2);
  lru.put('a', 1);
  lru.put('b', 2);
  assert.strictEqual(lru.get('a'), 1);
  lru.put('c', 3); // evicts 'b'
  assert.strictEqual(lru.get('b'), -1);
  assert.strictEqual(lru.get('c'), 3);

  // 2. promisePool
  let active = 0;
  let maxActive = 0;
  const tasks = [1, 2, 3, 4, 5].map((n) => async () => {
    active++;
    maxActive = Math.max(maxActive, active);
    await new Promise((r) => setTimeout(r, 10));
    active--;
    return n * 10;
  });
  const poolRes = await promisePool(tasks, 2);
  assert.deepStrictEqual(poolRes, [10, 20, 30, 40, 50]);
  assert.strictEqual(maxActive, 2);

  // 3. retryWithBackoff
  let calls = 0;
  const retryRes = await retryWithBackoff(
    async () => {
      calls++;
      if (calls < 3) throw new Error('429');
      return 'ok';
    },
    { retries: 3, baseDelayMs: 5, maxDelayMs: 20 }
  );
  assert.strictEqual(retryRes, 'ok');
  assert.strictEqual(calls, 3);

  // 4. SlidingWindowRateLimiter
  const limiter = new SlidingWindowRateLimiter(2, 1000);
  assert.strictEqual(limiter.allow('t1', 100), true);
  assert.strictEqual(limiter.allow('t1', 200), true);
  assert.strictEqual(limiter.allow('t1', 300), false);
  assert.strictEqual(limiter.allow('t1', 1101), true);

  // 5. debounce
  let count = 0;
  const inc = debounce(() => count++, 20);
  inc();
  inc();
  inc.flush();
  assert.strictEqual(count, 1);

  // 6. deepClone (circular + Map/Set/Date)
  const orig = { a: 1, d: new Date(1000), s: new Set([1, 2]) };
  orig.self = orig;
  const cloned = deepClone(orig);
  assert.notStrictEqual(cloned, orig);
  assert.strictEqual(cloned.self, cloned);
  assert.strictEqual(cloned.d.getTime(), 1000);
  assert.ok(cloned.s.has(2));

  // 7. topoSort
  const order = topoSort(
    ['ingest', 'chunk', 'embed', 'rerank', 'answer'],
    [
      ['ingest', 'chunk'],
      ['chunk', 'embed'],
      ['embed', 'rerank'],
      ['rerank', 'answer'],
    ]
  );
  assert.deepStrictEqual(order, ['ingest', 'chunk', 'embed', 'rerank', 'answer']);
  assert.throws(() => topoSort(['a', 'b'], [['a', 'b'], ['b', 'a']]), /Cycle/);

  // 8. mergeIntervals
  assert.deepStrictEqual(
    mergeIntervals([[1, 3], [2, 6], [8, 10], [15, 18]]),
    [[1, 6], [8, 10], [15, 18]]
  );

  // 9. TokenBucketLimiter
  const tb = new TokenBucketLimiter(5, 2); // 5 burst, 2/sec
  assert.strictEqual(tb.allow('tenantA', 3, 0), true);
  assert.strictEqual(tb.allow('tenantA', 3, 0), false);
  assert.strictEqual(tb.allow('tenantA', 3, 500), true); // +1 token in 0.5s -> 3 tokens

  // 10. CircuitBreaker
  let clock = 0;
  const cb = new CircuitBreaker({ failureThreshold: 2, cooldownMs: 500, nowFn: () => clock });
  await assert.rejects(() => cb.exec(async () => { throw new Error('boom'); }));
  await assert.rejects(() => cb.exec(async () => { throw new Error('boom'); }));
  assert.strictEqual(cb.state, 'OPEN');
  await assert.rejects(() => cb.exec(async () => 'ok'), /Circuit is OPEN/);
  clock = 600;
  assert.strictEqual(await cb.exec(async () => 'recovered'), 'recovered');
  assert.strictEqual(cb.state, 'CLOSED');

  // 11. Trie
  const trie = new Trie();
  ['rag', 'rate-limit', 'react', 'redis'].forEach((w) => trie.insert(w));
  assert.deepStrictEqual(trie.autocomplete('re', 5), ['react', 'redis']);

  // 12. createSSEParser
  const events = [];
  const feed = createSSEParser((data) => events.push(data));
  feed('data: {"tok":"He"}\n\nda');
  feed('ta: {"tok":"llo"}\n\ndata: [DONE]\n\n');
  assert.deepStrictEqual(events, ['{"tok":"He"}', '{"tok":"llo"}', '[DONE]']);

  // 13. myPromiseAll / myPromiseAllSettled
  assert.deepStrictEqual(await myPromiseAll([1, Promise.resolve(2), 3]), [1, 2, 3]);
  const settled = await myPromiseAllSettled([Promise.resolve('ok'), Promise.reject('err')]);
  assert.strictEqual(settled[0].status, 'fulfilled');
  assert.strictEqual(settled[1].status, 'rejected');

  // 14. EventEmitter
  const bus = new EventEmitter();
  let hits = 0;
  const unsub = bus.on('ping', (n) => { hits += n; });
  bus.once('ping', (n) => { hits += n * 10; });
  bus.emit('ping', 2); // +2 +20 = 22
  bus.emit('ping', 2); // +2 = 24
  unsub();
  bus.emit('ping', 2); // unchanged
  assert.strictEqual(hits, 24);

  // 15. flattenObject
  assert.deepStrictEqual(
    flattenObject({ a: { b: 1, c: [10, { d: 20 }] } }),
    { 'a.b': 1, 'a.c.0': 10, 'a.c.1.d': 20 }
  );

  // 16. TTLCache
  let ttlClock = 100;
  const ttlCache = new TTLCache(2, () => ttlClock);
  ttlCache.put('k1', 'v1', 50);
  ttlCache.put('k2', 'v2', 200);
  assert.strictEqual(ttlCache.get('k1'), 'v1');
  ttlClock = 160;
  assert.strictEqual(ttlCache.get('k1'), null); // expired
  assert.strictEqual(ttlCache.get('k2'), 'v2');

  // 17. memoizeSingleflight
  let dbCalls = 0;
  const fetchUser = memoizeSingleflight(async (id) => {
    dbCalls++;
    await new Promise((r) => setTimeout(r, 10));
    return { id };
  });
  const [u1, u2, u3] = await Promise.all([fetchUser('42'), fetchUser('42'), fetchUser('42')]);
  assert.strictEqual(dbCalls, 1);
  assert.strictEqual(u1.id, '42');
  assert.strictEqual(u2, u3);

  // 18. throttle
  let tCount = 0;
  const throttledInc = throttle(() => tCount++, 30);
  throttledInc();
  throttledInc();
  assert.strictEqual(tCount, 1);
  await new Promise((r) => setTimeout(r, 45));
  assert.strictEqual(tCount, 2);

  console.log('All 18 JS/Async coding test suites passed.');
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
