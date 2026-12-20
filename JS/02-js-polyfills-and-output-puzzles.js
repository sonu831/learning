/**
 * Version: v2027.1.8 | Year: 2027 (#Year-2027) | Last-Read: Unread | Status: [ ] Unread
 * JavaScript Polyfills, Object Utilities & Async Output Puzzles (Runnable)
 * Tags: #2027-Plan #M1-Jan2027 #R1-Screen #JavaScript
 * Run: node JS/02-js-polyfills-and-output-puzzles.js
 */

const assert = require('assert');

// ---------------------------------------------------------------------------
// 1. Function.prototype.myBind / myCall / myApply
// ---------------------------------------------------------------------------
Function.prototype.myCall = function (context, ...args) {
  const ctx = context == null ? globalThis : Object(context);
  const sym = Symbol('fn');
  ctx[sym] = this;
  try {
    return ctx[sym](...args);
  } finally {
    delete ctx[sym];
  }
};

Function.prototype.myBind = function (context, ...presetArgs) {
  const fn = this;
  return function bound(...laterArgs) {
    // Preserve `new` constructor behavior if called with `new`
    if (new.target) {
      return new fn(...presetArgs, ...laterArgs);
    }
    return fn.apply(context, [...presetArgs, ...laterArgs]);
  };
};

// ---------------------------------------------------------------------------
// 2. Array.prototype.myReduce & myFlat(depth)
// ---------------------------------------------------------------------------
Array.prototype.myReduce = function (cb, initialValue) {
  if (this.length === 0 && arguments.length < 2) {
    throw new TypeError('Reduce of empty array with no initial value');
  }
  let acc = arguments.length >= 2 ? initialValue : this[0];
  let start = arguments.length >= 2 ? 0 : 1;
  for (let i = start; i < this.length; i++) {
    if (i in this) acc = cb(acc, this[i], i, this);
  }
  return acc;
};

function flattenArray(arr, depth = 1) {
  const out = [];
  for (const item of arr) {
    if (Array.isArray(item) && depth > 0) {
      out.push(...flattenArray(item, depth - 1));
    } else {
      out.push(item);
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// 3. Deep Merge & Deep Freeze (Completes JS/SaiRamSomanaboina interview list)
// ---------------------------------------------------------------------------
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function deepMerge(target, source) {
  const out = { ...target };
  for (const [k, v] of Object.entries(source)) {
    if (FORBIDDEN_KEYS.has(k)) continue; // Prevent prototype pollution!
    if (
      v !== null &&
      typeof v === 'object' &&
      !Array.isArray(v) &&
      out[k] !== null &&
      typeof out[k] === 'object' &&
      !Array.isArray(out[k])
    ) {
      out[k] = deepMerge(out[k], v);
    } else {
      out[k] = v;
    }
  }
  return out;
}

function deepFreeze(obj) {
  if (obj === null || typeof obj !== 'object') return obj;
  Object.freeze(obj);
  for (const val of Object.values(obj)) {
    if (!Object.isFrozen(val)) deepFreeze(val);
  }
  return obj;
}

// ---------------------------------------------------------------------------
// 4. Query String Serialize & Parse
// ---------------------------------------------------------------------------
function toQueryString(params) {
  return Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== null)
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
    .join('&');
}

function parseQueryString(qs) {
  const clean = qs.startsWith('?') ? qs.slice(1) : qs;
  if (!clean) return {};
  return clean.split('&').reduce((acc, pair) => {
    const [rawK, rawV = ''] = pair.split('=');
    acc[decodeURIComponent(rawK)] = decodeURIComponent(rawV);
    return acc;
  }, {});
}

// ---------------------------------------------------------------------------
// 5. Currying (`sum(1)(2)(3)()`) & Pipe
// ---------------------------------------------------------------------------
function currySum(a) {
  return function next(b) {
    if (b === undefined) return a;
    return currySum(a + b);
  };
}

const pipe = (...fns) => (x) => fns.reduce((v, f) => f(v), x);

// ---------------------------------------------------------------------------
// 6. Event Loop Order Verification (Sync -> Microtasks -> Macrotask)
// ---------------------------------------------------------------------------
async function verifyEventLoopOrder() {
  const trace = [];
  trace.push('sync-1');
  setTimeout(() => trace.push('macro-timeout'), 0);
  Promise.resolve()
    .then(() => {
      trace.push('micro-1');
      return Promise.resolve();
    })
    .then(() => trace.push('micro-2'));
  trace.push('sync-2');
  await new Promise((r) => setTimeout(r, 15));
  assert.deepStrictEqual(trace, ['sync-1', 'sync-2', 'micro-1', 'micro-2', 'macro-timeout']);
}

// ---------------------------------------------------------------------------
// 7. Lightweight Redux / Zustand Store (Nagarro / Persistent / Mid-Size Round 1-2)
// ---------------------------------------------------------------------------
function createStore(reducer, initialState) {
  let state = initialState;
  const listeners = new Set();

  return {
    getState: () => state,
    dispatch: (action) => {
      state = reducer(state, action);
      for (const fn of [...listeners]) fn(state);
      return action;
    },
    subscribe: (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
}

// ---------------------------------------------------------------------------
// 8. Async Series Runner (Sequential Pipeline Passing Output -> Next Step)
// ---------------------------------------------------------------------------
async function runSeries(tasks, initialValue) {
  let acc = initialValue;
  for (const task of tasks) {
    acc = await task(acc);
  }
  return acc;
}

// ---------------------------------------------------------------------------
// Self-Tests
// ---------------------------------------------------------------------------
async function runTests() {
  function greet(greeting, punct) {
    return `${greeting} ${this.name}${punct}`;
  }
  assert.strictEqual(greet.myCall({ name: 'Yogendra' }, 'Hi', '!'), 'Hi Yogendra!');
  const bound = greet.myBind({ name: 'Alkami' }, 'Hello');
  assert.strictEqual(bound('?'), 'Hello Alkami?');

  assert.strictEqual([1, 2, 3, 4].myReduce((a, b) => a + b, 0), 10);
  assert.deepStrictEqual(flattenArray([1, [2, [3, [4]]]], 2), [1, 2, 3, [4]]);

  assert.deepStrictEqual(
    deepMerge({ a: 1, nested: { x: 1, y: 2 } }, { nested: { y: 9, z: 3 } }),
    { a: 1, nested: { x: 1, y: 9, z: 3 } }
  );
  const frozen = deepFreeze({ cfg: { port: 3000 } });
  assert.strictEqual(Object.isFrozen(frozen.cfg), true);

  const qs = toQueryString({ role: 'Staff AI', page: 2, skip: null });
  assert.strictEqual(qs, 'role=Staff%20AI&page=2');
  assert.deepStrictEqual(parseQueryString(`?${qs}`), { role: 'Staff AI', page: '2' });

  assert.strictEqual(currySum(1)(2)(3)(4)(), 10);
  const doubleThenAdd1 = pipe((n) => n * 2, (n) => n + 1);
  assert.strictEqual(doubleThenAdd1(5), 11);

  await verifyEventLoopOrder();

  // Prototype pollution guard check
  const malicious = JSON.parse('{"__proto__":{"polluted":true},"safe":1}');
  const mergedSafe = deepMerge({}, malicious);
  assert.strictEqual(({}).polluted, undefined);
  assert.strictEqual(mergedSafe.safe, 1);

  // 7. createStore
  const store = createStore(
    (s, a) => (a.type === 'INC' ? { count: s.count + 1 } : s),
    { count: 0 }
  );
  const seenCounts = [];
  const unsub = store.subscribe((s) => seenCounts.push(s.count));
  store.dispatch({ type: 'INC' });
  store.dispatch({ type: 'INC' });
  unsub();
  store.dispatch({ type: 'INC' });
  assert.deepStrictEqual(seenCounts, [1, 2]);
  assert.strictEqual(store.getState().count, 3);

  // 8. runSeries
  const seriesRes = await runSeries(
    [
      async (x) => x + 1,
      async (x) => x * 10,
      async (x) => `val=${x}`,
    ],
    2
  );
  assert.strictEqual(seriesRes, 'val=30');

  console.log('All 8 JavaScript polyfill, store & output puzzle suites passed.');
}

runTests().catch((e) => {
  console.error(e);
  process.exit(1);
});
