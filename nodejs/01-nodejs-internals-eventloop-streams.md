# Node.js Internals, Event Loop, Streams & Production Reliability

> **Tracking:** `Version: v2027.1.0 | Year: 2027 (#Year-2027) | Last-Read: Unread | Status: [ ] Unread`
> **Tags:** `#2027-Plan` `#M3-Mar2027` `#R1-Screen` `#NodeJS` | **Status:** `[ ] Mastered`

---

### 1. `libuv` Event Loop Phases (Know Exact Order)
1. **Timers:** `setTimeout` / `setInterval` expired callbacks.
2. **Pending Callbacks:** Deferred system-level I/O errors (e.g., TCP `ECONNREFUSED`).
3. **Idle / Prepare:** Internal `libuv` housekeeping.
4. **Poll:** Retrieve new I/O events and execute I/O callbacks (blocks here if queue empty until timer expires).
5. **Check:** `setImmediate()` callbacks.
6. **Close Callbacks:** `socket.on('close', ...)`.

**Microtask Priority Between Every Phase & Callback:**
`process.nextTick()` queue drains **completely first**, followed by the **Promise microtask queue** (`Promise.then`, `queueMicrotask`), before moving to the next phase!
- *Trap:* Inside an `fs.readFile` I/O callback (Poll phase), **`setImmediate` ALWAYS fires before `setTimeout(..., 0)`** because the next phase after Poll is Check!

### 2. `UV_THREADPOOL_SIZE` vs OS Non-Blocking I/O
- **Network I/O** (HTTP, TCP, Postgres/Redis sockets) uses OS kernel `epoll` (Linux) / `kqueue` (macOS) -> does NOT consume `libuv` threads!
- **Thread Pool (default 4 threads, max 1024 via `UV_THREADPOOL_SIZE`):** `fs.*`, `crypto.pbkdf2/scrypt`, `zlib`, `dns.lookup` (note: `dns.resolve*` uses network c-ares, bypassing the thread pool!).

### 3. `worker_threads` vs `cluster` vs Kubernetes Pods
- **`worker_threads`:** Share memory (`SharedArrayBuffer`), run CPU-heavy JS (large JSON/PDF parsing, tokenizing, AST chunking) without blocking the main HTTP event loop.
- **`cluster`:** Multi-process forks sharing one port; **rarely needed inside Docker/Kubernetes** where best practice is 1 single-threaded Node process per container and scaling horizontally with HPA/pods!

### 4. Streams & Backpressure (`stream.pipeline`)
- Always prefer `stream.pipeline(src, transform, dst)` (or `stream/promises`) over `.pipe()` because `.pipe()` **does NOT automatically destroy upstream streams or propagate errors** (causing silent FD/memory leaks!).
- Backpressure keeps RAM `O(1)` when reading a 5GB S3 file or Postgres cursor into a slower HTTP/downstream socket.

### 5. Zero-Downtime `SIGTERM` Graceful Shutdown (K8s / ECS)
1. Receive `SIGTERM` -> mark `/readyz` probe `503` (so ALB/K8s stops sending new traffic).
2. Stop accepting new keep-alive requests (`server.close()`), wait for in-flight requests up to a drain timeout.
3. Close Postgres (`pg` pool), Redis, and RabbitMQ channels cleanly -> `process.exit(0)`.
