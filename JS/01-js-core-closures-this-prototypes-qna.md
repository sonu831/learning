# JavaScript Core Interview Q&As (Senior / Staff Bar)

> **Tracking:** `Version: v1.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`
> **Recency & Weightage:** `Last 2–3 Years Only (2024–2026)` | `★★★` Core (`~70–92/100 loops`) · `★★☆` Frequent (`~40–65/100 loops`) · `★☆☆` Specialist (`~15–35/100 loops`)

---

### How to Answer JS Core Questions in Indian Interviews
Do **not** just recite textbook definitions. In Razorpay, Flipkart, EPAM, or Atlassian interviews, always follow this 3-step formula:
1. **Simple 1-line meaning** (plain English),
2. **Real example** (why bugs happen in production),
3. **Interviewer twist / how to fix it**.

---

### 1. Browser Event Loop vs. Node.js Event Loop (With Flow Diagram) `★★★` `2024–26 · Asked ~92/100 loops`
**Why this matters:** When your React page freezes during a Flipkart sale countdown or a Node API drops responses, it is almost always an Event Loop priority issue.

```mermaid
flowchart LR
  Stack["1. Call Stack (Sync JS)"] --> Micro["2. Drain ALL Microtasks (Promise.then, queueMicrotask)"]
  Micro --> Paint["3. Browser rAF + UI Paint (~16.6ms)"]
  Paint --> Macro["4. Pick ONE Macrotask (setTimeout, Click, MessageChannel)"]
  Macro --> Stack
```

- **Simple Analogy:** Think of **Sync code** as the customer currently at the bank counter, **Microtasks (`Promise.then`)** as VIP customers who jump right behind the current customer before the counter closes for lunch, and **Macrotasks (`setTimeout`)** as the next day's queue after **UI Paint** happens.
- **Node.js Difference:** Between every phase (`timers -> pending -> poll -> check -> close`), `process.nextTick()` drains **even before** `Promise.then`.
- **What Question Can Be Asked Like That:**
  - *Interviewer Trap:* *"If I put a recursive `Promise.resolve().then(loop)` inside a button click, what happens to the page?"*
  - *Answer:* The page **completely freezes** (even CSS animations stop) because step 2 keeps draining microtasks forever and never reaches step 3 (`rAF` + Paint). Use `setTimeout` or `scheduler.yield()` to yield back to paint.

---

### 2. Closures & Memory Leak Traps (Why Variables Stay Alive) `★★★` `2024–26 · Asked ~86/100 loops`
**Why it works:** When an inner function uses a variable from its outer function, JavaScript bundles that outer variable inside a hidden `[[Environment]]` backpack so the inner function can still read it even after the outer function finishes.

```js
// Real Example: Rate-limit counter per API call
function createQuotaTracker(maxCalls) {
  let used = 0; // stays alive inside closure backpack
  return function checkLimit() {
    if (used >= maxCalls) return false;
    used++;
    return true;
  };
}
```
- **Production Leak Trap:** If a `setInterval` or `window.addEventListener` inside a closure references a large 20 MB JSON array or detached DOM node, V8's garbage collector **cannot free it** until you remove the listener or clear the timer.
- **What Question Can Be Asked Like That:** *"In a `for (var i = 0; i < 3; i++) setTimeout(() => console.log(i), 0)` loop, why does it print `3, 3, 3` instead of `0, 1, 2`?"* -> Because `var` is function-scoped (one shared `i` for all 3 callbacks), whereas `let` creates a fresh block-scoped binding per iteration.

---

### 3. Execution Context, Hoisting & Temporal Dead Zone (TDZ) `★★★` `2024–26 · Asked ~78/100 loops`
- `var` is hoisted and initialized with `undefined` (silent `undefined` bugs).
- `let` and `const` are also hoisted into memory, **but kept uninitialized** from the start of the block until the line of declaration—this unsafe window is the **TDZ**, and touching them throws `ReferenceError`.
- **Why TDZ exists:** To catch accidental use-before-declare bugs early instead of silently failing with `undefined`.

---

### 4. `this` Binding Rules (Priority Order) `★★★` `2024–26 · Asked ~74/100 loops`
1. **`new Fn()`** -> `this` is the brand-new object created.
2. **`fn.call(obj)` / `apply` / `bind`** -> `this` is `obj`.
3. **`obj.method()`** -> `this` is whatever is to the **left of the dot** (`obj`).
4. **Standalone `fn()`** -> `undefined` in strict mode / ES Modules (`globalThis` in non-strict mode).
5. **Arrow function `() => {}`** -> Has **no own `this`**; it permanently borrows `this` from the surrounding code where it was written.
- **What Question Can Be Asked Like That:** *"If you pass `user.sayHi` directly as an `onClick={user.sayHi}` callback, why is `this` undefined?"* -> Because `onClick` receives the bare function reference without the `user.` dot! Fix with `onClick={() => user.sayHi()}` or `.bind(user)`.

---

### 5. Prototypal Inheritance (`prototype` vs `__proto__`) `★★☆` `2024–26 · Asked ~48/100 loops`
- **Simple Rule:** Every object has a hidden parent link (`[[Prototype]]`, seen via `Object.getPrototypeOf(obj)`). When you read `obj.toString()`, JS checks `obj` first; if missing, it walks up the chain to `Object.prototype`, and stops at `null`.
- Constructor functions have a `.prototype` blueprint object that gets attached as the parent of instances created via `new`.
- **What Question Can Be Asked Like That:** *"Why should methods be placed on `Class.prototype` instead of inside the constructor (`this.fn = () => {}`)?"* -> Putting methods inside the constructor creates 10,000 duplicate function copies in RAM for 10,000 objects, while `prototype` shares **one** function across all instances.

---

### 6. `WeakMap` / `WeakSet` vs `Map` / `Set` (Garbage Collection) `★★☆` `2024–26 · Asked ~52/100 loops`
- In a normal `Map`, if you use an object `domNode` as a key and later delete `domNode` from the page, the `Map` still holds it strongly—**memory leak**.
- `WeakMap` holds a **weak reference**: the moment nothing else points to `domNode`, GC deletes the entry automatically. That is why our `deepClone` uses `WeakMap` for circular references!

---

### 7. `Proxy` & `Reflect` (How Reactive Frameworks Work) `★★☆` `2024–26 · Asked ~48/100 loops`
- `Proxy` wraps an object to intercept `get` / `set` (used by Vue 3 reactivity, MobX, and our `createObservable` drill). Always forward via `Reflect.get(target, prop, receiver)` so getters using `this` stay bound properly.

---

### 8. CommonJS (`require`) vs. ES Modules (`import`) `★★☆` `2024–26 · Asked ~44/100 loops`
- **CJS:** Runs dynamically at runtime, loads synchronously, exports a value copy.
- **ESM:** Parsed statically before code runs (enables Webpack/Vite **tree-shaking** to drop unused library code!), exports **live read-only bindings**, and supports top-level `await`.

---

### 9. `structuredClone` vs JSON Deep Copy vs Custom `deepClone` `★★☆` `2024–26 · Asked ~62/100 loops`
- `JSON.parse(JSON.stringify(x))` silently deletes `undefined`, functions, `Map`/`Set`, corrupts `Date` into strings, and **crashes on circular objects** (`obj.self = obj`).
- `structuredClone(x)` handles circular objects, `Date`, `Map`, `Set`, `RegExp`, `ArrayBuffer` natively—only failing on functions and DOM nodes.
