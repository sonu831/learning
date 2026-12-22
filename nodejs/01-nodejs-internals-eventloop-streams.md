# Node.js Internals & Production Node

> **Tracking:** `Version: v3.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`

**Why this chapter matters:** every backend or full-stack lead round in India (service, GCC, mid-product) spends 15–20 minutes on Node.js. Expect the event loop, one output puzzle, streams, scaling, and "how do you run Node in production" — Dubai, EU and US loops ask the same, with more production stories.

**In this chapter you will learn:**
- How Node's **libuv event loop** moves through its five phases, and why `nextTick`, Promises, `setImmediate` and `setTimeout` fire in the order they do.
- What really uses the **libuv thread pool**, what blocks the loop, and when to pick `worker_threads`, `cluster` or more pods.
- How **streams and backpressure** keep memory flat for a 5 GB file, and why `pipeline()` beats `.pipe()`.
- How to build a production Express service: error pipeline, security gates, memory-leak hunting, **graceful shutdown** on Kubernetes.
- The Node **coding asks**: EventEmitter, promisify, asyncHandler, rate limiter, JWT middleware, line reader, upload, cluster vs workers, AsyncLocalStorage, module wrapper.

```mermaid
mindmap
  root((Node in production))
    Event loop
      Five phases
      nextTick and Promise queues
      Output puzzles
    Threads
      libuv pool of 4
      OS async sockets
      worker threads and cluster
    Data
      Streams
      Backpressure
      pipeline
    Express service
      Error pipeline
      Security gates
      Memory leaks
    Operations
      SIGTERM and drain
      Rate limits
      Request id logs
```

**If you have 30 minutes, read:** C1, C4, C7 · Q2, Q3, Q4, Q12 · Q25 (asyncHandler).

**Drill (runnable, tested by `npm test`):** `nodejs/02-nodejs-coding-and-output-traps.js` — the I/O-callback puzzle, the NDJSON backpressure pipeline, `asyncHandler` and a shutdown drainer.

**Home of other topics:** the browser event loop (call stack, microtasks, rendering) lives in [JS core C1](../JS/01-js-core-closures-this-prototypes-qna.md#C1) — read it first; this chapter owns only Node's libuv phases. Idempotency, outbox and rate-limit algorithm design: [Microservices](../staff-architect-forge/04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md) and [Rate limiter & API gateway](../staff-architect-forge/05-month4-staff-system-design/05-distributed-rate-limiter-and-api-gateway.md).

**The big picture — what happens inside one Node process.** Each box is a concept below.

```mermaid
flowchart TD
  REQ["HTTP request"] --> MW["Express middleware and error handler - C5, C8"]
  MW --> JS["Your JS on one main thread - C1"]
  JS --> EL["Event loop runs ready callbacks - C1"]
  EL --> OS["OS async sockets for DB, Redis, HTTP - C2"]
  EL --> TP["libuv pool, 4 threads for fs, crypto, zlib - C2"]
  JS --> WT["worker_threads for CPU-heavy work - C3"]
  JS --> ST["Streams with backpressure for big files - C4"]
  JS --> HP["V8 heap and garbage collector - C6"]
  K8["Kubernetes SIGTERM"] --> SD["Graceful shutdown, drain, close pools - C7"]
  SD -.->|"stop new requests"| MW
```

*What to notice:* only one box runs your code. Everything else either waits for you (OS, pool) or protects you (middleware, shutdown).

---

# Part A — Concepts

## C1. The libuv event loop: five phases and the output-order puzzle
`★★★ Must-know`

> **Think first:** your payments API waits ~200 ms on Postgres per request, yet one Node process serves 5,000 users on one thread. Who does the waiting, and who decides which callback runs next?

> **30-second version:** Node runs your JavaScript on one main thread. **libuv** (a C library) does the waiting and runs a loop of five phases: timers → pending → poll → check → close. After **every** callback, Node empties the `process.nextTick` queue, then the Promise queue.

**What it is.** The **event loop** is a `while` loop inside libuv. Each turn ("tick") visits five phases in a fixed order. Each phase has its own queue of callbacks that are ready to run.

**Why it exists.** A thread-per-request server spends memory on threads that just wait for the database. Node waits for free: the OS tells libuv "socket 42 has data", and the loop runs your callback. Without the loop, you would need one thread per open connection.

**Browser vs Node.** The browser loop (macrotask → all microtasks → maybe paint) is explained in [JS core C1](../JS/01-js-core-closures-this-prototypes-qna.md#C1). Node has no rendering step. Instead it has **phases**, plus one extra queue (`nextTick`) that runs even before Promises.

**Picture it:** one head cook at a dhaba with a fixed round of stations.

| Analogy part | Real part |
|---|---|
| The one head cook | The main JS thread |
| Fixed round: tandoor, counter, delivery window, wash area | The five phases, always in the same order |
| Helpers shouting "order 12 ready!" | The OS / libuv telling the loop an I/O finished |
| Urgent chits pinned to the cook's apron | `nextTick` and Promise queues — done before he moves on |
| Cook sits down to chop 50 kg onions | Long synchronous code — every table waits |

In simple words: one cook, a fixed round of stations, and urgent chits finished before he moves on. Your JS never runs two things at the same time.

### The five phases (architecture)

```mermaid
flowchart TD
  T["1 Timers - due setTimeout and setInterval"] --> P["2 Pending callbacks - deferred system errors"]
  P --> IP["idle and prepare - internal only"]
  IP --> PO["3 Poll - run I/O callbacks, wait for new I/O"]
  PO --> C["4 Check - setImmediate callbacks"]
  C --> CL["5 Close callbacks - socket close events"]
  CL -->|"anything still pending?"| T
  M["After EVERY callback - drain nextTick queue, then Promise queue"] -.-> PO
```

*What to notice:* microtasks are not a phase. They run between every single callback, in every phase.

| Phase | What runs here | Example |
|---|---|---|
| 1. Timers | `setTimeout` / `setInterval` callbacks whose time has passed | retry after 100 ms |
| 2. Pending callbacks | some system I/O errors deferred from the last turn | a TCP `ECONNREFUSED` on some OSes |
| 3. Poll | almost all I/O callbacks; the loop **sleeps here** when nothing is due | `fs.readFile` done, socket data |
| 4. Check | `setImmediate` callbacks — always right after poll | "run after this I/O batch" |
| 5. Close | `'close'` events | `socket.on('close')` after `destroy()` |

How to read this table: go from top to bottom — that is the order of one loop turn. Most of your callbacks run in poll. Timers and `setImmediate` get their own phases. In simple words: the loop visits five counters in the same order, again and again.

**How poll decides to sleep.** If `setImmediate` callbacks are waiting, poll does not block — it moves to check. If timers are due soon, poll sleeps only until the nearest timer. If nothing is scheduled at all (no timers, no sockets, no handles), the loop exits and the process ends.

### One turn of the loop (flow)

```mermaid
sequenceDiagram
  participant JS as Main JS thread
  participant L as libuv loop
  participant OS as OS epoll or kqueue
  JS->>L: 1. Script ends, drain nextTick then Promises
  L->>L: 2. Timers phase runs due setTimeout callbacks
  L->>OS: 3. Poll asks the OS which sockets are ready
  OS-->>L: 4. Socket 42 readable, file read done
  L->>JS: 5. Run each I/O callback, microtasks after each
  L->>JS: 6. Check phase runs setImmediate callbacks
  L->>JS: 7. Close phase runs close events, back to step 2
```

1. Your top-level script is one big callback; its microtasks drain first.
2. Timers whose delay has passed run now.
3. Poll asks the OS (epoll on Linux, kqueue on macOS) what is ready, and may sleep.
4. The OS answers with ready handles.
5. Each I/O callback runs; `nextTick` then Promises drain after each one.
6. `setImmediate` callbacks run.
7. Close events run, then the loop turns again.

### The four "run later" APIs compared

| API | Queue | Runs when | Use it for |
|---|---|---|---|
| `process.nextTick(fn)` | nextTick queue | right after the current callback, before Promises | emit an event after the constructor returns |
| `Promise.then` / after `await` | Promise microtask queue | after nextTick queue is empty | normal async code |
| `setImmediate(fn)` | check phase | after the current poll phase | yield to I/O, split big work |
| `setTimeout(fn, 0)` | timers phase | next timers phase after ≥ 1 ms | a real delay |

**Rule of thumb:** sync → nextTick → Promise → (timers ⇄ check depending on where you are). `setTimeout(fn, 0)` is really 1 ms; Node clamps 0 to 1.

### Watch it move — Puzzle 1 (main script, CommonJS)

```js
console.log('A sync');
setTimeout(() => console.log('E timeout'), 0);
setImmediate(() => console.log('F immediate'));
Promise.resolve().then(() => console.log('D promise'));
process.nextTick(() => console.log('C nextTick'));
console.log('B sync');
```

| Step | Running now | nextTick queue | Promise queue | Timers / Check |
|---|---|---|---|---|
| 1 | log `A sync` | — | — | — |
| 2 | `setTimeout` schedules E | — | — | timers: E (due at +1 ms) |
| 3 | `setImmediate` schedules F | — | — | timers: E · check: F |
| 4 | `.then` queues D | — | D | timers: E · check: F |
| 5 | `nextTick` queues C | C | D | timers: E · check: F |
| 6 | log `B sync`; script ends | C | D | timers: E · check: F |
| 7 | drain nextTick → log C | — | D | timers: E · check: F |
| 8 | drain Promises → log D | — | — | timers: E · check: F |
| 9 | loop starts; timers phase: is E due? | — | — | if ≥ 1 ms passed: run E, else skip |
| 10 | poll (nothing), check → log F | — | — | E runs now or next turn |

**Output:** `A, B, C, D`, then `E, F` **or** `F, E`. Why not fixed? At step 9 the loop checks if 1 ms has passed since step 2. On a fast machine it may not have, so timers is empty and check runs F first. That depends on machine speed, so the order is not guaranteed.

In simple words: sync first, then the two urgent queues, then the loop. In the main script, the timer may or may not be ready when the loop starts.

### Watch it move — Puzzle 2 (inside an I/O callback)

```js
require('node:fs').readFile(__filename, () => {
  setTimeout(() => console.log('timeout'), 0);
  setImmediate(() => console.log('immediate'));
  Promise.resolve().then(() => console.log('promise'));
  process.nextTick(() => console.log('tick'));
});
```

| Step | Phase | Running now | Queues after this step |
|---|---|---|---|
| 1 | main script | `readFile` starts (pool thread) | — |
| 2 | poll | file is read, callback starts | — |
| 3 | poll | schedules timeout, immediate, promise, tick | timers: timeout · check: immediate · P: promise · T: tick |
| 4 | poll | callback ends → drain nextTick → log `tick` | timers: timeout · check: immediate · P: promise |
| 5 | poll | drain Promises → log `promise` | timers: timeout · check: immediate |
| 6 | check | log `immediate` | timers: timeout |
| 7 | close → timers (next turn) | log `timeout` | — |

**Output — always:** `tick, promise, immediate, timeout`. We are already in poll; check comes right after poll, and timers comes only on the next turn. This exact order is asserted in the drill file `nodejs/02-nodejs-coding-and-output-traps.js` (test 1).

In simple words: inside an I/O callback we are already at poll, and check is the very next stop. Timers must wait for the next round.

### Variants interviewers add

**Variant A — `async`/`await` (CommonJS):**

```js
const log = console.log;
async function f() { log('2 f start'); await null; log('5 after await'); }
log('1 sync');
f();
process.nextTick(() => log('4 tick'));
Promise.resolve().then(() => log('6 then'));
log('3 sync');
```

**What this code does, line by line:**
1. `f` is declared; nothing runs yet.
2. `1 sync` prints.
3. `f()` runs **synchronously** until its first `await`, so `2 f start` prints now.
4. `await null` pauses `f` and queues "the rest of `f`" as a Promise job.
5. `nextTick` queues `4 tick`; `.then` queues `6 then` **after** the `await` job (FIFO).
6. `3 sync` prints; the script ends.
7. nextTick drains → `4 tick`; then Promises in order → `5 after await`, `6 then`.

**Output (verified on Node 24):** `1, 2, 3, 4, 5, 6`. The trap: people think `await` runs "later than `.then`". It runs in queue order — whoever was queued first.

**Variant B — the same code in an `.mjs` file:** output becomes `1, 2, 3, 5, 6, 4`. An ES module's top-level code runs inside a Promise job. So the Promise queue is already being drained, and it finishes before Node gets to the nextTick queue.

**Variant C — microtasks between timers:**

```js
setTimeout(() => {
  console.log('t1');
  Promise.resolve().then(() => console.log('p1'));
  process.nextTick(() => console.log('n1'));
}, 0);
setTimeout(() => console.log('t2'), 0);
```

Output: `t1, n1, p1, t2`. Since Node 11, microtasks drain after **each** timer callback (same as browsers). Before Node 11 it printed `t1, t2, n1, p1` — an old blog answer you may still hear.

**Worked example — why one thread is enough for I/O.** Each payment request needs ~2 ms of JS (parse, validate, build SQL) and ~200 ms of waiting for Postgres. The CPU work is 2 ms, so one thread can do about 1000 ms ÷ 2 ms = 500 requests per second. The 200 ms wait costs no thread at all — 500 req/s × 0.2 s = ~100 requests are "in flight" at any moment, each just an open socket.

**Code walkthrough — yield to the loop while doing big work:**

```js
// Mark 50,000 ledger rows as reconciled without freezing the API
async function reconcileAll(rows) {
  const BATCH = 1000;
  for (let i = 0; i < rows.length; i += BATCH) {
    for (const row of rows.slice(i, i + BATCH)) reconcile(row); // sync work
    await new Promise((resolve) => setImmediate(resolve));      // yield
  }
}
```

**What this code does, line by line:**
1. `BATCH = 1000`: we do 1,000 rows at a time — small enough to take only a few ms.
2. The outer loop walks the array in steps of 1,000.
3. The inner loop does the real sync work for one batch.
4. `await new Promise(resolve => setImmediate(resolve))` pauses until the **check** phase. Poll runs first, so waiting HTTP requests get served between batches.
5. Why `setImmediate` and not `process.nextTick`? nextTick would run before I/O again — the API would still freeze.

**Real use cases:**
- **Fintech payments API:** mostly waiting on Postgres and the bank gateway — ideal for Node. A PDF statement generator in the same process is not (see C3).
- **From my projects:** the TELUS 70+ language translation REST APIs (Next.js + Node.js) are I/O-heavy — mostly network waits to translation engines — exactly what this model is good at.

**Product & business lens:**
- *Feature:* a Zerodha-style order status API or a Swiggy-style live order tracker — thousands of open, mostly idle connections.
- *Metric it moves:* requests per pod → fewer pods → lower cloud bill at the same p99.
- *Cost of getting it wrong:* one recursive `nextTick` or a sync loop freezes every user on the pod, not just one.

**Where it breaks:**
- **Recursive `process.nextTick` or Promise chains** → the loop never reaches poll; I/O starves. *Detect:* event-loop lag spikes, requests hang, CPU at 100%. *Fix:* yield with `setImmediate`.
- **Assuming `setTimeout(0)` vs `setImmediate` order in main code** → flaky tests. *Fix:* use `setImmediate` when you mean "after I/O".
- **Long sync work in a callback** → every phase waits (C3).

> **Quick check:**
> 1. Name the five event loop phases in order.
> 2. True or false: a Promise `.then` runs before a `process.nextTick` callback in a CommonJS file — why?
> 3. A bug keeps calling `process.nextTick` recursively. What happens to incoming HTTP requests?

> **Answers:** 1. Timers, pending callbacks, poll, check, close — the loop visits them in this fixed order on every turn. 2. False — in CommonJS the nextTick queue drains first, then Promises; only in `.mjs` top-level code can Promises win, because module code itself runs inside a Promise job. 3. They starve — the nextTick queue never becomes empty, so the loop never reaches poll and no socket is read.

> **Predict the output:** what prints, and is the order fixed?
```js
setImmediate(() => console.log('I'));
process.nextTick(() => console.log('N'));
(async () => { console.log('S'); await 0; console.log('A'); })();
```
> **Answers:** `S, N, A, I` — always. `S` is sync inside the async function; nextTick beats the Promise job (CommonJS); `setImmediate` waits for the check phase.

> **Explain it back:** "After every callback, Node drains the ___ queue, then the ___ queue. Inside an I/O callback, `setImmediate` beats `setTimeout` because ___ comes right after poll."

> **Answers:** nextTick; Promise; the check phase.

> **Fun fact:** the Node.js docs admit the naming is confusing — `process.nextTick()` fires sooner than `setImmediate()`; "the names should be swapped", but that would break too much code.

## C2. libuv thread pool vs OS async I/O
`★★★ Must-know`

> **Think first:** 50 customers log in at once; your login API hashes with `crypto.scrypt`. p99 jumps, but CPU is half idle. What is queueing?

> **30-second version:** network sockets are watched by the OS for free (epoll/kqueue) — no thread per request. Work the OS cannot do asynchronously (files, `dns.lookup`, crypto, zlib) goes to a **pool of 4 threads**. The fifth job waits.

**What it is.** libuv has two ways to wait. **OS async I/O:** for sockets, it asks the OS to notify it when data is ready. **Thread pool:** for work without a good non-blocking OS API, it runs a blocking call on one of 4 background threads (default).

**Why it exists.** File system calls and heavy built-ins (hashing, compression) block a thread. libuv hides that on background threads, so your main thread never blocks. Without the pool, `fs.readFile` would freeze the whole server.

**Picture it:** a bank branch.

| Analogy part | Real part |
|---|---|
| Token display board serving hundreds | OS epoll watching thousands of sockets |
| Only 4 cash counters | libuv pool, 4 threads |
| 5th cash customer waiting | 5th `scrypt` / `fs` / `zlib` job queued |
| Opening more counters | `UV_THREADPOOL_SIZE=8` |

In simple words: waiting for sockets is free, but only four helpers do file, DNS, crypto and zip work.

```mermaid
flowchart TD
  JS["Main JS thread"] --> NET["HTTP, Postgres, Redis sockets"]
  NET --> OS["OS epoll or kqueue - no extra thread"]
  JS --> Q["Pool work queue"]
  Q --> T1["Thread 1"]
  Q --> T2["Thread 2"]
  Q --> T3["Thread 3"]
  Q --> T4["Thread 4"]
  T1 --> W["fs, dns.lookup, crypto pbkdf2 and scrypt, zlib"]
```

*What to notice:* sockets never touch the pool. Only the four threads limit `fs`, `dns.lookup`, async crypto and zlib.

```mermaid
sequenceDiagram
  participant H as Route handler
  participant L as libuv loop
  participant P as Pool thread
  participant DB as Postgres socket
  H->>L: 1. crypto.scrypt for the password
  L->>P: 2. Queue job, a free thread runs it
  H->>DB: 3. Meanwhile other requests query Postgres
  DB-->>L: 4. OS says socket readable, no thread used
  P-->>L: 5. Hash done, result posted to the loop
  L->>H: 6. Poll phase runs the scrypt callback
```

1. The handler asks for a hash; JS continues at once.
2. libuv queues the job; if all 4 threads are busy, it waits.
3. Other requests keep running on the main thread.
4. Postgres replies arrive through the OS — no pool thread.
5. The pool thread finishes and posts a completion.
6. The loop runs your callback in the poll phase.

| Uses the pool | Does NOT use the pool |
|---|---|
| async `fs.*` (readFile, stat, write) | TCP/HTTP sockets, DB and Redis drivers |
| `dns.lookup` (used by `http.get('host')`) | `dns.resolve*` (talks to DNS over the network) |
| async `crypto`: pbkdf2, scrypt, randomBytes | sync crypto (runs on the main thread — worse) |
| async `zlib`: gzip, deflate | `fetch` / undici sockets |

How to read this table: everything in the left column shares the same 4 threads, so a slow file read can delay a password hash. The right column never touches the pool. A slow database is a different problem from a busy pool.

**Watch it move — 8 hashes on 4 threads:**

| Time | Threads busy | Queue | Done |
|---|---|---|---|
| 0 ms | 1, 2, 3, 4 | 5, 6, 7, 8 | — |
| ~30 ms | 5, 6, 7, 8 | — | 1–4 |
| ~60 ms | — | — | 1–8 |

How to read this table: each row is one "wave". Jobs 5–8 wait in the queue until a thread is free. So their time doubles, even if the machine has spare CPU cores.

**Worked example (measured, one laptop run, Node 24).** The code below ran 8 `pbkdf2` hashes. With the default pool: hashes 1–4 finished at ~24–31 ms, hashes 5–8 at ~51–66 ms — two waves. With `UV_THREADPOOL_SIZE=8`: all 8 finished at ~25–35 ms — one wave. Scale it up: 50 logins × 30 ms on 4 threads = 13 waves ≈ 390 ms for the last user. On 8 threads with 8 vCPU it is 7 waves ≈ 210 ms.

**Code walkthrough:**

```js
// Run: node pool.js   then: UV_THREADPOOL_SIZE=8 node pool.js
const crypto = require('node:crypto');
const start = Date.now();
for (let i = 1; i <= 8; i++) {
  crypto.pbkdf2('pw', 'salt', 300_000, 32, 'sha256', () => {
    console.log(`hash ${i} done at ${Date.now() - start} ms`);
  });
}
```

**What this code does, line by line:**
1. The comment shows both runs — the env var must be set **before** Node starts.
2. `start` records the time so we can see waves.
3. The loop starts 8 async hashes at once; each call returns immediately.
4. `pbkdf2` with 300,000 iterations takes ~25–30 ms of CPU on one thread.
5. The callback logs when each hash finishes. Two clear groups of times = pool queueing.

**Tuning.** `UV_THREADPOOL_SIZE=16 node server.js` (max 1024). Set it as an env var before start. Raise it only when profiling shows pool queueing, and match it to the pod's vCPU — more threads than cores just fight for CPU.

**Real use cases:**
- **Bank login service:** 50 concurrent `scrypt` logins queue on 4 threads; p99 jumps while CPU is half idle. Fix: pool 8–16 on a pod with enough vCPU, or a separate auth service.
- **From my projects:** when a Node API is slow, I first separate "waiting on network" from "waiting on the pool" — the fixes are completely different.

**Product & business lens:**
- *Feature:* a bank or UPI app login at 10 am salary-day peak; a KYC service gzipping documents.
- *Metric:* login p99 and success rate during peaks.
- *Cost of getting it wrong:* adding pods (money) when one env var would fix it — or the reverse.

**Where it breaks:**
- **Pool starvation by slow `fs` on a network disk** → unrelated `dns.lookup` calls wait too. *Detect:* HTTP client latency rises when file work rises. *Fix:* bigger pool or move file work out.
- **Using `*Sync` crypto/zlib in handlers** → blocks the main thread instead (C3).
- **Setting `process.env.UV_THREADPOOL_SIZE` in code after first pool use** → ignored.

> **Quick check:**
> 1. Name two things that use the libuv pool and one that does not.
> 2. True or false: a Postgres query holds a pool thread while it waits — why?
> 3. A KYC service gzips 200 files at once with async `zlib` and slows down. First thing to check?

> **Answers:** 1. Pool: async `fs`, `dns.lookup`, `scrypt`/`pbkdf2`, `zlib`; not: TCP/HTTP/DB sockets — the pool is only for work the OS cannot do asynchronously. 2. False — the socket is watched by OS epoll, so waiting costs no thread; only the host's first `dns.lookup` uses the pool. 3. Pool queueing — 200 gzip jobs share only 4 threads, so measure first, then raise `UV_THREADPOOL_SIZE` as an env var matched to vCPUs.

> **Explain it back:** "Sockets are watched by the ___, so they need no thread. Files, `dns.lookup`, crypto and zlib run on a pool of ___ threads, tuned with ___."

> **Answers:** OS (epoll/kqueue); 4; `UV_THREADPOOL_SIZE`.

## C3. Blocking the loop and scaling across cores
`★★★ Must-know`

> **Think first:** an AI upload API parses a 30 MB PDF inside the request, and Kubernetes keeps restarting the pod. Why would a *busy* pod get killed?

> **30-second version:** the loop is **blocked** when one piece of sync JS runs long — nothing else runs, not even health checks. Measure it as **event-loop lag**. Move CPU work to `worker_threads`; scale cores with more pods (or `cluster` on a VM).

**What it is.** **Blocking** = one synchronous function holds the main thread. **Event-loop lag** = how late a timer fires versus when it was due. It is the best single health signal for Node.

**Why it matters.** While blocked, Node cannot accept requests or answer `/healthz`. Kubernetes sees failed probes and may kill a pod that is only busy. Without measuring lag, you see "random timeouts" with no clue.

**Picture it:** a Tatkal counter at a railway station with one clerk.

| Analogy part | Real part |
|---|---|
| One clerk | The main JS thread |
| One confused passenger for 10 minutes | A 2 s `JSON.parse` or bad regex |
| The whole queue gets nothing | Every request and health check waits |
| A back office for big cases | `worker_threads` or a worker service |
| More counters in more stations | More pods |

In simple words: one long job at the only counter stops the whole queue.

```mermaid
flowchart TD
  Q1{"CPU-heavy task in a request?"} -->|"yes"| W["worker_threads pool or a queue-fed worker service"]
  Q1 -->|"no"| Q2{"Running on Kubernetes or ECS?"}
  Q2 -->|"yes"| P["One Node process per container, scale pods with HPA"]
  Q2 -->|"no"| CL["cluster module or PM2 on the VM"]
  Q1 -->|"runs an external program"| CP["child_process spawn, for example ffmpeg"]
```

*What to notice:* "more cores" and "CPU work" are different problems with different answers.

```mermaid
sequenceDiagram
  participant K as Kubelet probe
  participant N as Node main thread
  participant U as Other users
  U->>N: 1. Upload 30 MB PDF, parse starts, 4 s sync
  K->>N: 2. GET /healthz at t=1 s
  U->>N: 3. 200 other requests arrive
  Note over N: 4. Loop blocked, nothing is read from sockets
  K->>K: 5. Probe times out after 1 s, 3 failures
  K->>N: 6. Restart container, in-flight work lost
```

1. One request starts a long sync parse.
2. The probe arrives but its socket is not read.
3. Other users queue behind it.
4. The loop cannot reach the poll phase.
5. The probe times out; after the failure threshold the pod is unhealthy.
6. Kubernetes restarts it — the busy pod dies, users see 502s.

**Common blockers:** `JSON.parse`/`JSON.stringify` on huge bodies, catastrophic-backtracking regex, `readFileSync`/`pbkdf2Sync` in handlers, big array loops, image/PDF work.

**Detect:** `perf_hooks.monitorEventLoopDelay()` → export p99 lag as a metric (alert above ~100 ms); `performance.eventLoopUtilization()` shows how busy the loop is; CPU profile with `node --cpu-prof` or `clinic flame` finds the hot function.

| Option | What it is | Use when |
|---|---|---|
| `worker_threads` | real threads, own V8 isolate, talk by messages | CPU work inside a service: PDF text, image resize, chunking |
| `cluster` | N forked processes sharing one port | a plain VM with many cores |
| `child_process` | run another program | ffmpeg, a Python script, git |
| more pods | K8s replicas, HPA | the default way to use more cores on K8s |

How to read this table: pick by the problem, not by habit. CPU work inside a request → `worker_threads`. More cores → more pods (or `cluster` on a VM). Another program → `child_process`.

**Worked example.** p99 lag is 8 ms normally. A tenant uploads a 30 MB PDF; parsing takes ~4 s sync. Lag p99 jumps to ~4,000 ms. Liveness probe: `timeoutSeconds: 1`, `failureThreshold: 3`, `periodSeconds: 10` → if the pod stays blocked across three probe periods it is restarted. With a worker pool, lag stays ~8 ms and only the uploader waits 4 s.

**Code walkthrough — measure lag and export it:**

```js
const { monitorEventLoopDelay } = require('node:perf_hooks');
const lag = monitorEventLoopDelay({ resolution: 20 }); // sample every 20 ms
lag.enable();
setInterval(() => {
  const p99ms = lag.percentile(99) / 1e6;               // nanoseconds → ms
  metrics.gauge('nodejs.eventloop.lag.p99', p99ms);
  if (p99ms > 100) logger.warn({ p99ms }, 'event loop lag high');
  lag.reset();
}, 10_000).unref();
```

**What this code does, line by line:**
1. Import the built-in histogram from `perf_hooks`.
2. Create it; libuv samples how late a 20 ms timer fires.
3. `enable()` starts sampling.
4. Every 10 s we read the histogram.
5. Values are in nanoseconds; divide by 1,000,000 for ms.
6. Send p99 to Datadog / Prometheus (`metrics` is your client).
7. Log a warning above 100 ms — that is when users start to feel it.
8. `reset()` so each window is fresh.
9. `unref()` so this timer never keeps the process alive at shutdown.

**Real use cases:**
- **AI document upload:** the 30 MB PDF parsed inline → health checks time out → pod restarts. Fix: a worker pool (Piscina) or a queue-fed worker service.
- **From my projects:** for the Alkami SDK images on K8s ephemeral environments, the rule is one Node process per container — scale by pods, never `cluster` inside a pod.

**Product & business lens:**
- *Feature:* loan-app document upload, Flipkart-sale invoice PDFs, AI summarisation of statements.
- *Metric:* p99 latency of *all* endpoints, pod restart count, error budget.
- *Cost of getting it wrong:* one heavy tenant takes down every tenant on the pod — a noisy-neighbour outage.

**Where it breaks:**
- **Regex on user input** (ReDoS — regular-expression denial of service) → 2 s per bad input. *Detect:* CPU profile shows `RegExp`. *Fix:* safe regex, input length cap.
- **Strict liveness probe** → busy pods restart in a loop. *Fix:* lenient liveness; readiness handles traffic.
- **`cluster` inside a pod** → CPU limits, probes and logs get confusing. *Fix:* one process per pod.

> **Quick check:**
> 1. What is event loop lag, and above roughly what p99 would you alert?
> 2. True or false: on Kubernetes, run `cluster` with 4 workers inside each pod — why?
> 3. A regex on user input takes 2 s for some inputs. What happens to every other request?

> **Answers:** 1. How late a timer fires compared to when it was due; alert above ~100 ms, because users start to feel delays there. 2. False — one Node process per container keeps CPU limits, probes and logs simple; scale with more pods (HPA). 3. They all wait, because the regex runs on the only JS thread; fix the regex and cap input length, or move the work to a worker.

> **Spot the bug:** the API freezes for every user when one user hits this route.
```js
app.post('/export', (req, res) => {
  const all = JSON.parse(fs.readFileSync('/data/ledger.json', 'utf8')); // 300 MB
  res.json(all.filter((r) => r.tenant === req.user.tenant));
});
```
> **Answers:** two blockers — `readFileSync` and a 300 MB `JSON.parse`, both on the main thread. Fix: store ledger rows in a DB and stream a filtered query (C4), or move parsing to a worker.

> **Explain it back:** "Event-loop lag measures ___. For CPU work inside a service I use ___; to use more cores on Kubernetes I add ___."

> **Answers:** how late a timer fires vs when it was due; `worker_threads`; more pods (one Node process per pod).

## C4. Streams and backpressure
`★★★ Must-know`

> **Think first:** you must export 5 lakh bank transactions as CSV from a pod with a 512 MB limit. Would you build one big array first?

> **30-second version:** a **stream** moves data in small chunks so memory stays flat. **Backpressure** is the "slow down" signal: when the consumer's buffer reaches `highWaterMark`, `write()` returns `false` and the producer pauses until `'drain'`. Use `pipeline()` — it does backpressure **and** error cleanup.

**What it is.** Four types: **Readable** (source, e.g. file), **Writable** (sink, e.g. HTTP response), **Duplex** (both, e.g. TCP socket), **Transform** (changes data, e.g. gzip). Each stream has an internal buffer. **highWaterMark** is the buffer size at which it says "full".

**Why it exists.** `fs.readFile` on a 4 GB file needs 4 GB of RAM → the pod is OOMKilled. Streaming keeps only a few chunks in memory. Without backpressure, a fast reader still fills RAM when the writer (DB, slow client) is slower.

**Picture it:** a tanker filling an overhead tank.

| Analogy part | Real part |
|---|---|
| Tanker pumping water | Readable producing chunks |
| Overhead tank | Writable's internal buffer |
| "Full" mark on the tank | `highWaterMark` (64 KiB for byte streams by default) |
| Float valve closes | `write()` returns `false` → producer pauses |
| Taps drain the tank, valve opens | `'drain'` event → producer resumes |

In simple words: fill the tank only up to the mark, then wait until people use some water.

```mermaid
flowchart LR
  S["Readable - S3 or file, own buffer"] --> T["Transform - parse CSV, own buffers"]
  T --> W["Writable - Postgres batch, own buffer"]
  W -.->|"buffer full - write returns false - pause"| T
  T -.->|"pause upstream too"| S
  W -.->|"drain - resume"| T
```

*What to notice:* the "slow down" signal flows **backwards**, stage by stage, so the slowest stage sets the speed.

```mermaid
sequenceDiagram
  participant R as Readable file
  participant P as pipeline
  participant W as Writable DB sink
  R->>P: 1. Chunk 16 KiB
  P->>W: 2. write chunk, buffer 16 of 64 KiB, true
  P->>W: 3. Chunks 2 to 4, buffer reaches 64 KiB, false
  P->>R: 4. pause, stop reading from disk
  W->>W: 5. DB inserts finish, buffer empties
  W-->>P: 6. drain event
  P->>R: 7. resume reading
```

1. The reader produces a chunk.
2. `write()` returns `true` while the buffer is below the mark.
3. At the mark, `write()` returns `false`.
4. The producer pauses — no more disk reads.
5. The slow sink catches up.
6. `'drain'` fires when its buffer is empty.
7. Reading resumes. Memory never grows past ~one buffer per stage.

**Watch it move — buffer fill level (measured, Node 24).** Writable with `highWaterMark` 64 KiB, each chunk 16 KiB, sink takes 10 ms per chunk:

| Write # | Buffered | Fill level | `write()` returns | Producer does |
|---|---|---|---|---|
| 1 | 16 KiB | `■□□□` 25% | `true` | keep writing |
| 2 | 32 KiB | `■■□□` 50% | `true` | keep writing |
| 3 | 48 KiB | `■■■□` 75% | `true` | keep writing |
| 4 | 64 KiB | `■■■■` 100% | `false` | **pause**, wait for `'drain'` |
| 5 (if ignored) | 80 KiB | `■■■■■` 125% | `false` | RAM grows — the bug |
| after ~40 ms | 0 KiB | `□□□□` 0% | — | `'drain'` → resume |

The rule in Node's source: after adding a chunk, `write()` returns `buffered < highWaterMark`. 64 < 64 is false, so write #4 already says "stop". `highWaterMark` is a hint, not a hard cap — a producer that ignores `false` can still push (row 5).

In simple words: `false` means "stop now", and `'drain'` means "you can start again". Respect both and memory stays small.

**Worked example.** 5 lakh rows × ~200 bytes = ~100 MB of CSV. Array approach: rows (~250 MB as JS objects) + CSV string (~100 MB) → over a 512 MB limit with Node's own memory. Stream approach: a Postgres cursor reads 1,000 rows at a time, a transform makes CSV, the HTTP response sends it. Memory stays at tens of MB, and the first byte reaches the user in milliseconds, not after the whole build.

**Code walkthrough — `pipeline` explained:**

```js
import { pipeline } from 'node:stream/promises';
import { createReadStream, createWriteStream } from 'node:fs';
import { createGzip } from 'node:zlib';

export async function gzipLog(src) {
  await pipeline(
    createReadStream(src),            // Readable: 64 KiB chunks from disk
    createGzip(),                     // Transform: compresses each chunk
    createWriteStream(`${src}.gz`),   // Writable: file on disk
  );
  return `${src}.gz`;
}
```

**What this code does, line by line:**
1. Import the **promise** version of `pipeline` so we can `await` it.
2. File read and write streams.
3. Gzip is a Transform stream (runs on the libuv pool — C2).
4. `gzipLog` takes a path and returns the gzip path.
5. `pipeline(...)` connects the stages left to right.
6. The read stream reads 64 KiB at a time, never the whole file.
7. Gzip compresses each chunk; if its output buffer is full, it stops asking for input.
8. The write stream writes to disk; `false` from it pauses everything upstream.
9. If **any** stage errors (disk full, bad file), `pipeline` destroys **all** stages and the `await` rejects — no leaked file handles.
10. Memory stays flat for 10 MB or 10 GB.

**Manual backpressure (when you write in a loop):**

```js
import { once } from 'node:events';
for await (const row of cursor) {
  if (!out.write(toCsv(row))) await once(out, 'drain'); // respect the buffer
}
out.end();
```

**What this code does, line by line:**
1. `once(emitter, 'drain')` returns a Promise that resolves on the next `'drain'`.
2. `for await` pulls rows from a DB cursor one by one.
3. If `write()` says "full", we stop pulling rows until the buffer empties.
4. `end()` flushes and closes. (Errors still need handling — `pipeline` is simpler.)

**Real use cases:**
- **Bank statement export:** 5 lakh transactions as CSV — Postgres cursor → CSV transform → HTTP response, no 500 MB array.
- **Log ingest:** a 4 GB NDJSON log from S3 → parse each line → batch-insert into Postgres; memory stays flat. **From my projects:** ADEPT does production log triage; logs are large, so streaming them (not reading whole files) is the natural fit.

**Product & business lens:**
- *Feature:* "Download all transactions" in a banking app, GST invoice exports, Flipkart seller reports.
- *Metric:* export success rate, time-to-first-byte, pod memory size (cost).
- *Cost of getting it wrong:* OOMKilled pods at month-end when exports peak — the worst time.

**Where it breaks:**
- **Ignoring `write()`'s return value** → RAM grows → OOM. *Detect:* RSS climbs during exports. *Fix:* `pipeline` or `await once(out, 'drain')`.
- **`.pipe()` without error handling** → if the destination fails, the source is not destroyed → leaked file descriptors. *Fix:* `pipeline`.
- **Huge `highWaterMark`** (e.g. 100 MB) → you lose the memory benefit.

> **Quick check:**
> 1. Name the four stream types with one example each.
> 2. True or false: `.pipe()` closes every stage when one stage fails — why?
> 3. Postgres inserts are slower than the S3 read in your stream. What keeps RAM flat?

> **Answers:** 1. Readable (file), Writable (HTTP response), Duplex (TCP socket), Transform (gzip) — every stream job is a chain of these. 2. False — when one stage fails, `.pipe()` does not destroy the others, so file handles leak; `pipeline()` destroys all stages. 3. Backpressure: `write()` returns false at `highWaterMark`, so reading pauses until `'drain'` and memory stays at about one buffer per stage.

> **Spot the bug:** this CSV export works on test data but gets OOMKilled in prod.
```js
import { createWriteStream } from 'node:fs';
const out = createWriteStream('txns.csv');
for await (const row of fetchRows()) {   // 5 lakh rows from a Postgres cursor
  out.write(toCsv(row));
}
out.end();
```
> **Answers:** `write()`'s `false` is ignored — no backpressure, so rows pile up in RAM when the disk is slower; errors also leak the stream. Fix: `await pipeline(Readable.from(fetchRows()), csvTransform, out)` (or `if (!out.write(x)) await once(out, 'drain')`).

> **Explain it back:** "When the buffer reaches ___, `write()` returns ___ and the producer waits for ___. I use ___ because it also destroys every stage on error."

> **Answers:** `highWaterMark`; `false`; the `'drain'` event; `pipeline()`.

> **Real interview moment:** mid-size digital-engineering firms (Nagarro, Persistent-style loops) ask: "stream a 5 GB CSV into Postgres without running out of memory." Follow-up: "what if the DB is slower than the file read?" — your backpressure answer.

## C5. Errors and the Express pipeline
`★★★ Must-know`

> **Think first:** a Postgres timeout and an `undefined is not a function` both hit your bank API. Should you handle them the same way?

> **30-second version:** **operational errors** (DB timeout, bad input) are expected — handle them and return a clean status. **Programmer errors** (bugs) — log, exit, let Kubernetes restart. In Express, every error must reach `next(err)` and one 4-argument error handler registered last.

**What it is.** Express is a chain of middleware functions `(req, res, next)`. Calling `next()` moves to the next one. Calling `next(err)` skips to the first **error middleware** `(err, req, res, next)`.

**Why it exists.** After an unknown bug, process state may be corrupt (half-updated cache, held lock). A clean restart is safer than serving on. Without one central handler, each route formats errors differently and stack traces leak to clients.

**Picture it:** a red signal vs a derailment on Indian Railways.

| Analogy part | Real part |
|---|---|
| Red signal — wait, then go | Operational error — retry, timeout, 4xx/503 |
| Derailment — stop the train, call the crew | Programmer error — exit, orchestrator restarts |
| Station master's control room | Central error middleware |
| Every train reports to control | Every error goes through `next(err)` |

In simple words: expected problems get a clear answer; bugs stop the process so a clean one can start.

```mermaid
flowchart LR
  R["Request"] --> H["helmet, body limit"] --> ID["request id, logger"]
  ID --> RL["Rate limit"] --> AU["Auth"] --> V["Zod validation"] --> RT["Route handler"]
  RT --> NF["404 handler"]
  RT -->|"throw or next err"| EH["Error handler, 4 args, last"]
  AU -->|"next err"| EH
```

*What to notice:* cheap checks first (limits, rate limit), expensive ones later; the error handler sits at the end and catches from any stage.

```mermaid
sequenceDiagram
  participant C as Client
  participant M as Middleware chain
  participant H as Async route handler
  participant DB as Postgres
  participant E as Error handler
  C->>M: 1. POST /transfer
  M->>H: 2. next, auth and validation passed
  H->>DB: 3. await insert
  DB-->>H: 4. Rejects with timeout
  H->>E: 5. asyncHandler calls next err
  E-->>C: 6. 503 with code and request id, no stack
```

1. Request enters the chain.
2. Each middleware calls `next()`.
3. The handler awaits the DB.
4. The Promise rejects.
5. In Express 4, a wrapper is needed to call `next(err)`; Express 5 does it for you.
6. One place builds the safe JSON response.

**Express 4 vs 5.** In Express 4, a rejected Promise in an `async` handler is **not** caught — the request hangs and you get an `unhandledRejection`. Express 5 (stable since late 2024) forwards rejections to `next(err)` automatically.

**Worked example — mapping errors:**

| Error | Type | Status | Client sees |
|---|---|---|---|
| Zod fails on `amount: -5` | operational | 400 | `{ code: 'VALIDATION', reqId }` |
| Account not found | operational | 404 | `{ code: 'NOT_FOUND', reqId }` |
| Duplicate idempotency key | operational | 409 | `{ code: 'CONFLICT', reqId }` |
| Postgres timeout after 2 s | operational | 503 | `{ code: 'UPSTREAM_TIMEOUT', reqId }` |
| `TypeError` in our code | programmer | 500 | `{ code: 'INTERNAL', reqId }` + alert |

How to read this table: the first four rows are expected (operational) errors. The client gets a clear code it can act on. Only the last row is a bug. The client sees a plain 500, and we get an alert with the full stack in our logs.

**Code walkthrough:**

```js
class AppError extends Error {
  constructor(code, status, message) {
    super(message);
    this.code = code;
    this.status = status;
  }
}
// ...all routes above...
app.use((req, res) => res.status(404).json({ code: 'NOT_FOUND', reqId: req.id }));
app.use((err, req, res, _next) => {
  const known = err instanceof AppError;
  req.log.error({ err, reqId: req.id }, 'request failed');
  res.status(known ? err.status : 500)
    .json({ code: known ? err.code : 'INTERNAL', reqId: req.id });
});
process.on('unhandledRejection', (e) => { logger.fatal(e); process.exit(1); });
process.on('uncaughtException', (e) => { logger.fatal(e); process.exit(1); });
```

**What this code does, line by line:**
1. `AppError` is our typed operational error with a `code` and HTTP `status`.
2. `super(message)` keeps the normal `Error` stack and message.
3. Lines 4–5 attach the code and status.
4. The 404 handler runs only if no route answered.
5. The error middleware has **4 arguments** — that is how Express knows it is an error handler.
6. `known` separates our operational errors from unknown bugs.
7. Log the full error with the request id (server side only).
8. Respond with a safe status and code — never the stack trace.
9. `unhandledRejection`: since Node 15 the default is to crash; we log and exit 1 explicitly.
10. `uncaughtException`: log, then exit — never continue after an unknown bug.

**Real use cases:**
- **Bank API:** maps `ValidationError → 400`, `NotFound → 404`, `Conflict → 409`, else 500 — with request id, never the stack trace.
- **From my projects:** for REST platforms like the TELUS translation APIs, this is the pattern to describe — typed errors for upstream failures, one central handler.

**Product & business lens:**
- *Feature:* a UPI-style "payment failed — try again" screen needs a stable error `code`, not a stack trace.
- *Metric:* support tickets per 1,000 failures (clear codes cut them), MTTR via request ids.
- *Cost of getting it wrong:* hung requests in Express 4, leaked internals (a security finding), or silent corruption from catching bugs.

**Where it breaks:**
- **Async handler without wrapper on Express 4** → request hangs until client timeout. *Fix:* `asyncHandler` (Q25) or Express 5.
- **Error middleware with 3 args** → treated as normal middleware, never called for errors.
- **Throw inside `setTimeout` in a route** → outside the request chain → `uncaughtException`.

> **Quick check:**
> 1. Give one operational error and one programmer error.
> 2. True or false: in Express 4, a rejected promise in an async handler reaches the error middleware by itself — why?
> 3. Your error middleware has 3 arguments and never runs. Why?

> **Answers:** 1. Operational: DB timeout or bad input (expected, handle it); programmer: a `TypeError` bug (state may be broken, so exit). 2. False — Express 4 does not watch the Promise an async handler returns, so you need a wrapper or `next(err)`; Express 5 does it for you. 3. Express decides "error handler" by counting arguments — it needs exactly 4 `(err, req, res, next)`.

> **Explain it back:** "Operational errors are ___, so I ___. Programmer errors are ___, so I log and ___."

> **Answers:** expected failures in correct code; handle them (retry, 4xx/503); bugs; exit and let the orchestrator restart.

> **Fun fact:** Express 5 took about ten years to ship — first 5.0 alpha in 2014, stable in late 2024. Its headline feature is exactly this pain point: rejected promises in handlers now reach the error middleware.

## C6. Memory leaks and heap profiling
`★★☆ Should-know`

> **Think first:** your pods restart every night around 2 am with `OOMKilled`, but traffic is lowest then. What is growing all day?

> **30-second version:** a leak is memory that stays **referenced**, so V8's garbage collector (GC) cannot free it. Confirm the heap keeps rising **after** GC, take 3 heap snapshots, diff them, and follow the **retainers** to the code that holds the objects.

**What it is.** V8 frees an object only when nothing reachable points to it. Reachable means: from a global, a module variable, an active closure, a timer, or a listener. A leak is an object you forgot is still reachable.

**Why it matters.** Leaks appear only after hours of real traffic. Tests pass; production restarts. Without heap snapshots, teams just raise the memory limit and the restart moves to 4 am.

**Picture it:** a kirana ledger where paid entries are never struck off.

| Analogy part | Real part |
|---|---|
| Ledger book | V8 heap |
| Paid entries still listed | Objects still referenced |
| Book grows until it falls off the shelf | Heap grows until OOMKilled |
| Shopkeeper finding who wrote each entry | Retainers view in DevTools |
| Strike off after 30 days | TTL / LRU cap |

In simple words: if nothing ever removes old entries, the book only gets thicker.

```mermaid
flowchart TD
  ROOT["GC roots - globals, module scope, active stack"] --> M["Module-level Map cache"]
  ROOT --> EM["Long-lived EventEmitter"]
  ROOT --> TM["Active setInterval"]
  M --> O1["Request objects, never deleted"]
  EM --> L1["Listener per request, holds closure"]
  TM --> C1["Closure holding a big buffer"]
```

*What to notice:* each leak is a path from a root to an object. Break the path and GC frees it.

```mermaid
flowchart LR
  A["Heap rises after GC"] --> B["Snapshots 1, 2, 3 under load"]
  B --> C["Diff - objects that only grow"] --> D["Retainers - who holds them"]
  D --> E["Fix - LRU or TTL, remove listener, clear timer"]
```

*What to notice:* three snapshots, not one — growth between all three is the leak; a one-time spike is not.

**Usual suspects:** unbounded `Map` cache, listeners added per request (`MaxListenersExceededWarning`), `setInterval` never cleared, closures holding big objects.

**Tools:** `node --inspect` + Chrome DevTools; `v8.writeHeapSnapshot()`; `--heapsnapshot-signal=SIGUSR2`. Set `--max-old-space-size` to ≈ 75% of the container limit so V8 collects harder before the kernel kills the pod.

**Watch it move — snapshot diff:**

| Snapshot | Time | Heap used | `Map` entries |
|---|---|---|---|
| 1 | 10:00 | 180 MB | 40,000 |
| 2 | 10:10 | 195 MB | 55,000 |
| 3 | 10:20 | 210 MB | 70,000 |

Only the `Map` grows in all three — that is the leak.

**Worked example.** A cache keyed by request id (bug — should be tenant id) adds ~1 KB per request. 2 million requests/day × 1 KB ≈ 2 GB per day. On a 1 GB pod it dies after ~12 hours. Keying by tenant (200 tenants) with an LRU cap of 500 keeps it under ~1 MB.

**Code walkthrough — the leak and the fix:**

```js
// LEAK: one entry per request, never removed
const cache = new Map();
app.get('/rates', async (req, res) => {
  cache.set(req.id, await loadRates(req.user.tenant));
  res.json(cache.get(req.id));
});

// FIX: key by tenant, cap size, expire after 60 s
const MAX = 500, TTL = 60_000;
const rates = new Map(); // tenant -> { value, at }
async function getRates(tenant) {
  const hit = rates.get(tenant);
  if (hit && Date.now() - hit.at < TTL) return hit.value;
  const value = await loadRates(tenant);
  rates.delete(tenant);                 // re-insert to move it to the end
  rates.set(tenant, { value, at: Date.now() });
  if (rates.size > MAX) rates.delete(rates.keys().next().value); // oldest
  return value;
}
```

**What this code does, line by line:**
1. The leaky version uses `req.id` — unique per request — as the key. The `Map` is module-level, so it lives forever.
2. Each request adds an entry; nothing removes it.
3. The fix keys by `tenant`, so the number of keys is bounded by tenants.
4. `TTL` makes values expire after 60 s, so rates stay fresh.
5. On a fresh hit, return it.
6. On a miss, load, then `delete` + `set` to move the key to the end (a `Map` keeps insertion order).
7. If over `MAX`, delete the first key — the least recently set. That is a simple LRU.

**Real use cases:**
- **Fintech rates API:** the request-id cache above — snapshot diff showed the `Map` growing; keyed by tenant with an LRU cap.
- **SaaS websocket server:** a `socket.on('message')` listener added on every reconnect to a shared emitter → `MaxListenersExceededWarning`, then OOM.

**Product & business lens:**
- *Feature:* any cache — exchange rates, feature flags, product catalogue for a Flipkart sale.
- *Metric:* pod restart count, memory per pod (cost), p99 during GC.
- *Cost of getting it wrong:* nightly restarts drop in-flight payments; teams double pod memory and the bill.

**Where it breaks:**
- **OOMKilled while heap looks fine** → memory is outside the V8 heap (Buffers, native addons). *Detect:* compare `process.memoryUsage().rss` vs `heapUsed`. *Fix:* check Buffer and stream usage.
- **Snapshot in production** → pauses the process and needs ~2× heap. *Fix:* take it on one pod removed from the load balancer.
- **Unbounded in-memory rate-limit map** (Q26) — same leak, different place.

> **Quick check:**
> 1. Name three usual sources of a Node memory leak.
> 2. True or false: one heap snapshot is enough to find a leak — why?
> 3. `rss` grows to 900 MB but `heapUsed` stays at 200 MB. Where do you look?

> **Answers:** 1. Unbounded Map cache, listeners added per request, timers never cleared (also closures holding big objects) — each keeps a path from a GC root. 2. False — one snapshot cannot show growth; you need 2–3 to see which objects only grow. 3. Outside the V8 heap — Buffers, streams that are not drained, native modules — because RSS counts all process memory, not only the JS heap.

> **Spot the bug:** after a day the logs show `MaxListenersExceededWarning` and memory keeps rising.
```js
const bus = new EventEmitter(); // module level, lives forever
app.get('/events', (req, res) => {
  bus.on('price', (p) => res.write(`data: ${p}\n\n`));
});
```
> **Answers:** a listener is added per request and never removed; each closure holds `res`. Fix: keep a reference and call `bus.off('price', fn)` on `req.on('close')`.

> **Explain it back:** "A leak is memory that is still ___. I confirm growth after ___, take ___ snapshots, and follow the ___ view."

> **Answers:** referenced (reachable); GC; 2–3; retainers.

## C7. Graceful shutdown on SIGTERM in Kubernetes
`★★★ Must-know`

> **Think first:** every rolling deploy of your Alkami SDK pods throws a few 502s. What is the app doing wrong when Kubernetes stops it?

> **30-second version:** Kubernetes sends **SIGTERM**, waits `terminationGracePeriodSeconds` (default 30 s), then **SIGKILL**. In that window: fail readiness, keep serving a few seconds while the load balancer notices, stop accepting, finish in-flight requests, close DB/Redis, exit 0.

**What it is.** A **signal** is an OS message to a process. SIGTERM means "please stop"; SIGKILL means "stopped now" and cannot be caught. Graceful shutdown is the code between them.

**Why it exists.** If Node exits instantly, every request in flight fails — every deploy throws 502s. If it never exits, the kubelet sends SIGKILL at 30 s and the same thing happens, only later.

**Picture it:** a restaurant closing at 11 pm.

| Analogy part | Real part |
|---|---|
| "Closed" board on the door | Readiness probe returns 503 |
| Swiggy app still shows "open" for a few minutes | Load balancer endpoints update asynchronously |
| Seated guests finish their meal | In-flight requests complete |
| Kitchen and gas shut | DB pool and Redis closed |
| Owner locks up at 11:30 no matter what | SIGKILL at the end of the grace period |

In simple words: stop new guests, serve the seated ones, then close.

```mermaid
flowchart TD
  KL["Kubelet"] -->|"SIGTERM"| N["Node process, PID 1"]
  CP["Control plane"] -->|"remove pod from endpoints"| LB["Service and ingress load balancer"]
  LB -->|"traffic stops after a few seconds"| N
  N --> RZ["readyz returns 503"]
  N --> SV["HTTP server - close"]
  N --> DB["Postgres pool and Redis - close"]
  KL -->|"SIGKILL at 30 s"| N
```

*What to notice:* SIGTERM and endpoint removal happen **in parallel**. Traffic can still arrive for a few seconds after SIGTERM.

```mermaid
sequenceDiagram
  participant K as Kubelet
  participant LB as Load balancer
  participant N as Node app
  participant DB as Postgres
  K->>N: 1. t=0 SIGTERM
  N->>N: 2. draining true, readyz 503, keep serving
  LB->>N: 3. t=0 to 5 s late requests still arrive and succeed
  N->>N: 4. t=5 s server.close, close idle keep-alive
  N->>DB: 5. In-flight requests finish their queries
  N->>DB: 6. t=12 s pool end, redis quit
  N->>K: 7. exit 0, long before t=30 s SIGKILL
```

1. The kubelet sends SIGTERM.
2. The app marks itself draining but **keeps serving**.
3. Late requests still succeed while the LB updates.
4. Stop accepting new connections; drop idle sockets.
5. Running requests finish normally.
6. Close pools after the last request.
7. Exit cleanly; SIGKILL never needed.

**Watch it move — the timeline:**

| Time | Kubernetes / LB | Node app | Requests |
|---|---|---|---|
| t = 0 s | SIGTERM sent; endpoint removal starts | `draining = true`, `/readyz` → 503, hard-exit timer set for 25 s | still served |
| t = 0–5 s | ingress and kube-proxy update | waits 5 s, still serving | late arrivals succeed |
| t = 5 s | pod out of all endpoints | `server.close()` + `closeIdleConnections()` | no new connections |
| t = 5–12 s | — | in-flight requests finish | e.g. 40 → 0 |
| t = 12 s | — | `db.end()`, `redis.quit()`, `exit(0)` | — |
| t = 25 s | — | hard-exit timer fires only if stuck → `exit(1)` | stuck ones fail |
| t = 30 s | SIGKILL if still alive | killed | — |

How to read this table: read it row by row, like a clock. The key idea is the gap between t = 0 and t = 5 s. The app already knows it is stopping, but it keeps serving, because the load balancer has not caught up yet. The 25 s hard-exit timer is the safety net before Kubernetes kills the pod at 30 s.

**Code walkthrough:**

```js
let draining = false;
app.get('/readyz', (_req, res) => res.sendStatus(draining ? 503 : 200));
const server = app.listen(3000);

process.on('SIGTERM', async () => {
  draining = true;
  setTimeout(() => process.exit(1), 25_000).unref(); // hard stop before SIGKILL
  await new Promise((r) => setTimeout(r, 5_000));    // let the LB notice
  server.close(async () => {                         // runs when all conns end
    await db.end();
    await redis.quit();
    process.exit(0);
  });
  server.closeIdleConnections();                     // idle keep-alive sockets
});
```

**What this code does, line by line:**
1. `draining` is the one flag the readiness probe reads.
2. `/readyz` returns 503 while draining, so any LB that health-checks stops sending.
3. Keep a reference to the server so we can close it.
4. Listen for SIGTERM (only works if Node is PID 1 or the signal is forwarded).
5. Flip the flag first.
6. Hard-exit timer at 25 s, below the 30 s grace. `unref()` so it does not keep the process alive by itself.
7. Wait 5 s while still serving — endpoint removal is asynchronous.
8. `server.close(cb)` stops accepting; `cb` runs when every connection has ended.
9. Close the DB pool and Redis **after** the last request — not before.
10. Exit 0 — a clean stop.
11. `closeIdleConnections()` drops keep-alive sockets that are idle (Node 18.2+; in Node 19+ `close()` also does this — calling it is harmless and clear).

**Container must deliver the signal.** Run `node` as PID 1 with exec form `CMD ["node","server.js"]`. `npm start` or shell form (`CMD node server.js`) may not forward SIGTERM, so the app never hears it and is killed at 30 s. Or use `tini` as init.

**Real use cases:**
- **Payments pod mid-transfer during a rolling deploy** finishes the transfer instead of dropping it.
- **From my projects:** Alkami SDK K8s ephemeral environments are created and torn down constantly for 3,000+ FI customers — clean SIGTERM handling matters in every container.

**Product & business lens:**
- *Feature:* zero-downtime deploys several times a day — needed for an IRCTC-style booking or UPI-style payment flow.
- *Metric:* 5xx count per deploy (target zero), deploy frequency.
- *Cost of getting it wrong:* teams fear deploying, batch releases grow, and each release becomes riskier.

**Where it breaks:**
- **Exit immediately on SIGTERM** → in-flight requests and late arrivals fail.
- **Closing the DB before `server.close()` finishes** → running queries fail.
- **Failing liveness instead of readiness** → Kubernetes restarts the container instead of draining.

> **Quick check:**
> 1. What does Kubernetes send first, and what after the grace period?
> 2. True or false: fail the liveness probe on SIGTERM so traffic drains — why?
> 3. Deploys always wait the full 30 s, then 502. What do you check first?

> **Answers:** 1. SIGTERM first (the app can handle it), then SIGKILL after `terminationGracePeriodSeconds` (default 30 s), which cannot be caught. 2. False — a failed liveness probe restarts the container; readiness only removes the pod from traffic, which is what draining needs. 3. Check that `node` is PID 1 — `npm start` or shell-form CMD may not forward SIGTERM, so the app never hears it; use exec-form CMD or tini.

> **Spot the bug:** this pod still throws 502s and broken queries on every deploy.
```js
const server = app.listen(3000);
process.on('SIGTERM', async () => {
  await db.end();
  process.exit(0);
});
```
> **Answers:** no drain — it closes the DB under running queries and exits at once. Missing: readiness 503, a ~5 s wait for the LB, `server.close()` + `closeIdleConnections()`, then close pools, plus a hard-exit timer (see the code walkthrough above).

> **Explain it back:** "On SIGTERM I flip ___ to 503, wait a few seconds because ___, then ___, finish in-flight work, close pools and exit before ___."

> **Answers:** readiness; endpoint removal is asynchronous; `server.close()` (and close idle connections); SIGKILL at the end of the grace period.

> **Real interview moment:** GCC and product loops ask "our pods throw 502s during every deploy — why?" The follow-up is "why flip readiness and not liveness?" Answer with the C7 sequence and the PID 1 trap.

## C8. Hardening a Node API: security and performance
`★★☆ Should-know`

> **Think first:** your Express API has auth and HTTPS. A tester sends a 50 MB JSON body and a `__proto__` key. What breaks first?

> **30-second version:** most Node incidents are boring: no body limit, no validation, a per-pod rate limiter, sync code in a hot path. Put cheap gates first: headers and limits → rate limit (Redis) → auth → schema validation → parameterised SQL → safe errors. For speed: measure, then remove sync work, reuse connections, cache, stream.

**What it is.** A set of gates every request passes, plus a short list of performance habits. Module systems (CommonJS vs ESM) are covered in Q15 and Q32.

**Why it exists.** Each missing gate is one known incident type: a huge body blocks the loop (C3), an in-memory limiter allows 10× traffic across 10 pods, string-built SQL is injectable.

**Picture it:** a housing-society gate.

| Analogy part | Real part |
|---|---|
| "No trucks" board at the gate | Body size limit, security headers |
| Entries per hour register | Rate limit with a shared Redis store |
| Guard checks resident ID | Auth (JWT — Q27) |
| Visitor form with fixed fields | Zod schema validation |
| CCTV | Request id + structured logs |

In simple words: check the cheap things at the gate before letting anyone in.

```mermaid
flowchart LR
  IN["Request"] --> H["helmet, 100kb body limit"] --> RL["Rate limit, Redis store"]
  RL --> AU["JWT auth"] --> Z["Zod safeParse"] --> Q["Parameterised SQL"]
  Q --> OUT["Response, no stack trace"]
```

*What to notice:* each gate rejects bad traffic before the next, more expensive, gate.

```mermaid
sequenceDiagram
  participant A as Attacker
  participant G as Gates
  participant DB as Postgres
  A->>G: 1. 50 MB body
  G-->>A: 2. 413 from body limit, no parse
  A->>G: 3. 500 requests per second
  G-->>A: 4. 429 from the Redis rate limit
  A->>G: 5. body with __proto__ and extra keys
  G-->>A: 6. Zod strips unknown keys or returns 400
  A->>G: 7. name containing a quote and SQL
  G->>DB: 8. Sent as a parameter, never as SQL text
```

1–2. The limit rejects before `JSON.parse` runs — no loop block.
3–4. Shared Redis counters work across all pods.
5–6. Schema validation keeps only known fields.
7–8. Parameterised queries make injection text harmless.

**Security checklist:** `helmet()`; `express.json({ limit: '100kb' })`; `zod` on body/query/params; rate limit with a **Redis store** (in-memory is per pod — 10 pods = 10× the limit, Q26); parameterised queries; `npm audit`/Snyk in CI; secrets from a secrets manager, not the image; block `__proto__` keys in any deep merge (see [GCC guide](../staff-architect-forge/01-market-playbook/03-tcs-wipro-infosys-midsize-gcc-guide.md), Scenario B).

| Performance habit | Why it helps |
|---|---|
| No sync APIs on the hot path | keeps event-loop lag low (C3) |
| Keep-alive connections (built-in `fetch` pools by default) | skips a TCP + TLS handshake per call |
| Right-sized DB pool + PgBouncer | Postgres slows with too many connections |
| Redis cache for hot reads | removes repeated DB work |
| `pino` for logs | cheap JSON logging |
| TLS and compression at the load balancer | frees Node's CPU for your code |

How to read this table: these are in rough order of how often they fix a real slow API. Measure first (Q20). Then apply the habit that matches the slow part of the trace.

**Worked example.** A transfer API receives `{ to: '9876543210ab', paise: 50000, isAdmin: true }`. Zod schema allows `to` (12 chars) and `paise` (positive int). Result: `isAdmin` is stripped, the request continues with only two fields. A body of `{ paise: -5 }` gets 400 with the issue list.

**Code walkthrough:**

```js
import express from 'express';
import helmet from 'helmet';
import { z } from 'zod';
const app = express();
app.use(helmet());
app.use(express.json({ limit: '100kb' }));
const Transfer = z.object({
  to: z.string().length(12),
  paise: z.number().int().positive(),
});
app.post('/transfer', async (req, res) => {
  const r = Transfer.safeParse(req.body);       // unknown keys stripped
  if (!r.success) return res.status(400).json({ errors: r.error.issues });
  await db.query('INSERT INTO transfers(to_acct, paise) VALUES ($1, $2)',
    [r.data.to, r.data.paise]);                 // values sent separately
  res.status(201).end();
});
```

**What this code does, line by line:**
1–3. Import Express, helmet (sets safe HTTP headers) and Zod.
4. Create the app.
5. `helmet()` adds headers like `X-Content-Type-Options` and a basic CSP.
6. Body parser with a 100 KB cap → bigger bodies get 413 before parsing.
7–10. The schema: exactly 12-char account, positive integer paise (money in paise, never floats).
11. The route.
12. `safeParse` returns `{ success, data | error }` instead of throwing; unknown keys are stripped by default.
13. 400 with the issue list on failure.
14–15. `$1, $2` placeholders — the DB driver sends values separately, so SQL injection is impossible here.
16. 201 Created.

**Real use cases:**
- **GCC banking API audit:** missing body limit and per-pod limiter were the top two findings; both are one-line fixes.
- **From my projects:** Zod (schemas and guardrails) is part of my core stack — the same library validates API bodies and LLM tool inputs.

**Product & business lens:**
- *Feature:* public APIs for partners (UPI-style PSP integrations, open banking).
- *Metric:* security findings in audits, p99 latency, cost per million requests.
- *Cost of getting it wrong:* a data leak or outage; in BFSI, regulator attention.

**Where it breaks:**
- **In-memory rate limit on many pods** → limit × pods. *Fix:* Redis store.
- **Validation after auth only on some routes** → one forgotten route is the hole. *Fix:* schema middleware per router.
- **Bigger DB pool to "go faster"** → Postgres slows past a point. *Fix:* PgBouncer.

> **Quick check:**
> 1. Name the gate order from request to DB.
> 2. True or false: an in-memory rate limiter of 100 req/min on 10 pods limits a user to 100 req/min — why?
> 3. Why must the body limit come before `JSON.parse`?

> **Answers:** 1. helmet + body limit → rate limit → auth → validation → parameterised SQL → safe error — cheapest checks first. 2. False — each pod counts on its own, so 10 pods allow up to 1,000; a shared Redis store gives one counter. 3. `JSON.parse` of a huge body runs on the main thread and blocks every user, so the size check must happen before parsing (C3).

> **Explain it back:** "I put ___ gates first. Rate limits need a ___ store because in-memory counters are ___."

> **Answers:** cheap; shared Redis; per pod.

> **Draw from memory:** one Node process in production. Must show: main JS thread, event loop with its phases, OS async sockets, libuv 4-thread pool, worker_threads, streams with backpressure, SIGTERM graceful shutdown. Check against the big-picture diagram at the top of this chapter and the C1 phase diagram.

---

# Part B — Interview questions

## Q1. Is Node.js really single-threaded?
`★★★ Must-know` · `Asked ~80/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**What the interviewer is testing:** do you know the difference between "my JS runs on one thread" and "the process has one thread"? Can you say what that means for CPU work?

**Detailed explanation:**
1. **Your JavaScript** runs on one main thread with one call stack. Two callbacks never run at the same time.
2. **Network I/O** (HTTP, Postgres, Redis) is handed to the OS (epoll/kqueue). No thread waits per socket.
3. **libuv's pool** (4 threads by default) runs file system work, `dns.lookup`, async crypto and zlib.
4. **V8** has its own helper threads for garbage collection and compiling.
5. So the process has several threads, but your code sees one. That is why Node is great for I/O-heavy APIs and bad at CPU-heavy work on the main thread.

```mermaid
flowchart LR
  M["Main thread - your JS"] --> OS["OS epoll - sockets"]
  M --> P["libuv pool - 4 threads"]
  M --> V["V8 GC and compiler threads"]
  M --> W["Optional worker_threads"]
```

**Worked example:** run `node server.js`, then look at the process threads (`top -H -p <pid>` on Linux). You typically see around 7–11 threads: 1 main, 4 pool, plus V8 platform/GC threads. A request that does `JSON.parse` of 50 MB blocks only the main thread — but that is the one that matters, so all users wait.

**Common wrong answers / traps:**
- *"Node is multi-threaded, so CPU work is fine."* Wrong — your JS still runs on one thread; use `worker_threads` or a separate service.
- *"Every DB query uses a pool thread."* Wrong — sockets use the OS; only `dns.lookup` of the host may use the pool.
- *"Node is purely one thread."* Wrong — the pool and V8 threads exist.

> **Say it in the interview (60–90 sec):** "My code runs on one main thread, but Node isn't one thread overall. Network I/O goes to the OS through epoll or kqueue, so thousands of sockets cost no threads. File system, dns.lookup, crypto and zlib go to a libuv pool of 4 threads by default, and V8 has its own GC threads. That's why Node handles thousands of I/O-bound connections well, but one CPU-heavy function blocks everybody. For CPU work I use worker_threads or a separate service. On the TELUS translation APIs, the work was mostly network waits, which is exactly where this model shines."

## Q2. Explain the event loop phases.
`★★★ Must-know` · `Asked ~88/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**What the interviewer is testing:** can you name the phases in order, say what runs in each, and explain where microtasks fit? Do you know where the loop waits and how it can starve?

**Detailed explanation:**
1. **Timers** — run `setTimeout`/`setInterval` callbacks whose delay has passed.
2. **Pending callbacks** — some system-level I/O errors deferred from the previous turn.
3. (**idle/prepare** — internal to libuv.)
4. **Poll** — ask the OS for ready I/O and run those callbacks. If nothing else is scheduled, the loop **waits here** until I/O arrives or the nearest timer is due.
5. **Check** — run `setImmediate` callbacks.
6. **Close callbacks** — `'close'` events such as a destroyed socket.
7. **Microtasks are not a phase.** After every single callback, Node drains `process.nextTick`, then the Promise queue. If those queues refill themselves forever, the loop never moves on — I/O starvation.

The full phase diagram and a one-turn sequence diagram are in C1. Browser comparison: [JS core C1](../JS/01-js-core-closures-this-prototypes-qna.md#C1).

**Worked example:** one turn with real work:

| Phase | What runs |
|---|---|
| timers | a 100 ms retry timer that is now due |
| poll | 3 Postgres replies → 3 callbacks, each followed by microtasks |
| check | one `setImmediate` used to yield in a batch job |
| close | a client socket that disconnected |

If a handler does `function again() { process.nextTick(again); }`, the poll phase never comes back: no new requests are read.

**Common wrong answers / traps:**
- *"Microtasks run once per loop turn."* Wrong in Node 11+ — after every callback.
- *"The loop waits in timers."* Wrong — it waits in poll.
- *"setImmediate runs before nextTick."* Wrong — nextTick runs right after the current callback.

> **Say it in the interview (60–90 sec):** "libuv runs the loop in phases: timers run due setTimeout and setInterval callbacks, pending callbacks handle a few deferred system errors, poll runs I/O callbacks and is where the loop waits for new I/O, check runs setImmediate, and close runs close events. Microtasks aren't a phase — after every callback Node drains the nextTick queue, then Promise microtasks. That's why recursive nextTick can starve I/O completely: the loop never gets back to poll. In practice I use setImmediate to yield inside long batch work so requests get served between batches."

## Q3. Output order: nextTick, Promise, setTimeout, setImmediate?
`★★★ Must-know` · `Asked ~85/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**What the interviewer is testing:** can you trace queues step by step, and do you know the two "it depends" cases — main script vs I/O callback, and CommonJS vs ESM?

**Detailed explanation:**
1. Sync code runs first, top to bottom.
2. When the current callback (the script) ends, the **nextTick** queue drains.
3. Then the **Promise** queue drains (including code after `await`).
4. Then the loop starts. `setTimeout(fn, 0)` is really 1 ms. In the **main script**, whether 1 ms has passed when the timers phase starts depends on machine speed — so timeout vs immediate is **not fixed**.
5. **Inside an I/O callback** you are in poll; check (setImmediate) comes next, timers only next turn — so immediate **always** wins.
6. In an **ES module**, top-level code runs inside a Promise job, so Promise callbacks can run **before** nextTick.

**Worked example (both puzzles, step tables in C1):**

| Code location | Output |
|---|---|
| CommonJS main script | `A, B, C(tick), D(promise)`, then E/F in either order |
| Inside `fs.readFile` callback | `tick, promise, immediate, timeout` — always |
| Same main code in `.mjs` | promise can print **before** tick |
| `await` + `.then` + nextTick (CommonJS) | sync, tick, after-await, then (queue order) |

How to read this table: the same four APIs give different orders depending on where the code runs. Two questions change the answer: "Are we inside an I/O callback?" and "Is this file CommonJS or ESM?".

**Common wrong answers / traps:**
- *"setTimeout 0 always runs before setImmediate."* Only sometimes in main code; never inside I/O.
- *"`setTimeout(fn, 0)` is 0 ms."* It is clamped to 1 ms.
- *"await is slower than `.then`."* Both are Promise jobs; FIFO order decides.

> **Say it in the interview (60–90 sec):** "Sync logs first, then the nextTick queue, then Promise microtasks, including code after await. setTimeout 0 versus setImmediate in the main module isn't deterministic: setTimeout 0 is really 1 ms, and whether that has passed when the loop reaches the timers phase depends on the machine. Inside an fs callback, setImmediate always wins, because check comes right after poll and timers only on the next turn. One more trap: in an ES module, Promise callbacks can run before nextTick, because module code itself runs as a microtask."

## Q4. How do you handle async errors in Express?
`★★★ Must-know` · `Asked ~80/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**What the interviewer is testing:** do you know the Express 4 async gap, how errors reach a central handler, and how to keep responses safe?

**Detailed explanation:**
1. Define **typed errors** (`AppError` with `code` and `status`) for expected failures.
2. Every error must reach `next(err)`. In **Express 4**, an `async` handler that rejects is not caught — wrap it (`asyncHandler`, Q25) or use try/catch + `next(err)`. **Express 5** catches rejections automatically.
3. Register **one** error middleware with **4 arguments** `(err, req, res, next)` **after** all routes and the 404 handler.
4. It logs the full error with the request id and returns a safe JSON body — no stack traces.
5. Errors thrown in callbacks outside the request chain (e.g. inside `setTimeout`) never reach Express — they become `uncaughtException`.

**Worked example:**

```js
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

app.get('/acct/:id', asyncHandler(async (req, res) => {
  const acct = await repo.find(req.params.id);       // may reject: DB timeout
  if (!acct) throw new AppError('NOT_FOUND', 404, 'no account');
  res.json(acct);
}));
```

**What this code does, line by line:**
1–2. `asyncHandler` runs the handler and sends any rejection to `next` (this exact function is tested in the drill file).
4. The route is wrapped.
5. A DB timeout rejects → `.catch(next)` → error middleware → 503/500.
6. A thrown `AppError` inside an async function is also a rejection → 404 via the handler.
7. Success path.

**Common wrong answers / traps:**
- *"A try/catch around `app.get` catches it."* No — the rejection happens later, asynchronously.
- *"Error handler with 3 args."* Treated as normal middleware; never called for errors.
- *"Send `err.stack` to help the client."* Leaks internals — a security finding.

> **Say it in the interview (60–90 sec):** "I throw typed errors like NotFound or Validation with a status and code. In Express 4 I wrap async handlers with a small asyncHandler so rejections reach next(err); Express 5 does that automatically. One central 4-argument error handler, registered after all routes and the 404, logs the full error with the request id and returns a safe JSON error — code and request id, never a stack trace. Errors thrown outside the request chain, like inside a setTimeout, go to uncaughtException, where I log and exit."

## Q5. What is the libuv thread pool and what uses it?
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU · US`

**What the interviewer is testing:** precise knowledge of what is and is not on the pool, and how you would diagnose and tune it.

**Detailed explanation:**
1. libuv keeps a pool of **4 threads** by default for blocking work with no good async OS API.
2. On the pool: async `fs.*`, `dns.lookup` (so `http.get('api.bank.com')` uses it once for the lookup), async `crypto` (pbkdf2, scrypt, randomBytes), async `zlib`.
3. Not on the pool: TCP/HTTP sockets, DB and Redis drivers, `dns.resolve*` — the OS notifies libuv.
4. A 5th pool job waits in a queue. Symptom: latency jumps while CPU is not full.
5. Tune with `UV_THREADPOOL_SIZE` (max 1024) as an env var before start, matched to vCPUs.

**Worked example:** measured in C2 — 8 `pbkdf2` hashes finish in two waves (~30 ms, ~60 ms) on 4 threads and one wave (~30 ms) on 8. 50 logins × 30 ms on 4 threads ≈ 13 waves ≈ 390 ms for the last user.

**Common wrong answers / traps:**
- *"A Postgres query uses the pool."* No — a TCP socket; only the initial `dns.lookup` of the host.
- *"Set `process.env.UV_THREADPOOL_SIZE` anywhere in code."* Only works before the first pool use; prefer the env var.
- *"Set it to 128 to be safe."* More threads than cores just compete for CPU.

> **Say it in the interview (60–90 sec):** "Sockets don't use the pool — the OS notifies libuv. The pool is for things without a non-blocking OS API: file system, dns.lookup, pbkdf2, scrypt and zlib. It has 4 threads by default. If my login API hashes with scrypt at high concurrency, requests queue behind those 4 threads and p99 jumps while CPU is half idle. I measure first, then set UV_THREADPOOL_SIZE as an env var, matched to the pod's vCPU, or move hashing to its own service."

## Q6. What blocks the event loop and how do you detect it?
`★★★ Must-know` · `Asked ~78/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**What the interviewer is testing:** can you name real blockers, measure them in production, and fix them without guessing?

**Detailed explanation:**
1. **Blockers** = long synchronous JS: `JSON.parse` of huge bodies, catastrophic-backtracking regex, `readFileSync`/`pbkdf2Sync` in handlers, big loops, image/PDF work.
2. **Effect**: every request and health check waits; Kubernetes may restart a busy pod.
3. **Detect**: export p99 event-loop delay from `monitorEventLoopDelay()`; alert above ~100 ms. `performance.eventLoopUtilization()` shows how busy the loop is.
4. **Find**: a CPU profile (`node --cpu-prof` or `clinic flame`) shows the hot function.
5. **Fix**: stream instead of parse-all, cap input size, safe regex, chunk work with `setImmediate`, or move CPU work to `worker_threads`.

**Worked example:** normal lag p99 = 8 ms. One 30 MB PDF parse takes ~4 s → lag p99 ≈ 4,000 ms and every endpoint's p99 jumps. The lag-monitor code is in C3. After moving parsing to a worker pool, lag returns to ~8 ms and only the uploader waits.

**Common wrong answers / traps:**
- *"Use `async` and it won't block."* `async` does not move CPU work off the thread.
- *"Liveness should fail when lag is high."* That restarts a busy, healthy pod; keep liveness lenient.
- *"Chunk a big loop with `process.nextTick`."* nextTick runs before I/O — use `setImmediate`.

> **Say it in the interview (60–90 sec):** "Anything sync and long blocks it — JSON.parse of a 50 MB body, a backtracking regex, readFileSync in a handler. I export p99 event loop delay from monitorEventLoopDelay to Datadog and alert above about 100 ms. When it fires, a CPU profile with --cpu-prof or clinic flame shows the hot function. I fix it by streaming, capping input sizes, chunking with setImmediate, or moving it to a worker. And I keep liveness probes lenient so Kubernetes doesn't kill a pod that's just busy."

## Q7. worker_threads vs cluster vs child_process vs more pods?
`★★★ Must-know` · `Asked ~75/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**What the interviewer is testing:** can you match the tool to the problem — CPU work, multiple cores, external programs, scale on Kubernetes?

**Detailed explanation:**

| Tool | What it is | Memory | Best for |
|---|---|---|---|
| `worker_threads` | thread with its own V8 isolate in the same process | messages copied; `SharedArrayBuffer` to share | CPU work: PDF parse, image resize |
| `cluster` | N forked Node processes sharing one port | fully separate | many cores on a plain VM |
| `child_process` | run another program | separate | ffmpeg, Python, git |
| more pods | K8s replicas + HPA | separate | default scale-out on K8s |

How to read this table: the first three rows run inside one machine. The last row adds machines. On Kubernetes, the last row is the default way to use more CPU.

1. `worker_threads` keep the main loop free while CPU work runs in parallel. Starting one costs a new isolate, so use a pool (e.g. Piscina).
2. `cluster` lets the primary process share a port among workers.
3. `child_process`: `spawn` streams output, `exec` buffers it (size limit), `fork` is spawn for Node scripts with an IPC channel.
4. On Kubernetes: one Node process per container; scale pods. Limits, probes and logs stay simple.

**Worked example:** the demo code is Q30. A `/fib/40` route takes ~0.6 s of CPU on a laptop. On the main thread, `/health` waits ~0.6 s. In a worker, `/health` answers in ~1 ms while the worker computes.

**Common wrong answers / traps:**
- *"Workers share variables."* No — messages are copied (structured clone); only `SharedArrayBuffer` is shared.
- *"cluster inside each pod for more speed."* Duplicates what pods already do and confuses CPU limits.
- *"`exec` for a big output."* It buffers; use `spawn` and stream.

> **Say it in the interview (60–90 sec):** "worker_threads give real threads with their own V8 isolate, for CPU work like PDF parsing — I use a pool so I don't pay startup per request. cluster forks processes sharing a port — useful on a bare VM. child_process runs external commands like ffmpeg; spawn streams output, exec buffers it, fork adds IPC for Node scripts. On Kubernetes I run one Node process per container and scale pods with HPA, because limits, probes and logs stay simple. That's the rule I follow for containerised Node services like the Alkami SDK images."

## Q8. What are streams? Name the types.
`★★★ Must-know` · `Asked ~72/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU · US`

**What the interviewer is testing:** basic stream vocabulary and whether you know where streams appear in normal code.

**Detailed explanation:**
1. A stream processes data **piece by piece** with a small internal buffer, so memory stays flat.
2. **Readable** — a source you read from: file, S3 object, HTTP request (`req`).
3. **Writable** — a sink you write to: file, HTTP response (`res`), DB batch writer.
4. **Duplex** — both, independent sides: TCP socket.
5. **Transform** — a Duplex whose output is computed from input: gzip, CSV parser, encryption.
6. **Object mode** — streams of JS objects instead of bytes; `highWaterMark` then counts objects (default 16).
7. Express's `req` and `res` are themselves streams — so you can `pipeline(fileStream, res)`.

**Worked example:**

| Task | Stream types |
|---|---|
| Upload to disk | `req` (Readable) → file (Writable) — Q29 |
| Gzip a log | file (Readable) → gzip (Transform) → file (Writable) — C4 |
| NDJSON to DB | file → line parser (Transform, object mode) → DB sink (Writable) — Q28 |

How to read this table: almost every real stream job is a chain. One Readable, zero or more Transforms, one Writable — joined with `pipeline()`.

**Common wrong answers / traps:**
- *"Streams are only for files."* Sockets, HTTP, zlib, crypto — all streams.
- *"Duplex and Transform are the same."* A Duplex's two sides are independent; a Transform's output depends on input.

> **Say it in the interview (60–90 sec):** "Streams process data piece by piece so memory stays flat. Readable is a source like a file or S3 object, Writable a sink like an HTTP response, Duplex both — like a TCP socket — and Transform changes data on the way, like gzip or a CSV parser. Object mode carries JS objects, so a line parser can emit one record at a time. Express's req and res are themselves streams, so I can pipe a database cursor straight into a response instead of building a big array."

## Q9. What is backpressure? Why `pipeline` over `.pipe()`?
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**What the interviewer is testing:** do you understand the `write()`→`false`→`'drain'` contract, and the error-cleanup gap in `.pipe()`?

**Detailed explanation:**
1. Each Writable has a buffer. After adding a chunk, `write()` returns `buffered < highWaterMark`.
2. `false` means "I am full — stop". The producer must pause until `'drain'`.
3. If the producer ignores `false`, data piles up in RAM → OOM. That is the classic bug.
4. `.pipe()` does pause/resume for you, **but** if the destination errors it does not destroy the source (and vice versa) → leaked file handles, hung requests.
5. `pipeline()` (from `node:stream/promises`) handles backpressure, forwards the first error, destroys **every** stage, and can be awaited.

**Worked example:** the fill table in C4: 16 KiB chunks into a 64 KiB buffer → writes 1–3 return `true`, write 4 returns `false` → pause → `'drain'` after the sink catches up → resume. With a 10 ms sink and a fast disk, memory stays near 64 KiB per stage for a 5 GB file.

**Common wrong answers / traps:**
- *"Ignore `write()`'s return value — Node buffers it."* It does, in RAM, without limit → OOM.
- *"`.pipe()` is fine in production."* Only with manual error handling on every stage.
- *"2 GB upload through Node."* Usually don't proxy; use S3 presigned multipart ([AWS C6](../aws/01-aws-saa-and-microservices-qna.md#C6)).

> **Say it in the interview (60–90 sec):** "Backpressure is the slow consumer telling the fast producer to wait. When write returns false the buffer has crossed highWaterMark, so the producer pauses until the drain event. pipe does that, but if the destination errors it doesn't destroy the source, so handles leak. pipeline from stream/promises handles backpressure, errors and cleanup of every stage, and I can await it. That's how I'd stream a 5 GB CSV into Postgres with flat memory, even when the database is slower than the disk."

## Q10. unhandledRejection, uncaughtException — and operational vs programmer errors?
`★★★ Must-know` · `Asked ~65/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU · US`

**What the interviewer is testing:** your crash philosophy — do you understand why continuing after a bug is dangerous?

**Detailed explanation:**
1. **Operational errors**: expected failures in correct code — DB timeout, bad input, partner 500. Handle: retry (only idempotent calls, with backoff and jitter), time out, return 4xx/503.
2. **Programmer errors**: bugs — `TypeError`, wrong argument. You cannot know what state is now broken.
3. `unhandledRejection`: a Promise rejected with no handler. Since Node 15 the default is to **crash** — keep it.
4. `uncaughtException`: a throw nobody caught. Log it, flush logs, `process.exit(1)`.
5. Kubernetes restarts the pod; replicas keep serving. Restart alerts tell you to fix the bug.

```mermaid
flowchart LR
  E["Error"] --> Q{"Expected in correct code?"}
  Q -->|"yes"| OP["Handle - retry, timeout, 4xx or 503"]
  Q -->|"no, a bug"| PR["Log, flush, exit 1"]
  PR --> K["K8s restarts a clean process"]
```

**Worked example:** a bug leaves a Redis lock held and a cache half-updated before throwing. If you swallow the exception, every later transfer for that account waits on the lock or reads bad cache — silent corruption. If you exit, the lock's TTL expires, a fresh pod starts clean, and an alert fires.

**Common wrong answers / traps:**
- *"Catch everything and continue to avoid downtime."* You trade a visible crash for silent corruption; replicas give uptime.
- *"Retry every error."* Only operational, idempotent ones.

> **Say it in the interview (60–90 sec):** "A DB timeout or bad input is operational — I retry if it's idempotent, time out, or return a 4xx. A TypeError is a programmer bug — I don't try to recover. Since Node 15 an unhandled rejection crashes the process by default and I keep that; my handlers only log, flush and exit 1. Continuing after an uncaught exception risks half-updated state, like a held lock. Kubernetes restarts the pod, other replicas serve, and the restart alert tells me to fix the bug."

## Q11. How do you find and fix a memory leak?
`★★★ Must-know` · `Asked ~72/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**What the interviewer is testing:** a calm, repeatable method — not "I increased the memory".

**Detailed explanation:**
1. **Confirm**: is heap-used rising **after** GC, over hours? A spike is not a leak.
2. **Snapshot**: take 3 heap snapshots a few minutes apart under traffic (`v8.writeHeapSnapshot()` or `--heapsnapshot-signal=SIGUSR2`).
3. **Diff**: in Chrome DevTools, compare — which object types only grow?
4. **Retainers**: follow who holds them — usually a module-level `Map`, an emitter, or a timer.
5. **Fix**: LRU/TTL cap, remove listeners, clear intervals; verify the heap flattens.
6. **Guard**: `--max-old-space-size` ≈ 75% of container limit; alert on heap growth.

**Worked example:** C6 — request-id keyed cache, 1 KB/request × 2 M/day ≈ 2 GB/day. Snapshot diff: `Map` entries 40k → 55k → 70k. Fix: key by tenant + LRU of 500 → under ~1 MB.

**Common wrong answers / traps:**
- *"Snapshot the busy prod pod."* Pauses it and needs ~2× heap; take one pod out of the load balancer first.
- *"OOMKilled below the heap limit — so not a leak."* RSS also includes Buffers and native memory outside V8's heap.
- *"Just raise the limit."* Moves the crash later.

> **Say it in the interview (60–90 sec):** "First I confirm heap-used keeps rising after GC, not just a spike. Then I take three heap snapshots a few minutes apart under traffic, on a pod I've taken out of the load balancer, and compare. Objects that only grow, and their retainer chain, point to the leak — usually an unbounded Map cache, listeners added per request, or a timer never cleared. I fix it with an LRU or TTL, or by removing listeners, and confirm the heap graph goes flat."

## Q12. How do you shut down a Node service gracefully in Kubernetes?
`★★★ Must-know` · `Asked ~72/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**What the interviewer is testing:** the exact sequence, why each step exists, and the PID 1 trap.

**Detailed explanation:**
1. Kubernetes sends **SIGTERM**, waits `terminationGracePeriodSeconds` (default 30 s), then **SIGKILL**.
2. At the same moment it starts removing the pod from Service endpoints — asynchronously, so traffic still arrives for a few seconds.
3. The app: flip **readiness** to 503, keep serving ~5 s (or a `preStop` sleep), then `server.close()` + `closeIdleConnections()`.
4. Wait for in-flight requests and jobs; then close Postgres and Redis; exit 0.
5. A hard-exit timer (e.g. 25 s) guarantees exit before SIGKILL.
6. Node must receive the signal: exec-form `CMD ["node","server.js"]` (Node as PID 1) or `tini`.

**Worked example:** the t=0 → t=30 s timeline table and code are in C7: SIGTERM at 0 s, serving until 5 s, close at 5 s, 40 in-flight requests done by 12 s, pools closed, exit 0 at ~12 s. SIGKILL at 30 s is never needed.

**Common wrong answers / traps:**
- *"Fail liveness."* That restarts the container; readiness only removes traffic.
- *"Exit right after SIGTERM."* In-flight and late requests fail.
- *"Deploys always take 30 s, then 502s."* `npm start` or shell-form CMD swallowed SIGTERM.

> **Say it in the interview (60–90 sec):** "Kubernetes sends SIGTERM and gives 30 seconds by default before SIGKILL. Endpoint removal happens in parallel and is asynchronous, so my handler flips readiness to 503 but keeps serving for about five seconds. Then it calls server.close and closes idle keep-alive sockets, lets in-flight requests and jobs finish, closes Postgres and Redis, and exits 0. A hard timer forces exit before the deadline. And I run node as PID 1 with exec-form CMD so it actually receives SIGTERM — in the Alkami SDK ephemeral environments, pods come and go constantly, so this matters in every container."

## Q13. What is the right Express middleware order?
`★★★ Must-know` · `Asked ~60/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU · US`

**What the interviewer is testing:** do you understand that order = cost and security, not style?

**Detailed explanation:**
1. Middleware runs in **registration order**.
2. **Headers and limits** (helmet, CORS, body size) first — rejecting bad requests is cheapest here.
3. **Request id + logger** — so every later log line and error has the id.
4. **Rate limit** — per IP before auth, so attackers cannot burn the auth service; per user/tenant after auth.
5. **Auth** → **validation** (Zod) → **routes**.
6. **404 handler**, then the **error handler** (4 args) last.

The pipeline diagram is in C5.

**Worked example:** 10,000 requests/s of junk from one IP. With rate limit before auth: 9,900 rejected with 429 in microseconds, 100 reach JWT verification. With rate limit after auth: all 10,000 run signature checks — CPU burns and real users slow down.

**Common wrong answers / traps:**
- *"Rate limit before or after auth?"* Both: per-IP before, per-user/tenant after.
- *"Error handler first."* It must be last, or it never sees route errors.
- *"Logger after routes."* Errors then lack request ids.

> **Say it in the interview (60–90 sec):** "Middleware runs in registration order, so I order by cost. helmet, CORS and body limits first so bad requests are cheap to reject; then request id and logging so everything after has an id; per-IP rate limiting before auth so attackers can't burn my auth service, and per-user limits after it; then auth, Zod validation and routes. Last come the 404 handler and the central 4-argument error handler."

## Q14. How do you secure a Node.js / Express API?
`★★★ Must-know` · `Asked ~74/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**What the interviewer is testing:** a layered checklist with reasons, not a list of package names.

**Detailed explanation:**
1. **Transport and headers:** HTTPS at the LB; `helmet()` for safe headers.
2. **Size limits:** body limit (e.g. 100 KB) so huge JSON never blocks the loop.
3. **Rate limiting** with a shared **Redis** store (Q26) — in-memory is per pod.
4. **AuthN** (JWT verify with fixed algorithm, issuer, audience — Q27) and **AuthZ** on every route (role/tenant checks).
5. **Validation:** Zod on body, query, params; unknown keys stripped.
6. **Injection:** parameterised SQL; no string-built queries; guard deep merges against `__proto__` (prototype pollution).
7. **Secrets** from AWS Secrets Manager or Vault, never in the image or repo.
8. **Supply chain:** `npm audit`/Snyk in CI, lockfiles, minimal images.
9. **Errors:** no stack traces to clients (C5).

**Worked example:** the gate sequence in C8 — 50 MB body → 413; 500 req/s → 429; `__proto__` and extra keys → stripped or 400; `'; DROP TABLE` in a name → just a string parameter.

**Common wrong answers / traps:**
- *"JWT means we are secure."* AuthZ per route and tenant checks still needed.
- *"Why Redis for rate limits?"* In-memory counters are per pod. Algorithm design → [Rate limiter & API gateway](../staff-architect-forge/05-month4-staff-system-design/05-distributed-rate-limiter-and-api-gateway.md).

> **Say it in the interview (60–90 sec):** "I think in layers. helmet headers and body limits first. A rate limiter with a Redis store so it works across pods. JWT verification with a fixed algorithm, issuer and audience, plus authorisation on every route and tenant. Strict Zod schemas on every input, parameterised SQL, and a guard against prototype pollution in any deep merge. Secrets come from AWS Secrets Manager, not the image, and npm audit or Snyk runs in CI. Errors return a code and request id, never a stack trace."

## Q15. CommonJS vs ES Modules?
`★★★ Must-know` · `Asked ~62/100 (est.)` · `India: Service · Mid-product` · `Also: EU · US`

**What the interviewer is testing:** loading model differences, interop, and practical migration traps.

**Detailed explanation:**

| | CommonJS (CJS) | ES Modules (ESM) |
|---|---|---|
| Syntax | `require`, `module.exports` | `import`, `export` |
| Loading | synchronous, at runtime | static graph, loaded asynchronously |
| Exports | a value copied out (an object you can mutate) | live bindings |
| Extras | `__dirname`, `__filename` | top-level `await`, `import.meta.dirname` |
| Tree-shaking | hard | easy for bundlers (static) |

How to read this table: the big difference is *when* loading happens. CommonJS loads at runtime, one `require` at a time. ESM builds a static graph before any code runs. Most other rows follow from that.

1. A file is ESM if it ends in `.mjs` or the nearest `package.json` has `"type": "module"`.
2. CJS wraps each file in a function (Q32) and caches it by resolved path.
3. ESM can import CJS. CJS can use `import()` (async), and `require()` of a synchronous ES module works unflagged in Node 22.12+ and 20.19+ *(as of Dec 2026)*.
4. Event-loop effect: ESM top-level code runs inside a Promise job, which changes nextTick vs Promise order (C1 Variant B).

**Worked example:** migrating a service to ESM — replace `__dirname` with `import.meta.dirname`, add `.js` extensions to relative imports (ESM does not guess extensions), and replace `require('./config.json')` with `import cfg from './config.json' with { type: 'json' }` (or read the file).

**Common wrong answers / traps:**
- *"Is `require` cached?"* Yes, by resolved path (Q32).
- *"ESM imports without extensions work."* Not in Node's ESM resolver.
- *"Mixing is impossible."* ESM imports CJS fine; CJS uses `import()` or `require(esm)` in newer Node.

> **Say it in the interview (60–90 sec):** "CommonJS loads synchronously and exports are an object decided at runtime, cached by resolved path. ESM imports are static, so bundlers can tree-shake, it loads asynchronously and supports top-level await. ESM has no __dirname — I use import.meta.dirname — and needs file extensions in relative imports. ESM can import CommonJS directly, and newer Node can require a synchronous ES module without flags, which makes gradual migration much easier."

## Q16. p99 latency spikes every few minutes — how do you debug?
`★★★ Must-know` · `Asked ~58/100 (est.)` · `India: GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**What the interviewer is testing:** a structured production-debugging method across the layers of this chapter.

**Detailed explanation:**
1. **Line up graphs on one timeline:** request p99, event-loop lag p99 (C3), heap and GC pauses (C6), container CPU and throttling, downstream span latency from traces.
2. **Periodic** spikes suggest something scheduled: a cron, a cache refresh doing sync work, a big GC from a growing heap, or CPU throttling against the container's CPU limit.
3. **Correlate**: if lag spikes with p99 → our code blocks. If downstream spans spike → DB/partner. If GC pauses spike → heap.
4. **Profile one pod** during a spike: CPU profile or heap snapshot.
5. **Fix** the root cause and compare before/after.

```mermaid
flowchart LR
  S["p99 spike every 5 min"] --> L{"Event-loop lag spikes too?"}
  L -->|"yes"| C["CPU profile - sync work or GC"]
  L -->|"no"| D{"Downstream span slow?"}
  D -->|"yes"| DB["DB or partner"]
  D -->|"no"| T["Check CPU throttling"]
```

**Worked example:** p99 jumps from 120 ms to 900 ms every 5 min. Lag p99 also jumps to ~700 ms at the same time. CPU profile shows `JSON.parse` in a `setInterval` that reloads a 40 MB product catalogue. Fix: load it in a worker, or stream and index it incrementally → p99 back to 120 ms.

**Common wrong answers / traps:**
- *"Add more pods."* Periodic work runs on every pod — all spike together.
- *"CPU is only 40%, so it isn't CPU."* Average CPU hides short bursts that hit the container's CPU limit — see Q21.

> **Say it in the interview (60–90 sec):** "I put four graphs on one timeline: event loop lag, heap and GC pauses, container CPU including throttling, and downstream span latency from traces. Periodic spikes usually mean a cron or cache refresh doing sync work, big GC from a growing heap, or CPU throttling. If lag spikes with p99, it's our code, so I CPU-profile one pod during a spike; if a downstream span spikes, it's the DB or partner. Then I fix the root cause and show the before-and-after graphs."

## Q17. What is EventEmitter? What is the MaxListeners warning?
`★★☆ Should-know` · `Asked ~50/100 (est.)` · `India: Service · Mid-product` · `Also: EU`

**What the interviewer is testing:** observer pattern in Node, synchronous delivery, the `'error'` rule, and leak awareness.

**Detailed explanation:**
1. `EventEmitter` is Node's built-in publish/subscribe: `on(name, fn)`, `once`, `off`, `emit(name, ...args)`.
2. Streams, HTTP servers and sockets all extend it.
3. `emit` calls listeners **synchronously**, in the order they were added. It is not async.
4. If you `emit('error')` with **no** listener, Node **throws** — it can crash the process.
5. The **MaxListeners warning** prints when one event gets more than 10 listeners. It is a leak hint, usually "a listener added per request and never removed" (C6 Spot the bug).

**Worked example:**

```js
const { EventEmitter } = require('node:events');
const e = new EventEmitter();
e.on('paid', (amt) => console.log('A', amt));
console.log('before');
e.emit('paid', 500);
console.log('after');
```

Output: `before`, `A 500`, `after` — synchronous. Build your own version: Q23.

**Common wrong answers / traps:**
- *"emit is async."* It is synchronous; a slow listener blocks the emitter.
- *"Silence the warning with `setMaxListeners(0)`."* Hides a real leak.
- *"Emit `'error'` with no listener is fine."* It throws.

> **Say it in the interview (60–90 sec):** "EventEmitter is the observer pattern built into Node — streams, servers and sockets extend it. Listeners run synchronously, in the order they were added, so a slow listener slows the emitter. If I emit 'error' with no listener, Node throws, which can crash the process, so every stream or emitter I own gets an error listener. The MaxListeners warning above 10 listeners usually means I add a listener per request and never remove it — I fix the leak rather than raise the limit."

## Q18. How do you carry a request id across async calls?
`★★☆ Should-know` · `Asked ~45/100 (est.)` · `India: GCC · Mid-product · AI-consult` · `Also: EU · US`

**What the interviewer is testing:** do you know `AsyncLocalStorage` and why globals fail under concurrency?

**Detailed explanation:**
1. Many requests interleave on one thread. A global `currentRequestId` gets overwritten by the next request.
2. `AsyncLocalStorage` (from `node:async_hooks`) gives each async chain its own store. `als.run(store, fn)` sets it; `als.getStore()` reads it anywhere below, across `await`s, timers and callbacks.
3. Middleware creates or reads `x-request-id` and runs the rest of the request inside `als.run`.
4. The logger reads the store, so every log line has the id without passing `req` around.
5. OpenTelemetry auto-instrumentation uses the same idea for trace ids; logs and traces join on trace id.

**Worked example:** two requests R1 and R2 interleave: R1 logs "charging", awaits the gateway; R2 logs "charging"; R1 resumes and logs "charged". With a global, R1's "charged" line shows R2's id. With ALS each line keeps its own id. Full code + dry run: Q31.

**Common wrong answers / traps:**
- *"Why not a global variable?"* Concurrent requests overwrite each other.
- *"Pass `req` everywhere."* Works but pollutes every function signature, including deep repository code.

> **Say it in the interview (60–90 sec):** "Middleware reads or creates a request id and runs the rest of the request inside AsyncLocalStorage.run, so every log line in that request's async chain gets it from getStore without passing it around. A global variable would be overwritten by the next request, because requests interleave on one thread. OpenTelemetry auto-instrumentation does the same for trace ids, so pino logs and Datadog traces join on the trace id."

## Q19. Express vs Fastify vs NestJS?
`★☆☆ Good-to-know` · `Asked ~48/100 (est.)` · `India: Service · Mid-product` · `Also: Dubai · EU`

**What the interviewer is testing:** framework choice by team and project needs, not by micro-benchmarks.

**Detailed explanation:**

| Framework | Strength | Trade-off |
|---|---|---|
| Express | minimal, biggest ecosystem, everyone knows it | you add structure yourself; v4 async gap (fixed in v5) |
| Fastify | fast, JSON-schema validation and serialisation built in, plugin model | smaller ecosystem |
| NestJS | modules, dependency injection, decorators; Angular-like structure | more ceremony; runs on Express or Fastify underneath |

How to read this table: all three run on the same Node event loop. The choice is about team structure and built-in features, not raw speed.

1. Small service or team that knows Express → Express 5.
2. High-throughput JSON API → Fastify's schema-based serialisation helps.
3. 20+ developers on one codebase, common in service projects → NestJS gives consistent structure.

**Worked example:** a 6-person team builds a BFF (backend for frontend) for a banking app — Express 5 with Zod is enough. A 30-person GCC team builds 12 domain services — NestJS keeps modules and testing consistent across teams.

**Common wrong answers / traps:**
- *"Is the framework your bottleneck?"* Rarely; DB and network dominate.
- *"NestJS replaces Express."* It usually runs on top of Express or Fastify.

> **Say it in the interview (60–90 sec):** "Express is minimal with the biggest ecosystem. Fastify is faster and has JSON-schema validation and serialisation built in. NestJS adds modules, dependency injection and decorators on top of Express or Fastify, which helps when 20 or more developers share a codebase — common in service projects. I pick by team size and consistency, not micro-benchmarks, because the database and network usually dominate latency."

## Q20. How do you make a Node API faster?
`★★☆ Should-know` · `Asked ~60/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU · US`

**What the interviewer is testing:** measure-first discipline and knowing the usual wins in order.

**Detailed explanation:**
1. **Measure**: traces show where time goes per request (DB, partner, our code).
2. **Our code**: no sync calls on the hot path; watch event-loop lag (C3).
3. **Connections**: keep-alive for outbound HTTP (built-in `fetch` pools by default); right-sized DB pool.
4. **Data**: fix N+1 queries; add indexes; Redis for hot reads.
5. **Payloads**: paginate; stream big responses (C4); compress at the load balancer.
6. **CPU work**: to workers or a separate service.
7. **Then scale out**: more pods.

**Worked example:** an orders API at p99 800 ms. Trace shows 1 query for orders + 50 queries for items (N+1, ~12 ms each = 600 ms). One `JOIN` or `WHERE id = ANY($1)` → 1 query ≈ 20 ms. p99 drops to ~200 ms without new hardware.

**Common wrong answers / traps:**
- *"Bigger DB pool = faster."* Past a point Postgres slows — use PgBouncer ([Databases C6](../staff-architect-forge/03-month2-lld-react-python-db/05-db-mongo-postgres-coding-drills.md#C6)).
- *"Switch to Fastify first."* The framework is rarely the bottleneck.
- *"Cache everything."* Stale data and invalidation bugs; cache hot reads only.

> **Say it in the interview (60–90 sec):** "I trace before touching code. The usual wins, in order: no sync calls in the hot path, keep-alive and right-sized DB pools, fixing N+1 queries and indexes, Redis for hot reads, paginating and streaming big responses, moving CPU work to workers, and TLS and compression at the load balancer. Only then do I scale out. Each fix gets a before-and-after p99 so I know it worked."

## Q21. CPU usage is 40% but the pod is throttled — why?
`★☆☆ Good-to-know` · `Asked ~30/100 (est.)` · `India: GCC · Mid-product` · `Also: EU · US`

**What the interviewer is testing:** container CPU limits beyond the average CPU graph.

**Detailed explanation:**
1. A Kubernetes CPU **limit** is enforced by the Linux CFS (Completely Fair Scheduler) **quota**: CPU time allowed per 100 ms period.
2. A limit of `500m` = 50 ms of CPU per 100 ms window.
3. If a burst (a GC, a JSON parse, several threads at once) uses 50 ms in the first 20 ms of a window, the container is **paused** for the remaining 80 ms.
4. Average CPU over a minute can still show 40%, while requests in those windows wait up to 80 ms extra.
5. Node uses more than one thread (pool, GC threads), so bursts across threads use the quota faster.
6. Check the `container_cpu_cfs_throttled_periods_total` metric (cAdvisor). Fix: raise or remove CPU limits for latency-critical services (keep requests for scheduling), or reduce bursts.

**Worked example:** limit 500m, GC + request burst uses 4 threads for 15 ms = 60 ms CPU → quota exhausted at ~12.5 ms → throttled ~87 ms. A request that needed 5 ms now takes ~90 ms. Over a minute, CPU average is still ~40%.

**Common wrong answers / traps:**
- *"Low average CPU means no CPU problem."* Throttling is per 100 ms window.
- *"Remove CPU requests too."* Requests are for scheduling; keep them.

> **Say it in the interview (60–90 sec):** "CPU limits are enforced by the CFS quota per 100 millisecond period. A 500m limit means 50 ms of CPU per window. A burst — GC plus a parse across a few threads — can use that in the first few milliseconds, and then the container is paused for the rest of the window. The minute average still says 40%, but p99 jumps. I check the throttled-periods metric, and for latency-critical Node services I raise or remove the CPU limit while keeping the request."

## Q22. What is highWaterMark, and what are the defaults?
`★☆☆ Good-to-know` · `Asked ~25/100 (est.)` · `India: Mid-product` · `Also: EU`

**What the interviewer is testing:** detail-level stream knowledge, usually as a follow-up to Q9.

**Detailed explanation:**
1. `highWaterMark` is the buffer size where a stream starts saying "full" — `write()` returns `false`, or a Readable stops calling `_read()`.
2. It is a **threshold, not a hard cap** — a producer that ignores `false` can push past it.
3. Byte streams count bytes; object-mode streams count objects.
4. Defaults: object mode = 16 objects. Byte streams = 64 KiB since Node 22 (16 KiB before Node 22). `fs.createReadStream` has used 64 KiB for a long time. Verified on Node 24: `new Writable().writableHighWaterMark` → 65536 *(as of Dec 2026)*.
5. Tune it per stream (`{ highWaterMark: 1024 * 1024 }`) for fewer, bigger chunks when throughput matters more than memory.

**Worked example:** with 64 KiB and 16 KiB chunks, the 4th write returns `false` (C4 fill table). With 1 MiB, you buffer 16× more per stage — fine for one big file copy, bad for 1,000 concurrent downloads (1,000 × 1 MiB × stages).

**Common wrong answers / traps:**
- *"highWaterMark is a maximum."* It is a signal; ignoring it still grows memory.
- *"Bigger is always faster."* Memory × concurrency grows fast.

> **Say it in the interview (60–90 sec):** "highWaterMark is the buffer threshold where a stream signals backpressure — write returns false, or a readable stops reading. It's a hint, not a hard cap. It counts bytes for byte streams and objects in object mode, where the default is 16. For byte streams the default is 64 KiB in current Node — it was 16 KiB before Node 22. I raise it only for big single transfers, because memory is per stream times concurrency."

---

# Part C — Node coding questions

**How a Node live-coding round runs, and how to approach it.** Most Indian service, GCC and mid-size product loops give 45–60 minutes on a shared editor (HackerRank, CoderPad or a screen share). The tasks are small and practical: fix an async bug, write a middleware, build a tiny REST endpoint, process a file with streams, or add a limit, a retry or a cache. Senior rounds often start with "design it" and then ask you to code one part. Use the same five steps every time:

1. **Repeat the problem** with one input and one expected output. Ask 2–3 questions (size of data, error cases, single pod or many).
2. **Say the plan in plain English** before typing. Name the data structure (Map, queue, stream) and why.
3. **Write the smallest working version first.** Run it with `node file.js` and one `console.log` or `assert`.
4. **Then add the production parts:** errors, limits, timeouts, cleanup. Say them aloud even if time is short.
5. **Finish with complexity and "what I would add in production"** (Redis instead of memory, a library like BullMQ or Piscina, metrics).

In simple words: talk first, code small, run it, then make it safe. Interviewers score your thinking as much as your code.

## Q23. Build a minimal EventEmitter (on, off, once, emit)
`★★☆ Should-know` · `Asked ~45/100 (est.)` · `India: Service · Mid-product` · `Also: EU`

**Problem:** implement a class with `on(name, fn)`, `off(name, fn)`, `once(name, fn)` and `emit(name, ...args)`. `emit` returns `true` if any listener ran. `emit('error', err)` with no listener must throw `err`.

```js
const e = new Emitter();
e.once('paid', (a) => console.log('once', a));
e.on('paid', (a) => console.log('on', a));
e.emit('paid', 100); // once 100, on 100 → true
e.emit('paid', 200); // on 200 → true
```

**What is tested:** closures, `this`, array mutation during iteration, Node's `'error'` rule (Q17).

**Visual idea:**

```mermaid
flowchart LR
  E["emit paid 100"] --> M["Map paid to listener list"]
  M --> W["once wrapper - off itself, then call fn"]
  M --> L2["on listener"]
```

**Approach in plain English:** keep a `Map` from event name to an array of functions. `on` pushes. `off` removes the first matching function (or a `once` wrapper whose original matches). `once` registers a wrapper that removes itself and then calls the real function. `emit` copies the array first, so removals during the loop don't skip anyone.

**Solution:**

```js
class Emitter {
  #events = new Map(); // name -> array of listeners
  on(name, fn) {
    const list = this.#events.get(name) ?? [];
    list.push(fn);
    this.#events.set(name, list);
    return this;
  }
  off(name, fn) {
    const list = this.#events.get(name);
    if (!list) return this;
    const i = list.findIndex((l) => l === fn || l.original === fn);
    if (i !== -1) list.splice(i, 1);
    if (list.length === 0) this.#events.delete(name);
    return this;
  }
  once(name, fn) {
    const wrapper = (...args) => { this.off(name, wrapper); fn.apply(this, args); };
    wrapper.original = fn;
    return this.on(name, wrapper);
  }
  emit(name, ...args) {
    const list = this.#events.get(name);
    if (!list?.length) {
      if (name === 'error') throw args[0] ?? new Error('Unhandled error event');
      return false;
    }
    for (const fn of [...list]) fn.apply(this, args);
    return true;
  }
}
```

**Line-by-line explanation:**
1. `#events` is a private field — callers cannot corrupt it.
2–6. `on` gets or creates the array, appends, stores it, returns `this` for chaining.
7–14. `off` finds the listener — either the exact function or a `once` wrapper whose `original` is that function — and removes it. Empty arrays are deleted to avoid a slow leak of event names.
15–19. `once` builds a wrapper that first removes itself, then calls `fn` with the emitter as `this`. Storing `original` lets `off(name, fn)` cancel a `once` listener.
20–27. `emit` with no listeners: throw for `'error'` (Node's rule), else return `false`.
28. `[...list]` copies the array. Without the copy, a `once` wrapper splicing itself would shift the array and the next listener would be skipped.
29. Return `true`.

**Dry run** (`once A`, `on B`, then `emit('paid', 100)` twice):

| Step | List for `paid` | Output |
|---|---|---|
| after `once(A)` | [wrapA] | — |
| after `on(B)` | [wrapA, B] | — |
| emit 100: copy = [wrapA, B]; wrapA runs, offs itself | [B] | `once 100` |
| B runs (from the copy) | [B] | `on 100` |
| emit 200: copy = [B] | [B] | `on 200` |

How to read this table: the copy made at the start of `emit` is why B still runs in the first emit, even though wrapA removed itself from the real list.

**Edge cases + complexity:** `on`/`emit` O(n) in listeners for the copy; `off` O(n). Same function added twice → called twice (like Node). Listener that throws → `emit` throws, later listeners don't run (like Node).

**Follow-ups & traps:**
- *"Async?"* No — synchronous like Node; wrap in `queueMicrotask` if asked.
- *"Max listeners warning?"* Add a counter and `console.warn` above 10.
- *"Why copy the array?"* Explained in line 28 — the most common bug in this question.
- *"Use it as an in-process pub/sub?"* Yes, for domain events inside one service: `orders.emit('order.placed', order)`, with email and analytics modules listening. The publisher does not know the subscribers. But events are lost if the process crashes, and other pods never see them. For events between services or pods, use Redis pub/sub, Kafka or a queue.

> **Say it (30 sec):** "I keep a Map from event name to an array of listeners. on pushes, off removes the first match, including once wrappers through an original reference. once registers a wrapper that removes itself and then calls the function. emit copies the array before looping so self-removal doesn't skip listeners, and like Node it throws when 'error' has no listener."

## Q24. Write `promisify` for Node-style callbacks
`★★☆ Should-know` · `Asked ~40/100 (est.)` · `India: Service · Mid-product` · `Also: EU`

**Problem:** convert a function whose last argument is a callback `(err, value)` into one that returns a Promise.

```js
const readFileP = promisify(fs.readFile);
const text = await readFileP('a.txt', 'utf8');
```

**What is tested:** closures, rest/spread, `this` preservation, the error-first callback convention.

**Visual idea:**

```mermaid
sequenceDiagram
  participant C as Caller
  participant P as promisified fn
  participant F as original fn
  C->>P: 1. call with args
  P->>F: 2. call with args plus our callback
  F-->>P: 3. callback err, value
  P-->>C: 4. reject err or resolve value
```

**Approach in plain English:** return a new function. When called, it returns a Promise. Inside, call the original with the same `this` and arguments, plus one extra callback. The callback rejects if `err` is set, otherwise resolves with the value.

**Solution:**

```js
function promisify(fn) {
  return function promisified(...args) {
    return new Promise((resolve, reject) => {
      fn.call(this, ...args, (err, value) => {
        if (err) reject(err);
        else resolve(value);
      });
    });
  };
}
```

**Line-by-line explanation:**
1. Take the callback-style function.
2. Return a normal `function` (not an arrow) so the caller's `this` is kept — needed for methods like `client.get`.
3. Every call returns a fresh Promise.
4. Call the original with the same `this`, the caller's args and our callback last.
5. Error-first: any truthy `err` rejects.
6. Otherwise resolve with the first result value.

**Dry run** (`readFileP('a.txt', 'utf8')`):

| Step | What happens |
|---|---|
| 1 | `args = ['a.txt', 'utf8']`, Promise created (pending) |
| 2 | `fs.readFile('a.txt', 'utf8', cb)` starts on the pool |
| 3 | file read → `cb(null, 'hello')` |
| 4 | `resolve('hello')` → caller's `await` gets `'hello'` |
| alt | missing file → `cb(ENOENT)` → `reject` → `await` throws |

How to read this table: the caller only sees a Promise. The callback is hidden inside `promisify`, and the "alt" row shows the error path.

**Edge cases + complexity:** O(1) overhead. Callbacks with **two** result values (e.g. `dns.lookup` gives address and family) lose the second; Node's `util.promisify` solves this with a custom symbol (`util.promisify.custom`) — `dns.lookup` promisified returns `{ address, family }`. A callback called twice → only the first settles the Promise.

**Follow-ups & traps:**
- *"Use an arrow function for `promisified`?"* Breaks `this` for methods.
- *"What does Node use?"* `util.promisify`, and most core APIs now have promise versions (`fs/promises`, `stream/promises`, `timers/promises`).

> **Say it (30 sec):** "promisify returns a normal function that returns a Promise. Inside, it calls the original with the same this and arguments, plus an error-first callback that rejects on err and resolves with the value. I use a normal function to keep this for methods. Node's util.promisify does the same and supports a custom symbol for APIs with multiple results, like dns.lookup."

## Q25. Write an `asyncHandler` for Express error handling
`★★★ Must-know` · `Asked ~65/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Problem:** in Express 4, `app.get('/x', async (req, res) => { await db.q(); })` hangs when the DB rejects. Write a wrapper so any rejection or throw reaches `next(err)`.

**What is tested:** Promises, higher-order functions, Express's error flow (C5, Q4).

**Visual idea:**

```mermaid
flowchart LR
  H["async handler"] --> P["Promise.resolve - wraps sync and async results"]
  P -->|"fulfilled"| OK["response already sent"]
  P -->|"rejected"| N["next err - error middleware"]
```

**Approach in plain English:** take the handler, return a new `(req, res, next)` function. Call the handler, wrap its result in `Promise.resolve` (so sync handlers also work), and attach `.catch(next)`.

**Solution** (the same function is tested in `nodejs/02-nodejs-coding-and-output-traps.js`):

```js
function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

app.get('/accounts/:id', asyncHandler(async (req, res) => {
  const acct = await repo.findById(req.params.id);
  if (!acct) throw new AppError('NOT_FOUND', 404, 'account not found');
  res.json(acct);
}));
```

**Line-by-line explanation:**
1. Higher-order function: takes a handler, returns a middleware.
2. Calls `fn`; whatever it returns (Promise or plain value) is wrapped by `Promise.resolve`. `.catch(next)` passes any rejection as `next(err)`.
4. Use it around each async route.
5. A DB rejection here becomes a rejection of the async function → `next(err)`.
6. A `throw` inside an `async` function is also a rejection → error middleware → 404.
7. Normal success path.

**Dry run** (DB times out):

| Step | Value |
|---|---|
| 1 | Express calls wrapper with `req, res, next` |
| 2 | `fn(...)` returns a pending Promise |
| 3 | `repo.findById` rejects with `Error('DB timeout')` |
| 4 | async fn's Promise rejects → `.catch(next)` → `next(Error('DB timeout'))` |
| 5 | error middleware logs + responds 500/503 with `reqId` |

The drill asserts exactly this: `capturedErr.message === 'DB timeout'`.

**Edge cases + complexity:** a **synchronous throw** inside `fn` happens before `Promise.resolve` gets a value — it throws out of the wrapper. Express 4 catches synchronous throws from middleware itself, so it still reaches the error handler. Errors inside `setTimeout` callbacks are not covered by either. O(1).

**Follow-ups & traps:**
- *"Express 5?"* Not needed — it forwards rejected Promises itself.
- *"Wrap with `try/catch` in each route instead?"* Works but repeats code; easy to forget one route.
- *"Calls `next` after the response was sent?"* The error handler should check `res.headersSent` and delegate to Express's default handler.

> **Say it (30 sec):** "asyncHandler takes a route handler and returns middleware that calls it, wraps the result in Promise.resolve, and attaches catch(next). So any rejection or throw inside an async handler reaches the central error middleware instead of hanging the request in Express 4. Express 5 does this natively, so it's only needed on Express 4 codebases."

## Q26. Write a rate-limit middleware (token bucket, in-memory then Redis)
`★★★ Must-know` · `Asked ~60/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Problem:** limit each user (or IP) to bursts of 10 requests, refilling 5 tokens per second. Over the limit → `429 Too Many Requests` with `Retry-After`. First in-memory, then shared across pods with Redis.

**What is tested:** algorithm (token bucket), time maths, middleware shape, multi-pod thinking, memory leaks.

**Visual idea:**

```mermaid
flowchart LR
  R["Request for user u1"] --> RF["Refill - tokens plus elapsed times rate, capped"]
  RF --> D{"tokens at least 1?"}
  D -->|"yes"| T["Take 1 token, next"]
  D -->|"no"| X["429 with Retry-After"]
```

**Approach in plain English:** each key has a bucket with `tokens` and `last` (time of last refill). On a request, add `elapsed seconds × refill rate`, cap at capacity. If at least 1 token, take one and continue; else reject. For many pods, do the same maths in **one Redis Lua script** so it is atomic and shared.

**Solution 1 — in-memory (one pod):**

```js
function rateLimit({ capacity = 10, refillPerSec = 5 } = {}) {
  const buckets = new Map(); // key -> { tokens, last }
  return (req, res, next) => {
    const key = req.user?.id ?? req.ip;
    const now = Date.now();
    const b = buckets.get(key) ?? { tokens: capacity, last: now };
    b.tokens = Math.min(capacity, b.tokens + ((now - b.last) / 1000) * refillPerSec);
    b.last = now;
    buckets.set(key, b);
    if (b.tokens < 1) {
      const waitSec = Math.ceil((1 - b.tokens) / refillPerSec);
      res.set('Retry-After', String(waitSec));
      return res.status(429).json({ code: 'RATE_LIMITED' });
    }
    b.tokens -= 1;
    next();
  };
}
```

**Line-by-line explanation:**
1. Factory with defaults: burst 10, refill 5/s.
2. One bucket per key, in this pod's memory.
4. Key by user after auth, else by IP.
6. New keys start full.
7. Refill: elapsed ms ÷ 1000 × rate, capped at capacity — no timers needed.
8–9. Save the time and bucket.
10–13. Under 1 token: compute seconds until one token exists, set `Retry-After`, return 429.
15–16. Take a token and continue.

**Dry run** (capacity 10, 5/s, 12 requests at t=0, then 1 at t=0.5 s):

| Time | Request | Tokens before → after | Result |
|---|---|---|---|
| 0 s | #1 | 10 → 9 | 200 |
| 0 s | #2–#10 | 9 → 0 | 200 |
| 0 s | #11 | 0 → 0 | 429, Retry-After 1 |
| 0 s | #12 | 0 → 0 | 429 |
| 0.5 s | #13 | 0 + 0.5×5 = 2.5 → 1.5 | 200 |

How to read this table: the burst of 10 passes. Requests 11 and 12 are rejected. Half a second later, 2.5 tokens have refilled. Refill is computed from elapsed time, so no background timer is needed.

**Solution 2 — Redis, shared across pods:**

```js
const LUA = `
local cap, rate = tonumber(ARGV[1]), tonumber(ARGV[2])
local t = redis.call('TIME')
local now = t[1] * 1000 + math.floor(t[2] / 1000)
local b = redis.call('HMGET', KEYS[1], 'tokens', 'ts')
local tokens = math.min(cap, (tonumber(b[1]) or cap)
  + (now - (tonumber(b[2]) or now)) / 1000 * rate)
local ok = 0
if tokens >= 1 then tokens = tokens - 1; ok = 1 end
redis.call('HSET', KEYS[1], 'tokens', tokens, 'ts', now)
redis.call('PEXPIRE', KEYS[1], math.ceil(cap / rate * 1000))
return ok`;

const redisRateLimit = (redis, { capacity = 10, refillPerSec = 5 } = {}) =>
  async (req, res, next) => {
    const key = `rl:${req.user?.id ?? req.ip}`;
    try {
      const ok = await redis.eval(LUA, 1, key, capacity, refillPerSec);
      if (ok === 1) return next();
      res.set('Retry-After', '1').status(429).json({ code: 'RATE_LIMITED' });
    } catch (err) {
      req.log.warn({ err }, 'rate limiter down, failing open');
      next();
    }
  };
```

**Line-by-line explanation:**
1–2. Lua reads capacity and rate from arguments.
3–4. `TIME` uses **Redis's clock**, so pods with skewed clocks agree.
5. Read the bucket hash (`tokens`, `ts`).
6–7. Same refill maths; missing bucket = full.
8–9. Take a token if possible; `ok` is 1 or 0.
10. Save the bucket.
11. Expire idle keys after the time to refill fully — no memory leak in Redis.
12. Return the decision.
14–15. Middleware factory; key prefixed `rl:`.
17. `redis.eval(script, numKeys, key, ...args)` (ioredis). The whole script runs **atomically** — two pods cannot both take the last token.
18–19. Allow or 429.
20–23. If Redis is down we **fail open** (allow) and log — a product choice. For login or OTP endpoints, fail closed instead.

**Edge cases + complexity:** O(1) per request. In-memory version leaks: one bucket per IP forever (C6) — add a periodic sweep or an LRU. In-memory on 10 pods = 10× the limit. Use `defineCommand`/`EVALSHA` to avoid sending the script each time.

**Follow-ups & traps:**
- *"Why not `GET` then `SET` from Node?"* Two pods race between read and write; Lua is atomic.
- *"Fixed window vs sliding window vs token bucket?"* Token bucket allows controlled bursts; design comparison in [Rate limiter & API gateway](../staff-architect-forge/05-month4-staff-system-design/05-distributed-rate-limiter-and-api-gateway.md).
- *"Where in the middleware order?"* Per-IP before auth, per-user after (Q13).

> **Say it (30 sec):** "I use a token bucket: each key has tokens and a last-refill time; on each request I add elapsed time times the rate, capped at capacity, take one token or return 429 with Retry-After. In memory it's per pod and needs cleanup, so in production I run the same maths in a Redis Lua script using Redis's clock — atomic across pods, with a TTL so idle keys disappear — and I decide fail-open or fail-closed per endpoint."

## Q27. Write a JWT auth middleware
`★★★ Must-know` · `Asked ~62/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**Problem:** protect routes so only requests with a valid `Authorization: Bearer <JWT>` pass. Attach `req.user`. Return 401 for missing/invalid/expired tokens and 403 for a missing role.

**What is tested:** JWT verification basics, security pitfalls (`alg`, audience, expiry), 401 vs 403, middleware composition.

**Visual idea:**

```mermaid
sequenceDiagram
  participant C as Client
  participant A as requireAuth
  participant R as requireRole admin
  participant H as Route
  C->>A: 1. Authorization Bearer token
  A->>A: 2. Verify signature, alg, issuer, audience, expiry
  A-->>C: 3. 401 if any check fails
  A->>R: 4. req.user set, next
  R-->>C: 5. 403 if role missing
  R->>H: 6. next
```

**Approach in plain English:** read the header, split "Bearer" and the token. Verify with the identity provider's **public key**, a **fixed** algorithm list, the expected issuer and audience. On success copy only the needed claims to `req.user`. A separate small middleware checks roles.

**Solution** (using the `jsonwebtoken` package):

```js
import jwt from 'jsonwebtoken';

export function requireAuth({ publicKey, issuer, audience }) {
  return (req, res, next) => {
    const [scheme, token] = (req.headers.authorization ?? '').split(' ');
    if (scheme !== 'Bearer' || !token) {
      return res.status(401).json({ code: 'NO_TOKEN' });
    }
    try {
      const claims = jwt.verify(token, publicKey, {
        algorithms: ['RS256'], issuer, audience, clockTolerance: 5,
      });
      req.user = { id: claims.sub, tenant: claims.tid, roles: claims.roles ?? [] };
      next();
    } catch (err) {
      const code = err.name === 'TokenExpiredError' ? 'TOKEN_EXPIRED' : 'BAD_TOKEN';
      res.status(401).json({ code });
    }
  };
}

export const requireRole = (role) => (req, res, next) =>
  req.user?.roles.includes(role) ? next() : res.status(403).json({ code: 'FORBIDDEN' });
```

**Line-by-line explanation:**
1. `jsonwebtoken` verifies signatures and standard claims.
3. Factory: config comes from the identity provider (e.g. keys from a JWKS URL — the provider's published public keys).
5. Split `"Bearer eyJ..."` into scheme and token; missing header becomes `''`.
6–8. No or wrong scheme → 401.
10–12. `verify` checks the signature with the **public** key, allows **only RS256** (blocks `alg: none` and HS/RS confusion), checks `iss`, `aud`, `exp`, `nbf`; 5 s clock tolerance for small clock skew.
13. Keep only what routes need: user id, tenant, roles.
15–18. Any failure → 401; expired gets its own code so the frontend can refresh the token.
21–22. `requireRole('admin')` → 403 if authenticated but not allowed.

**Dry run:**

| Input | Result |
|---|---|
| no header | 401 `NO_TOKEN` |
| `Bearer <valid, roles:['user']>` on admin route | `requireAuth` passes → `requireRole` → 403 |
| token signed with `alg: none` | not in `algorithms` → 401 `BAD_TOKEN` |
| token expired 1 min ago | 401 `TOKEN_EXPIRED` |
| valid admin token | `req.user = { id, tenant, roles:['admin'] }` → route |

How to read this table: 401 means "we cannot trust who you are". 403 means "we know who you are, but you may not do this".

**Edge cases + complexity:** RS256 verify is CPU work on the main thread (~sub-millisecond per token typically) — fine, but rate-limit before auth (Q13). Key rotation: fetch JWKS and cache by `kid`. Revocation: JWTs are valid until `exp` — keep access tokens short (5–15 min) and use refresh tokens, or a denylist of `jti` in Redis for emergencies.

**Follow-ups & traps:**
- *"Not passing `algorithms`?"* Opens algorithm-confusion attacks.
- *"Store JWT in localStorage?"* XSS can read it; prefer httpOnly secure cookies for browsers.
- *"401 vs 403?"* 401 = who are you? 403 = I know you, but no.
- *"Tenant check?"* Also compare `req.user.tenant` with the resource's tenant in the route or repository.

> **Say it (30 sec):** "The middleware reads the Bearer token and verifies it with the identity provider's public key, a fixed algorithm list like RS256, and the expected issuer and audience, with a few seconds of clock tolerance. On success I attach only the user id, tenant and roles to req.user; any failure is 401, with a separate code for expired tokens. A small requireRole middleware returns 403. Tokens are short-lived, keys come from JWKS cached by kid."

## Q28. Read a large file line by line with streams
`★★☆ Should-know` · `Asked ~50/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU · US`

**Problem:** count `ERROR` lines in a 5 GB log without loading it into memory. Then: parse an NDJSON file (one JSON object per line) into objects for a DB writer.

**What is tested:** streams, `readline`, async iteration, chunk boundaries, backpressure.

**Visual idea — a line split across two chunks:**

```mermaid
flowchart LR
  C1["Chunk 1 - id 1 newline, then id 2 half"] --> CA["carry keeps the half line"]
  C2["Chunk 2 - rest of id 2, newline, id 3"] --> J["carry plus chunk 2, split on newline"]
  CA --> J --> O["Objects 1, 2, 3"]
```

**Approach in plain English:** for plain lines use `readline` over a read stream; `for await` pulls one line at a time and naturally applies backpressure. For a custom parser, keep a `carry` string: append each chunk, split on `\n`, keep the last (possibly partial) piece for the next chunk, and parse the full lines.

**Solution 1 — `readline`:**

```js
import { createReadStream } from 'node:fs';
import { createInterface } from 'node:readline';

export async function countErrors(path) {
  const input = createReadStream(path, { encoding: 'utf8' });
  const rl = createInterface({ input, crlfDelay: Infinity });
  let lines = 0, errors = 0;
  for await (const line of rl) {
    lines++;
    if (line.includes(' ERROR ')) errors++;
  }
  return { lines, errors };
}
```

**Line-by-line explanation:**
1–2. File stream + `readline`, both built in.
5. Read the file in 64 KiB chunks, decoded as UTF-8 (multi-byte characters across chunk edges are handled by the decoder).
6. `readline` splits chunks into lines; `crlfDelay: Infinity` treats `\r\n` as one line break (Windows logs).
8. `for await` gets one line at a time; while our loop body runs, reading pauses — backpressure for free.
9–10. Count lines and errors.
12. Memory stays at roughly one chunk, whether the file is 5 MB or 5 GB. On Node 24, a missing file rejects the loop with `ENOENT` (verified) — keep a try/catch around the call.

**Solution 2 — NDJSON Transform** (tested in `nodejs/02-nodejs-coding-and-output-traps.js`, test 2):

```js
let carry = '';
const parseNDJSON = new Transform({
  readableObjectMode: true,
  transform(chunk, _enc, cb) {
    carry += chunk.toString('utf8');
    const lines = carry.split('\n');
    carry = lines.pop() || '';
    for (const line of lines) if (line.trim()) this.push(JSON.parse(line));
    cb();
  },
  flush(cb) {
    if (carry.trim()) this.push(JSON.parse(carry));
    cb();
  },
});
// await pipeline(createReadStream('txns.ndjson'), parseNDJSON, dbWriter);
```

**Line-by-line explanation:**
1. `carry` holds a half line between chunks.
3. Input is bytes; output is JS objects.
5. Append the new chunk to the leftover.
6. Split into lines.
7. The last piece may be incomplete — keep it for next time.
8. Parse every complete, non-empty line and push the object downstream. `push` respects the downstream buffer.
9. `cb()` = "ready for the next chunk" — the slow DB writer delays this via backpressure.
11–13. `flush` runs at the end: parse the last line if the file had no final `\n`.

**Dry run** (the drill's input chunks `'{"id":1}\n{"id":2'` and `'}\n{"id":3}\n'`):

| Chunk | carry + chunk | lines pushed | carry after |
|---|---|---|---|
| 1 | `{"id":1}\n{"id":2` | `{id:1}` | `{"id":2` |
| 2 | `{"id":2}\n{"id":3}\n` | `{id:2}`, `{id:3}` | `''` |
| flush | `''` | — | — |

Result `[1, 2, 3]` — the drill asserts it, with a 5 ms-per-row slow sink.

**Edge cases + complexity:** O(n) time over the file, O(longest line) memory. One malformed line throws inside `transform` → `pipeline` rejects and tears down; for "skip bad rows" call `cb()` after logging instead. `chunk.toString` on a multi-byte character split across chunks would break — use `setEncoding('utf8')` on the source or a `StringDecoder`. A single 2 GB "line" defeats any line reader.

**Follow-ups & traps:**
- *"Why not `fs.readFile` + `split('\n')`?"* 5 GB in RAM, plus an array of millions of strings → OOM.
- *"Insert 1 row per line?"* Batch 500–1,000 rows per insert in the writer.
- *"Resume after crash at row 3 million?"* Commit offsets per batch, use idempotent upserts.

> **Say it (30 sec):** "For plain lines I wrap a read stream with readline and use for await — one line at a time, and reading pauses while my loop works, so memory stays at one chunk. For NDJSON into a database I write a Transform that keeps a carry string for the half line at each chunk edge, pushes parsed objects in object mode, and flushes the last line at the end, all inside pipeline so backpressure and errors are handled."

## Q29. Handle a file upload with streams
`★★☆ Should-know` · `Asked ~45/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU · US`

**Problem:** accept a PDF upload up to 50 MB on `POST /upload` and save it, without holding the whole file in memory. Reject wrong types and oversize files.

**What is tested:** request is a stream, multipart parsing, limits, cleanup on error, and knowing when **not** to upload through Node.

**Visual idea:**

```mermaid
flowchart LR
  C["Client multipart body"] --> REQ["req - Readable"]
  REQ --> BB["busboy - parses parts"]
  BB --> F["file part - Readable"]
  F --> W["createWriteStream - disk or S3"]
  BB -.->|"over 50 MB - truncate and reject"| X["413 and delete partial file"]
```

**Approach in plain English:** pipe `req` into a streaming multipart parser (busboy — what multer uses inside). For the file part, check the MIME type, then `pipeline` the file stream to disk. Enforce a size limit; if hit, delete the partial file and reply 413.

**Solution:**

```js
import busboy from 'busboy';
import { createWriteStream } from 'node:fs';
import { unlink } from 'node:fs/promises';
import { pipeline } from 'node:stream/promises';
import { randomUUID } from 'node:crypto';

app.post('/upload', (req, res, next) => {
  const bb = busboy({ headers: req.headers, limits: { fileSize: 50 << 20, files: 1 } });
  bb.on('file', async (_field, file, info) => {
    if (info.mimeType !== 'application/pdf') {
      file.resume();                                  // drain and discard
      return res.status(415).json({ code: 'PDF_ONLY' });
    }
    const dest = `/data/uploads/${randomUUID()}.pdf`; // never trust the filename
    try {
      await pipeline(file, createWriteStream(dest));
      if (file.truncated) {
        await unlink(dest);
        return res.status(413).json({ code: 'TOO_LARGE' });
      }
      res.status(201).json({ id: dest.split('/').pop() });
    } catch (err) {
      await unlink(dest).catch(() => {});
      next(err);
    }
  });
  req.pipe(bb);
});
```

**Line-by-line explanation:**
1–5. busboy (streaming multipart parser), file write, delete, `pipeline`, UUIDs.
8. Create the parser with limits: 50 MiB (`50 << 20`), one file.
9. For each file part we get a Readable `file` and `info` (filename, MIME type).
10–13. Wrong type: `resume()` drains the part so the request finishes, then 415. (The MIME type comes from the client — also check the first bytes `%PDF` if it matters.)
14. Our own random name — the client's filename could contain `../`.
16. Stream the part to disk with backpressure: a slow disk pauses the socket read.
17–20. busboy stops at the limit and sets `file.truncated`; delete the partial file, return 413.
21. Success.
22–25. Any stream error: delete the partial file and pass the error on.
27. Feed the request body into the parser.

**Dry run** (a 60 MB PDF):

| Bytes received | Event | Memory |
|---|---|---|
| 0–64 KiB | `'file'` fires, MIME ok, pipeline starts | ~64 KiB |
| up to 50 MiB | chunks written to disk as they arrive | flat |
| 50 MiB | limit hit → busboy stops the file part, `truncated = true` | flat |
| end | pipeline resolves → `unlink` → 413 `TOO_LARGE` | flat |

How to read this table: memory stays flat in every row, because bytes go to disk as they arrive. Only the last row decides the HTTP status.

**Edge cases + complexity:** O(file size) time, O(1) memory. `multer.memoryStorage()` buffers the whole file in RAM — avoid for big files. Antivirus/PDF scanning should happen after upload, in a worker (C3). For files over ~100 MB or many concurrent uploads, skip Node: issue an **S3 presigned URL** and let the browser upload directly ([AWS C6](../aws/01-aws-saa-and-microservices-qna.md#C6)).

**Follow-ups & traps:**
- *"`express.json()` limit applies?"* No — multipart is not JSON; set busboy limits.
- *"Stream to S3 instead of disk?"* Use the AWS SDK's `Upload` helper with the `file` stream as `Body` (multipart upload).
- *"Body limit at the ingress?"* Also set it at nginx/ALB — defence in depth.

> **Say it (30 sec):** "The request is already a stream, so I pipe it into busboy, check the file part's type, and pipeline it to disk or S3 with a random name. Backpressure means a slow disk slows the socket instead of filling RAM. busboy enforces the 50 MB limit; on truncation or error I delete the partial file and return 413 or pass the error. For big or many uploads I prefer S3 presigned URLs so the bytes never touch Node."

## Q30. Demo: `cluster` vs `worker_threads`
`★★☆ Should-know` · `Asked ~45/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU · US`

**Problem:** show (1) a server using all CPU cores with `cluster`, and (2) a CPU-heavy route that does not block `/health`, using `worker_threads`. Explain when each is right.

**What is tested:** processes vs threads, isolation, message passing, the Kubernetes rule (C3, Q7).

**Visual idea:**

```mermaid
flowchart TD
  subgraph CL["cluster - processes"]
    PR["Primary"] --> W1["Worker process 1 - own loop"]
    PR --> W2["Worker process 2 - own loop"]
  end
  subgraph WT["worker_threads - one process"]
    MT["Main thread - serves HTTP"] <-->|"postMessage"| T1["Worker thread - fib 40"]
  end
```

**Approach in plain English:** `cluster`: the primary forks one process per core; all listen on port 3000 and the primary spreads connections; if one dies, fork again. `worker_threads`: the main thread keeps serving; for heavy work it starts a thread (one file, using `isMainThread`) and waits for a message.

**Solution 1 — cluster:**

```js
import cluster from 'node:cluster';
import http from 'node:http';
import { availableParallelism } from 'node:os';

if (cluster.isPrimary) {
  for (let i = 0; i < availableParallelism(); i++) cluster.fork();
  cluster.on('exit', (w, code) => {
    console.log(`worker ${w.process.pid} exited ${code}, restarting`);
    cluster.fork();
  });
} else {
  http.createServer((_req, res) => res.end(`served by ${process.pid}\n`)).listen(3000);
}
```

**Line-by-line explanation:**
1–3. Built-in modules; `availableParallelism()` = usable CPU count.
5. The same file runs as primary first.
6. Fork one worker process per core — each is a full Node process with its own loop and heap.
7–10. If a worker crashes, log and fork a replacement.
11–12. Workers each run the server; they share port 3000 through the primary.

**Solution 2 — worker_threads:**

```js
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import http from 'node:http';
const fib = (n) => (n < 2 ? n : fib(n - 1) + fib(n - 2));

if (isMainThread) {
  http.createServer((req, res) => {
    if (req.url === '/health') return res.end('ok');
    const w = new Worker(new URL(import.meta.url), { workerData: 40 });
    w.once('message', (v) => res.end(`fib=${v}\n`));
    w.once('error', (e) => { res.statusCode = 500; res.end(e.message); });
  }).listen(3000);
} else {
  parentPort.postMessage(fib(workerData));
}
```

**Line-by-line explanation:**
1–2. `isMainThread` tells us which side we are on.
3. A deliberately CPU-heavy function — `fib(40)` takes ~0.6 s on a laptop (measured, Node 24).
5–6. Main thread runs the HTTP server.
7. `/health` answers immediately — it never waits on fib.
8. Start a worker running **this same file**, passing 40 as `workerData`.
9–10. Reply when the worker posts its result, or 500 on error.
12–13. Inside the worker: compute and post the result back (copied, not shared).

**Dry run** (`GET /fib` then `GET /health` 10 ms later):

| Time | Main thread | Worker thread | `/health` |
|---|---|---|---|
| 0 ms | starts worker | booting | — |
| 10 ms | serves `/health` | computing | `ok` in ~1 ms |
| ~600 ms | gets message, responds | done, exits | — |

Without the worker, `/health` would wait ~600 ms.

**Edge cases + complexity:** a new worker per request pays isolate startup (tens of ms and several MB) — use a pool (Piscina) in production. Data passed is structured-cloned; large buffers can be **transferred** (zero-copy) with a transfer list. `cluster` doubles memory per core and makes K8s CPU limits confusing.

**Follow-ups & traps:**
- *"On Kubernetes?"* One process per pod, no `cluster`; use worker pools for CPU work.
- *"Share state between cluster workers?"* No shared memory — use Redis.
- *"Sticky sessions for WebSockets with cluster?"* Needed, or use a Redis adapter.

> **Say it (30 sec):** "cluster forks one full Node process per core sharing a port — good for a bare VM, and the primary restarts crashed workers. worker_threads run CPU work on another thread in the same process, talking by messages, so the main loop keeps answering health checks — I showed fib(40) in a worker while /health stays at a millisecond. On Kubernetes I skip cluster and scale pods, and use a worker pool for CPU work."

## Q31. Log a request id everywhere with `AsyncLocalStorage`
`★★☆ Should-know` · `Asked ~40/100 (est.)` · `India: GCC · Mid-product · AI-consult` · `Also: EU · US`

**Problem:** every log line in a request — even deep in a payment service, after several `await`s — must include that request's id, without passing `req` around.

**What is tested:** async context, why globals fail, middleware design (Q18).

**Visual idea:**

```mermaid
sequenceDiagram
  participant R1 as Request R1
  participant R2 as Request R2
  participant L as Logger
  R1->>L: 1. log charging, store says R1
  R2->>L: 2. log charging, store says R2
  R1->>L: 3. after await, log charged, store still R1
  R2->>L: 4. after await, log charged, store still R2
```

**Approach in plain English:** create one `AsyncLocalStorage`. In the first middleware, read or create the id and call `als.run({ requestId }, next)`. Everything that runs from `next` — including after awaits and timers — sees that store. The logger reads it.

**Solution:**

```js
import { AsyncLocalStorage } from 'node:async_hooks';
import { randomUUID } from 'node:crypto';

export const als = new AsyncLocalStorage();

export function requestContext(req, res, next) {
  const incoming = req.get('x-request-id');
  const requestId = /^[\w-]{8,64}$/.test(incoming ?? '') ? incoming : randomUUID();
  res.set('x-request-id', requestId);
  als.run({ requestId }, next);
}

export function log(msg, extra = {}) {
  const { requestId } = als.getStore() ?? {};
  console.log(JSON.stringify({ msg, requestId, ...extra }));
}

// deep inside a service — no req parameter needed
export async function chargeCard(amountPaise) {
  log('charging', { amountPaise });
  await gateway.charge(amountPaise);
  log('charged');
}
```

**Line-by-line explanation:**
1–2. ALS from `node:async_hooks`; UUIDs from crypto.
4. One shared instance for the app.
6–7. Reuse the caller's id (from a gateway or another service) so logs join across services.
8. Only accept a safe-looking id — headers are user input (log injection).
9. Echo it back so support can ask the user for it.
10. Run the rest of the middleware chain inside this store.
13–16. The logger reads the current store; outside a request it is `undefined`.
19–23. A service function logs twice around an `await`; both lines get the same id with no `req` argument.

**Dry run** (R1 and R2 interleave):

| Step | Running | `getStore().requestId` | Log line |
|---|---|---|---|
| 1 | R1 `chargeCard` | `r1` | charging r1 |
| 2 | R1 awaits gateway; R2 starts | `r2` | charging r2 |
| 3 | R1 resumes | `r1` | charged r1 |
| 4 | R2 resumes | `r2` | charged r2 |

With a global variable, step 3 would print `r2`.

**Edge cases + complexity:** tiny overhead per async operation. Some old callback-based libraries (custom connection pools) lose the context — wrap callbacks with `AsyncResource.bind`. In production use `pino` with a `mixin` that reads the store, and let OpenTelemetry add trace ids.

**Follow-ups & traps:**
- *"Why not `als.enterWith`?"* It changes the context for the rest of the current sync execution and is easy to leak; `run` is scoped.
- *"Trust the incoming header?"* Validate length/charset.
- *"Store the whole `req`?"* Keep the store small: ids, tenant, user.

> **Say it (30 sec):** "First middleware reads or creates the request id, validates it, echoes it in the response, and runs the rest of the chain inside AsyncLocalStorage.run. Any code below — after awaits, timers, in deep services — calls getStore and the logger adds the id automatically. A global would be overwritten by interleaved requests. In production pino's mixin reads the store and OpenTelemetry adds trace ids."

## Q32. Explain the CommonJS module wrapper and the require cache
`★★☆ Should-know` · `Asked ~45/100 (est.)` · `India: Service · Mid-product` · `Also: EU`

**Problem:** where do `require`, `module`, `exports`, `__dirname` come from in a CommonJS file? Why does a module's top-level code run only once? Predict the output:

```js
// counter.js
let count = 0;
module.exports = { inc: () => ++count };
// main.js
const a = require('./counter');
const b = require('./counter');
console.log(a === b, a.inc(), b.inc());
delete require.cache[require.resolve('./counter')];
const c = require('./counter');
console.log(c === a, c.inc());
```

**What is tested:** CommonJS internals, singletons, caching, the `exports` vs `module.exports` trap, circular requires.

**Visual idea:**

```mermaid
flowchart TD
  RQ["require counter"] --> RS["Resolve to an absolute path"]
  RS --> CH{"In require.cache?"}
  CH -->|"yes"| RET["Return cached module.exports"]
  CH -->|"no"| WR["Wrap source in a function"]
  WR --> RUN["Run once with exports, require, module, filename, dirname"]
  RUN --> SAVE["Store in cache, return module.exports"]
```

**Approach in plain English:** Node does not run your file as-is. It wraps it in a function, so top-level variables are private and the five names are function parameters. After the first run, `module.exports` is cached by resolved path; every later `require` returns the same object.

**Solution — the wrapper Node uses** (printed from `require('module').wrapper` on Node 24):

```js
(function (exports, require, module, __filename, __dirname) {
  // your file's code goes here
});
```

**Line-by-line explanation:**
1. Your code becomes the body of this function.
2. `exports` starts as the same object as `module.exports` — a shortcut.
3. `require` is a per-module function that resolves relative to this file.
4. `module` holds `exports`, `id`, `filename`, `loaded`, `children`.
5. `__filename`, `__dirname` are plain parameters — that is why ESM does not have them (it has `import.meta`).

**Dry run of the puzzle:**

| Step | Cache state | Value |
|---|---|---|
| `a = require` | miss → run counter.js → cache `{inc}` (count=0) | `a` = object X |
| `b = require` | hit | `b` = same X |
| `a === b` | — | `true` |
| `a.inc()` | count 0 → 1 | `1` |
| `b.inc()` | same closure, count 1 → 2 | `2` |
| `delete require.cache[...]` | entry removed | — |
| `c = require` | miss → runs again, new count=0 | `c` = new object Y |
| `c === a`, `c.inc()` | — | `false`, `1` |

**Output (verified on Node 24):** `true 1 2` then `false 1`.

**Edge cases + complexity:**
- **`exports = {...}`** only reassigns the local parameter — `module.exports` is unchanged, so the caller gets `{}`. Use `module.exports = ...` or `exports.x = ...`.
- **Cache key = resolved path:** the same package installed twice in different `node_modules` folders = two separate "singletons" (two DB pools).
- **Circular requires:** if A requires B and B requires A, B gets A's **partially filled** `exports` (whatever A set so far).
- **Resolution order:** core module (`node:fs`) → relative/absolute path (exact, `.js`, `.json`, `.node`, folder `index.js`/`package.json` `main`) → `node_modules` folders walking up.

**Follow-ups & traps:**
- *"How do you hot-reload a module?"* Delete from `require.cache` — only for dev tools; old references still point to the old object.
- *"Is ESM cached too?"* Yes, by URL, but there is no public cache-delete API.
- *"Why is a DB pool module a singleton?"* Because of this cache.

> **Say it (30 sec):** "Node wraps every CommonJS file in a function with exports, require, module, __filename and __dirname as parameters — that's why top-level variables are private. The first require runs the file and caches module.exports by resolved path; later requires return the same object, which is why a DB pool module is a singleton. Reassigning exports breaks the link, circular requires see partial exports, and deleting from require.cache forces a fresh run."

---

## Q33. Build a small REST API: validation, error middleware and pagination
`★★★ Must-know` · `Asked ~65/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Problem:** in 45 minutes, build `GET /orders` (list the user's orders, 20 per page) and `POST /orders` (create one). Bad input must return 400 with details. Unknown errors must return 500 without a stack trace. The list must be paginated.

```text
GET /orders?limit=20            → { items: [...20], nextCursor: 20 }
GET /orders?limit=20&cursor=20  → { items: [...20], nextCursor: 40 }
POST /orders { sku: "", qty: 0 } → 400 { code: "BAD_BODY", issues: [...] }
```

**What is tested:** Express basics, input validation, status codes, one central error handler (C5), and pagination that stays fast on big tables.

**Visual idea — cursor pagination:**

```mermaid
flowchart LR
  P1["Page 1 - cursor 0"] -->|"ids 1 to 20, next 20"| P2["Page 2 - cursor 20"]
  P2 -->|"ids 21 to 40, next 40"| P3["Page 3 - cursor 40"]
  P3 -->|"ids 41 to 45, next null"| E["End"]
```

*What to notice:* each page starts **after** the last id seen. The DB jumps there with the index. It does not count and skip rows.

**Approach in plain English:**
1. Parse JSON with a size limit.
2. Describe the valid query and body with Zod schemas (a schema is a description of the allowed shape).
3. In each route, validate first. On failure, return 400 with the issues.
4. For the list, use **cursor pagination** (start after the last id you sent). Fetch `limit + 1` rows. If you get the extra row, there is a next page.
5. Send any other error to `next(err)`. One error middleware at the end builds the response.

**Solution — part 1 (setup and list):**

```js
import express from 'express';
import { z } from 'zod';
const app = express();
app.use(express.json({ limit: '100kb' }));

const ListQuery = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(20),
  cursor: z.coerce.number().int().min(0).default(0),
});

app.get('/orders', async (req, res, next) => {
  try {
    const q = ListQuery.safeParse(req.query);
    if (!q.success) {
      return res.status(400).json({ code: 'BAD_QUERY', issues: q.error.issues });
    }
    const { limit, cursor } = q.data;
    const { rows } = await db.query(
      `SELECT id, sku, qty FROM orders
       WHERE user_id = $1 AND id > $2 ORDER BY id LIMIT $3`,
      [req.user.id, cursor, limit + 1]);
    const items = rows.slice(0, limit);
    const nextCursor = rows.length > limit ? items.at(-1).id : null;
    res.json({ items, nextCursor });
  } catch (err) { next(err); }
});
```

**Line-by-line explanation:**
1–4. Create the app. The JSON body parser rejects bodies over 100 KB with 413.
6–9. The query schema. `z.coerce.number()` turns the string `"20"` from the URL into the number 20. `limit` must be 1–100, default 20. `cursor` defaults to 0 (start).
11. The list route. `try/catch` sends DB errors to `next(err)` (needed in Express 4; Express 5 does it for you).
13–16. Validate the query. On failure, return 400 with Zod's issue list.
17. Take the clean values.
18–21. Parameterised SQL (values sent separately, so no SQL injection). `id > cursor` + `ORDER BY id` uses the primary-key index. We ask for one extra row.
22. Keep only `limit` rows for the response.
23. If the extra row came back, there is a next page. The next cursor is the last id we sent.
24. Respond with items and the cursor.

**Solution — part 2 (create and errors):**

```js
const NewOrder = z.object({
  sku: z.string().min(1).max(40),
  qty: z.number().int().positive().max(50),
});

app.post('/orders', async (req, res, next) => {
  try {
    const b = NewOrder.safeParse(req.body);
    if (!b.success) {
      return res.status(400).json({ code: 'BAD_BODY', issues: b.error.issues });
    }
    const { rows } = await db.query(
      'INSERT INTO orders(user_id, sku, qty) VALUES ($1, $2, $3) RETURNING id, sku, qty',
      [req.user.id, b.data.sku, b.data.qty]);
    res.status(201).location(`/orders/${rows[0].id}`).json(rows[0]);
  } catch (err) { next(err); }
});

app.use((req, res) => res.status(404).json({ code: 'NOT_FOUND' }));
app.use((err, req, res, _next) => {
  req.log?.error({ err }, 'request failed');
  const status = err.status ?? err.statusCode ?? 500;   // 413 from the body parser
  res.status(status).json({ code: status === 500 ? 'INTERNAL' : err.type ?? 'ERROR' });
});
```

**Line-by-line explanation:**
1–4. The body schema: a non-empty SKU, and a whole-number quantity from 1 to 50.
6–11. Validate the body. Unknown keys (like `price`) are stripped, so the client cannot set the price.
12–14. Insert with parameters and get the new row back with `RETURNING`.
15. 201 Created, plus a `Location` header pointing to the new resource.
19. The 404 handler runs only when no route matched.
20. The error middleware has 4 arguments — that is how Express knows it handles errors. It is registered last.
21. Log the full error on the server only.
22. Use the error's own status (the body parser sets 413 or 400), else 500.
23. Send a safe code. Never send the stack.

**Dry run** (user has 45 orders, ids 1–45, `limit=20`):

| Request | SQL returns | Response |
|---|---|---|
| `cursor=0` | ids 1–21 (21 rows) | items 1–20, `nextCursor: 20` |
| `cursor=20` | ids 21–41 (21 rows) | items 21–40, `nextCursor: 40` |
| `cursor=40` | ids 41–45 (5 rows) | items 41–45, `nextCursor: null` |
| `limit=500` | — | 400 `BAD_QUERY` (max 100) |

How to read this table: every page asks for one extra row. Only the last page comes back short, so `nextCursor` becomes `null` there. The client simply follows `nextCursor` until it is `null`.

**Edge cases + complexity:** each page is O(limit) with the index, even at page 10,000. **Offset pagination** (`OFFSET 200000`) makes Postgres read and throw away 2 lakh rows, so deep pages get slow. Offset also skips or repeats rows when new orders are added between page loads. Cursor pagination does not. Sorting by `created_at` needs a cursor of `(created_at, id)` to break ties.

**Follow-ups & traps:**
- *"Why `limit + 1`?"* To know if a next page exists without a second `COUNT(*)` query. Counting a big table is slow.
- *"Why not trust `req.body` after `express.json()`?"* The parser only checks it is JSON. It does not check types or fields.
- *"Where is auth?"* A `requireAuth` middleware (Q27) runs before these routes and sets `req.user`.

> **Say it (30 sec):** "I set a JSON body limit, describe the query and body with Zod, and validate first in each route, returning 400 with the issues. The list uses cursor pagination: id greater than the cursor, ordered by id, fetching limit plus one to know if there's a next page. That stays fast on deep pages, unlike OFFSET. Inserts use parameters and return 201 with a Location header. Every other error goes to next, and one 4-argument error middleware logs it and returns a safe code."

## Q34. Fix the async bugs (forEach + await, missing await, return without await, sequential vs parallel)
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Problem:** the interviewer shows four short functions. Each one has a bug. Say what prints, why, and fix it. (All outputs below were run on Node 24.)

```js
const getBalance = (id) => new Promise((r) => setTimeout(() => r(id * 100), 50));

async function total(ids) {                       // Bug 1
  let sum = 0;
  ids.forEach(async (id) => { sum += await getBalance(id); });
  return sum;
}
async function isBlocked(id) {                    // Bug 2
  const user = getUser(id);                       // returns a Promise
  return !user.active;
}
async function save(x) {                          // Bug 3
  try { return db.insert(x); } catch (e) { return 'saved later'; }
}
async function totalSlow(ids) {                   // Bug 4
  let sum = 0;
  for (const id of ids) sum += await getBalance(id);
  return sum;
}
```

**What is tested:** how `async`/`await` really works, Promises vs values, and where `try/catch` can catch a rejection.

**Visual idea — Bug 1 timeline:**

```mermaid
sequenceDiagram
  participant T as total
  participant F as forEach callbacks
  participant P as getBalance timers
  T->>F: 1. Start 3 async callbacks
  F->>P: 2. Each one awaits, returns a Promise at once
  T-->>T: 3. forEach ignores the Promises, return sum which is 0
  P-->>F: 4. 50 ms later sums are added, too late
```

**Approach in plain English:** for each bug, ask two questions. "Is this a Promise or a value?" and "Who is waiting for this Promise?". If nobody awaits it, the result arrives too late, or its error is lost.

**Solution:**

```js
// Bug 1 fix: wait for all of them
async function total(ids) {
  const balances = await Promise.all(ids.map(getBalance));
  return balances.reduce((a, b) => a + b, 0);
}
// Bug 2 fix: await the Promise before reading a field
async function isBlocked(id) {
  const user = await getUser(id);
  return !user.active;
}
// Bug 3 fix: "return await" inside try, so catch can see the rejection
async function save(x) {
  try { return await db.insert(x); } catch (e) { return 'saved later'; }
}
// Bug 4 fix: independent calls can run in parallel
async function totalFast(ids) {
  const balances = await Promise.all(ids.map(getBalance));
  return balances.reduce((a, b) => a + b, 0);
}
```

**Line-by-line explanation:**
1. **Bug 1 —** `forEach` does not wait for async callbacks. It calls them and throws away their Promises. So `total([1,2,3])` returns **0**. The fix maps each id to a Promise and waits for all of them with `Promise.all`. Result: 600.
2. **Bug 2 —** without `await`, `user` is a Promise. `user.active` is `undefined`, so `!undefined` is `true`. Every user looks blocked. The fix awaits first. A lint rule (`no-floating-promises` / `require-await`) catches this.
3. **Bug 3 —** `return db.insert(x)` returns the Promise **before** it rejects. The function has already left the `try` block. So `catch` never runs and the caller gets the rejection ("DB down" in our run). `return await` keeps the function inside `try` until the Promise settles.
4. **Bug 4 —** this is correct but slow. Each `await` waits for the previous one. 3 calls × 50 ms = ~150 ms. The calls do not depend on each other, so `Promise.all` runs them together: ~50 ms.

**Dry run (measured):**

| Function | Output | Time |
|---|---|---|
| `total([1,2,3])` buggy | `0` | ~0 ms |
| `total([1,2,3])` fixed | `600` | ~50 ms |
| `totalSlow([1,2,3])` | `600` | ~152 ms |
| `totalFast([1,2,3])` | `600` | ~52 ms |
| `save(x)` buggy, DB down | rejects "DB down" | — |
| `save(x)` fixed | `'saved later'` | — |

How to read this table: the buggy `total` returns at once with 0, because nobody waited. Sequential and parallel give the same answer, but parallel is about 3 times faster here. The `save` rows show that `try/catch` only catches what you `await`.

**Edge cases + complexity:**
- `Promise.all` **fails fast**: one rejection rejects the whole thing. Use `Promise.allSettled` when you need every result.
- `Promise.all` on **10,000** ids starts 10,000 calls at once. That can exhaust the DB pool or hit a partner rate limit. Use a concurrency limit (Q39).
- Keep sequential `for...of` + `await` when order matters or each step needs the previous result (for example, ledger postings).

**Follow-ups & traps:**
- *"Does `map` with async work?"* Yes, it returns an array of Promises. You still must `await Promise.all(...)`.
- *"Is `return await` always needed?"* Only inside `try/catch` (or `finally`). Elsewhere `return promise` is fine.
- *"How do you find these in a big codebase?"* ESLint rules for floating promises, and the crash stack from `unhandledRejection`.

> **Say it (30 sec):** "forEach doesn't wait for async callbacks, so the sum is returned as 0 — I use Promise.all over map, or for-of with await when order matters. A missing await gives you a Promise, so reading a field gives undefined. Returning a promise inside try without await means catch never sees the rejection — use return await there. And a loop of independent awaits is correct but slow; Promise.all runs them together, with a concurrency limit when the list is big."

## Q35. Build a worker-thread pool for CPU work
`★★☆ Should-know` · `Asked ~45/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU · US`

**Problem:** Q30 starts a new worker per request, which is slow. Build a pool: create N workers once, give each task to a free worker, and queue tasks when all are busy. If a worker crashes, replace it.

```js
const pool = new WorkerPool(new URL('./fib-worker.mjs', import.meta.url), 2);
await Promise.allSettled([30, 31, 32, -1, 25].map((n) => pool.run(n)));
// fulfilled 832040, 1346269, 2178309 · rejected 'negative' · fulfilled 75025
```

**What is tested:** `worker_threads`, a task queue, Promises that resolve later, error handling, and cleanup of listeners.

**Visual idea:**

```mermaid
flowchart LR
  T["run task"] --> Q["Waiting queue"]
  Q --> N{"Free worker?"}
  N -->|"yes"| W["Worker runs, posts result"]
  N -->|"no"| Q
  W -->|"message"| R["Resolve, worker back to idle"]
  W -->|"error"| X["Reject, replace the worker"]
```

**Approach in plain English:**
1. Keep two lists: idle workers and waiting tasks.
2. `run(data)` returns a Promise and pushes `{ data, resolve, reject }` to the waiting list.
3. `#next()` pairs one idle worker with one waiting task.
4. When the worker answers, resolve, put the worker back, and call `#next()` again.
5. If the worker throws, it dies. Reject the task and start a fresh worker.

**Solution** (tested on Node 24):

```js
import { Worker } from 'node:worker_threads';
export class WorkerPool {
  #file; #idle = []; #queue = [];
  constructor(file, size = 4) {
    this.#file = file;
    for (let i = 0; i < size; i++) this.#idle.push(new Worker(file));
  }
  run(data) {
    return new Promise((resolve, reject) => {
      this.#queue.push({ data, resolve, reject });
      this.#next();
    });
  }
  #next() {
    if (this.#idle.length === 0 || this.#queue.length === 0) return;
    const worker = this.#idle.pop();
    const { data, resolve, reject } = this.#queue.shift();
    const onMessage = (value) => {
      worker.off('error', onError);
      this.#idle.push(worker);
      this.#next();
      resolve(value);
    };
    const onError = (err) => {
      worker.off('message', onMessage);
      this.#idle.push(new Worker(this.#file));   // replace the dead worker
      this.#next();
      reject(err);
    };
    worker.once('message', onMessage);
    worker.once('error', onError);
    worker.postMessage(data);
  }
  close() { return Promise.all(this.#idle.map((w) => w.terminate())); }
}
```

The worker file:

```js
// fib-worker.mjs
import { parentPort } from 'node:worker_threads';
const fib = (n) => (n < 2 ? n : fib(n - 1) + fib(n - 2));
parentPort.on('message', (n) => {
  if (n < 0) throw new Error('negative');
  parentPort.postMessage(fib(n));
});
```

**Line-by-line explanation:**
3. Private fields: the worker file path, idle workers, waiting tasks.
4–7. Start all workers once. Each is a thread with its own V8 isolate (its own JS engine copy). Startup cost is paid once, not per task.
8–13. `run` returns a Promise. We save its `resolve` and `reject` with the task, and try to start it.
14–15. Nothing to do if no worker is free or no task is waiting.
16–17. Take one worker and the oldest task (first in, first out).
18–23. On a result: remove the error listener, return the worker to idle, start the next task, resolve.
24–29. On an error: the worker thread has died. Remove the message listener, add a **new** worker, start the next task, reject.
30–31. `once` adds listeners that remove themselves after one call. We also remove the other one, so listeners never pile up (a leak — C6).
32. Send the task data. It is copied (structured clone), not shared.
34. `close` stops idle workers. Call it after all tasks finish.
Worker file: it listens for messages, computes, and posts the answer. A `throw` inside the worker becomes an `'error'` event in the main thread.

**Dry run** (pool of 2, tasks 30, 31, 32, −1, 25):

| Step | Idle | Running | Waiting | Event |
|---|---|---|---|---|
| 1 | W1, W2 | — | 30, 31, 32, −1, 25 | 5 tasks added |
| 2 | — | W2: 30, W1: 31 | 32, −1, 25 | both busy |
| 3 | — | W2: 32, W1: 31 | −1, 25 | 30 done → 832040 |
| 4 | — | W2: 32, W1: −1 | 25 | 31 done → 1346269 |
| 5 | — | W2: 32, W3: 25 | — | W1 throws → reject, W3 created |
| 6 | W2, W3 | — | — | 25 and 32 done |

How to read this table: at most 2 tasks run at the same time, because the pool has 2 workers. The bad task (−1) kills W1, so W3 takes its place and the pool size stays 2. All five tasks finished in ~37 ms in our run.

**Edge cases + complexity:** O(1) per task, plus the copy of data. Pick pool size ≈ CPU cores available to the pod; more threads than cores only adds switching. A task that never answers blocks a worker forever — add a timeout that calls `worker.terminate()`. For large Buffers, pass them in a transfer list to avoid copying. In production, the `piscina` library does all of this.

**Follow-ups & traps:**
- *"Why not `async` instead of a worker?"* `async` does not move CPU work off the main thread. Only threads or processes do.
- *"Why remove the other listener?"* Without it, every task adds listeners to the same worker. After 10 tasks you get `MaxListenersExceededWarning`.
- *"Back to idle after an error?"* No. The thread is gone. You must create a new one.

> **Say it (30 sec):** "I create N workers once and keep an idle list and a task queue. run returns a Promise and stores its resolve and reject with the task. A pump pairs a free worker with the oldest task; on message it resolves and returns the worker to idle, on error it rejects and starts a replacement because the thread is dead. I clean up the other listener each time to avoid leaks, size the pool to the pod's cores, and use Piscina in production."

## Q36. Write a graceful-shutdown HTTP server
`★★☆ Should-know` · `Asked ~50/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Problem:** write `startServer(handler, options)` that serves HTTP. On `SIGTERM` or `SIGINT`, it must: fail `/readyz`, keep serving for `drainMs`, stop accepting, let running requests finish, run `onClose` (close DB/Redis), and exit 0. If stuck, exit 1 after `hardMs`.

**What is tested:** signals, the `http` module, timers, `server.close`, and the order of the shutdown steps (C7).

**Visual idea:**

```mermaid
flowchart LR
  S["SIGTERM"] --> R["draining true, readyz 503"]
  R --> W["Wait drainMs, still serving"]
  W --> C["server.close, close idle sockets"]
  C --> F["Running requests finish"]
  F --> O["onClose - DB and Redis"]
  O --> E["exit 0"]
  S -.->|"hardMs safety timer"| X["exit 1"]
```

**Approach in plain English:**
1. Keep two values: `draining` (true after the signal) and `inFlight` (requests running now).
2. `/readyz` returns 503 when draining, so the load balancer stops sending traffic.
3. On the signal, start a safety timer first. Then wait a few seconds while still serving.
4. Call `server.close()`. Its callback runs when every connection has ended.
5. In that callback, close pools and exit 0.

**Solution** (tested on Node 24):

```js
import http from 'node:http';

export function startServer(handler, opts = {}) {
  const { port = 3000, drainMs = 5000, hardMs = 25_000, onClose = async () => {} } = opts;
  let draining = false;
  let inFlight = 0;
  const server = http.createServer((req, res) => {
    if (req.url === '/readyz') {
      res.statusCode = draining ? 503 : 200;
      return res.end();
    }
    inFlight++;
    res.on('close', () => { inFlight--; });
    handler(req, res);
  });
  async function shutdown(signal) {
    console.log(`${signal}: draining, in-flight=${inFlight}`);
    draining = true;
    setTimeout(() => process.exit(1), hardMs).unref();
    await new Promise((r) => setTimeout(r, drainMs));
    server.close(async () => {
      await onClose();
      console.log('closed cleanly');
      process.exit(0);
    });
    server.closeIdleConnections();
  }
  process.once('SIGTERM', shutdown);
  process.once('SIGINT', shutdown);
  return server.listen(port);
}
```

**Line-by-line explanation:**
4. Options with safe defaults: 5 s drain, 25 s hard stop (below Kubernetes's default 30 s).
5–6. The two pieces of state.
7–15. The server. `/readyz` answers 200 or 503. Every other request counts as in flight until its response closes, then goes to your handler.
16. The shutdown function receives the signal name.
17. Log how many requests are still running — useful in incident reviews.
18. Flip readiness.
19. Safety net: force exit 1 after `hardMs`. `unref()` means this timer alone does not keep the process alive.
20. Keep serving for `drainMs`, because the load balancer needs time to stop sending traffic.
21–25. Stop accepting new connections. The callback runs after the last connection ends. Then close pools and exit 0.
26. Close idle keep-alive sockets now, instead of waiting for their timeout.
28–29. Handle both `SIGTERM` (Kubernetes) and `SIGINT` (Ctrl+C). `once` avoids running shutdown twice.

**Dry run** (our test: handler takes 1.5 s, `drainMs` 300 ms, SIGTERM sent 0.2 s after a request started):

| Time | Event | Output |
|---|---|---|
| 0 ms | slow request starts | in-flight = 1 |
| 200 ms | SIGTERM | `SIGTERM: draining, in-flight=1` |
| 300 ms | `GET /readyz` | 503 |
| 500 ms | drain wait ends → `server.close()` | no new connections |
| ~1,500 ms | slow request finishes | client gets `done` |
| ~1,500 ms | close callback → `onClose` | `db closed`, `closed cleanly`, exit code 0 |

How to read this table: the running request was never cut. It finished normally, and only then were the pools closed. The same logic, as a testable class, is in the drill file (`GracefulShutdownManager`).

**Edge cases + complexity:** WebSockets and long polls keep `close()` waiting — tell those clients to reconnect, or count them and end them near `hardMs`. Background jobs (queue workers) need their own "stop taking new jobs, finish current" step. Node must be PID 1 to receive `SIGTERM` (use exec-form `CMD`).

**Follow-ups & traps:**
- *"Why wait before `close()`?"* Kubernetes removes the pod from endpoints asynchronously. Requests can still arrive for a few seconds.
- *"Why not close the DB first?"* Running requests still need it. Close it last.
- *"Why a hard timer?"* One stuck request must not delay the pod until SIGKILL.

> **Say it (30 sec):** "The server tracks a draining flag and in-flight count. On SIGTERM it starts a 25-second safety timer, flips readiness to 503, keeps serving for a few seconds while the load balancer catches up, then calls server.close and closes idle keep-alive sockets. When the last connection ends, it closes the database and Redis and exits 0. Running requests are never cut, and the hard timer guarantees we exit before Kubernetes sends SIGKILL."

## Q37. Write a fetch wrapper with timeout and retries
`★★★ Must-know` · `Asked ~60/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**Problem:** write `fetchWithRetry(url, opts, cfg)`. Each try has a timeout. Retry on network errors, timeouts, 5xx and 429 — with exponential backoff and jitter. Never retry a POST unless it has an idempotency key. Return the last response or throw the last error.

```text
Server: 1st call → 503, 2nd call → no answer (times out), 3rd call → 200 "ok"
fetchWithRetry(url, {}, { timeoutMs: 300 })
  → 200 "ok" after 3 attempts (~870 ms in our run)
```

**What is tested:** `AbortSignal.timeout`, which errors are worth retrying, backoff maths, and idempotency (Q43).

**Visual idea:**

```mermaid
sequenceDiagram
  participant C as fetchWithRetry
  participant S as Partner API
  C->>S: 1. Try 1
  S-->>C: 2. 503, wait about 100 to 200 ms
  C->>S: 3. Try 2
  S--xC: 4. No answer, timeout after 300 ms, wait about 200 to 400 ms
  C->>S: 5. Try 3
  S-->>C: 6. 200 ok, return it
```

**Approach in plain English:**
1. Decide once if this call is safe to repeat: GET, HEAD, PUT, DELETE, or any call with an `Idempotency-Key`.
2. Loop. Each try uses `AbortSignal.timeout(timeoutMs)` so it cannot hang.
3. A 2xx/3xx/4xx (except 429) is a final answer — return it. A 400 will not get better by retrying.
4. On 5xx, 429, timeout or network error: if we can retry and have tries left, wait and try again.
5. Wait time doubles each try (200, 400, 800 ms). Use a random value in the upper half, so many pods do not retry at the same moment.

**Solution** (tested on Node 24):

```js
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const SAFE = new Set(['GET', 'HEAD', 'PUT', 'DELETE']);

export async function fetchWithRetry(url, opts = {}, cfg = {}) {
  const { retries = 3, timeoutMs = 2000, baseMs = 200 } = cfg;
  const method = (opts.method ?? 'GET').toUpperCase();
  const canRetry = SAFE.has(method) || Boolean(opts.headers?.['Idempotency-Key']);
  for (let attempt = 0; ; attempt++) {
    let res;
    try {
      res = await fetch(url, { ...opts, signal: AbortSignal.timeout(timeoutMs) });
    } catch (err) {                             // timeout or network error
      if (!canRetry || attempt >= retries) throw err;
    }
    if (res && res.status < 500 && res.status !== 429) return res;
    if (res && (!canRetry || attempt >= retries)) return res;
    const delay = baseMs * 2 ** attempt;          // 200, 400, 800 ms
    await sleep(delay / 2 + Math.random() * (delay / 2));
  }
}
```

**Line-by-line explanation:**
1. A small helper: a Promise that resolves after `ms`.
2. HTTP methods that are idempotent by definition.
5. Defaults: 3 retries (so up to 4 tries), 2 s per try, 200 ms base wait.
6–7. Decide if repeating is safe. A POST without a key could create two payments.
8. Loop forever; the `return` and `throw` lines end it.
10–14. One try with its own timeout. On timeout, fetch rejects with a `TimeoutError`; on a network failure, with a `TypeError`. If we cannot retry, rethrow.
15. Any non-retryable status is a final answer.
16. Retryable status but no retries left (or unsafe): return the last response, so the caller can read it.
17. Exponential backoff: 200 × 2^attempt.
18. Jitter (random spread): wait between half and the full delay.

**Dry run** (the test server above, `timeoutMs` 300):

| Attempt | Result | Action | Wait |
|---|---|---|---|
| 0 | 503 | retryable, tries left | 100–200 ms |
| 1 | no answer → `TimeoutError` at 300 ms | retryable | 200–400 ms |
| 2 | 200 `ok` | return | — |

How to read this table: two failures of different kinds were both handled the same way. Total time was ~870 ms in our run: one fast 503, one 300 ms timeout, two backoff waits, one success.

**Edge cases + complexity:** worst case time ≈ tries × timeout + sum of waits. With defaults: 4 × 2 s + ~1.4 s ≈ 9.4 s. Make sure this fits inside **your own** request timeout. Honour a `Retry-After` header on 429 when present. Read or cancel the body of discarded responses (`res.body?.cancel()`), or sockets stay busy. For a partner that is down for minutes, add a circuit breaker (Q44).

**Follow-ups & traps:**
- *"Retry a POST payment on timeout?"* Only with an idempotency key. The first call may have succeeded.
- *"Retry 400 or 401?"* No. The same request will fail the same way.
- *"Why jitter?"* Without it, 50 pods retry at the same millisecond and hit the partner again together (a thundering herd).

> **Say it (30 sec):** "Each try gets its own AbortSignal timeout so nothing hangs. I retry only network errors, timeouts, 5xx and 429, and only for idempotent methods or calls with an idempotency key — never a plain POST payment. The wait doubles each time with jitter, so pods don't retry together. 4xx is a final answer. I keep the total retry time inside my own request timeout, and for a partner that's down for longer I put a circuit breaker around it."

## Q38. Build an in-memory cache with TTL and a size limit
`★★☆ Should-know` · `Asked ~50/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU · US`

**Problem:** build `TtlCache` with `get(key)` and `set(key, value, ttlMs?)`. Entries expire after their TTL (time to live). When the cache holds more than `max` entries, remove the least recently used one (LRU).

```js
const c = new TtlCache({ ttlMs: 50, max: 2 });
c.set('a', 1); c.set('b', 2); c.get('a'); c.set('c', 3);
c.get('a'); // 1      c.get('b'); // undefined (evicted)     c.get('c'); // 3
// 60 ms later: c.get('a') → undefined (expired)
```

**What is tested:** `Map` insertion order, time handling, eviction rules, and memory awareness (C6).

**Visual idea:**

```mermaid
flowchart LR
  OLD["Oldest - evict first"] --> M1["b"] --> M2["a, just read so moved"] --> NEW["c, newest"]
```

*What to notice:* a `Map` remembers insertion order. Deleting and re-adding a key moves it to the "newest" end. So the first key is always the least recently used.

**Approach in plain English:**
1. Store `{ value, expires }` per key in a `Map`.
2. `get`: if missing, return `undefined`. If expired, delete it and return `undefined`. Else move it to the end and return the value.
3. `set`: delete the old entry, add the new one at the end, and if the size is over `max`, delete the first key.

**Solution** (tested on Node 24):

```js
export class TtlCache {
  #map = new Map(); // key -> { value, expires }
  constructor({ ttlMs = 60_000, max = 1000 } = {}) {
    this.ttlMs = ttlMs;
    this.max = max;
  }
  get(key) {
    const entry = this.#map.get(key);
    if (!entry) return undefined;
    if (Date.now() >= entry.expires) {          // expired: remove lazily
      this.#map.delete(key);
      return undefined;
    }
    this.#map.delete(key);                       // move to the end = recently used
    this.#map.set(key, entry);
    return entry.value;
  }
  set(key, value, ttlMs = this.ttlMs) {
    this.#map.delete(key);
    this.#map.set(key, { value, expires: Date.now() + ttlMs });
    if (this.#map.size > this.max) this.#map.delete(this.#map.keys().next().value);
  }
  get size() { return this.#map.size; }
}
```

**Line-by-line explanation:**
2. A private `Map` holds the entries.
3–6. Default TTL 60 s and max 1,000 entries. A cap is what makes it safe from leaks.
8–9. Missing key → `undefined`.
10–13. Expired → delete now and miss. This is **lazy expiry**: we clean up when someone asks.
14–15. Move the key to the newest end by deleting and re-adding it.
18–20. `set` always re-inserts, so the key becomes newest. Each key can have its own TTL.
21. Over the limit → delete the first (oldest) key. `keys().next().value` gets it in O(1).

**Dry run** (`ttlMs` 50, `max` 2):

| Step | Map order (oldest → newest) | Result |
|---|---|---|
| `set a` | a | — |
| `set b` | a, b | — |
| `get a` | b, a | 1 |
| `set c` | b, a, c → evict b → a, c | — |
| `get b` | a, c | `undefined` |
| 60 ms later `get a` | c | `undefined` (expired, removed) |

How to read this table: reading `a` saved it from eviction. `b` was the least recently used, so it was removed when `c` arrived. After 60 ms, `a` had expired and was removed on read.

**Edge cases + complexity:** `get` and `set` are O(1). Expired keys that nobody reads stay until evicted by size — add a `setInterval(...).unref()` sweep if memory matters. Each pod has its own copy, so pods can disagree for up to one TTL; use Redis when all pods must see the same value. Caching `undefined` as a value would look like a miss — store `null` instead. For stampede protection, add single flight (Q58).

**Follow-ups & traps:**
- *"Why not a plain object?"* A `Map` keeps insertion order, allows any key type, and has a fast `size`.
- *"Unbounded cache?"* That is the classic leak in C6. Always set `max`.
- *"Use the `lru-cache` package?"* Yes in production. It also supports TTL and size by bytes.

> **Say it (30 sec):** "I store value and expiry per key in a Map. get deletes expired entries lazily and moves hits to the end by delete-and-set, so the Map's first key is always the least recently used. set re-inserts and, if over max, deletes the first key. Both are O(1). The size cap prevents the classic unbounded-cache leak. Each pod has its own copy, so for shared data I use Redis, and lru-cache in production."

## Q39. Build a job queue with a concurrency limit
`★★★ Must-know` · `Asked ~60/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**Problem:** build `JobQueue(concurrency)`. `add(task)` takes an async function and returns a Promise for its result. At most `concurrency` tasks run at the same time; the rest wait in order. One failing task must not stop the others. (The browser-side version for a fixed list, `promisePool`, is in [JS core](../JS/01-js-core-closures-this-prototypes-qna.md). This version is long-lived — you can keep adding jobs.)

```js
const q = new JobQueue(2);
await Promise.all([q.add(job('A', 300)), q.add(job('B', 100)),
  q.add(job('C', 200)),
  q.add(() => { throw new Error('D bad'); }).catch((e) => e.message)]);
// → ['A', 'B', 'C', 'D bad']   finish order: B@100ms, A@300ms, C@300ms
```

**What is tested:** Promises created now and resolved later, a running counter, FIFO order, and error isolation.

**Visual idea:**

```mermaid
sequenceDiagram
  participant Q as JobQueue limit 2
  participant A as Job A 300 ms
  participant B as Job B 100 ms
  participant C as Job C 200 ms
  Q->>A: 1. t=0 start A
  Q->>B: 2. t=0 start B
  B-->>Q: 3. t=100 B done, start next
  Q->>C: 4. t=100 start C
  A-->>Q: 5. t=300 A done
  C-->>Q: 6. t=300 C done, queue empty
```

**Approach in plain English:**
1. Keep a waiting list and a `running` count.
2. `add` wraps the task with its `resolve`/`reject` and puts it in the waiting list. Then it calls `pump`.
3. `pump` starts tasks while `running < concurrency` and something is waiting.
4. When a task ends (success or failure), lower `running` and call `pump` again.

**Solution** (tested on Node 24):

```js
export class JobQueue {
  #waiting = [];
  #running = 0;
  constructor(concurrency = 3) { this.concurrency = concurrency; }
  add(task) {
    return new Promise((resolve, reject) => {
      this.#waiting.push({ task, resolve, reject });
      this.#pump();
    });
  }
  #pump() {
    while (this.#running < this.concurrency && this.#waiting.length > 0) {
      const { task, resolve, reject } = this.#waiting.shift();
      this.#running++;
      Promise.resolve()
        .then(task)
        .then(resolve, reject)
        .finally(() => { this.#running--; this.#pump(); });
    }
  }
  get pending() { return this.#waiting.length; }
  get active() { return this.#running; }
}
```

**Line-by-line explanation:**
2–3. The waiting list and how many tasks run now.
4. Maximum tasks at the same time.
5–10. `add` returns a Promise to the caller. We keep its `resolve` and `reject`, so we can settle it later, when the task really runs.
11–12. `pump` fills free slots, oldest task first (`shift`).
14. Count the task as running **before** it starts.
15–16. `Promise.resolve().then(task)` runs the task inside a Promise chain. So a task that **throws synchronously** (like D) becomes a rejection instead of crashing `pump`.
17. Pass the result or error to the caller's Promise.
18. Always free the slot and start the next task — even after a failure.
21–22. Small getters for monitoring.

**Dry run** (concurrency 2):

| Time | Running | Waiting | Event |
|---|---|---|---|
| 0 ms | A, B | C, D | A and B start |
| 100 ms | A, C | D | B done → C starts |
| 300 ms | C, D | — | A done → D starts, D throws at once |
| 300 ms | C | — | D rejected ("D bad"), slot freed |
| 300 ms | — | — | C done |

How to read this table: there are never more than 2 jobs in the "Running" column. D failed, but C still finished and the queue kept working. The measured finish times were B at 100 ms, A at 300 ms, C at 300 ms.

**Edge cases + complexity:** O(1) per job (`shift` is O(n) on big arrays — use a linked list or index for 1 lakh+ jobs). Jobs live only in memory: a crash loses them, so use BullMQ or SQS for anything that must survive (Q47). Add a per-job timeout so one hung job does not hold a slot forever. For "max N per second" (not just N at a time), add a rate limiter.

**Follow-ups & traps:**
- *"Why not `Promise.all` over 10,000 calls?"* It starts all of them at once and can exhaust the DB pool or hit a rate limit (Q34).
- *"Why wrap in `Promise.resolve().then(task)`?"* So a synchronous throw becomes a rejection and the slot is still freed.
- *"Priority jobs?"* Keep two waiting lists and take from the high-priority list first.

> **Say it (30 sec):** "add returns a Promise and stores the task with its resolve and reject in a FIFO list. A pump starts tasks while running is below the limit. Each task runs inside Promise.resolve().then so even a synchronous throw becomes a rejection, and finally always frees the slot and pumps again, so one failure never stalls the queue. It's in-memory, so for jobs that must survive a crash I use BullMQ or SQS."

---

# Part D — Node.js backend scenario questions

These are "what would you do if…" questions. Service companies, GCCs and product firms in India ask them in the second technical round. Each answer follows the same four steps:

1. **Detect** — which graph or log shows the problem?
2. **Find the cause** — which test proves the cause?
3. **Fix now** — what stops the pain today?
4. **Fix forever** — what change stops it from coming back?

In simple words: do not jump to a fix. Show the interviewer how you find the cause first.

## Q40. After a deploy, API p95 latency jumps from 200 ms to 3 s. What do you do?
`★★★ Must-know` · `Asked ~60/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Situation:** you deploy version 2.14 at 3 pm. Within 5 minutes, p95 (95% of requests are faster than this number) goes from 200 ms to 3 s. Error rate is still low. Users on the payments screen complain.

**What the interviewer is testing:** calm incident handling. Do you protect users first (rollback), and then find the cause with data?

**How to think about it:**
1. **Detect.** The latency graph jumps at the exact deploy time. That points to the new code or new config, not to traffic.
2. **Fix now — roll back.** Users come first. Roll back to 2.13 (`kubectl rollout undo`). If latency returns to 200 ms, the cause is inside the diff.
3. **Find the cause.** Open traces (a trace is the full path of one request across code and services) for slow requests. Check which span (one step inside a trace) grew: DB query, partner call, or our own code.
4. **Check common deploy causes.** A new query without an index. A removed cache. A sync call added to the hot path. A smaller DB pool in new config. A new dependency doing DNS or TLS on every call.
5. **Fix forever.** Add the missing index or fix the code. Add a canary release (send 5% of traffic to the new version first) with an automatic rollback when p95 goes up.

```mermaid
flowchart LR
  D["Deploy 2.14 at 3 pm"] --> A["p95 alert, 3 s"]
  A --> RB["Roll back to 2.13"]
  RB --> T["Compare traces 2.13 vs 2.14"]
  T --> SP["Find the span that grew"]
  SP --> FX["Fix, then canary release"]
```

*What to notice:* rollback comes **before** the deep analysis. You debug with the old version safe in production.

**Worked example:** traces show `GET /transactions` has a new span `SELECT ... WHERE merchant_id = $1`. It takes 2.7 s. `EXPLAIN` shows a sequential scan (reading every row) on 40 lakh rows. The new filter has no index. Adding `CREATE INDEX CONCURRENTLY idx_txn_merchant ON transactions(merchant_id)` brings the query to 4 ms.

**What to measure:** p95 and p99 per route, before and after. DB query time per statement (`pg_stat_statements`). Event-loop lag, to rule out our own code. Error rate during the canary.

> **Say it in the interview (60–90 sec):** "First I protect users. The jump lines up with the deploy, so I roll back and confirm latency recovers. That tells me the cause is in the diff. Then I compare traces from the old and new versions and find the span that grew. Usual suspects after a deploy are a new query without an index, a removed cache, a sync call in the hot path, or a config change like a smaller DB pool. After the fix, I add a canary step with automatic rollback on p95, so the next bad deploy only hits 5% of users for a few minutes."

## Q41. Node memory keeps growing and pods restart with OOMKilled. What do you do?
`★★★ Must-know` · `Asked ~65/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Situation:** your order service pods have a 1 GB memory limit. Memory grows about 40 MB per hour. Every night, pods restart with `OOMKilled` (the Linux kernel killed the process for using too much memory). Restarts drop a few in-flight orders.

**What the interviewer is testing:** a method for leaks, not guessing. Do you know heap vs RSS, snapshots and retainers?

**How to think about it:**
1. **Detect.** Plot `heapUsed` and `rss` (total memory of the process) per pod. A leak is a line that keeps rising **after** garbage collection (GC — V8 freeing unused objects). A spike that comes down is not a leak.
2. **Heap or not heap?** If `heapUsed` rises, the leak is in JS objects. If only `rss` rises, look at Buffers, streams that are not drained, or native modules.
3. **Find the cause.** Take one pod out of the load balancer. Take 3 heap snapshots 10 minutes apart under test traffic. Diff them in Chrome DevTools. Follow the **retainers** (the chain of references that keeps an object alive).
4. **Fix now.** Raise the limit a little, or restart pods on a schedule. This buys time only.
5. **Fix forever.** Fix the reference: add an LRU (keep only the most recent N items) or TTL (expire after time), remove listeners, clear timers. Set `--max-old-space-size` to about 75% of the container limit.

```mermaid
flowchart LR
  G["Heap graph rises after GC"] --> P["Pull one pod out of the LB"]
  P --> S["3 heap snapshots, 10 min apart"]
  S --> DF["Diff - what only grows?"]
  DF --> R["Retainers - who holds it?"]
  R --> F["LRU, TTL, remove listener"]
```

*What to notice:* three snapshots, not one. Only objects that grow in all three are the leak.

**Worked example:** snapshots show `Map` entries growing 40k → 55k → 70k. The retainer is `sessionCache` in `auth.js`. It is keyed by request id and never deleted. 40 MB per hour × 24 hours ≈ 960 MB, close to the 1 GB limit. The fix is an LRU of 5,000 entries keyed by user id. Memory becomes flat at ~180 MB. Full leak code and fix: C6.

**What to measure:** `heapUsed` and `rss` per pod over 24 hours. Restart count. GC pause time. After the fix, a flat line for 2 days.

> **Say it in the interview (60–90 sec):** "I first check if it is a real leak: heap-used must keep rising after GC, not just spike. I compare heap and RSS — if only RSS grows, I look at Buffers and streams instead of JS objects. Then I take one pod out of the load balancer, take three heap snapshots ten minutes apart, diff them, and follow the retainers. It is usually an unbounded Map, a listener added per request, or a timer never cleared. I fix the reference with an LRU or TTL, set max-old-space-size to about 75% of the limit, and watch the graph stay flat for two days."

## Q42. CPU is at 100% and every request is slow. You suspect the event loop is blocked. What do you do?
`★★★ Must-know` · `Asked ~62/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**Situation:** a pod shows 100% CPU on one core. All routes are slow, even `/health`. Kubernetes has restarted the pod twice. Traffic is normal.

**What the interviewer is testing:** do you know that one sync function blocks every user, and can you find it with a profile?

**How to think about it:**
1. **Detect.** Event-loop lag p99 (how late timers fire) jumps from ~10 ms to seconds. CPU is 100% on one core only. That pattern means "our JS is busy", not "the DB is slow".
2. **Find the cause.** Take a CPU profile (`node --cpu-prof`, or `clinic flame`) on one pod during the problem. The widest bar in the flame graph is the hot function.
3. **Typical causes.** `JSON.parse` of a huge payload. Sync crypto like `pbkdf2Sync` or `bcrypt.hashSync`. A regex with catastrophic backtracking (the regex engine tries millions of paths on some inputs). `readFileSync` in a handler.
4. **Fix now.** Add input size limits. Block the bad input pattern. Make liveness probes lenient, so busy pods are not killed.
5. **Fix forever.** Use async crypto. Stream big payloads. Use safe regex and length limits. Move CPU work to `worker_threads` or a separate worker service.

```mermaid
sequenceDiagram
  participant U as Users
  participant N as Node main thread
  participant P as CPU profile
  U->>N: 1. Request with 40 MB JSON body
  N->>N: 2. JSON.parse runs 3 s, loop blocked
  U->>N: 3. 300 other requests wait
  P->>N: 4. Profile during the spike
  P-->>U: 5. Hot function is JSON.parse in /import
```

1. A big body arrives. 2. Parsing blocks the only JS thread. 3. Everyone waits, even health checks. 4. A profile is taken at that time. 5. It points to the exact function.

**Code — find the slow route fast:**

```js
const { monitorEventLoopDelay } = require('node:perf_hooks');
const lag = monitorEventLoopDelay({ resolution: 20 });
lag.enable();
app.use((req, res, next) => {
  const start = process.hrtime.bigint();
  res.on('finish', () => {
    const ms = Number(process.hrtime.bigint() - start) / 1e6;
    const lagP99 = lag.percentile(99) / 1e6;
    if (ms > 1000) req.log.warn({ route: req.path, ms, lagP99 });
  });
  next();
});
```

**What this code does, line by line:**
1–3. Start the event-loop delay histogram (C3).
4. A middleware that wraps every request.
5. Record a high-resolution start time.
6. When the response finishes, run the check.
7. Duration in ms (nanoseconds ÷ 1,000,000).
8. Log slow requests together with current lag. Slow route + high lag = this route probably blocks.
10. Continue the chain.

**What to measure:** event-loop lag p99, CPU per core, request p99 per route, pod restarts. After the fix, lag goes back near 10 ms.

> **Say it in the interview (60–90 sec):** "100% on one core with every route slow, even health, tells me our JavaScript is blocking the event loop. I confirm with event-loop lag, which jumps to seconds. Then I take a CPU profile on one pod during the spike — the widest bar shows the hot function. Common causes are JSON.parse of a huge body, sync crypto, a backtracking regex, or readFileSync in a handler. Right away I add body size limits and make liveness lenient so Kubernetes stops killing busy pods. The real fix is async crypto, streaming, safe regex, or moving the work to worker threads."

## Q43. A customer is charged twice because the mobile app retried a payment. How do you stop duplicates?
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**Situation:** a UPI-style app calls `POST /payments` for ₹2,000. The network times out after 10 s, so the app retries. The first request had actually succeeded. The customer is debited ₹4,000.

**What the interviewer is testing:** idempotency (doing it twice gives the same result as doing it once). Do you know idempotency keys and DB constraints?

**How to think about it:**
1. **Detect.** Two payment rows with the same user, amount and a few seconds apart. Complaints about double debit.
2. **Find the cause.** The client cannot know if a timed-out request succeeded. So it retries. The server treats the retry as a new payment.
3. **Fix forever — idempotency key.** The client creates one UUID per payment attempt and sends it in an `Idempotency-Key` header. It sends the **same key** on every retry.
4. The server saves the key with a **unique constraint** in the DB. The first request inserts it and does the work. A retry finds the key and returns the **saved response**, without charging again.
5. If the first request is still running, the retry gets `409 Conflict` or waits.

```mermaid
sequenceDiagram
  participant App as Mobile app
  participant API as Payments API
  participant DB as Postgres
  App->>API: 1. POST /payments, key K1, 2000 rupees
  API->>DB: 2. INSERT key K1, unique, status pending
  API->>DB: 3. Debit and save response for K1
  API--xApp: 4. Response lost, app times out
  App->>API: 5. Retry with the same key K1
  API->>DB: 6. INSERT K1 fails, key exists
  API-->>App: 7. Return saved response, no second debit
```

**Code:**

```js
app.post('/payments', asyncHandler(async (req, res) => {
  const key = req.get('Idempotency-Key');
  if (!key) return res.status(400).json({ code: 'KEY_REQUIRED' });
  const ins = await db.query(
    `INSERT INTO idem_keys(key, user_id, status) VALUES ($1, $2, 'pending')
     ON CONFLICT (key) DO NOTHING RETURNING key`, [key, req.user.id]);
  if (ins.rowCount === 0) {
    const { rows } = await db.query(
      'SELECT status, response FROM idem_keys WHERE key=$1', [key]);
    if (rows[0].status === 'pending') {
      return res.status(409).json({ code: 'IN_PROGRESS' });
    }
    return res.status(200).json(rows[0].response);
  }
  const result = await payments.debit(req.user.id, req.body.paise, key);
  await db.query(`UPDATE idem_keys SET status='done', response=$2 WHERE key=$1`,
    [key, result]);
  res.status(201).json(result);
}));
```

**What this code does, line by line:**
2–3. The key is required. No key, no payment.
4–6. Try to insert the key. The unique constraint makes this atomic (only one request can win).
7. `rowCount === 0` means the key already exists — this is a retry.
8–13. Read the saved row. Still running → 409. Already done → return the saved response.
15. First time: do the real debit. Pass the key to the bank gateway too, if it supports one.
16–17. Save the result for future retries.
18. Respond.

**What to measure:** count of duplicate keys seen (retries saved), count of payments with the same user and amount within 60 s (should drop to zero), 409 rate.

In simple words: the client gives each payment a name. The server never pays the same name twice.

> **Say it in the interview (60–90 sec):** "The client can't know if a timed-out payment went through, so retries are normal. I make the endpoint idempotent. The client creates one idempotency key per payment and reuses it on retries. The server inserts the key with a unique constraint before doing any work. If the insert fails, it's a retry — I return the saved response, or 409 if the first call is still running. The key also goes to the bank gateway. Keys expire after a day or so. This is the same pattern Stripe-style APIs use, and it turns 'charged twice' into 'same answer twice'."

## Q44. A third-party API (say, a KYC provider) becomes slow or goes down. How do you protect your service?
`★★★ Must-know` · `Asked ~68/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**Situation:** your loan app calls a PAN verification API. Normally it answers in 300 ms. Today it takes 30 s or returns 503. Your own API now hangs. Node holds thousands of open requests and memory climbs.

**What the interviewer is testing:** timeouts, retries with backoff, circuit breaker, fallback. Do you know how one slow partner can take down your whole service?

**How to think about it:**
1. **Detect.** Traces show the partner span at 30 s. Your in-flight request count and memory rise.
2. **Timeout.** Never wait forever. Give the call a timeout, like 2 s. Without one, slow calls pile up.
3. **Retry with backoff.** Retry only safe (idempotent) calls. Wait longer each time, plus jitter (a small random delay so all pods do not retry together): 200 ms, 400 ms, 800 ms. Maximum 2–3 retries.
4. **Circuit breaker.** If more than 50% of calls fail, "open" the circuit. Stop calling the partner for 30 s and fail fast. Then try one call ("half-open"). If it works, close the circuit.
5. **Fallback.** Give the user something useful: "verification pending, we will notify you", and queue the check for later.

```mermaid
flowchart LR
  C["Closed - calls go through"] -->|"50 percent fail"| O["Open - fail fast for 30 s"]
  O -->|"30 s later"| H["Half-open - try one call"]
  H -->|"success"| C
  H -->|"failure"| O
```

*What to notice:* when open, we do not even call the partner. Our threads and sockets stay free.

**Code (using the `opossum` circuit breaker library):**

```js
import CircuitBreaker from 'opossum';

async function verifyPan(pan) {
  const res = await fetch(`${KYC_URL}/pan/${pan}`, { signal: AbortSignal.timeout(2000) });
  if (!res.ok) throw new Error(`KYC ${res.status}`);
  return res.json();
}

const breaker = new CircuitBreaker(verifyPan, {
  timeout: 2500, errorThresholdPercentage: 50, resetTimeout: 30_000,
});
breaker.fallback(async (pan) => {
  await queue.add('verify-pan-later', { pan });
  return { status: 'PENDING' };
});

app.post('/kyc/pan', asyncHandler(async (req, res) => {
  res.json(await breaker.fire(req.body.pan));
}));
```

**What this code does, line by line:**
3–7. The real call, with a 2 s timeout using `AbortSignal.timeout`. A non-2xx response counts as a failure.
9–11. Wrap it in a breaker. Open the circuit when 50% of calls fail. Try again after 30 s.
12–15. Fallback: queue the check for later and tell the user "pending".
17–19. The route calls `breaker.fire` instead of `verifyPan`.

**What to measure:** partner p99 and error rate, breaker state changes (open/closed), fallback count, queue length of delayed checks.

In simple words: wait a short time, retry a little, then stop calling a broken partner and give the user a safe answer.

> **Say it in the interview (60–90 sec):** "A slow partner is worse than a dead one, because requests pile up. So every outbound call gets a timeout, like 2 seconds. I retry only idempotent calls, two or three times, with exponential backoff and jitter. Around that I put a circuit breaker: when half the calls fail, it opens and we fail fast for 30 seconds, then try one call. The fallback gives the user a useful answer — for KYC, 'pending', and the check goes to a queue. I watch partner latency, breaker state and fallback count on one dashboard."

## Q45. Under load, requests fail with "timeout acquiring a DB connection". The pool is exhausted. What do you do?
`★★★ Must-know` · `Asked ~55/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU · US`

**Situation:** each pod has a `pg` pool of 10 connections. At 800 req/s, requests fail after 2 s with "timeout exceeded when trying to connect". Postgres CPU is only 30%.

**What the interviewer is testing:** pool maths, connection leaks, slow queries holding connections, and PgBouncer.

**How to think about it:**
1. **Detect.** Pool stats: `totalCount` = 10, `idleCount` = 0, `waitingCount` grows. Requests wait for a free connection.
2. **Do the maths.** Little's law (busy connections = requests per second × time each one holds a connection). 200 req/s per pod × 50 ms per query = 10 connections busy. Pool = 10, so any slowdown makes a queue.
3. **Find the cause.** Three usual causes. (a) A slow query holds connections longer. (b) A connection leak: code takes a client with `pool.connect()` and forgets `release()` on an error path. (c) A transaction stays open while calling a partner API.
4. **Fix now.** Kill long queries. Restart leaking pods. Raise pool size a little if Postgres has room.
5. **Fix forever.** Always release in `finally`. Never call slow external APIs inside a transaction. Fix slow queries. Put PgBouncer (a connection pooler in front of Postgres) when pods × pool size gets close to `max_connections`.

```mermaid
flowchart LR
  R["800 req per s"] --> P1["Pod 1 pool of 10"]
  R --> P2["Pod 2 pool of 10"]
  P1 --> PB["PgBouncer"]
  P2 --> PB
  PB --> PG["Postgres, few real connections"]
```

*What to notice:* many app pools share a small number of real Postgres connections through PgBouncer.

**Code — the leak and the fix:**

```js
// LEAK: release() is skipped when the query throws
const client = await pool.connect();
const r = await client.query('SELECT ...');
client.release();

// FIX: always release
const c = await pool.connect();
try {
  await c.query('BEGIN');
  await c.query('UPDATE accounts SET bal = bal - $1 WHERE id = $2', [amt, from]);
  await c.query('UPDATE accounts SET bal = bal + $1 WHERE id = $2', [amt, to]);
  await c.query('COMMIT');
} catch (e) { await c.query('ROLLBACK'); throw e; }
finally { c.release(); }
```

**What this code does, line by line:**
2–4. If the query throws, line 4 never runs. That connection is lost forever. After 10 errors the pool is empty.
7. Take a client for a transaction.
9–12. The transaction: both updates or none.
13. On error, roll back and rethrow.
14. `finally` always runs, so the connection always returns to the pool. For single queries, `pool.query()` does this for you.

**What to measure:** `waitingCount`, `idleCount`, connection acquire time, Postgres `pg_stat_activity` (look for "idle in transaction"), slow query log.

In simple words: a pool is a few shared phone lines. Hang up every call, and keep calls short.

> **Say it in the interview (60–90 sec):** "I look at pool stats first: if idle is zero and waiting is growing, requests are queueing for connections. Then I do the maths — requests per second times time each request holds a connection. If that is near the pool size, any slow query causes a queue. The usual causes are a slow query, a leak where release isn't in finally, or an open transaction while calling an external API. Short term I kill long queries. Long term I fix the query, always release in finally, keep transactions short, and put PgBouncer in front when total connections across pods get near Postgres's limit."

## Q46. Users upload a 2 GB CSV that must go into the database. How do you do it without crashing?
`★★★ Must-know` · `Asked ~60/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Situation:** a bank's operations team uploads a 2 GB CSV of 1 crore (10 million) transactions each month. The current code uses `multer` memory storage and `csv-parse` on the full file. Pods with 1 GB memory crash.

**What the interviewer is testing:** streams, backpressure, batching, and moving long work off the request into a queue.

**How to think about it:**
1. **Find the cause.** Memory storage keeps 2 GB in RAM. Then parsing creates millions of JS objects. Both are far over 1 GB.
2. **Upload without Node.** Give the browser an S3 presigned URL (a short-lived URL that allows one upload). The file goes straight to S3. Node only gets "upload done".
3. **Queue the job.** Put `{ fileKey }` on a queue (BullMQ or SQS). Reply `202 Accepted` with a job id. The user sees progress later.
4. **Stream in a worker.** The worker streams the file from S3, parses rows one by one, and inserts in batches of 1,000. Backpressure (C4) slows reading when the DB is slower.
5. **Make it restartable.** Save progress (last row number) per batch. Use upserts (insert or update) so a retry does not create duplicates.

```mermaid
sequenceDiagram
  participant B as Browser
  participant API as Node API
  participant S3 as S3
  participant Q as Queue
  participant W as Worker
  participant DB as Postgres
  B->>API: 1. Ask for upload URL
  API-->>B: 2. Presigned S3 URL
  B->>S3: 3. Upload 2 GB directly
  B->>API: 4. Upload done, file key
  API->>Q: 5. Add import job, reply 202
  W->>S3: 6. Stream file
  W->>DB: 7. Insert batches of 1000 with backpressure
```

**Code (worker side):**

```js
import { pipeline } from 'node:stream/promises';
import { Writable } from 'node:stream';
import { parse } from 'csv-parse';

async function importFile(s3Stream, jobId) {
  let batch = [];
  const flush = async () => {
    await upsertRows(batch); batch = []; await saveProgress(jobId);
  };
  await pipeline(
    s3Stream,
    parse({ columns: true }),
    new Writable({
      objectMode: true,
      async write(row, _enc, cb) {
        try { batch.push(row); if (batch.length === 1000) await flush(); cb(); }
        catch (e) { cb(e); }
      },
      async final(cb) {
        try { if (batch.length) await flush(); cb(); } catch (e) { cb(e); }
      },
    }),
  );
}
```

**What this code does, line by line:**
5. The worker gets an S3 read stream and a job id.
6–9. Collect rows in a batch. `flush` writes 1,000 rows in one upsert and saves progress.
10–11. `pipeline` connects S3 → CSV parser → our writer.
12. `csv-parse` with `columns: true` turns each line into an object.
13–15. Our Writable takes one object at a time.
16. Add the row. Every 1,000 rows, wait for the DB. `cb()` is called only after the write — this is the backpressure.
17. Pass errors to `pipeline`, which stops every stage.
19–21. `final` writes the last partial batch.

**What to measure:** worker RSS (should stay flat, tens of MB), rows per second, batch insert time, failed rows, job progress for the UI.

In simple words: do not carry the whole file. Move it in small buckets, and do it in the background.

> **Say it in the interview (60–90 sec):** "Loading 2 GB into memory can't work on a 1 GB pod. I'd let the browser upload directly to S3 with a presigned URL, so the bytes never pass through the API. The API puts an import job on a queue and returns 202 with a job id. A worker streams the file from S3 through a CSV parser into a writer that upserts 1,000 rows at a time. pipeline gives backpressure, so a slow database slows the reading instead of filling RAM. I save progress per batch and use upserts, so a crash restarts from the last batch without duplicates."

## Q47. You must send 1 lakh emails or push notifications. How do you design it in Node?
`★★★ Must-know` · `Asked ~58/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Situation:** a fintech app must send 1,00,000 "your statement is ready" emails at 9 am. The email provider allows 100 emails per second. A first try with `Promise.all` over all users crashed the pod and got the account rate-limited.

**What the interviewer is testing:** queues, workers, concurrency control, provider rate limits, retries and no duplicates.

**How to think about it:**
1. **Why `Promise.all` fails.** It starts 1 lakh requests at once. Memory explodes, sockets run out, and the provider blocks you.
2. **Use a queue.** Put one job per user in a queue. BullMQ is a Node job queue that stores jobs in Redis.
3. **Workers with limits.** Workers take jobs with fixed concurrency (how many jobs run at the same time) and a rate limiter (max 100 per second for the whole queue).
4. **Retries.** Failed jobs retry with exponential backoff. After 5 failures they go to a failed list (a dead-letter queue) for checking.
5. **No duplicates.** Use `jobId = statement-<userId>-<month>`. Adding the same job id twice does not create a second job.
6. **Time.** 1,00,000 ÷ 100 per second = 1,000 s ≈ 17 minutes. Tell the business this number.

```mermaid
flowchart LR
  S["Scheduler at 9 am"] --> Q["BullMQ queue in Redis"]
  Q --> W1["Worker pod 1"]
  Q --> W2["Worker pod 2"]
  W1 --> P["Email provider, 100 per s"]
  W2 --> P
  W1 -.->|"5 failures"| F["Failed jobs list"]
```

*What to notice:* the limit is set on the queue, so adding worker pods does not break the provider's limit.

**Code (BullMQ):**

```js
import { Queue, Worker } from 'bullmq';
const connection = { host: 'redis', port: 6379 };
const emails = new Queue('statement-emails', { connection });

export async function enqueueAll(userIds, month) {
  for (let i = 0; i < userIds.length; i += 1000) {
    await emails.addBulk(userIds.slice(i, i + 1000).map((id) => ({
      name: 'send', data: { id, month },
      opts: { jobId: `stmt-${id}-${month}`, attempts: 5,
              backoff: { type: 'exponential', delay: 2000 } },
    })));
  }
}

new Worker('statement-emails', async (job) => {
  await mailer.send(job.data.id, job.data.month);
}, { connection, concurrency: 20, limiter: { max: 100, duration: 1000 } });
```

**What this code does, line by line:**
2–3. Connect to Redis and create the queue.
5–6. Add jobs in chunks of 1,000, so we do not build one giant array of jobs.
7–9. Each job has a stable `jobId` (no duplicates), 5 attempts, and exponential backoff starting at 2 s.
14. The worker function sends one email.
16. Run 20 jobs at a time per worker, and at most 100 jobs per second across the queue.

**What to measure:** queue waiting count, completed per second, failed count, provider 429 responses, time to finish.

In simple words: put letters in a post box and let a fixed number of postmen deliver them at a safe speed.

> **Say it in the interview (60–90 sec):** "Promise.all over one lakh users would open one lakh requests and get us blocked. I put one job per user in a BullMQ queue, added in chunks. Workers run with a fixed concurrency and a queue-level rate limit matching the provider, here 100 per second, so adding pods never breaks the limit. Each job has a stable job id like statement-user-month, so a re-run doesn't double-send, plus retries with exponential backoff and a failed list for checking. One lakh at 100 per second is about 17 minutes, and I'd tell the business that number up front."

## Q48. A Flipkart-style sale will bring 10x traffic for 2 hours. How do you prepare the Node services?
`★★★ Must-know` · `Asked ~65/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Situation:** normal load is 2,000 req/s. The sale at 12 noon expects 20,000 req/s for 2 hours. Product pages are read-heavy. Orders and payments are write-heavy and must not fail.

**What the interviewer is testing:** capacity planning, horizontal scaling (more pods), caching, rate limiting, and protecting writes with queues.

**How to think about it:**
1. **Measure first.** Load test one pod. Say one pod handles 250 req/s at p95 < 300 ms. Then 20,000 ÷ 250 = 80 pods, plus 30% buffer ≈ 104 pods.
2. **Pre-scale.** HPA (Horizontal Pod Autoscaler, which adds pods when CPU rises) reacts in minutes. Sales spike in seconds. So set `minReplicas` high before 12 noon.
3. **Cache reads.** Product pages go through a CDN and Redis. 90% of reads never reach Node or the DB.
4. **Protect the DB.** Writes are the real limit. Put "place order" on a queue and reply "order received". Workers write at a safe speed.
5. **Rate limit.** Per user and per IP limits stop bots. Return 429 with a friendly message.
6. **Degrade on purpose.** Turn off heavy features (recommendations, reviews) with feature flags if p95 rises.

```mermaid
flowchart LR
  U["20k req per s"] --> CDN["CDN cache"]
  CDN --> RL["Gateway rate limit"]
  RL --> API["Node pods, pre-scaled"]
  API --> RC["Redis cache"]
  API --> Q["Order queue"]
  Q --> W["Order workers"]
  W --> DB["Postgres"]
```

*What to notice:* reads stop at CDN and Redis. Writes wait in a queue. Postgres sees a steady, safe load.

**Worked example:** 20,000 req/s, 85% reads. With a 90% cache hit rate, reads reaching the DB = 20,000 × 0.85 × 0.10 = 1,700/s. Orders = 20,000 × 0.15 = 3,000/s into the queue. Workers write 1,500/s, so the queue grows by 1,500/s at peak and drains after the peak. Users see "order received" at once, and "confirmed" a little later.

**What to measure:** p95 per route, cache hit rate, queue depth, DB CPU and connections, 429 count, pod count vs plan.

In simple words: serve reads from memory, line up the writes, and add pods before the crowd arrives.

> **Say it in the interview (60–90 sec):** "I start with a load test to know what one pod can do — say 250 requests per second — so 20,000 means about 80 pods plus buffer. Autoscaling is too slow for a noon spike, so I pre-scale the minimum replicas. Product reads go through a CDN and Redis, so most never reach Node or Postgres. Orders go into a queue and the user gets 'order received'; workers write at a pace the database can handle. Rate limits stop bots, and feature flags let me switch off heavy extras like recommendations if p95 climbs."

## Q49. An unhandled promise rejection crashes the server in production. What do you do?
`★★☆ Should-know` · `Asked ~45/100 (est.)` · `India: Service · Mid-product` · `Also: EU · US`

**Situation:** after upgrading from Node 14 to Node 20, pods start crashing with `UnhandledPromiseRejection`. On Node 14, the same code only printed a warning.

**What the interviewer is testing:** the Node 15 behaviour change, and whether you fix the bug or just hide the crash.

**How to think about it:**
1. **Why now.** Since Node 15, an unhandled rejection (a Promise that fails and nobody catches it) crashes the process by default. Node 14 only warned. So the bug was always there.
2. **Find the cause.** The crash log has the stack. Typical causes: a fire-and-forget call without `.catch` (`sendAuditLog(x);`), an async function in `forEach`, or an async Express 4 handler without a wrapper.
3. **Fix now.** Do not set `--unhandled-rejections=warn` as a permanent fix. Patch the exact call sites with `.catch` or `await`.
4. **Fix forever.** Turn on the ESLint rule `@typescript-eslint/no-floating-promises` (or `promise/catch-or-return` in JS). Use `asyncHandler` or Express 5. Keep the global handler as "log, then exit".

```mermaid
flowchart LR
  F["Promise fails"] --> C{"Someone catches it?"}
  C -->|"yes"| H["Handled - 4xx or retry"]
  C -->|"no"| U["unhandledRejection"]
  U --> L["Log with stack, exit 1"]
  L --> K["K8s restarts, alert fires, fix the call site"]
```

**Code:**

```js
// BUG: fire-and-forget, nobody catches a failure
app.post('/transfer', asyncHandler(async (req, res) => {
  const t = await transfers.create(req.body);
  audit.log('transfer', t.id);               // returns a Promise, not awaited
  res.status(201).json(t);
}));
// FIX: catch it where you start it
audit.log('transfer', t.id).catch((err) => req.log.error({ err }, 'audit failed'));
```

**What this code does, line by line:**
4. `audit.log` is async. If the audit DB is down, its Promise rejects.
5. The response is already sent, so nobody waits for the Promise. It becomes unhandled and crashes the pod.
8. The fix keeps fire-and-forget behaviour but handles failure: log it, do not crash.

**What to measure:** pod restart count, `unhandledRejection` log lines by stack, and a CI lint check count of floating promises.

> **Say it in the interview (60–90 sec):** "Since Node 15 an unhandled rejection crashes the process, so an upgrade often exposes old bugs that only warned before. I don't switch the flag back to warn — that hides real errors. I use the crash stack to find each place where a promise was started but not awaited or caught, usually fire-and-forget calls, async callbacks in forEach, or Express 4 handlers without a wrapper. I fix those call sites, add a no-floating-promises lint rule in CI, and keep a global handler that logs and exits so Kubernetes restarts a clean process."

## Q50. Every deploy drops some requests. How do you make deploys graceful?
`★★☆ Should-know` · `Asked ~50/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Situation:** each rolling deploy of 20 pods shows about 150 HTTP 502 errors at the load balancer. The team now deploys only at night.

**What the interviewer is testing:** the SIGTERM sequence (C7, Q12) applied to a real incident, plus rollout settings.

**How to think about it:**
1. **Detect.** 502 spikes line up with each pod termination in the deploy timeline.
2. **Find the cause.** Check three things. (a) Does Node get SIGTERM at all? `npm start` or shell-form `CMD` may swallow it. (b) Does the app exit at once on SIGTERM? (c) Does the new pod get traffic before it is ready?
3. **Fix the old pod.** On SIGTERM: readiness → 503, keep serving ~5 s, `server.close()`, finish in-flight work, close pools, exit before 30 s (code in C7).
4. **Fix the new pod.** A readiness probe that checks DB connection and warm-up. `maxUnavailable: 0` and `maxSurge: 25%` in the Deployment, so capacity never drops during the rollout.
5. **Prove it.** Run a load test during a rollout and expect zero 5xx.

```mermaid
sequenceDiagram
  participant K as Kubernetes
  participant New as New pod
  participant Old as Old pod
  participant LB as Load balancer
  K->>New: 1. Start, readiness waits for DB and warm-up
  New-->>LB: 2. Ready, added to endpoints
  K->>Old: 3. SIGTERM, readiness 503
  LB->>Old: 4. Late requests still served for 5 s
  Old->>Old: 5. server.close, drain, close pools
  Old-->>K: 6. exit 0 before 30 s
```

**What to measure:** 5xx at the LB per deploy (target 0), pod termination time, readiness failures of new pods.

In simple words: start the new pod fully, then let the old pod finish its work, then stop it.

> **Say it in the interview (60–90 sec):** "502s that line up with pod terminations mean the old pods stop badly or new pods take traffic too early. I check that node is PID 1 so it actually receives SIGTERM, then add the shutdown sequence: fail readiness, keep serving about five seconds while endpoints update, close the server, finish in-flight requests, close pools and exit before the grace period. On the new side, readiness checks the DB and warm-up, and the Deployment uses maxUnavailable zero with a surge. Then I prove it with a load test during a rollout and expect zero 5xx."

## Q51. How do you make file uploads secure?
`★★☆ Should-know` · `Asked ~50/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**Situation:** a loan app lets users upload salary slips and Aadhaar copies (PDF, JPG). A security review finds: no size limit, the type is checked only by file extension, files are saved with the user's file name, and files are served from the same domain.

**What the interviewer is testing:** a layered checklist for uploads: size, type, name, malware, storage, access.

**How to think about it:**
1. **Size limits.** Limit at the ingress (nginx/ALB), in busboy (`fileSize`), and in the presigned URL policy. A 5 GB upload must fail early.
2. **Real type check.** The extension and `Content-Type` come from the client, so they can lie. Check magic bytes (the first bytes of the file): `%PDF` for PDF, `FF D8 FF` for JPEG.
3. **Safe names.** Never use the user's file name as a path. It can contain `../` (path traversal). Save as a random UUID and keep the original name only as data.
4. **Virus scan.** Upload to a quarantine bucket. A worker scans it (for example ClamAV). Only clean files move to the real bucket.
5. **Private storage.** Use a private S3 bucket. Give short-lived presigned GET URLs. Serve with `Content-Disposition: attachment` from a different domain, so an uploaded HTML file cannot run scripts on your site.
6. **Access control.** Check that the user owns the file on every download.

```mermaid
flowchart LR
  B["Browser"] -->|"presigned PUT, max 10 MB"| QB["S3 quarantine bucket"]
  QB --> SC["Scan worker - magic bytes and antivirus"]
  SC -->|"clean"| CB["S3 private clean bucket"]
  SC -->|"bad"| DEL["Delete and alert"]
  CB -->|"presigned GET, 5 min"| B
```

**Code — magic-byte check:**

```js
const SIGNATURES = {
  'application/pdf': [0x25, 0x50, 0x44, 0x46],   // %PDF
  'image/jpeg': [0xff, 0xd8, 0xff],
  'image/png': [0x89, 0x50, 0x4e, 0x47],
};
export function realType(firstBytes) {
  for (const [type, sig] of Object.entries(SIGNATURES)) {
    if (sig.every((b, i) => firstBytes[i] === b)) return type;
  }
  return null;                                     // unknown → reject
}
```

**What this code does, line by line:**
1–5. Known file signatures for allowed types.
6. Takes the first bytes of the uploaded file (a Buffer).
7–9. Compare each signature with the start of the file. Return the real type.
10. Anything else is rejected, even if it is named `.pdf`.

**What to measure:** rejected uploads by reason (size, type, virus), scan time, and download attempts denied by ownership checks.

> **Say it in the interview (60–90 sec):** "I treat every upload as hostile. Size limits at the ingress, the parser and the presigned URL policy. I check the real type with magic bytes, not the extension. I never use the user's file name as a path — files get a UUID. Uploads go to a quarantine bucket, a worker scans them, and only clean files move to a private bucket. Downloads use short presigned URLs from a separate domain with Content-Disposition attachment, and every download checks that the user owns the file. For big files the browser uploads straight to S3, so Node never holds the bytes."

## Q52. A user's JWT is stolen. How do you log them out everywhere?
`★★★ Must-know` · `Asked ~55/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**Situation:** a bank customer reports a stolen phone. Your access tokens are JWTs valid for 24 hours. A JWT is checked only by its signature, so the server cannot "cancel" it. The attacker can use it for up to a day.

**What the interviewer is testing:** the stateless JWT problem, short access tokens, refresh token rotation, and a denylist.

**How to think about it:**
1. **The problem.** A JWT stays valid until `exp` (expiry time). There is no server session to delete.
2. **Short access tokens.** Make access tokens live 5–15 minutes. A stolen one is useful only for minutes.
3. **Refresh tokens in the DB.** A refresh token (a long-lived token used only to get new access tokens) is stored server-side. "Logout everywhere" deletes all refresh tokens of that user.
4. **Rotation with reuse detection.** Each refresh gives a new refresh token and marks the old one used. If an old one is used again, someone stole it. Then revoke the whole token family.
5. **Emergency denylist.** For the remaining minutes, put the user id with a `revokedAt` time in Redis. The auth middleware rejects tokens issued (`iat`) before that time.

```mermaid
sequenceDiagram
  participant A as Attacker
  participant API as API
  participant R as Redis
  participant DB as Token DB
  API->>DB: 1. Logout everywhere, delete refresh tokens
  API->>R: 2. Set revoked-at for user u1, TTL 15 min
  A->>API: 3. Request with stolen access token
  API->>R: 4. Token iat is before revoked-at
  API-->>A: 5. 401
  A->>API: 6. Try refresh with stolen refresh token
  API-->>A: 7. 401, token not found
```

**Code — the extra check in the JWT middleware (Q27):**

```js
async function checkRevoked(req, res, next) {
  const revokedAt = await redis.get(`revoked:${req.user.id}`); // ms timestamp or null
  if (revokedAt && req.user.iat * 1000 < Number(revokedAt)) {
    return res.status(401).json({ code: 'TOKEN_REVOKED' });
  }
  next();
}
// logout everywhere:
await db.query('DELETE FROM refresh_tokens WHERE user_id = $1', [userId]);
await redis.set(`revoked:${userId}`, Date.now(), 'EX', 15 * 60);
```

**What this code does, line by line:**
2. Read the user's revoke time. One Redis call per request, about 1 ms.
3. `iat` (issued-at) is in seconds. If the token was issued before the revoke, reject it.
8. Delete all refresh tokens, so no new access tokens can be made.
9. Keep the revoke marker for 15 minutes — the longest life of an access token.

**What to measure:** refresh-token reuse alerts, revoked-token rejections, access token lifetime in config.

In simple words: keep the entry pass short, keep the renewal card on the server, and cancel the card when the phone is stolen.

> **Say it in the interview (60–90 sec):** "A JWT can't be cancelled — it's valid until it expires. So I keep access tokens short, 5 to 15 minutes, and keep refresh tokens in the database. Logout everywhere deletes the user's refresh tokens, so no new access tokens can be made. Refresh tokens rotate on every use; if an old one is reused, that's theft, and I revoke the whole family. For the last few minutes I set a revoked-at time in Redis, and the middleware rejects tokens issued before it. That gives near-instant logout while keeping JWT checks cheap."

## Q53. An API is slow because of N+1 database queries. How do you find and fix it?
`★★☆ Should-know` · `Asked ~50/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU · US`

**Situation:** `GET /orders?limit=50` takes 900 ms. Postgres is not busy. The ORM loads 50 orders, and then loads the items of each order one by one.

**What the interviewer is testing:** spotting N+1 (1 query for the list + N queries, one per row) in traces, and fixing it with joins, `IN`/`ANY`, or DataLoader.

**How to think about it:**
1. **Detect.** A trace shows 51 small DB spans in one request. Each takes ~15 ms. 51 × 15 ms ≈ 765 ms.
2. **Find the cause.** A loop with `await` inside, or ORM lazy loading (`order.getItems()` per order).
3. **Fix.** Load all children in one query with `WHERE order_id = ANY($1)`, or a `JOIN`, or ORM eager loading (`include`).
4. **For GraphQL or many resolvers.** Use DataLoader. It collects all ids asked in the same tick and makes one batched query.
5. **Fix forever.** Alert on "more than 20 DB spans per request" in tracing.

```mermaid
flowchart LR
  A["Before - 1 orders query"] --> B["50 item queries, one per order"]
  B --> C["51 round trips, about 765 ms"]
  D["After - 1 orders query"] --> E["1 items query with ANY of 50 ids"]
  E --> F["2 round trips, about 30 ms"]
```

**Code:**

```js
// N+1: one query per order
for (const o of orders) {
  o.items = (await db.query('SELECT * FROM items WHERE order_id=$1', [o.id])).rows;
}
// FIX: one query for all orders
const ids = orders.map((o) => o.id);
const { rows } = await db.query('SELECT * FROM items WHERE order_id = ANY($1)', [ids]);
const byOrder = Map.groupBy(rows, (r) => r.order_id);
for (const o of orders) o.items = byOrder.get(o.id) ?? [];
```

**What this code does, line by line:**
2–4. Each loop step waits for one round trip. 50 orders = 50 waits in a row.
6. Collect all order ids.
7. One query. `ANY($1)` takes the whole array as one parameter.
8. Group items by order id. `Map.groupBy` exists in Node 21+; use a small loop on older Node.
9. Attach items to each order. Missing → empty array.

**What to measure:** DB spans per request, request p95, rows returned per query.

> **Say it in the interview (60–90 sec):** "I see N+1 in a trace as many small identical queries in one request — 51 queries of 15 ms each adds up to most of the latency even though the database is idle. The cause is an await inside a loop or ORM lazy loading. I fix it with one query using a JOIN or WHERE id equals ANY of the ids, then group in memory. For GraphQL I use DataLoader to batch lookups from the same tick. Then I add a tracing alert when a request makes more than about 20 DB calls."

## Q54. How do you log and trace one request across 5 microservices?
`★★★ Must-know` · `Asked ~55/100 (est.)` · `India: GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**Situation:** a payment goes through gateway → orders → payments → ledger → notifications. A customer says "my payment failed at 10:42". Each service has its own logs. Nobody can connect them.

**What the interviewer is testing:** correlation ids, W3C trace context, AsyncLocalStorage, OpenTelemetry, and joined logs.

**How to think about it:**
1. **One id for the whole journey.** The first service creates a trace id. Every call passes it in the `traceparent` header (the W3C standard format for trace ids).
2. **Inside each Node service.** AsyncLocalStorage keeps the id for the current request across awaits (Q31). The logger adds it to every line.
3. **OpenTelemetry (OTel).** The OTel Node SDK with auto-instrumentation creates spans for HTTP, Express, pg, Redis and passes `traceparent` automatically.
4. **Queues too.** Put the trace context in message headers (Kafka, RabbitMQ, BullMQ job data), so async steps join the same trace.
5. **One place to search.** Send traces and logs to Datadog, Grafana Tempo or Jaeger. Search by trace id and see all 5 services on one timeline.

```mermaid
sequenceDiagram
  participant G as Gateway
  participant O as Orders
  participant P as Payments
  participant L as Ledger
  participant N as Notifications
  G->>O: 1. traceparent with trace id T1
  O->>P: 2. same T1, new span id
  P->>L: 3. same T1
  P->>N: 4. queue message carries T1
  N-->>G: 5. All logs and spans searchable by T1
```

**Code — start OTel before the app loads:**

```js
// tracing.js — run with: node --import ./tracing.js server.js
import { NodeSDK } from '@opentelemetry/sdk-node';
import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';

const sdk = new NodeSDK({
  serviceName: 'payments',
  traceExporter: new OTLPTraceExporter(),          // sends to the OTel collector
  instrumentations: [getNodeAutoInstrumentations()],
});
sdk.start();
```

**What this code does, line by line:**
1. `--import` loads tracing before any other module, so HTTP and pg can be patched.
2–4. The SDK, auto-instrumentations (HTTP, Express, pg, Redis and more), and an exporter.
6–10. Name the service, send spans to the collector, turn on auto-instrumentation.
11. Start. From now on, incoming `traceparent` is read and outgoing calls add it.

**What to measure:** percent of requests with a complete trace, missing spans (gaps), log lines without a trace id.

In simple words: give each customer journey one ticket number, and stamp it on every log line in every service.

> **Say it in the interview (60–90 sec):** "I use one trace id for the whole journey. With the OpenTelemetry Node SDK and auto-instrumentation, each service reads the W3C traceparent header and passes it on, and spans are created for HTTP, Express, Postgres and Redis. Inside a service, AsyncLocalStorage keeps the id across awaits, and the pino logger adds it to every line. For queues I put the trace context in the message. Then in Datadog or Grafana I search one trace id and see all five services on one timeline, with the logs next to the spans."

## Q55. A cron job runs at midnight, but with 3 pods it runs 3 times. How do you fix it?
`★★☆ Should-know` · `Asked ~45/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU · US`

**Situation:** `node-cron` inside the API sends a daily interest-credit report at 00:00. After scaling to 3 pods, customers get 3 emails, and an interest job credits interest 3 times.

**What the interviewer is testing:** scheduling in a multi-pod world: a single scheduler, distributed locks, and idempotent jobs.

**How to think about it:**
1. **Why.** Each pod runs its own copy of the timer. 3 pods = 3 runs.
2. **Best fix — one scheduler.** Move the job out of the API. Use a Kubernetes CronJob (Kubernetes starts one pod at the time) or BullMQ repeatable jobs (one job per time slot, stored in Redis).
3. **Quick fix — a distributed lock.** Each pod tries `SET lock:interest:2026-12-22 <pod> NX PX 600000` in Redis. Only one pod gets `OK`. Others skip.
4. **Always — idempotent job.** Even with a lock, a crash and retry can run it twice. Make the job safe: a unique row per (account, date) for interest credits.
5. **Set `concurrencyPolicy: Forbid`** on the CronJob, so a slow run does not overlap the next one.

```mermaid
flowchart LR
  T["Midnight on 3 pods"] --> L1["Pod 1 SET NX - OK"]
  T --> L2["Pod 2 SET NX - null"]
  T --> L3["Pod 3 SET NX - null"]
  L1 --> J["Run job once"]
  L2 --> S["Skip"]
  L3 --> S
```

**Code:**

```js
async function runOnce(name, ttlMs, job) {
  const key = `lock:${name}:${new Date().toISOString().slice(0, 10)}`;
  const ok = await redis.set(key, process.env.HOSTNAME, 'PX', ttlMs, 'NX');
  if (ok !== 'OK') return false;                  // another pod has it
  await job();
  return true;
}
cron.schedule('0 0 * * *', () => runOnce('interest', 10 * 60_000, creditInterest));
```

**What this code does, line by line:**
2. One lock key per job per day.
3. `NX` = set only if it does not exist. `PX` = expire after `ttlMs`, so a crashed pod does not hold the lock forever.
4. Not `OK` → someone else got it. Skip.
5. Run the job.
8. Every pod schedules the timer, but only one runs the job.

**What to measure:** job runs per day (must be 1), lock failures, job duration vs lock TTL.

In simple words: three alarm clocks ring, but only the first person to grab the key opens the shop.

> **Say it in the interview (60–90 sec):** "Every pod runs its own timer, so three pods means three runs. The cleanest fix is to take scheduling out of the API — a Kubernetes CronJob with concurrencyPolicy Forbid, or a BullMQ repeatable job. If it must stay in the app, each pod tries a Redis SET with NX and a TTL on a key per job per day, and only the winner runs it. Either way the job itself must be idempotent, like a unique row per account per date, because retries after a crash can still run it twice."

## Q56. How do you run a WebSocket server with 50,000 connections in Node?
`★★☆ Should-know` · `Asked ~40/100 (est.)` · `India: Mid-product · GCC` · `Also: Dubai · EU · US`

**Situation:** a stock-trading app (Zerodha-style) pushes live prices to 50,000 users. One pod handles about 10,000 connections. A user connected to pod 2 must still get a message published from pod 4.

**What the interviewer is testing:** horizontal scaling of stateful connections: sticky sessions, Redis pub/sub adapter, heartbeats, and graceful reconnects.

**How to think about it:**
1. **Capacity.** 50,000 ÷ 10,000 = 5 pods, plus buffer → 7 pods. Each idle socket uses memory (tens of KB), so check RSS per pod in a load test.
2. **Sticky sessions.** Socket.IO starts with HTTP long-polling. All polling requests of one client must reach the same pod. Use cookie-based sticky sessions at the load balancer, or allow only the `websocket` transport.
3. **Cross-pod messages.** Use the Socket.IO Redis adapter. A message to room `NIFTY` is published to Redis and every pod sends it to its own sockets in that room.
4. **Heartbeats.** Ping every ~25 s to find dead connections and free memory.
5. **Deploys.** On SIGTERM, tell clients to reconnect with jitter (a random delay), so 10,000 clients do not reconnect in the same second.

```mermaid
flowchart LR
  U["50k clients"] --> LB["LB with sticky sessions"]
  LB --> P1["Pod 1, 10k sockets"]
  LB --> P2["Pod 2, 10k sockets"]
  P1 <--> R["Redis pub/sub adapter"]
  P2 <--> R
  PX["Price feed"] --> R
```

**Code:**

```js
import { createServer } from 'node:http';
import { Server } from 'socket.io';
import { createAdapter } from '@socket.io/redis-adapter';
import { createClient } from 'redis';

const pub = createClient({ url: process.env.REDIS_URL });
const sub = pub.duplicate();
await Promise.all([pub.connect(), sub.connect()]);

const io = new Server(createServer().listen(3000), { pingInterval: 25_000 });
io.adapter(createAdapter(pub, sub));
io.on('connection', (socket) => {
  socket.on('subscribe', (symbol) => socket.join(`price:${symbol}`));
});
// any pod: io.to('price:NIFTY').emit('tick', { ltp: 24150.5 });
```

**What this code does, line by line:**
6–8. Two Redis clients: one to publish, one to subscribe.
10. Socket.IO server on port 3000 with a 25 s ping.
11. The Redis adapter shares room messages across all pods.
12–14. A client joins a room per stock symbol.
15. Any pod emits to a room; all pods deliver to their local sockets in it.

**What to measure:** connections per pod, RSS per pod, messages per second, reconnect rate during deploys, event-loop lag.

> **Say it in the interview (60–90 sec):** "I first load test one pod — say 10,000 connections — so 50,000 needs about 5 to 7 pods. Socket.IO's polling fallback needs sticky sessions at the load balancer, or I allow only the websocket transport. For messages across pods I use the Socket.IO Redis adapter, so emitting to a room on one pod reaches sockets on every pod. Heartbeats clean up dead connections, and on deploys clients reconnect with jitter so pods don't get a thundering herd. I watch connections, RSS and event-loop lag per pod."

## Q57. Product wants a limit of 100 requests per minute per user across all pods. How do you build it?
`★★☆ Should-know` · `Asked ~50/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Situation:** a public API for partners has 10 pods. The current `express-rate-limit` uses memory, so a partner gets 10 × 100 = 1,000 requests per minute. Product wants exactly 100 per user, with short bursts allowed.

**What the interviewer is testing:** shared state for limits, atomic updates in Redis, algorithm choice, and failure behaviour.

**How to think about it:**
1. **Why memory fails.** Each pod counts alone. The load balancer spreads a user's calls over all pods.
2. **Shared counter.** Keep the counter in Redis. All pods read and update the same key.
3. **Atomic.** Read-then-write from Node has a race (two pods read 99 and both allow). Use one Lua script, which Redis runs atomically.
4. **Algorithm.** A token bucket allows short bursts and a steady rate: capacity 20, refill 100 per 60 s ≈ 1.67 per second. A fixed window is simpler but allows 200 requests around the minute boundary.
5. **Headers.** Return `429` with `Retry-After`, and `RateLimit-Remaining` so clients can slow down.
6. **Redis down?** Decide per endpoint: fail open (allow) for normal reads, fail closed (block) for OTP and login.

The full token bucket code (in-memory and Redis Lua) with a dry run is in Q26.

```mermaid
sequenceDiagram
  participant C as Partner client
  participant P3 as Pod 3
  participant P7 as Pod 7
  participant R as Redis
  C->>P3: 1. Request 100
  P3->>R: 2. Lua - refill and take a token for u1
  R-->>P3: 3. ok, 0 left
  C->>P7: 4. Request 101 on another pod
  P7->>R: 5. Same key u1
  R-->>P7: 6. no tokens
  P7-->>C: 7. 429 with Retry-After
```

**What to measure:** 429 rate per user, Redis latency for the limiter call (should be ~1 ms), fail-open events.

In simple words: all pods must look at the same counter, and the counter must change in one step.

> **Say it in the interview (60–90 sec):** "An in-memory limiter on 10 pods gives each user 10 times the limit. I keep the bucket in Redis and update it inside one Lua script, so read, refill and take-a-token are atomic across pods — no race. I prefer a token bucket because it allows short bursts with a steady average. The script uses Redis's clock and sets a TTL so idle keys disappear. I return 429 with Retry-After and remaining-count headers. If Redis is down, normal endpoints fail open, but OTP and login fail closed."

## Q58. Caching went wrong: users see stale prices, and when the cache expires the DB crashes. What do you do?
`★★★ Must-know` · `Asked ~55/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Situation:** product prices are cached in Redis for 1 hour. (1) After a price change, users see the old price for up to an hour. (2) At the top of each hour, the popular keys expire together. 5,000 requests hit Postgres at the same second and it falls over. This is a cache stampede (many requests rebuild the same cache key at the same time).

**What the interviewer is testing:** cache invalidation, TTL choice, stampede protection (single flight, locks, jitter), and stale-while-revalidate.

**How to think about it:**
1. **Stale data — invalidate on write.** When the price changes, delete (or update) the cache key in the same flow. Use a short TTL as a safety net.
2. **Better invalidation.** Publish a "price-changed" event. Every service that caches it deletes its key.
3. **Stampede — single flight.** In each pod, only one request rebuilds a key. Others wait for the same Promise.
4. **Across pods — a lock.** Use `SET rebuild:key NX PX 5000`. Only one pod rebuilds. Others serve the old value or wait a little.
5. **Jitter.** Add a random 0–10% to each TTL, so keys do not expire at the same second.
6. **Stale-while-revalidate.** Keep a "soft" expiry. After it, serve the old value and refresh in the background.

```mermaid
sequenceDiagram
  participant R1 as Request 1
  participant R2 as Requests 2 to 5000
  participant SF as Single flight map
  participant DB as Postgres
  R1->>SF: 1. Key missing, start load
  SF->>DB: 2. One query
  R2->>SF: 3. Same key, reuse the same Promise
  DB-->>SF: 4. Price row
  SF-->>R1: 5. Value
  SF-->>R2: 6. Same value, no extra DB queries
```

**Code — single flight plus jittered TTL:**

```js
const inFlight = new Map(); // key -> Promise
export async function getCached(key, loader, ttlSec = 300) {
  const hit = await redis.get(key);
  if (hit) return JSON.parse(hit);
  if (inFlight.has(key)) return inFlight.get(key);
  const p = (async () => {
    try {
      const value = await loader();
      const ttl = Math.round(ttlSec * (1 + Math.random() * 0.1)); // +0–10% jitter
      await redis.set(key, JSON.stringify(value), 'EX', ttl);
      return value;
    } finally { inFlight.delete(key); }
  })();
  inFlight.set(key, p);
  return p;
}
```

**What this code does, line by line:**
1. A per-pod map of loads that are running now.
3–4. Cache hit → return.
5. A load for this key is already running → share its Promise.
6–13. Otherwise start one load. Save the result with a TTL plus up to 10% random extra.
12. `finally` removes the entry, even on error, so the next request can try again.
14–15. Register the Promise before awaiting, so other requests find it.

**What to measure:** cache hit rate, DB queries per second at TTL boundaries, rebuild count per key, age of served data.

In simple words: when a cache entry expires, let one person refill it while everyone else waits a moment.

> **Say it in the interview (60–90 sec):** "Stale data and stampedes are two different bugs. For staleness I invalidate on write — the price update deletes the key, or publishes an event that every cache listens to — and keep a TTL only as a safety net. For stampedes I use single flight in each pod, so concurrent misses share one Promise, a short Redis NX lock so only one pod rebuilds, and random jitter on TTLs so hot keys don't expire together. For very hot keys I serve stale while revalidating in the background. I watch hit rate and DB load at TTL boundaries."

## Q59. You must make a breaking API change, but old mobile app versions will keep calling for months. How?
`★★☆ Should-know` · `Asked ~45/100 (est.)` · `India: Service · Mid-product` · `Also: Dubai · EU · US`

**Situation:** `GET /profile` returns `name` as one string. The new design needs `firstName` and `lastName`, and the team wants to remove `name`. 30% of Android users never update the app.

**What the interviewer is testing:** API versioning, backward compatibility, deprecation, and using data before removing anything.

**How to think about it:**
1. **Prefer additive changes.** Add `firstName` and `lastName`, and **keep** `name`. Old apps ignore new fields. Nothing breaks.
2. **If it must break, version it.** Create `/v2/profile` (URL versioning is the easiest for mobile and caches). Keep `/v1` running.
3. **Know who uses what.** Mobile apps send `X-App-Version`. Log traffic by version and endpoint.
4. **Deprecate with dates.** Send a `Sunset` header (a standard header with the date the endpoint will stop) on `/v1`. Show an in-app "please update" message.
5. **Force update last.** When `/v1` traffic is below an agreed level (say 1%), use a minimum-version check that shows a "must update" screen. Then remove `/v1`.
6. **Contract tests.** Test that `/v1` responses still match the old app's expectations on every deploy.

```mermaid
flowchart LR
  OLD["Old app 3.2"] -->|"GET /v1/profile"| V1["v1 adapter - builds name"]
  NEW["New app 4.0"] -->|"GET /v2/profile"| V2["v2 handler"]
  V1 --> SVC["One profile service"]
  V2 --> SVC
  SVC --> DB["users table, first and last name"]
```

*What to notice:* one service and one table. `/v1` is a thin adapter, so we do not keep two copies of the logic.

**Code:**

```js
app.get('/v2/profile', asyncHandler(async (req, res) => {
  res.json(await profiles.get(req.user.id));          // { firstName, lastName, ... }
}));
app.get('/v1/profile', asyncHandler(async (req, res) => {
  const p = await profiles.get(req.user.id);
  res.set('Sunset', 'Wed, 30 Jun 2027 00:00:00 GMT');
  metrics.increment('api.v1.profile', { app: req.get('X-App-Version') ?? 'unknown' });
  res.json({ ...p, name: `${p.firstName} ${p.lastName}`.trim() });
}));
```

**What this code does, line by line:**
1–3. The new version returns the new shape.
4–5. The old version calls the same service.
6. Tell clients the end date.
7. Count old-version traffic by app version, so we know when it is safe to remove.
8. Build the old `name` field from the new data.

**What to measure:** `/v1` requests per day by app version, crash reports after release, percent of users on the minimum version.

In simple words: add new things beside the old ones, watch who still uses the old ones, and remove them only when almost nobody does.

> **Say it in the interview (60–90 sec):** "With mobile clients I assume old versions live for months. So first I try an additive change — add firstName and lastName and keep name. If it truly must break, I add a v2 endpoint and keep v1 as a thin adapter over the same service, so there's one copy of the logic. Apps send their version, and I log v1 traffic by version. v1 gets a Sunset header and the app shows an update prompt. Only when v1 traffic is near zero do I enforce a minimum app version and remove v1. Contract tests protect v1 until then."

---

# Grill drills

### Grill: Event loop under load
1. **Q:** Is Node single-threaded? → **A:** Your JavaScript runs on one main thread, so two callbacks never run at the same time. But the process has more threads: the OS watches sockets, libuv has a pool of 4 threads, and V8 has GC threads. So "single-threaded" is true only for your code (C1, Q1).
2. **Q:** Where does a Postgres query wait? → **A:** On a TCP socket that the OS watches with epoll or kqueue. No pool thread is used while it waits. Only the first `dns.lookup` of the DB host name uses the pool (C2).
3. **Q:** Traffic goes 10x, p99 jumps, CPU only 50% — why? → **A:** Something is queueing, not computing. Check event-loop lag first, then pool queueing from `scrypt`, `fs` or `dns.lookup` on only 4 threads. For example, 50 logins on 4 threads run in 13 waves, so the last user waits ~13× one hash (C2).
4. **Q:** One request does a 50 MB `JSON.parse` — what happens to the rest? → **A:** Every other request waits, because parsing blocks the only JS thread. Health checks also wait, so Kubernetes may restart a pod that is only busy. Fix it with a body limit, streaming, or a worker thread (C3).
5. **Q:** How do you prove your fix worked? → **A:** Compare event-loop lag p99 and request p99 before and after, for the same traffic. The hot function should disappear from the CPU profile. For example, lag going from ~4,000 ms back to ~8 ms is clear proof.

### Grill: Streaming a 5 GB file
1. **Q:** Load a 5 GB CSV into Postgres. → **A:** Stream it: `pipeline(readStream, csvParser, batchWriter)`. Each stage holds only a few chunks, so memory stays at tens of MB. The writer inserts about 1,000 rows per query (Q46).
2. **Q:** Why not `fs.readFile`? → **A:** It loads all 5 GB into RAM, and parsing creates even more objects. A pod with a 1 GB limit is OOMKilled. Streams keep memory flat whatever the file size (C4).
3. **Q:** Postgres is slower than the disk read? → **A:** Backpressure handles it. When the writer's buffer reaches `highWaterMark`, `write()` returns false and reading pauses until `'drain'`. `pipeline` does this for you, so the slowest stage sets the speed.
4. **Q:** Row 3 million fails half-way? → **A:** `pipeline` destroys every stage and rejects, so no file handles leak. Save progress after each committed batch and use upserts. Then a restart continues from the last batch without duplicate rows.
5. **Q:** What do you measure? → **A:** RSS should stay flat for the whole run. Also watch rows per second, batch insert time and rejected rows. If RSS climbs, some stage is ignoring backpressure.

### Grill: Graceful shutdown
1. **Q:** What does Kubernetes send to stop a pod? → **A:** First SIGTERM, which the app can handle. After `terminationGracePeriodSeconds` (30 s by default) it sends SIGKILL, which cannot be caught. All cleanup must finish inside that window (C7).
2. **Q:** Why do users still see 502s? → **A:** Endpoint removal is asynchronous, so requests keep arriving for a few seconds after SIGTERM. If the app exits at once, they fail. Another cause: `npm start` or shell-form CMD does not forward SIGTERM, so the app is killed at 30 s.
3. **Q:** A 2-minute job is running at SIGTERM? → **A:** It cannot finish inside 30 s. Save a checkpoint and put the job back on the queue; the job must be idempotent so a re-run is safe. Or give worker pods a longer grace period.
4. **Q:** Keep-alive and WebSocket clients? → **A:** Idle keep-alive sockets are closed with `closeIdleConnections()`. WebSocket clients get a "please reconnect" message, ideally with a random delay so they do not all reconnect together. The rest drain before the hard-exit timer.
5. **Q:** How do you prove zero downtime? → **A:** Run a load test, for example 500 req/s, during a full rolling deploy. Count 5xx at the load balancer. The target is zero, and the deploy timeline should show no gap in ready pods.

---

## Cheat sheet

```mermaid
flowchart LR
  S["Sync code"] --> NT["nextTick queue"] --> PQ["Promise queue"]
  PQ --> TI["Timers"] --> PO["Poll - I/O, waits here"] --> CH["Check - setImmediate"] --> CL["Close"]
  CL --> TI
```

**10 one-line facts:**
1. Your JS runs on one thread; sockets use OS epoll/kqueue; fs, `dns.lookup`, crypto, zlib use a 4-thread pool (C2, Q1, Q5).
2. Phases: timers → pending → poll → check → close; the loop waits in poll (C1, Q2).
3. After every callback: drain nextTick, then Promises; in ESM top-level code Promises can win (C1, Q3).
4. Main script: timeout(0) vs immediate is random; inside I/O: immediate always first (C1, Q3).
5. `UV_THREADPOOL_SIZE` env var, set before start, max 1024, match vCPUs (C2, Q5).
6. Watch p99 event-loop lag, alert above ~100 ms; CPU work → worker pool; K8s → one process per pod (C3, Q6, Q7, Q35).
7. `write()` false → wait for `'drain'`; use `pipeline()` for backpressure plus cleanup (C4, Q9, Q28).
8. Express 4 needs `asyncHandler`; the 4-arg error handler goes last; crash on programmer errors (C5, Q4, Q10, Q25).
9. Leaks: unbounded Map, per-request listeners, uncleared timers — 3 snapshots, diff, retainers (C6, Q11, Q41).
10. SIGTERM → readiness 503 → wait ~5 s → `server.close()` → drain → close pools → exit before SIGKILL at 30 s (C7, Q12, Q36).

**Top 5 questions:** Q2 event loop phases · Q3 output order · Q4 async errors in Express · Q12 graceful shutdown · Q43 duplicate payments (idempotency).

**Top 5 scenarios (Part D):** Q40 latency after deploy · Q41 OOMKilled pods · Q42 blocked event loop · Q44 slow partner API · Q48 10x sale traffic.

## Revision ladder

- **Day 1:** C1 (both puzzles — cover the tables and redo them), C4, C7 · Q2, Q3, Q4, Q12 · Q25, Q33, Q34 · Q40, Q43.
- **Day 3:** C2, C3, C5 quick checks · Q1, Q5, Q6, Q7, Q9, Q10 · Q26, Q27, Q37, Q39 · Q41, Q42, Q44, Q45, Q46, Q48.
- **Day 7:** C6, C8 quick checks · Q8, Q11, Q13–Q18, Q20 · Q23, Q24, Q28–Q32, Q35, Q36, Q38 · Q47, Q49–Q59 · draw the C1 phase diagram and the C7 timeline from memory.
