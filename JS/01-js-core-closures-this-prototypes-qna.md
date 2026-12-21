# JavaScript Core

> **Tracking:** `Version: v2.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`

**Why this chapter matters:** Most Indian frontend or full-stack loops open with 15–20 minutes of JS core — event loop, closures, `this`, promises and "what will this print?". Dubai/EU/US ask the same, with fewer output puzzles.

**How to answer any JS question:** plain meaning in one line → the real bug it causes → the fix or interviewer twist.

**Read first (must-know):** C1–C6, Q1–Q11, Q14, Q16, Q17 · **Skip if short on time:** Q12, Q13, Q15

# Part A — Concepts in plain English

## C1. Event loop

> **Think first:** Your Alkami account page parses a 5 MB JSON on one click, and the loading spinner stops moving. Why does it freeze?

- **What it is:** JS runs on one thread. The event loop decides *what runs next* once the current code finishes.
- **Why we need it:** Otherwise one slow network call would freeze the page. Slow work waits outside and comes back as a callback.
- **Picture it:** One bank cashier. The current customer finishes (call stack). Then *all* priority-token holders go (microtasks). The hall display refreshes (paint). Then *one* normal token is called (macrotask).

```mermaid
flowchart LR
  A["Call stack runs sync code"] --> B["Drain ALL microtasks (then, await)"]
  B --> C["rAF callbacks, then paint"]
  C --> D["Run ONE macrotask (timer, click, message)"]
  D --> A
```

**How it works:** Sync code runs to completion. `await` splits a function — the rest becomes a microtask. After every task the *whole* microtask queue drains, even new ones. Paint comes about every 16.6 ms (60 Hz); `requestAnimationFrame` (rAF) runs just before it. Tasks over 50 ms block typing — split them (`setTimeout`, `scheduler.yield()`) or use a Web Worker.

> **Predict the output:** (the classic puzzle) Tag each line sync, micro or macro first.

```js
console.log('1');
setTimeout(() => console.log('2'), 0);
Promise.resolve().then(() => console.log('3'));
queueMicrotask(() => console.log('4'));
(async () => { console.log('5'); await null; console.log('6'); })();
console.log('7');
```

> **Answers:** `1 5 7 3 4 6 2` — sync lines 1, 5, 7 first; then microtasks in queue order: 3, 4, and 6 (the code after `await`); the timer 2 comes last.

- **Real use case:** A sale countdown freezes while a huge JSON is parsed in one go; chunking gives paint and clicks a turn.
- **From my projects:** In a TELUS-style translation UI, I'd append streamed text in small chunks so the UI keeps painting. Node's loop: [Node.js internals](../nodejs/01-nodejs-internals-eventloop-streams.md).

> **Real interview moment:** Many Indian service and GCC first rounds paste a `setTimeout`/`Promise`/`async` snippet and ask for the output. Follow-ups: "why?", then "what changes in Node with `process.nextTick`?".

> **Quick check:**
> 1. After one task finishes, how many microtasks run before the next paint?
> 2. True or false: `setTimeout(fn, 0)` runs before a `.then` callback — why?
> 3. A 2-second loop freezes typing in your Fuel-ix UI. Name two fixes.

> **Answers:** 1. All of them, even ones added while draining. 2. False — `.then` is a microtask; the timer is a macrotask and waits. 3. Chunk it (`setTimeout` / `scheduler.yield()`) or move it to a Web Worker.

## C2. Scope, hoisting, TDZ and closures

> **Think first:** A debounced search box on a bank's customer page — how does each keystroke "remember" the same timer, with no global variable?

- **What it is:** Scope = where a variable is visible. Hoisting = declarations are registered before code runs. A closure = a function that remembers the variables around it when it was created.
- **Why we need it:** Closures give private state without classes (counters, caches, timers). The TDZ (Temporal Dead Zone) turns "used before declared" into an error, not a silent `undefined`.
- **Picture it:** A dabbawala's tiffin. The function leaves home, but the tiffin (outer variables) travels with it and can be opened later.

```mermaid
flowchart LR
  A["Outer function creates count"] --> B["Returns inner function"]
  B --> C["Outer finishes, but count stays alive"]
  C --> D["GC frees count only when inner is unreachable"]
```

**How it works:** `var` is function-scoped, hoisted as `undefined`. `let`/`const` are block-scoped, hoisted but uninitialised until their line (TDZ → `ReferenceError`). `const` stops re-assignment, not mutation. Function declarations hoist fully; expressions do not. Leak trap: a closure held by `setInterval` or a window listener keeps big data alive until you clear it.

> **Predict the output:** (run each line on its own — hoisting, then a closure in a loop with `var` vs `let`)

```js
console.log(a); var a = 1;                                     // line 1
console.log(b); let b = 2;                                     // line 2
for (var i = 0; i < 3; i++) setTimeout(() => console.log(i)); // line 3
for (let j = 0; j < 3; j++) setTimeout(() => console.log(j)); // line 4
```

> **Answers:** 1. `undefined` (var hoisted). 2. `ReferenceError` (TDZ). 3. `3 3 3` — one shared function-scoped `i`. 4. `0 1 2` — `let` makes a new binding per iteration.

- **Real use case:** A per-user rate-limit counter or memo cache inside a closure — no globals, nobody else can touch it.
- **From my projects:** The Fuel-ix AI usage analytics filters used debounced handlers, each closure keeping its own timer.

> **Quick check:**
> 1. In one line, what is a closure?
> 2. True or false: `let` and `const` are not hoisted — why?
> 3. A closure in a window `scroll` listener holds a 50 MB report. How do you free it?

> **Answers:** 1. A function plus the outer variables it captured. 2. False — they are hoisted but stay in the TDZ till their line. 3. Remove the listener (cleanup); then GC can free the data.

## C3. `this`, prototypes and classes

> **Think first:** You pass `onClick={account.save}` and inside `save`, `this` is `undefined`. Who "called" the function?

- **What it is:** `this` is decided by *how* a function is called (arrows excepted). Prototypes are parent links objects use to share methods; `class` is cleaner syntax on top.
- **Why we need it:** One method on the prototype is shared by 10,000 objects instead of 10,000 copies.
- **Picture it:** "Ask the person left of the dot." `user.hi()` asks `user`. A bare `hi()` has nobody to ask.

```mermaid
flowchart TD
  A["How was it called?"] --> B["new Fn(): the new object"]
  A --> C["call, apply, bind: the given object"]
  A --> D["obj.fn(): obj"]
  A --> E["plain fn(): undefined in strict mode"]
  A --> F["arrow: outer this, never its own"]
```

**How it works:** Priority: `new` > `bind/call/apply` > `obj.method()` > plain call. Property lookup walks `obj → prototype → … → Object.prototype → null`. `class B extends A` wires the chain; `super()` must run before `this`. Class bodies are always strict.

> **Predict the output:** (`this` binding, strict mode)

```js
const user = { name: 'Asha', hi() { return this.name; } };
const f = user.hi;
console.log(user.hi());                // A
console.log(f.call({ name: 'Ravi' })); // B
const arrow = { name: 'Om', hi: () => this?.name };
console.log(arrow.hi());               // C (module top level)
console.log(f());                      // D
```

> **Answers:** A `'Asha'` (left of the dot). B `'Ravi'` (`call` sets `this`). C `undefined` — arrows take the outer `this`. D `TypeError` — plain call, `this` is `undefined`.

Prototype link: for `class Account { deposit() {} }`, `Object.getPrototypeOf(new Account()) === Account.prototype` is `true`.

- **Real use case:** `onClick={user.save}` loses `this`; fix with `() => user.save()` or `bind`.
- **From my projects:** In the Cvent first React migration, class components needed `this.handle = this.handle.bind(this)` — a common bug before hooks.

> **Fun fact:** Brendan Eich wrote the first version of JavaScript at Netscape in about 10 days in May 1995.

> **Quick check:**
> 1. Put these in priority order: plain call, `new`, `obj.fn()`, `bind`.
> 2. True or false: an arrow function is a good object method when it uses `this` — why?
> 3. 10,000 `Account` objects need `deposit()`. Where should the method live?

> **Answers:** 1. `new` > `bind` > `obj.fn()` > plain call. 2. False — an arrow has no own `this`; it uses the outer one. 3. Once on `Account.prototype` (a `class` method), shared by all.

## C4. Promises and async/await

> **Think first:** A banking dashboard calls accounts, offers and alerts APIs. The offers API is down. Should the whole page go blank?

- **What it is:** A Promise is an IOU for a future value: pending → fulfilled or rejected. `async/await` is a cleaner way to write `.then` chains.
- **Why we need it:** Deeply nested callbacks ("callback hell") are hard to read and lose errors. Promises give one `catch` path and easy combining.
- **Picture it:** A Swiggy order ID. You get it now; food comes later, or the order is cancelled.

```mermaid
flowchart TD
  P["Promise pending"] --> F["Fulfilled: then runs, then finally"]
  P --> R["Rejected: catch runs, then finally"]
```

**How it works:** `.then/.catch` callbacks always run as microtasks, even if already settled. `await` pauses only that function. `all` = all succeed (fails fast); `allSettled` = wait for all; `race` = first to settle; `any` = first success (`AggregateError` if all fail). `await` one-by-one in a loop is slow; start calls together and `await Promise.all(...)`.

**Example:**
```js
async function loadDashboard(api) {
  const [acc, offers] = await Promise.allSettled([api.accounts(), api.offers()]);
  if (acc.status === 'rejected') throw acc.reason; // must-have data
  return { acc: acc.value, offers: offers.value ?? [] }; // offers optional
}
```

- **Real use case:** A banking dashboard uses `allSettled` so a failed offers API does not blank the page.
- **From my projects:** On the Alkami banking platform, independent widgets load in parallel so one slow API does not hold the rest.

> **Quick check:**
> 1. Which combinator gives the first *success* and ignores failures?
> 2. True or false: `arr.forEach(async x => await save(x))` waits for every save — why?
> 3. Five independent API calls are awaited one by one in a loop. How do you speed it up?

> **Answers:** 1. `Promise.any`. 2. False — `forEach` ignores the returned promises; use `for...of` or `Promise.all(arr.map(...))`. 3. Start them together and `await Promise.all([...])`.

## C5. Equality, coercion and copying

> **Think first:** You copy a loan form with `{ ...form }`, change the city, and the original form changes too. Why?

- **What it is:** `===` compares type and value. `==` converts types first (coercion). A shallow copy copies one level; a deep copy copies every level.
- **Why we need it:** Most "weird JS" bugs are silent coercion, or nested objects still shared after a shallow copy.
- **Picture it:** A shallow copy is a photocopy of the file index — new index, same documents. A deep copy photocopies every document.

```mermaid
flowchart TD
  A["Need a copy"] --> B["Top level only: spread (shallow)"]
  A --> C["Nested too: structuredClone (deep)"]
  A --> D["JSON trick: loses Date, Map, undefined"]
```

**How it works:** `null == undefined` is true; with a number, strings/booleans become numbers; objects become primitives first. `NaN !== NaN` — use `Number.isNaN`. `typeof null` is `'object'` (old bug). `structuredClone` handles `Date`, `Map`, `Set`, circular refs; throws on functions and DOM nodes.

**Example:**
```js
'5' + 2;  '5' - 2;  [] == false;  0.1 + 0.2 === 0.3; // '52', 3, true, false
const a = { addr: { city: 'Pune' } };
const s = { ...a }; s.addr.city = 'Delhi';          // a changes too
const d = structuredClone(a); d.addr.city = 'Goa';  // a is safe
```

- **Real use case:** Spread-copying a loan form, then mutating `form.address.city`, changes the original — React sees no change.
- **From my projects:** In the Fuel-ix UI, Redux Toolkit (Immer) removed most nested-copy bugs.

> **Fun fact:** `typeof null === 'object'` is a bug from the very first JS engine. A 2013 proposal to fix it was dropped because it would break existing websites.

> **Quick check:**
> 1. What does `'5' - 2` give, and why?
> 2. True or false: `JSON.parse(JSON.stringify(x))` keeps a `Date` as a `Date` — why?
> 3. You need a safe deep copy of a nested object with a `Map`. Which API?

> **Answers:** 1. `3` — `-` turns the string into a number. 2. False — the `Date` becomes a string (and `undefined` is dropped). 3. `structuredClone`.

## C6. Higher-order functions, currying, debounce, throttle

> **Think first:** A customer types "Sharma" into a search box. How many API calls should go out — six or one?

- **What it is:** A higher-order function (HOF) takes or returns a function. Currying turns `f(a, b)` into `f(a)(b)`. Debounce runs *after* calls stop; throttle runs *at most once* per interval.
- **Why we need it:** A search box would hit the API on every key; scroll fires 100 times a second. Debounce and throttle cut that load.
- **Picture it:** Debounce = the lift waits till people stop entering. Throttle = the metro leaves every 5 minutes, full or not.

```mermaid
flowchart TD
  K["Many events (keys, scroll)"] --> D["Debounce: once after a quiet gap (search)"]
  K --> T["Throttle: once per time window (scroll)"]
```

**How it works:** Both are closures over a timer or timestamp. If you need `this`, use a normal function and `fn.apply(this, args)`. Currying checks `fn.length` to know when to call the real function.

**Example:**
```js
const debounce = (fn, ms) => {
  let t;
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
};
const throttle = (fn, ms) => {
  let at = 0;
  return (...args) => { if (Date.now() - at >= ms) { at = Date.now(); fn(...args); } };
};
const sum = (a) => (b) => (b === undefined ? a : sum(a + b)); // sum(1)(2)(3)() -> 6
```

- **Real use case:** Debounce a customer search (300 ms); throttle infinite-scroll checks.
- **From my projects:** For the TELUS Zendesk/Helpshift translation plugins, the natural fit is to debounce typing before calling translation. Polyfills: `JS/02-js-polyfills-and-output-puzzles.js`.

> **Real interview moment:** "Write debounce" is one of the most common live-coding asks in Indian frontend rounds. Candidates report the next step is "add a `leading` option" or "add `cancel()`".

> **Quick check:**
> 1. Debounce or throttle for a window `resize` handler that updates a chart?
> 2. True or false: debounce runs the first call straight away — why?
> 3. What does `sum(1)(2)(3)()` return with the curried `sum` above?

> **Answers:** 1. Throttle — at most once per window while resizing. 2. False — default (trailing) debounce runs only after calls stop. 3. `6`.

## C7. Collections and modules

> **Think first:** Your TELUS Chrome extension caches data per DOM node, and the host page keeps deleting nodes. Will your cache leak?

- **What it is:** `Map`/`Set` are keyed collections; `WeakMap`/`WeakSet` hold object keys *weakly*. ES Modules (ESM, `import`) and CommonJS (CJS, `require`) are the two module systems.
- **Why we need it:** A `Map` keyed by DOM nodes keeps them alive forever; `WeakMap` lets garbage collection (GC) clean up. ESM's static imports allow tree-shaking (dropping unused code).
- **Picture it:** `WeakMap` is a guest register in pencil — when the guest leaves, the entry fades by itself.

```mermaid
flowchart TD
  A["Object keys that must not block GC?"] -->|Yes| B["WeakMap: no size, not iterable"]
  A -->|No| C["Map: any key, ordered, has size"]
```

**How it works:** `Map` beats a plain object: any key type, insertion order, `size`, no prototype clashes. `WeakMap` keys must be objects (it also tracks visited objects in `deepClone`, Q10). ESM is parsed before running and supports top-level `await`; CJS loads synchronously at runtime. `Proxy` intercepts `get`/`set` (Vue 3, MobX); forward with `Reflect.get(target, prop, receiver)` so getters keep the right `this`.

**Example:**
```js
const meta = new WeakMap();
let el = { id: 'row-1' };
meta.set(el, { height: 40 });
el = null; // entry is now collectable, no leak
```

- **Real use case:** Cache layout per DOM node in a `WeakMap`; when the node goes, the entry goes.
- **From my projects:** In the TELUS MV3 Chrome extension, per-node state for injected UI suits a `WeakMap`, as host pages remove nodes freely.

> **Quick check:**
> 1. Name two things a `Map` gives you that a plain object does not.
> 2. True or false: you can loop over a `WeakMap` — why?
> 3. Your bundle ships unused lodash helpers. Which module system lets the bundler drop them?

> **Answers:** 1. Any key type, insertion order, `size` (and no prototype clashes). 2. False — it is not iterable, so GC can remove keys any time. 3. ESM — static `import` allows tree-shaking.

> **Draw from memory:** The event loop cycle. Must show: call stack, microtask queue (then / await), rAF + paint, one macrotask (timer / click), the loop back. Check against the diagram in C1.

# Part B — Interview questions

## Q1. Explain the event loop
`★★★ Must-know` · `Asked ~90/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Concept:** C1 · **In one line:** Sync code, then all microtasks, then paint, then one macrotask — repeat.

> **Say it:** "JS has one thread. Sync code runs on the call stack. When it empties, the engine drains the whole microtask queue — promise callbacks and `await` continuations. Then the browser may run rAF and paint, then picks one macrotask like a timer or click. In my projects I chunk long work so paint is never blocked."

- *Trap:* "Recursive `Promise.resolve().then(loop)` on click?" → Page freezes; microtasks never let paint run.

## Q2. Output-order puzzle (setTimeout vs Promise vs await)
`★★★ Must-know` · `Asked ~78/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU`

**Concept:** C1 example · **In one line:** Tag each line S (sync), Mi (micro), Ma (macro); print S, then Mi in queue order, then Ma.

> **Say it:** "I tag every line first — sync, microtask or macrotask. Sync lines print straight away, then the microtasks in the order they were queued, including code after each `await`, and the timers come last. So for the classic snippet I get 1 5 7 3 4 6 2, and I explain each step as I write it."

- *Trap:* "Code after `await`?" → A microtask, queued behind earlier microtasks.

## Q3. var vs let vs const, hoisting and TDZ
`★★★ Must-know` · `Asked ~78/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU`

**Concept:** C2 · **In one line:** `var` is function-scoped and starts `undefined`; `let`/`const` are block-scoped and throw in the TDZ; `const` blocks re-assignment only.

> **Say it:** "`var` is function-scoped and hoisted as `undefined`, so reading it early silently gives `undefined`. `let` and `const` are block-scoped; they are hoisted too but stay in the Temporal Dead Zone till their line, so early access throws. `const` only fixes the binding — I can still push into a `const` array. My default is `const`, `let` when I must re-assign, and never `var`."

- *Trap:* "Can you push into a `const` array?" → Yes; the binding is fixed, not the value.

## Q4. What is a closure? Where do you use it? Can it leak?
`★★★ Must-know` · `Asked ~85/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Concept:** C2 · **In one line:** A function plus the outer variables it captured; it leaks when a live timer or listener holds it.

> **Say it:** "A closure is a function that remembers its outer variables even after the outer function returns. I use it for private state — counters, memo caches, debounce timers. The catch is memory: if a timer or listener holds the closure, its data stays alive, so I always clean up in the `useEffect` return. To prove a leak I compare two Chrome heap snapshots."

- *Trap:* "`var` loop + `setTimeout` prints 3 3 3 — fix?" → Use `let`, or an IIFE capturing `i`.

## Q5. How is `this` decided? call vs apply vs bind?
`★★★ Must-know` · `Asked ~80/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Concept:** C3 · **In one line:** By the call site: `new` > explicit bind > `obj.method()` > plain call; arrows use outer `this`.

> **Say it:** "`this` is set at call time. With `new` it is the new object; with `call/apply/bind` it is what I pass — `call` takes args as a list, `apply` as an array, `bind` returns a new function for later. With `obj.fn()` it is `obj`; a plain call gives `undefined` in strict mode. Arrows have no own `this`, so they suit callbacks but not object methods."

- *Trap:* "Write a `bind` polyfill" → See `JS/02-js-polyfills-and-output-puzzles.js`.

## Q6. Prototypal inheritance vs classes
`★★★ Must-know` · `Asked ~60/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU`

**Concept:** C3 · **In one line:** Objects link to a parent via `[[Prototype]]`; lookups walk the chain; `class` is syntax over this.

> **Say it:** "Every object has a hidden link to a parent object. If a property is not on the object, JS walks up that chain till `Object.prototype`, then `null`. `class` and `extends` are cleaner syntax over the same chain — methods sit once on the prototype and all instances share them. I write classes in practice, but I can explain what they compile to."

- *Trap:* "`prototype` vs `__proto__`?" → `Fn.prototype` is the blueprint for instances; `__proto__` (`Object.getPrototypeOf`) is an object's actual parent.

## Q7. Promises vs callbacks; error handling with async/await
`★★★ Must-know` · `Asked ~80/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Concept:** C4 · **In one line:** Promises give chaining and one error path; with `await`, use `try/catch`.

> **Say it:** "Promises replaced nested callbacks with chaining and a single `catch`. With async/await the code reads like sync code and I handle errors with `try/catch`. For independent calls I start them together and `await Promise.all` — awaiting one by one in a loop is a slowness bug I often catch in reviews."

- *Trap:* "Does `forEach` wait for `await`?" → No. Use `for...of` (one by one) or `Promise.all(arr.map(...))`.

## Q8. Promise.all vs allSettled vs race vs any
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU`

**Concept:** C4 · **In one line:** all = all succeed (fail fast); allSettled = every result; race = first settled; any = first success.

> **Say it:** "`Promise.all` needs every call to succeed and fails on the first error. `allSettled` waits for all and gives me each status — I use it for a dashboard where one optional widget can fail without blanking the page. `race` takes whichever settles first, which is handy for a timeout, and `any` takes the first success, like trying two mirrors."

- *Trap:* "Implement `Promise.all`" → Store results by index, count, reject on first error, resolve `[]` for empty input.

## Q9. `==` vs `===`, coercion outputs
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · Mid-product` · `Also: Dubai`

**Concept:** C5 · **In one line:** `===` checks type and value; `==` converts first. Use `===`, except `x == null` to catch null and undefined.

> **Say it:** "`===` compares type and value with no conversion. `==` converts types first, which gives surprises like `[] == false` being true. I use `===` everywhere; the one place I allow `==` is `x == null`, which catches both `null` and `undefined` in one check."

- *Trap:* "`[] + {}`? `typeof NaN`?" → `'[object Object]'`, `'number'`.

## Q10. Shallow vs deep copy
`★★★ Must-know` · `Asked ~65/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU`

**Concept:** C5 · **In one line:** Spread copies one level; `structuredClone` copies all levels, even circular, but not functions.

> **Say it:** "Spread or `Object.assign` copies only the top level, so nested objects are still shared — change `copy.address.city` and the original changes too, and React may not re-render. For a real deep copy I use `structuredClone`, which handles `Date`, `Map` and circular refs. If they ask me to write one, I recurse with a `WeakMap` of seen objects so cycles don't loop forever."

- *Trap:* "Why not the JSON trick?" → Drops `undefined`/functions, `Date` becomes a string, circular objects crash.
- *Trap:* "Write `deepClone` that survives circular refs" → Remember each object in a `WeakMap`:

```js
function deepClone(v, seen = new WeakMap()) {
  if (v === null || typeof v !== 'object') return v;
  if (seen.has(v)) return seen.get(v);            // cycle: reuse the copy
  if (v instanceof Date) return new Date(v);
  const copy = Array.isArray(v) ? [] : Object.create(Object.getPrototypeOf(v));
  seen.set(v, copy);                                // store BEFORE recursing
  for (const k of Reflect.ownKeys(v)) copy[k] = deepClone(v[k], seen);
  return copy;
}
```

## Q11. Debounce vs throttle — write one
`★★★ Must-know` · `Asked ~78/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU`

**Concept:** C6 · **In one line:** Debounce runs after calls stop (search); throttle runs at most once per interval (scroll).

> **Say it:** "Both are closures over a timer. Debounce clears and resets the timer on every call, so only the last call runs after a quiet gap — good for search boxes. Throttle lets one call through per window — good for scroll and resize. For a translation plugin, I'd debounce typing so we call the API only once the agent pauses."

- *Trap:* "Leading vs trailing?" → Leading fires on the first call, trailing on the last.

## Q12. Currying and higher-order functions
`★★☆ Should-know` · `Asked ~55/100 (est.)` · `India: Service · Mid-product` · `Also: Dubai`

**Concept:** C6 · **In one line:** A HOF takes/returns functions; currying pre-fills args (`withTenant(id)(req)`).

- *Trap:* "Infinite `sum(1)(2)(3)()`" → Return a function until called with no args (C6).

## Q13. Map/Set vs WeakMap/WeakSet; ESM vs CommonJS
`★★☆ Should-know` · `Asked ~45/100 (est.)` · `India: GCC · Mid-product` · `Also: EU · US`

**Concept:** C7 · **In one line:** Weak versions let GC remove object keys; ESM is static and tree-shakable, CJS is runtime `require`.

- *Trap:* "Can CJS `require` an ESM file?" → Recent Node supports `require(esm)` for sync ESM *(as of Dec 2026)*; otherwise `import()`.

## Q14. Event bubbling and delegation
`★★★ Must-know` · `Asked ~60/100 (est.)` · `India: Service · Mid-product` · `Also: Dubai`

**Concept:** C1 (events are macrotasks) · **In one line:** Events capture down, then bubble up; one parent listener checks `event.target`.

> **Say it:** "A click first travels down from `window` to the target — the capture phase — and then bubbles back up. Delegation uses the bubble: one listener on the parent checks `event.target.closest('li')` instead of 1,000 listeners on rows, and it works for rows added later. React itself attaches its handlers at the root this way."

- *Trap:* "`stopPropagation` vs `preventDefault`?" → First stops bubbling; second stops the browser default (submit, link).

## Q15. Proxy and Reflect — how does reactivity work?
`★★☆ Should-know` · `Asked ~40/100 (est.)` · `India: GCC · Mid-product` · `Also: EU`

**Concept:** C7 · **In one line:** `Proxy` traps reads and writes on an object so a framework can track who read what and re-render on write; `Reflect` forwards the default behaviour safely.

- *Trap:* "Why `Reflect.get` and not `target[prop]`?" → It passes `receiver`, so getters that use `this` still work through the proxy.

## Q16. Write promisePool(tasks, limit)
`★★★ Must-know` · `Asked ~75/100 (est.)` · `India: GCC · Mid-product · AI-consult` · `Also: EU · US`

**Concept:** C4 · **In one line:** Start `limit` workers; each pulls the next index until tasks run out; results stay in input order.

> **Say it:** "I start `limit` async workers that share one `next` counter. Each worker takes the next index, awaits that task and stores the result at the same index, so the order is kept. `Promise.all` on the workers tells me when everything is done. I use this pattern to batch LLM or embedding calls so we don't hit the provider's rate limit."

```js
async function promisePool(tasks, limit) {
  const results = new Array(tasks.length);
  let next = 0;
  async function worker() {
    while (next < tasks.length) {
      const i = next++;                   // safe: JS is single-threaded
      results[i] = await tasks[i]();
    }
  }
  const n = Math.min(limit, tasks.length);
  await Promise.all(Array.from({ length: n }, worker));
  return results;                         // same order as tasks
}
```

- *Trap:* "One task fails?" → This rejects fast like `Promise.all`; wrap each call in `try/catch` to collect `allSettled`-style results.
- *Trap:* "Why not `Promise.all(tasks.map(t => t()))`?" → That starts all at once — no limit at all.

## Q17. Write an LRUCache with O(1) get and put
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU · US`

**Concept:** C7 · **In one line:** A `Map` keeps insertion order — on `get`, delete and re-insert; on overflow, evict the first key.

> **Say it:** "In JS I use a `Map` because it remembers insertion order. On every `get` I delete the key and set it again, so it moves to the newest end. On `put`, if the cache is full, I evict `keys().next().value`, which is the oldest. All operations are O(1); in other languages I'd use a hash map plus a doubly linked list."

```js
class LRUCache {
  constructor(cap) { this.cap = cap; this.map = new Map(); }
  get(key) {
    if (!this.map.has(key)) return -1;
    const val = this.map.get(key);
    this.map.delete(key); this.map.set(key, val);   // mark as newest
    return val;
  }
  put(key, val) {
    if (this.map.has(key)) this.map.delete(key);
    else if (this.map.size >= this.cap) this.map.delete(this.map.keys().next().value);
    this.map.set(key, val);
  }
}
```

- *Trap:* "Without `Map` order?" → Hash map + doubly linked list; move node to head on access, drop the tail.
- Runnable versions with tests: `staff-architect-forge/02-month1-core-dsa-and-js/03-js-async-machine-coding.js`.

## Quick revision (end of chapter)

| Question | One-line answer | ★ | Asked (est.) |
|---|---|---|---|
| Q1 Event loop | Sync → all micro → paint → one macro | ★★★ | ~90 |
| Q2 Output puzzle | Tag S / Mi / Ma, print in that order | ★★★ | ~78 |
| Q3 var/let/const, TDZ | Function vs block scope; TDZ throws | ★★★ | ~78 |
| Q4 Closure | Function + captured vars; clean up timers | ★★★ | ~85 |
| Q5 `this`, bind | new > bind > obj.fn() > plain; arrow = outer | ★★★ | ~80 |
| Q6 Prototypes | Chain lookup; class = sugar | ★★★ | ~60 |
| Q7 Promises, await | One error path; parallel with all | ★★★ | ~80 |
| Q8 Combinators | all / allSettled / race / any | ★★★ | ~70 |
| Q9 `==` vs `===` | Use ===; `x == null` is the exception | ★★★ | ~70 |
| Q10 Copy | Spread shallow; structuredClone deep | ★★★ | ~65 |
| Q11 Debounce/throttle | After quiet gap / once per window | ★★★ | ~78 |
| Q12 Currying, HOF | Functions in, functions out | ★★☆ | ~55 |
| Q13 Weak, modules | Weak keys GC-friendly; ESM tree-shakes | ★★☆ | ~45 |
| Q14 Delegation | One parent listener, check target | ★★★ | ~60 |
| Q15 Proxy, Reflect | Trap get/set for reactivity | ★★☆ | ~40 |
| Q16 promisePool | N workers pull next index; keep order | ★★★ | ~75 |
| Q17 LRU cache | Map order: re-insert on get, evict first key | ★★★ | ~70 |

# Grill drill

### Grill: The event loop
1. *"setTimeout 0 or Promise.then — which runs first?"* → Promise; it is a microtask.
2. *"Why do microtasks go first?"* → After every task the engine drains the whole microtask queue before paint or the next task.
3. *"A microtask keeps queueing another one?"* → The page freezes; paint and clicks never get a turn.
4. *"You must run 2 s of work — how, without freezing?"* → Chunk it with `setTimeout`/`scheduler.yield()`, or move it to a Web Worker.
5. *"Same code in Node?"* → `process.nextTick` runs before promise callbacks; phases go timers → poll → check (`setImmediate`).
6. *"How do you catch long tasks in production?"* → INP in RUM, Long Animation Frames API, then DevTools Performance to find the culprit.

### Grill: Closures
1. *"What is a closure?"* → A function plus the outer variables it captured.
2. *"Where have you used one?"* → Debounce timers, memo caches, private counters.
3. *"`var` loop prints 3 3 3 — why?"* → One function-scoped `i`; `let` makes a new binding per iteration.
4. *"Can a closure leak memory?"* → Yes, if a live timer or listener still holds it.
5. *"How do you find the leak?"* → Two heap snapshots before/after, compare, check Detached elements and Retainers.
6. *"How do you prevent it in React?"* → Cleanup in the `useEffect` return; `WeakMap` for per-object caches.
