# Node.js Internals & Production Node

> **Tracking:** `Version: v2.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`

**Why this chapter matters:** every backend or full-stack lead round in India (service, GCC, mid-product) spends 15–20 minutes on Node.js — event loop, an output puzzle, streams, scaling, and "how do you run Node in production". Dubai, EU and US loops ask the same, with more production stories.

**Read first (must-know):** C1, C2, C3, C4, C5, C7 · Q1–Q4 (TOP), then Q5–Q16 · **Skip if short on time:** Q17–Q20 · **Drill:** `nodejs/02-nodejs-coding-and-output-traps.js` · Idempotency, outbox and rate-limit algorithms: [Microservices](../staff-architect-forge/04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md)

**The big picture — what happens inside one Node process.** Each box is a concept below.

```mermaid
flowchart TD
  REQ["HTTP request"] --> MW["Express middleware and error handler - C5, C8"]
  MW --> JS["Your JS on one main thread - C1"]
  JS --> EL["Event loop: runs ready callbacks - C1"]
  EL --> OS["OS async sockets: DB, Redis, HTTP - C2"]
  EL --> TP["libuv pool, 4 threads: fs, crypto, zlib - C2"]
  JS --> WT["worker_threads: CPU-heavy work - C3"]
  JS --> ST["Streams with backpressure: big files - C4"]
  K8["Kubernetes SIGTERM"] --> SD["Graceful shutdown: drain, close pools - C7"]
  SD -.->|"stop new requests"| MW
```

---

# Part A — Concepts in plain English

## C1. Event loop and the output-order puzzle `★★★ Must-know`

> **Think first:** your payments API waits ~200 ms on Postgres per request, yet one Node process serves 5,000 users on one thread. How?

- **What it is:** Node runs your JavaScript on **one main thread**. A C library called **libuv** does the waiting (network, files, timers). The **event loop** runs ready callbacks one by one.
- **Why we need it:** thread-per-request servers spend memory on threads that just wait for the DB. Node waits for free, so one process holds thousands of connections.
- **Picture it:** one head cook at a dhaba. Helpers shout "order 12 ready!" and he plates it. But if he sits down to chop 50 kg onions himself, every table waits.

```mermaid
flowchart TD
  T["1. Timers: setTimeout"] --> P["2. Pending callbacks"] --> PO["3. Poll: I/O, wait"]
  PO --> C["4. Check: setImmediate"] --> CL["5. Close callbacks"] --> T
  M["After EVERY callback: nextTick queue, then Promise queue"] -.-> PO
```

- **How it works:** each phase has a queue; the loop runs one, moves on, and sleeps in **poll** when nothing is due.
- After **each** callback (Node 11+), Node drains `process.nextTick` first, then Promise microtasks. So: sync → nextTick → Promise → timers/immediates.
- `setTimeout(fn, 0)` vs `setImmediate` in the main script: order **not guaranteed**. Inside an I/O callback, `setImmediate` **always** wins — check comes right after poll.
- **Real use case:** a payment API mostly waits on Postgres and the bank gateway — ideal for Node; PDF generation in the same process is not. **From my projects:** the TELUS 70+ language translation REST APIs (Next.js + Node.js) are I/O-heavy — mostly network waits — exactly what this model is good at.

> **Predict the output:** a CommonJS file. Write the order before you peek.
```js
console.log('A sync');
setTimeout(() => console.log('E timeout'), 0);
setImmediate(() => console.log('F immediate'));
Promise.resolve().then(() => console.log('D promise'));
process.nextTick(() => console.log('C nextTick'));
console.log('B sync');
```
> **Answers:** A, B, C, D — then E and F in either order (sync → nextTick → Promise; timeout vs immediate is not fixed in the main script).

> **Predict the output:** same idea, but inside an I/O callback.
```js
require('node:fs').readFile(__filename, () => {
  setTimeout(() => console.log('timeout'), 0);
  setImmediate(() => console.log('immediate'));
  Promise.resolve().then(() => console.log('promise'));
  process.nextTick(() => console.log('tick'));
});
```
> **Answers:** tick, promise, immediate, timeout — always. Microtasks drain after the callback; check (setImmediate) comes right after poll, timers wait for the next loop.

> **Real interview moment:** mid-size and service-company Node rounds very often show a 6–8 line snippet like the first one. The next question is nearly always the second one: "now wrap it in an `fs.readFile` callback — what changes?"

> **Fun fact:** the Node.js docs admit the naming is confusing — `process.nextTick()` fires sooner than `setImmediate()`; "the names should be swapped", but that would break too much code.

> **Quick check:**
> 1. Name the five event loop phases in order.
> 2. True or false: a Promise `.then` runs before a `process.nextTick` callback — why?
> 3. A bug keeps calling `process.nextTick` recursively. What happens to incoming HTTP requests?

> **Answers:** 1. Timers, pending callbacks, poll, check, close. 2. False — nextTick queue drains first, then Promises (CommonJS). 3. They starve — the loop never reaches poll, so no I/O runs.

## C2. libuv thread pool vs OS async I/O `★★★ Must-know`

> **Think first:** 50 customers log in at once; your login API hashes with `crypto.scrypt`. p99 jumps, but CPU is half idle. What is queueing?

- **What it is:** **network sockets** use the OS's own async notification (epoll on Linux, kqueue on macOS) — no extra thread. Work the OS can't do async goes to a **thread pool** of **4 threads** by default.
- **Why we need it:** file system calls and heavy built-ins (hashing, compression) have no good non-blocking OS API, so libuv runs them on background threads.
- **Picture it:** a bank branch. The token display (OS) serves hundreds for free, but only 4 cashiers (pool) count cash — the 5th cash customer waits.

```mermaid
flowchart TD
  JS["Main JS thread"] --> NET["HTTP, DB, Redis sockets"] --> OS["OS epoll, no thread"]
  JS --> POOL["libuv pool: 4 threads default"]
  POOL --> W["fs.*, dns.lookup, crypto pbkdf2 and scrypt, zlib"]
```

- **How it works:** uses the pool — async `fs.*`, `dns.lookup` (used by `http.get` with a hostname), async `crypto` (pbkdf2, scrypt, randomBytes), async `zlib`. Not the pool — TCP/HTTP/DB drivers, `dns.resolve*`.
- **Tuning:** `UV_THREADPOOL_SIZE=16 node server.js` (max 1024). Set it as an env var **before** start; raise only when profiling shows pool queueing.
- **Real use case:** 50 concurrent `scrypt` logins on 4 threads → 46 queue, p99 jumps while CPU is half idle. Fix: pool 8–16 on a pod with enough vCPU, or a separate auth service. **From my projects:** when a Node API is slow, I first separate "waiting on network" from "waiting on the pool" — the fixes are completely different.

> **Quick check:**
> 1. Name two things that use the libuv pool and one that does not.
> 2. True or false: a Postgres query holds a pool thread while it waits — why?
> 3. A KYC service gzips 200 files at once with async `zlib` and slows down. First thing to check?

> **Answers:** 1. Pool: async `fs`, `dns.lookup`, `scrypt`/`pbkdf2`, `zlib`; not: TCP/HTTP/DB sockets. 2. False — the socket is watched by OS epoll; only the host's first `dns.lookup` uses the pool. 3. Pool queueing on 4 threads — measure, then raise `UV_THREADPOOL_SIZE` as an env var.

## C3. Blocking the loop and scaling across cores `★★★ Must-know`

> **Think first:** an AI upload API parses a 30 MB PDF inside the request, and Kubernetes keeps restarting the pod. Why would a *busy* pod get killed?

- **What it is:** the loop is **blocked** when one piece of sync JS runs long. **Event loop lag** is how late a timer fires vs when it was due — the best single health signal for Node.
- **Why we need it:** while blocked, Node can't accept requests or answer health checks; Kubernetes may kill a pod that is just busy.
- **Picture it:** a Tatkal counter with one clerk. One confused passenger for 10 minutes, and the whole queue gets nothing.

```mermaid
flowchart TD
  Q1{"CPU-heavy task in a request?"} -->|yes| W["worker_threads or worker service"]
  Q1 -->|no| Q2{"Running on Kubernetes or ECS?"}
  Q2 -->|yes| P["One Node process per container, scale pods with HPA"]
  Q2 -->|no| CL["cluster module or PM2 on the VM"]
```

- **Common blockers:** `JSON.parse` on huge bodies, catastrophic-backtracking regex, `readFileSync`/`pbkdf2Sync` in handlers, big array loops, image/PDF work.
- **Detect:** `perf_hooks.monitorEventLoopDelay()` → export p99 lag as a metric (alert above ~100 ms); `performance.eventLoopUtilization()`; CPU profile with `node --cpu-prof` or `clinic flame`.
- **worker_threads** = real threads, own V8 isolate, talk by messages (or share a `SharedArrayBuffer`) — for CPU work like PDF text extraction, image resizing or AST chunking, so health checks never stall. **cluster** = N forked processes sharing a port — for a plain VM. In containers, **one process per pod**: simpler limits, probes and logs.
- **Real use case:** the 30 MB PDF parsed inline → health checks time out → pod restarts. Move parsing to a worker pool or a queue-fed worker service. **From my projects:** for the Alkami SDK images on K8s ephemeral environments, the rule is one Node process per container — scale by pods, never `cluster` inside a pod.

> **Quick check:**
> 1. What is event loop lag, and above roughly what p99 would you alert?
> 2. True or false: on Kubernetes, run `cluster` with 4 workers inside each pod — why?
> 3. A regex on user input takes 2 s for some inputs. What happens to every other request?

> **Answers:** 1. How late a timer fires vs when it was due; alert above ~100 ms. 2. False — one Node process per container, scale pods with HPA. 3. They all wait — the loop is blocked; fix the regex or move the work to a worker.

## C4. Streams and backpressure `★★★ Must-know`

> **Think first:** you must export 5 lakh bank transactions as CSV from a pod with a 512 MB limit. Would you build one big array first?

- **What it is:** a **stream** handles data in small chunks. Types: Readable, Writable, Duplex (both, e.g. socket), Transform (changes data, e.g. gzip). **Backpressure** is the "slow down" signal from a slow consumer to a fast producer.
- **Why we need it:** `fs.readFile` on a 4 GB file needs 4 GB RAM → OOMKilled. Streaming keeps memory flat.
- **Picture it:** a tanker filling an overhead tank. When the tank is full the valve closes; as water is used, it opens again.

```mermaid
flowchart TD
  S["Readable: S3 file"] --> T["Transform: parse CSV"] --> W["Writable: Postgres batch"]
  W -->|"buffer full, write returns false"| S
  W -->|"drain event, resume"| S
```

- `write()` returns `false` when the buffer passes `highWaterMark` (64 KiB for byte streams in Node 22+, 16 KiB before; 16 objects in object mode). The producer must wait for `'drain'`.
- `pipeline()` handles backpressure **and** errors — any failing stage destroys all stages. Old `.pipe()` does not clean up on error → leaked file handles.
- **Real use case:** 5 lakh transactions as CSV — Postgres cursor → CSV transform → HTTP response, no 500 MB array. Or a 4 GB NDJSON log from S3 → transform each line → batch-insert into Postgres; memory stays flat (tens of MB) for 4 GB or 50 GB. **From my projects:** ADEPT does production log triage; logs are large, so streaming them (not reading whole files) is the natural fit.

**Example:**
```js
import { pipeline } from 'node:stream/promises';
import { createReadStream, createWriteStream } from 'node:fs';
import { createGzip } from 'node:zlib';
// flat memory even for a 10 GB file; any error rejects and closes all stages
await pipeline(createReadStream('a.log'), createGzip(), createWriteStream('a.log.gz'));
```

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

> **Real interview moment:** mid-size digital-engineering firms (Nagarro, Persistent-style loops) ask: "stream a 5 GB CSV into Postgres without running out of memory." Follow-up: "what if the DB is slower than the file read?" — your backpressure answer.

> **Quick check:**
> 1. Name the four stream types with one example each.
> 2. True or false: `.pipe()` closes every stage when one stage fails — why?
> 3. Postgres inserts are slower than the S3 read in your stream. What keeps RAM flat?

> **Answers:** 1. Readable (file), Writable (HTTP response), Duplex (TCP socket), Transform (gzip). 2. False — `.pipe()` leaks handles on error; `pipeline()` destroys all stages. 3. Backpressure: `write()` returns false, reading pauses until `'drain'`.

## C5. Errors and the Express pipeline `★★★ Must-know`

> **Think first:** a Postgres timeout and an `undefined is not a function` both hit your bank API. Should you handle them the same way?

- **What it is:** **operational errors** are expected failures in correct code (DB timeout, bad input, partner 500) — handle them. **Programmer errors** are bugs (`undefined is not a function`) — log, crash, let the orchestrator restart.
- **Why we need it:** after an unknown bug, process state may be corrupt (half-updated cache, held lock). A clean restart is safer than serving on.
- **Picture it:** a red signal vs a derailment. Red signal — wait and retry. Derailment — stop the train, call the crew.

```mermaid
flowchart TD
  R["Request"] --> H["helmet, body limit, request id, logger"] --> RL["Rate limit"]
  RL --> AU["Auth"] --> V["Zod validation"] --> RT["Route handler"]
  RT -->|"throw or next err"| EH["Central error handler, 4 args, registered last"]
```

- **Express 4:** a rejected promise in a handler is not caught — wrap handlers or call `next(err)`. **Express 5** (stable since late 2024) forwards rejections automatically.
- **Order:** headers and body limits → request id/logs → rate limit → auth → validation → routes → 404 → error handler `(err, req, res, next)`.
- `unhandledRejection`: since Node 15 the default is **crash** — keep it. `uncaughtException`: log, flush, `process.exit(1)`. Never swallow and continue.
- **Real use case:** a bank API maps `ValidationError → 400`, `NotFound → 404`, `Conflict → 409`, else 500 — with request id, never the stack trace. **From my projects:** for REST platforms like the TELUS translation APIs, this is the pattern to describe — typed errors for upstream failures, one central handler.

**Example:**
```js
app.use((err, req, res, _next) => {
  req.log.error({ err, reqId: req.id }, 'request failed');
  res.status(err.status ?? 500).json({ code: err.code ?? 'INTERNAL', reqId: req.id });
});
process.on('unhandledRejection', (e) => { logger.fatal(e); process.exit(1); });
```

> **Fun fact:** Express 5 took about ten years to ship — first 5.0 alpha in 2014, stable in late 2024. Its headline feature is exactly this pain point: rejected promises in handlers now reach the error middleware.

> **Quick check:**
> 1. Give one operational error and one programmer error.
> 2. True or false: in Express 4, a rejected promise in an async handler reaches the error middleware by itself — why?
> 3. Your error middleware has 3 arguments and never runs. Why?

> **Answers:** 1. Operational: DB timeout, bad input; programmer: a `TypeError` bug. 2. False — Express 4 needs a wrapper or `next(err)`; Express 5 does it. 3. Express needs exactly 4 args `(err, req, res, next)` to treat it as an error handler.

## C6. Memory leaks and heap profiling `★★☆ Should-know`

- **What it is:** memory that stays referenced, so V8's garbage collector can't free it. Heap grows until the pod is OOMKilled.
- **Why we need it:** leaks appear only after hours of real traffic — the classic "pods restart every night" story.
- **Picture it:** a kirana ledger where paid entries are never struck off; the book grows until it doesn't fit on the shelf.

```mermaid
flowchart LR
  A["Heap keeps rising after GC"] --> B["Heap snapshots 1, 2, 3 under load"]
  B --> C["Diff: objects that only grow"] --> D["Retainers view: who holds them"]
  D --> E["Fix: LRU or TTL, remove listener, clear timer"]
```

- **Usual suspects:** unbounded `Map` cache, listeners added per request (`MaxListenersExceededWarning`), `setInterval` never cleared, closures holding big objects.
- **Tools:** `node --inspect` + Chrome DevTools, `v8.writeHeapSnapshot()`, `--heapsnapshot-signal=SIGUSR2`. Set `--max-old-space-size` ≈ 75% of the container limit.
- **Real use case / example:** a cache keyed by request id (bug — should be tenant id) adds 1 KB per request; 2 million requests/day ≈ 2 GB. Snapshot diff shows the `Map` growing; key by tenant with an LRU cap.

## C7. Graceful shutdown on SIGTERM in Kubernetes `★★★ Must-know`

> **Think first:** every rolling deploy of your Alkami SDK pods throws a few 502s. What is the app doing wrong when Kubernetes stops it?

- **What it is:** to stop a pod, Kubernetes sends **SIGTERM**, waits `terminationGracePeriodSeconds` (default 30 s), then **SIGKILL**. Graceful shutdown = finish in-flight work inside that window.
- **Why we need it:** if Node exits instantly, every deploy throws 502s for in-flight requests.
- **Picture it:** a restaurant closing at 11 pm — "closed" board up, seated guests finish, then the kitchen shuts.

```mermaid
flowchart TD
  K["SIGTERM, pod being removed from endpoints"] --> R["Readiness returns 503"]
  R --> S["Wait 5 s for load balancer"] --> C["server.close, drop idle sockets"]
  C --> D["Finish in-flight, close DB and Redis"] --> E["exit 0 before grace ends"]
```

- Endpoint removal is async — new requests can arrive for a few seconds; hence the short wait or a `preStop` sleep.
- Run `node` as PID 1 (exec form `CMD ["node","server.js"]`). `npm start` or shell form may not forward SIGTERM.
- `server.closeIdleConnections()` (Node 18.2+) stops idle keep-alive sockets holding `close()` open. Add a hard-exit timer before 30 s.
- **Real use case:** a payments pod mid-transfer during a rolling deploy finishes the transfer instead of dropping it. **From my projects:** Alkami SDK K8s ephemeral environments are created and torn down constantly for 3,000+ FI customers — clean SIGTERM handling matters in every container.

> **Spot the bug:** this pod still throws 502s and broken queries on every deploy.
```js
const server = app.listen(3000);
process.on('SIGTERM', async () => {
  await db.end();
  process.exit(0);
});
```
> **Answers:** no drain — it closes the DB under running queries and exits at once. Missing: readiness 503, a ~5 s wait for the LB, `server.close()` + `closeIdleConnections()`, then close pools, plus a hard-exit timer (see the example below).

**Example:**
```js
let draining = false;
app.get('/readyz', (_q, res) => res.sendStatus(draining ? 503 : 200));
process.on('SIGTERM', async () => {
  draining = true;
  setTimeout(() => process.exit(1), 25_000).unref(); // hard stop
  await new Promise((r) => setTimeout(r, 5_000));    // let LB notice
  server.close(async () => { await db.end(); await redis.quit(); process.exit(0); });
  server.closeIdleConnections();
});
```

> **Real interview moment:** GCC and product loops ask "our pods throw 502s during every deploy — why?" The follow-up is "why flip readiness and not liveness?" Answer with the C7 sequence and the PID 1 trap.

> **Quick check:**
> 1. What does Kubernetes send first, and what after the grace period?
> 2. True or false: fail the liveness probe on SIGTERM so traffic drains — why?
> 3. Deploys always wait the full 30 s, then 502. What do you check first?

> **Answers:** 1. SIGTERM, then SIGKILL after `terminationGracePeriodSeconds` (default 30 s). 2. False — liveness failure restarts the container; flip readiness. 3. Is `node` PID 1? `npm start` or shell-form CMD may swallow SIGTERM — use exec form.

## C8. Security, performance and CommonJS vs ESM `★★☆ Should-know`

- **What it is:** the hygiene every Node API needs — safe headers, validated input, limits — plus the module-system question asked in every Node round.
- **Why we need it:** most Node incidents are boring: no body limit, no validation, a per-pod rate limiter, sync code in a hot path.
- **Picture it:** a society gate — guard checks ID (auth), visitor register (validation), entries per hour (rate limit), CCTV (logs).

```mermaid
flowchart TD
  IN["Request"] --> H["helmet, 100kb body limit"] --> RL["Rate limit, Redis store"]
  RL --> Z["Zod safeParse"] --> Q["Parameterised SQL"] --> OUT["Response, no stack trace"]
```

- **Security:** `helmet()`; body limit; `zod` on body/query/params; rate limit with a **Redis store** (in-memory is per pod — 10 pods = 10× the limit); parameterised queries; `npm audit`/Snyk in CI; block `__proto__` keys (see [GCC guide](../staff-architect-forge/01-market-playbook/03-tcs-wipro-infosys-midsize-gcc-guide.md), Scenario B).
- **Performance:** no sync APIs on the hot path; keep-alive connections (built-in `fetch` pools by default); right-sized DB pool; Redis cache; `pino` for fast logs; TLS and compression at the load balancer.
- **CJS vs ESM:** CJS = sync `require`, `module.exports`, `__dirname`. ESM = static `import`, async load, tree-shaking, top-level `await`, `import.meta.dirname`. `require()` of sync ESM works unflagged in Node 22.12+ and 20.19+ *(as of Dec 2026)*.
- **From my projects:** Zod (schemas and guardrails) is part of my core stack — the same library validates API bodies and LLM tool inputs.

**Example:**
```js
const T = z.object({ to: z.string().length(12), paise: z.number().int().positive() });
const r = T.safeParse(req.body); // unknown keys stripped by default
if (!r.success) return res.status(400).json({ errors: r.error.issues });
```

> **Draw from memory:** one Node process in production. Must show: main JS thread, event loop, OS async sockets, libuv 4-thread pool, worker_threads, SIGTERM graceful shutdown. Check against the big-picture diagram at the top of this chapter (C1–C7).

---

# Part B — Interview questions

## Q1. Is Node.js really single-threaded?
`★★★ Must-know` · `Asked ~80/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**Concept:** C1, C2 · **In one line:** your JS runs on one thread; libuv uses OS async I/O plus a small thread pool, and V8 has its own GC threads.
> **Say it:** "My code runs on one main thread, but Node isn't one thread overall. Network I/O goes to the OS through epoll; file system, DNS lookup, crypto and zlib go to a libuv pool of 4 threads. That's why Node handles thousands of I/O-bound connections, but one CPU-heavy function blocks everybody."

**Traps:** *"Good for CPU work?"* → not on the main thread; use `worker_threads` or a separate service. · *"Threads in `top`?"* → around 7–11: main, 4 pool, V8 platform/GC threads.

## Q2. Explain the event loop phases.
`★★★ Must-know` · `Asked ~88/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**Concept:** C1 · **In one line:** timers → pending → poll → check → close, with nextTick and Promise queues drained after every callback.
> **Say it:** "Timers run due setTimeout callbacks, poll runs I/O callbacks and waits for new I/O, check runs setImmediate, then close callbacks. Between every callback Node drains nextTick, then Promise microtasks. So if I keep scheduling nextTick recursively, I can starve I/O completely."

**Traps:** *"Where does the loop wait?"* → in poll, until I/O arrives or a timer is due. · *"Microtask adds microtasks forever?"* → the loop never moves on — I/O starvation.

## Q3. Output order: nextTick, Promise, setTimeout, setImmediate?
`★★★ Must-know` · `Asked ~85/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**Concept:** C1 (example) · **In one line:** sync → nextTick → Promise → timeout/immediate (random in main script; immediate first inside an I/O callback).
> **Say it:** "Sync logs first, then the nextTick queue, then Promise microtasks. setTimeout 0 vs setImmediate in the main module isn't deterministic — it depends on loop start time. Inside an fs callback, setImmediate always wins because check comes right after poll."

**Traps:** *"Same code in an `.mjs` file?"* → Promise can print before nextTick, because ESM module code itself runs as a microtask. · *"Is `setTimeout(fn, 0)` 0 ms?"* → no, minimum 1 ms.

## Q4. How do you handle async errors in Express?
`★★★ Must-know` · `Asked ~80/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**Concept:** C5 · **In one line:** typed app errors, async handlers that reach `next(err)`, one 4-argument error middleware registered last.
> **Say it:** "I throw typed errors like NotFound or Validation with a status. In Express 4 I wrap async handlers so rejections reach next(err); Express 5 does it automatically. One central error handler after all routes logs with the request id and returns a safe JSON error — no stack traces to clients."

**Traps:** *"Throw inside a `setTimeout` in a route?"* → Express never sees it → `uncaughtException`. · *"Error handler with 3 args?"* → treated as normal middleware; needs exactly 4.

## Q5. What is the libuv thread pool and what uses it?
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU · US`

**Concept:** C2 · **In one line:** 4 threads by default for fs, dns.lookup, async crypto and zlib; tune `UV_THREADPOOL_SIZE` (max 1024).
> **Say it:** "Sockets don't use the pool — the OS notifies us. The pool is for things without a non-blocking OS API: file system, dns.lookup, pbkdf2, scrypt and zlib. If my login API hashes with scrypt at high concurrency, requests queue behind 4 threads. I measure first, then set UV_THREADPOOL_SIZE as an env var, matched to the pod's vCPU."

**Traps:** *"Does a Postgres query use it?"* → no, TCP socket; only the initial `dns.lookup` of the host does. · *"Set it in code?"* → only before first pool use; prefer env var.

## Q6. What blocks the event loop and how do you detect it?
`★★★ Must-know` · `Asked ~78/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**Concept:** C3 · **In one line:** long sync JS (huge JSON, bad regex, sync APIs); detect with event-loop-lag metrics and CPU profiles.
> **Say it:** "Anything sync and long — JSON.parse of a 50 MB body, a backtracking regex, readFileSync in a handler. I export p99 event loop delay from monitorEventLoopDelay to Datadog and alert above about 100 ms. Then a CPU profile with --cpu-prof or clinic flame shows the hot function; I fix it by streaming, chunking or moving it to a worker."

**Traps:** *"Liveness fails during the block?"* → K8s restarts a busy, healthy pod; keep liveness lenient. · *"Chunk a big loop?"* → batches with `setImmediate` between them.

## Q7. worker_threads vs cluster vs child_process vs more pods?
`★★★ Must-know` · `Asked ~75/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Concept:** C3 · **In one line:** workers for CPU work in-process; cluster for cores on a VM; child_process for external programs; pods for scale on K8s.
> **Say it:** "worker_threads give real threads with their own V8 isolate, for CPU work like PDF parsing. cluster forks processes sharing a port — useful on a bare VM. child_process runs external commands like ffmpeg. On Kubernetes I run one Node process per container and scale pods with HPA, because limits, probes and logs stay simple. That's the rule I follow for containerized Node services."

**Traps:** *"spawn vs exec vs fork?"* → spawn streams output, exec buffers it (size limit), fork is spawn for Node scripts with IPC. · *"Shared memory?"* → only `SharedArrayBuffer`; messages are copied.

## Q8. What are streams? Name the types.
`★★★ Must-know` · `Asked ~72/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU · US`

**Concept:** C4 · **In one line:** chunked processing with constant memory — Readable, Writable, Duplex, Transform.
> **Say it:** "Streams process data piece by piece. Readable is a source like a file or S3 object, Writable a sink like an HTTP response, Duplex both like a TCP socket, and Transform changes data on the way like gzip or a CSV parser. Express's req and res are themselves streams."

**Traps:** *"Object mode?"* → stream of JS objects; `highWaterMark` counts objects (16).

## Q9. What is backpressure? Why `pipeline` over `.pipe()`?
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Concept:** C4 · **In one line:** backpressure pauses a fast producer when the consumer's buffer is full; `pipeline` also propagates errors and closes every stage.
> **Say it:** "When write returns false the buffer crossed highWaterMark, so the producer waits for drain. pipe does that, but if the destination errors it doesn't destroy the source, so handles leak. pipeline from stream/promises handles backpressure, errors and cleanup, and I can await it. That's how I'd stream a 5 GB CSV into Postgres with flat memory."

**Traps:** *"Ignore write's return value?"* → data piles up in RAM → OOM. · *"2 GB upload through Node?"* → don't proxy; S3 presigned multipart ([AWS C6](../aws/01-aws-saa-and-microservices-qna.md#C6)).

## Q10. unhandledRejection, uncaughtException — and operational vs programmer errors?
`★★★ Must-know` · `Asked ~65/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU · US`

**Concept:** C5 · **In one line:** handle operational errors; for bugs, log, flush, exit 1 and let the orchestrator restart a clean process.
> **Say it:** "A DB timeout or bad input is operational — I retry, time out or return 4xx. A TypeError is a programmer bug — I don't recover. Since Node 15 an unhandled rejection crashes the process by default and I keep that; my handlers only log and exit. Continuing after an uncaught exception risks half-updated state. Kubernetes restarts the pod, and restart alerts tell me to fix the bug."

**Traps:** *"Catch and continue to avoid downtime?"* → you trade a visible crash for silent corruption; replicas give uptime. · *"Where do retries go?"* → only operational, idempotent calls, with backoff and jitter.

## Q11. How do you find and fix a memory leak?
`★★★ Must-know` · `Asked ~72/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Concept:** C6 · **In one line:** confirm growth after GC, take 3 heap snapshots under load, diff, follow retainers, fix the unbounded reference.
> **Say it:** "First I confirm heap-used keeps rising after GC, not just a spike. Then I take heap snapshots a few minutes apart under traffic and compare. Objects that only grow, and their retainer chain, point to the leak — usually an unbounded Map cache, listeners added per request, or a timer never cleared. Fix with LRU/TTL and remove listeners."

**Traps:** *"Snapshot in prod?"* → pauses the process and needs ~2× heap; do it on one pod out of the load balancer. · *"OOMKilled below heap limit?"* → RSS also has buffers and native memory outside V8's heap.

## Q12. How do you shut down a Node service gracefully in Kubernetes?
`★★★ Must-know` · `Asked ~72/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Concept:** C7 · **In one line:** on SIGTERM fail readiness, wait briefly, stop accepting, drain, close pools, exit before the grace period.
> **Say it:** "Kubernetes sends SIGTERM and gives 30 seconds by default before SIGKILL. My handler flips readiness to 503, waits a few seconds because endpoint removal is async, calls server.close and closes idle keep-alive sockets, finishes in-flight requests and jobs, closes Postgres and Redis, and exits 0. A hard timer forces exit before the deadline."

**Traps:** *"Why not fail liveness?"* → that restarts the container; readiness only removes traffic. · *"Deploys always take 30 s, then 502s?"* → `npm start`/shell-form CMD swallowed SIGTERM; use exec-form `CMD ["node","server.js"]` or `tini`.

## Q13. What is the right Express middleware order?
`★★★ Must-know` · `Asked ~60/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU · US`

**Concept:** C5 (diagram) · **In one line:** headers and limits → request id/logs → rate limit → auth → validation → routes → 404 → error handler.
> **Say it:** "Middleware runs in registration order. helmet, CORS and body limits first so bad requests are cheap to reject; then request id and logging; rate limiting before auth so attackers can't burn my auth service; then auth, Zod validation and routes. Last come the 404 handler and the central error handler."

**Traps:** *"Rate limit before or after auth?"* → both: per-IP before, per-user/tenant after.

## Q14. How do you secure a Node.js / Express API?
`★★★ Must-know` · `Asked ~74/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**Concept:** C8 · **In one line:** helmet, body limits, Zod validation, Redis-backed rate limit, parameterised queries, secrets from a vault, dependency scanning.
> **Say it:** "helmet headers, body limits, strict Zod schemas on every input, a rate limiter with a Redis store so it works across pods, parameterised SQL, authN and authZ on every route, secrets from AWS Secrets Manager — not baked into the image — and npm audit or Snyk in CI. I also guard any merge of user JSON against prototype pollution."

**Traps:** *"Why Redis for rate limits?"* → in-memory counters are per pod. Algorithm design → [Rate limiter & API gateway](../staff-architect-forge/05-month4-staff-system-design/05-distributed-rate-limiter-and-api-gateway.md).

## Q15. CommonJS vs ES Modules?
`★★★ Must-know` · `Asked ~62/100 (est.)` · `India: Service · Mid-product` · `Also: EU · US`

**Concept:** C8 · **In one line:** CJS is sync `require` with runtime exports; ESM is static `import`, async load, top-level await, tree-shaking.
> **Say it:** "CommonJS loads synchronously and exports are an object decided at runtime. ESM imports are static, so bundlers can tree-shake, and it supports top-level await. ESM has no __dirname — I use import.meta.dirname. Newer Node can require a sync ESM module without flags, which makes migration easier."

**Traps:** *"Is `require` cached?"* → yes, by resolved path. · *"Mixing?"* → ESM imports CJS fine; CJS uses `require(esm)` (newer Node) or `import()`.

## Q16. p99 latency spikes every few minutes — how do you debug?
`★★★ Must-know` · `Asked ~58/100 (est.)` · `India: GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**Concept:** C2, C3, C6 · **In one line:** line up p99 with event-loop lag, GC/heap, CPU throttling and downstream spans — then profile the culprit.
> **Say it:** "I put four graphs on one timeline: event loop lag, heap and GC pauses, container CPU throttling, and downstream span latency from traces. Periodic spikes usually mean a cron or cache refresh doing sync work, big GC from a growing heap, or CPU throttling. Then I CPU-profile one pod and fix the root cause."

**Traps:** *"CPU 40% but throttled?"* → CFS quota is per 100 ms window; bursts hit the limit — raise or remove CPU limits for latency-critical services.

## Q17. What is EventEmitter? What is the MaxListeners warning?
`★★☆ Should-know` · `Asked ~50/100 (est.)` · `India: Service · Mid-product` · `Also: EU`

**Concept:** C6 · **In one line:** Node's built-in pub/sub; the warning at 11+ listeners for one event usually means a listener leak.
> **Say it:** "EventEmitter is the observer pattern built into Node — streams, servers and sockets extend it, and listeners run synchronously in order. The MaxListeners warning above 10 usually means I add a listener per request and never remove it."

**Traps:** *"Emit `'error'` with no listener?"* → it throws and can crash the process.

## Q18. How do you carry a request id across async calls?
`★★☆ Should-know` · `Asked ~45/100 (est.)` · `India: GCC · Mid-product · AI-consult` · `Also: EU · US`

**Concept:** C5 · **In one line:** `AsyncLocalStorage` keeps request context across awaits; OpenTelemetry uses it for trace ids.
> **Say it:** "Middleware creates a request id and stores it in AsyncLocalStorage, so every log line in that request's async chain gets it without passing it around. OpenTelemetry auto-instrumentation does the same for trace ids, so pino logs and Datadog traces join on trace id."

**Traps:** *"Why not a global variable?"* → concurrent requests overwrite each other.

## Q19. Express vs Fastify vs NestJS?
`★★☆ Should-know` · `Asked ~48/100 (est.)` · `India: Service · Mid-product` · `Also: Dubai · EU`

**Concept:** C8 · **In one line:** Express for ecosystem, Fastify for speed and built-in schemas, NestJS for structure in big teams.
> **Say it:** "Express is minimal with the biggest ecosystem. Fastify is faster and has JSON-schema validation and serialisation built in. NestJS adds modules, dependency injection and decorators, which helps when 20+ developers share a codebase — common in service projects. I pick by team size and consistency, not micro-benchmarks."

**Traps:** *"Is the framework your bottleneck?"* → rarely; DB and network dominate.

## Q20. How do you make a Node API faster?
`★★☆ Should-know` · `Asked ~60/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU · US`

**Concept:** C3, C8 · **In one line:** measure first; remove sync work, reuse connections, cache, fix N+1, stream big payloads.
> **Say it:** "I trace before touching code. Usual wins: no sync calls in the hot path, keep-alive and right-sized DB pools, Redis for hot reads, fixing N+1 queries, paginating and streaming big responses, CPU work to workers, TLS and compression at the load balancer. Then scale out."

**Traps:** *"Bigger DB pool = faster?"* → no; past a point Postgres slows — use PgBouncer ([Databases C6](../staff-architect-forge/03-month2-lld-react-python-db/05-db-mongo-postgres-coding-drills.md#C6)).

---

# Grill drill — how interviewers go deep

### Grill: Event loop under load
1. **Q:** Is Node single-threaded? → **A:** your JS is; libuv, the OS and a 4-thread pool do the I/O.
2. **Q:** Where does a Postgres query wait? → **A:** on a socket watched by epoll — no pool thread used.
3. **Q:** Traffic goes 10x, p99 jumps, CPU only 50% — why? → **A:** check event-loop lag and pool queueing (scrypt, fs, dns.lookup) before adding pods.
4. **Q:** One request does a 50 MB `JSON.parse` — what happens to the rest? → **A:** all wait; health checks can fail and K8s may restart the pod.
5. **Q:** How do you prove your fix worked? → **A:** event-loop lag p99 and request p99 before vs after; the hot function disappears from the CPU profile.

### Grill: Streaming a 5 GB file
1. **Q:** Load a 5 GB CSV into Postgres. → **A:** `pipeline(readStream, csvTransform, batchWriter)`.
2. **Q:** Why not `fs.readFile`? → **A:** 5 GB in RAM → OOMKilled.
3. **Q:** Postgres is slower than the disk read? → **A:** backpressure — `write()` returns false, reading pauses until `drain`; `pipeline` handles it.
4. **Q:** Row 3 million fails half-way? → **A:** `pipeline` tears down all stages; restart from the last committed batch with idempotent upserts.
5. **Q:** What do you measure? → **A:** RSS stays flat, rows per second, batch latency, rejected-row count.

### Grill: Graceful shutdown
1. **Q:** What does Kubernetes send to stop a pod? → **A:** SIGTERM, then SIGKILL after the grace period (default 30 s).
2. **Q:** Why do users still see 502s? → **A:** endpoint removal is async and the app exits too fast — or never got SIGTERM because of `npm start`.
3. **Q:** A 2-minute job is running at SIGTERM? → **A:** checkpoint and re-queue it (idempotent), or raise the grace period for that worker.
4. **Q:** Keep-alive and WebSocket clients? → **A:** `closeIdleConnections()`, tell clients to reconnect, drain the rest.
5. **Q:** How do you prove zero downtime? → **A:** run a load test during a rollout and expect zero 5xx at the load balancer.

---

## Quick revision (must-know)

| Question | One-line answer | ★ | Asked (est.) |
|---|---|---|---|
| Q1 Single-threaded? | JS on one thread; libuv + OS do I/O | ★★★ | ~80 |
| Q2 Event loop | timers, pending, poll, check, close | ★★★ | ~88 |
| Q3 Output order | sync, nextTick, Promise, timer/immediate | ★★★ | ~85 |
| Q4 Async errors | typed errors, central 4-arg handler | ★★★ | ~80 |
| Q5 Thread pool | 4 threads: fs, dns.lookup, crypto, zlib | ★★★ | ~70 |
| Q6 Blocking | long sync JS; watch event-loop lag p99 | ★★★ | ~78 |
| Q7 Workers vs pods | CPU → workers; K8s → 1 process per pod | ★★★ | ~75 |
| Q8 Stream types | Readable, Writable, Duplex, Transform | ★★★ | ~72 |
| Q9 Backpressure | write false → wait drain; use pipeline | ★★★ | ~70 |
| Q10 Crash handlers | log, flush, exit 1, K8s restarts | ★★★ | ~65 |
| Q11 Memory leak | 3 heap snapshots, diff, retainers | ★★★ | ~72 |
| Q12 SIGTERM | fail readiness, drain, close, exit | ★★★ | ~72 |
| Q13 Middleware order | limits, rate limit, auth, validate, errors | ★★★ | ~60 |
| Q14 Secure API | helmet, Zod, Redis rate limit, scans | ★★★ | ~74 |
| Q15 CJS vs ESM | sync require vs static async import | ★★★ | ~62 |
| Q16 p99 spikes | lag, GC, CPU throttle, downstream | ★★★ | ~58 |
