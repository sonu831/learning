# JavaScript Core Interview Q&As (Senior / Staff Bar)

> **Tracking:** `Version: v2027.1.0 | Year: 2027 (#Year-2027) | Last-Read: Unread | Status: [ ] Unread`
> **Tags:** `#2027-Plan` `#M1-Jan2027` `#R1-Screen` `#JavaScript` | **Status:** `[ ] Mastered`

---

### 1. Execution Context, Hoisting & Temporal Dead Zone (TDZ)
- `var` is function-scoped and hoisted + initialized to `undefined`.
- `let` and `const` are block-scoped and hoisted *without* initialization—accessing them before declaration throws `ReferenceError` (TDZ).
- Function declarations are hoisted with their body; function expressions (`const fn = () => {}`) obey `const`/TDZ rules.

### 2. Closures & Memory Leak Traps
- A closure is a function bundled with its lexical environment (outer scope bindings).
- **Leak trap:** A long-lived listener/timer capturing a closure that references a large DOM node or buffer keeps the entire shared lexical scope alive. Fix by cleaning up listeners (`AbortController`, `removeEventListener`) and nulling large references.

### 3. `this` Binding Rules (Priority Order)
1. `new Fn()` -> newly created object.
2. Explicit `call` / `apply` / `bind` -> first argument (cannot override `new` or arrow functions).
3. Implicit `obj.method()` -> `obj`.
4. Default standalone call `fn()` -> `undefined` in strict mode / ESM, `globalThis` in sloppy mode.
5. **Arrow functions** have *no* own `this`; they lexically inherit `this` from enclosing scope at definition time.

### 4. Prototypal Inheritance (`prototype` vs `__proto__`)
- Functions have `.prototype` (the object assigned as prototype of instances created with `new`).
- Instances have internal `[[Prototype]]` (`Object.getPrototypeOf(obj)` / `__proto__`).
- Property lookup walks the prototype chain until `null` (`Object.prototype -> null`). ES6 `class` is syntactic sugar over constructor functions + prototype links.

### 5. Browser Event Loop vs. Node.js Event Loop
- **Browser:** Call stack -> drain *all* microtasks (`Promise.then`, `queueMicrotask`, `MutationObserver`) -> `requestAnimationFrame` / Paint -> pick 1 macrotask (`setTimeout`, `MessageChannel`, UI event) -> repeat.
- **Node.js (`libuv`):** Phases `timers -> pending -> idle/prepare -> poll -> check (setImmediate) -> close`. Between phases (and after every callback), `process.nextTick` queue drains *before* `Promise` microtasks.

### 6. `WeakMap` & `WeakSet` vs `Map` & `Set`
- `WeakMap`/`WeakSet` hold **weak** references to object keys—if no other reference exists, GC reclaims them automatically (prevents leaks in `deepClone` circular tracking, DOM metadata caches, and private instance state). Not iterable (`size` does not exist).

### 7. `Proxy` & `Reflect`
- `Proxy` intercepts fundamental operations (`get`, `set`, `has`, `deleteProperty`). Always forward via `Reflect.get(target, prop, receiver)` so getters with `this` bind properly to the proxy/receiver.

### 8. CommonJS (`require`) vs. ES Modules (`import`)
- **CJS:** Synchronous, dynamic, exports a *copy/reference* of `module.exports` at runtime; cached by resolved filename.
- **ESM:** Static/asynchronous parsing (enables tree-shaking!), exports **live read-only bindings**; supports top-level `await`.

### 9. `structuredClone` vs JSON Deep Copy vs Custom `deepClone`
- `JSON.parse(JSON.stringify(x))` drops `undefined`, functions, `Symbol`, `Map`/`Set`, turns `Date` into string, and **throws on circular references**.
- `structuredClone(x)` handles circular refs, `Date`, `RegExp`, `Map`, `Set`, `ArrayBuffer`, but throws on functions/DOM nodes.
