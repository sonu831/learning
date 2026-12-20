# Node.js Internals, Event Loop, Streams & Production Reliability

> **Tracking:** `Version: v1.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`
> **Recency & Weightage:** `Last 2–3 Years Only (2024–2026)` | `★★★` Core (`~70–92/100 loops`) · `★★☆` Frequent (`~40–65/100 loops`) · `★☆☆` Specialist (`~15–35/100 loops`)

---

### 1. How Node.js `libuv` Event Loop Works (Visual Flow) `★★★` `2024–26 · Asked ~88/100 loops`
**Why this matters:** Node.js uses **one** JavaScript thread to serve thousands of concurrent API calls. Understanding *what* runs on the main thread vs OS kernel vs thread pool is essential for debugging p99 latency spikes.

```mermaid
flowchart LR
  T["1. Timers (setTimeout, setInterval)"] --> P["2. Pending I/O Callbacks"]
  P --> Poll["3. Poll Phase (Wait/Run Network & FS I/O)"]
  Poll --> Check["4. Check Phase (setImmediate)"]
  Check --> Close["5. Close Callbacks"]
  Close --> T
  Micro["Between Every Phase: 1) process.nextTick()  2) Promise.then()"] -.-> T & Poll & Check
```

- **Simple Analogy:** Imagine a busy restaurant with **1 head chef (JS thread)** and **kernel waiters (OS `epoll`/`kqueue`)**. The chef never stands waiting for water to boil (DB/HTTP response); the kernel notifies him when it's ready. Only if the chef starts chopping 50,000 onions synchronously (`JSON.parse` on a 100 MB payload or heavy regex), **every other customer waits**!
- **Famous Output Trap (`Poll -> Check`):** Inside an `fs.readFile` callback (which executes in the **Poll** phase), **`setImmediate` ALWAYS runs before `setTimeout(..., 0)`** because the very next phase after Poll is **Check** (`setImmediate`), whereas `Timers` only run on the next loop tick!
- **What Question Can Be Asked Like That:** *"Does a Postgres query or HTTP `fetch` use one of the 4 `UV_THREADPOOL_SIZE` threads?"* -> **No!** Network sockets use OS `epoll`/`kqueue` directly (zero thread-pool cost). The 4-thread `libuv` pool is used for `fs.*`, `crypto.pbkdf2/scrypt`, `zlib`, and `dns.lookup` (note: `dns.resolve4` bypasses the pool!).

---

### 2. `worker_threads` vs `cluster` vs Kubernetes Pods `★★★` `2024–26 · Asked ~82/100 loops`
- **`worker_threads`:** Spawn separate V8 threads inside the same process (can share `SharedArrayBuffer`) to offload **CPU-heavy work** (PDF text extraction, image resizing, AST code chunking) so HTTP healthchecks never stall.
- **`cluster`:** Forks multiple Node processes on one machine. **In Docker / Kubernetes (Alkami/TELUS), do NOT use `cluster` inside a container**—run 1 clean Node process per container and let Kubernetes HPA scale pods across nodes!

---

### 3. Streams & Backpressure (`stream.pipeline` — Why `.pipe()` Leaks) `★★★` `2024–26 · Asked ~76/100 loops`
**Real Example (Swiggy / Log Ingestion):** You need to read a 4 GB CSV/NDJSON log file from S3, transform each line, and write batches into Postgres.
- **Bad approach (`fs.readFile` or `.pipe()`):** Reading into RAM crashes with **OOM (`heap out of memory`)**. And `src.pipe(dst)` does **not** close `src` if `dst` errors, leaking file descriptors!
- **Production Fix:** Use `await pipeline(src, transform, dst)` from `'stream/promises'`. When Postgres writes slowly, `writable.write()` returns `false`, automatically pausing `src` until `'drain'` fires—keeping RAM flat (`~20–50 MB`) even for a 50 GB file!

---

### 4. Zero-Downtime `SIGTERM` Graceful Shutdown (Kubernetes Deploys) `★★★` `2024–26 · Asked ~72/100 loops`
**Why pods drop 502 errors during deploy:** When Kubernetes rolls out a new version, it sends `SIGTERM` to old pods. If Node exits immediately (`process.exit(0)`), active banking/checkout requests fail mid-flight!
```mermaid
sequenceDiagram
  K8s->>Node: Send SIGTERM + Remove Pod from Service Endpoints
  Node->>ALB/K8s: Flip /readyz -> 503 Service Unavailable
  Node->>Node: Stop new connections (server.close) & wait for in-flight requests
  Node->>DB/Redis: Close Pg/Redis/RabbitMQ pools cleanly -> exit(0)
```
- **What Question Can Be Asked Like That:** *"Why do we flip `/readyz` to `503` on `SIGTERM` instead of killing `/healthz` (liveness)?"* -> Because `readiness` cleanly stops new traffic while letting in-flight requests finish before `terminationGracePeriodSeconds` (e.g., 30s) expires.
