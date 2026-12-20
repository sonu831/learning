# 2027 Staff & AI Architect Interview Plan (Fast-Track + 20-Week Roadmap)

> **Tracking:** `Version: v1.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`
> **Target Roles:** Staff Full Stack & AI Engineer | Lead AI Solution Engineer | Solutions Architect
> **Target Companies:** Tier-1 Product (Atlassian, Razorpay, MongoDB, Flipkart, Swiggy), Global Consultancies (EPAM, TCS, Wipro, Infosys, Publicis Sapient), US/EU/GCCs (JPMorgan, Visa, Walmart, Target)
> **Strict Rule (Limited Time):** Every question is **2024–2026 only** and strictly mapped to your resume. **Skip `★☆☆` (`<35/100 loops`) if short on time—focus 100% on `★★★` (`~70–92/100 loops`) items first.**

---

## Short-on-Time? 80/20 Fast-Track Priority Rule
If you only have **30–60 min/day**, follow this exact priority filter across every file and the PDF:
1. **`★★★` (`~70–92/100 loops · 2024–26`) — MANDATORY:** Covers ~80% of real interview eliminators across Product, Service, and GCC loops.
2. **`★★☆` (`~40–65/100 loops · 2024–26`) — SECOND PASS:** Study only after all `★★★` items are mastered.
3. **`★☆☆` (`~15–35/100 loops · 2024–26`) — OPTIONAL / SKIP IF SHORT ON TIME:** Only review if your target JD explicitly mentions it (e.g., Chrome Extension MV3, AudioWorklet, or secondary Python bridge).

---

## Month-by-Month Execution Plan (Concrete & Measurable)

### Month 1 (Weeks 1–4): Core DSA, JS Async & TypeScript Mastery (`02-month1-core-dsa-and-js/`)
- **Week 1:** `01-basic-to-intermediate-dsa.js` (Hashing, Sliding Window, Kadane, Prefix Sum). Code each blank without peeking in < 15 min.
- **Week 2:** `01-basic-to-intermediate-dsa.js` (Monotonic Stack, 2-Pointers, Linked List, Binary Search on Answer) + `02-advanced-dsa-trees-graphs-dp.js` (Trees 1–4).
- **Week 3:** `02-advanced-dsa-trees-graphs-dp.js` (Graphs, Dijkstra, Intervals, DP) + `03-js-async-machine-coding.js` (`LRUCache`, `promisePool`, `retryWithBackoff`, Rate Limiters, `debounce`, `deepClone`).
- **Week 4:** `03-js-async-machine-coding.js` (`CircuitBreaker`, `Trie`, SSE Parser, `Promise.all`, `TTLCache`, Singleflight) + `04-typescript-staff-challenges.ts`.
- **Month 1 Pass Gate:** Solve any 2 random Round-1 problems from `02-month1-*` from scratch in **<= 45 min total** with `npm run test:month1` green.

### Month 2 (Weeks 5–8): India Round-2 Machine Coding, React UI & DBs (`03-month2-lld-react-python-db/`)
- **Week 5:** `01-lld-machine-coding-solutions.js` — Build **Splitwise** and **Notification Dispatcher** from scratch in 60 min timed sessions.
- **Week 6:** `01-lld-machine-coding-solutions.js` (Pub/Sub Broker + DLQ, Flash Sale TTL) + `02-2026-india-profile-coding-pack.js` (`KeyedTaskQueue`, Cursor Pagination, `IdempotentExecutor`, Sub-Agent Timeout/Fallback).
- **Week 7:** `02-2026-india-profile-coding-pack.js` (Resumable Upload, Semantic Chunker, CircularQueue, Backpressure Stream) + `03-react-ui-coding-drills.md` (`useAsyncSearch`, `useStreamingChat`, Virtualized Grid, Masked Card Input).
- **Week 8:** `06-js-applied-ai-rag-agents-drills.js` (Hybrid RRF, Tenant Vector ACL, Bounded Agents) + `05-db-mongo-postgres-coding-drills.md` (Mongo ESR + Shard Keys + Postgres `SKIP LOCKED`). *(Skip `04-python-ai-bridge-drills.py` if short on time.)*
- **Month 2 Pass Gate:** Complete 1 backend LLD (75 min) + 1 React UI drill (60 min) end-to-end with zero hints and `npm run test:month2` green.

### Month 3 (Weeks 9–12): Applied AI & Full-Stack Architecture (`04-month3-theory-and-applied-ai/`)
- **Week 9:** `01-applied-ai-rag-multi-agent.md` — Drill `★★★` questions out loud: Hybrid Search + RRF, RAGAS evals, bounded agent state machines, multi-tenant ACL isolation, LLM cost/latency.
- **Week 10:** `02-frontend-react-nextjs-mfe.md` — Drill `★★★` questions: Module Federation singletons, React Fiber / `useTransition`, Next.js 4 caching layers, Browser Event Loop, LCP/INP.
- **Week 11:** `03-backend-nodejs-aws-k8s.md` — Drill `★★★` questions: `libuv` vs `worker_threads`, backpressure, Redis stampede, Postgres `EXPLAIN ANALYZE` + PgBouncer, Outbox + Saga, K8s probes/SIGTERM, AWS cost levers.
- **Week 12:** Rapid-Fire Consolidation — Run 3 timed **Mode D (10-question quizzes)** scoring **>= 8.5/10** across AI, Frontend, and Backend.

### Month 4 (Weeks 13–16): Staff 45-Min System Design (`05-month4-staff-system-design/`)
- **Week 13 (Resume Anchors):** Whiteboard `01-fuelix-multi-tenant-rag-platform.md` & `02-adept-multi-agent-log-triage.md` (45 min each).
- **Week 14 (Resume + Core Infra):** Whiteboard `03-alkami-k8s-ephemeral-sandboxes.md` & `05-distributed-rate-limiter-and-api-gateway.md`. *(Review `04-telus-realtime-text-voice-translation.md` if targeting comms/voice roles.)*
- **Week 15 (Fintech & Async):** Whiteboard `06-idempotent-payment-and-ledger-system.md` & `09-distributed-webhook-and-job-scheduler.md`.
- **Week 16 (Scale & Search):** Whiteboard `08-realtime-notifications-and-activity-feed.md`, `10-scalable-autocomplete-and-hybrid-search.md`, & `07-url-shortener-and-analytics-pipeline.md`.

### Month 5 (Weeks 17–20): Behavioral Bar-Raiser, Resume Polish & Live Loops (`06-month5-behavioral-and-mocks/`)
- **Week 17:** Finalize `01-star-stories-and-resume-audit.md` — attach concrete metrics to ADEPT & Fuel-ix, rehearse 6 STAR stories.
- **Weeks 18–20:** Warm-up loops + target loops (EPAM, MongoDB, Atlassian, Razorpay, TCS/Infosys/GCC Architect). Log every round in `03-mock-interview-scorecard-log.md`.

---

## Weekly Progress Tracker

| Month | Weeks | Focus | Target Pass Gate | Status |
|---|---|---|---|---|
| **M1** | W1–W4 | `02-month1-core-dsa-and-js` | 2 random R1 problems <= 45m + `npm test` green | `[ ]` |
| **M2** | W5–W8 | `03-month2-lld-react-python-db` | 1 Backend LLD + 1 React UI build <= 75m | `[ ]` |
| **M3** | W9–W12 | `04-month3-theory-and-applied-ai` | Mode D rapid-fire >= 8.5/10 in all 3 domains | `[ ]` |
| **M4** | W13–W16 | `05-month4-staff-system-design` | 2 full 45m Mode B HLD mocks >= 8.5/10 | `[ ]` |
| **M5** | W17–W20 | `06-month5-behavioral-and-mocks` | 6 crisp STAR stories + live target loops | `[ ]` |
