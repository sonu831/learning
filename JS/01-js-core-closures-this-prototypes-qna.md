# JavaScript Core

> **Tracking:** `Version: v3.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`

**Why this chapter matters:** Most Indian service, GCC and mid-size product interviews start the JS round with core JS. This part takes 15–20 minutes. Expect the event loop, closures, `this` and promises. Expect "what will this print?" puzzles. Expect one small task like "write debounce" or "write Promise.all".

**In this chapter you will learn:**
- How the event loop really runs your code: call stack, microtasks, macrotasks and paint.
- Scope, hoisting, the TDZ and closures — and why `var` in a loop prints `3 3 3`.
- How `this` is decided, how prototypes share methods, and what `class` really is.
- Promises, `async/await` and the four combinators (`all`, `allSettled`, `race`, `any`).
- How to write common interview helpers from scratch. These are debounce, throttle, polyfills (your own copy of a built-in), deep clone, curry, EventEmitter and a concurrency pool.

**Chapter map.** What to notice: the event loop (C1) and closures (C3) are used in almost every coding question in Part C.

```mermaid
flowchart LR
  ROOT["JavaScript Core"] --> RUN["How code runs"]
  ROOT --> FN["Functions and objects"]
  ROOT --> DATA["Values and async"]
  RUN --> C1["C1 Event loop"]
  RUN --> C2["C2 Scope, hoisting, TDZ"]
  FN --> C3["C3 Closures"]
  FN --> C4["C4 this and bind"]
  FN --> C5["C5 Prototypes and classes"]
  DATA --> C6["C6 Promises and async"]
  DATA --> C7["C7 Equality and copying"]
  FN --> C8["C8 HOF, debounce, throttle"]
```

**If you have 30 minutes, read:** C1, C3, Q1, Q2, Q4, Q21, Q23.

**Read first (must-know):** C1–C8, Q1–Q11, Q14, Q16–Q23, Q26–Q28, Q30, Q33, Q43–Q45 · **Skip if short on time:** Q12, Q13, Q24, Q25, Q32, Q36, Q39, Q41, Q42 · **HTML edition only:** Q15, Q35

**How to answer any JS question:** First say the plain meaning in one line. Then say the real bug it causes. Then give the fix, or answer the interviewer's twist.

# Part A — Concepts in plain English

## C1. Event loop
`★★★ Must-know`

> **Think first:** Your Alkami account page reads a 5 MB JSON file on one click. The loading spinner stops moving. Why does it freeze?

> **30-second version:**
> JS runs your code on one thread, one piece at a time. It uses a call stack (the list of functions running right now).
> When the stack is empty, it runs **all** microtasks (promise callbacks, code after `await`). Then the browser may paint. Then it runs **one** macrotask (timer, click).
> Long sync work blocks everything — spinner, clicks, typing — until it ends.

**What it is.** JavaScript in the browser has one main thread. It runs one function at a time on the **call stack**. The **event loop** is the rule that decides what runs next once the stack is empty.

**Why it exists.** A network call can take 2 seconds. If JS waited for it, the page would freeze. So slow work (timers, network, disk) happens outside JS, in the browser or Node. When it finishes, a callback (a function you gave earlier, to be called later) is put in a queue (a waiting line). The event loop picks it up later.

**The queues.** There are two kinds of waiting lines:
- **Microtask queue** (the high-priority waiting line) — promise callbacks (`.then`, `.catch`, `.finally`), the code after an `await`, `queueMicrotask`, `MutationObserver`.
- **Macrotask (task) queue** (the normal waiting line) — `setTimeout`, `setInterval`, user events (click, keypress), `MessageChannel` messages, network callbacks.

**Picture it.** One bank cashier at an SBI branch. The current customer is fully served first (call stack). Then *every* priority-token holder is served, even new ones who join (microtasks). Then the token display board refreshes (paint). Only then is *one* normal token called (macrotask).

| Bank branch | Event loop |
|---|---|
| The one cashier | The single JS thread |
| Customer at the counter | Function on the call stack |
| Priority-token line, served fully | Microtask queue, drained fully |
| Token display board refresh | rAF + paint |
| Normal token line, one at a time | Macrotask queue, one per turn |

Read the table row by row: each bank part maps to one event-loop part. The key takeaway is the difference between "fully" and "one at a time". That single difference explains almost every output puzzle.

**Architecture — who holds what.** What to notice: JS owns only the stack and the queues. The slow work happens in the browser (Web APIs).

```mermaid
flowchart LR
  STACK["Call stack: runs one function"] -->|"setTimeout, fetch, click"| API["Browser Web APIs: wait outside JS"]
  API -->|"timer done, click happened"| MACRO["Macrotask queue"]
  STACK -->|"then, await"| MICRO["Microtask queue"]
  LOOP["Event loop"] -->|"1. drain ALL"| MICRO
  LOOP -->|"2. maybe"| PAINT["rAF, then paint"]
  LOOP -->|"3. take ONE"| MACRO
  MICRO --> STACK
  MACRO --> STACK
```

**One turn of the loop.** What to notice: all microtasks run before paint. So an endless chain of microtasks can freeze the page.

```mermaid
flowchart TD
  A["Run one macrotask, or the main script"] --> B["Stack empty"]
  B --> C["Run every microtask, including new ones"]
  C --> D["Is a frame due, about every 16.7 ms"]
  D -->|"yes"| E["rAF callbacks, style, layout, paint"]
  D -->|"no"| F["Pick next macrotask"]
  E --> F
  F --> A
```

**How it works, step by step.**
1. The whole script is the first macrotask. It runs top to bottom on the stack.
2. `setTimeout(fn, 0)` hands `fn` to the browser timer. After at least 0 ms, `fn` goes to the macrotask queue.
3. `.then(fn)` on a settled promise puts `fn` straight into the microtask queue.
4. `await x` pauses only that `async` function. The rest of the function becomes a microtask, queued once `x` settles.
5. When the stack is empty, the engine drains the microtask queue fully. New microtasks added during the drain also run now.
6. The browser may then paint. At 60 Hz a frame is due about every 16.7 ms. `requestAnimationFrame` (rAF) callbacks run just before paint.
7. Then exactly one macrotask runs, and the cycle repeats.

**In simple words:** JS does one thing at a time. After each task it clears all promise callbacks, may paint, then takes one timer or click.

**Worked example — state table.** Trace this snippet. Tag each line sync, micro or macro first.

```js
console.log('A');
setTimeout(() => console.log('B'), 0);
Promise.resolve().then(() => console.log('C'));
console.log('D');
```

| Step | Call stack | Microtask queue | Macrotask queue | Console |
|---|---|---|---|---|
| 1. `log('A')` | main script | — | — | A |
| 2. `setTimeout` | main script | — | B-callback (after timer) | A |
| 3. `.then` | main script | C-callback | B-callback | A |
| 4. `log('D')` | main script | C-callback | B-callback | A D |
| 5. Script ends, drain micro | C-callback | — | B-callback | A D C |
| 6. Paint may happen, then one macro | B-callback | — | — | A D C B |

Read each row as one moment in time. The stack column shows what is running right now, and the two queue columns show who is waiting. So the output is `A D C B`. The timer said "0 ms", but it still waits for the main script *and* every microtask. Sync first, then all micro, then one macro.

**Code walkthrough — keep the page alive during heavy work.** Say you parse 50,000 transactions at once. That blocks the page for about 400 ms. Splitting the work into small pieces (chunking) lets the browser paint and handle clicks in between.

```js
function yieldToBrowser() {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

async function renderTransactions(rows, renderRow) {
  const CHUNK = 500;
  for (let i = 0; i < rows.length; i += CHUNK) {
    const slice = rows.slice(i, i + CHUNK);
    slice.forEach(renderRow);          // ~4 ms of work per chunk
    await yieldToBrowser();            // let paint and clicks run
  }
}
```

**What this code does, line by line:**
1. `yieldToBrowser` returns a promise that resolves from a **macrotask** (`setTimeout`). That is the key: a macrotask boundary lets the browser paint and handle clicks.
2. `renderTransactions` walks the rows in chunks of 500, not all 50,000 at once.
3. `slice.forEach(renderRow)` does a small, fast piece of work.
4. `await yieldToBrowser()` pauses this function. The loop finishes the current task, paints, handles a click if any, then resumes us.
5. Why not `await Promise.resolve()`? That is a microtask. Microtasks drain before paint, so the page would still freeze.

**Real use cases.**
- **Bank statement screen.** A corporate customer opens 12 months of transactions. Rendering all rows in one task freezes the page for seconds. Chunking (as above) or a virtual list keeps scroll smooth.
- **Streaming AI answers.** A chat UI receives tokens from an LLM (Large Language Model) stream. Each chunk is a macrotask (network callback), so the UI paints between chunks. Suppose you parse the whole answer in one microtask chain. Then the text appears all at once, not word by word.

**Product & business lens.**
- **Feature that needs it:** a UPI app's "Pay" button must react within 100 ms. This must work even while the history list loads.
- **Metric it moves:** INP (Interaction to Next Paint), a Core Web Vital. Google uses Core Web Vitals in search ranking, and slow taps raise drop-off.
- **Cost of getting it wrong:** a frozen spinner on a payment screen makes users tap twice, or leave. That means duplicate-payment tickets or lost sales.

**Where it breaks.**
- **Long task.** Any task over 50 ms makes typing and clicks feel slow (it hurts INP). *Detect:* the DevTools Performance panel marks long tasks with a red corner. The Long Animation Frames API reports them from real users. *Fix:* chunk the work. Or use `scheduler.yield()` where supported (Chromium, as of Dec 2026). Or move the work to a Web Worker (a separate background thread).
- **Microtask flood.** `function loop() { Promise.resolve().then(loop); }` never lets paint run. The microtask queue is never empty. The tab hangs. *Detect:* the page freezes but no single function looks slow in the profile. *Fix:* yield with a macrotask (`setTimeout`) between rounds.
- **Timer is not exact.** `setTimeout(fn, 0)` means "not before 0 ms", not "exactly at 0 ms". Nested timers wait at least about 4 ms. Background tabs are slowed down even more. *Fix:* never use timers for exact timing. Use timestamps (`performance.now()`) to measure time.

> **Predict the output:** (the classic puzzle) Tag each line sync, micro or macro first.

```js
console.log('1');
setTimeout(() => console.log('2'), 0);
Promise.resolve().then(() => console.log('3'));
queueMicrotask(() => console.log('4'));
(async () => { console.log('5'); await null; console.log('6'); })();
console.log('7');
```

> **Answers:** `1 5 7 3 4 6 2`. Sync lines 1, 5 and 7 print first. Line 5 is sync because an async function runs sync until its first `await`. Then the microtasks run in queue order: 3, 4, then 6 (the code after `await`). The timer 2 comes last.

> **Real interview moment:** Many Indian service and GCC first rounds paste a `setTimeout`/`Promise`/`async` snippet. They ask for the output. Then they ask "why?", and "what changes in Node with `process.nextTick`?".

Node uses the same idea, but with named phases (timers → poll → check). In Node, `process.nextTick` runs before promise microtasks. Details: [Node.js internals](../nodejs/01-nodejs-internals-eventloop-streams.md).

> **Quick check:**
> 1. After one task finishes, how many microtasks run before the next paint?
> 2. True or false: `setTimeout(fn, 0)` runs before a `.then` callback — why?
> 3. A 2-second loop freezes typing in your Fuel-ix UI. Name two fixes.

> **Answers:** 1. All of them, even ones added while running them. The engine keeps going until the microtask queue is empty. 2. False. `.then` is a microtask and the timer is a macrotask. Microtasks always run before the next macrotask. 3. Chunk it with `setTimeout` / `scheduler.yield()`, or move it to a Web Worker. Both free the main thread, so it can paint and handle keys.

> **Explain it back:** When the call stack is empty, the loop runs ___ microtasks. Then it may ___. Then it runs ___ macrotask.

> **Answers:** all · paint (after rAF) · one.

## C2. Scope, hoisting and the TDZ
`★★★ Must-know`

> **Think first:** You read a variable one line before it is declared. With `var` you get `undefined`; with `let` the app crashes. Which one would you rather have in a banking app?

> **30-second version:**
> Scope is *where* a variable is visible. `var` is function-wide. `let`/`const` live inside the nearest `{ }` block.
> Hoisting means the engine registers all declarations before running the code.
> `let`/`const` are hoisted but locked until their line. That locked zone is the TDZ. Touching it throws an error.

**What it is.** **Scope** is the area of code where a name is visible. **Hoisting** is what happens before your code runs. The engine scans the scope and creates every declared name first. The **TDZ (Temporal Dead Zone)** is a time window. It starts at the top of the block. It ends at the line where the `let`/`const`/`class` is declared.

**Why it exists.** `var` came first (1995). It was easy, but it leaked out of blocks and gave silent `undefined` bugs. ES2015 (ES6) added `let`/`const` with block scope. The TDZ turns "used before declared" into a loud error instead of a quiet `undefined`.

**Picture it.** A wedding hall guest list. The caterer reads the full list before the event (hoisting), so every name is known. But with `let`, the guest's table is not ready until they arrive at their line. Try to serve them early and the manager shouts (TDZ error). With `var`, an empty plate (`undefined`) is served silently.

| Wedding hall | JavaScript |
|---|---|
| Caterer reads the full guest list first | Engine creates all names before running (hoisting) |
| Guest's table not ready till they arrive | `let`/`const` locked till their line (TDZ) |
| Manager shouts if served early | `ReferenceError` |
| Empty plate served silently | `var` read early gives `undefined` |
| Each hall has its own list | Each block/function has its own scope |

The takeaway: every name is *known* early, but only `var` and function declarations are *usable* early. `let` and `const` make early use a loud error, which is what you want in production code.

**Architecture — nested scopes.** What to notice: lookup goes from inside to outside, never the other way.

```mermaid
flowchart LR
  BLOCK["Block scope: let i inside for"] -->|"not found, go out"| FUNC["Function scope: var, params"]
  FUNC -->|"not found, go out"| MOD["Module scope: top-level const"]
  MOD -->|"not found, go out"| GLOBAL["Global scope: window, globalThis"]
  GLOBAL -->|"not found"| ERR["ReferenceError"]
```

**Two phases of running a scope.** What to notice: names exist before any line runs. Only the value comes later.

```mermaid
flowchart TD
  P1["Phase 1: create names"] --> V["var x: set to undefined"]
  P1 --> L["let y, const z: created but locked, TDZ"]
  P1 --> F["function f: fully ready"]
  P2["Phase 2: run lines top to bottom"] --> U["let y line runs: y unlocked"]
  V --> P2
  L --> P2
  F --> P2
```

**How it works, step by step.**
1. When a function is called (or a block is entered), the engine first scans it for declarations. It does not run any line yet.
2. For every `var`, it creates the name and sets it to `undefined`. That is why reading a `var` early gives `undefined`, not an error.
3. For every `let`, `const` and `class`, it creates the name but marks it "uninitialised". Any read or write now throws a `ReferenceError`. This locked period is the TDZ.
4. For every function declaration, it creates the name *and* the full function. So you can call it above the line where it is written.
5. Now the lines run top to bottom. When the `let x = 5` line runs, `x` leaves the TDZ and gets its value.
6. When code reads a name, the engine looks in the current scope first. If not found, it goes one scope out, and so on up to global. If still not found, it throws `ReferenceError`.

**In simple words:** Every name is known before the code runs. `var` gives `undefined` early. `let` and `const` throw an error early.

**The rules in one table.**

| Keyword | Scope | Before its line | Re-assign? |
|---|---|---|---|
| `var` | Function | `undefined` | Yes |
| `let` | Block `{ }` | TDZ → `ReferenceError` | Yes |
| `const` | Block `{ }` | TDZ → `ReferenceError` | No |
| `function f(){}` | Function or block | Fully usable | Yes |
| `class C {}` | Block | TDZ → `ReferenceError` | Yes (rare) |

Read the "Before its line" column first. It shows the hoisting behaviour. Most output puzzles test this column. Then read "Scope": only `var` escapes an `if` or `for` block. The practical rule: use `const` by default. Use `let` when you must re-assign. Never use `var` in new code.

**`const` vs `Object.freeze`.** `const` locks the *binding* (the link from a name to a value). It does not lock the object. `Object.freeze` locks the object's own properties, but only one level deep.

**Worked example.**

```js
function loanStatus(score) {
  console.log(approved);      // undefined (var hoisted)
  if (score > 700) {
    var approved = true;      // var ignores the if-block
    let reason = 'good score';
  }
  // console.log(reason);     // ReferenceError: reason is not defined
  return approved;            // true for 750, undefined for 600
}
```

Trace with `score = 750`: line 2 logs `undefined`. The `if` runs, so `approved = true`. `reason` dies at the `}`. Return is `true`. With `score = 600`, the `if` is skipped and the function returns `undefined` — a silent bug.

**Code walkthrough — `const` and `freeze`.**

```js
const limits = { daily: 50000, nested: { atm: 20000 } };
limits.daily = 100000;          // allowed: object is mutable
// limits = {};                 // TypeError: assignment to constant

Object.freeze(limits);
limits.daily = 1;               // ignored (throws in strict mode)
limits.nested.atm = 1;          // works! freeze is shallow
console.log(limits.daily, limits.nested.atm); // 100000 1
```

**What this code does, line by line:**
1. `const limits = {...}` creates a binding that can never point to another object.
2. `limits.daily = 100000` works, because we change the object, not the binding.
3. `limits = {}` would throw, because that re-points the binding.
4. `Object.freeze(limits)` makes the top-level properties read-only.
5. `limits.daily = 1` is silently ignored in sloppy mode (old, non-strict JS). It throws a `TypeError` in strict mode. Modules and classes are always strict.
6. `limits.nested.atm = 1` still works — `freeze` does not go deep. For deep freeze you recurse (see `deepFreeze` in `JS/02-js-polyfills-and-output-puzzles.js`).

**Real use cases.**
- **Config objects.** A Node service loads `const config = Object.freeze(loadConfig())` at start-up. If any code changes config by mistake, it fails in strict mode. It does not silently change a shared setting.
- **Legacy jQuery pages.** Old bank portals often have many classic `<script>` files. Two files both declaring `var user` at top level overwrite each other on `window`. Moving to modules (each file has its own scope) removes this class of bug.

**Product & business lens.**
- **Feature that needs it:** a loan-eligibility calculator. With `var`, a hoisted `undefined` could silently show "Not eligible". With `let`, it crashes loudly in testing instead.
- **Metric it moves:** fewer production defects found late; TDZ errors surface in QA, not with customers.
- **Cost of getting it wrong:** a silent `undefined` in a fee calculation can bill a wrong amount. That is a compliance (legal rules) issue, not just a bug.

**Where it breaks.**
- **`var` in loops with async callbacks** prints the last value (`3 3 3`). All callbacks share one function-scoped `i`. *Detect:* every callback logs the same final value. *Fix:* `let`, which makes a fresh `i` per iteration. Full trace in Q18.
- **`typeof` is not safe in the TDZ.** `typeof x; let x;` throws, even though `typeof undeclaredName` returns `'undefined'`. The name *exists* in the TDZ, so `typeof` is not allowed to treat it as missing. *Fix:* declare before use.
- **Top-level `var` in a classic script** becomes `window.x`. It can clash with other scripts, or with browser globals like `name`. *Fix:* use ES modules or `const`, which do not create `window` properties.

> **Predict the output:** run each line on its own.

```js
console.log(a); var a = 1;          // line 1
console.log(b); let b = 2;          // line 2
console.log(sq(3)); function sq(n) { return n * n; }  // line 3
console.log(cube(3)); var cube = (n) => n ** 3;      // line 4
```

> **Answers:** 1. `undefined` — `var` is hoisted as `undefined`. 2. `ReferenceError` — `b` is in the TDZ. 3. `9` — function declarations hoist fully. 4. `TypeError: cube is not a function` — only the `var` is hoisted (as `undefined`), not the arrow.

> **Quick check:**
> 1. What is the TDZ, in one line?
> 2. True or false: `let` and `const` are not hoisted. Why?
> 3. You `push` into a `const` array. Does it throw?

> **Answers:** 1. The time from block start to the `let`/`const` line. The name exists but cannot be touched. Touching it throws, so bugs show up early. 2. False. They are hoisted, so they shadow (hide) outer names from the block start. But they stay locked in the TDZ till their line. 3. No. `const` fixes the binding, not the array's contents. So `push` changes the same array the name still points to.

> **Explain it back:** `var` is ___-scoped and starts as ___. `let` is ___-scoped and throws in the ___ before its line.

> **Answers:** function · `undefined` · block · TDZ.

## C3. Closures
`★★★ Must-know`

> **Think first:** A bank's customer page has a debounced search box. How does each keystroke "remember" the same timer? There is no global variable.

> **30-second version:**
> A closure is a function plus the variables around it at the place it was written.
> Even after the outer function returns, the inner function can still read and change those variables.
> This gives private state (counters, caches, timers). It also causes memory leaks if a live timer or listener holds the closure.

**What it is.** Every time a function runs, JS creates a small box of its local variables. The engine calls it a lexical environment. An inner function keeps a hidden link to that box. The inner function plus that link is a **closure**.

**Why it exists.** Without closures, callbacks could not use local data. A `setTimeout` callback, a click handler or a `.then` runs *later*. By then the outer function has returned. Closures keep the needed variables alive for them. They also give **private state** without classes: nobody outside can touch the variable.

**Picture it.** A dabbawala's tiffin. Your mother (outer function) packs lunch and goes back home. The tiffin (outer variables) travels with the dabba (inner function). You open it at 1 PM in the office, long after she left.

| Dabbawala | Closure |
|---|---|
| Mother packs lunch at home | Outer function runs and creates variables |
| Mother goes back home | Outer function returns |
| Tiffin travels with the dabba | Inner function keeps a link to the variables |
| You open it at 1 PM | Callback runs later and reads them |
| Empty tiffin goes back | GC frees variables once no function needs them |

The takeaway is the last two rows. The variables live exactly as long as some function still holds the link — no longer, no shorter. That is both the power of closures and the source of their memory leaks.

**Architecture — what the closure holds.** What to notice: the inner function points to the outer function's box. It does not hold a copy.

```mermaid
flowchart LR
  CALL["makeCounter call"] --> ENV["Lexical environment: count = 0"]
  CALL --> INC["inc function"]
  INC -->|"hidden link, scope"| ENV
  VAR["const counter"] --> INC
  ENV -->|"freed only when inc is unreachable"| GC["Garbage collector"]
```

**Lifecycle of one closure.** What to notice: the outer function is gone, the variables are not.

```mermaid
sequenceDiagram
  participant Code as Your code
  participant Outer as makeCounter
  participant Env as Env count
  participant Inner as inc
  Code->>Outer: makeCounter()
  Outer->>Env: create count = 0
  Outer->>Inner: create inc, linked to Env
  Outer-->>Code: return inc, makeCounter frame ends
  Code->>Inner: inc()
  Inner->>Env: count becomes 1
  Code->>Inner: inc()
  Inner->>Env: count becomes 2
```

**How it works, step by step.**
1. Calling `makeCounter()` creates a fresh environment (a box) holding `count = 0`.
2. Inside, the engine creates the `inc` function. At creation time, `inc` stores a hidden reference to that box. This link is set where the function is *written*, not where it is called. That is why it is called *lexical* scope (scope decided by where code is written).
3. `makeCounter` returns `inc`. Its stack frame is gone, but the box is not freed, because `inc` still points to it.
4. Each `inc()` call looks up `count`. It is not a local variable of `inc`. So the engine follows the hidden link and finds it in the box.
5. `count++` changes the value *in the box*. The next call sees the new value, because the closure holds a live link, not a copy.
6. When nothing references `inc` any more, the box becomes unreachable and the garbage collector (GC) frees it.

**In simple words:** The inner function keeps a live link to the outer variables. They stay alive while the inner function is alive.

**Worked example — state table.** Each call to `greet` makes its own box. Each timer callback carries its own `name`.

```js
function greet(name) {
  setTimeout(() => console.log('Hi ' + name), 0);
}
greet('Asha');
greet('Ravi');
console.log('done');
```

| Step | Call stack | Microtask queue | Macrotask queue | Console |
|---|---|---|---|---|
| 1. `greet('Asha')` | greet, name=Asha | — | cb1 (name=Asha) | — |
| 2. `greet('Ravi')` | greet, name=Ravi | — | cb1, cb2 (name=Ravi) | — |
| 3. `log('done')` | main | — | cb1, cb2 | done |
| 4. Timer task 1 | cb1 | — | cb2 | done, Hi Asha |
| 5. Timer task 2 | cb2 | — | — | done, Hi Asha, Hi Ravi |

Read the table top to bottom. In steps 1–2, each `greet` call creates its own box. Its callback waits in the macrotask queue, with a link to that box. Both `greet` calls have returned by step 3. Yet `cb1` still sees `Asha` and `cb2` still sees `Ravi`. That is a closure: two calls, two boxes, two separate memories.

**Code walkthrough — private counter with a limit.**

```js
function createRateLimiter(maxCalls) {
  let used = 0;                         // private, no global
  return {
    tryCall() {
      if (used >= maxCalls) return false;
      used += 1;
      return true;
    },
    remaining: () => maxCalls - used,
  };
}
const otpLimiter = createRateLimiter(3);
otpLimiter.tryCall(); otpLimiter.tryCall();
console.log(otpLimiter.remaining());    // 1
```

**What this code does, line by line:**
1. `createRateLimiter(3)` runs and creates a box with `maxCalls = 3` and `used = 0`.
2. It returns an object with two functions. Both close over the same box.
3. Each `tryCall()` reads and updates `used` in that box.
4. After two calls, `used` is 2, so `remaining()` returns `3 - 2 = 1`.
5. No outside code can set `used = 0`. The only door is `tryCall`. That is real privacy.
6. Call `createRateLimiter(3)` again and you get a *new*, separate box.

**Real use cases.**
- **Debounced search.** A bank's "find payee" screen uses `debounce` on its search box. Debounce keeps its timer id in a closure (C8). Each keystroke reaches the same timer without any global variable.
- **Per-tenant API client.** A Node service creates `makeClient(tenantId, token)`; every method closes over that tenant's token. Two tenants' clients can never mix credentials, because each has its own box.

**Product & business lens.**
- **Feature that needs it:** OTP (one-time password) resend limits, "load more" cursors and search-as-you-type. All keep small private state in closures.
- **Metric it moves:** fewer API calls (debounce) and lower memory per page (no leaked listeners). This makes low-end Android phones smoother. Many Indian users have such phones.
- **Cost of getting it wrong:** a leaked interval in a dashboard tab keeps growing memory. In the end the tab crashes, often on a busy trading or banking day.

**Where it breaks.**
- **Stale value in a loop with `var`.** All callbacks share one `i`. So they all print the final value. *Detect:* every log shows the same number. *Fix:* `let`, which gives each iteration its own binding (Q18).
- **Memory leak.** A `setInterval` or a `window` scroll listener holds a closure. The closure holds a 50 MB report. The report never gets freed, because the browser keeps the listener alive. *Detect:* take two Chrome heap snapshots and compare; look at the Retainers panel. *Fix:* `clearInterval` / `removeEventListener` in cleanup (React: the `useEffect` return).
- **Stale closure in React.** A `useEffect` callback captured `count` from an old render. So it keeps reading the old value. Covered in the React chapter: [React core](../react/01-react-core-hooks-and-fiber-qna.md).

> **Spot the bug:** the counter always logs 1.

```js
function makeCounter() {
  return () => { let count = 0; count++; return count; };
}
const next = makeCounter();
console.log(next(), next(), next()); // expected 1 2 3
```

> **Answers:** `count` is declared *inside* the inner function. So it starts fresh on every call (prints `1 1 1`). Move `let count = 0;` to the outer function so the closure keeps it between calls.

> **Quick check:**
> 1. In one line, what is a closure?
> 2. True or false: a closure copies the outer variable's value at creation time — why?
> 3. A closure in a window `scroll` listener holds a 50 MB report. How do you free it?

> **Answers:** 1. A function plus the outer variables it captured. It can use them even after the outer function returns. 2. False. It keeps a live link to the variable, not a snapshot. So it sees later changes. That is why `var` loops print the final value. 3. Remove the listener in cleanup. Once nothing references the closure, the GC can free the 50 MB report.

> **Explain it back:** A closure keeps a ___ to its outer ___. So it can use them even after the outer function has ___.

> **Answers:** live link · variables · returned.

## C4. `this`, call, apply and bind
`★★★ Must-know`

> **Think first:** You pass `onClick={account.save}` and inside `save`, `this` is `undefined`. Who "called" the function?

> **30-second version:**
> For normal functions, `this` is decided at **call time**. It depends on *how* the function is called, not where it is written.
> Priority: `new` > `call/apply/bind` > `obj.method()` > plain call (`undefined` in strict mode).
> Arrow functions have no own `this`; they use the `this` of the code around them.

**What it is.** `this` is a hidden input to every normal function. JS fills it at the moment of the call. `call`, `apply` and `bind` let you fill it yourself.

**Why it exists.** One method can serve many objects. `deposit()` lives once and works for every account, because `this` tells it *which* account called.

**Picture it.** "Ask the person left of the dot." `user.hi()` asks `user`. A bare `hi()` has nobody to ask. `hi.call(ravi)` is like putting Ravi in front of the counter yourself.

| Counter clerk | `this` rule |
|---|---|
| Person standing left of the dot | `obj.fn()` → `this` is `obj` |
| You push Ravi to the counter | `call`/`apply` → `this` is what you pass |
| You give Ravi a permanent token | `bind` → new function, `this` fixed forever |
| New customer opens an account | `new Fn()` → `this` is the new object |
| Nobody at the counter | Plain call → `undefined` (strict) |
| Clerk's assistant asks the clerk | Arrow → uses the outer `this` |

Read the table as "who is at the counter at the moment of the call". The takeaway: `this` is about the *call*, not the definition. Arrows are the exception. They never have their own `this`.

**Architecture — the decision tree.** What to notice: check the rules from top to bottom. The first match wins.

```mermaid
flowchart TD
  A["How was the function called"] --> AR["Arrow function: outer this, never its own"]
  A --> N["new Fn: the new object"]
  A --> C["call, apply, bind: the object you pass"]
  A --> D["obj.fn: obj, left of the dot"]
  A --> E["plain fn: undefined in strict, globalThis in sloppy"]
```

**Flow — how `this` gets lost.** What to notice: copying a method into a variable loses the "left of the dot" part.

```mermaid
flowchart LR
  M["account.save: this is account"] -->|"pass as onClick"| R["React stores save alone"]
  R -->|"calls save()"| P["plain call: this is undefined"]
  P --> FIX["Fix: arrow wrapper or bind"]
```

**How it works, step by step.**
1. If the function is an arrow, stop: it has no own `this`. It reads `this` from the surrounding code, like any other outer variable.
2. If it is called with `new`, the engine creates a fresh object. It links the object to `Fn.prototype`. It uses that object as `this`. This beats every other rule, even `bind`.
3. If it is a bound function (from `bind`), or called through `call`/`apply`, `this` is the object you passed.
4. If it is called as `obj.fn()`, `this` is `obj`. That is the object just left of the dot when the call happens.
5. Otherwise it is a plain call. In strict mode (modules, classes, `'use strict'`) `this` is `undefined`. In old sloppy scripts it falls back to `globalThis` (`window`).
6. Event listeners added with `addEventListener` and a normal function get the element as `this`. Arrow listeners do not.

**In simple words:** Look at how the function is called. The thing left of the dot is `this`, unless `new`, `bind` or an arrow changes it.

**call vs apply vs bind.**

| Method | Runs now? | How args are passed | Returns |
|---|---|---|---|
| `fn.call(obj, a, b)` | Yes | One by one | Result of `fn` |
| `fn.apply(obj, [a, b])` | Yes | As an array | Result of `fn` |
| `fn.bind(obj, a)` | No | Pre-filled, rest later | A new function |

Read the "Runs now?" column first: that is the big split. `call` and `apply` run the function immediately and differ only in how you pass arguments. `bind` does not run anything. It gives you a new function to call later. That is why React class components used it for event handlers.

**Worked example.**

```js
'use strict';
function fee(rate) { return this.amount * rate; }
const txn = { amount: 1000 };
fee.call(txn, 0.02);        // 20
fee.apply(txn, [0.05]);     // 50
const gst = fee.bind(txn, 0.18);
gst();                      // 180
// fee(0.02);               // TypeError: this is undefined
```

Trace: `call` sets `this = txn`, so `1000 × 0.02 = 20`. `apply` does the same with an array: `1000 × 0.05 = 50`. `bind` returns `gst` with `this` and `rate` fixed: `1000 × 0.18 = 180`.

**Code walkthrough — the lost `this` and three fixes.**

```js
class Account {
  constructor(id) { this.id = id; }
  save() { return 'saving ' + this.id; }
  saveArrow = () => 'saving ' + this.id; // class field arrow
}
const acc = new Account('SB-101');
const lost = acc.save;
// lost();                             // TypeError: this is undefined
const fix1 = () => acc.save();          // call with the dot
const fix2 = acc.save.bind(acc);        // fixed this forever
const fix3 = acc.saveArrow;             // arrow keeps instance this
console.log(fix1(), fix2(), fix3());    // all 'saving SB-101'
```

**What this code does, line by line:**
1. `save()` is a normal method on `Account.prototype`. Its `this` depends on the call.
2. `saveArrow` is a class field. It is created per instance in the constructor, so the arrow captures that instance's `this`.
3. `const lost = acc.save` copies only the function. The `acc.` part is gone.
4. `lost()` is a plain call. Class bodies are strict, so `this` is `undefined` and `this.id` throws.
5. `fix1` wraps the call, so the dot is back at call time.
6. `fix2` uses `bind` — a new function whose `this` is locked to `acc`.
7. `fix3` works because arrows never get their own `this`.

**Real use cases.**
- **React class components (older code).** In the Cvent first React migration, class components needed one extra line. It was `this.handle = this.handle.bind(this)` in the constructor. Without it, `onClick={this.handle}` lost `this` — a very common bug before hooks.
- **Node SDK clients.** You pass `client.send` as a callback to a retry helper. It loses `this`, so `this.baseUrl` is `undefined`. Fix: `retry(() => client.send(req))`.

**Product & business lens.**
- **Feature that needs it:** any button or SDK callback that calls a method on a service object. Examples: save draft, submit KYC.
- **Metric it moves:** fewer "Cannot read properties of undefined" crashes in error dashboards like Sentry.
- **Cost of getting it wrong:** the "Submit" button silently fails for some users. Support tickets rise before anyone finds the cause.

**Where it breaks.**
- **Arrow as an object method.** In `{ hi: () => this.name }`, the arrow takes the outer `this`, not the object. At module top level that is `undefined`. *Fix:* use a normal method `hi() {}`.
- **Callbacks lose `this`.** `setTimeout(obj.method, 100)` or `arr.map(obj.method)` call it plainly, so the dot is lost. *Detect:* `TypeError: Cannot read properties of undefined`. *Fix:* arrow wrapper or `bind`.
- **`bind` twice does not re-bind.** `f.bind(a).bind(b)` still uses `a`. The first bound function ignores any later `this`. Only `new` can override a bound `this`.

> **Predict the output:** (`this` binding, ES module — strict)

```js
const user = { name: 'Asha', hi() { return this.name; } };
const f = user.hi;
console.log(user.hi());                // A
console.log(f.call({ name: 'Ravi' })); // B
const arrow = { name: 'Om', hi: () => this?.name };
console.log(arrow.hi());               // C (module top level)
console.log(f());                      // D
```

> **Answers:** A `'Asha'` (left of the dot). B `'Ravi'` (`call` sets `this`). C `undefined` — arrows take the outer `this`, which is `undefined` at module top level. D `TypeError` — plain call, `this` is `undefined`.

> **Quick check:**
> 1. Put these in priority order: plain call, `new`, `obj.fn()`, `bind`.
> 2. True or false: an arrow function is a good object method when it uses `this` — why?
> 3. What is the one difference between `call` and `apply`?

> **Answers:** 1. `new` > `bind` > `obj.fn()` > plain call. `new` even overrides a bound `this`. 2. False. An arrow has no own `this`. It reads the outer one (often `undefined`), not the object. 3. `call` takes arguments one by one. `apply` takes them as one array. `apply` is handy when the arguments are already in an array.

> **Explain it back:** For a normal function, `this` is set at ___ time by the ___. An arrow function takes `this` from ___.

> **Answers:** call · call site (how it is called) · the surrounding code.

## C5. Prototypes and classes
`★★★ Must-know`

> **Think first:** 10,000 `Account` objects all need `deposit()`. Do you want 10,000 copies of that function in memory?

> **30-second version:**
> Every object has a hidden link to a parent object, its prototype.
> If a property is not on the object, JS walks up this chain. It stops when it finds it or reaches `null`.
> `class` is cleaner syntax for the same chain. Methods live once on `Class.prototype`, and all instances share them.

**What it is.** Each object has an internal slot `[[Prototype]]` that points to another object. Read it with `Object.getPrototypeOf(obj)` (old name: `obj.__proto__`). A function's `.prototype` property is the object that `new Fn()` will use as the parent of new instances.

**Why it exists.** Sharing. Methods are stored once on the prototype. Every instance finds them by walking the chain. This saves memory and lets you add a method once for all objects.

**Picture it.** A joint family. If you do not have a pressure cooker, you ask your parents. If they do not have one, you ask the grandparents. If nobody has it, the answer is "not found" (`undefined`). Nobody buys 10 cookers.

| Joint family | Prototype chain |
|---|---|
| Your own cupboard | Own properties on the object |
| Parents' cupboard | `Account.prototype` (class methods) |
| Grandparents' cupboard | `Object.prototype` (`toString`, `hasOwnProperty`) |
| "Nobody has it" | Chain ends at `null` → `undefined` |
| You buy your own cooker | Own property *shadows* the inherited one |

Read the table from top to bottom — that is the exact order JS searches. The takeaway is the last row. If you put a property on the object itself, the inherited one is hidden. This happens for that object only.

**Architecture — the prototype chain.** What to notice: `deposit` is on `Account.prototype`. `toString` is on `Object.prototype`. The chain ends at `null`.

```mermaid
flowchart LR
  ACC["acc: own id, balance"] -->|"proto"| AP["Account.prototype: deposit"]
  AP -->|"proto"| SP["Object.prototype: toString, hasOwnProperty"]
  SP -->|"proto"| NULL["null: end of chain"]
  CLS["class Account"] -->|".prototype"| AP
```

**Flow — one property lookup.** What to notice: the first match wins. So an own property *shadows* (hides) a prototype one.

```mermaid
flowchart TD
  Q["acc.deposit"] --> OWN["Own property on acc"]
  OWN -->|"no"| P1["Look in Account.prototype"]
  OWN -->|"yes"| HIT["Use it"]
  P1 -->|"found"| HIT
  P1 -->|"no"| P2["Look in Object.prototype"]
  P2 -->|"no"| UND["undefined"]
  P2 -->|"found"| HIT
```

**How it works, step by step.**
1. `new Account('SB-1')` creates an empty object and sets its hidden `[[Prototype]]` link to `Account.prototype`.
2. The constructor runs with `this` = that new object and adds own properties like `id` and `balance`.
3. When you read `acc.deposit`, JS first checks the object's own properties. `deposit` is not there.
4. JS follows the `[[Prototype]]` link to `Account.prototype` and finds `deposit`. It calls it with `this` = `acc`, because `acc` is left of the dot.
5. If a name is not found anywhere, JS keeps walking until `Object.prototype`, whose parent is `null`. Then it returns `undefined`.
6. **Writes** do not walk the chain. `acc.deposit = 5` creates an own property on `acc`. It shadows the shared method.

**In simple words:** If an object does not have a property, JS asks its parent. Then the grandparent. It stops at `null`.

**`prototype` vs `__proto__`.**

| Name | Lives on | Meaning |
|---|---|---|
| `Fn.prototype` | Functions and classes | Blueprint parent for objects made with `new Fn()` |
| `obj.__proto__` | Any object | This object's actual parent (use `Object.getPrototypeOf`) |
| `Object.create(p)` | — | Makes a new object whose parent is `p` |

The confusion is in the names, so read the "Lives on" column carefully. `.prototype` is a property of *functions* and is only used by `new`. `__proto__` (or `Object.getPrototypeOf`) exists on *every object* and is the real link the lookup follows. For any instance, `Object.getPrototypeOf(acc) === Account.prototype`.

**Worked example — what `class` turns into.**

```js
class Account {
  constructor(id) { this.id = id; this.balance = 0; }
  deposit(x) { this.balance += x; return this.balance; }
}
class Savings extends Account {
  addInterest() { return this.deposit(this.balance * 0.04); }
}
const s = new Savings('SV-9');
s.deposit(1000);                         // 1000
s.addInterest();                         // 1040
Object.getPrototypeOf(s) === Savings.prototype;                  // true
Object.getPrototypeOf(Savings.prototype) === Account.prototype; // true
Object.hasOwn(s, 'deposit');             // false, it is inherited
```

**What this code does, line by line:**
1. `class Account` creates a function `Account`. `deposit` goes onto `Account.prototype`, once.
2. `constructor` puts `id` and `balance` on each instance (own properties).
3. `extends Account` links `Savings.prototype` → `Account.prototype`. Inside a child constructor, `super()` must run before you use `this`.
4. `new Savings('SV-9')` makes `s` with parent `Savings.prototype`.
5. `s.deposit(1000)`: not on `s`, not on `Savings.prototype`, found on `Account.prototype`. `this` is `s`, so balance becomes 1000.
6. `s.addInterest()` adds `1000 × 0.04 = 40`, so balance is 1040.
7. `Object.hasOwn(s, 'deposit')` is `false`: the method is shared, not copied.

**Real use cases.**
- **Domain models in Node.** An `Order` class has `total()` and `applyCoupon()` methods. One copy of each method serves every order loaded from the database.
- **Custom errors.** `class PaymentDeclinedError extends Error {}` lets a payment service do `if (err instanceof PaymentDeclinedError)`. `instanceof` simply walks the prototype chain.

**Product & business lens.**
- **Feature that needs it:** SDKs and shared libraries, like a banking UI SDK. They give classes that many screens extend.
- **Metric it moves:** memory per object — important when a Node service holds 100,000 cached objects.
- **Cost of getting it wrong:** prototype pollution through an unsafe merge is a real type of security bug. It has hit popular npm packages. It can bypass auth checks like `if (user.isAdmin)`.

**Where it breaks.**
- **Prototype pollution.** Merging user JSON with a `__proto__` key can add properties to *every* object. This happens because it writes to `Object.prototype`. *Fix:* skip `__proto__`, `constructor`, `prototype` keys (see `deepMerge` in `JS/02-js-polyfills-and-output-puzzles.js`) or use `Object.create(null)` maps.
- **Methods that are arrows in class fields** are created per instance — 10,000 objects mean 10,000 copies. Fine for a few React handlers, wasteful for many data objects. *Fix:* use normal methods and bind only where needed.
- **`for...in` walks inherited enumerable keys too.** A polluted or extended prototype shows up in your loop. *Fix:* use `Object.keys` or check `Object.hasOwn`.

> **Fun fact:** Brendan Eich wrote the first version of JavaScript at Netscape in about 10 days in May 1995.

> **Quick check:**
> 1. Where does JS look after an object's own properties?
> 2. True or false: `class` in JS creates a new kind of inheritance, different from prototypes — why?
> 3. 10,000 `Account` objects need `deposit()`. Where should the method live?

> **Answers:** 1. In its prototype, then the prototype's prototype, up to `null` — the first match wins. 2. False — `class` is syntax over the same prototype chain; `typeof Account` is still `'function'`. 3. Once on `Account.prototype` (a normal `class` method), so all 10,000 objects share one function instead of 10,000 copies.

> **Explain it back:** When a property is missing, JS walks the ___ chain. `class` methods live once on ___. They are ___ by all instances.

> **Answers:** prototype · `Class.prototype` · shared.

## C6. Promises and async/await
`★★★ Must-know`

> **Think first:** A banking dashboard calls accounts, offers and alerts APIs. The offers API is down. Should the whole page go blank?

> **30-second version:**
> A Promise is an IOU (a promise to pay later) for a value that comes later. It goes from pending to fulfilled or rejected, only once.
> `.then/.catch` callbacks always run as microtasks; `async/await` is cleaner syntax over the same thing.
> Combine with `all` (all must pass), `allSettled` (wait for all), `race` (first to settle), `any` (first success).

**What it is.** A Promise is an object that stands for a result not ready yet. It has three states: **pending**, then either **fulfilled** (with a value) or **rejected** (with a reason). Once settled, it never changes.

**Why it exists.** Before promises we nested callbacks ("callback hell"). Errors got lost, and running things in parallel was painful. Promises give one error path (`catch`), chaining, and easy combining.

**Picture it.** A Swiggy order ID. You get the ID at once (the promise). The food comes later (fulfilled), or the order gets cancelled (rejected). You can ask "call me when it arrives" (`.then`) even after it has arrived. You still get the call.

| Swiggy order | Promise |
|---|---|
| Order ID shown at once | `new Promise(...)` returns immediately, pending |
| Food delivered | Fulfilled with a value |
| Order cancelled | Rejected with a reason |
| "Notify me on delivery" | `.then(callback)` |
| "Notify me if cancelled" | `.catch(callback)` |
| Delivered orders can't be cancelled | A settled promise never changes state |

The takeaway is the last row: a promise settles exactly once. Calling `resolve` twice, or `reject` after `resolve`, does nothing. This is what makes promises safe to share between many listeners.

**Architecture — states and handlers.** What to notice: every `.then` returns a *new* promise. That is why chains work.

```mermaid
flowchart LR
  P["Promise: pending"] -->|"resolve value"| F["Fulfilled"]
  P -->|"reject error, or throw"| R["Rejected"]
  F -->|"then callback, as microtask"| N["New promise from then"]
  R -->|"catch callback, as microtask"| N
  N -->|"finally runs either way"| FIN["Next step in chain"]
```

**How it works, step by step.**
1. `new Promise((resolve, reject) => {...})` runs the function you pass *immediately*, synchronously. Inside, you start the slow work.
2. The promise starts **pending**. When the work finishes you call `resolve(value)`; on failure you call `reject(error)`. A `throw` inside the function also rejects.
3. `.then(onOk, onFail)` registers callbacks. When the promise settles, the right callback is put on the **microtask queue**. It never runs right away, even if the promise was already settled.
4. Every `.then` returns a **new** promise. Its result is whatever your callback returns. If you return a promise, the chain waits for it. If you throw, the new promise rejects.
5. A rejection skips the `.then` success callbacks until it reaches a `.catch`. If `.catch` returns a value, the chain is healthy again.
6. `async` functions always return a promise. `await p` pauses the function and puts the rest of it in the microtask queue once `p` settles. A rejected `p` throws at the `await` line, so `try/catch` works.

**In simple words:** A promise is a box for a future value. `.then` code always waits in the microtask line, even if the value is ready.

**The four combinators on a timeline.** Three calls: accounts 100 ms OK, offers 200 ms fails, alerts 300 ms OK.

```mermaid
sequenceDiagram
  participant D as Dashboard
  participant A as accounts 100ms OK
  participant O as offers 200ms FAIL
  participant L as alerts 300ms OK
  A-->>D: at 100ms fulfilled
  O-->>D: at 200ms rejected
  L-->>D: at 300ms fulfilled
```

| Combinator | Settles at | Result here |
|---|---|---|
| `Promise.all` | 200 ms | Rejected with the offers error (fail fast) |
| `Promise.allSettled` | 300 ms | Three `{status, value/reason}` objects |
| `Promise.race` | 100 ms | Fulfilled with accounts (first to settle) |
| `Promise.any` | 100 ms | Fulfilled with accounts (first success) |

Read the table with the timeline above it. `all` stops at the first failure (200 ms) and throws away the other results. `allSettled` always waits for the slowest (300 ms) and never rejects. `race` and `any` both answer at 100 ms here. They differ only when the *first* one to finish is a failure. Then `race` would reject. `any` would skip it and wait for a success. If all three failed, `any` would reject with an `AggregateError` holding all three errors.

**Worked example — state table for `async/await`.**

```js
async function load() {
  console.log('1 start');
  const x = await Promise.resolve(5);
  console.log('3 got', x);
}
load();
console.log('2 after call');
```

| Step | Call stack | Microtask queue | Macrotask queue | Console |
|---|---|---|---|---|
| 1. `load()` starts | load | — | — | 1 start |
| 2. `await` pauses load | main | rest of load | — | 1 start |
| 3. `log('2…')` | main | rest of load | — | 1 start, 2 after call |
| 4. Drain micro | rest of load, x=5 | — | — | …, 3 got 5 |

Read the table row by row. The `async` function runs *synchronously* until its first `await`. That is why `1 start` prints before `2 after call`. At the `await`, it returns a pending promise to the caller. The rest of its body waits as a microtask. Only after the main script ends does the microtask run and print `3 got 5`.

**Code walkthrough — dashboard with optional widgets.**

```js
async function loadDashboard(api) {
  const [acc, offers, alerts] = await Promise.allSettled([
    api.accounts(),            // must-have
    api.offers(),              // optional
    api.alerts(),              // optional
  ]);
  if (acc.status === 'rejected') throw acc.reason;
  return {
    accounts: acc.value,
    offers: offers.status === 'fulfilled' ? offers.value : [],
    alerts: alerts.status === 'fulfilled' ? alerts.value : [],
  };
}
```

**What this code does, line by line:**
1. All three API calls start at once, because we call them inside the array. Total wait ≈ the slowest call, not the sum.
2. `Promise.allSettled` waits for all three and never rejects. Each result is `{status, value}` or `{status, reason}`.
3. Accounts are must-have, so if that one failed we `throw` its reason. The caller's `try/catch` shows the error page.
4. Offers and alerts are optional. If they failed we use an empty list, so the page still renders.
5. With `Promise.all` instead, one failed offers call would blank the whole dashboard.

**Real use cases.**
- **Banking dashboard.** On the Alkami banking platform, independent widgets load in parallel. So one slow API does not hold back the rest. `allSettled` lets optional widgets fail alone.
- **LLM calls with a timeout.** `Promise.race([callModel(), timeout(10000)])` gives up after 10 s and shows a fallback. (Also abort the request with `AbortController`, or it keeps running and costing tokens.)

**Product & business lens.**
- **Feature that needs it:** home screens of banking, Swiggy-style and Zerodha-style apps load 4–6 APIs at once.
- **Metric it moves:** page load time. With parallel calls, load time is the slowest call, not the sum of all calls.
- **Cost of getting it wrong:** one optional API (offers) fails and blanks the balance screen. Then the call centre gets "my money is gone" calls.

**Where it breaks.**
- **`await` in a loop for independent calls.** Five calls of 200 ms each take 1 s in a loop. With `Promise.all` they take about 200 ms. The loop waits for each call before starting the next. *Fix:* start all, then await together.
- **`forEach` with `async`.** `arr.forEach(async x => await save(x))` does not wait. `forEach` ignores the promises the callback returns. *Fix:* `for...of` (one by one) or `await Promise.all(arr.map(save))` (in parallel).
- **Unhandled rejection.** A rejected promise with no `catch` logs a warning in browsers. In Node it **crashes the process** (default since Node 15). *Detect:* `unhandledRejection` events in logs. *Fix:* always return or `await` your promises, and add a `catch` at the top level.

> **Predict the output:**

```js
Promise.resolve(1)
  .then((v) => { console.log(v); return v + 1; })
  .then((v) => { throw new Error('boom ' + v); })
  .catch((e) => { console.log(e.message); return 10; })
  .then((v) => console.log(v));
```

> **Answers:** `1`, `boom 2`, `10`. Each `.then` gets the previous return value. The `throw` skips to `catch`. `catch` returns 10, so the chain is fulfilled again.

> **Quick check:**
> 1. Which combinator gives the first *success* and ignores failures?
> 2. True or false: `arr.forEach(async x => await save(x))` waits for every save — why?
> 3. Five independent API calls are awaited one by one in a loop. How do you speed it up?

> **Answers:** 1. `Promise.any` — it skips rejections and only rejects (with `AggregateError`) if every input fails. 2. False. `forEach` ignores the returned promises. So the code after it runs before the saves finish. Use `for...of` or `Promise.all(arr.map(...))`. 3. Start them together and `await Promise.all([...])` — total time becomes the slowest call, not the sum.

> **Explain it back:** A promise moves from ___ to fulfilled or ___ only once. Its `.then` callbacks always run as ___.

> **Answers:** pending · rejected · microtasks.

## C7. Equality, coercion and copying
`★★★ Must-know`

> **Think first:** You copy a loan form with `{ ...form }`. You change the city. The original form changes too. Why?

> **30-second version:**
> `===` compares type and value with no conversion; `==` converts types first (coercion), which causes surprises.
> Objects are compared by reference — two look-alike objects are never `===`.
> Spread copies one level (shallow); `structuredClone` copies every level (deep).

**What it is.** **Coercion** means JS changes a value to another type on its own. For example, `'5' - 2` becomes `3`. **Shallow copy** makes a new outer object but shares the inner objects. **Deep copy** copies every level.

**Why it matters.** Most "weird JS" bugs are silent coercion or shared nested objects. In React, you may change a shared nested object in place. Then the state reference (memory address) does not change. So the screen may not update.

**Picture it.** A shallow copy is a photocopy of a file's index page. You get a new index, but the same documents behind it. A deep copy photocopies every document.

| Office file | JavaScript |
|---|---|
| Photocopy of the index page only | Shallow copy (`{...obj}`, `Object.assign`) |
| Same documents behind both indexes | Nested objects are shared references |
| Photocopy every document | Deep copy (`structuredClone`) |
| Two files "look the same" | Two objects with equal content are still not `===` |

The takeaway: with objects, `=` and spread copy *addresses*, not contents. This is true for every level they do not go into. Ask "how many levels did I copy?" before you mutate anything.

**Architecture — what spread really copies.** What to notice: `copy` and `form` are different boxes. But both point to the same `addr` box.

```mermaid
flowchart LR
  FORM["form object"] --> ADDR["addr: city Pune"]
  COPY["copy = spread of form"] --> ADDR
  DEEP["deep = structuredClone of form"] --> ADDR2["new addr: city Pune"]
```

**Flow — how `==` decides.** What to notice: in most cases, it turns both sides into numbers.

```mermaid
flowchart TD
  S["x == y"] --> T["Same type: compare like ==="]
  S --> NU["null == undefined: true, nothing else equals them"]
  S --> NUM["number vs string or boolean: convert to number"]
  S --> OBJ["object vs primitive: object to primitive first"]
  OBJ --> NUM
```

**How it works, step by step.**
1. `===` (strict equality) checks the type first. Different types → `false` at once. Same type → compare values. For objects, it compares references: same object in memory or not.
2. `==` (loose equality) starts the same way if types match. If they differ, it converts.
3. `null` and `undefined` are equal to each other with `==` and to nothing else. This is why `x == null` is a safe shortcut for "null or undefined".
4. Say one side is a number and the other is a string or boolean. Then the non-number is turned into a number. So `'1' == 1` and `true == 1` are both `true`.
5. If one side is an object, it is first turned into a primitive (a simple value like a string or number). JS uses `valueOf`/`toString` for this. `[]` becomes `''`, then `0`.
6. For copying, spread creates a new outer object and copies each top-level value. If a value is an object, only its reference is copied. `structuredClone` walks every level and builds new objects.

**In simple words:** `===` never converts types. `==` converts first. Spread copies only the top level of an object.

**Coercion table — learn these.**

| Expression | Result | Why |
|---|---|---|
| `'5' + 2` | `'52'` | `+` with a string joins strings |
| `'5' - 2` | `3` | `-` always converts to number |
| `[] == false` | `true` | `[]` → `''` → `0`; `false` → `0` |
| `null == 0` | `false` | `null` equals only `undefined` with `==` |
| `NaN === NaN` | `false` | Use `Number.isNaN` or `Object.is` |
| `0.1 + 0.2 === 0.3` | `false` | Floating point; compare with a small epsilon or use paise |

Read each row as "expression → result → the one rule behind it". The first two rows show that `+` and `-` behave differently with strings. The middle rows show why `==` is risky. The last two are not coercion at all — they are number quirks that interviewers mix in. The safe habit: `===`, `Number.isNaN`, and integers for money.

**Worked example — money in paise.** `0.1 + 0.2` gives `0.30000000000000004`. In a payments app, store ₹10.25 as `1025` paise (an integer). Sum integers, then divide by 100 only for display.

**Code walkthrough — shallow vs deep.**

```js
const form = { name: 'Asha', addr: { city: 'Pune' }, dob: new Date(0) };

const s = { ...form };
s.addr.city = 'Delhi';
console.log(form.addr.city);           // 'Delhi' — shared!

const d = structuredClone(form);
d.addr.city = 'Goa';
console.log(form.addr.city);           // still 'Delhi'
console.log(d.dob instanceof Date);    // true

const j = JSON.parse(JSON.stringify(form));
console.log(typeof j.dob);             // 'string' — Date lost
```

**What this code does, line by line:**
1. `form` has a nested `addr` object and a `Date`.
2. `{ ...form }` copies the top-level keys. `s.addr` and `form.addr` are the *same* object.
3. So changing `s.addr.city` changes `form.addr.city` too.
4. `structuredClone(form)` copies every level. `d.addr` is a new object, so `form` is safe.
5. `structuredClone` keeps `Date`, `Map`, `Set` and circular references. It throws on functions and DOM nodes.
6. The JSON trick turns `Date` into a string, drops `undefined` and functions, and crashes on cycles.

**Real use cases.**
- **Loan application form in React.** Spread-copying the form, then mutating `form.address.city`, changes the original too. React sees the same `address` reference and may not re-render that part. In the Fuel-ix UI, Redux Toolkit (which uses Immer) removed most nested-copy bugs.
- **"Undo" in an editor.** Saving history snapshots with a shallow copy means every snapshot changes together. A deep copy (or immutable updates) keeps each snapshot frozen in time.

**Product & business lens.**
- **Feature that needs it:** forms with nested sections (KYC address, nominee details), undo/redo, draft vs published versions.
- **Metric it moves:** correctness of what the user sees. There are fewer "I changed it but it didn't save" tickets.
- **Cost of getting it wrong:** a float rounding bug in a fee or interest calculation shows ₹0.30000000000000004. Worse, it can cause a ₹1 mismatch in reconciliation (matching accounts).

**Where it breaks.**
- **Shallow copy in React state.** You call `setForm({ ...form })`, then change `form.addr.city`. React compares references and sees the same `addr`. So it may skip the update. *Fix:* copy each level you change (`{ ...form, addr: { ...form.addr, city } }`), or use Immer.
- **`==` with user input.** `'0' == false` is `true`, because both become the number 0. *Fix:* `===` everywhere; `x == null` is the one allowed shortcut.
- **`typeof null` is `'object'`.** A check like `typeof x === 'object'` lets `null` through. Then `x.name` throws. *Fix:* `x !== null && typeof x === 'object'`.

> **Fun fact:** `typeof null === 'object'` is a bug from the very first JS engine. A 2013 proposal to fix it was dropped because it would break existing websites.

> **Quick check:**
> 1. What does `'5' - 2` give, and why?
> 2. True or false: `JSON.parse(JSON.stringify(x))` keeps a `Date` as a `Date` — why?
> 3. You need a safe deep copy of a nested object with a `Map`. Which API?

> **Answers:** 1. `3` — `-` only works on numbers, so the string `'5'` is converted to 5 first. 2. False. `JSON.stringify` writes the `Date` as an ISO date string. `parse` gives back that string, not a `Date`. It also drops `undefined`. 3. `structuredClone` — it copies every level and supports `Map`, `Set`, `Date` and circular references.

> **Explain it back:** `===` compares ___ and value. Spread makes a ___ copy. So ___ objects are still shared.

> **Answers:** type · shallow · nested.

## C8. Higher-order functions: currying, debounce and throttle
`★★★ Must-know`

> **Think first:** A customer types "Sharma" into a search box. How many API calls should go out — six or one?

> **30-second version:**
> A higher-order function (HOF) takes a function or returns one — `map`, `filter`, `debounce` are all HOFs.
> Debounce waits for a quiet gap and runs once at the end. Throttle runs at most once per time window.
> Currying turns `f(a, b)` into `f(a)(b)`, so you can pre-fill some arguments.

**What it is.** Functions in JS are values. You can pass them, return them and store them. A **HOF** does exactly that. **Debounce** and **throttle** are HOFs that wrap your function and control *when* it runs. **Currying** is a HOF that collects arguments one at a time.

**Why it exists.** A search box fires on every key. Scroll fires up to 60+ times a second. Calling the API or doing layout each time wastes the network and freezes the UI. Debounce and throttle cut the calls. Currying makes small reusable functions, like `withTenant('alkami')(req)`.

**Picture it.** **Debounce** = the lift waits until people stop entering, then leaves. **Throttle** = the Mumbai metro leaves every 5 minutes, full or not. **Currying** = a thali — dishes come one by one, and you eat when the last one arrives.

| Everyday picture | JavaScript |
|---|---|
| Lift waits till people stop entering | Debounce: run once after a quiet gap |
| Each new person resets the door timer | Each call clears and restarts the timer |
| Metro leaves every 5 minutes | Throttle: at most one run per window |
| Thali dishes served one by one | Currying: one argument per call |
| Eat when the last dish arrives | Run the real function when all arguments are in |

The takeaway: debounce cares about *silence*, throttle cares about *rate*. If the user must see something while the events are still happening (scroll position, resize), pick throttle. If only the final value matters (search text), pick debounce.

**Architecture — what the wrapper holds.** What to notice: debounce and throttle are just closures (C3). They hold a timer or a timestamp.

```mermaid
flowchart LR
  EV["Many events: keys, scroll"] --> WRAP["Wrapper function returned by debounce"]
  WRAP -->|"closure"| T["timer id, last args"]
  WRAP -->|"after quiet gap"| FN["Your real function: API call"]
```

**How it works, step by step.**
1. You call `debounce(search, 300)` **once**. It creates a closure holding `timer` and returns a new wrapper function.
2. You attach the wrapper to the input's `input` event. Every keystroke calls the wrapper, not `search`.
3. Debounce: each call clears the old timer and starts a new 300 ms timer. The timer fires only when 300 ms pass with no new call. Then it calls `search` with the latest arguments.
4. Throttle: each call checks the time since the last real run. If the window has passed, it runs now. Otherwise it drops the call. The fuller version saves it as a trailing call instead.
5. Currying: each call collects one argument and returns a new function. When enough arguments are collected (`fn.length`), or an empty call `()` arrives, the real function runs.

**In simple words:** Debounce waits for silence. Throttle limits the rate. Currying takes one argument per call.

**Timeline — debounce vs throttle with 300 ms.** Keys at 0, 100, 200 ms, then silence.

| Time | Event | Debounce (trailing) | Throttle with trailing call (Q22) |
|---|---|---|---|
| 0 ms | key S | timer set for 300 | runs now (call 1) |
| 100 ms | key h | timer reset for 400 | skipped |
| 200 ms | key a | timer reset for 500 | skipped (trailing call saved) |
| 300 ms | — | — | trailing run with "Sha" (call 2) |
| 500 ms | — | runs once with "Sha" | — |

Read down each column. Debounce made **one** call, 300 ms after the *last* key (at 500 ms). Throttle made **two** calls. One ran at once (fast feedback). One trailing call ran later, so the final value is not lost. For a search box, one call at 500 ms is perfect. For a scroll handler, waiting for silence would feel frozen, so throttle wins there.

**Code walkthrough — the basic versions.**

```js
function debounce(fn, ms) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), ms);
  };
}

function throttle(fn, ms) {
  let last = 0;
  return function (...args) {
    const now = Date.now();
    if (now - last >= ms) { last = now; fn.apply(this, args); }
  };
}

const sum = (a) => (b) => (b === undefined ? a : sum(a + b));
console.log(sum(1)(2)(3)());           // 6
```

**What this code does, line by line:**
1. `debounce` keeps `timer` in a closure. Every call clears the old timer and sets a new one.
2. So only the call after the last key — after `ms` of silence — reaches `fn`.
3. `fn.apply(this, args)` passes the caller's `this` and arguments through. We use a normal `function` so `this` is the caller's.
4. `throttle` keeps `last`, the time of the last real run. If `ms` has passed, it runs and updates `last`; otherwise it drops the call.
5. This simple throttle drops the trailing call. Q22 adds it back.
6. `sum(1)` returns a function. Each call with a number returns another function holding the running total. Calling with no argument returns the total.

Full interview versions with `leading`, `cancel` and trailing calls: Q21, Q22, Q33.

**Real use cases.**
- **Customer search.** A bank's "find customer" box debounces at 300 ms. Typing "Sharma" (6 keys) sends one request, not six. For the TELUS Zendesk/Helpshift translation plugins, the natural fit is to debounce typing before calling translation.
- **Infinite scroll.** The Fuel-ix AI usage analytics tables can throttle the "near bottom?" scroll check. Once per 200 ms is enough. So layout reads do not run 60 times a second.

**Product & business lens.**
- **Feature that needs it:** search-as-you-type (Flipkart, IRCTC station search), autosave drafts, analytics events on scroll.
- **Metric it moves:** API calls per user session and backend cost; also UI smoothness on low-end phones.
- **Cost of getting it wrong:** without debounce, one search box can send many times more search-API calls. During a sale, this can hit rate limits.

**Where it breaks.**
- **Creating the debounced function inside a React render** makes a new closure and timer every render. So it never debounces. *Detect:* every key still fires a request in the Network tab. *Fix:* create it once with `useMemo`/`useRef`.
- **Arrow wrapper loses `this`** if the original needs it. Arrows take `this` from where they are written. *Fix:* return a normal `function` and use `fn.apply(this, args)`.
- **Stale results.** Debounce cuts calls. But an old, slow response can still arrive after a newer one and overwrite it. *Fix:* `AbortController` on the previous request. See the typeahead drill: [React UI coding drills](../staff-architect-forge/03-month2-lld-react-python-db/03-react-ui-coding-drills.md).

> **Real interview moment:** "Write debounce" is one of the most common live-coding asks in Indian frontend rounds. Candidates report the next step is "add a `leading` option" or "add `cancel()`".

> **Quick check:**
> 1. Debounce or throttle for a window `resize` handler that updates a chart?
> 2. True or false: default debounce runs the first call straight away — why?
> 3. What does `sum(1)(2)(3)()` return with the curried `sum` above?

> **Answers:** 1. Throttle — the chart should update steadily *while* resizing, and debounce would wait until the user stops. 2. False. Default (trailing) debounce runs only after calls stop. You need a `leading` option to fire on the first call. 3. `6` — each call adds to the running total, and the empty call `()` returns it.

> **Explain it back:** Debounce runs ___ the calls stop. Throttle runs at most ___ per window. Both are ___ over a timer.

> **Answers:** after · once · closures.

> **Draw from memory:** The event loop cycle. Must show these boxes: call stack, Web APIs, microtask queue (then / await), rAF + paint, macrotask queue (timer / click). Also draw the arrows back to the stack. Check against the architecture diagram in C1.

# Part B — Interview questions

Answer each one aloud first, then read. Every question links back to the concept that explains it in Part A.

## Q1. Explain the event loop
`★★★ Must-know` · `Asked ~90/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**What the interviewer is testing:** Do you know *why* JS has one thread but still does not block? Can you name the two queues and their order? Can you link it to real UI problems like a frozen page?

**Detailed explanation.** Start from the basics. JavaScript runs your code on **one main thread**. It uses a **call stack** (the list of functions running right now). Only one function runs at a time. It always runs until it finishes.

Slow things are not done by JS itself. Timers, network calls and file reads are examples. The browser (or libuv in Node) does them in the background. When one finishes, its callback (the function to run next) goes into a **queue** (a waiting line).

Two queues matter. The **microtask queue** holds promise callbacks and the code after an `await`. The **macrotask queue** holds timers, clicks, network events and messages.

The **event loop** is a simple rule. It repeats forever:
1. Run one macrotask until the stack is empty. The first macrotask is the whole script.
2. Drain (fully empty) the **entire** microtask queue. Microtasks added during this step also run now.
3. If a frame is due, run `requestAnimationFrame` callbacks. Then the browser does style, layout and paint. At 60 Hz a frame is due about every 16.7 ms.
4. Go back to step 1 and take the next macrotask.

This rule explains three facts that interviewers love:
- A promise callback always runs before `setTimeout(fn, 0)`.
- A long sync loop freezes everything, including paint.
- A microtask that keeps adding new microtasks also freezes the page.

```mermaid
sequenceDiagram
  participant S as Call stack
  participant Mi as Microtask queue
  participant P as Paint
  participant Ma as Macrotask queue
  S->>S: run script to the end
  S->>Mi: drain ALL microtasks
  Mi->>P: frame due, rAF then paint
  P->>Ma: take ONE macrotask
  Ma->>S: run it, then repeat
```

**In simple words:** JS runs one thing at a time. It clears all promise callbacks first, then may paint, then runs one timer or click.

**Worked example.** A user clicks "Download statement". The click handler is a macrotask. It parses a 5 MB JSON for 600 ms. During those 600 ms the stack is busy. No paint happens, so the spinner freezes. A second click waits in the macrotask queue.

Now split the parse into 50 ms chunks. Put a `setTimeout` between the chunks. The browser now gets about 12 chances to paint. Another fix is to move the parse to a Web Worker. A Web Worker has its own thread.

**Common wrong answers / traps.**
- *"`setTimeout(fn, 0)` runs immediately."* — Wrong. The 0 is a minimum delay, not a promise. The callback still waits for the current script. It also waits for every microtask. The right idea: "0 ms means the next macrotask, at the earliest."
- *"JS is multi-threaded because fetch runs in parallel."* — Wrong. The *browser* runs the network work in parallel. Your JS callbacks still run one at a time on one thread. Web Workers are the only way to run JS in parallel in a page.
- *"Recursive `Promise.resolve().then(loop)` on click is fine because it's async."* — Wrong. Microtasks drain fully before paint, so the page freezes. Use a macrotask (`setTimeout`) to give the browser a turn.

> **Say it in the interview (60–90 sec):** "JavaScript runs on one thread with a call stack. Slow work like timers and network happens outside JS. The callbacks come back through queues. After each task, the engine drains the whole microtask queue. That means promise callbacks and code after `await`. Then the browser may run rAF and paint. Then it picks one macrotask, like a timer or a click. That's why a `.then` runs before `setTimeout 0`. It is also why a long loop freezes the spinner. In my projects we render big tables and streamed AI text. There I chunk the work, or move it to a Web Worker, so paint is never blocked. In Node the idea is the same, with phases and `process.nextTick` on top."

## Q2. Output-order puzzle (setTimeout vs Promise vs await)
`★★★ Must-know` · `Asked ~78/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU`

**What the interviewer is testing:** Can you apply the event-loop rule line by line, under pressure? Can you explain each step? They also check one detail. An `async` function body runs synchronously until its first `await`.

**Detailed explanation.** Do not guess. Use a fixed method. It works on every puzzle.

**Step 1 — tag every line.** Give each line one tag:
- **S** (sync): runs now.
- **Mi** (microtask): `.then`, `queueMicrotask`, or code after `await`.
- **Ma** (macrotask): `setTimeout`, `setInterval`, or events.

**Step 2 — be careful with `async` functions.** Calling an `async` function runs its body *synchronously* up to the first `await`. So a `console.log` before the first `await` is **S**. Everything after that `await` is **Mi**. It is queued when the awaited value settles (is ready).

**Step 3 — print in this order.**
1. All **S** lines, in source order.
2. Microtasks, in the order they were *queued*. This is not always the order they appear in the code.
3. Macrotasks, one at a time. After each one, drain any new microtasks again.

**Step 4 — talk while you write.** Interviewers care more about your reasoning than the final string.

The puzzle in C1 is the classic one. Here is the trace in a table.

| Line | Tag | When it prints |
|---|---|---|
| `log('1')` | S | 1st |
| `setTimeout(… '2')` | Ma | last |
| `.then(… '3')` | Mi | 1st microtask |
| `queueMicrotask(… '4')` | Mi | 2nd microtask |
| `async: log('5')` | S | 2nd |
| `await null; log('6')` | Mi | 3rd microtask |
| `log('7')` | S | 3rd |

Read the "Tag" column first. Then sort: all S, then Mi in queue order, then Ma. The answer is `1 5 7 3 4 6 2`. The trap row is `log('5')`. It is inside an `async` function, but it is still sync.

**In simple words:** Tag each line. Print sync lines, then microtasks in queue order, then one macrotask at a time.

**Worked example — a harder twist.**

```js
setTimeout(() => console.log('T1'), 0);
setTimeout(() => {
  console.log('T2');
  Promise.resolve().then(() => console.log('M-in-T2'));
}, 0);
setTimeout(() => console.log('T3'), 0);
```

**What this code does, line by line:**
1. Three timers are queued as macrotasks T1, T2, T3, in that order.
2. The script ends. No microtasks are waiting. The loop takes T1 and prints `T1`.
3. Next it takes T2. T2 prints `T2` and queues a microtask.
4. Before taking T3, the loop drains microtasks. So `M-in-T2` prints.
5. Finally T3 runs. Output: `T1 T2 M-in-T2 T3`.

**Common wrong answers / traps.**
- *"Code after `await` runs right away if the value is not a promise."* — Wrong. `await null` still pauses the function. The rest is queued as a microtask. So `6` comes after `7`.
- *"All timers run, then all microtasks."* — Wrong. Microtasks are drained after **each** macrotask. The T2 example shows this.
- *"`queueMicrotask` is a macrotask because it looks like `setTimeout`."* — Wrong. The name says it. It queues a microtask, in the same queue as `.then`.

> **Say it in the interview (60–90 sec):** "I tag every line first: sync, microtask or macrotask. An `async` function runs synchronously until its first `await`. So logs before the `await` are sync. Everything after it is a microtask. Sync lines print straight away. Then the microtasks print, in the order they were queued. The timers come last. After each timer, I drain microtasks again. So for the classic snippet I get 1 5 7 3 4 6 2. I explain each step as I write it. A harder version is the async1/async2 puzzle. I trace it the same way."

More puzzles: Q19 (async1/async2) and Q20 (`this`).

## Q3. var vs let vs const, hoisting and TDZ
`★★★ Must-know` · `Asked ~78/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU`

**What the interviewer is testing:** Do you know the three differences? They are scope, hoisting and re-assignment. Can you explain the TDZ in plain words? Do you know `const` does not make objects read-only?

**Detailed explanation.** Compare them on three points.

**1. Scope (where a name is visible).** `var` is **function-scoped**. If you declare it inside an `if` or `for`, it is still visible in the whole function. `let` and `const` are **block-scoped**. They live only inside the nearest `{ }`.

**2. Hoisting (names are created before the code runs).** Before running a scope, the engine creates all declared names.
1. A `var` is created and set to `undefined`. So reading it early gives `undefined`, with no error.
2. `let` and `const` are created too, but left **uninitialised** (no value yet).
3. From the start of the block to the declaration line, they are in the **Temporal Dead Zone (TDZ)**.
4. Any access in the TDZ throws a `ReferenceError`.

**3. Re-assignment.** `var` and `let` can be re-assigned. `const` cannot, because the *binding* (the name-to-value link) is fixed. But the *value* can still change if it is an object. `const arr = []; arr.push(1)` is fine. To lock the object, use `Object.freeze`. Note that `freeze` is shallow (only one level).

Interviewers also ask two extra facts:
- A top-level `var` in a classic script becomes a property of `window`. `let` and `const` do not.
- `let` in a `for` loop creates a **new binding per iteration** (loop step). This fixes the famous `setTimeout` loop bug (Q18).

| | `var` | `let` | `const` |
|---|---|---|---|
| Scope | Function | Block | Block |
| Read before declaration | `undefined` | `ReferenceError` (TDZ) | `ReferenceError` (TDZ) |
| Re-assign | Yes | Yes | No |
| Re-declare in same scope | Yes | No | No |

Read the table row by row. The "Read before declaration" row is the hoisting answer. The "Scope" row is the loop-bug answer. The takeaway: use `const` by default. Use `let` when you must re-assign. Never use `var`.

**In simple words:** `var` lives in the whole function and starts as `undefined`. `let`/`const` live in the block and throw if used early.

**Worked example.**

```js
function applyDiscount(price) {
  if (price > 1000) {
    var offer = 0.1;
    const code = 'BIG10';
  }
  console.log(offer);      // 0.1 or undefined
  // console.log(code);    // ReferenceError: code is not defined
  const final = price * (1 - (offer || 0));
  // final = 0;            // TypeError: Assignment to constant variable
  return final;
}
applyDiscount(2000);       // logs 0.1, returns 1800
applyDiscount(500);        // logs undefined, returns 500
```

**What this code does, line by line:**
1. `var offer` is hoisted to the top of `applyDiscount` as `undefined`.
2. For `price = 2000`, the `if` runs, so `offer = 0.1`. `code` lives only inside the `if` block.
3. `console.log(offer)` works outside the block, because `var` ignores blocks. It prints `0.1`.
4. Reading `code` outside its block throws, because `const` is block-scoped.
5. `final = 2000 × 0.9 = 1800`. Re-assigning `final` would throw.
6. For `price = 500`, the `if` is skipped. So `offer` stays `undefined`. This is a silent value, not an error.

**Common wrong answers / traps.**
- *"`let` and `const` are not hoisted."* — Wrong. They are hoisted, but locked in the TDZ. Proof: an inner `let x` hides an outer `x` from the very top of the block. Reading it early throws. It does not read the outer `x`.
- *"`const` makes the object read-only."* — Wrong. It only fixes which object the name points to. You can still `push` into a `const` array.
- *"`typeof` is always safe."* — Not in the TDZ. `typeof x; let x;` throws a `ReferenceError`.

> **Say it in the interview (60–90 sec):** "`var` is function-scoped and hoisted as `undefined`. So reading it early silently gives `undefined`. `let` and `const` are block-scoped. They are hoisted too, but stay in the Temporal Dead Zone till their line. So early access throws a `ReferenceError`. I prefer that, because the bug shows up in testing. `const` only fixes the binding. I can still push into a `const` array. For real immutability I use `Object.freeze` or immutable updates. `let` in a `for` loop also gives a fresh binding each step. That fixes the classic `setTimeout` loop bug. My default is `const`, then `let` when I must re-assign, and never `var`."

## Q4. What is a closure? Where do you use it? Can it leak?
`★★★ Must-know` · `Asked ~85/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**What the interviewer is testing:** A clear definition. Real uses from your own work, not just "counter". And the memory side: how a closure keeps data alive, and how you find a leak.

**Detailed explanation.** When a function runs, JS creates an environment (a box of its local variables). Any function created inside it keeps a hidden reference to that box. The inner function plus that reference is a **closure**.

The key point: the link is **live**. The inner function does not copy the values. It reads the current value every time. The box stays in memory while any inner function that uses it is reachable.

**Where you use closures** — almost everywhere:
- **Private state:** a counter, a rate limiter or an OTP (one-time password) attempt tracker, with no global variable (C3).
- **Function factories:** `makeApiClient(tenantId)` returns methods. All of them know the tenant.
- **Timers and callbacks:** `debounce` keeps its timer id in a closure (C8). Every `.then`, event handler and `setTimeout` callback that uses an outer variable is a closure.
- **React hooks:** every handler inside a component closes over that render's props and state.

**How a closure leaks.** The closure itself is not the problem. The problem is something *long-lived* that holds the closure. Examples are a `setInterval`, a `window` listener, a global cache or a module-level array. While that holder lives, the closure lives. So does every variable it uses. That could be a 50 MB report.

**How to find it:**
1. Take a heap snapshot (a picture of memory) in Chrome DevTools.
2. Do the action a few times.
3. Take another snapshot and compare the two.
4. Look for objects that keep growing.
5. Check the **Retainers** panel to see who holds them.

```mermaid
flowchart LR
  WIN["window: lives forever"] --> L["scroll listener"]
  L -->|"closure"| ENV["Env: report = 50 MB"]
  FIX["removeEventListener on unmount"] -.->|"cuts the link"| L
```

What to notice: the chain starts from something that never dies (`window`). Cut any link, and the GC (garbage collector) can free the report.

**In simple words:** A closure is a function plus a live link to outer variables. It leaks only when something long-lived keeps holding it.

**Worked example.**

```js
function attachReport(report) {           // report is 50 MB
  const onScroll = () => {
    if (window.scrollY > 500) console.log(report.title);
  };
  window.addEventListener('scroll', onScroll);
  return () => window.removeEventListener('scroll', onScroll);
}
const detach = attachReport(bigReport);
// later, when the user leaves the screen:
detach();                                 // report can now be freed
```

**What this code does, line by line:**
1. `attachReport` receives a large `report` object.
2. `onScroll` uses `report.title`, so it closes over `report`.
3. `addEventListener` stores `onScroll` on `window`. Now `window` → `onScroll` → `report`. The report cannot be freed.
4. We return a cleanup function. It is also a closure. It holds the same `onScroll` reference, so it can remove it.
5. Calling `detach()` removes the listener. Nothing reachable points to `report` any more. So the GC frees it.
6. In React, this cleanup goes in the `useEffect` return.

**Common wrong answers / traps.**
- *"A closure copies the variables when it is created."* — Wrong. It keeps a live link. That is why the `var` loop prints `3 3 3` (Q18). The right idea: it always sees the latest value.
- *"Closures always leak memory."* — Wrong. They are freed like any object once nothing reaches them. Leaks come from long-lived holders that you forget to clean up. Examples are timers, listeners and caches.
- *"Closures are only for counters."* — A weak answer. Name real uses: debounce timers, memo caches, per-tenant clients and React handlers.

> **Say it in the interview (60–90 sec):** "A closure is a function that remembers its outer variables. It works even after the outer function returns. It keeps a live link to the variables, not a copy. I use it for private state: counters, memo caches, debounce timers and per-tenant API clients. The catch is memory. If a long-lived thing holds the closure, its data stays alive. A timer or a window listener are common examples. So I always clean up with `clearInterval`, `removeEventListener`, or the `useEffect` return in React. To prove a leak, I compare two Chrome heap snapshots. Then I check the Retainers panel to see who holds the object."

## Q5. How is `this` decided? call vs apply vs bind?
`★★★ Must-know` · `Asked ~80/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**What the interviewer is testing:** The four binding rules and their priority. The arrow-function exception. The practical difference between `call`, `apply` and `bind`. Often the next ask is "write a `bind` polyfill" (Q27).

**Detailed explanation.** For a normal function, `this` is **not** fixed when you write the function. It is decided **each time the function is called**. It depends on how it is called. Check these rules in order. The first match wins.

1. **`new Fn()`** — `this` is the brand-new object being created.
2. **Explicit binding** — `fn.call(obj)`, `fn.apply(obj)`, or a function made by `fn.bind(obj)`. `this` is `obj`.
3. **Method call** — `obj.fn()`. `this` is `obj`, the object left of the dot *at call time*.
4. **Plain call** — `fn()`. `this` is `undefined` in strict mode (modules and classes). In old sloppy (non-strict) scripts it is `globalThis`.

**Arrow functions** skip all four rules. They have no own `this`. They use the `this` of the code around them. That is decided when the arrow is *created*. So arrows are great for callbacks inside methods. They are bad as object methods.

**call vs apply vs bind.** All three let you choose `this`.
- `call(obj, a, b)` runs now. You pass arguments one by one.
- `apply(obj, [a, b])` runs now. You pass arguments as one array.
- `bind(obj, a)` does not run. It returns a new function. Its `this` (and any given arguments) are fixed for later.

| Rule | Example | `this` is |
|---|---|---|
| `new` | `new Account()` | the new object |
| explicit | `save.call(acc)` | `acc` |
| method | `acc.save()` | `acc` |
| plain | `save()` | `undefined` (strict) |
| arrow | `() => this.id` | outer `this` |

Read the table top to bottom as a priority list. People forget the last row. Arrows ignore all the rules above them.

**In simple words:** `this` is decided by how you call the function. Arrows do not have their own `this`.

**Worked example.**

```js
'use strict';
const wallet = {
  owner: 'Asha',
  greet() { return 'Hi ' + this.owner; },
  later() { setTimeout(() => console.log(this.greet()), 0); },
};
const g = wallet.greet;
console.log(wallet.greet());              // Hi Asha
console.log(g.call({ owner: 'Ravi' }));   // Hi Ravi
console.log(g.apply({ owner: 'Om' }, [])); // Hi Om
const bound = g.bind({ owner: 'Meera' });
console.log(bound());                     // Hi Meera
wallet.later();                           // Hi Asha (after a tick)
// g();                                   // TypeError: this is undefined
```

**What this code does, line by line:**
1. `wallet.greet()` is a method call. So `this` is `wallet`, and it prints "Hi Asha".
2. `g` is the same function, separated from `wallet`.
3. `g.call({owner:'Ravi'})` sets `this` directly. It prints "Hi Ravi".
4. `apply` does the same with an array of arguments (empty here). It prints "Hi Om".
5. `bind` returns a new function with `this` locked to Meera. Calling it prints "Hi Meera".
6. Inside `wallet.later()`, `this` is `wallet`. The arrow passed to `setTimeout` keeps that `this`. So it prints "Hi Asha".
7. A plain `g()` in strict mode has `this = undefined`. So `this.owner` throws.

**Common wrong answers / traps.**
- *"`this` is the object where the function is defined."* — Wrong for normal functions. For them, the call decides `this`. "Where it is defined" is true only for arrows.
- *"`bind` can be overridden by another `bind` or `call`."* — Wrong. A bound function ignores a later `call` or `bind`. Only `new` overrides it.
- *"Use arrows for all methods to avoid `this` bugs."* — Wrong for object literals and prototypes. The arrow takes the outer `this`, not the object. Class-field arrows are the exception. They capture the instance, but each instance gets its own copy of the function.

> **Say it in the interview (60–90 sec):** "`this` is set at call time, not where the function is written. With `new`, it is the new object. With `call`, `apply` or `bind`, it is what I pass. With `obj.fn()`, it is `obj`. A plain call gives `undefined` in strict mode. `call` takes arguments as a list, and `apply` takes an array. Both run immediately. `bind` returns a new function for later. Only `new` can override a bound `this`. Arrows have no own `this`. So they suit callbacks inside methods, but not object methods. The bug I see most is passing `obj.method` as a callback and losing `this`. I fix it with an arrow wrapper or `bind`."

## Q6. Prototypal inheritance vs classes
`★★★ Must-know` · `Asked ~60/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU`

**What the interviewer is testing:** Do you understand that `class` is built on prototypes? Can you explain the chain lookup? Can you explain `prototype` vs `__proto__`? What do `extends` and `super` do inside?

**Detailed explanation.** Every JS object has a hidden link, called `[[Prototype]]`. It points to another object, or to `null`. Say you read a property that is not on the object itself. JS follows this link and looks there. Then it follows that object's link, and so on. This is the **prototype chain**. It ends at `Object.prototype`, whose parent is `null`.

That is all inheritance is in JS. It is **delegation** (asking someone else) along a chain. Nothing is copied. An instance *asks* its parent when a property is read.

A constructor function has a `.prototype` property. When you call `new Fn()`, the new object's hidden link is set to `Fn.prototype`. So methods on `Fn.prototype` are shared by every instance.

**`class` is syntax over this same system.**
1. `class Account { deposit() {} }` creates a function `Account`. It puts `deposit` on `Account.prototype`.
2. `class Savings extends Account` makes two links. `Savings.prototype` → `Account.prototype` is for instance methods. `Savings` → `Account` is for static methods.
3. `super()` calls the parent constructor. In a child class you must call it before using `this`.

Some real differences do exist:
- Class bodies are always strict.
- Classes are not hoisted like functions. They have a TDZ.
- Calling a class without `new` throws.
- Classes support `#private` fields.

```mermaid
flowchart LR
  S["s: own id"] --> SP["Savings.prototype: addInterest"]
  SP --> AP["Account.prototype: deposit"]
  AP --> OP["Object.prototype: toString"]
  OP --> N["null"]
```

What to notice: one instance, four hops. `s.toString()` is found three levels up.

**In simple words:** Objects ask their parent objects for missing properties. `class` is a nicer way to write the same thing.

**Worked example — the same thing without `class`.**

```js
function Account(id) { this.id = id; this.balance = 0; }
Account.prototype.deposit = function (x) {
  this.balance += x;
  return this.balance;
};
function Savings(id) { Account.call(this, id); }
Savings.prototype = Object.create(Account.prototype);
Savings.prototype.constructor = Savings;

const s = new Savings('SV-1');
s.deposit(500);                                 // 500
console.log(s instanceof Account);              // true
console.log(Object.hasOwn(s, 'deposit'));       // false
```

**What this code does, line by line:**
1. `Account` is a constructor. `new` makes `this` the new object. It sets own `id` and `balance`.
2. `deposit` goes on `Account.prototype`. There is one copy for all accounts.
3. `Savings` calls `Account.call(this, id)`. That is what `super(id)` does in a class.
4. `Object.create(Account.prototype)` makes `Savings.prototype` inherit from `Account.prototype`. That is what `extends` does.
5. We restore `constructor`, so `s.constructor === Savings`.
6. `s.deposit(500)` is found two levels up. It runs with `this = s`, so the balance is 500.
7. `instanceof` walks the chain and finds `Account.prototype`, so it is `true`. `deposit` is not an own property.

**Common wrong answers / traps.**
- *"`prototype` and `__proto__` are the same."* — Wrong. `Fn.prototype` is the blueprint used by `new`. `obj.__proto__` is an object's actual parent. Prefer `Object.getPrototypeOf(obj)` to read it.
- *"JS classes copy parent methods into the child, like Java."* — Wrong. Nothing is copied. Lookups walk the chain at runtime. So a method added to `Account.prototype` later shows up on old instances too.
- *"Arrow functions work as constructors."* — Wrong. Arrows have no `prototype` and no own `this`. `new` on an arrow throws a `TypeError`.

> **Say it in the interview (60–90 sec):** "Every object has a hidden link to a parent object. If a property is not on the object, JS walks up that chain. It goes till `Object.prototype`, then `null`. That's delegation, and nothing is copied. `new Fn()` links the new object to `Fn.prototype`. So methods there are shared by all instances. `class` and `extends` are cleaner syntax over the same chain. Methods sit once on the prototype. `extends` links the prototypes. `super()` calls the parent constructor. Classes add strict mode, a TDZ and private fields. I write classes in practice. But I can show what they turn into with `Object.create`. One security point: unsafe merges of user JSON can pollute `Object.prototype`. So I block `__proto__` keys."

## Q7. Promises vs callbacks; error handling with async/await
`★★★ Must-know` · `Asked ~80/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**What the interviewer is testing:** Why promises replaced callbacks. How errors flow in a chain. Whether you write correct `async/await`: `try/catch`, parallel calls, and no `forEach` traps.

**Detailed explanation.** With **callbacks**, you pass a function to be called later. Example: `getUser(id, (err, user) => {...})`. Each step nests inside the previous one. Three steps deep, the code moves far to the right. People call this "callback hell". Worse, every level must check `err` itself. Forget once, and the error is lost. There is also no easy way to run three calls in parallel and wait for all of them.

A **promise** is an object for a future result. The function returns a promise, and you attach `.then` to it. You do not pass a callback in. This gives three wins:
1. **Flat chains.** Each `.then` returns a new promise. So the steps line up one below the other.
2. **One error path.** A throw or rejection anywhere jumps to the nearest `.catch`.
3. **Combinators (helpers that combine promises).** `Promise.all`, `allSettled`, `race` and `any` (Q8).

**`async/await`** is syntax over promises.
1. An `async` function always returns a promise.
2. `await` pauses only that function until the promise settles.
3. Then it gives you the value. If the promise rejected, `await` throws the reason.
4. So you handle errors with a normal `try/catch`. You add `finally` for cleanup, like hiding a spinner.

The common mistakes are all about *time*. `await` in a loop runs calls one after another. For independent calls, start them all first. Then `await Promise.all`. Also, `forEach` does not wait for async callbacks.

**In simple words:** Promises give one error path and easy parallel calls. `async/await` lets you write them like normal code with `try/catch`.

**Worked example.**

```js
async function payBill(api, billId) {
  showSpinner();
  try {
    const [bill, balance] = await Promise.all([
      api.getBill(billId),          // 200 ms
      api.getBalance(),             // 300 ms
    ]);
    if (balance < bill.amount) throw new Error('INSUFFICIENT_FUNDS');
    return await api.pay(billId);   // 400 ms
  } catch (err) {
    logError(err);
    throw err;                      // let the UI show a message
  } finally {
    hideSpinner();
  }
}
```

**What this code does, line by line:**
1. `showSpinner()` runs synchronously, before any `await`.
2. `getBill` and `getBalance` start together. `Promise.all` waits about 300 ms (the slower one), not 500 ms.
3. If the balance is low, we `throw`. Inside an `async` function, that rejects its promise.
4. `return await api.pay(...)` — this `await` matters. It makes a rejection from `pay` land in *this* `catch`.
5. `catch` logs the error and throws it again. So the caller can show "Payment failed".
6. `finally` always hides the spinner, on success or failure. Total time is about 300 + 400 = 700 ms.

**Common wrong answers / traps.**
- *"`forEach` with `async` waits for each item."* — Wrong. `forEach` ignores the returned promises. So the code after it runs before the saves finish. Use `for...of` (one by one) or `Promise.all(arr.map(fn))` (in parallel).
- *"`return promise` and `return await promise` are the same inside `try`."* — Not inside `try/catch`. Without `await`, the rejection skips your `catch`. It goes straight to the caller.
- *"Promises make code run in parallel threads."* — Wrong. They only organise *waiting*. CPU-heavy work still blocks the single thread.
- *"A rejected promise with no handler is harmless."* — Wrong in Node. An unhandled rejection crashes the process by default (since Node 15).

> **Say it in the interview (60–90 sec):** "Callbacks nest, and every level must handle its own error. So errors get lost. Promises flatten that into a chain with a single `catch`. They also give me combinators like `Promise.all`. `async/await` is syntax over promises. The code reads like sync code. I handle errors with `try/catch` and clean up in `finally`. The main bugs I watch for are about timing. One is awaiting independent calls one by one in a loop. I fix it by starting them together and awaiting `Promise.all`. Another is `forEach` with async callbacks, which doesn't wait. In Node I make sure no promise is left unhandled. An unhandled rejection crashes the process."

## Q8. Promise.all vs allSettled vs race vs any
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU`

**What the interviewer is testing:** The exact behaviour of each combinator. When does it settle? What does it return? What happens on failure and on empty input? When would you pick each one in a real product?

**Detailed explanation.** All four take an iterable (a list) of promises or plain values. All four return **one** promise. They differ in two things: *when* they settle, and *what* they give back.

- **`Promise.all`** fulfils when **every** input fulfils. It gives an array of values **in input order**, not finish order. It rejects as soon as **any** input rejects, with that error. The other calls keep running, but their results are ignored. Empty input → fulfils with `[]` at once.
- **`Promise.allSettled`** waits for **every** input to settle. It **never rejects**. It gives an array of `{status: 'fulfilled', value}` or `{status: 'rejected', reason}`. Use it when partial success is fine.
- **`Promise.race`** settles like the **first input to settle**, success or failure. A common use is a timeout. Empty input → stays pending forever.
- **`Promise.any`** fulfils with the **first success**. It ignores failures. It rejects only if **all** inputs reject. Then it gives an `AggregateError` that holds every reason. Empty input → rejects with `AggregateError`.

| Combinator | Settles when | On one failure | Typical use |
|---|---|---|---|
| `all` | all fulfil, or first reject | rejects at once | must-have data |
| `allSettled` | all settle | keeps going | dashboards, bulk jobs |
| `race` | first settles | may reject | timeouts |
| `any` | first fulfils | ignores it | fastest mirror/region |

Read the "On one failure" column. That is the real decision. If one failure should fail the screen, use `all`. If it should not, use `allSettled`. `race` and `any` only differ when the fastest call fails.

**In simple words:** `all` fails on the first error. `allSettled` never fails. `race` takes the first to finish. `any` takes the first success.

**Worked example — a timeout with `race`.**

```js
function withTimeout(promise, ms) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error('TIMEOUT')), ms);
  });
  return Promise.race([promise, timeout])
    .finally(() => clearTimeout(timer));
}
// LLM call that takes 12 s, limit 10 s
await withTimeout(callModel(prompt), 10000);   // rejects with TIMEOUT at 10 s
```

**What this code does, line by line:**
1. `timeout` is a promise that only ever rejects. It rejects after `ms` milliseconds.
2. `Promise.race` settles with whichever finishes first: the real call or the timeout.
3. Say the model answers in 3 s. Then `race` fulfils at 3 s. `finally` clears the timer, so it does not fire later.
4. Say the model takes 12 s. Then the timeout wins at 10 s, and `race` rejects with `TIMEOUT`.
5. Note: `race` does not cancel the slow call. It keeps running and costing tokens. Pass an `AbortController` signal to really stop it.

**Common wrong answers / traps.**
- *"`Promise.all` cancels the other calls when one fails."* — Wrong. Promises cannot be cancelled. The others keep running. Use `AbortController` if you need to stop them.
- *"`Promise.all` returns results in the order they finish."* — Wrong. Results keep **input order**. That is why the polyfill (your own version of a built-in) stores results by index (Q23).
- *"`race` and `any` are the same."* — Wrong. If the fastest call fails, `race` rejects. `any` waits for a success.
- *"Implement `Promise.all`."* — Store results by index. Count completions. Reject on the first error. Resolve `[]` for empty input. Full solution: Q23.

> **Say it in the interview (60–90 sec):** "`Promise.all` needs every call to succeed. It returns values in input order. It fails fast on the first error, but the other calls keep running. `allSettled` waits for all and gives me each status. I use it for a banking dashboard. There, one optional widget like offers can fail without blanking the page. `race` takes whichever settles first. I use it for a timeout around an LLM call. I add an `AbortController` to actually stop the request. `any` takes the first success. It fails with an `AggregateError` only if everything fails. It suits trying two mirrors or regions. If asked, I can write `Promise.all` by storing results by index and counting."

## Q9. `==` vs `===`, coercion outputs
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · Mid-product` · `Also: Dubai`

**What the interviewer is testing:** Do you know the coercion rules well enough to predict odd outputs? Coercion means JS changing a value's type on its own. They also check if your team rule has a reason: `===` always, with `== null` as the only exception.

**Detailed explanation.** `===` (strict equality) never converts. If the types differ, the answer is `false`. If the types match, it compares values. For objects it compares references (is it the same object in memory?).

`==` (loose equality) converts types first. It uses fixed rules:
1. Same type → it behaves like `===`.
2. `null == undefined` → `true`. Neither one equals anything else, not even `0` or `''`.
3. Number vs string → the string becomes a number. `'42' == 42` is `true`.
4. Boolean vs anything → the boolean becomes a number first (`true` → 1, `false` → 0). So `'1' == true` is `true`. But `'2' == true` is `false`.
5. Object vs primitive (a simple value like a number or string) → the object becomes a primitive using `valueOf`/`toString`. `[]` → `''`, `[1]` → `'1'`, `{}` → `'[object Object]'`.

The `+` operator has its own rule. If either side is a string (after converting objects), it joins strings. Otherwise it adds numbers. All other maths operators (`-`, `*`, `/`) always convert to numbers.

Interviewers often mix in two quirks that are not coercion:
- `NaN` is not equal to anything, not even itself. Use `Number.isNaN` or `Object.is`.
- `typeof null` is `'object'`. This is an old bug.

**In simple words:** `==` changes types before comparing, which gives strange results. Use `===`, and `== null` only for null-or-undefined.

**Worked example.**

| Expression | Steps | Result |
|---|---|---|
| `[] == false` | `false`→0, `[]`→`''`→0 | `true` |
| `[] + {}` | `''` + `'[object Object]'` | `'[object Object]'` |
| `'3' * '4'` | both → numbers | `12` |
| `null == 0` | `null` only equals `undefined` | `false` |
| `typeof NaN` | NaN is a number value | `'number'` |

Read the "Steps" column. Each result follows from one of the five rules above. The surprising ones, like `[] == false`, all come from objects and booleans turning into numbers. That is why teams ban `==`.

**Code walkthrough — the one allowed `==`.**

```js
function displayName(user) {
  if (user.nickname == null) {         // catches null AND undefined
    return user.fullName;
  }
  return user.nickname;                // '' is kept: user chose empty
}
displayName({ fullName: 'Asha Rao' });                 // 'Asha Rao'
displayName({ fullName: 'Asha Rao', nickname: null }); // 'Asha Rao'
displayName({ fullName: 'Asha Rao', nickname: '' });   // ''
```

**What this code does, line by line:**
1. `user.nickname == null` is `true` for both `null` and `undefined` (rule 2). It is `false` for everything else.
2. So a missing nickname and an explicit `null` both fall back to `fullName`.
3. An empty string `''` is *not* `== null`, so it is kept. A falsy check (`!user.nickname`) would wrongly replace it.
4. The modern way is `user.nickname ?? user.fullName`. `??` also treats only `null`/`undefined` as missing.

**Common wrong answers / traps.**
- *"`==` checks value, `===` checks value and type."* — Half right. A better answer: `==` *converts* types using fixed rules, then compares. Say which rules.
- *"`null == 0` is `true` because both are falsy."* — Wrong. `null` loosely equals only `undefined`. Falsy (treated as false by `if`) is a different idea.
- *"`NaN === NaN` is `true`."* — Wrong. It is `false`. Use `Number.isNaN(x)`.
- *"`[] + {}` and `{} + []` are always the same."* — Not in the console. There, `{}` at the start of a line can be read as an empty block. So `{} + []` may show `0`. Inside an expression, both give `'[object Object]'`.

> **Say it in the interview (60–90 sec):** "`===` compares type and value with no conversion. For objects it compares references. `==` converts types first. `null` and `undefined` only equal each other. Strings and booleans become numbers. Objects become primitives. That gives surprises like `[] == false` being true. I use `===` everywhere. I enforce it with ESLint's `eqeqeq` rule. The one place I allow `==` is `x == null`. It catches both `null` and `undefined` in one check. Or I just use `??`. For `NaN` I use `Number.isNaN`. For money I avoid floats completely. I store paise as integers."

## Q10. Shallow vs deep copy
`★★★ Must-know` · `Asked ~65/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU`

**What the interviewer is testing:** Which copy methods are shallow? What breaks in React when you change shared nested state? What are the trade-offs of `structuredClone`, the JSON trick and your own function?

**Detailed explanation.** A variable that holds an object holds a **reference** (an address), not the object. So `const b = a` gives two names for one object.

A **shallow copy** creates a new top-level object and copies each property.
- If a property holds a primitive (number, string), the value is copied.
- If it holds an object, only the **reference** is copied. So nested objects are still shared.
- Shallow methods: spread `{...obj}`, `[...arr]`, `Object.assign`, `arr.slice()`, `Array.from`.

A **deep copy** walks every level. It creates new nested objects too. There are three options:
- **`structuredClone(obj)`** is built in (all modern browsers, Node 17+). It handles `Date`, `Map`, `Set`, `RegExp`, typed arrays and **circular references** (an object that points back to itself). It throws on functions and DOM nodes. It does not keep class prototypes, so you get plain objects.
- **`JSON.parse(JSON.stringify(obj))`** is the old trick. It drops `undefined` and functions. It turns `Date` into a string. It loses `Map`/`Set`. It throws on cycles.
- **Your own recursive `deepClone`** is an interview favourite. It uses a `WeakMap` of already-copied objects to survive cycles. Full solution in Q29.

**Why React cares.** React decides to re-render by comparing references. Say you change `state.address.city` in place. Then `state.address` is the same reference. So memoised (cached) children may not update. The fix is immutable updates: copy each level you change. Immer (inside Redux Toolkit) does this for you.

| Method | Depth | `Date`/`Map` | Cycles |
|---|---|---|---|
| `{...obj}` | 1 level | shared refs | fine (shared) |
| JSON trick | deep | lost | throws |
| `structuredClone` | deep | kept | handled |
| custom `deepClone` | deep | if you code it | with `WeakMap` |

Read across each row. First see the depth, then see what survives. The takeaway: `structuredClone` is the default for data. Write your own only when asked, or when you must keep prototypes.

**In simple words:** Spread copies one level only. For nested data use `structuredClone`, or copy each level you change.

**Worked example — immutable update vs mutation.**

```js
const state = { user: { name: 'Asha', addr: { city: 'Pune' } } };

// Wrong: shallow copy, then mutate nested
const bad = { ...state };
bad.user.addr.city = 'Delhi';
console.log(state.user.addr.city);       // 'Delhi' — original changed

// Right: copy every level on the path you change
const good = {
  ...state,
  user: { ...state.user, addr: { ...state.user.addr, city: 'Goa' } },
};
console.log(state.user.addr === good.user.addr); // false
```

**What this code does, line by line:**
1. `bad = {...state}` copies only the top level. `bad.user` *is* `state.user`.
2. So setting `bad.user.addr.city` changes the original. In React, this is a silent bug.
3. `good` copies the top level, then `user`, then `addr`. That is each level on the path to `city`.
4. Objects not on the path are still shared. That is fine and cheap, because they did not change.
5. The final check is `false`. `addr` is a new object, so React sees the change.

**Common wrong answers / traps.**
- *"Spread does a deep copy."* — Wrong. It copies one level only. Nested objects stay shared.
- *"The JSON trick is a safe deep copy."* — Wrong for real data. `Date` becomes a string. `undefined` and functions vanish. `Map`/`Set` become `{}`. Cycles throw.
- *"Always deep clone state to be safe."* — Wasteful. It also breaks memoisation, because *every* nested reference changes. Copy only the path you change.
- *"Write `deepClone` that survives circular refs."* — Recurse. Remember each object in a `WeakMap` before recursing. Full solution, dry run and edge cases: Q29.

> **Say it in the interview (60–90 sec):** "Spread or `Object.assign` copies only the top level. Nested objects are still shared. So if I change `copy.address.city`, the original changes too. React may not re-render, because the reference didn't change. For state I do immutable updates. I copy each level on the path I change, or I let Immer in Redux Toolkit do it. For a real deep copy of data, I use `structuredClone`. It handles `Date`, `Map` and circular refs. I avoid the JSON trick. It drops `undefined`, turns dates into strings and crashes on cycles. If they ask me to write one, I recurse with a `WeakMap` of seen objects. That stops cycles from looping forever."

## Q11. Debounce vs throttle — write one
`★★★ Must-know` · `Asked ~78/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU`

**What the interviewer is testing:** Can you pick the right one for a given event? Can you write a correct version from memory, keeping `this` and arguments? Can you extend it when pushed, with `leading`, `cancel` or a trailing call?

**Detailed explanation.** Both are **higher-order functions** (functions that take or return a function). You give them your function and a time. They return a wrapper. The wrapper controls *how often* your function really runs. Both use a closure. The closure remembers a timer id or a timestamp between calls (C3).

**Debounce** says: "Run only after the calls have **stopped** for `ms`."
1. Each call cancels the pending timer.
2. Then it starts a new timer.
3. Say the user types 6 letters, each within 300 ms of the last. Only one call happens, 300 ms after the last letter.
4. Use it when only the **final** value matters: search box, autosave, form validation, end of a window resize.

**Throttle** says: "Run at most **once per `ms`**, no matter how many calls."
1. The first call runs at once.
2. Calls inside the time window are dropped. A fuller version saves one as a trailing call.
3. Use it when you need **steady updates during** the activity: scroll position, drag, mouse move, analytics pings.

**Leading vs trailing.** Trailing means "run at the end of the burst". This is the default for debounce. Leading means "run on the first call, then stay quiet". This is the default for throttle. Good libraries (like lodash) let you choose both.

Quick picks:
- Search box → debounce 300 ms.
- Infinite-scroll "near bottom?" check → throttle 200 ms.
- Double-click protection on a button → debounce with `leading: true`, or `once` (Q32).

**In simple words:** Debounce runs once after the user stops. Throttle runs at most once per time window.

**Worked example — 1 second of scrolling, events every 16 ms (about 60 events).**
- No wrapper: about 60 handler runs.
- Throttle 200 ms: about 5–6 runs (0, 200, 400, 600, 800 ms, plus a trailing one near 1000 ms if supported).
- Debounce 200 ms: 1 run, about 200 ms *after* the scrolling stops.

So throttle suits scroll, because the user sees updates while scrolling. Debounce suits search, because it sends one request with the final text.

```js
function debounce(fn, ms) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), ms);
  };
}
const onSearch = debounce((q) => api.search(q), 300);
input.addEventListener('input', (e) => onSearch(e.target.value));
```

**What this code does, line by line:**
1. `debounce` creates a closure with one `timer` variable. All calls share it.
2. It returns a normal `function`, so the caller's `this` is available.
3. Each call clears the old timer. The previous pending search is cancelled.
4. Then it starts a new timer. `fn` runs only if no call comes for 300 ms. It gets the latest `args` and `this`.
5. `onSearch` is created **once**, outside the handler. Creating it inside the handler would give a new timer each time. Then nothing would be debounced.

Full interview versions: debounce with `leading` + `cancel` in Q21, and throttle with a trailing call in Q22.

**Common wrong answers / traps.**
- *"Debounce and throttle are the same. Both limit calls."* — Too vague. Say the difference. Debounce waits for silence. Throttle limits the rate.
- *"Use throttle for search."* — It would send requests mid-typing, with partial text. That wastes calls. Debounce sends one request with the final text.
- *"An arrow function wrapper is fine."* — It loses the caller's `this`. Use a normal `function` and `fn.apply(this, args)`.
- *"Debounce fixes out-of-order responses."* — No. A slow old response can still arrive after a new one. Abort the previous request with `AbortController`.

> **Say it in the interview (60–90 sec):** "Both are closures over a timer. Debounce clears and resets the timer on every call. So only the last call runs, after a quiet gap. That's good for search boxes and autosave. Throttle lets one call through per time window. That's good for scroll and resize, where the user needs updates during the event. I keep `this` and arguments with `fn.apply(this, args)`. I create the debounced function once, not on every render. For a translation plugin, I'd debounce typing. Then we call the API only once the agent pauses. If they push, I add a `leading` option and `cancel()`. I pair it with `AbortController`, so old responses can't overwrite new ones."

## Q12. Currying and higher-order functions
`★★☆ Should-know` · `Asked ~55/100 (est.)` · `India: Service · Mid-product` · `Also: Dubai`

**What the interviewer is testing:** Do you treat functions as values? Can you explain currying with a real use, not just `add(1)(2)`? Can you write the infinite `sum(1)(2)(3)()`?

**Detailed explanation.** A **higher-order function (HOF)** takes a function as an argument, or returns a function, or both. You use them daily. Examples: `map`, `filter`, `reduce`, `setTimeout`, `addEventListener`, `debounce`, Express middleware and React HOCs (higher-order components).

**Currying** turns a function of many arguments into a chain of one-argument functions. `f(a, b, c)` becomes `f(a)(b)(c)`. Each call returns a new function. That function remembers the arguments so far, in a closure. When all arguments are in, the real function runs.

Why do this? For **partial application** (fixing some arguments early).
1. You fix some arguments once, and reuse the result.
2. Example: `const forTenant = log('alkami')` gives a logger that always tags the tenant.
3. Then `forTenant('payment failed')` needs just the message.
4. This makes small reusable building blocks. It works well with `pipe`/`compose` (functions that chain other functions).

A generic `curry(fn)` uses `fn.length` (the number of declared parameters). It uses this number to know when to stop collecting. The infinite `sum(1)(2)(3)()` is different. It has no fixed length. So it stops when it is called with **no argument**.

**In simple words:** A higher-order function takes or returns a function. Currying takes arguments one call at a time.

**Worked example.**

```js
const withTenant = (tenantId) => (handler) => (req) =>
  handler({ ...req, tenantId });

const getAccounts = (req) => `accounts for ${req.tenantId}`;
const alkamiGet = withTenant('alkami')(getAccounts);
console.log(alkamiGet({ path: '/accounts' })); // 'accounts for alkami'

const sum = (a) => (b) => (b === undefined ? a : sum(a + b));
console.log(sum(1)(2)(3)());                   // 6
```

**What this code does, line by line:**
1. `withTenant` takes a tenant id. It returns a function that takes a handler. That returns a function that takes a request.
2. The innermost function adds `tenantId` to the request. Then it calls the handler.
3. `withTenant('alkami')(getAccounts)` fixes the tenant and the handler. The result waits for a request.
4. Calling it with `{ path: '/accounts' }` returns "accounts for alkami".
5. `sum(1)` returns a function holding 1. `(2)` calls `sum(3)`. `(3)` calls `sum(6)`. The empty `()` gets `b === undefined`, so it returns 6.

**Common wrong answers / traps.**
- *"Currying and partial application are the same."* — Close, but not exact. Currying always takes one argument per call. Partial application fixes some arguments in one go, like `fn.bind(null, a, b)`.
- *"`fn.length` works for any function."* — It does not count rest parameters or parameters with defaults. So a generic `curry` can stop too early on those.
- *"Infinite `sum(1)(2)(3)` without the final `()`."* — It returns a function, not a number. Printing a number needs a `valueOf`/`toString` trick. That trick is fragile, so say so. Full generic `curry`: Q33.

> **Say it in the interview (60–90 sec):** "A higher-order function takes or returns a function. `map`, `debounce` and Express middleware are all examples. Currying turns `f(a, b, c)` into `f(a)(b)(c)`. Each call remembers the arguments so far, in a closure. The real benefit is partial application. I can fix a tenant id or a config once and reuse the function. For example, `withTenant('alkami')(handler)`. A generic `curry` uses `fn.length` to know when it has enough arguments. The infinite `sum(1)(2)(3)()` keeps returning a function. When it's called with no argument, it returns the total."

## Q13. Map/Set vs WeakMap/WeakSet; ESM vs CommonJS
`★★☆ Should-know` · `Asked ~45/100 (est.)` · `India: GCC · Mid-product` · `Also: EU · US`

**What the interviewer is testing:** When does a `Map` beat a plain object? What does "weak" really mean for garbage collection (automatic freeing of unused memory)? What is the practical difference between the two module systems?

**Detailed explanation — collections.** A **`Map`** is a key-value store. Compared to a plain object, it gives you five things:
1. Keys of **any type**: objects, numbers, functions, not just strings.
2. Guaranteed **insertion order**.
3. A `size` property.
4. Easy iteration (looping).
5. No clash with inherited keys like `constructor`.

A **`Set`** stores unique values.

**`WeakMap` / `WeakSet`** hold their keys *weakly*.
1. Keys must be objects.
2. Say nothing else in the program references a key object. Then the GC may delete it.
3. Its entry disappears with it.
4. Entries can vanish at any time. So a `WeakMap` has **no `size` and is not iterable**.
5. You can only `get`, `set`, `has` and `delete` by key.

So here is the rule. Say you key a cache by objects you do not own, like DOM nodes or request objects. Use a `WeakMap`. Then your cache never keeps them alive. `deepClone` also uses a `WeakMap` to track visited objects (Q29). Some libraries use one to store private data per instance.

**Detailed explanation — modules.**
- **ES Modules (ESM)** use `import`/`export`. Imports are **static**. They are read before any code runs. So bundlers can see exactly what is used. They drop the rest. This is called **tree-shaking** (removing unused code). ESM supports top-level `await`. It is always strict.
- **CommonJS (CJS)** uses `require()` and `module.exports`. `require` is a normal function call at **runtime**. It loads files synchronously. So bundlers cannot safely tree-shake it.
- Node supports both. Browsers support only ESM natively.

| Need | Pick | Why |
|---|---|---|
| Keys are strings, simple config | Plain object | Small and JSON-friendly |
| Any key type, order, size | `Map` | Built for key-value use |
| Cache keyed by objects you don't own | `WeakMap` | Does not block GC |
| New frontend or Node code | ESM | Static, tree-shakable |

Read the table as a decision list, from top to bottom. The takeaway: `WeakMap` is about *memory*. ESM is about *bundle size and tooling*.

**In simple words:** `WeakMap` does not keep its keys alive, so it cannot leak memory. ESM is static, so bundlers can remove unused code.

**Worked example.**

```js
const layoutCache = new WeakMap();
function measure(el) {
  if (layoutCache.has(el)) return layoutCache.get(el);
  const box = { h: el.offsetHeight };     // costly layout read
  layoutCache.set(el, box);
  return box;
}
// Host page removes the row -> no reference left -> entry can be GC'd
```

**What this code does, line by line:**
1. `layoutCache` maps DOM elements to their measured size.
2. On a cache hit, we skip `offsetHeight`. Reading it forces a layout, which is costly.
3. On a miss, we measure once. We store the result keyed by the element.
4. Later the host page deletes the element. Nothing else references it. The `WeakMap` does not count as a reference. So the GC frees the element and the cached box together.
5. With a normal `Map`, every removed row would stay in memory forever. That is a leak. This is the right pattern for the TELUS MV3 Chrome extension. There, host pages remove nodes freely.

**Common wrong answers / traps.**
- *"`WeakMap` is just a faster `Map`."* — Wrong. It is about GC behaviour, not speed. It gives up iteration and `size` for that.
- *"You can loop over a `WeakMap` to clear old entries."* — Wrong. It is not iterable, by design. The GC can remove keys at any moment.
- *"ESM and CJS are just different syntax."* — Wrong. ESM is static and supports top-level `await`. CJS is a synchronous runtime call. This difference is why only ESM tree-shakes well.
- *"Can CJS `require` an ESM file?"* — It depends on the Node version. See Q35 (HTML edition).

> **Say it in the interview (60–90 sec):** "A `Map` beats a plain object in three cases. I may need non-string keys, insertion order or a `size`. It also has no prototype clashes. `WeakMap` and `WeakSet` hold object keys weakly. If the key object is gone, the entry can be garbage-collected. That's why they have no size and can't be iterated. I use a `WeakMap` for caches keyed by DOM nodes or request objects. Then the cache never causes a leak. For modules, ESM `import` is static. So bundlers can tree-shake unused code. ESM also supports top-level `await`. CommonJS `require` is a synchronous runtime call. All new code I write is ESM."

## Q14. Event bubbling and delegation
`★★★ Must-know` · `Asked ~60/100 (est.)` · `India: Service · Mid-product` · `Also: Dubai`

**What the interviewer is testing:** The three event phases. How delegation works, and why it is faster. The difference between `stopPropagation` and `preventDefault`. Also whether you know that events arrive as macrotasks (C1).

**Detailed explanation.** Say you click a `<button>` inside a `<li>` inside a `<ul>`. The event does not just hit the button. It travels in **three phases**:
1. **Capture** — it goes from `window` down through `document`, `html`, `body`, `ul` and `li` to the target. Listeners added with `{ capture: true }` run here.
2. **Target** — it reaches the clicked element itself.
3. **Bubble** — it goes back up from the target to `window`. Normal listeners run here. Most events bubble, like `click`, `input` and `keydown`. A few do not, like `focus` and `blur`. Use `focusin`/`focusout` for those.

**Delegation** uses the bubble phase.
1. Do not add 1,000 listeners to 1,000 rows. Add **one** listener on the parent.
2. When any row is clicked, the event bubbles up to the parent.
3. Inside the listener, `event.target` is the element actually clicked.
4. `event.target.closest('li')` finds the row.

This gives two benefits. There are fewer listeners, so less memory and a faster setup. And rows added **later** work automatically, with no new listener.

The two "stop" methods do different jobs:
- **`stopPropagation()`** stops the event from travelling further. No more parents hear it.
- **`preventDefault()`** stops the browser's default action. Examples: following a link, submitting a form, ticking a checkbox. The event still bubbles.

They are independent of each other. React uses delegation too. Since React 17, it attaches its listeners at the root container, not on each element.

```mermaid
flowchart TD
  W["window"] -->|"1 capture down"| U["ul: one delegated listener"]
  U -->|"1 capture down"| L["li"]
  L -->|"2 target"| B["button clicked"]
  B -->|"3 bubble up"| L2["li"]
  L2 -->|"3 bubble up"| U2["ul listener runs, checks target"]
```

What to notice: the `ul` listener hears every click inside it, during the bubble phase.

**In simple words:** Events go down, hit the target, then go up. One listener on the parent can handle clicks for all children.

**Worked example — a transactions list.**

```js
const list = document.querySelector('#txn-list');
list.addEventListener('click', (event) => {
  const row = event.target.closest('li[data-id]');
  if (!row || !list.contains(row)) return;     // click outside a row
  if (event.target.matches('.dispute-btn')) {
    event.preventDefault();                     // it's a link: don't navigate
    openDispute(row.dataset.id);
    return;
  }
  openDetails(row.dataset.id);
});
```

**What this code does, line by line:**
1. One listener on `#txn-list` handles clicks for every row, now and in the future.
2. `closest('li[data-id]')` walks up from the clicked element to the row. A click on a span inside the row still finds the row.
3. The guard ignores clicks on padding, or outside any row.
4. If the click was on the "Dispute" link, `preventDefault` stops the page change. Then we open the dispute flow.
5. Otherwise we open the details. With 1,000 rows, this is 1 listener, not 1,000.

**Common wrong answers / traps.**
- *"`stopPropagation` stops the link from opening."* — Wrong. That is `preventDefault`. `stopPropagation` only stops the listeners on parent elements.
- *"Use `event.currentTarget` to find the clicked row."* — Wrong in delegation. `currentTarget` is the element the listener is on (the `ul`). `target` is what was clicked.
- *"All events bubble."* — Wrong. `focus`, `blur` and `mouseenter` do not. Use `focusin`/`focusout`, or the capture phase.
- *"`stopPropagation` everywhere is harmless."* — It can break analytics and "close on outside click" modals. It can also break React's root listener. Use it rarely.

> **Say it in the interview (60–90 sec):** "A click first travels down from `window` to the target. That is the capture phase. Then it hits the target. Then it bubbles back up. Delegation uses the bubble. One listener on the parent checks `event.target.closest('li')`. I don't need 1,000 listeners on 1,000 rows. It also works for rows added later, which is perfect for infinite lists. `stopPropagation` stops the event going further up. `preventDefault` stops the browser's default action, like following a link. They are independent. React itself attaches its handlers at the root this way. I am careful not to overuse `stopPropagation`. It breaks outside-click handlers and analytics."

## Q15. Proxy and Reflect — how does reactivity work?
`★☆☆ Good-to-know` · `Asked ~40/100 (est.)` · `India: GCC · Mid-product` · `Also: EU`

**What the interviewer is testing:** Do you know how Vue 3 and MobX-style reactivity work inside? Reactivity means the screen updates by itself when data changes. They also ask why `Reflect` is used inside traps.

**Detailed explanation.** A **`Proxy`** wraps an object. It lets you catch basic operations on that object. Examples: reading a property (`get`), writing (`set`), deleting, and checking `in`. Each catching function is called a **trap** (a function that runs instead of the normal action). Code using the proxy does not know it is a proxy.

Reactivity frameworks use two traps:
1. In **`get`**, they record "this component read `user.name`". This is called dependency tracking.
2. In **`set`**, they look up who read that property. Then they schedule those components to re-render.
3. That is how Vue 3 knows exactly what to update. You never call `setState`.

**`Reflect`** has one method per trap, like `Reflect.get` and `Reflect.set`. Each one does the default behaviour. Inside a trap, call `Reflect.get(target, prop, receiver)` to forward the operation correctly.

The `receiver` argument matters for getters. A getter is a property that runs a function when read.
1. Say the getter uses `this`.
2. `Reflect.get` runs it with `this` = the proxy. So reads inside the getter are tracked too.
3. `target[prop]` would run the getter with `this` = the raw object. Then those reads are not tracked.

**In simple words:** A Proxy lets you run your own code when someone reads or writes a property. `Reflect` does the normal action.

**Worked example.**

```js
function reactive(obj, onChange) {
  return new Proxy(obj, {
    get(target, prop, receiver) {
      console.log('read', String(prop));
      return Reflect.get(target, prop, receiver);
    },
    set(target, prop, value, receiver) {
      const ok = Reflect.set(target, prop, value, receiver);
      onChange(prop, value);
      return ok;
    },
  });
}
const cart = reactive({ items: 2 }, (p, v) => console.log('changed', p, v));
cart.items;          // read items
cart.items = 3;      // changed items 3
```

**What this code does, line by line:**
1. `reactive` returns a proxy around `obj` with two traps.
2. The `get` trap logs the read. A real framework records the dependency here. Then it forwards with `Reflect.get`.
3. The `set` trap writes using `Reflect.set`. That returns `true` or `false`. Then it tells the listener.
4. Returning `ok` from `set` matters. Returning `false` in strict mode throws a `TypeError`.
5. Reading `cart.items` logs "read items". Assigning logs "changed items 3".

**Common wrong answers / traps.**
- *"A Proxy watches nested objects automatically."* — Wrong. A proxy only traps its own object. Vue wraps nested objects lazily, when they are read.
- *"`target[prop]` is the same as `Reflect.get`."* — Not for getters. Without `receiver`, `this` inside the getter is the raw target. So reads inside it are not tracked.
- *"Proxies are free."* — No. Every property access goes through a function call. So busy loops on proxies are slower than on plain objects.

> **Say it in the interview (60–90 sec):** "A `Proxy` wraps an object. It lets me catch reads and writes through traps. Reactivity libraries like Vue 3 use the `get` trap. It records which component read which property. The `set` trap re-runs exactly those components. Inside a trap, I forward with `Reflect.get(target, prop, receiver)`. Passing the receiver keeps `this` pointing at the proxy inside getters. So those nested reads are tracked too. The trade-off is a small cost on every access. Nested objects must also be wrapped separately."

# Part C — Interview coding questions

These are the hands-on questions asked most in JS rounds at Indian service companies, GCCs (Global Capability Centres) and mid-size product firms. Each one has the problem, the idea, the code, a line-by-line explanation and a dry run (a trace of real values, step by step).

## How to approach a JS coding round

Interviewers watch *how* you work, not only the final code. Follow the same six steps every time.

1. **Clarify.** Repeat the problem in your words. Ask about inputs, outputs and limits. Example: "Should debounce keep `this`? Do you want a `cancel` method?"
2. **Write the signature first.** Write the function name, inputs and return value. Example: `function debounce(fn, ms) { return function (...args) {} }`.
3. **Code the happy path.** Make the normal case work first. Keep names clear: `timer`, `results`, `nextIndex`.
4. **Add edge cases.** Think of empty input, zero, `null`, errors and very large input. Say each one aloud before you handle it.
5. **Test aloud.** Run one small example by hand. Say the values at each step, like the dry-run tables in this part.
6. **State the complexity.** Give time and space in Big-O (how cost grows as input grows). Then name one improvement you would make with more time.

| Step | What you say | Time in a 30-min round |
|---|---|---|
| Clarify | "Let me confirm the inputs and outputs." | 2–3 min |
| Signature + happy path | "First the normal case." | 10–12 min |
| Edge cases | "Now empty input and errors." | 5 min |
| Test aloud | "Let me trace one example." | 5 min |
| Complexity + follow-ups | "This is O(n) time, O(n) space." | 3–5 min |

Read the table as a time plan. Most candidates spend all 30 minutes on code and never test. Testing aloud for 5 minutes catches bugs and shows the interviewer you think like a senior.

**In simple words:** ask first, write the outline, make it work, handle edge cases, test with one example, then say the Big-O.

## Q16. Write promisePool(tasks, limit)
`★★★ Must-know` · `Asked ~75/100 (est.)` · `India: GCC · Mid-product · AI-consult` · `Also: EU · US`

**Problem:** You get an array of task functions. Each function returns a promise (an object that gives a value later) when you call it. Run all the tasks. But never run more than `limit` tasks at the same time. Return the results in the same order as the input.

- Input: four tasks. They take 300, 100, 200 and 50 ms. They return `'A'`, `'B'`, `'C'`, `'D'`. `limit = 2`.
- Output: `['A', 'B', 'C', 'D']` after about 350 ms. One by one would take 650 ms. Three tasks never run together.

> **Think first:** The interviewer checks three things. First, a task must be a *function*, so it has not started yet. Second, the output order must match the input order. Third, no more than `limit` tasks may run at once.

**Visual idea:**

```mermaid
flowchart LR
  Q["Task queue: index next"] --> W1["Worker 1"]
  Q --> W2["Worker 2"]
  W1 --> R["results array, filled by index"]
  W2 --> R
  R --> D["Promise.all on workers resolves"]
```

*What to notice:* There are only two workers, so at most two tasks run at once. Both workers write into one shared array by index. So the finish order never changes the output order.

**Approach in plain English:**
- Think of a bank with `limit` cashiers and one token queue.
- Each cashier is a "worker" (a small loop that runs tasks one after another).
- A worker takes the next token, serves it fully, and then takes the next one.
- A shared counter called `next` says which token comes next.
- JS has one thread (one line of work at a time). So two workers never get the same number.
- Each result goes into `results[i]`. So the finish order does not matter.
- When every worker finds the queue empty, the job is done.

**In simple words:** Two cashiers serve one queue, and each answer goes into its own numbered box.

**Solution:**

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

**What this code does, line by line:**
1. `const results = new Array(tasks.length)` makes one empty slot for every task. Slot `i` will hold the answer of task `i`.
2. `let next = 0` is the shared "next token" counter. Every worker reads and changes this one variable. They can see it because of a closure (a function remembers the variables around it).
3. `async function worker()` is one cashier. It keeps working while tasks are left.
4. `const i = next++` takes the current index and moves the counter forward. Nothing else can run between these two actions. JS runs only one piece of code at a time.
5. `results[i] = await tasks[i]()` starts the task and waits for it. Then it saves the answer in its own slot. While this worker waits, the other workers run.
6. `Math.min(limit, tasks.length)` stops us from starting 5 workers for only 2 tasks.
7. `Array.from({ length: n }, worker)` calls `worker` `n` times. So `n` workers start at once. We get an array of `n` promises.
8. `await Promise.all(...)` waits until every worker has no tasks left. Now `results` is full and in input order.

**In simple words:** Start `limit` workers, let each one pick the next index, and save every answer at its own index.

**Dry run:** tasks A=300 ms, B=100 ms, C=200 ms, D=50 ms, `limit = 2` (verified in Node).

| Time | Worker 1 | Worker 2 | `next` after | results |
|---|---|---|---|---|
| 0 ms | starts A (i=0) | starts B (i=1) | 2 | `[ , , , ]` |
| 100 ms | still on A | B done, starts C (i=2) | 3 | `[ , 'B', , ]` |
| 300 ms | A done, starts D (i=3) | still on C | 4 | `['A', 'B', , ]` |
| ~300 ms | on D | C done, `next` is 4, exits | 4 | `['A', 'B', 'C', ]` |
| 350 ms | D done, exits | (exited) | 4 | `['A', 'B', 'C', 'D']` |

Read each row as one moment in time. The two middle columns show what each worker is doing. The last column shows which slots are filled so far. B finished first, but it still sits in slot 1. The total time is about 350 ms, not 650 ms. No row has three tasks running at once.

**Edge cases and complexity:**
- **Time:** The total wait is close to the sum of all task times divided by `limit`. It can never be less than the slowest task. The pool itself does O(n) work (work that grows in a straight line with n). Each task is picked only once with `next++`.
- **Space:** The `results` array needs O(n) memory. The worker promises need O(limit) memory. We never hold more than `limit` running tasks.
- **Empty list, or `limit` bigger than the list:** `Math.min` gives 0 workers or `tasks.length` workers. With 0 workers, `Promise.all([])` finishes at once. We return `[]`.
- **`limit` of 0 or less:** No worker starts. We return an array with empty slots. The drill file throws an error for this case. That is the safer choice.

**Follow-ups and traps:**
- *"Why not just `Promise.all(tasks.map(t => t()))`?"* Many candidates say this is already parallel and fine. It is wrong because `map` calls every task at once. So there is no limit at all. 500 embedding calls hit the provider together and get HTTP 429 (Too Many Requests). The right idea is a fixed number of workers. Each worker takes a new task only when it is free.
- *"What happens if one task fails?"* Many people think the pool keeps going and returns the rest. In this version, the failed `await` throws inside that worker. Then `Promise.all` rejects (fails) at once, and the caller sees only the error. If you need every result, wrap the call: `try { results[i] = { ok: true, value: await tasks[i]() } } catch (e) { results[i] = { ok: false, error: e } }`. This gives `allSettled`-style output (one status object per task).
- *"Can I pass promises instead of functions?"* Passing `[fetchA(), fetchB()]` looks simpler. It is wrong because a promise starts its work the moment you create it. Then the pool cannot control *when* work starts. Always pass functions like `() => fetchA()`.
- *"Do I need a lock around `next++`?"* People from Java often add one. A lock (a guard so only one thread changes a value) is not needed here. JS runs one callback at a time on one thread. So `next++` is never cut in half.

> **Say it in the interview:** "I start `limit` async workers. They share one `next` counter through a closure. Each worker takes the next index, awaits that task, and saves the result at the same index. So the output order matches the input. JS has one thread, so `next++` is safe without locks. `Promise.all` on the workers tells me when everything is done. I use this to batch LLM or embedding calls, so we stay under the provider's rate limit. If they want partial results, I wrap each task in try/catch and return status objects."

## Q17. Write an LRUCache with O(1) get and put
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU · US`

**Problem:** Build a cache (a small fast store for data you use often) with a fixed size. `get(key)` returns the value, or `-1` if the key is missing. `put(key, value)` adds or updates a key. When the cache is full, remove the **least recently used** (LRU) key. That is the key nobody used for the longest time. Both methods must be O(1) (constant time: same speed for 10 keys or 10 lakh keys).

- Input: `cap = 2`; `put('a',1)`, `put('b',2)`, `get('a')`, `put('c',3)`, `get('b')`, `get('c')`.
- Output: `get('a')` → `1`, `get('b')` → `-1` (evicted, which means removed), `get('c')` → `3`.

> **Think first:** The interviewer checks if you know one fact. A JS `Map` remembers the order in which keys were added. Then they check if you can explain the classic design. That design is a hash map plus a doubly linked list.

**Visual idea:**

```mermaid
flowchart LR
  O["Oldest end: evict from here"] --> M["Middle keys"]
  M --> N["Newest end: get and put land here"]
```

*What to notice:* Think of the `Map` as one line of keys. Every use moves a key to the right end. So the key at the left end is always the least recently used one.

**Approach in plain English:**
- A `Map` keeps keys in the order they were added. The first key is the oldest.
- To "use" a key means to move it to the newest end.
- In a `Map`, we move a key by deleting it and setting it again.
- When the cache is full, we delete the first key: `map.keys().next().value`.
- `has`, `get`, `set` and `delete` on a `Map` are all O(1) on average.

**In simple words:** Keep keys in a line, move a key to the end when you use it, and throw out the front key when full.

**Solution:**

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
    else if (this.map.size >= this.cap) {
      this.map.delete(this.map.keys().next().value); // evict oldest
    }
    this.map.set(key, val);
  }
}
```

**What this code does, line by line:**
1. `constructor(cap)` saves the size limit and creates an empty `Map`. The `Map` does two jobs. It finds values fast, and it remembers the order of use.
2. In `get`, `if (!this.map.has(key)) return -1` handles a missing key, as the problem asks.
3. `this.map.delete(key); this.map.set(key, val)` moves the key to the end. The end means "most recently used".
4. In `put`, if the key already exists, we delete it first. The `set` at the bottom then adds it at the newest end with the new value.
5. `else if (this.map.size >= this.cap)` runs only for a *new* key when the cache is full. Updating an old key never removes anything.
6. `this.map.keys().next().value` reads the first key. That is the oldest key. We delete it.
7. `this.map.set(key, val)` adds the key at the newest end.

**In simple words:** Every `get` and `put` moves the key to the back, and a full cache drops the key at the front.

**Dry run:** `cap = 2` (verified in Node).

| Call | Map order after (oldest → newest) | Returns |
|---|---|---|
| `put('a', 1)` | a | — |
| `put('b', 2)` | a, b | — |
| `get('a')` | b, a | `1` |
| `put('c', 3)` | a, c (b evicted) | — |
| `get('b')` | a, c | `-1` |
| `get('c')` | a, c | `3` |

Read the middle column from left to right, as "oldest to newest". The key row is `get('a')`. Reading `a` moved it to the newest end. So when `c` came, `b` was the oldest, and `b` was removed. This is the LRU rule. A key you read recently is safe.

**Edge cases and complexity:**
- **Time:** `get` and `put` are O(1) on average. A `Map` is a hash table (a store that finds a key directly, without searching). `keys().next()` reads only the first entry.
- **Space:** O(capacity). We never store more than `cap` keys.
- **Updating an old key when full:** We delete it and set it again. The size stays the same, so nothing is removed. A common bug removes the oldest key first. That throws away a valid key for no reason.
- **Capacity 0 or less:** Every `put` would remove and add keys in a wrong way. The drill version throws `Capacity must be > 0` in the constructor. That is the safer rule.

**Follow-ups and traps:**
- *"Do it without `Map` order, like in Java or Go."* Some candidates say "just use a hash map". A plain hash map has no order. So you cannot find the oldest key in O(1). The right design is a hash map plus a doubly linked list (a chain where each item knows the item before and after it). The map finds the node. On use, you unlink the node and move it to the head. To remove, you drop the tail node. All steps are O(1), because each node knows both neighbours.
- *"Why not keep an array of keys?"* An array looks simple and keeps order. It is wrong because moving a key from the middle costs O(n). Every item after it must shift. A linked list or an ordered `Map` has no shift.
- *"Add a TTL (time to live: how long a key stays valid)."* A weak answer adds a `setTimeout` for every key. That creates thousands of timers. Old values can still be read between timer ticks. Store `{ value, expiresAt }` and check the time on `get`. A runnable LRU + TTL is in `../staff-architect-forge/02-month1-core-dsa-and-js/03-js-async-machine-coding.js`.
- *"Is this safe across many Node pods?"* A pod is one running copy of your service in Kubernetes. It is tempting to say yes, because it works on your laptop. But this cache lives inside one process. Each pod has its own copy, and the copies drift apart. For a shared cache, use Redis with `maxmemory-policy allkeys-lru`.

> **Say it in the interview:** "In JS I use a `Map`, because it remembers the order keys were added. On every `get`, I delete the key and set it again. So it moves to the newest end. On `put` for a new key, if the cache is full, I remove `keys().next().value`. That is the oldest key. All operations are O(1) on average. In a language without an ordered map, I use a hash map plus a doubly linked list. In production I add a TTL. Across many pods, I move to Redis LRU."

Runnable versions with tests: `../staff-architect-forge/02-month1-core-dsa-and-js/03-js-async-machine-coding.js` (LRU, LRU + TTL, promisePool).

## Q18. var vs let in a loop with setTimeout — what prints, and fix it three ways
`★★★ Must-know` · `Asked ~80/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Problem:** What does this code print? Then change it to print `0 1 2`.

```js
for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 0);
}
```

- Output today: `3 3 3`.
- Expected after the fix: `0 1 2`.

> **Think first:** This tests two ideas together. First, a closure (a function that remembers outer variables) keeps the *variable*, not a copy of the value. Second, timers run only after the loop has finished.

**Visual idea:**

```mermaid
flowchart LR
  subgraph VAR["var: one shared box"]
    A1["timer 1"] --> S["i = 3"]
    A2["timer 2"] --> S
    A3["timer 3"] --> S
  end
  subgraph LET["let: one box per round"]
    B1["timer 1"] --> X0["i = 0"]
    B2["timer 2"] --> X1["i = 1"]
    B3["timer 3"] --> X2["i = 2"]
  end
```

*What to notice:* With `var`, all three timers point to the same box. That box holds 3 when the timers run. With `let`, each timer has its own box.

**Approach in plain English:**
- `var` makes one `i` for the whole function.
- All three arrow functions point to that same `i`.
- The loop is sync code (code that runs now, without waiting). So the whole loop finishes first, and `i` becomes 3.
- Only after that do the timers run.
- Each timer reads the same box, so each one prints 3.
- To fix it, give each timer its own box. There are three ways.
- Way 1 is `let`. Way 2 is an IIFE (Immediately Invoked Function Expression: a function you call right where you write it). Way 3 is to pass the value as an argument.

**In simple words:** All three timers share one `i`, so give each timer its own copy.

**Solution:**

```js
// Fix 1: let creates a fresh i for every iteration
for (let i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 0);
}

// Fix 2: IIFE copies i into its own parameter j
for (var i = 0; i < 3; i++) {
  (function (j) {
    setTimeout(() => console.log(j), 0);
  })(i);
}

// Fix 3: pass i as an extra setTimeout argument
for (var i = 0; i < 3; i++) {
  setTimeout((n) => console.log(n), 0, i);
}
```

**What this code does, line by line:**
1. Fix 1: `for (let i = 0; ...)`. With `let`, JS makes a new binding (a new named box) of `i` for every loop round. Each arrow function remembers its own `i`. So we get 0, 1 and 2.
2. Fix 2: `(function (j) { ... })(i)`. We call a function right away and pass the current `i`. The parameter `j` is a new variable in every call. So each timer remembers its own `j`.
3. Fix 3: `setTimeout(fn, 0, i)`. Extra arguments after the delay go to `fn` when it runs. The value of `i` is copied *now*. It is not read later.
4. A fourth common way is `setTimeout(console.log.bind(console, i), 0)`. `bind` fixes the argument at that moment. So later changes to `i` do not matter.

**In simple words:** Each fix makes a fresh box per round, so each timer reads its own number.

**Dry run:** the broken `var` version, step by step (verified in Node: `3 3 3`, and each fix prints `0 1 2`).

| Step | Call stack | Microtask queue | Macrotask queue | Console |
|---|---|---|---|---|
| 1. i = 0, schedule timer | global loop | empty | T1 | — |
| 2. i = 1, schedule timer | global loop | empty | T1, T2 | — |
| 3. i = 2, schedule timer | global loop | empty | T1, T2, T3 | — |
| 4. i++ makes i = 3, loop ends | empty | empty | T1, T2, T3 | — |
| 5. T1 runs, reads shared i | T1 | empty | T2, T3 | 3 |
| 6. T2 runs | T2 | empty | T3 | 3 3 |
| 7. T3 runs | T3 | empty | empty | 3 3 3 |

Read the table from top to bottom, as time passing. The call stack is the code running right now. The macrotask queue holds waiting timers. Steps 1 to 4 are sync code. The timers only collect in the macrotask queue, and nothing prints. Steps 5 to 7 run after the stack is empty. By then the one shared `i` is already 3. With `let`, steps 5 to 7 read three different boxes. So the console shows `0 1 2`.

**Edge cases and complexity:**
- **Time:** Scheduling n timers is O(n). Each callback is O(1). This bug is about *which value* is read. It is not about speed.
- **Space:** With `let` or an IIFE, each of the n closures keeps its own small box alive. So memory is O(n) until the timers run. With `var`, there is only one shared box.
- **`const` in the loop header:** `for (const i = 0; i < 3; i++)` throws `TypeError` at `i++`. A `const` cannot be given a new value. `const` works only in `for...of` and `for...in` loops.
- **Delays that are not zero:** `setTimeout(..., i * 1000)` still prints `3 3 3` with `var`. The numbers just come one second apart. The delay changes *when* it prints, not *which* `i` it reads.

**Follow-ups and traps:**
- *"Why 3 and not 2?"* Many people expect 2, the last value the loop used. But the loop stops only when the check `i < 3` fails. That happens after `i++` makes `i` equal to 3. So the shared variable ends at 3.
- *"Does `setTimeout(fn, 0)` run immediately?"* Many people think 0 ms means "now". It does not. A timer is a macrotask (a job that waits in the main queue). It waits until all sync code and all microtasks are finished. Browsers also force nested timers to wait at least 4 ms after 5 levels.
- *"Is `let` just a better `var` here?"* A weak answer says "`let` is block-scoped" and stops. Block scope alone does not explain three different values. The real reason is special. `for (let ...)` makes a fresh copy of `i` for every round and carries the value forward.
- *"Have you seen this bug in React?"* Some candidates say closures are only a puzzle topic. That is wrong. A `setInterval` inside `useEffect` with `[]` dependencies reads the first render's state forever. This is the same stale closure (a closure that holds an old value). Fix it with `setCount(c => c + 1)` or the correct dependency list.

> **Say it in the interview:** "It prints 3 3 3. `var` is function-scoped, so all three arrows share one `i`. The timers are macrotasks. They run after the loop has finished, and by then `i` is 3. The cleanest fix is `let`. It gives a fresh box for every round. Before ES6 we used an IIFE to copy `i` into a parameter. The third option is to pass `i` as an extra `setTimeout` argument. I see the same stale closure bug in React intervals. I fix it with a functional state update."

## Q19. Event-loop output puzzle with async/await — what is the log order?
`★★★ Must-know` · `Asked ~78/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Problem:** Write the console output in order. Explain each line.

```js
async function async1() {
  console.log('async1 start');
  await async2();
  console.log('async1 end');
}
async function async2() { console.log('async2'); }
console.log('script start');
setTimeout(() => console.log('setTimeout'), 0);
async1();
new Promise((resolve) => {
  console.log('promise1');
  resolve();
}).then(() => console.log('promise2'));
console.log('script end');
```

Expected output:
`script start` → `async1 start` → `async2` → `promise1` → `script end` → `async1 end` → `promise2` → `setTimeout`.

> **Think first:** The interviewer checks two traps. First, code *before* the first `await` runs at once, like normal code. Second, the function inside `new Promise(...)` also runs at once. Only the `.then` part waits.

**Visual idea:**

```mermaid
flowchart LR
  S["Round 1 sync: 5 logs"] --> M["Round 2 microtasks: async1 end, promise2"]
  M --> T["Round 3 one macrotask: setTimeout"]
```

*What to notice:* The whole puzzle has three rounds. First put each log into its round. Inside each round, the order is simply the order in which jobs were added.

**Approach in plain English:**
- First, tag every log with one of three tags.
- S means sync (runs now). Mi means microtask (a small job that runs right after the current code). Ma means macrotask (a bigger job, like a timer, that runs later).
- An `async` function runs like normal code until its first `await`.
- `await` pauses that function. The rest of the function is added as a microtask.
- `new Promise(executor)` runs the executor (the function you pass in) at once.
- `resolve()` marks the promise as done. Then the `.then` callback is added as a microtask.
- Print all S lines first. Then print all Mi lines in queue order. Then print Ma.

**In simple words:** Sync logs print first, then promise jobs, then the timer.

**Solution:** (the tagged reading of the snippet)

```js
console.log('script start');             // S
setTimeout(() => console.log('setTimeout'), 0); // Ma: queued
async1();          // S: 'async1 start', then 'async2' (inside async2)
                   // Mi: rest of async1 queued at the await
new Promise((resolve) => {
  console.log('promise1');                // S: executor runs now
  resolve();                              // Mi: 'promise2' queued
}).then(() => console.log('promise2'));
console.log('script end');               // S
```

**What this code does, line by line:**
1. `console.log('script start')` is plain sync code. It prints first.
2. `setTimeout(..., 0)` gives the callback to the timer system. The callback joins the macrotask queue.
3. `async1()` starts running at once. It prints `async1 start`.
4. `await async2()` first *calls* `async2`. That call is sync. So `async2` prints straight away.
5. `async2` returns a promise that is already done. `await` still pauses `async1`. The rest of `async1` joins the microtask queue. That rest is "print async1 end".
6. `new Promise((resolve) => ...)` runs the executor now. It prints `promise1` and calls `resolve()`. The promise is now done. So the `.then` callback joins the microtask queue. It waits behind the rest of `async1`.
7. `console.log('script end')` prints. Now the call stack is empty.
8. The engine empties the microtask queue in order. It prints `async1 end`, then `promise2`.
9. Only after that does one macrotask run. It prints `setTimeout`.

**In simple words:** Five lines print now, two promise jobs print next, and the timer prints last.

**Dry run:** state after each step (verified in Node 24).

| Step | Call stack | Microtask queue | Macrotask queue | Console (new line) |
|---|---|---|---|---|
| 1 | global | empty | empty | script start |
| 2 | global | empty | timer cb | — |
| 3 | async1 | empty | timer cb | async1 start |
| 4 | async1, async2 | empty | timer cb | async2 |
| 5 | global | async1 rest | timer cb | — |
| 6 | executor | async1 rest, then cb | timer cb | promise1 |
| 7 | global | async1 rest, then cb | timer cb | script end |
| 8 | async1 rest | then cb | timer cb | async1 end |
| 9 | then cb | empty | timer cb | promise2 |
| 10 | timer cb | empty | empty | setTimeout |

Read each row as a photo of the engine after one step. Watch the microtask column. It fills up during sync code, in steps 5 to 7. It becomes fully empty in steps 8 and 9. Only then, in step 10, does the macrotask column move. The rule is simple: sync first, then all microtasks, then one macrotask. The table just shows that rule step by step.

**Edge cases and complexity:**
- **`async2` returns a promise itself:** Change `async2` to `return Promise.resolve()`. Now `promise2` prints *before* `async1 end`. Returning a promise from an `async` function adds two extra microtask steps. Only after those can `await` continue (verified in Node 24).
- **Older engines:** Old blog posts show `promise2` before `async1 end`, even for the plain version. Old engines took extra steps for every `await`. The rules were changed in 2018. Modern Chrome and Node print the order shown above.
- **Node's `process.nextTick`:** Node has one more queue for `process.nextTick`. It runs before the promise microtask queue. A `process.nextTick` log added after `script end` prints right after `script end`. It comes before `async1 end`.
- **Complexity:** Each log is O(1). What matters here is queue order. The microtask queue is FIFO (first in, first out). So jobs run in the same order they were added.

**Follow-ups and traps:**
- *"Is the `new Promise` executor async?"* Many candidates print `promise1` after `script end`. That is wrong. The executor runs at once, while the promise is being built. Only `.then`, `.catch` and `.finally` callbacks wait as microtasks.
- *"Does `await` make `async2` itself run later?"* A common mistake is to print `async2` after `script end`. That is wrong. The call `async2()` happens first, as normal code. Only after that does `await` pause `async1`. So `async2` prints in the sync round.
- *"Why does `setTimeout` with 0 ms come last?"* People read 0 ms as "run now". That is wrong. A timer is a macrotask. The engine finishes every microtask before it takes even one macrotask. So any number of promise callbacks will run before a 0 ms timer.

> **Say it in the interview:** "First I tag each line as sync, microtask or macrotask. An async function runs at once until its first `await`. So `async1 start` and `async2` print right away. The rest of `async1` becomes a microtask. The `new Promise` executor also runs at once, so `promise1` prints. Its `.then` waits behind the rest of `async1`. After `script end`, the microtasks run in order: `async1 end`, then `promise2`. The timer runs last. One trap: if `async2` returns a promise itself, `promise2` comes before `async1 end`."

## Q20. `this` output puzzles — what does each line print?
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Problem:** Predict every log. The file runs in strict mode (a safer JS mode, on in ES modules or with `'use strict'`).

```js
'use strict';
const wallet = {
  balance: 500,
  show() { console.log('A', this.balance); },
  inner() { function f() { return this; } console.log('B', f()); },
  arrow() { const f = () => this.balance; console.log('C', f()); },
};
setTimeout(wallet.show, 0);
wallet.inner();
wallet.arrow();
function who() { return this.name; }
console.log('D', who.bind({ name: 'Asha' }).bind({ name: 'Ravi' })());
function Loan(amt) { this.amt = amt; }
const BoundLoan = Loan.bind({ amt: 999 });
console.log('E', new BoundLoan(5000).amt);
class Btn {
  label = 'Pay';
  onClick = () => this.label;
  onTap() { return this?.label; }
}
const { onClick, onTap } = new Btn();
console.log('F', onClick(), onTap());
```

Expected output (Node 24): `B undefined`, `C 500`, `D Asha`, `E 5000`, `F Pay undefined`, then `A undefined`.

> **Think first:** For each call, ask one question. Who is on the left of the dot *at the moment of the call*? Then check four rules in order: `new`, then `bind/call/apply`, then `obj.fn()`, then a plain call. Arrow functions skip these rules. They use the `this` of the code around them.

**Visual idea:**

| Call shape | `this` becomes | Priority |
|---|---|---|
| `new Fn()` | the new object | 1 (highest) |
| `fn.bind(x)()`, `fn.call(x)` | `x` (first bind wins) | 2 |
| `obj.fn()` | `obj` | 3 |
| `fn()` or callback | `undefined` in strict mode | 4 |
| arrow `() => this` | outer `this`, rules skipped | — |

Read the table from top to bottom. The first row that matches the call decides `this`. Every line in the puzzle matches exactly one row. So you do not guess. You just look up the row.

**Approach in plain English:**
- A: `setTimeout(wallet.show)` passes only the function. The dot is gone, so `wallet` is lost.
- B: `f()` is a plain call inside a method. Being *inside* a method does not help. Strict mode gives `undefined`.
- C: An arrow function has no `this` of its own. It uses the `this` of `arrow()`, which is `wallet`.
- D: `bind` works only once. A second `bind` cannot change `this`.
- E: `new` is stronger than `bind`. The bound `this` is ignored, and a new object is made.
- F: A class-field arrow is made once for each object, so it keeps `this`. A normal method loses `this` when you pull it out of the object.

**In simple words:** Find the rule that matches each call, and that rule gives you `this`.

**Solution:** (the rule for each line)

```js
setTimeout(wallet.show, 0);   // A: function passed alone, no wallet
wallet.inner();               // B: f() is a plain call -> undefined
wallet.arrow();               // C: arrow uses arrow()'s this = wallet
// D: bind once is final; the second bind cannot change this
// E: new ignores the bound this and builds a new object
// F: class-field arrow keeps this; destructured method loses it
```

**What this code does, line by line:**
1. `setTimeout(wallet.show, 0)`: later, the timer calls the function without any object. In a browser, `this` becomes `window`. In Node, it is the timer's own `Timeout` object. Neither one has `balance`. So A prints `undefined`. It prints last, because a timer is a macrotask.
2. `wallet.inner()`: inside it, `f()` is a plain call. Strict mode gives `undefined`. A non-strict browser script would give `window`. So B is `undefined`.
3. `wallet.arrow()`: inside `arrow()`, `this` is `wallet`. The arrow `f` uses that same `this`. So C is `500`.
4. `who.bind({name:'Asha'}).bind({name:'Ravi'})()`: the first `bind` returns a function with a locked `this`. The second `bind` only wraps it. The inner lock still wins. So D is `Asha`.
5. `new BoundLoan(5000)`: `new` has the highest priority. It makes a new object and passes `5000`. The `{ amt: 999 }` is ignored. So E is `5000`.
6. `onClick = () => this.label`: class fields run inside the constructor (the function that builds the object). So this arrow remembers the new object. Destructuring (pulling it out with `{ onClick }`) does not break it. It prints `Pay`.
7. `onTap()` is a prototype method (a method shared by all objects of the class). We pulled it out and called it plain. So `this` is `undefined`. Class bodies are always strict. `this?.label` gives `undefined` instead of a crash.

**In simple words:** Only `C`, `D`, `E` and `onClick` keep a real `this`; the others lose it.

**Dry run:** log order and the rule used (verified in Node 24).

| Order | Label | Rule that decided `this` | Output |
|---|---|---|---|
| 1 | B | plain call, strict | `undefined` |
| 2 | C | arrow uses outer `this` | `500` |
| 3 | D | first `bind` wins | `Asha` |
| 4 | E | `new` beats `bind` | `5000` |
| 5 | F | field arrow vs bare method | `Pay undefined` |
| 6 | A | function passed alone (macrotask) | `undefined` |

The first column is the print order. It is not the same as the code order. A was scheduled first, but it prints last. `setTimeout` is a macrotask, so it waits for all sync code. The third column names the row from the visual table that decided each answer. Practise saying that rule out loud for each line.

**Edge cases and complexity:**
- **Browser vs Node for A:** In a browser, the callback gets `window`. In Node, it gets the `Timeout` object. Suppose the property was `name`, not `balance`. Then a browser would print `''`, because `window.name` exists. So pick a property that neither one has, or ask which runtime it is.
- **Non-strict mode for B:** Without strict mode, a plain call gives the global object (`window` or `globalThis`). Old puzzles often print `window` for this reason. So first ask, "Is this strict mode or not?"
- **Cost of class-field arrows:** Each object gets its own copy of `onClick`. So memory for that method is O(number of objects). A prototype method like `onTap` is stored once and shared. That is O(1).
- **Optional chaining:** `this?.label` gives `undefined` instead of a crash. Without `?.`, `onTap()` would throw `TypeError: Cannot read properties of undefined`.

**Follow-ups and traps:**
- *"Fix A."* A weak fix is `setTimeout(wallet.show(), 0)`. That is wrong. It calls `show` right now and passes the result (`undefined`) to the timer. So nothing waits. The right fix is `setTimeout(() => wallet.show(), 0)` or `setTimeout(wallet.show.bind(wallet), 0)`. Both keep `wallet` at the moment of the call.
- *"Fix B without an arrow."* Some say "make `f` a method of `wallet`". That changes the design for no reason. Simpler options are `f.call(this)`, or the old trick `const self = this` before `f`. Both pass the method's `this` into the inner function by hand.
- *"Can a second `bind` change `this`?"* Many expect `Ravi`, because the last bind "should win". That is wrong. `bind` returns a new function with `this` locked forever. A second `bind` only wraps it, and the inner lock still wins. Extra arguments from the second `bind` are still added.
- *"Why use class-field arrows in React class components?"* A weak answer is "they look cleaner". The real reason is about `this`. `onClick={this.handle}` passes only the method, so `this` is lost. A field arrow is bound to each object. The cost is one function per object.

> **Say it in the interview:** "`this` is decided when the function is called, not where it is written. I check four rules in order. First `new`, then `bind`, `call` or `apply`, then `obj.method()`. Last is a plain call, which gives `undefined` in strict mode. Arrow functions skip these rules and use the outer `this`. So passing `wallet.show` to `setTimeout` loses `wallet`. `bind` works only once, and `new` ignores a bound `this`. In React class components, I used class-field arrows or `bind` in the constructor. That kept handlers tied to the object."

## Q21. Write debounce with a leading option and cancel()
`★★★ Must-know` · `Asked ~78/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU`

**Problem:** Write `debounce(fn, wait, { leading })`. Debounce means: wait until calls stop, then run once.

- Default mode is trailing (run at the end). Run `fn` once, `wait` ms after the *last* call.
- `leading: true` means run at the start. Run `fn` on the *first* call. Then ignore calls until there is a quiet gap of `wait` ms.
- `debounced.cancel()` drops a call that is still waiting.
- Keep the caller's `this` and arguments.
- Input: a search box calls `search('S')` at 0 ms, `search('Sh')` at 100 ms and `search('Sha')` at 200 ms. `wait = 300`.
- Output in trailing mode: one API call with `'Sha'` at about 500 ms. Output in leading mode: one call with `'S'` at 0 ms.

> **Think first:** The interviewer checks three things. Do you keep the timer in a closure, so it lives between calls? Do you use `clearTimeout`? Do you pass `this` and arguments with `fn.apply(this, args)`? The `leading` and `cancel` parts are the usual next step. They show senior-level skill.

**Visual idea:**

```mermaid
flowchart LR
  K1["0 ms: S, timer to 300"] --> K2["100 ms: Sh, timer to 400"]
  K2 --> K3["200 ms: Sha, timer to 500"]
  K3 --> Q["300 ms of quiet"]
  Q --> F["500 ms: fn runs with Sha"]
```

*What to notice:* Every keystroke moves the deadline forward. So `fn` runs only after typing stops for a full 300 ms. It uses the latest text.

**Approach in plain English:**
- Keep one `timer` inside a closure.
- Every call clears the old timer and starts a new one.
- Trailing mode: when the timer finally fires, call `fn` with the latest arguments and `this`.
- Leading mode: check if a timer is already running.
- If no timer is running, this is the first call of a burst (a quick group of calls). So call `fn` now.
- In leading mode, the timer only means "the burst is still going".
- `cancel()` clears the timer and sets it back to `null`.

**In simple words:** Every call restarts the countdown, and `fn` runs once at the end (or once at the start in leading mode).

**Solution:**

```js
function debounce(fn, wait, { leading = false } = {}) {
  let timer = null;
  let lastArgs = null;
  let lastThis = null;
  function debounced(...args) {
    const isFirst = timer === null;   // no burst running yet
    lastArgs = args;
    lastThis = this;
    clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;                   // burst is over
      if (!leading) fn.apply(lastThis, lastArgs);
    }, wait);
    if (leading && isFirst) fn.apply(this, args);
  }
  debounced.cancel = () => {
    clearTimeout(timer);
    timer = null;
  };
  return debounced;
}
```

**What this code does, line by line:**
1. `let timer = null; let lastArgs...; let lastThis...`: these three variables live in the closure. They stay alive between calls. This is the main idea of debounce.
2. `function debounced(...args)`: this is a normal function, not an arrow. So it gets the caller's `this`, for example the object that owns the method.
3. `const isFirst = timer === null`: if no timer is running, this call starts a new burst.
4. `lastArgs = args; lastThis = this`: save the newest call. Trailing mode must use the latest text, not the first text.
5. `clearTimeout(timer)`: stop the old countdown. This is the "reset" part of debounce.
6. `timer = setTimeout(..., wait)`: start a new countdown. When it fires, it sets `timer = null`. That means the burst has ended.
7. `if (!leading) fn.apply(lastThis, lastArgs)`: in trailing mode, call `fn` once with the latest arguments and `this`.
8. `if (leading && isFirst) fn.apply(this, args)`: in leading mode, call `fn` only on the first call. Later calls in the burst only move the timer forward.
9. `debounced.cancel`: clear the waiting timer and reset the state. Call it on unmount (when a component is removed). Then a late call does not touch a removed component.

**In simple words:** The closure remembers one timer and the latest call, and `apply` keeps the right `this`.

**Dry run:** keystrokes at 0, 100, 200 ms, `wait = 300` (verified in Node).

| Time | Event | `timer` after | Trailing mode | Leading mode |
|---|---|---|---|---|
| 0 ms | `search('S')` | runs till 300 | nothing yet | calls `fn('S')` |
| 100 ms | `search('Sh')` | reset, till 400 | nothing | nothing |
| 200 ms | `search('Sha')` | reset, till 500 | nothing | nothing |
| 500 ms | timer fires | `null` | calls `fn('Sha')` | nothing, burst ends |
| 600 ms | `search('Shar')` | runs till 900 | nothing yet | calls `fn('Shar')` |

Read the last two columns side by side. They show the same keystrokes in two modes. Trailing mode runs once at the end, with the final text. A search box needs exactly this. Leading mode runs once at the start. Then it stays silent until a full quiet gap passes. That is why the new burst at 600 ms runs again.

**Edge cases and complexity:**
- **Time:** Each call is O(1). It does one `clearTimeout` and one `setTimeout`. Debounce never loops over old calls.
- **Space:** O(1). We keep one timer, one saved `this` and one saved argument list. This does not grow with the number of calls.
- **`cancel()` and then a new call:** `cancel` sets `timer` back to `null`. So the next call counts as "first" again. In leading mode it runs at once. This is the expected behaviour.
- **`wait = 0`:** Trailing mode still waits for the next macrotask. So many calls in the same sync block become one call. This is not the same as calling `fn` directly.

**Follow-ups and traps:**
- *"Why not write `debounced` as an arrow function?"* Arrows look shorter, so many candidates use them. That is wrong here. An arrow has no `this` of its own. So a method like `form.validate = debounce(...)` would lose `form`. Use a normal `function` with `fn.apply(this, args)`. That keeps the caller's `this`.
- *"Add `flush()`."* A weak answer just calls `fn()` with no arguments. That is wrong. `flush` must run the call that is *waiting*. If a timer is waiting, clear it and call `fn.apply(lastThis, lastArgs)`. This is useful on form submit. The runnable drill file already has both `cancel` and `flush`.
- *"Can I have both leading and trailing?"* Some say "just call `fn` in both places". Then a single click runs `fn` twice. The correct rule has two parts. Run at the start. Run again at the end only if more calls came during the burst. Lodash does this with `{ leading: true, trailing: true }`.
- *"How do you use it in React?"* Writing `const d = debounce(...)` in the component body looks fine. It is wrong. React runs the component body on every render (every screen update). So you get a new debounce and a new timer each time. Create it once with `useMemo` or `useRef`. Call `cancel()` in the `useEffect` cleanup.

> **Say it in the interview:** "Debounce is a closure around a timer. Every call clears the old timer and starts a new one. So `fn` runs only after a quiet gap. I save the latest arguments and `this`, and I call `fn.apply`. So it also works as an object method. For `leading`, I check if a timer is running. If not, this is the first call of a burst, and I call `fn` at once. `cancel` clears the timer. In React I call it in the effect cleanup. For a customer search box I use 300 ms trailing. Typing 'Sharma' then sends one API call, not six."

## Q22. Write throttle that also fires a trailing call
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU`

**Problem:** Write `throttle(fn, wait)`. Throttle means: run at most once in each time window. Run `fn` at most once every `wait` ms. The first call runs at once. More calls may come during the window. Then run the **last** of them when the window ends. This way, the final state is never lost.

- Input: calls `t('a')` at 0 ms, `t('b')` at 10 ms and `t('c')` at 20 ms. `wait = 30`.
- Output: `fn('a')` at 0 ms and `fn('c')` at about 30 ms. `'b'` is skipped.

> **Think first:** The interviewer checks if you know the difference between debounce and throttle. They also check the trailing call (the last call, run at the end of the window). A simple time-check throttle drops it.

**Visual idea:**

```mermaid
flowchart LR
  C1["0 ms: a runs now"] --> C2["10 ms: b saved"]
  C2 --> C3["20 ms: c replaces b"]
  C3 --> E["30 ms: window ends, c runs"]
```

*What to notice:* Inside one 30 ms window, only the first call and the last call run. Calls in the middle are replaced. They do not wait in a line.

**Approach in plain English:**
- Remember `lastCall`. That is the time when `fn` last ran.
- If `wait` ms have passed since then, run `fn` now and update `lastCall`.
- If not, save the latest arguments.
- Then start one timer for the time left in the window.
- When that timer fires, run `fn` with the saved arguments. That is the trailing call.

**In simple words:** Run now if the window is open, otherwise save the latest call and run it when the window ends.

**Solution:**

```js
function throttle(fn, wait) {
  let lastCall = 0;
  let timer = null;
  let pendingArgs = null;
  let pendingThis = null;
  return function throttled(...args) {
    const now = Date.now();
    const remaining = wait - (now - lastCall);
    if (remaining <= 0) {             // window is open: run now
      clearTimeout(timer);
      timer = null;
      lastCall = now;
      fn.apply(this, args);
      return;
    }
    pendingArgs = args;               // window closed: keep latest
    pendingThis = this;
    if (!timer) {
      timer = setTimeout(() => {      // trailing call at window end
        lastCall = Date.now();
        timer = null;
        fn.apply(pendingThis, pendingArgs);
      }, remaining);
    }
  };
}
```

**What this code does, line by line:**
1. `let lastCall = 0`: the first call sees a very big gap. So it always runs at once.
2. `const remaining = wait - (now - lastCall)`: this is how many ms are left in the current window. Zero or less means the window is open.
3. Inside `if (remaining <= 0)`: clear any waiting trailing timer. Save `lastCall = now`. Then run `fn.apply(this, args)`.
4. Otherwise, save `pendingArgs` and `pendingThis`. A newer call replaces an older one. So we keep only the latest call.
5. `if (!timer)`: start only one trailing timer per window. It fires after exactly `remaining` ms.
6. Inside the timer: update `lastCall`, clear `timer`, and call `fn` with the saved arguments and `this`.

**In simple words:** One time check decides "run now or save for later", and one timer runs the saved call.

**Dry run:** `wait = 30`, calls at 0, 10, 20 ms (verified in Node).

| Time | Call | `remaining` | Action | `fn` runs with |
|---|---|---|---|---|
| 0 ms | `t('a')` | ≤ 0 | run now, `lastCall = 0` | `'a'` |
| 10 ms | `t('b')` | 20 | save `'b'`, timer for 20 ms | — |
| 20 ms | `t('c')` | 10 | save `'c'`, timer exists | — |
| 30 ms | timer fires | — | `lastCall = 30` | `'c'` |

Read the `remaining` column first. Zero or less means "run now". A positive number means "wait". At 20 ms the timer already exists. So `'c'` only replaces the saved arguments. In 30 ms we get two calls, the first one and the last one. `'b'` is dropped on purpose.

**Edge cases and complexity:**
- **Time:** Each call is O(1). It does one subtraction and maybe one `setTimeout`.
- **Space:** O(1). We keep one time value, one timer and one saved argument list.
- **Clock jumps:** `Date.now()` can jump if someone changes the system clock. `performance.now()` is monotonic (it never goes backwards). It is safer for timing in a browser.
- **Tab in the background:** Browsers slow down timers in hidden tabs. So the trailing call can come late. For scroll-based UI this is fine. Nothing is drawn on screen at that time anyway.

**Follow-ups and traps:**
- *"Debounce or throttle for scroll, resize and search?"* Many candidates say "debounce for everything". That is wrong for scroll. With debounce, a long scroll gives no update until the user stops. A sticky header or lazy loader then feels stuck. Use throttle for scroll and resize, because they need steady updates. Use debounce for search, because only the final text matters.
- *"Why bother with the trailing call?"* Many people think skipping a few events is harmless. But without the trailing call, the *last* scroll position may never be handled. Then an infinite list misses the "near the bottom" check. It never loads the next page. The trailing call makes sure the final state is handled.
- *"Is `requestAnimationFrame` better for scroll UI?"* Some say a 16 ms throttle is the same thing. It is not exactly the same. Timers do not match the screen refresh. `requestAnimationFrame` (rAF) runs once per frame, just before the screen is drawn. So screen updates match the refresh exactly.
- *"Is the simple time-check throttle wrong?"* `if (Date.now() - at >= wait) { at = Date.now(); fn(...args) }` is fine as a first answer. Its problem is that it drops the trailing call. Say this clearly, and then add the timer.

> **Say it in the interview:** "Throttle lets one call through in each time window. I store `lastCall`. If the window has passed, I run `fn` at once. If not, I save the latest arguments. I set one timer for the time left in the window. So the last call still runs when the window ends. That trailing call matters for scroll, because the final position is never lost. I use throttle for scroll and resize. I use debounce for search, where only the final value matters."

## Q23. Implement Promise.all
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU · US`

**Problem:** Write `promiseAll(items)`. It must work like `Promise.all`.

- Input: `[delay(300, 'acc'), 42, delay(100, 'offers')]`. Here `delay(ms, v)` is a promise that gives `v` after `ms`.
- Output: `['acc', 42, 'offers']` after about 300 ms. The order matches the input, not the finish time.
- If any item rejects (fails), reject at once with that error.
- `promiseAll([])` resolves (finishes successfully) with `[]`.

> **Think first:** The interviewer checks four details. Keep the order by index. Count the finished items. Fail fast on the first error. Handle empty input and plain values.

**Visual idea:**

```mermaid
flowchart LR
  P0["item 0"] --> R["results by index"]
  P1["item 1"] --> R
  P2["item 2"] --> R
  R --> D["done equals length: resolve"]
  X["any item rejects"] --> J["outer promise rejects at once"]
```

*What to notice:* All successes go into one array and one counter. A single failure takes a separate, faster path. That path fails the outer promise at once.

**Approach in plain English:**
- Return a new promise. We decide when it resolves or rejects.
- Wrap each item with `Promise.resolve(item)`. Then plain values like `42` also work.
- When item `i` succeeds, save it in `results[i]` and add 1 to `done`.
- When `done` equals the length, resolve with `results`.
- The first failure calls `reject`.
- A promise settles (finishes) only once. So later calls to `resolve` or `reject` are ignored.

**In simple words:** Save each answer in its own slot, count them, and finish when all are in or when one fails.

**Solution:**

```js
function promiseAll(items) {
  return new Promise((resolve, reject) => {
    const arr = Array.from(items);          // works for any iterable
    if (arr.length === 0) return resolve([]);
    const results = new Array(arr.length);
    let done = 0;
    arr.forEach((p, idx) => {
      Promise.resolve(p).then((val) => {
        results[idx] = val;                 // keep input order
        done++;
        if (done === arr.length) resolve(results);
      }, reject);                           // first error wins
    });
  });
}
```

**What this code does, line by line:**
1. `return new Promise((resolve, reject) => ...)`: we build the outer promise by hand.
2. `Array.from(items)`: the real `Promise.all` takes any iterable (anything you can loop over, like a `Set`). This line turns it into an array.
3. `if (arr.length === 0) return resolve([])`: with no items, the `forEach` never calls `resolve`. Without this line, the promise would wait forever.
4. `results` and `done`: slots for answers, and a counter. We cannot check `results.length`. The array has empty slots until it is full.
5. `Promise.resolve(p)`: turns `42` into a finished promise. Real promises stay as they are.
6. `results[idx] = val`: save by index. Fast items finish first, but each one still goes into its own slot.
7. `if (done === arr.length) resolve(results)`: only the last success finishes the outer promise.
8. `, reject)`: the first failure fails the outer promise. Other items keep running, but their results are ignored.

**In simple words:** The index keeps the order, the counter knows when all are done, and the first error ends everything.

**Dry run:** `[delay(300,'acc'), 42, delay(100,'offers')]` (verified in Node).

| Time | Item that settles | `results` | `done` | Outer promise |
|---|---|---|---|---|
| ~0 ms (microtask) | `42` (idx 1) | `[ , 42, ]` | 1 | pending |
| 100 ms | `'offers'` (idx 2) | `[ , 42, 'offers']` | 2 | pending |
| 300 ms | `'acc'` (idx 0) | `['acc', 42, 'offers']` | 3 | resolved |

Read down the "Item that settles" column first. Items finish in this order: 42, offers, acc. Now read the `results` column. Each value still lands in its own input slot. The outer promise stays pending (not finished) until `done` reaches 3. Suppose the 100 ms item had failed with `'boom'`. Then the outer promise would fail at 100 ms with `'boom'`. It would not wait for `'acc'`.

**Edge cases and complexity:**
- **Time:** Attaching handlers is O(n). The total wait equals the slowest item, because all items run at the same time.
- **Space:** O(n) for the `results` array.
- **Empty input:** It resolves with `[]` at once. Without the check, it would wait forever. Interviewers like to test this.
- **Plain values and thenables:** `Promise.resolve` wraps `42`. It also accepts "thenables" (objects from other libraries that have a `then` method). So mixed input works.

**Follow-ups and traps:**
- *"Why not `results.push(val)`?"* Pushing each answer as it comes feels natural. It is wrong. Push follows the finish order. Here that gives `[42, 'offers', 'acc']`. The caller expects the input order. Writing to `results[idx]` keeps the order, whoever finishes first.
- *"Does fail-fast stop the other calls?"* Many candidates think the other requests stop. That is wrong. A promise cannot be cancelled. Those HTTP calls keep running, and their results are thrown away. To really stop them, pass an `AbortController` signal (a stop button for `fetch`). Call `abort()` when you catch the error.
- *"Can I check `results.length === arr.length` instead of a counter?"* It looks shorter. It is wrong. `new Array(3)` already has `length` 3, with empty slots. So the check is true from the very start. You need a separate `done` counter.
- *"When would you not use `Promise.all`?"* Some people use it everywhere. Suppose one optional call fails and the page should still work. Then `all` is the wrong tool, because it fails the whole batch. Use `allSettled` (Q24) instead.

> **Say it in the interview:** "I return a new promise. I wrap every item with `Promise.resolve`, so plain values also work. Each success is saved at its own index, and I count finished items. When the count equals the length, I resolve. The first failure calls `reject`. A promise settles only once, so later results are ignored. I handle the empty array first, or it would wait forever. On a banking dashboard, I use `Promise.all` for must-have calls like accounts and balances. I start them together, not one by one."

## Q24. Implement Promise.allSettled
`★★☆ Should-know` · `Asked ~55/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU`

**Problem:** Write `promiseAllSettled(items)`. Wait for every item, whether it succeeds or fails. Never reject. Return one result object for each item.

- Input: `[delay(50,'acc'), fail(20,'offers down'), 7]`. Here `fail(ms, r)` is a promise that fails with `r` after `ms`.
- Output: `[{status:'fulfilled', value:'acc'}, {status:'rejected', reason:'offers down'}, {status:'fulfilled', value:7}]`.

> **Think first:** The interviewer wants to see you reuse `Promise.all`. The trick is to turn every failure into a normal value. Then nothing can fail fast.

**Visual idea:**

```mermaid
flowchart LR
  P["each item"] --> W["wrap with then"]
  W --> OK["success: fulfilled object"]
  W --> FL["failure: rejected object"]
  OK --> A["promiseAll never fails fast"]
  FL --> A
```

*What to notice:* Both arrows out of the wrapper are successes. So when items reach `promiseAll`, nothing can fail any more.

**Approach in plain English:**
- Wrap each item so that it can never fail.
- A success becomes `{ status: 'fulfilled', value }`. "Fulfilled" means it succeeded.
- A failure becomes `{ status: 'rejected', reason }`. "Rejected" means it failed.
- Now every wrapped item succeeds.
- So `promiseAll` (Q23) waits for all of them and keeps the order.

**In simple words:** Turn every result, good or bad, into a status object, then wait for all of them.

**Solution:**

```js
function promiseAllSettled(items) {
  const wrapped = Array.from(items).map((p) =>
    Promise.resolve(p).then(
      (value) => ({ status: 'fulfilled', value }),
      (reason) => ({ status: 'rejected', reason })
    )
  );
  return promiseAll(wrapped);   // from Q23; wrapped items never reject
}
```

**What this code does, line by line:**
1. `Array.from(items).map(...)`: build a new array of wrapped promises, one for each input.
2. `Promise.resolve(p)`: makes plain values like `7` work like promises.
3. `.then(onSuccess, onFailure)`: this is the two-argument form. The second function *catches* the failure. It returns a normal object instead.
4. `({ status: 'fulfilled', value })`: the round brackets around `{}` matter. They make the arrow return an object. Without them, `{}` would start a code block.
5. `return promiseAll(wrapped)`: every wrapped promise succeeds. So `promiseAll` never fails fast. It finishes when all are done, in input order.

**In simple words:** The two-argument `then` catches every failure, so `promiseAll` only sees successes.

**Dry run:** `[delay(50,'acc'), fail(20,'offers down'), 7]` (output matches native `Promise.allSettled` in Node).

| Time | Item | Wrapped result | Slot |
|---|---|---|---|
| ~0 ms | `7` | `{status:'fulfilled', value:7}` | 2 |
| 20 ms | `'offers down'` rejects | `{status:'rejected', reason:'offers down'}` | 1 |
| 50 ms | `'acc'` | `{status:'fulfilled', value:'acc'}` | 0 |
| 50 ms | all done | outer resolves with 3 objects | — |

Read each row as one item finishing. The "Slot" column shows where its object goes. The failure at 20 ms does not stop anything. It becomes a normal object in slot 1. The outer promise finishes only at 50 ms, when the slowest item is done. It never fails.

**Edge cases and complexity:**
- **Time:** Wrapping and attaching handlers is O(n). The total wait equals the slowest item.
- **Space:** O(n). We make one wrapped promise and one result object for each input.
- **Empty input:** `promiseAll([])` resolves with `[]` at once. The real `Promise.allSettled` does the same.
- **Input you cannot loop over:** `Array.from(5)` gives `[]` in our version. But the real `Promise.allSettled(5)` fails with `TypeError`. Mention this if the interviewer wants the exact built-in behaviour.

**Follow-ups and traps:**
- *"Can you write it without `promiseAll`?"* Some candidates think it needs a whole new design. It does not. It is the same counter-and-index loop as Q23. The only change: both handlers save an object, and you never call `reject`. Say "it is `all` with a different handler". That shows you understand both.
- *"Can `allSettled` ever fail?"* A common answer is "never". That is not fully right. Item failures never make it fail. But input you cannot loop over throws a `TypeError`. So the exact answer is "never because of item failures".
- *"Where is it really useful?"* A weak answer is "when you want all results". The real use is when some data matters more than other data. On a dashboard, throw an error if `accounts` failed, because the page is useless without it. But if `offers` failed, show an empty offers card.

> **Say it in the interview:** "`allSettled` waits for every promise. It never fails because of an item. I pass each item through `Promise.resolve(p).then(onOk, onFail)`. Both handlers return a status object. Now nothing can fail, so I pass the wrapped list to my `Promise.all`. I get the results in input order. On a banking dashboard, I use it so one optional widget can fail. For example, offers can fail without making the whole page blank."

## Q25. Implement Promise.race and Promise.any
`★★☆ Should-know` · `Asked ~45/100 (est.)` · `India: GCC · Mid-product` · `Also: EU · US`

**Problem:** Write both functions.

- `promiseRace(items)`: finish the same way as the first item that finishes. That can be a success *or* a failure.
- `promiseAny(items)`: resolve with the first *success*. Reject with an `AggregateError` only if all items fail. An `AggregateError` is one error that holds many errors.
- Input for race: `[delay(100,'primary'), fail(30,'timeout')]`. It rejects with `'timeout'`.
- Input for any: `[delay(100,'mirror2'), fail(30,'mirror1 down')]`. It resolves with `'mirror2'`.

> **Think first:** The interviewer checks if you know the difference. `race` takes the first to *finish*. `any` takes the first to *succeed*. They also check what happens with empty input.

**Visual idea:**

| Combinator | Resolves when | Rejects when | Empty input |
|---|---|---|---|
| `all` | every item succeeds | first item fails | resolves `[]` |
| `allSettled` | every item settles | never for item failures | resolves `[]` |
| `race` | first settle is a success | first settle is a failure | pending forever |
| `any` | first item succeeds | every item fails | rejects `AggregateError` |

Read each row as the rules of one combinator (a function that combines many promises into one). `race` and `any` look alike, but they are different. `race` cares about who finishes first. `any` ignores failures until all items have failed. The last column, empty input, is a favourite interview trap.

**Approach in plain English:**
- For `race`, give the outer `resolve` and `reject` to every item.
- The first item to finish wins. Later calls are ignored.
- For `any`, give `resolve` to every item.
- Count the failures. Reject only when every item has failed. Keep all errors in input order.
- Empty input: `race([])` waits forever, same as the built-in one. `any([])` rejects at once with an `AggregateError`.

**In simple words:** `race` takes whoever finishes first, and `any` takes whoever succeeds first.

**Solution:**

```js
function promiseRace(items) {
  return new Promise((resolve, reject) => {
    for (const p of items) Promise.resolve(p).then(resolve, reject);
  });
}

function promiseAny(items) {
  return new Promise((resolve, reject) => {
    const arr = Array.from(items);
    const errors = new Array(arr.length);
    let failed = 0;
    if (arr.length === 0) {
      return reject(new AggregateError([], 'All promises were rejected'));
    }
    arr.forEach((p, idx) => {
      Promise.resolve(p).then(resolve, (err) => {
        errors[idx] = err;
        failed++;
        if (failed === arr.length) {
          reject(new AggregateError(errors, 'All promises were rejected'));
        }
      });
    });
  });
}
```

**What this code does, line by line:**
1. In `promiseRace`, `for (const p of items)` connects every item to the same `resolve` and `reject`. A promise finishes only once. So only the first item counts.
2. With an empty list, the loop never runs. So the race promise waits forever. The built-in `Promise.race` does the same.
3. In `promiseAny`, `errors` and `failed` track failures by index.
4. `if (arr.length === 0)`: nothing can succeed. So reject now with an empty `AggregateError`. The built-in `Promise.any([])` does the same.
5. `.then(resolve, ...)`: the first success resolves the outer promise.
6. The failure handler saves the error at its index and counts it. When all items have failed, it rejects with `new AggregateError(errors, ...)`. Its `.errors` property holds every reason, in input order.

**In simple words:** `race` passes both doors to every item, and `any` passes only the success door and counts failures.

**Dry run:** (verified in Node)

| Call | Input | First to settle | Result |
|---|---|---|---|
| `promiseRace` | primary 100 ms ok, timeout 30 ms fail | timeout at 30 ms | rejects `'timeout'` |
| `promiseAny` | mirror2 100 ms ok, mirror1 30 ms fail | mirror1 fails, ignored | resolves `'mirror2'` at 100 ms |
| `promiseAny` | e1 fail, e2 fail | both fail | rejects `AggregateError`, `errors = ['e1','e2']` |
| `promiseRace` | `[]` | nothing | stays pending forever |

Compare rows 1 and 2. Both inputs have one fast failure and one slow success. But `race` fails at 30 ms, while `any` waits and succeeds at 100 ms. Row 3 shows that `any` keeps every error. Row 4 is the empty-input trap.

**Edge cases and complexity:**
- **Time:** Attaching handlers is O(n). `race` finishes when the fastest item finishes. `any` may wait for the slowest item if all of them fail.
- **Space:** `race` needs O(1) extra memory. `any` needs O(n) for the `errors` array.
- **Empty input:** `race([])` never finishes. `any([])` fails at once. If the list can be empty, check for it before calling `race`.
- **The losers keep running:** In both functions, the slower promises still run to the end. Only `AbortController` can stop real HTTP work.

**Follow-ups and traps:**
- *"Use `race` for a timeout."* A typical answer is `Promise.race([fetch(url), timeoutAfter(5000)])` and nothing more. This fails after 5 seconds, as wanted. But the fetch keeps running in the background and still uses the network. Pass an `AbortController` signal to `fetch`. Call `abort()` when the timer wins.
- *"Two mirror servers: `race` or `any`?"* Many pick `race` because "the first one wins". That is wrong here. With `race`, a fast failure from one mirror beats a slower success from the other. The user sees an error for no reason. `any` skips failures and returns the first real answer.
- *"What is `AggregateError`?"* Some think `any` fails with the last error. That is wrong. It fails with an `AggregateError`, added in ES2021. This error carries every reason in its `.errors` array. So you can log all of them.

> **Say it in the interview:** "`race` finishes with whichever promise finishes first, success or failure. So I connect every item to the same resolve and reject. `any` waits for the first success. I count failures, and I reject with an `AggregateError` only when all of them fail. The edge cases matter. `race` of an empty list never finishes. `any` of an empty list fails at once. I use `race` for a request timeout, together with `AbortController`. I use `any` when I can try two mirrors or regions and take the first answer."
## Q26. Write retry with exponential backoff
`★★★ Must-know` · `Asked ~65/100 (est.)` · `India: GCC · Mid-product · AI-consult` · `Also: EU · US`

**Problem:** Write `retryWithBackoff(fn, { retries, baseMs, maxMs })`. It calls `fn`, an async function (a function that returns a Promise). If `fn` fails, the code waits and tries again. The wait doubles each time and has a random part. The wait never goes above `maxMs`. After `retries` extra tries, the code throws the last error.

Input: an API that fails two times with `503` (server busy), then returns `'ok'`. Expected output: `'ok'`, after 3 calls in total.

> **Think first:** The interviewer checks three things. Can you use `await` inside a loop? Can you use `try/catch` inside that loop? Do you know why we add jitter (a small random change to the wait)?

**Visual idea:**

```mermaid
flowchart LR
  A["Call fn"] -->|"works"| B["Return the value"]
  A -->|"fails"| C{"Retries used up?"}
  C -->|"yes"| D["Throw the last error"]
  C -->|"no"| E["Wait random 0 to cap"]
  E --> F["attempt plus 1"]
  F --> A
```

*What to notice:* the code has only two exits. Success returns the value. Running out of retries throws the error. Every other path waits and goes back to the start.

**Approach in plain English:**
1. Keep a counter called `attempt`. It starts at 0.
2. In a loop, call `await fn()`. If it works, return the value.
3. If it fails and all retries are used, throw the error.
4. Otherwise find the cap (the largest allowed wait). The cap is `baseMs × 2^attempt`, but not more than `maxMs`.
5. Wait a random time between 0 and the cap. This is called "full jitter". Then try again.

**In simple words:** try, and if it fails, wait a little longer each time, but with a random wait.

**Solution:**
```js
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function retryWithBackoff(fn, opts = {}) {
  const { retries = 3, baseMs = 100, maxMs = 2000 } = opts;
  let attempt = 0;
  while (true) {
    try {
      return await fn(attempt);
    } catch (err) {
      if (attempt >= retries) throw err;              // out of tries
      const cap = Math.min(maxMs, baseMs * 2 ** attempt);
      const delay = Math.floor(Math.random() * cap);  // full jitter
      await sleep(delay);
      attempt++;
    }
  }
}
```

**What this code does, line by line:**
1. `sleep` puts `setTimeout` inside a Promise. Now we can `await` a pause. The pause does not block the thread (the one worker that runs all JS code).
2. The default values are `retries = 3`, `baseMs = 100` and `maxMs = 2000`. So the function works even with no options.
3. `let attempt = 0` counts how many times the call has failed.
4. `while (true)` loops forever. The only ways out are `return` and `throw`.
5. `return await fn(attempt)` is important. The `await` sends a rejected Promise (a failed Promise) into our `catch`. Without `await`, the failure skips our `catch`.
6. `if (attempt >= retries) throw err` stops the loop. We throw the real last error. So the caller can see what went wrong.
7. `baseMs * 2 ** attempt` doubles the wait each time: 100, 200, 400, 800. `Math.min(maxMs, …)` stops it from growing above `maxMs`.
8. `Math.random() * cap` picks a wait between 0 and the cap. This is full jitter. It spreads the clients out in time.
9. `await sleep(delay)` pauses only this function. The event loop (the part that decides which JS code runs next) keeps running other work.
10. `attempt++` moves to the next try.

**In simple words:** the loop keeps trying, and each failure makes the next wait longer and random.

**Dry run** (`retries = 6`, `baseMs = 100`, `maxMs = 2000`, and the API keeps failing):

| Attempt | Result | Cap = min(2000, 100 × 2^attempt) | Wait picked from |
|---|---|---|---|
| 0 | fails | 100 | 0–99 ms |
| 1 | fails | 200 | 0–199 ms |
| 2 | fails | 400 | 0–399 ms |
| 3 | fails | 800 | 0–799 ms |
| 4 | fails | 1600 | 0–1599 ms |
| 5 | fails | 2000 (3200 is capped) | 0–1999 ms |
| 6 | fails | — | `attempt >= retries`, so throw |

How to read this table: each row is one failed call. The third column is the largest allowed wait. The fourth column is the range for the random wait. The cap doubles on each row until it reaches `maxMs`. After that, it stays at 2000.

The takeaway: the function calls the API 7 times in total. That is 1 first try plus 6 retries. The total wait is always less than 100 + 200 + 400 + 800 + 1600 + 2000 = 5,100 ms. For the "fails two times, then works" input, the code returns `'ok'` on attempt 2. That is after 3 calls.

**Edge cases and complexity:**
- **Time:** the code calls `fn` at most `retries + 1` times. So it makes O(retries) calls. The total waiting time is less than the sum of all the caps.
- **Space:** O(1). We keep only one counter and one timer at a time. We do not keep a list of old errors.
- **`retries = 0`:** `fn` runs once. If it fails, the error is thrown at once. This is correct. "Zero retries" means "no second try".
- **`fn` throws synchronously** (it throws at once, without a Promise): the error still goes into `catch`. This happens because the call is inside the `try` block. So both kinds of failure get retried.

**Follow-ups and traps:**
- *"Should you retry every error?"* → **Wrong idea:** retry anything that fails. **Why it is wrong:** a `400` (bad input) or a `401` (bad login token) will fail again in the same way. Retries only add delay and load. **Right idea:** retry only temporary errors. These are `429` (too many requests), `502`, `503`, timeouts and network drops. Add a `shouldRetry(err)` option, and throw at once when it returns `false`.
- *"Why jitter? Why not exactly 100, 200, 400?"* → **Wrong idea:** a fixed doubling wait is enough. **Why it is wrong:** say 1,000 clients fail at the same moment. They all retry at the same moment too. The server gets hit in waves. This is called a "thundering herd". **Right idea:** pick a random wait between 0 and the cap. Then the retries spread out over time.
- *"Is it safe to retry a payment POST?"* → **Wrong idea:** a retry is harmless because the first call "failed". **Why it is wrong:** the server may have done the transfer. Maybe only the response got lost. A blind retry can then take the money two times. **Right idea:** send the same `Idempotency-Key` header on every retry. An idempotency key (a unique ID for one action) tells the server to do the transfer only once.
- *"The server sends `Retry-After: 5`."* → **Wrong idea:** ignore it and use your own formula. **Why it is wrong:** the server is telling you when it will be ready. If you retry earlier, you just get another 429 or 503. **Right idea:** wait at least the `Retry-After` time. Then continue with your normal backoff.

> **Say it in the interview:** "I keep an attempt counter and run a loop. Inside the loop, I `await` the call inside `try/catch`. So a failed Promise comes into my `catch`. After a failure, I wait a random time. The wait is between zero and `base × 2^attempt`, with a maximum. This is exponential backoff with full jitter. Jitter stops all clients from retrying at the same moment. I retry only temporary errors like 429 and 503. I follow the `Retry-After` header. For payments, I send an idempotency key, so a retry never takes money two times. I use this for LLM API calls, because they often return 429 when busy."

## Q27. Write polyfills for call, apply and bind
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU`

**Problem:** Write `Function.prototype.myCall`, `myApply` and `myBind`. A polyfill (your own copy of a built-in feature) must work like the built-in `call`, `apply` and `bind`.

Input: ``function greet(greeting, punct) { return `${greeting} ${this.name}${punct}`; }`` and `const asha = { name: 'Asha' }`.
Expected: `greet.myCall(asha, 'Hi', '!')` → `'Hi Asha!'`. `greet.myApply(asha, ['Hello', '?'])` → `'Hello Asha?'`. `greet.myBind(asha, 'Namaste')('.')` → `'Namaste Asha.'`.

> **Think first:** The interviewer checks the `this` rules from C4. The key rule is simple. When you write `obj.fn()`, `this` becomes `obj`. So to choose `this`, put the function on the object for a short time. Then call it from there.

**Visual idea:**

```mermaid
flowchart LR
  A["greet.myCall with asha"] --> B["Put greet on asha under a Symbol key"]
  B --> C["Call asha.key as a method"]
  C --> D["Inside greet, this is asha"]
  D --> E["Delete the Symbol key"]
```

*What to notice:* we never set `this` directly. We make a method call on `asha`. Then the normal "left of the dot" rule sets `this` for us.

**Approach in plain English:**
1. For `call`: add the function to the object under a unique key. Call it as `obj[key](...args)`. Then delete the key.
2. For `apply`: do the same as `call`. The only change is that the arguments come as one array.
3. For `bind`: do not call the function now. Return a new function. It remembers `this` and the first arguments. It calls the original function later.
4. Extra point for `bind`: if someone uses the bound function with `new`, ignore the saved `this`.

**In simple words:** to choose `this`, make the function a method of that object for one moment.

**Solution:**
```js
Function.prototype.myCall = function (context, ...args) {
  const ctx = context == null ? globalThis : Object(context);
  const key = Symbol('fn');        // unique key: no clash with real props
  ctx[key] = this;                 // `this` here is the function itself
  try {
    return ctx[key](...args);      // called as ctx.fn() -> this = ctx
  } finally {
    delete ctx[key];               // clean up, even if fn throws
  }
};

Function.prototype.myApply = function (context, args = []) {
  return this.myCall(context, ...args);
};

Function.prototype.myBind = function (context, ...preset) {
  const fn = this;
  return function bound(...later) {
    if (new.target) return new fn(...preset, ...later); // used with new
    return fn.apply(context, [...preset, ...later]);
  };
};
```

**What this code does, line by line:**
1. Inside `myCall`, `this` is the function we called it on. Here that is `greet`. This is because `greet.myCall(...)` is a method call on `greet`.
2. `context == null ? globalThis : Object(context)` copies an old rule from non-strict mode. If the context is `null` or `undefined`, use the global object. `Object(context)` wraps a primitive (a simple value like `'abc'` or `5`) in an object, so we can add a key to it.
3. `Symbol('fn')` makes a key that can never match a real key like `ctx.fn`. A normal string key could overwrite the user's data.
4. `ctx[key] = this` puts the function on the object for a short time.
5. `ctx[key](...args)` calls it as a method. By the "left of the dot" rule, `this` inside is `ctx`.
6. `finally { delete ctx[key] }` removes the temporary key. This runs even if the function throws. The object stays exactly as it was.
7. `myApply` spreads the array into `myCall`. The default `args = []` handles `fn.myApply(obj)` with no array.
8. `myBind` saves the original function in `fn`. We need this because `this` will be different inside the returned function.
9. `bound(...later)` joins the saved arguments with the new ones. This is called partial application (giving some arguments now and the rest later).
10. `new.target` has a value only when `bound` is called with `new`. In that case we create a real `fn` object and ignore `context`. Native `bind` does the same.

**In simple words:** `call` and `apply` borrow the object for one call, and `bind` saves the object for later.

**Dry run** (`greet.myCall(asha, 'Hi', '!')`):

| Step | What happens | Value |
|---|---|---|
| 1 | `this` inside `myCall` | `greet` |
| 2 | `ctx` | `asha` (not null, so wrapped as itself) |
| 3 | `asha[Symbol(fn)] = greet` | `asha` now has 1 hidden symbol key |
| 4 | `asha[Symbol(fn)]('Hi', '!')` | `this = asha`, returns `'Hi Asha!'` |
| 5 | `finally` deletes the key | `asha` has 0 symbol keys again |

How to read this table: read from top to bottom. Each row is one step inside `myCall`. Look at the last column. The object gets one hidden key in step 3. It loses that key in step 5.

The takeaway: the object ends exactly as it started. The function ran with `this = asha`. `myApply` uses the same trick. For `myBind`, `new (Point.myBind(null, 1))(2)` gives a `Point` with `x = 1` and `y = 2`. Also, `instanceof Point` is `true`.

**Edge cases and complexity:**
- **Time and space:** O(n) for n arguments, because we spread them into a new call. Adding and deleting one key is O(1).
- **`null` context is different from native in strict code:** native `f.call(null)` on a strict function gives `this === null`. Our polyfill gives `globalThis`. Tell the interviewer this. A perfect polyfill is not possible here.
- **Frozen or sealed object:** a frozen object cannot get new keys. So `ctx[key] = this` throws a `TypeError` in strict code. The native `call` does not have this problem.
- **Primitive context like `'abc'`:** `Object('abc')` wraps it in a `String` object. So `this` is an object wrapper, not the plain string.

**Follow-ups and traps:**
- *"Why a Symbol and not `ctx.fn`?"* → **Wrong idea:** use a normal key like `ctx.fn`. **Why it is wrong:** the object may already have a `fn` key. We would overwrite it and then delete it. The user's real data is lost. **Right idea:** use a `Symbol` key. A Symbol is always unique, so it never matches another key.
- *"Can you bind a bound function again?"* → **Wrong idea:** `bound.call(other)` changes `this` to `other`. **Why it is wrong:** `bound` ignores its own `this`. It always uses the saved `context`. **Right idea:** the first `bind` stays for good. Native `bind` works the same way.
- *"Can `call` change an arrow function's `this`?"* → **Wrong idea:** `arrow.call(obj)` makes `this` equal to `obj`. **Why it is wrong:** an arrow function has no `this` of its own. It takes `this` from the place where it was written (C4). **Right idea:** `call`, `apply` and `bind` only pass arguments to an arrow. If you need a changing `this`, use a normal function.

> **Say it in the interview:** "The trick for `call` is the 'left of the dot' rule. I add the function to the target object under a Symbol key. I call it as a method, so `this` becomes that object. Then I delete the key in a `finally` block. `apply` is the same, but the arguments come as an array. `bind` does not call the function. It returns a closure (a function that remembers outside values) with `this` and the first arguments saved. If the bound function is used with `new`, I check `new.target` and ignore the saved `this`. Native `bind` does the same. In React class components, we used `this.handle = this.handle.bind(this)` every day."

## Q28. Write polyfills for map, filter and reduce
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai`

**Problem:** Write `Array.prototype.myMap`, `myFilter` and `myReduce`.

Input: `const amounts = [500, 1200, 300]`.
Expected: `amounts.myMap(x => x * 2)` → `[1000, 2400, 600]`. `amounts.myFilter(x => x > 400)` → `[500, 1200]`. `amounts.myReduce((a, b) => a + b, 0)` → `2000`. `[].myReduce((a, b) => a + b)` → `TypeError`.

> **Think first:** The interviewer checks three things. Do you know what `this` is inside a prototype method (a method shared by all arrays)? Do you know the callback inputs `(value, index, array)`? Can you handle the hard `reduce` cases: no start value, an empty array, and holes?

**Visual idea:**

| Method | Starts with | Each step | Returns |
|---|---|---|---|
| `map` | new array, same length | `out[i] = cb(x)` | array of results |
| `filter` | empty array | push `x` if `cb(x)` is truthy | the kept items |
| `reduce` | initial value, or `arr[0]` | `acc = cb(acc, x)` | one final value |

How to read this table: all three methods walk the array from left to right. They use the same loop. They are different only in two things. One is what they start with. The other is what they do with the callback's result.

The takeaway: write one loop well first. Handle holes, `thisArg` and a fixed length. Then the other two methods need only small changes. Only `reduce` has a special rule for the start value.

**Approach in plain English:**
1. Inside a prototype method, `this` is the array.
2. `map`: make a new array of the same length. At each index, put `cb(value)`.
3. `filter`: make an empty array. Push each value where `cb` returns a truthy value (any value that counts as true, like `1` or `'a'`).
4. `reduce`: start the accumulator (the running result) with the start value. If there is no start value, use the first item. Then loop and update it.

**In simple words:** one loop over the array, and each method only changes what it saves.

**Solution:**
```js
Array.prototype.myMap = function (cb, thisArg) {
  const len = this.length;                   // fixed at the start
  const out = new Array(len);
  for (let i = 0; i < len; i++) {
    if (i in this) out[i] = cb.call(thisArg, this[i], i, this);
  }
  return out;
};

Array.prototype.myFilter = function (cb, thisArg) {
  const len = this.length;
  const out = [];
  for (let i = 0; i < len; i++) {
    if (i in this && cb.call(thisArg, this[i], i, this)) out.push(this[i]);
  }
  return out;
};

Array.prototype.myReduce = function (cb, initialValue) {
  const len = this.length;
  const hasInit = arguments.length >= 2;
  if (len === 0 && !hasInit) {
    throw new TypeError('Reduce of empty array with no initial value');
  }
  let acc = hasInit ? initialValue : this[0];
  for (let i = hasInit ? 0 : 1; i < len; i++) {
    if (i in this) acc = cb(acc, this[i], i, this);
  }
  return acc;
};
```

**What this code does, line by line:**
1. We use `function`, not an arrow function. An arrow function would not get the array as `this`.
2. `const len = this.length` reads the length once. If the callback adds new items, the loop still stops at the old length. Native `map` works the same way.
3. `new Array(len)` in `myMap` keeps the same length. So holes stay holes, like in native `map`.
4. `i in this` skips holes in sparse arrays (arrays with empty slots, like `[1, , 3]`). Native `map`, `filter` and `reduce` skip them too.
5. `cb.call(thisArg, this[i], i, this)` passes the value, the index and the whole array. `thisArg` supports the rarely used second input of `map`.
6. In `myFilter`, we push the *original* value. We do not push the callback's result. The callback only says yes or no.
7. In `myReduce`, `arguments.length >= 2` checks if a start value was *passed*. We cannot check `initialValue === undefined`. That is because `undefined` is also a valid start value.
8. An empty array with no start value has nothing to start from. So we throw the same `TypeError` as native `reduce`.
9. With no start value, the first item becomes `acc`. The loop then starts from index 1.
10. Each step replaces `acc` with the callback's result. The final `acc` is the answer.

**In simple words:** `map` saves every result, `filter` saves the "yes" items, and `reduce` keeps one running result.

**Dry run** (`[500, 1200, 300].myReduce((a, b) => a + b, 0)`):

| i | `this[i]` | acc before | acc after |
|---|---|---|---|
| start | — | — | 0 (initial value) |
| 0 | 500 | 0 | 500 |
| 1 | 1200 | 500 | 1700 |
| 2 | 300 | 1700 | 2000 |

How to read this table: each row is one loop step. "acc before" is the first input the callback gets. "acc after" is what the callback returns. The "after" value of one row becomes the "before" value of the next row.

The takeaway: `reduce` is a running total passed from step to step. Without the `0`, `acc` starts at 500. The loop then starts at `i = 1`. The answer is still 2000. But this works only because the array is not empty.

**Edge cases and complexity:**
- **Time:** O(n) for all three. Each one visits every index once. The callback's own time is added on top.
- **Space:** `map` and `filter` need O(n) for the new array. `reduce` needs O(1) extra space. The only exception is when the callback itself builds something big.
- **Holes:** `[1, , 3].myMap(x => x * 10)` gives `[10, <empty>, 30]`. The length is 3, same as native. Without `i in this`, the callback would run on `undefined`.
- **Hole at index 0 with no start value:** native `[, 5, 6].reduce((s, x) => s + x)` gives 11. Native starts from the first item that exists. Our version starts from `this[0]`, which is `undefined`. So it gives `NaN` (Not a Number). Tell the interviewer this is a known gap. A full fix searches for the first index that exists.

**Follow-ups and traps:**
- *"Why not check `initialValue === undefined`?"* → **Wrong idea:** if `initialValue` is `undefined`, it was not passed. **Why it is wrong:** `arr.reduce(fn, undefined)` is a real call. It *does* pass a start value. **Right idea:** only `arguments.length` can tell "not passed" apart from "passed as `undefined`".
- *"Is changing `Array.prototype` OK in real code?"* → **Wrong idea:** adding helpers to `Array.prototype` is a handy shortcut. **Why it is wrong:** your method can clash with future built-in methods and with other libraries. This exact problem once forced a new array method to get a different name. **Right idea:** keep helpers as normal functions. Load real polyfills from a tested library like core-js. Load them only when the method is missing.
- *"Write `map` using `reduce`."* → **Wrong idea:** `reduce` can only return a number or a sum. **Why it is wrong:** the accumulator can be any value, including an array. **Right idea:** `arr.reduce((acc, x, i) => { acc.push(cb(x, i)); return acc; }, [])` builds the mapped array.

> **Say it in the interview:** "Inside a prototype method, `this` is the array. So I use a normal function, not an arrow. `map` builds a new array of the same length with the callback results. `filter` pushes the original value when the callback says yes. Both skip holes with `i in this`. For `reduce`, the hard part is the start value. I check `arguments.length`, not `undefined`. If the array is empty and there is no start value, I throw a `TypeError`, like native. In real code I would never change `Array.prototype`. I write this to show I understand how the built-in methods work."

## Q29. Write deepClone that survives circular references
`★★☆ Should-know` · `Asked ~55/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU`

**Problem:** Write `deepClone(value)`. It returns a full copy. No nested object (an object inside another object) is shared with the original. It must handle arrays, `Date`, `RegExp`, `Map`, `Set`, and objects that point to themselves.

Input: `const acct = { id: 7, opened: new Date(0), tags: ['salary'] }; acct.self = acct;`
Expected: `c = deepClone(acct)` where `c !== acct`, `c.tags !== acct.tags`, `c.opened` is a new `Date`, and `c.self === c` (the cycle points to the copy).

> **Think first:** The interviewer checks recursion (a function that calls itself), type checks, and cycles. A cycle is when an object points back to itself. A simple recursive copy loops forever on `acct.self`. The fix is a "seen" map.

**Visual idea:**

```mermaid
flowchart LR
  O["Original acct"] -->|"self"| O
  O -->|"first visit"| S["seen WeakMap: acct to c"]
  S -->|"second visit via self"| C["Return copy c"]
  C -->|"self"| C
```

*What to notice:* the original points to itself, so the copy must point to itself too. The `seen` map links the two. On the second visit to `acct`, it returns `c`. It does not copy again.

**Approach in plain English:**
1. Return primitives (numbers, strings, `null`) as they are.
2. Before copying an object, check a `WeakMap` (a map with object keys that does not stop memory cleanup). It holds the objects we already copied. If the object is there, return its copy. This stops the cycle.
3. Handle special types like `Date` and `RegExp` with their own constructors.
4. For plain objects and arrays, create an empty copy. Save it in the map *first*. Then copy every key by calling `deepClone` again.

**In simple words:** copy each object once, and remember the copy so a loop can reuse it.

**Solution** (core; the full version in the month-1 drill file also clones `Map` and `Set`):
```js
function deepClone(value, seen = new WeakMap()) {
  if (value === null || typeof value !== 'object') return value;
  if (seen.has(value)) return seen.get(value);       // cycle: reuse copy

  if (value instanceof Date) return new Date(value.getTime());
  if (value instanceof RegExp) return new RegExp(value.source, value.flags);

  const copy = Array.isArray(value)
    ? []
    : Object.create(Object.getPrototypeOf(value));    // keep the class
  seen.set(value, copy);                              // save BEFORE recursing
  for (const key of Reflect.ownKeys(value)) {
    copy[key] = deepClone(value[key], seen);
  }
  return copy;
}
```

**What this code does, line by line:**
1. `value === null || typeof value !== 'object'` returns primitives as they are. Functions are also returned as they are. So the copy shares the same functions.
2. `seen.has(value)` asks: "Did I already start copying this object?" If yes, it returns that copy. This stops the endless loop.
3. `new Date(value.getTime())` makes a new `Date` with the same time. Copying keys would give an empty object. That is because a `Date` keeps its time in a hidden internal slot, not in a key.
4. `new RegExp(value.source, value.flags)` copies the pattern and the flags, like `g` and `i`.
5. `Object.create(Object.getPrototypeOf(value))` makes an empty object with the same prototype (the parent object that holds shared methods). So a cloned `Account` still has its class methods.
6. `seen.set(value, copy)` runs *before* the loop. If a child points back to `value`, the next call finds `copy` in the map.
7. `Reflect.ownKeys` gives all of the object's own keys. It also gives Symbol keys, which `Object.keys` misses.
8. Each key is copied by calling `deepClone` again, with the same `seen` map. So if two keys share one child object, the copy shares one child copy too.
9. The `Map` and `Set` parts (in the drill file) follow the same rule. Create an empty `Map` or `Set`. Save it in `seen`. Then add the copied entries.

**In simple words:** check the map first, save the new copy, then copy the children.

**Dry run** (`deepClone(acct)`):

| Call | `value` | `seen` hit? | Returns |
|---|---|---|---|
| 1 | `acct` | no | new object `c`, saved as `acct → c` |
| 2 | `acct.id` = 7 | — | `7` (primitive) |
| 3 | `acct.opened` | no | new `Date(0)` |
| 4 | `acct.tags` | no | new array `['salary']` |
| 5 | `acct.self` = `acct` | **yes** | `c` (the copy from call 1) |

How to read this table: each row is one call of `deepClone`, in time order. The "`seen` hit?" column is the important one. It says "no" for every new object. It says "yes" only when we come back to `acct`.

The takeaway: call 5 does not copy `acct` again. It returns the copy saved in call 1. So the loop ends, and the copy keeps the cycle. Final check: `c !== acct`, `c.self === c`, `c.opened !== acct.opened` and `c.tags !== acct.tags`. All four are `true`.

**Edge cases and complexity:**
- **Time:** O(n), where n is the number of objects plus keys. The `seen` map makes sure each object is copied only once.
- **Space:** O(n) for the copy and the `seen` map. The call stack (the list of function calls waiting to finish) also grows to O(d) for nesting depth d.
- **Getters and private fields:** a getter (a key whose value is computed by a function) is *read* once. The copy stores the plain value, so it loses the getter. Class private fields like `#pin` are not normal keys. So methods that use them throw a `TypeError` on the copy.
- **Functions:** they are returned as they are, so the copy shares them. This is usually fine. But it is not a true deep copy of behaviour.

**Follow-ups and traps:**
- *"Why not `JSON.parse(JSON.stringify(x))`?"* → **Wrong idea:** the JSON trick is a quick deep copy. **Why it is wrong:** it throws `TypeError` on cycles. It turns a `Date` into a string. It drops `undefined` and functions. It loses `Map`, `Set` and class prototypes. **Right idea:** use it only for plain JSON data. For anything else, use `structuredClone` or your own clone.
- *"What does the platform give you?"* → **Wrong idea:** `structuredClone` copies everything. **Why it is wrong:** it throws `DataCloneError` on functions. A copied class instance becomes a plain object without its class methods. **Right idea:** use `structuredClone` for data. It handles cycles, `Date`, `Map` and `Set`. Write your own clone when you must keep prototypes.
- *"Why `WeakMap` and not `Map` for `seen`?"* → **Wrong idea:** we must use a `Map` because we look up by object. **Why it is wrong:** a `Map` works too for one call. But if `seen` is kept after the call, a `Map` keeps every original object in memory. **Right idea:** a `WeakMap` also takes object keys. It lets the garbage collector (the part that frees unused memory) remove them. So it is the safer habit.

> **Say it in the interview:** "First I return primitives as they are. For objects, I keep a `WeakMap` from each original to its copy. If I see an object again, I return its copy. This handles circular references. `Date` and `RegExp` get their own constructors. For plain objects, I create an empty copy with the same prototype. I save it in the map *before* I go deeper. Then I copy every own key, including Symbol keys. In real code I use `structuredClone`. I also explain why the JSON trick breaks dates and cycles."

## Q30. Flatten a nested array (Array.prototype.flat) and a nested object to dot keys
`★★★ Must-know` · `Asked ~65/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai`

**Problem:** Part 1: write `flattenArray(arr, depth = 1)`. It should work like `Array.prototype.flat`. Part 2: write `flattenObject(obj)`. It turns nested keys into dot keys (keys joined with a dot, like `user.name`).

Input 1: `flattenArray([1, [2, [3, [4]]]], 2)` → `[1, 2, 3, [4]]`. With `Infinity` → `[1, 2, 3, 4]`.
Input 2: `flattenObject({ user: { name: 'Ravi', address: { city: 'Pune' } }, active: true })` → `{ 'user.name': 'Ravi', 'user.address.city': 'Pune', active: true }`.

> **Think first:** The interviewer checks recursion with one extra input. For arrays it is the "depth left". For objects it is the "path so far". The object version is common for form errors, config files and analytics events.

**Visual idea:**

```mermaid
flowchart TD
  R["Outer array, depth 2"] --> A1["1: push"]
  R --> N1["Inner array, depth 1"]
  N1 --> A2["2: push"]
  N1 --> N2["Inner array, depth 0"]
  N2 --> A3["3: push"]
  N2 --> A4["Array of 4: kept as is"]
```

*What to notice:* each time we go one level down, depth goes down by 1. At depth 0 we stop opening arrays. So `[4]` stays an array.

**Approach in plain English:**
1. Array: look at each item.
2. If the item is an array and depth is left, flatten it with `depth - 1`. Spread the result into the output.
3. Otherwise push the item as it is.
4. Object: look at each key. Build the full key as `prefix.key`.
5. If the value is an object, call the function again with that full key as the new prefix. Otherwise save the value under the full key.

**In simple words:** go one level deeper each time, and carry the depth or the path with you.

**Solution:**
```js
function flattenArray(arr, depth = 1) {
  const out = [];
  for (const item of arr) {
    if (Array.isArray(item) && depth > 0) {
      out.push(...flattenArray(item, depth - 1));   // go one level down
    } else {
      out.push(item);
    }
  }
  return out;
}

function flattenObject(obj, prefix = '', out = {}) {
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v !== null && typeof v === 'object') {
      flattenObject(v, key, out);                   // arrays too: a.c.0
    } else {
      out[key] = v;
    }
  }
  return out;
}
```

**What this code does, line by line:**
1. `flattenArray` has a default `depth = 1`. Native `flat()` has the same default.
2. `Array.isArray(item) && depth > 0` opens an inner array only while depth is left. At depth 0, the array is kept as one item.
3. `flattenArray(item, depth - 1)` flattens the inner array with one level less. `...` (the spread operator) puts its items one by one into `out`.
4. Items that are not arrays are pushed as they are. Arrays are also pushed as they are when depth is 0.
5. `flattenObject` carries two extra inputs. `prefix` is the path so far. `out` is one shared result object.
6. ``prefix ? `${prefix}.${k}` : k`` stops a dot from appearing at the start of top-level keys.
7. `v !== null` is needed because `typeof null` is `'object'`. Without this check, a `null` value would be lost.
8. Arrays are objects too. So `Object.entries` gives index keys like `'0'` and `'1'`. That is how `a.c.0` appears.
9. Leaf values (values with nothing inside, like strings, numbers, booleans and `null`) are saved as `out[key] = v`.

**In simple words:** open arrays only while depth is left, and build the dot path one key at a time.

**Dry run** (`flattenArray([1, [2, [3, [4]]]], 2)`):

| Call | depth | item | Action | `out` of this call |
|---|---|---|---|---|
| A | 2 | `1` | push | `[1]` |
| A | 2 | `[2, [3, [4]]]` | recurse as B, depth 1 | waits |
| B | 1 | `2` | push | `[2]` |
| B | 1 | `[3, [4]]` | recurse as C, depth 0 | waits |
| C | 0 | `3`, then `[4]` | depth 0, push both as is | `[3, [4]]` |

How to read this table: A, B and C are three calls, one inside the other. Read the rows from top to bottom. "waits" means that call is paused while a deeper call runs. When C returns, B spreads C's result into its own `out`. Then A does the same with B's result.

The takeaway: results travel back *up* through the calls. B becomes `[2, 3, [4]]`. Then A becomes `[1, 2, 3, [4]]`. With no depth given (default 1), the answer is `[1, 2, [3, [4]]]`.

**Edge cases and complexity:**
- **Time:** O(n) for n total items at depth 1. With many levels, each spread copies the items again. So the worst case is O(n × d) for depth d.
- **Space:** O(n) for the result. The call stack also needs O(d) entries. Very deep input can overflow the stack (crash because too many calls are waiting). Using your own stack array avoids this.
- **`Date` values inside the object:** a `Date` is an object with no own keys. So `flattenObject({ opened: new Date(0), id: 1 })` gives just `{ id: 1 }`. The date disappears without any error. If your data has dates, treat `Date` as a leaf.
- **Key clashes:** `{ 'a.b': 1, a: { b: 2 } }` gives `{ 'a.b': 2 }`. Two different paths make the same dot key. The later one overwrites the first.

**Follow-ups and traps:**
- *"How do you flatten fully?"* → **Wrong idea:** write a separate "flatten all" function. **Why it is wrong:** the same code can already do it. **Right idea:** pass `Infinity`. `Infinity - 1` is still `Infinity`. So every level opens, and the result is `[1, 2, 3, 4]`.
- *"What happens to an empty object, like `{ a: {} }`?"* → **Wrong idea:** it comes out as `a: {}`. **Why it is wrong:** there is no leaf inside to save. So the key disappears completely. **Right idea:** if the interviewer wants to keep it, save `out[key] = {}` when an object has no keys.
- *"Can you reverse it with `unflatten`?"* → **Wrong idea:** just split on `.` and assign. **Why it is wrong:** a user could send a key like `__proto__.isAdmin`. That would write onto `Object.prototype`, the parent of every object. This attack is called prototype pollution. **Right idea:** split on `.`, create nested objects step by step, and skip the keys `__proto__`, `constructor` and `prototype`.

> **Say it in the interview:** "Both parts use the same idea: recursion with one extra input. For arrays, the extra input is the depth left. I open an inner array only if depth is left. Then I call the function again with `depth - 1`. For objects, the extra input is the path so far. I build `prefix.key`, go deeper into objects, and save leaf values into one shared result. I always check `v !== null`, because `typeof null` is `'object'`. I use the object version to turn nested API errors into keys like `user.address.city`. A form can then show each error next to its field."

## Q31. Write memoize
`★★☆ Should-know` · `Asked ~55/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU`

**Problem:** Write `memoize(fn)`. It returns a new function that caches (saves) results. If the same arguments come again, it returns the saved result. It does not call `fn` again.

Input: an EMI (Equated Monthly Instalment) calculator `emi(principal, monthlyRate, months)`. It is called two times with `(100000, 0.01, 12)`. Then it is called once with `(200000, 0.01, 12)`.
Expected: `8885`, `8885`, `17770`. The real function runs only 2 times.

> **Think first:** The interviewer checks three things. Can you use a closure to keep a private cache? How do you build a cache key? Do you think about memory that keeps growing?

**Visual idea:**

```mermaid
flowchart LR
  A["Call with args"] --> B["Build key from args"]
  B --> C{"Key in cache?"}
  C -->|"yes"| D["Return cached result"]
  C -->|"no"| E["Run the real fn"]
  E --> F["Store result under key"]
  F --> G["Return result"]
```

*What to notice:* the slow path (run, then save) happens only once for each new key. Every repeat call takes the short "yes" path.

**Approach in plain English:**
1. Keep a `Map` inside a closure.
2. On each call, turn the arguments into a key.
3. If the key is in the map, return the saved result.
4. If not, call `fn`. Save the result under the key. Return it.

**In simple words:** do the work once for each input, and save the answer for next time.

**Solution:**
```js
function memoize(fn, keyFn = (...args) => JSON.stringify(args)) {
  const cache = new Map();                  // private, lives in the closure
  return function (...args) {
    const key = keyFn(...args);
    if (cache.has(key)) return cache.get(key);
    const result = fn.apply(this, args);
    cache.set(key, result);
    return result;
  };
}

// Async version: callers asking for the same key share one Promise
function memoizeAsync(asyncFn) {
  const inflight = new Map();
  return (key) => {
    if (inflight.has(key)) return inflight.get(key);
    const p = Promise.resolve()
      .then(() => asyncFn(key))
      .finally(() => inflight.delete(key));   // forget once settled
    inflight.set(key, p);
    return p;
  };
}
```

**What this code does, line by line:**
1. `keyFn` turns the arguments into a cache key. The default `JSON.stringify(args)` works for numbers, strings and plain objects.
2. `const cache = new Map()` lives inside the closure. Each memoized function gets its own private cache.
3. `return function (...args)` returns a normal function. So `fn.apply(this, args)` keeps `this` for object methods.
4. We check `cache.has(key)`, not `cache.get(key)`. A saved result could be `0`, `''` or `undefined`. These are falsy (they count as false in an `if`).
5. On a miss (key not found), we call `fn`, save the result and return it.
6. `memoizeAsync` saves the *Promise*, not the final value. Say three callers ask for user 42 at the same moment. All three get the same Promise. So only one database call happens. This idea is called "singleflight".
7. `.finally(() => inflight.delete(key))` removes the entry once the Promise is settled (finished with success or failure). So a failed call is not saved forever. The next caller tries again.

**In simple words:** look in the map first, and only run the real work when the key is new.

**Dry run** (EMI calls):

| Call | key | Cache hit? | `fn` runs so far | Returns |
|---|---|---|---|---|
| `emi(100000, 0.01, 12)` | `[100000,0.01,12]` | no | 1 | 8885 |
| `emi(100000, 0.01, 12)` | `[100000,0.01,12]` | yes | 1 | 8885 |
| `emi(200000, 0.01, 12)` | `[200000,0.01,12]` | no | 2 | 17770 |

How to read this table: each row is one call, in order. The "`fn` runs so far" column counts how many times the real EMI formula ran. It goes up only on a cache miss.

The takeaway: there are three calls, but only two real calculations. The second call had the same key as the first. For `memoizeAsync`, `Promise.all([getUser('42'), getUser('42')])` calls the database once. Both results are the same object.

**Edge cases and complexity:**
- **Time:** a cache hit is O(1) for the `Map` lookup. Building the key costs extra time. `JSON.stringify` is O(size of the arguments). So for big objects, building the key itself can be slow.
- **Space:** O(u) for u unique keys. With no limit, this keeps growing.
- **Key clashes:** `JSON.stringify([NaN])`, `JSON.stringify([undefined])` and `JSON.stringify([null])` all give `'[null]'`. So `f(NaN)`, `f(undefined)` and `f(null)` share one cache entry. This gives a wrong answer with no error.
- **Saved `0` or `undefined`:** we check `cache.has(key)`. So falsy results still count as hits. If we checked `if (cache.get(key))`, we would calculate them again every time.

**Follow-ups and traps:**
- *"Is `JSON.stringify` a good key?"* → **Wrong idea:** it works for any arguments. **Why it is wrong:** it is slow for big objects. Key order matters, so `{a:1,b:2}` and `{b:2,a:1}` give different keys. Also `NaN`, `undefined` and functions get changed or dropped. **Right idea:** for one primitive argument, use the argument itself as the `Map` key. For other cases, pass your own `keyFn`.
- *"Will the cache grow forever?"* → **Wrong idea:** memoize gives free speed. **Why it is wrong:** every new key stays in memory. A server memo keyed by user ID keeps growing until memory runs out. **Right idea:** limit it with an LRU (Least Recently Used, see Q17) or a TTL (time to live, an expiry time). Then old entries are removed.
- *"Can you memoize any function?"* → **Wrong idea:** yes, if it is slow. **Why it is wrong:** some functions are impure (their answer can change for the same input). The cache then gives an old answer. Examples are functions that read the time, a random number or a changing database. **Right idea:** memoize only pure functions (same input always gives the same output). Or add a TTL that matches how often the data changes.

> **Say it in the interview:** "Memoize is a closure around a private `Map`. I turn the arguments into a key. If the key is there, I return the saved value. If not, I call the real function and save the result. I check `has`, not `get`, so a saved zero still counts. In real projects there are two problems: the key and the memory. `JSON.stringify` is slow and depends on key order. A cache with no limit keeps growing. So in production I limit it with LRU or TTL. For async calls I save the Promise itself. Then ten requests for the same customer at the same time make only one backend call."

## Q32. Write once(fn)
`★★☆ Should-know` · `Asked ~45/100 (est.)` · `India: Service · Mid-product` · `Also: Dubai`

**Problem:** Write `once(fn)`. The returned function runs `fn` only on the first call. Every later call returns the first result.

Input: ``const initSdk = once((key) => `sdk:${key}`)``. Call `initSdk('A')`, then `initSdk('B')`.
Expected: both calls return `'sdk:A'`. The inner function runs only 1 time.

> **Think first:** The interviewer checks if you can keep a flag and a result inside a closure. Real uses: start an analytics SDK (software development kit) once, submit a payment form once, add a listener once.

**Visual idea:**

| Closure variable | Before any call | After the first call |
|---|---|---|
| `done` | `false` | `true` |
| `result` | `undefined` | `'sdk:A'` |
| `fn` | the real function | `null` |

How to read this table: these three variables live inside the closure. The caller cannot see them. The first call changes all three. After that, nothing changes them again.

The takeaway: `once` is a tiny state machine (something that is always in one of a few fixed states). It has two states: "not run yet" and "already run". Every later call only reads `result`.

**Approach in plain English:**
1. Keep two variables in a closure: `done` (has it run?) and `result`.
2. On the first call, set `done`. Run `fn` with the same `this` and arguments. Save the result.
3. On later calls, just return the saved result.
4. After the first call, remove the link to `fn`. Then the garbage collector can free it.

**In simple words:** a flag says "already done", and the saved answer is returned every time.

**Solution:**
```js
function once(fn) {
  let done = false;
  let result;
  return function (...args) {
    if (!done) {
      done = true;                       // set first: safe if fn re-enters
      result = fn.apply(this, args);
      fn = null;                         // free fn and its closure
    }
    return result;
  };
}
```

**What this code does, line by line:**
1. `done` and `result` live in the closure. Each `once(...)` call gets its own pair.
2. We return a normal `function`. So the caller's `this` reaches `fn` through `fn.apply(this, args)`.
3. `done = true` is set *before* `fn` runs. If `fn` calls the wrapper again by mistake, it still does not run two times.
4. `result = fn.apply(this, args)` does the real work once and saves the return value.
5. `fn = null` removes our only link to `fn`. If `fn` held big data, like a 5 MB config, that memory can now be freed.
6. Every call, first or later, returns `result`.

**In simple words:** the first call sets the flag and saves the answer, and later calls only read it.

**Dry run:**

| Call | `done` before | Runs `fn`? | `result` | Returns |
|---|---|---|---|---|
| `initSdk('A')` | false | yes | `'sdk:A'` | `'sdk:A'` |
| `initSdk('B')` | true | no | `'sdk:A'` | `'sdk:A'` |

How to read this table: each row is one call. The "`done` before" column decides everything. `false` means run. `true` means skip.

The takeaway: the second call's argument `'B'` is fully ignored. The inner function ran exactly 1 time. Both calls returned `'sdk:A'`.

**Edge cases and complexity:**
- **Time and space:** O(1) per call. We save one flag and one result, whatever `fn` does.
- **`fn` throws on the first call:** `done` is already `true`. So later calls return `undefined` and never try again. This is a design choice. See the first follow-up below.
- **`this` is kept:** we return a normal function and use `fn.apply(this, args)`. So after `obj.init = once(...)`, calling `obj.init()` still sees `obj` as `this`.
- **Async `fn`:** `result` is the Promise. So all callers share one running call. A failed Promise also stays saved.

**Follow-ups and traps:**
- *"What if `fn` throws on the first call?"* → **Wrong idea:** `once` will try again next time. **Why it is wrong:** `done` was set to `true` before the call. So the failure counts as "done". Every later call returns `undefined`. **Right idea:** if you want a retry, set `done = true` only after `fn` succeeds. Tell the interviewer the trade-off. With this change, a failure allows a second run.
- *"Why set `done` before calling `fn`?"* → **Wrong idea:** the order does not matter. **Why it is wrong:** `fn` may call the wrapper again while it is still running. This is called re-entry. If `done` is set after, the function runs two times. **Right idea:** set the flag first, then run `fn`.
- *"Is there a built-in?"* → **Wrong idea:** you always need your own helper. **Why it is wrong:** for event listeners, the platform already has it. **Right idea:** use `addEventListener('click', fn, { once: true })` in the browser. Use `emitter.once(...)` in Node (see Q34).

> **Say it in the interview:** "`once` is a closure with two variables: a `done` flag and the saved result. On the first call I set the flag first. Then I run the function with the same `this` and arguments, and save the result. Later calls just return that result. I also set `fn` to `null`, so its memory can be freed. I would use this to start an analytics or payments SDK exactly once. In a micro-frontend shell, two widgets may ask for it, but it still starts only once."

## Q33. Write curry, including sum(1)(2)(3)()
`★★★ Must-know` · `Asked ~65/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai`

**Problem:** Part 1: write `curry(fn)`. Currying means calling a function with its arguments one step at a time. A 3-argument function should work as `f(a)(b)(c)`, `f(a, b)(c)` or `f(a)(b, c)`. Part 2: write `sum` so that `sum(1)(2)(3)()` returns `6`. (This is the coding side of the old "currying and higher-order functions" question. See Q12 and C8.)

Input: ``const transfer = (from, to, amount) => `${from}->${to}: ${amount}` ``.
Expected: `curry(transfer)('A')('B')(500)` → `'A->B: 500'`. Also `sum(1)(2)(3)()` → `6`, `sum(5)()` → `5`.

> **Think first:** The interviewer checks three things. Can closures collect arguments over many calls? Do you know `fn.length`? Can you write recursion that returns functions?

**Visual idea:**

```mermaid
flowchart LR
  A["Call with A, 1 of 3 args"] --> B["Not enough, return a function"]
  B --> C["Call with B, 2 of 3 args"]
  C --> D["Not enough, return a function"]
  D --> E["Call with 500, 3 of 3 args"]
  E --> F["Enough, run transfer"]
```

*What to notice:* each "not enough" step returns a new function. That function remembers the arguments so far. Only the last step runs the real function.

**Approach in plain English:**
1. `curry`: `fn.length` tells how many arguments `fn` expects.
2. Collect arguments across calls. When there are enough, call `fn`.
3. If there are not enough, return a new function that waits for more.
4. `sum`: keep a running total in a closure.
5. Each call with a number returns a new function with the bigger total. A call with no argument returns the total.

**In simple words:** keep collecting inputs, and run the real work only when you have all of them.

**Solution:**
```js
function curry(fn) {
  return function curried(...args) {
    if (args.length >= fn.length) return fn.apply(this, args);
    return (...more) => curried.apply(this, [...args, ...more]);
  };
}

function currySum(a) {
  return function next(b) {
    if (b === undefined) return a;      // empty call: stop, give total
    return currySum(a + b);             // keep going with bigger total
  };
}

const transfer = (from, to, amount) => `${from}->${to}: ${amount}`;
const t = curry(transfer);
t('A')('B')(500);   // 'A->B: 500'
t('A', 'B')(500);   // 'A->B: 500'
currySum(1)(2)(3)(); // 6
```

**What this code does, line by line:**
1. `curry(fn)` returns `curried`. It has a name, so it can call itself.
2. `fn.length` is the number of declared parameters (the inputs listed in the function). For `transfer` it is 3.
3. `args.length >= fn.length` means we have enough arguments. So we call the real `fn`.
4. If not, we return an arrow function. It takes `more` arguments and joins them with the old ones. Then it calls `curried` again. The old `args` stay saved in the closure.
5. `currySum(a)` returns `next`. The running total `a` is saved in the closure.
6. `b === undefined` means the caller wrote `()` with nothing inside. That is the signal to stop and return the total.
7. If not, `currySum(a + b)` returns a new `next` with the new total.

**In simple words:** each call returns a new function that remembers everything given so far.

**Dry run** (`currySum(1)(2)(3)()`):

| Call | `a` (captured) | `b` | Returns |
|---|---|---|---|
| `currySum(1)` | 1 | — | `next` with a = 1 |
| `(2)` | 1 | 2 | `currySum(3)` → `next` with a = 3 |
| `(3)` | 3 | 3 | `currySum(6)` → `next` with a = 6 |
| `()` | 6 | undefined | `6` |

How to read this table: each row is one call in the chain. The `a` column is the total saved in the function you are calling. `b` is the number you pass in. The "Returns" column is the function you call in the next row.

The takeaway: no variable is ever changed. Each step makes a *new* function with a bigger total. The empty call `()` is the stop signal. `curry(transfer)` works the same way. `t('A')` has 1 of 3 arguments, so it returns a function. `('B')` makes 2 of 3. `(500)` makes 3 of 3. So it calls `transfer` and gives `'A->B: 500'`.

**Edge cases and complexity:**
- **Time:** each step copies the arguments collected so far. So k arguments cost O(k²) in total. Real functions have 2–5 arguments, so this is very small.
- **Space:** O(k) for the saved arguments. Each step also adds one small closure.
- **`fn.length` is 0:** for `() => ...` or `(...rest) => ...`, `length` is 0. So `curry` calls the function at once. For such functions, pass the number of arguments yourself.
- **Forgetting the final `()`:** `sum(1)(2)` returns a function, not 3. If you print it, you see the function's code. This confuses many candidates.

**Follow-ups and traps:**
- *"What does `fn.length` give with default parameters?"* → **Wrong idea:** it counts all parameters. **Why it is wrong:** it stops counting at the first default or rest parameter. So `(a, b = 2) => a + b` has `length` 1. `curry(f)(1)` then runs at once and gives `3`. **Right idea:** accept an extra `arity` input (the number of arguments to wait for) when the function has defaults or rest parameters.
- *"Make `sum(1)(2)(3)` work without the final `()`."* → **Wrong idea:** a function can know that it is the last call. **Why it is wrong:** JS cannot know if another call is coming. **Right idea:** return a function with its own `valueOf` method. Then `+sum(1)(2)(3)` gives 6. It works, but tell the interviewer it is a trick. It is not good production code.
- *"What does `sum(1)(0)()` return?"* → **Wrong idea:** checking `if (!b)` is enough to find the empty call. **Why it is wrong:** `0` is falsy. So `sum(1)(0)` stops early and returns the number `1`. Then the final `()` throws, because you cannot call a number. **Right idea:** check `b === undefined`. Then `sum(1)(0)()` correctly returns 1.

> **Say it in the interview:** "Currying is closures that collect arguments. My `curry` compares the number of collected arguments with `fn.length`. If there are enough, it calls the function. If not, it returns a new function that waits for more. For `sum(1)(2)(3)()`, each call returns a new function with the running total. An empty call returns the total. I check `b === undefined`, not `!b`, so zero still works. In real code I use this to fill in a tenant ID or a logger prefix first. Then every later call already has that context."

## Q34. Write an EventEmitter with on, off, once and emit
`★★☆ Should-know` · `Asked ~55/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU · US`

**Problem:** Write an `EventEmitter` class. An event emitter lets one part of the code send a named event, and other parts listen for it. `on(event, fn)` adds a listener and returns an unsubscribe function. `off(event, fn)` removes it. `once(event, fn)` runs a listener only once. `emit(event, ...args)` calls all listeners with the arguments.

Input: `on('ping', n => hits += n)` and `once('ping', n => hits += n * 10)`. Then `emit('ping', 2)` two times, unsubscribe, and `emit('ping', 2)` again.
Expected: `hits` is 22, then 24, then still 24.

> **Think first:** The interviewer checks three things. Do you pick the right data structure (a `Map` of `Set`s)? Do you use a closure for unsubscribe? Do you see the hidden bug of changing the listener list while you loop over it?

**Visual idea:**

```mermaid
flowchart LR
  M["events Map"] --> K["Key ping"]
  M --> K2["Key logout"]
  K --> S["Set of listeners for ping"]
  S --> L1["L1 adds n"]
  S --> W["once wrapper W"]
```

*What to notice:* there is one `Map` entry for each event name. Each entry has one `Set` of functions. `emit('ping')` only uses the `ping` set. It never looks at other events.

**Approach in plain English:**
1. Keep a `Map` from each event name to a `Set` of listener functions.
2. `on` adds the listener to the set. It returns a function that calls `off`.
3. `once` wraps the listener. The wrapper first removes itself, then calls the real listener.
4. `emit` first copies the set into an array. Then it calls each listener.
5. The copy keeps the loop safe when a listener removes itself.

**In simple words:** each event name has its own list of functions, and `emit` calls them all.

**Solution:**
```js
class EventEmitter {
  constructor() {
    this.events = new Map();                 // event -> Set of listeners
  }
  on(event, fn) {
    if (!this.events.has(event)) this.events.set(event, new Set());
    this.events.get(event).add(fn);
    return () => this.off(event, fn);        // unsubscribe handle
  }
  off(event, fn) {
    this.events.get(event)?.delete(fn);
  }
  once(event, fn) {
    const wrapper = (...args) => {
      this.off(event, wrapper);              // remove itself first
      fn(...args);
    };
    return this.on(event, wrapper);
  }
  emit(event, ...args) {
    const listeners = this.events.get(event);
    if (!listeners) return false;
    for (const fn of [...listeners]) fn(...args); // copy, then loop
    return true;
  }
}
```

**What this code does, line by line:**
1. `this.events` is a `Map`. Each key is an event name. Each value is a `Set` of functions. A `Set` keeps the order of adding. It also ignores the same function added a second time.
2. `on` creates the set the first time. It adds the listener. It returns `() => this.off(event, fn)`. The arrow function keeps `this` pointing to the emitter. The closure remembers `event` and `fn`.
3. `off` uses `?.` (optional chaining, which stops if the value is missing). So removing from an unknown event does not crash.
4. `once` adds a `wrapper`, not `fn`. When the wrapper runs, it first removes itself. Then it calls `fn`. So `fn` runs at most once.
5. `once` returns what `on` returns. So the caller can cancel a `once` listener before it runs.
6. `emit` spreads the set into a new array: `[...listeners]`. A `once` wrapper may delete itself during the loop. The loop is not affected, because it runs over the copy.
7. `emit` returns `true` if the event had listeners. Node's `EventEmitter` does the same.

**In simple words:** add and remove functions from a set, and loop over a copy when you call them.

**Dry run** (the `hits` sequence):

| Step | Action | Listeners on `'ping'` | `hits` |
|---|---|---|---|
| 1 | `on` adds L1 (`+n`) | L1 | 0 |
| 2 | `once` adds W (wraps `+n*10`) | L1, W | 0 |
| 3 | `emit('ping', 2)` | L1 runs (+2); W removes itself, runs (+20) | 22 |
| 4 | `emit('ping', 2)` | only L1 runs (+2) | 24 |
| 5 | `unsub()` removes L1 | none (size 0) | 24 |
| 6 | `emit('ping', 2)` | nothing runs | 24 |

How to read this table: each row is one action on the emitter. The third column shows what is in the `ping` set *at that moment*. The last column shows `hits` after the action.

The takeaway: the `once` wrapper W is gone after step 3. So step 4 adds only 2. After `unsub()` in step 5, the set is empty. So step 6 changes nothing. The totals 22, 24 and 24 match the expected output.

**Edge cases and complexity:**
- **Time:** `on` and `off` are O(1), because `Set.add` and `Set.delete` take constant time. `emit` is O(k) for k listeners on that event.
- **Space:** O(total listeners). `emit` also makes a short-lived O(k) copy of the set.
- **Same function added two times:** our `Set` keeps it once. So it runs once per emit. Node's built-in `EventEmitter` keeps both copies and runs it two times. Tell the interviewer which behaviour you chose.
- **No listeners:** `emit` returns `false` and does nothing. In Node, there is one special case. Emitting `'error'` with no listener throws the error.

**Follow-ups and traps:**
- *"Why copy the set before looping?"* → **Wrong idea:** loop directly over `this.events.get(event)`. **Why it is wrong:** a `once` wrapper deletes itself during the loop. A listener may also add a new listener. So the list changes while you are looping over it. **Right idea:** loop over `[...listeners]`. This is a fixed copy taken at the start of `emit`.
- *"A listener throws. What happens?"* → **Wrong idea:** the other listeners still run. **Why it is wrong:** the error leaves the `for` loop. So every listener after it misses the event. **Right idea:** wrap each call in `try/catch` and report the error. Do this when one broken micro-frontend widget must not break the others.
- *"Can this leak memory?"* → **Wrong idea:** listeners are small, so leaks do not matter. **Why it is wrong:** a component that subscribes and never unsubscribes keeps its whole closure in memory. It also keeps running on every event. **Right idea:** call the returned unsubscribe function in cleanup, like a `useEffect` return. Node warns after 10 listeners on one event for this reason.

> **Say it in the interview:** "I keep a `Map` from each event name to a `Set` of listeners. `on` adds a listener and returns an unsubscribe closure. `off` deletes it. `once` adds a wrapper that removes itself before it calls the real listener. In `emit` I copy the set into an array first. This is because a `once` listener removes itself during the loop. In production I watch two things: leaks and errors. Every subscriber must unsubscribe in cleanup. One failing listener should not stop the others. I have used this pub/sub (publish and subscribe) pattern for micro-frontends. They talk to each other through one event bus in the shell app."

## Q35. Can CommonJS require() an ES module?
`★☆☆ Good-to-know` · `Asked ~30/100 (est.)` · `India: GCC · Mid-product` · `Also: EU · US`

**What the interviewer is testing:** Do you know Node's two module systems? CommonJS (CJS) uses `require`. ES Modules (ESM) use `import`. The interviewer wants to know how they work together in a real codebase that is only half moved to ESM.

**Detailed explanation:**
1. Node has two module systems. A module is one file of code that shares some values with other files.
2. CommonJS is the old system. It uses `require()` and `module.exports`.
3. ES Modules are the standard system. They use `import` and `export`.
4. Node picks the system for each file. It looks at the file extension (`.cjs` or `.mjs`). It also looks at the `"type"` field in `package.json`.
5. CJS loads files synchronously (one step at a time, with no waiting) while the code runs. When your code calls `require()`, Node reads the file and runs it. It must give back the exports right away. Nothing can wait.
6. ESM loads in phases. First Node reads all files. Then it links each import to its export. Then it runs the code.
7. ESM also allows top-level `await` (using `await` outside any function). With it, a module can pause while it loads.
8. A paused module cannot give its value back right away. So for years, `require()` of an ESM file failed with `ERR_REQUIRE_ESM`.
9. The only way was dynamic `import()`. It returns a Promise, so it can wait.
10. That changed in Node 22.12 and Node 23. They turned on `require(esm)` by default *(as of Dec 2026)*.
11. It works when the ES module graph (the module and all the modules it imports) has **no top-level `await`**. Then Node can load it without waiting.
12. If any module in that graph uses top-level `await`, Node throws `ERR_REQUIRE_ASYNC_MODULE`. In that case you still need `import()`.
13. The other direction always worked. ESM can `import` a CJS file. The default import is `module.exports`.
14. Named imports from CJS work only when Node can find them by reading the CJS source code. This is called static analysis (reading code without running it). So the default import is the safe choice.

**In simple words:** new Node can `require` an ES module, but only if no file in it uses top-level `await`.

**Worked example** (checked on Node v24):
```js
// rates.mjs
export const gst = 0.18;
export default function withGst(x) { return x * (1 + gst); }

// main.cjs
const m = require('./rates.mjs');  // works: no top-level await
m.gst;          // 0.18
m.default(100); // 118
// require('./tla.mjs') with top-level await -> ERR_REQUIRE_ASYNC_MODULE
import('./tla.mjs').then((x) => console.log(x.default)); // works
```

1. `require('./rates.mjs')` returns the module namespace object (one object that holds all the exports). Named exports are its keys, like `m.gst`. The default export is `m.default`, not `m` itself.
2. A module with top-level `await` cannot load without waiting. So `require` throws `ERR_REQUIRE_ASYNC_MODULE`.
3. `import()` works from both CJS and ESM in every supported Node version. This is because it can wait.

**Common wrong answers / traps:**
- *"No, never. `require` cannot load ESM."* → **Why it is wrong:** that was true before Node 22.12. Newer Node can load ESM with `require` when there is no top-level `await`. **Right idea:** say the Node version and the top-level `await` limit. Mention `import()` as the option that works everywhere.
- *"`require` of ESM gives me the default export directly."* → **Why it is wrong:** `require` returns the module namespace object. It holds *all* the exports. **Right idea:** read the default export as `m.default`. Read named exports as `m.gst`.
- *"`import { add } from './legacy.cjs'` always works."* → **Why it is wrong:** Node finds CJS named exports only by reading the source. For `module.exports = { add: (a, b) => a + b }`, it cannot find `add`. So the import fails with a `SyntaxError`. **Right idea:** write `import legacy from './legacy.cjs'`. Then write `const { add } = legacy`.
- *"Just rename the file to `.mjs` and it becomes ESM."* → **Why it is wrong:** the new extension does change the system. But every `require` and `module.exports` in that file then breaks. They do not exist in ESM. **Right idea:** first change the file to use `import` and `export`. Then rename it. Start with leaf modules (files that do not import other project files).

> **Say it in the interview (60–90 sec):** "CommonJS loads files without waiting. ES modules can use top-level `await`, so they may need to wait. Because of this, `require` of an ES module failed for a long time. I had to use dynamic `import()`. Since Node 22.12, `require(esm)` works by default. The condition is that the module graph has no top-level `await`. If it has one, Node throws `ERR_REQUIRE_ASYNC_MODULE`. What I get back is the namespace object, so the default export is `.default`. In the other direction, ESM can import CJS, and the default import is `module.exports`. In a half-moved Node service, I move leaf modules to ESM first. I use `import()` where top-level `await` exists. I also set the minimum Node version in the `engines` field."
## Q36. Write a polyfill for Promise.prototype.finally
`★★☆ Should-know` · `Asked ~45/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU`

**Problem:** Write `myFinally(callback)` that behaves like the real `Promise.prototype.finally`.
- `Promise.resolve(42).myFinally(() => 99)` must still give `42`, not `99`.
- `Promise.reject(err).myFinally(cleanup)` must run `cleanup` and still reject with `err`.
- If the callback returns a promise, wait for it before going on.
- If the callback throws, the chain rejects with that new error.

> **Think first:** The interviewer is testing promise chaining (each `.then` returns a new promise). They also check if you know that `finally` is "pass-through": it must not change the result.

**Visual idea:**

```mermaid
flowchart LR
  P["Original promise"] -->|"fulfilled"| F1["Run callback, wait for it"]
  P -->|"rejected"| F2["Run callback, wait for it"]
  F1 --> V["Give back the SAME value"]
  F2 --> R["Throw the SAME reason again"]
  F1 -->|"callback throws"| E["Reject with the new error"]
  F2 -->|"callback throws"| E
```

What to notice: both paths run the same callback. But each path gives back its own original result.

**Approach in plain English:**
1. Use `this.then(onFulfilled, onRejected)`, so we see both success and failure.
2. On success, run the callback with no arguments. Wait for its result. Then return the original value.
3. On failure, run the callback. Wait for it. Then throw the original reason again.
4. Wrap the callback result in `Promise.resolve(...)`. This makes us wait if it is a promise (a thenable, meaning any object with a `.then` method).
5. If the callback throws or rejects, that error flows down the chain on its own.

**In simple words:** Run the cleanup, wait for it, then pass on the old result unchanged.

**Solution:**

```js
Promise.prototype.myFinally = function (onFinally) {
  if (typeof onFinally !== 'function') {
    return this.then(onFinally, onFinally);   // spec: just pass through
  }
  const P = this.constructor || Promise;
  return this.then(
    (value) => P.resolve(onFinally()).then(() => value),
    (reason) => P.resolve(onFinally()).then(() => { throw reason; })
  );
};

// Try it
const log = [];
Promise.resolve(42)
  .myFinally(() => { log.push('cleanup'); return 99; })
  .then((v) => console.log(v, log));           // 42 [ 'cleanup' ]
```

**What this code does, line by line:**
1. `Promise.prototype.myFinally = function (onFinally)` adds the method to every promise. We use a normal `function`, so `this` is the promise it is called on. An arrow function would not get that `this`.
2. `if (typeof onFinally !== 'function')` handles a bad argument. Passing a non-function to `.then` means "ignore it", so the value or error simply passes through.
3. `const P = this.constructor || Promise` picks the promise class. This keeps sub-classes of `Promise` working. In most code it is just `Promise`.
4. `this.then(success, failure)` returns a new promise. That new promise is what `myFinally` returns, so chaining works.
5. Success path: `onFinally()` is called with **no arguments**. The real `finally` does not tell the callback if it was success or failure.
6. `P.resolve(onFinally())` turns the callback result into a promise. If the callback returned a promise, we now wait for it.
7. `.then(() => value)` ignores the callback result. It returns the **original** value. That is why `99` is thrown away.
8. Failure path: same steps, but `{ throw reason; }` keeps the chain rejected with the original error.
9. If `onFinally()` throws, the arrow function itself throws. The `.then` turns that into a rejection with the **new** error.

**In simple words:** `myFinally` is just `then` with two handlers that both clean up and both keep the old result.

**Dry run:** four calls, checked in Node.

| Input promise | Callback does | Callback result | Final result |
|---|---|---|---|
| resolves `42` | pushes `'cleanup'`, returns `99` | `99` (ignored) | fulfilled `42` |
| rejects `Error('down')` | pushes `'c2'` | `2` (ignored) | rejected `'down'` |
| resolves `1` | throws `Error('cleanup failed')` | — | rejected `'cleanup failed'` |
| resolves `'ok'` | returns a 50 ms timer promise | waits 50 ms | fulfilled `'ok'` after ~50 ms |

How to read this table: go row by row, from input to final result. The "Callback result" column is almost always ignored. The only time the callback changes the outcome is row 3, when it throws. The takeaway: `finally` is for side work (hide spinner, close connection), not for changing data.

**Edge cases and complexity:**
- **Time O(1), space O(1)** per call. We add one `.then` and one extra promise. No loops.
- **Callback gets no arguments.** In Node, `Promise.resolve(5).myFinally((x) => console.log(x))` logs `undefined`. This matches the real `finally`.
- **Callback returns a rejected promise.** The chain rejects with that new reason. The original value or reason is lost, the same as the real one.
- **Non-function argument.** `p.myFinally(123)` behaves like `p.then(123, 123)`, so the result passes through unchanged.

**Follow-ups and traps:**
- *"Can I write it as `this.then(cb, cb)`?"* → Wrong idea. The callback would get the value as an argument, and its return value would replace the result. Also an error would turn into success. The right idea is to ignore the callback result and re-return the value or re-throw the reason.
- *"Why not call `onFinally(value)`?"* → The real `finally` gives no argument on purpose. Cleanup code should not depend on success or failure. If you need the value, use `.then` instead.
- *"Do we really need `Promise.resolve(onFinally())`?"* → Yes. Without it, a callback returning a promise would not be waited for. Cleanup like "close the DB (database) connection" would still be running when the next step starts.

> **Say it in the interview:** "`finally` must not change the result, so I build it on `then` with two handlers. In both handlers I call the callback with no arguments and wrap its result in `Promise.resolve`, so I wait if it returns a promise. Then I return the original value, or throw the original reason again. The only exception is when the cleanup itself throws, then the new error wins. In a banking dashboard I use `finally` to hide the loader, whether the balance API worked or failed."

## Q37. Write sleep(ms) and a timeout wrapper with Promise.race
`★★☆ Should-know` · `Asked ~55/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: EU · US`

**Problem:**
1. Write `sleep(ms)` that returns a promise. `await sleep(200)` should pause about 200 ms.
2. Write `withTimeout(task, ms)`. If `task` finishes in time, return its result. If not, reject with `"Timed out after 100 ms"`.
- Input: a task that takes 300 ms, limit 100 ms → rejects at ~100 ms.
- Input: a task that takes 50 ms, limit 100 ms → resolves `'fast'` at ~50 ms.

> **Think first:** The interviewer is testing `Promise.race` (Q8, Q25) and timers. The senior part is cleanup: clear the timer, and really stop the slow work with `AbortController`.

**Visual idea:**

```mermaid
flowchart LR
  T["Task promise, 300 ms"] --> R["Promise.race"]
  O["Timeout promise, rejects at 100 ms"] --> R
  R -->|"first to settle wins"| OUT["Result or Timed out error"]
  O -->|"on timeout"| A["controller.abort stops the task"]
  OUT --> C["finally: clearTimeout"]
```

What to notice: `race` only picks a winner. It does not stop the loser. We need `abort()` and `clearTimeout` for that.

**Approach in plain English:**
1. `sleep` is a promise whose `resolve` is called by `setTimeout`.
2. For the timeout, create a second promise that only rejects, after `ms`.
3. Run `Promise.race([taskPromise, timeoutPromise])`. The first one to settle decides the result.
4. On timeout, also call `controller.abort()`. The task gets an `AbortSignal` (a flag object that says "stop now"), so it can cancel a `fetch`.
5. In `finally`, clear the timer. Otherwise a finished task still leaves a timer running.

**In simple words:** Race the real work against an alarm clock, and switch off whichever one loses.

**Solution:**

```js
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function withTimeout(task, ms) {
  const controller = new AbortController();
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => {
      reject(new Error(`Timed out after ${ms} ms`));
      controller.abort();              // stop the real work too
    }, ms);
  });
  return Promise.race([task(controller.signal), timeout])
    .finally(() => clearTimeout(timer));
}

// Usage: a fetch that respects the signal
const getBalance = (signal) =>
  fetch('/api/balance', { signal }).then((r) => r.json());
// await withTimeout(getBalance, 3000);
```

**What this code does, line by line:**
1. `sleep` creates a promise. `setTimeout(resolve, ms)` calls `resolve` after `ms`, so the promise fulfils then.
2. `new AbortController()` gives us `controller.signal` to pass to the task, and `controller.abort()` to fire it.
3. `let timer` stores the timer id. We need it later in `finally`.
4. The `timeout` promise never resolves. It only rejects after `ms`.
5. Inside the timer we `reject` **first**, then `abort()`. Order matters. `abort()` makes the task reject at once with "aborted". If we aborted first, that "aborted" error would win the race.
6. `task(controller.signal)` starts the real work. We pass a function, not a promise, so we can give it the signal.
7. `Promise.race([...])` settles with whichever promise settles first.
8. `.finally(() => clearTimeout(timer))` runs on both paths. When the task wins, the alarm is switched off.
9. `getBalance` shows a real task: `fetch` accepts `{ signal }` and cancels the HTTP request on abort.

**In simple words:** `sleep` is a timer wrapped in a promise. `withTimeout` races the task with a timer and cleans up both.

**Dry run:** checked in Node.

| Case | Task takes | Limit | Who settles first | Result (time) |
|---|---|---|---|---|
| A | 300 ms (listens to signal) | 100 ms | timeout | rejects `Timed out after 100 ms` (~102 ms) |
| B | 50 ms | 100 ms | task | resolves `'fast'` (~51 ms) |
| C | `sleep(200)` alone | — | — | resolves after ~201 ms |

How to read this table: compare "Task takes" with "Limit". The smaller one wins the race. In case A the task also gets the abort signal, so its own 300 ms timer is cleared and no work is wasted. In case B, `finally` clears the 100 ms alarm, so the program does not keep a timer alive. Times are a few ms late, because timers mean "not before", not "exactly at".

**Edge cases and complexity:**
- **Time O(1), space O(1).** One timer, one controller, one race. The wait time is `min(task time, ms)`.
- **Task ignores the signal.** The race still rejects on time, but the work keeps running in the background. For an LLM (Large Language Model) call, that means you still pay for the tokens.
- **Task throws synchronously.** `task(controller.signal)` would throw before `race` runs. Wrap the call in `Promise.resolve().then(() => task(signal))` if tasks may be sync.
- **`ms` is 0 or negative.** `setTimeout` treats it as about 0 ms, so the task almost always loses. Check the input if needed.

**Follow-ups and traps:**
- *"`Promise.race` cancels the slower promise."* → Wrong. Promises cannot be cancelled. `race` only ignores the loser, which keeps running. The right idea is to pass an `AbortSignal` and call `abort()` on timeout.
- *"Clearing the timer is not needed."* → Wrong. In Node an active timer keeps the process alive. In a server it also wastes memory for every request. Always clear it in `finally`.
- *"Can I use `AbortSignal.timeout(ms)` instead?"* → Yes, modern browsers and Node have `AbortSignal.timeout(ms)` *(as of Dec 2026)*. It gives a signal that aborts by itself. It is shorter, but you still need to explain the race version in an interview.

> **Say it in the interview:** "`sleep` is just a promise resolved by `setTimeout`. For a timeout I race the task against a promise that rejects after `ms`. `race` does not cancel the loser, so I also pass an `AbortSignal` and call `abort()` on timeout. I reject before aborting, so the timeout error wins. In `finally` I clear the timer so nothing stays running. In Fuel-ix-style AI features I wrap model calls like this, so a slow call fails fast and does not keep costing tokens."

## Q38. Write deepEqual(a, b)
`★★☆ Should-know` · `Asked ~55/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU · US`

**Problem:** Write `deepEqual(a, b)` that returns `true` when two values have the same content, at every level.
- `deepEqual({ id: 1, tags: ['upi', 'kyc'] }, { id: 1, tags: ['upi', 'kyc'] })` → `true`
- `deepEqual({ a: 1 }, { a: '1' })` → `false`
- `deepEqual(NaN, NaN)` → `true`
- `deepEqual([1, 2], { 0: 1, 1: 2 })` → `false`

> **Think first:** The interviewer is testing recursion (a function calling itself for nested parts) and type checks. They also check if you know `===` compares objects by reference (memory address), not by content.

**Visual idea:**

```mermaid
flowchart TD
  S["deepEqual a, b"] --> Q1["Object.is a, b"]
  Q1 -->|"yes"| T["true"]
  Q1 -->|"no"| Q2["Both non-null objects with same prototype"]
  Q2 -->|"no"| F["false"]
  Q2 -->|"yes"| Q3["Same key count"]
  Q3 -->|"no"| F
  Q3 -->|"yes"| Q4["deepEqual on every key"]
```

What to notice: cheap checks come first. We only recurse when the shapes already match.

**Approach in plain English:**
1. If `Object.is(a, b)` is true, they are the same value. This also makes `NaN` equal to `NaN`.
2. If either one is not an object, or is `null`, they are different. Primitives (simple values like numbers and strings) were already checked in step 1.
3. If their prototypes (parent objects) differ, they are different types. This separates an array from a plain object.
4. For `Date`, compare the time numbers.
5. Compare own key counts. Then check each key exists in `b` and call `deepEqual` on both values.

**In simple words:** Check the easy things first. Then walk both objects key by key, going deeper for nested parts.

**Solution:**

```js
function deepEqual(a, b) {
  if (Object.is(a, b)) return true;
  if (typeof a !== 'object' || typeof b !== 'object' ||
      a === null || b === null) {
    return false;
  }
  if (Object.getPrototypeOf(a) !== Object.getPrototypeOf(b)) return false;
  if (a instanceof Date) return a.getTime() === b.getTime();
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;
  for (const key of keysA) {
    if (!Object.hasOwn(b, key)) return false;
    if (!deepEqual(a[key], b[key])) return false;
  }
  return true;
}
```

**What this code does, line by line:**
1. `Object.is(a, b)` is like `===`, with two differences. `Object.is(NaN, NaN)` is `true`. `Object.is(0, -0)` is `false`.
2. The `typeof` check returns `false` if either side is a primitive or a function. Same primitives already returned `true` above.
3. `a === null || b === null` is needed because `typeof null` is `'object'`.
4. `Object.getPrototypeOf` compares types. An array has `Array.prototype` and a plain object has `Object.prototype`, so `[1, 2]` and `{0: 1, 1: 2}` are not equal.
5. `a instanceof Date` handles dates. Two dates have no own keys, so without this line every two dates would look equal.
6. `Object.keys` gives own enumerable (visible in loops) keys. For arrays, these are the indexes.
7. Different key counts mean different objects. This also catches `{ a: undefined }` vs `{}`.
8. `Object.hasOwn(b, key)` checks the key really exists in `b`. This makes `{ a: undefined }` and `{ b: undefined }` different.
9. `deepEqual(a[key], b[key])` recurses into nested values. Any mismatch stops the loop early.

**In simple words:** Same value, same type, same keys, and every key's value is deep-equal.

**Dry run:** checked in Node.

| a | b | Decided at | Result |
|---|---|---|---|
| `{id:1, tags:['upi','kyc'], meta:{ok:true}}` | same content | all keys recurse and match | `true` |
| `{ a: 1 }` | `{ a: '1' }` | recursion: `1` vs `'1'`, typeof check | `false` |
| `NaN` | `NaN` | `Object.is` | `true` |
| `[1, 2]` | `{ 0: 1, 1: 2 }` | prototype check | `false` |
| `new Date(0)` | `new Date(0)` | Date branch | `true` |
| `0` | `-0` | `Object.is` fails, then typeof | `false` |

How to read this table: the "Decided at" column shows which line gave the answer. Most cases end in the first few cheap checks. Only same-shaped objects reach the recursion. Note the last row: our version says `0` and `-0` differ. Lodash `isEqual` says they are equal, so mention your choice.

**Edge cases and complexity:**
- **Time O(n)**, where n is the total number of keys and values in both objects. Each value is visited once.
- **Space O(d)**, where d is the nesting depth. That is the recursion stack (the chain of calls waiting to return).
- **Circular references** (an object that points back to itself) cause endless recursion and a stack overflow. Fix in the follow-ups below.
- **`Map`, `Set`, `RegExp` and symbol keys** are not handled. `Object.keys` ignores them, so two different `Map`s look equal. Add branches if the interviewer asks.

**Follow-ups and traps:**
- *"`JSON.stringify(a) === JSON.stringify(b)` is enough."* → Wrong. Key order changes the string, so `{a:1,b:2}` and `{b:2,a:1}` look different. It also drops `undefined` and turns `NaN` into `null`. The right idea is a real recursive compare.
- *"How do you handle cycles?"* → Keep a `WeakMap` from each object in `a` to the object in `b` it is being compared with. If you meet the same pair again, return `true` for that branch. The `WeakMap` (a map that does not stop garbage collection) avoids memory leaks.
- *"Use `===` for the first check."* → Not enough. `NaN === NaN` is `false`, so two objects holding `NaN` would never be equal. `Object.is` fixes that.

> **Say it in the interview:** "First I check `Object.is`, which also makes `NaN` equal to `NaN`. Then if either side is not an object, or the prototypes differ, I return false. That separates arrays from plain objects. I handle `Date` by comparing the time. Then I compare key counts and recurse on every key. It is O(n) time and O(depth) stack. In a React app I use this kind of check to skip saving a KYC form when nothing has changed."

## Q39. Write pipe and compose
`★★☆ Should-know` · `Asked ~50/100 (est.)` · `India: Service · Mid-product` · `Also: Dubai · EU`

**Problem:** Write `pipe(...fns)` and `compose(...fns)`. Each returns a function that sends a value through all the functions.
- `pipe(addGst, round2, toRupees)(999)` → `'₹1178.82'` (runs left to right).
- `compose(toRupees, round2, addGst)(999)` → `'₹1178.82'` (runs right to left).
- `pipe(double, inc)(5)` → `11`, but `compose(double, inc)(5)` → `12`.

> **Think first:** The interviewer is testing higher-order functions (functions that take or return functions) and `reduce`. They also check if you know the order difference.

**Visual idea:**

```mermaid
flowchart LR
  X["999"] --> A["addGst"]
  A -->|"1178.82"| B["round2"]
  B -->|"1178.82"| C["toRupees"]
  C --> OUT["'₹1178.82'"]
```

What to notice: each function's output is the next function's input. `pipe` reads in this order. `compose` lists the same chain in reverse.

**Approach in plain English:**
1. Collect all functions with a rest parameter `...fns` (it gathers all arguments into an array).
2. Return a new function that takes the starting value `x`.
3. Use `reduce` to pass the value through each function. Start with `x`.
4. For `compose`, do the same with `reduceRight`, which goes from the last function to the first.

**In simple words:** `pipe` is an assembly line from left to right. `compose` is the same line written from right to left.

**Solution:**

```js
const pipe = (...fns) => (x) => fns.reduce((v, f) => f(v), x);
const compose = (...fns) => (x) => fns.reduceRight((v, f) => f(v), x);

const addGst = (amt) => amt * 1.18;
const round2 = (amt) => Math.round(amt * 100) / 100;
const toRupees = (amt) => `₹${amt}`;

const priceLabel = pipe(addGst, round2, toRupees);
console.log(priceLabel(999));                         // '₹1178.82'
console.log(compose(toRupees, round2, addGst)(999));  // '₹1178.82'

const double = (n) => n * 2;
const inc = (n) => n + 1;
console.log(pipe(double, inc)(5), compose(double, inc)(5)); // 11 12
```

**What this code does, line by line:**
1. `pipe = (...fns) => (x) => ...` is curried. The first call stores the functions in a closure. The second call gets the value.
2. `fns.reduce((v, f) => f(v), x)` starts with `v = x`. For each function `f`, it sets `v = f(v)`. The last `v` is the answer.
3. `compose` uses `reduceRight`, so the **last** function in the list runs first.
4. `addGst` multiplies by 1.18 (18% GST, Goods and Services Tax).
5. `round2` rounds to 2 decimal places, to avoid float noise like `.000001`.
6. `toRupees` adds the `₹` sign. It must be last, because after it the value is a string.
7. `priceLabel` is a reusable function. We build it once and call it for every product.
8. The last line shows order matters. `pipe(double, inc)(5)` is `inc(double(5)) = 11`. `compose(double, inc)(5)` is `double(inc(5)) = 12`.

**In simple words:** `reduce` carries one value through a list of functions. `reduceRight` does it from the other end.

**Dry run:** `pipe(addGst, round2, toRupees)(999)`, checked in Node.

| Step | Function | Input v | Output v |
|---|---|---|---|
| start | — | — | `999` |
| 1 | `addGst` | `999` | `1178.82` |
| 2 | `round2` | `1178.82` | `1178.82` |
| 3 | `toRupees` | `1178.82` | `'₹1178.82'` |

How to read this table: each row's "Output v" becomes the next row's "Input v". That is the whole idea of `reduce` here. Here `round2` changes nothing, because 999 × 1.18 happens to print cleanly. For an amount like 0.1 + 0.2 it would clean up the float noise.

**Edge cases and complexity:**
- **Time O(k)** for k functions, plus the cost of each function. **Space O(1)** extra, because `reduce` keeps only one value.
- **No functions:** `pipe()(7)` returns `7`. `reduce` with a start value and an empty array returns the start value. This is the identity (gives back what it gets).
- **First function needs many arguments:** our version passes only one. Change to `(...args) => rest.reduce((v, f) => f(v), first(...args))` if needed.
- **Async functions in the chain:** the next function gets a promise, not the value. Use the async version below.

**Follow-ups and traps:**
- *"`pipe` and `compose` are the same."* → Wrong. They run the functions in opposite order. With non-commutative steps (order changes the result) you get different answers, like 11 vs 12 above.
- *"Write an async pipe."* → Chain promises: `(x) => fns.reduce((p, f) => p.then(f), Promise.resolve(x))`. Each step waits for the previous one. `pipeAsync(async (n) => n + 1, (n) => n * 2)(3)` resolves to `8`.
- *"Why not just nest the calls?"* → `toRupees(round2(addGst(999)))` works, but it reads inside-out and is hard to change. `pipe` lets you add or remove a step in one place. This matters for data-cleaning steps in a RAG (Retrieval-Augmented Generation) ingestion pipeline.

> **Say it in the interview:** "`pipe` takes functions and returns one function. It uses `reduce` to pass the value through each step, left to right. `compose` is the same with `reduceRight`, so it runs right to left. Order matters: `pipe(double, inc)(5)` is 11, but `compose` gives 12. For async steps I chain with `then` instead. In an ADEPT-style ingestion flow I would pipe clean, chunk and tag steps, so each step stays small and testable."

## Q40. Write get(obj, path, default) like lodash get
`★★☆ Should-know` · `Asked ~55/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU`

**Problem:** Write `get(obj, path, defaultValue)` that safely reads a nested value.
- `get(customer, 'accounts[0].balance')` → `5000`
- `get(customer, 'accounts[1].balance', 0)` → `null` (the value exists and is `null`)
- `get(customer, 'accounts[5].balance', 0)` → `0` (missing, so default)
- `get(customer, ['accounts', '0', 'type'])` → `'savings'`

> **Think first:** The interviewer is testing string parsing, loops and null-safety. They also check the small rule: use the default only when the result is `undefined`, not when it is `null`.

**Visual idea:**

```mermaid
flowchart LR
  P["'accounts[0].balance'"] -->|"replace brackets"| D["'accounts.0.balance'"]
  D -->|"split on dot"| K["keys: accounts, 0, balance"]
  K --> W["Walk one key at a time"]
  W -->|"hit null or undefined"| DEF["Return default"]
  W -->|"reached the end"| V["Return value, or default if undefined"]
```

What to notice: the path string is turned into a simple key list first. Then the walk is just a loop.

**Approach in plain English:**
1. If `path` is already an array, use it as the key list.
2. If it is a string, change `[0]` into `.0`, then split on dots. Remove empty parts.
3. Start at `obj`. For each key, if the current value is `null` or `undefined`, stop and return the default.
4. Otherwise move one level down: `current = current[key]`.
5. At the end, return the default only if the value is `undefined`.

**In simple words:** Turn the path into a list of keys. Walk down step by step. Stop safely if a step is missing.

**Solution:**

```js
function get(obj, path, defaultValue) {
  const keys = Array.isArray(path)
    ? path
    : String(path).replace(/\[(\w+)\]/g, '.$1').split('.').filter(Boolean);
  let current = obj;
  for (const key of keys) {
    if (current == null) return defaultValue;   // null or undefined
    current = current[key];
  }
  return current === undefined ? defaultValue : current;
}

const customer = {
  name: 'Asha',
  accounts: [
    { type: 'savings', balance: 5000 },
    { type: 'fd', balance: null },
  ],
};
get(customer, 'accounts[0].balance');        // 5000
get(customer, 'accounts[1].balance', 0);     // null
get(customer, 'accounts[5].balance', 0);     // 0
get(customer, 'address.city', 'NA');         // 'NA'
```

**What this code does, line by line:**
1. `Array.isArray(path) ? path : ...` accepts both forms. Array paths are useful when a key itself has a dot in it.
2. `.replace(/\[(\w+)\]/g, '.$1')` is a regex (a text pattern). It turns `[0]` into `.0`. So `'accounts[0].balance'` becomes `'accounts.0.balance'`.
3. `.split('.')` gives `['accounts', '0', 'balance']`. `.filter(Boolean)` removes empty strings, for example from a leading `[0]`.
4. `let current = obj` is our position in the object.
5. `if (current == null)` catches both `null` and `undefined` in one check. Reading a key on them would throw a `TypeError`, so we return the default instead.
6. `current = current[key]` moves one level down. The string `'0'` works as an array index.
7. The final line returns the default only for `undefined`. A real `null` is a real value, so we return `null`. This matches lodash.
8. The four example calls show: found value, real `null`, missing index, and missing object.

**In simple words:** Missing means `undefined`, and only then do we use the default. A saved `null` is kept.

**Dry run:** `get(customer, 'accounts[5].balance', 0)`, checked in Node.

| Step | key | current before | current after | Action |
|---|---|---|---|---|
| parse | — | — | — | keys = `['accounts', '5', 'balance']` |
| 1 | `'accounts'` | customer | array of 2 | move down |
| 2 | `'5'` | array of 2 | `undefined` | move down |
| 3 | `'balance'` | `undefined` | — | `current == null`, return `0` |

How to read this table: follow "current after" down the rows. At step 2 the index 5 does not exist, so `current` becomes `undefined`. At step 3 the guard stops us before `undefined.balance` throws. The other calls give `5000`, `null`, `'savings'` and `'NA'`, as shown in the code.

**Edge cases and complexity:**
- **Time O(L)**, where L is the path length. Parsing and walking both touch each key once. **Space O(L)** for the key array.
- **Empty path `''`:** our version returns `obj` itself, because there are no keys. Lodash returns the default here. Say which one you want.
- **Keys with dots or quotes**, like `a["x.y"]`: the simple regex cannot parse them. Use the array form `['a', 'x.y']`.
- **`obj` is `null`:** `get(null, 'a', 'd')` returns `'d'`. The guard handles it on the first step.

**Follow-ups and traps:**
- *"Just use `obj?.accounts?.[0]?.balance ?? 0`."* → That works when the path is fixed in code. But `get` is for paths that come as data, like a column config in a table. Also `??` would replace a real `null` with `0`, which differs from lodash `get`.
- *"Return the default when the value is falsy."* → Wrong. A balance of `0` or an empty name `''` is a real value. Using `||` would hide it. Check only for `undefined`.
- *"Now write `set(obj, path, value)`."* → Walk the same keys, but create missing levels as you go. Create an array if the next key is a number, else an object. Also block `__proto__` and `constructor` keys to stop prototype pollution (a bug where user input changes every object).

> **Say it in the interview:** "I first turn the path into a key list. Brackets become dots, then I split. Then I walk down one key at a time. If I hit `null` or `undefined`, I return the default instead of throwing. At the end I use the default only for `undefined`, so a saved `null` or `0` is kept. In an Alkami-style banking UI, table columns are often configured as paths like `'accounts[0].balance'`, and this helper reads them safely."
## Q41. Write groupBy(items, keyFn)
`★★☆ Should-know` · `Asked ~50/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU`

**Problem:** Write `groupBy(items, key)`. It puts items into buckets. The key can be a property name (a string) or a function.

- Input: `groupBy(txns, 'type')`, where `txns` has two UPI payments and one card payment.
- Output: `{ UPI: [txn1, txn3], CARD: [txn2] }`.
- Input: `groupBy(txns, (t) => (t.amt >= 1000 ? 'big' : 'small'))`.
- Output: `{ small: [txn1, txn3], big: [txn2] }`.

> **Think first:** The interviewer tests loops, objects used as lookup tables, and "string or function" input handling. They also check if you know the new built-in `Object.groupBy`.

**Visual idea:**

```mermaid
flowchart LR
  T1["txn1 UPI 500"] --> K["keyFn picks the bucket name"]
  T2["txn2 CARD 1200"] --> K
  T3["txn3 UPI 300"] --> K
  K --> U["Bucket UPI: txn1, txn3"]
  K --> C["Bucket CARD: txn2"]
```

What to notice: every item goes through the same key function. The key decides the bucket. The order inside a bucket is the input order.

**Approach in plain English:**
1. If `key` is a string, turn it into a function: `item => item[key]`.
2. Create an empty result object with no prototype (no parent object).
3. Loop over the items once.
4. For each item, get its bucket name from the key function.
5. If the bucket does not exist, create an empty array. Then push the item.

**In simple words:** Find each item's bucket name, then drop the item into that bucket.

**Solution:**

```js
function groupBy(items, key) {
  const getKey = typeof key === 'function' ? key : (item) => item[key];
  const out = Object.create(null);
  items.forEach((item, i) => {
    const k = getKey(item, i);
    (out[k] ??= []).push(item);
  });
  return out;
}

const txns = [
  { id: 1, type: 'UPI', amt: 500 },
  { id: 2, type: 'CARD', amt: 1200 },
  { id: 3, type: 'UPI', amt: 300 },
];
groupBy(txns, 'type');      // { UPI: [txn1, txn3], CARD: [txn2] }
groupBy(txns, (t) => (t.amt >= 1000 ? 'big' : 'small'));
```

**What this code does, line by line:**
1. `typeof key === 'function'` checks what the caller gave. A function is used as it is. A string becomes a small function that reads that property.
2. `Object.create(null)` makes an object with no prototype. So a bucket named `constructor` or `__proto__` cannot clash with built-in properties.
3. `items.forEach((item, i) => ...)` visits every item once. We also pass the index, like the native version does.
4. `getKey(item, i)` returns the bucket name, for example `'UPI'`.
5. `out[k] ??= []` means "if `out[k]` is `null` or `undefined`, set it to `[]`". It then returns the array.
6. `.push(item)` adds the item to that bucket. The item itself is not copied. The bucket holds a reference (a pointer to the same object).
7. `return out` gives back the object of buckets.

**In simple words:** One loop, one lookup per item, one push per item.

**Dry run:** `groupBy(txns, 'type')`

| Step | item | k | out after the step |
|---|---|---|---|
| 1 | txn1 (UPI, 500) | `'UPI'` | `{ UPI: [txn1] }` |
| 2 | txn2 (CARD, 1200) | `'CARD'` | `{ UPI: [txn1], CARD: [txn2] }` |
| 3 | txn3 (UPI, 300) | `'UPI'` | `{ UPI: [txn1, txn3], CARD: [txn2] }` |

Read the table one row at a time. The `k` column shows the bucket name for that item. The last column shows the result growing. A bucket is created only the first time its name appears, as in steps 1 and 2. In step 3 the `UPI` bucket already exists, so the item is just pushed.

**Edge cases and complexity:**
- **Time O(n), space O(n).** We visit each item once. The buckets hold n references in total, so memory grows with the input.
- **Key is `undefined`.** If an item has no `type`, its key becomes the string `'undefined'`. Object keys are always strings or symbols. Decide with the interviewer if such items should be skipped.
- **Number keys become strings.** Grouping by `amt` gives keys like `'500'`. If you need the real number or an object as the key, return a `Map` instead.
- **Empty input.** `groupBy([], 'type')` returns an empty object. No special code is needed.

**Follow-ups and traps:**
- *"Why not start with `{}`?"* → Many people use `{}` as the result. That is risky, because `{}` inherits from `Object.prototype`. A bucket named `toString` would find the inherited function, and `.push` would fail. `Object.create(null)` has no parent, so every name is safe.
- *"Is there a built-in?"* → Some say lodash only. That is outdated. ES2024 added `Object.groupBy(items, fn)` and `Map.groupBy(items, fn)` (available in modern browsers and Node 21+, as of Dec 2026). `Object.groupBy` also returns a null-prototype object. It takes only a function, not a property name.
- *"Can you write it with `reduce`?"* → Some think `reduce` is always better. It is the same O(n) work. `reduce` is fine, but a plain loop is often easier to read in an interview. Pick the one you can explain clearly.

> **Say it in the interview:** First I turn a string key into a small function, so both inputs work the same way. Then I loop once and push each item into its bucket. I create a bucket only when I see its name the first time. I use `Object.create(null)` so names like `constructor` do not clash. This is O(n) time and space. In a banking app I use this to group transactions by type or by month for a statement view. In new code I would use the built-in `Object.groupBy`.

## Q42. Write a classnames helper (like the `classnames` / `clsx` package)
`★★☆ Should-know` · `Asked ~40/100 (est.)` · `India: Mid-product · GCC` · `Also: EU · US`

**Problem:** Write `cx(...args)`. It builds a CSS class string for React's `className`. It accepts strings, numbers, arrays (even nested), and objects. For objects, a key is added only when its value is truthy (counts as true in an `if`). Falsy values (`false`, `null`, `undefined`, `0`, `''`) are skipped.

- Input: `cx('btn', { 'btn-primary': true, disabled: false }, ['lg', null, ['round']], 0, 1)`
- Output: `'btn btn-primary lg round 1'`

> **Think first:** The interviewer tests type checks (`typeof`, `Array.isArray`), recursion (a function calling itself), and careful handling of falsy values.

**Visual idea:**

| Input piece | Type | What we add |
|---|---|---|
| `'btn'` | string | `btn` |
| `{ 'btn-primary': true, disabled: false }` | object | `btn-primary` only |
| `['lg', null, ['round']]` | nested array | `lg round` (recursion) |
| `0` | falsy number | nothing |
| `1` | truthy number | `1` |

How to read this table: each row is one argument. The middle column says which rule applies. The last column is what reaches the final string. The takeaway is that every argument type has exactly one rule. Arrays reuse the whole function on their own contents.

**Approach in plain English:**
1. Make an empty list of class names.
2. Loop over every argument. Skip it if it is falsy.
3. A string or number goes straight into the list.
4. An array: call `cx` on its items, and add the result if it is not empty.
5. An object: add each key whose value is truthy.
6. Join the list with single spaces.

**In simple words:** Look at each argument's type, collect the names that should be on, then join them with spaces.

**Solution:**

```js
function cx(...args) {
  const out = [];
  for (const arg of args) {
    if (!arg) continue;
    if (typeof arg === 'string' || typeof arg === 'number') {
      out.push(arg);
    } else if (Array.isArray(arg)) {
      const inner = cx(...arg);
      if (inner) out.push(inner);
    } else if (typeof arg === 'object') {
      for (const key of Object.keys(arg)) {
        if (arg[key]) out.push(key);
      }
    }
  }
  return out.join(' ');
}

// <button className={cx('btn', { 'btn-loading': isLoading })}>
const flags = { 'btn-primary': true, disabled: false };
cx('btn', flags, ['lg', null, ['round']], 0, 1);
// 'btn btn-primary lg round 1'
```

**What this code does, line by line:**
1. `...args` (rest parameter) collects all arguments into one array.
2. `if (!arg) continue` skips every falsy value: `false`, `null`, `undefined`, `0`, `''` and `NaN`.
3. Strings and numbers are pushed as they are. `1` becomes `'1'` later in `join`.
4. For an array, `cx(...arg)` calls the same function on its items. This handles any depth of nesting.
5. We push the inner result only if it is not an empty string. So no double spaces appear.
6. For a plain object, `Object.keys(arg)` gives its own keys. A key goes in only when its value is truthy.
7. `out.join(' ')` makes the final string. With no valid input it returns `''`.

**In simple words:** Strings go in, arrays repeat the same steps inside, objects add only the keys that are switched on.

**Dry run:** `cx('btn', { 'btn-primary': true, disabled: false }, ['lg', null, ['round']], 0, 1)`

| Step | arg | Rule | out after the step |
|---|---|---|---|
| 1 | `'btn'` | string | `['btn']` |
| 2 | `{ 'btn-primary': true, disabled: false }` | object | `['btn', 'btn-primary']` |
| 3 | `['lg', null, ['round']]` | array → `cx` returns `'lg round'` | `['btn', 'btn-primary', 'lg round']` |
| 4 | `0` | falsy, skipped | same |
| 5 | `1` | number | `['btn', 'btn-primary', 'lg round', 1]` |

Read the table top to bottom, one argument per row. Step 3 is the interesting one. The inner call handles `'lg'`, skips `null`, and calls itself again for `['round']`. It returns one string, `'lg round'`. The final `join` gives `'btn btn-primary lg round 1'`.

**Edge cases and complexity:**
- **Time O(n), space O(n).** Here n is the total number of strings, array items and object keys. Each is visited once.
- **No arguments or only falsy values.** The result is `''`. React then renders `class=""`, which is harmless.
- **Duplicate names.** `cx('btn', 'btn')` gives `'btn btn'`. The real `classnames` package also keeps duplicates. Use a `Set` if you must remove them.
- **Deep nesting.** Recursion depth equals nesting depth. Real class lists are never deep, so stack overflow is not a real risk here.

**Follow-ups and traps:**
- *"Why not `if (typeof arg === 'object')` first?"* → Some put the object check first. That is wrong, because `typeof []` is also `'object'`. Arrays would then be read as objects with keys `'0'`, `'1'`. Check `Array.isArray` before the plain object branch.
- *"`0` is a valid number, so why skip it?"* → Some keep `0` because it is a number. The real `classnames` package skips it, because it is falsy. Say which behaviour you choose and why, then follow the package.
- *"Why not just use a template string?"* → Some write `` `btn ${isLoading ? 'loading' : ''}` ``. It works for one condition. With many conditions it leaves extra spaces and becomes hard to read. A helper keeps the JSX (the HTML-like syntax in React) clean.

> **Say it in the interview:** I loop over the arguments and skip anything falsy. Strings and numbers go straight in. For arrays I call the same function again, so nesting works. For objects I add only the keys whose value is truthy. I check for arrays before objects, because `typeof []` is `'object'`. In React I use this for buttons with states like loading, disabled and active.

## Q43. More event-loop output puzzles — three variants
`★★★ Must-know` · `Asked ~75/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Problem:** Predict the console output of three short snippets. Explain each step with the call stack (the list of functions running now), the microtask queue (waiting promise callbacks) and the macrotask queue (waiting timers and events).

> **Think first:** The interviewer tests the event-loop rule from C1. Run all sync code, then all microtasks, then one macrotask, then all microtasks again. They also test two lesser-known facts: the `new Promise` function runs at once, and `.then` callbacks are queued only when their promise settles.

**Visual idea:**

```mermaid
flowchart LR
  S["Sync code"] --> MI["All microtasks"]
  MI --> MA["One macrotask"]
  MA --> MI2["All new microtasks"]
  MI2 --> MA2["Next macrotask"]
```

What to notice: after every single macrotask, the microtask queue is emptied again. Most wrong answers forget this second drain.

**Approach in plain English:**
1. Tag each line: S (sync), Mi (microtask) or Ma (macrotask).
2. A callback is queued only when its trigger happens. A `.then` waits for its promise. A `setTimeout` waits for its timer.
3. Print all S lines first, in code order.
4. Empty the microtask queue in the order items were added.
5. Take one macrotask, run it, and empty the microtask queue again. Repeat.

**In simple words:** Sync first, then all promise callbacks, then one timer, then all promise callbacks again.

**Solution — Variant A: promise inside a timer, timer inside a promise.**

```js
console.log('1');
setTimeout(() => {
  console.log('2');
  Promise.resolve().then(() => console.log('3'));
}, 0);
Promise.resolve().then(() => {
  console.log('4');
  setTimeout(() => console.log('5'), 0);
});
console.log('6');
```

| Step | Call stack | Microtask queue | Macrotask queue | Console |
|---|---|---|---|---|
| 1. `log('1')` | main script | — | — | 1 |
| 2. first `setTimeout` | main script | — | T-A | 1 |
| 3. `.then` queued | main script | M-4 | T-A | 1 |
| 4. `log('6')` | main script | M-4 | T-A | 1 6 |
| 5. Drain micro: M-4 | M-4 | — | T-A, T-5 | 1 6 4 |
| 6. One macro: T-A | T-A | M-3 | T-5 | 1 6 4 2 |
| 7. Drain micro: M-3 | M-3 | — | T-5 | 1 6 4 2 3 |
| 8. One macro: T-5 | T-5 | — | — | 1 6 4 2 3 5 |

**Answer:** `1 6 4 2 3 5`. Read the table row by row. In step 5, the microtask M-4 adds a new timer, T-5. T-5 joins the end of the macrotask queue, behind T-A. In step 6, T-A runs and adds microtask M-3. The loop empties microtasks before the next timer, so `3` prints before `5`.

**Solution — Variant B: the `new Promise` function runs at once.**

```js
console.log('A');
const p = new Promise((resolve) => {
  console.log('B');
  resolve('C');
  console.log('D');
});
p.then((v) => console.log(v));
console.log('E');
```

| Step | Call stack | Microtask queue | Macrotask queue | Console |
|---|---|---|---|---|
| 1. `log('A')` | main script | — | — | A |
| 2. executor runs | executor | — | — | A B |
| 3. `resolve('C')` | executor | — | — | A B |
| 4. `log('D')` | executor | — | — | A B D |
| 5. `p.then` queued | main script | then-C | — | A B D |
| 6. `log('E')` | main script | then-C | — | A B D E |
| 7. Drain micro | then-C | — | — | A B D E C |

**Answer:** `A B D E C`. The function passed to `new Promise` is called the executor. It runs synchronously, right inside the constructor. So `B` and `D` print at once. `resolve('C')` does not stop the executor, so `D` still prints. Only the `.then` callback waits as a microtask. That is why `C` comes after `E`.

**Solution — Variant C: two `.then` chains take turns.**

```js
const p = Promise.resolve();
p.then(() => console.log('a1')).then(() => console.log('a2'));
p.then(() => console.log('b1')).then(() => console.log('b2'));
console.log('sync');
```

| Step | Call stack | Microtask queue | Macrotask queue | Console |
|---|---|---|---|---|
| 1. both first `.then` queued | main script | a1, b1 | — | — |
| 2. `log('sync')` | main script | a1, b1 | — | sync |
| 3. run a1, queue a2 | a1 | b1, a2 | — | sync a1 |
| 4. run b1, queue b2 | b1 | a2, b2 | — | sync a1 b1 |
| 5. run a2 | a2 | b2 | — | sync a1 b1 a2 |
| 6. run b2 | b2 | — | — | sync a1 b1 a2 b2 |

**Answer:** `sync a1 b1 a2 b2`. `p` is already fulfilled, so `a1` and `b1` are queued at once. But `a2` waits for the promise returned by the first `.then`. That promise settles only after `a1` runs. So `a2` joins the queue behind `b1`. The two chains take turns, one step each.

**What this code does, line by line:**
1. Variant A shows that a microtask can add a macrotask, and a macrotask can add a microtask. Each new item goes to the end of its own queue.
2. Variant B shows that the executor is plain sync code. Only `.then`, `.catch` and `.finally` callbacks are delayed.
3. Variant C shows that a chained `.then` is queued only when the step before it finishes. It is not queued when the line is read.

**In simple words:** A callback joins its queue only when its trigger happens. The queue order decides the output.

**Dry run:** the three answers together.

| Variant | Output | The one rule it tests |
|---|---|---|
| A | `1 6 4 2 3 5` | Microtasks are emptied after every macrotask |
| B | `A B D E C` | The `new Promise` executor runs sync |
| C | `sync a1 b1 a2 b2` | Each chained `.then` is queued one step later |

How to read this table: each row is one puzzle. The last column is the rule you should name aloud in the interview. Naming the rule shows real understanding, not memory.

**Edge cases and complexity:**
- **Browser vs Node.** All three outputs are the same in Node and in modern browsers. In Node, `process.nextTick` callbacks would run even before these promise callbacks.
- **`await` inside `.then` chains.** An `await` on an already-resolved promise costs one microtask hop. Returning a promise from a `.then` adds two extra hops. Extra hops change how chains interleave.
- **Timers with different delays.** `setTimeout(f, 10)` and `setTimeout(g, 0)` are ordered by delay first, not by code order. Our puzzles use 0 ms everywhere to keep the order simple.
- **Complexity.** Tracing is linear. Each callback is queued once and run once.

**Follow-ups and traps:**
- *"`resolve('C')` stops the executor, so `D` never prints."* → Some think `resolve` works like `return`. It does not. It only changes the promise state. Code after it still runs, so `D` prints.
- *"All `.then` callbacks in a chain are queued at once."* → Some print `a1 a2 b1 b2`. That is wrong, because `a2` is attached to a new promise from the first `.then`. That promise is still pending until `a1` runs.
- *"The timer from the first `setTimeout` and the one added later run together."* → Some print `2 5 3`. That is wrong, because only one macrotask runs per turn. After `2`, microtasks are emptied, so `3` comes before `5`.

> **Say it in the interview:** I tag each line as sync, microtask or macrotask. A callback joins its queue only when its trigger happens. The `new Promise` executor runs at once, so its logs are sync. A chained `.then` joins the queue only after the step before it runs. After every macrotask, I empty the microtask queue again. I explain this with a small table of the stack and both queues.

## Q44. Output puzzles — hoisting, coercion, references and typeof traps
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU`

**Problem:** Predict the output of four mini puzzles. Explain each answer with one rule.

> **Think first:** The interviewer tests four basics at speed: hoisting (names created before code runs), type coercion (automatic type change), object references (variables hold addresses of objects), and `typeof` quirks. One rule per answer is enough. Guessing is not.

**Visual idea:**

```mermaid
flowchart TD
  Q["Output puzzle"] --> H["Hoisting: what exists before line 1"]
  Q --> C["Coercion: which type each side becomes"]
  Q --> R["Reference: same object or new object"]
  Q --> T["typeof: check the quirk list"]
```

What to notice: each puzzle family has one question to ask. Ask that question first, then compute the answer.

**Approach in plain English:**
1. For hoisting, list what exists before the first line runs.
2. For coercion, find the operator. Decide if each side becomes a string or a number.
3. For references, ask: "Is this the same object, or a new object?"
4. For `typeof`, remember the small list of odd results.

**In simple words:** Find the one rule each line tests, then apply it.

**Solution — (a) Hoisting.**

```js
console.log(typeof pay);        // a1
var pay = 'var value';
function pay() { return 'fn'; }
console.log(typeof pay);        // a2

let city = 'Pune';
{
  console.log(city);            // a3
  let city = 'Goa';
}
```

| Line | Output | Why |
|---|---|---|
| a1 | `'function'` | Function declarations hoist fully. They win over `var` with the same name at the start. |
| a2 | `'string'` | The line `pay = 'var value'` ran. It replaced the function with a string. |
| a3 | `ReferenceError: Cannot access 'city' before initialization` | The inner `let city` is hoisted to the top of the block. It hides the outer `city` and sits in the TDZ (Temporal Dead Zone). |

Read the "Why" column as the rule. Line a3 is the classic trap. Many expect `'Pune'` from the outer scope. But the inner `city` already exists from the start of the block. It shadows (hides) the outer one, and it is still locked.

**Solution — (b) Coercion.**

```js
[] + [];          // b1
[1, 2] + [3];     // b2
true + '1';       // b3
'10' / '2';       // b4
null + 1;         // b5
undefined + 1;    // b6
[] == ![];        // b7
```

| Line | Output | Why |
|---|---|---|
| b1 | `''` | Both arrays become empty strings. `'' + ''` is `''`. |
| b2 | `'1,23'` | `[1,2]` becomes `'1,2'`. `[3]` becomes `'3'`. Then they join. |
| b3 | `'true1'` | One side is a string, so `+` joins strings. |
| b4 | `5` | `/` works only on numbers, so both strings become numbers. |
| b5 | `1` | `null` becomes `0` in maths. |
| b6 | `NaN` | `undefined` becomes `NaN` in maths. |
| b7 | `true` | `![]` is `false`. Then `[]` → `''` → `0`, and `false` → `0`. |

Read each row with two questions: which operator, and which type wins? `+` joins strings if either side is a string after conversion. Every other maths operator turns both sides into numbers. Row b7 surprises people. An empty array is truthy, so `![]` is `false`. Then `==` turns both sides into `0`.

**Solution — (c) Object references.**

```js
function update(acc) {
  acc.balance = 500;            // change the shared object
  acc = { balance: 0 };         // point the local name elsewhere
  acc.balance = 999;            // changes only the new object
}
const acc = { balance: 100 };
update(acc);
console.log(acc.balance);       // c1

const a = { x: 1 };
const b = a;
b.x = 2;
console.log(a.x, a === b);      // c2
```

| Line | Output | Why |
|---|---|---|
| c1 | `500` | The function got a copy of the address. Changing a property changes the shared object. Re-assigning `acc` only moves the local name. |
| c2 | `2 true` | `b = a` copies the address, not the object. Both names point to one object. |

Read the "Why" column for the core idea. JS passes object addresses by value. You can change the object through the address. But giving the parameter a new object never affects the caller's variable.

**Solution — (d) typeof and NaN traps.**

```js
typeof null;              // d1
typeof NaN;               // d2
typeof [];                // d3
NaN === NaN;              // d4
Object.is(NaN, NaN);      // d5
[NaN].includes(NaN);      // d6
[NaN].indexOf(NaN);       // d7
typeof function () {};    // d8
typeof undeclared;        // d9
```

| Line | Output | Why |
|---|---|---|
| d1 | `'object'` | An old bug from the first JS engine. It was never fixed. |
| d2 | `'number'` | `NaN` means "not a number", but its type is number. |
| d3 | `'object'` | Arrays are objects. Use `Array.isArray`. |
| d4 | `false` | `NaN` is not equal to anything, even itself. |
| d5 | `true` | `Object.is` treats `NaN` as equal to `NaN`. |
| d6 | `true` | `includes` uses SameValueZero (a rule where `NaN` equals `NaN`). |
| d7 | `-1` | `indexOf` uses `===`, so it never finds `NaN`. |
| d8 | `'function'` | Functions get their own `typeof` result. |
| d9 | `'undefined'` | `typeof` on a never-declared name does not throw. |

Read the table as a quirk list to memorise. The useful pairs are d4–d5 and d6–d7. They show that different built-ins use different equality rules. Line d9 is safe only for names never declared. In the TDZ, `typeof` throws, as Q44(a) and C2 show.

**What this code does, line by line:**
1. Puzzle (a) checks the hoisting order: functions first, then `var`, with `let` locked in its block.
2. Puzzle (b) checks the `+` rule versus the other maths operators, plus `==` conversion.
3. Puzzle (c) checks that variables hold object addresses, and that re-assigning a parameter is local.
4. Puzzle (d) checks the small list of `typeof` and `NaN` exceptions.

**In simple words:** Each answer comes from one rule. Say the rule, then the answer.

**Dry run:** b7 `[] == ![]`, step by step.

| Step | Expression | Rule used |
|---|---|---|
| 1 | `[] == ![]` | Start |
| 2 | `[] == false` | `[]` is truthy, so `![]` is `false` |
| 3 | `[] == 0` | Boolean vs other → boolean becomes number |
| 4 | `'' == 0` | Object vs number → object becomes primitive |
| 5 | `0 == 0` | String vs number → string becomes number |
| 6 | `true` | Same type, same value |

How to read this table: each row applies one `==` rule from C7 and Q9. Write these steps on the whiteboard. The interviewer cares more about the steps than the final `true`.

**Edge cases and complexity:**
- **Node vs browser.** All outputs above match Node and modern browsers. In a browser console, a line starting with `{}` can be read as a block. That only matters for puzzles like `{} + []`.
- **Strict mode.** None of these answers change in strict mode. Strict mode would only matter for assigning to undeclared names.
- **`typeof` in the TDZ.** `typeof x` throws if `x` is a `let` still in the TDZ. This differs from d9, where `x` was never declared.
- **Complexity.** Not relevant. These are reasoning questions, not algorithm questions.

**Follow-ups and traps:**
- *"`let` is not hoisted, so a3 prints `'Pune'`."* → Wrong, because the inner `let` is hoisted to the block start. It hides the outer name from the first line of the block. The right idea: it exists but is locked, so it throws.
- *"Passing an object to a function passes it by reference, so re-assigning changes the caller."* → Wrong. JS passes a copy of the address. Re-assigning the parameter points only the local name to a new object. Changing a property, though, is seen by the caller.
- *"`indexOf` and `includes` are the same."* → Wrong for `NaN`. `indexOf` uses `===` and returns `-1`. `includes` uses SameValueZero and returns `true`.

> **Say it in the interview:** For every line I name the rule before the answer. Function declarations hoist fully, and a block-level `let` hides the outer name while it is in the TDZ. `+` joins strings if either side is a string, and other maths operators convert to numbers. Objects are passed as a copy of the address, so mutation is shared but re-assignment is not. And I keep a short list of `typeof` quirks, like `typeof null` being `'object'`. In code reviews I catch these with `===`, `Array.isArray` and `Number.isNaN`.

## Q45. Memory leaks in JavaScript — how do closures, timers and listeners leak, and how do you find and fix them?
`★★★ Must-know` · `Asked ~60/100 (est.)` · `India: GCC · Mid-product · Service` · `Also: EU · US`

**What the interviewer is testing:** Do you know what a leak means in a garbage-collected language? Can you name the common causes in the browser and in Node? Can you prove a leak with tools, not guesses?

**Detailed explanation:** JS has a garbage collector, or GC (the part of the engine that frees unused memory). The GC frees an object only when nothing reachable points to it. "Reachable" means it can be found by following references from a root. Roots are things like `window`, `globalThis`, the current call stack and active timers. So a leak in JS is not "forgotten `free()`". A leak is memory you no longer need, but something still references.

The five common leak sources are:
1. **Forgotten timers.** A `setInterval` keeps its callback alive until `clearInterval`. The callback keeps alive every variable it closes over.
2. **Forgotten listeners.** `window.addEventListener('scroll', fn)` keeps `fn` alive until `removeEventListener`. This often happens when a screen or widget is closed.
3. **Closures holding big data.** A small callback that closes over a 50 MB report keeps the whole report alive. The closure lives as long as its holder.
4. **Detached DOM nodes.** A node removed from the page but still stored in a JS variable or array. The browser cannot free it or its children.
5. **Unbounded caches and global arrays.** A `Map` or array that only grows. Every item stays forever.

In Node, the same ideas apply on the server:
1. A module-level `Map` of sessions or request data that is never cleaned. Memory grows with every user, until the process crashes.
2. Listeners added on a long-lived `EventEmitter` per request. Node warns with `MaxListenersExceededWarning` when one event gets more than 10 listeners. That warning is often a real leak.

```mermaid
flowchart LR
  R["Root: window or global"] --> T["Active setInterval"]
  T --> CB["Timer callback closure"]
  CB --> D["profile object"]
  D --> BIG["report array 100k items"]
  FIX["clearInterval plus delete"] -.->|"cuts the chain"| T
```

What to notice: the big array is not leaked by itself. It is kept alive by a chain that starts at a root. Cut any link in the chain, and the GC can free everything after it.

**In simple words:** A leak is data you do not need, that something still points to. Find the pointer and remove it.

**Worked example:**

```js
const sessions = new Map();               // module level: lives forever
const refreshBadge = (id) => console.log('badge', id); // stand-in UI

function onLogin(userId) {
  const profile = { userId, report: new Array(1e5).fill('x') };
  sessions.set(userId, profile);          // leak 1: never removed
  const timer = setInterval(() => {       // leak 2: never cleared
    refreshBadge(profile.userId);         // closure keeps profile alive
  }, 60000);
  return function onLogout() {            // the fix
    clearInterval(timer);
    sessions.delete(userId);
  };
}

const logout = onLogin('u1');             // sessions.size is 1
logout();                                 // sessions.size is 0, GC can free
```

**What this code does, line by line:**
1. `sessions` is a module-level `Map`. A module stays loaded for the life of the app, so this `Map` is always reachable.
2. `refreshBadge` is a small stand-in for a real UI update. It just logs the user id.
3. Each login builds a `profile` with a large `report` array of 100,000 items.
4. `sessions.set` stores the profile. Without a delete, every user who ever logged in stays in memory.
5. `setInterval` stores its callback in the timer system. The callback reads `profile`, so it is a closure over `profile`. The report stays alive as long as the timer runs.
6. We return `onLogout`, a cleanup function. It is also a closure, so it still knows `timer` and `userId`.
7. `clearInterval(timer)` removes the timer's hold. `sessions.delete(userId)` removes the `Map`'s hold.
8. After `logout()`, nothing reachable points to `profile`. The GC can free it and the report. We checked this in Node: the `Map` size goes from 1 to 0.

**How to find it:**
1. In Chrome, open DevTools → Memory → Heap snapshot. Take snapshot 1 after the page loads.
2. Do the suspect action, for example open and close a screen. Take snapshot 2.
3. Repeat the same action again. Take snapshot 3. This is the 3-snapshot technique.
4. View snapshot 3 in "Objects allocated between snapshots 1 and 2". Objects that are still alive are leak candidates.
5. Type "Detached" in the class filter. This shows DOM nodes removed from the page but still held by JS.
6. Click a suspect object and open the **Retainers** panel. It shows the chain from a root to that object, like the diagram above.
7. In Node, run `node --inspect app.js` and connect Chrome DevTools. Take heap snapshots the same way. Watch `process.memoryUsage().heapUsed` over time in your logs or metrics. A line that only goes up under steady traffic points to a leak.

**Common wrong answers / traps:**
- *"JS has a garbage collector, so it cannot leak."* → Wrong. The GC frees only unreachable objects. If a timer, listener or cache still points to data, the GC must keep it. That is a leak in practice.
- *"Closures always cause leaks."* → Wrong. A closure is freed like any object once nothing holds it. The real cause is a long-lived holder, like a timer or a global `Map`. Name the holder, not just "closure".
- *"Just increase the Node heap size."* → Wrong as a fix. `--max-old-space-size` only delays the crash. The memory still grows without limit. Find the retainer and remove it, or add a size limit or TTL (time to live) to the cache.

> **Say it in the interview (60–90 sec):** "In JavaScript, the garbage collector frees an object only when nothing reachable points to it. So a leak is data I don't need, but something still references. The usual causes are forgotten timers, forgotten listeners, closures holding big data, detached DOM nodes, and caches or global arrays that only grow. In Node I also watch module-level maps and listeners added per request, and I treat `MaxListenersExceededWarning` as a real signal. To find a leak, I take three heap snapshots around a repeated action and compare them. Then I check the Retainers panel and the Detached filter to see who holds the object. The fix is always cleanup: `clearInterval`, `removeEventListener`, a `useEffect` return in React, or a size limit on the cache."
# Grill drill — how interviewers go deep

Each chain starts easy and goes deeper. Answer aloud before you read.

### Grill: The event loop
1. *"setTimeout 0 or Promise.then — which runs first?"* → The `.then` callback runs first. It is a microtask, and all microtasks run before the next macrotask. The timer is a macrotask, so it waits even with 0 ms.
2. *"Why do microtasks go first?"* → After every task, the engine runs the whole microtask queue. This happens before paint and before the next task. It lets promise chains finish their work together. So the screen never shows a half-finished state between two `.then` steps.
3. *"A microtask keeps queueing another one. What happens?"* → The page freezes. The microtask queue is never empty, so paint and clicks never get a turn. Example: `function loop() { Promise.resolve().then(loop); }` hangs the tab.
4. *"You must run 2 s of work. How do you keep the page alive?"* → Split it into chunks of about 50 ms. Between chunks, yield with `setTimeout` or `scheduler.yield()`, so the browser can paint. Or move the work to a Web Worker, which runs on its own thread.
5. *"Same code in Node — what changes?"* → Node has phases: timers, then poll (I/O), then check (`setImmediate`). `process.nextTick` callbacks run even before promise microtasks. Microtasks are drained after each callback, like in the browser. Details in [Node.js internals](../nodejs/01-nodejs-internals-eventloop-streams.md).
6. *"How do you catch long tasks in production?"* → Track INP (Interaction to Next Paint) from real users. Use a RUM (Real User Monitoring) tool for this. The Long Animation Frames API shows which script caused a slow frame. Then reproduce it in the DevTools Performance panel and fix the long function.

### Grill: Closures
1. *"What is a closure?"* → A function plus a live link to the variables around it. These are the variables where it was written. It can use them even after the outer function has returned. Example: a counter function that remembers `count` between calls.
2. *"Where have you used one?"* → Debounce timers, memo caches and private counters all use closures. A per-tenant API client is another example: each method remembers its tenant id. In React, every event handler is a closure over that render's state.
3. *"A `var` loop with `setTimeout` prints 3 3 3. Why?"* → `var` makes one `i` for the whole function, and every callback links to that same `i`. By the time the timers run, the loop has finished and `i` is 3. `let` makes a new `i` for each loop step, so it prints 0 1 2 (Q18).
4. *"Can a closure leak memory?"* → Yes, if something long-lived holds it. A `setInterval` or a `window` listener keeps the closure alive, and so every variable it uses. A closure holding a 50 MB report stays in memory until you remove the listener.
5. *"How do you find the leak?"* → Take a heap snapshot (a picture of memory) in Chrome DevTools. Repeat the action a few times. Then take another snapshot. Compare the two and look for objects that keep growing. The Retainers panel shows which listener or timer is holding them.
6. *"How do you prevent it in React?"* → Return a cleanup function from `useEffect`. It clears timers and removes listeners. For caches keyed by objects, use a `WeakMap`, so the cache does not keep the objects alive. Also avoid storing large data in module-level variables.

### Grill: Promises and async
1. *"What are the states of a promise?"* → Pending, fulfilled and rejected. A promise settles only once; later `resolve` or `reject` calls are ignored. That is why many listeners can safely share one promise.
2. *"Five independent API calls are awaited one by one. What is wrong?"* → They run one after another, so the total time is the sum. With 200 ms each, that is 1 s instead of about 200 ms. Start all five, then `await Promise.all([...])`.
3. *"One of them is optional and fails. What now?"* → `Promise.all` would reject and blank the page. Use `Promise.allSettled` and check each `status`. Show the must-have data and use a fallback for the optional one.
4. *"The slow call never returns. How do you stop waiting?"* → Wrap it with `Promise.race` against a timeout promise. Also pass an `AbortController` signal, because `race` alone does not stop the request. Example: limit an LLM call to 10 s, then show a fallback.
5. *"You must call an API 500 times without hitting its rate limit."* → Use a concurrency pool. It runs at most N calls at a time (Q16). Add retry with exponential backoff for 429 errors (Q26). This is how I batch embedding calls for a RAG (Retrieval-Augmented Generation) pipeline.

## Cheat sheet

```mermaid
flowchart LR
  S["Sync code on call stack"] --> MI["ALL microtasks: then, await"]
  MI --> P["rAF, then paint"]
  P --> MA["ONE macrotask: timer, click"]
  MA --> S
```

**10 facts to remember**
1. Order: sync → all microtasks → paint → one macrotask (C1, Q1).
2. An `async` function runs sync until its first `await`; the rest is a microtask (C6, Q2).
3. `var` = function scope, starts `undefined`; `let`/`const` = block scope, TDZ throws (C2, Q3).
4. `const` fixes the binding, not the object; `Object.freeze` is shallow (C2).
5. A closure keeps a live link, not a copy; leaks come from long-lived holders (C3, Q4).
6. `this` priority: `new` > `bind`/`call`/`apply` > `obj.fn()` > plain call; arrows use outer `this` (C4, Q5).
7. Methods live once on `Class.prototype`; lookups walk the chain to `null` (C5, Q6).
8. `all` fails fast; `allSettled` never rejects; `race` = first settled; `any` = first success (C6, Q8).
9. Use `===`. `x == null` is the one safe `==`. Spread is shallow; `structuredClone` is deep (C7, Q9, Q10).
10. Debounce = after silence (search); throttle = once per window (scroll) (C8, Q11).

**Top 5 questions:** Q1 event loop · Q4 closures · Q5 `this` · Q21 debounce · Q23 `Promise.all`.

## Revision ladder

| Day | Re-test these |
|---|---|
| Day 1 | C1, C3, C6 quick checks · Q1, Q2, Q4, Q18, Q19, Q43 |
| Day 3 | C2, C4, C5 quick checks · Q3, Q5, Q7, Q8, Q21, Q22, Q23, Q37, Q44, Q45 |
| Day 7 | C7, C8 quick checks · Q9–Q11, Q14, Q16, Q17, Q20, Q26–Q34, Q38, Q40 |

How to use it: on each day, answer the listed quick checks and questions aloud *before* reading. Anything you get wrong moves to the next day's list. By Day 7, the whole chapter has been tested at least once.
