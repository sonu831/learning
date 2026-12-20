# 2027 Staff & AI Architect Interview Plan (20 Weeks: Jan – May 2027)

> **Tracking:** `Version: v2027.1.2 | Year: 2027 (#Year-2027) | Last-Read: Unread | Status: [ ] Unread`
> **Tags:** `#2027-Plan` `#Roadmap` `#Master-Tracker`
> **Target Roles:** Staff Full Stack & AI Engineer | Lead AI Solution Engineer | Solutions Architect
> **Target Companies:** Tier-1 Product (Atlassian, Razorpay, MongoDB, Flipkart, Swiggy), Global AI Consultancies (EPAM, Publicis Sapient), US/EU/GCC Remote AI SaaS
> **Weekly Budget:** ~8–10 hrs/week (**60 min Mon–Fri** + **2–3 hrs Sat/Sun**) alongside your Alkami role.

---

## Tag Legend (Used Across All Folders & Files)

| Tag | Meaning |
|---|---|
| `#M1-Jan2027` .. `#M5-May2027` | Target month in the 5-month plan |
| `#R1-Screen` | Round 1: DSA, JS/TS async, live coding, runtime Q&As |
| `#R2-MachineCoding` | Round 2: India 60–90 min OOP/LLD or React UI machine coding |
| `#R2-R3-HLD` | Round 2/3: 45-min Staff System Design & Applied AI architecture |
| `#HM-BarRaiser` | Engineering Manager / Principal Bar-Raiser & STAR stories |
| `#Company:<Name>` | High-frequency at specific companies (e.g., `#EPAM`, `#MongoDB`, `#Razorpay`, `#Atlassian`) |

---

## Month-by-Month Execution Plan (Concrete & Measurable)

### Month 1 (Jan 2027 | Weeks 1–4): Core DSA, JS Async & TypeScript Mastery
**Folder:** `02-month1-core-dsa-and-js/` | **Tags:** `#M1-Jan2027` `#R1-Screen`
- **Week 1:** `01-basic-to-intermediate-dsa.js` (Problems 1–8: Hashing, Sliding Window, Kadane, Prefix Sum). Code each blank without peeking in < 15 min.
- **Week 2:** `01-basic-to-intermediate-dsa.js` (Problems 9–15: Monotonic Stack, 2-Pointers, Linked List, Binary Search on Answer) + `02-advanced-dsa-trees-graphs-dp.js` (Trees 1–4).
- **Week 3:** `02-advanced-dsa-trees-graphs-dp.js` (Graphs, Dijkstra, Intervals, DP 5–12) + `03-js-async-machine-coding.js` (Drills 1–9: LRU, PromisePool, Backoff, Rate Limiters, Debounce, DeepClone).
- **Week 4:** `03-js-async-machine-coding.js` (Drills 10–18: CircuitBreaker, Trie, SSE Parser, `Promise.all`, `TTLCache`, Singleflight) + `04-typescript-staff-challenges.ts` (all 4 TS drills).
- **Month 1 Pass Gate:** Solve any 2 random Round-1 problems from `02-month1-*` from a blank file in **<= 45 min total** with `O(N)` / `O(log N)` justification and `npm run test:dsa-basic && npm run test:dsa-adv && npm run test:js && npm run test:ts` green.

---

### Month 2 (Feb 2027 | Weeks 5–8): India Round-2 Machine Coding, React UI, Python & DBs
**Folder:** `03-month2-lld-react-python-db/` | **Tags:** `#M2-Feb2027` `#R1-Screen` `#R2-MachineCoding`
- **Week 5:** `01-lld-machine-coding-solutions.js` — Build **Splitwise** and **Notification Dispatcher** from scratch in 60 min timed sessions (Strategy pattern, integer cents, idempotency).
- **Week 6:** `01-lld-machine-coding-solutions.js` (Pub/Sub Broker + DLQ, Flash Sale TTL) + `02-2026-india-profile-coding-pack.js` (Drills 1–5: `KeyedTaskQueue`, Cursor Pagination, `IdempotentExecutor`, Proxy Observable, Sub-Agent Timeout/Fallback).
- **Week 7:** `02-2026-india-profile-coding-pack.js` (Drills 6–9: Resumable Upload, Semantic Chunker, CircularQueue, Backpressure Stream) + `03-react-ui-coding-drills.md` (build `useAsyncSearch`, `useStreamingChat`, Virtualized Grid, Masked Card Input in sandbox).
- **Week 8:** `04-python-ai-bridge-drills.py` (all 7 Python AI drills) + `05-db-mongo-postgres-coding-drills.md` (MongoDB ESR + Shard Keys + Postgres `SKIP LOCKED`).
- **Month 2 Pass Gate:** Complete 1 backend LLD (75 min) + 1 React UI machine coding prompt (60 min) end-to-end with zero hints.

---

### Month 3 (Mar 2027 | Weeks 9–12): Deep Theory & Applied AI / Full-Stack Architecture
**Folder:** `04-month3-theory-and-applied-ai/` | **Tags:** `#M3-Mar2027` `#R1-Screen` `#R2-R3-HLD`
- **Week 9:** `01-applied-ai-rag-multi-agent.md` — Drill Q1–Q15 out loud. Practice crisp 60-second explanations of Hybrid Search + RRF, RAGAS metrics (`Recall@K`, `Faithfulness`), bounded agent state machines, and multi-tenant ACL isolation.
- **Week 10:** `02-frontend-react-nextjs-mfe.md` — Drill Q1–Q15: Module Federation singletons, React Fiber / `useTransition`, Next.js 4 caching layers, Browser Event Loop, LCP/INP, Chrome MV3 Shadow DOM, `AudioWorklet`.
- **Week 11:** `03-backend-nodejs-aws-k8s.md` — Drill Q1–Q15: `libuv` vs `worker_threads`, backpressure, Redis stampede, Postgres `EXPLAIN ANALYZE` + PgBouncer, Outbox + Saga, K8s probes/SIGTERM/NetworkPolicy, AWS cost levers.
- **Week 12:** Rapid-Fire Consolidation — Run 3 timed **Mode D (10-question quizzes)** with AI bar-raiser scoring **>= 8.5/10** across AI, Frontend, and Backend.
- **Month 3 Pass Gate:** Zero hand-waving on failure modes, numbers, or security boundaries in rapid-fire grilling.

---

### Month 4 (Apr 2027 | Weeks 13–16): Staff 45-Min System Design (Whiteboard Drills)
**Folder:** `05-month4-staff-system-design/` | **Tags:** `#M4-Apr2027` `#R2-R3-HLD`
- **Week 13 (Resume Anchors):** Whiteboard `01-fuelix-multi-tenant-rag-platform.md` & `02-adept-multi-agent-log-triage.md` (45 min each: scale math -> diagram -> deep dive -> failure/evals).
- **Week 14 (Resume Anchors):** Whiteboard `03-alkami-k8s-ephemeral-sandboxes.md` & `04-telus-realtime-text-voice-translation.md`.
- **Week 15 (Fintech & Core Infra):** Whiteboard `05-distributed-rate-limiter-and-api-gateway.md`, `06-idempotent-payment-and-ledger-system.md`, & `09-distributed-webhook-and-job-scheduler.md`.
- **Week 16 (Scale & Search):** Whiteboard `07-url-shortener-and-analytics-pipeline.md`, `08-realtime-notifications-and-activity-feed.md`, & `10-scalable-autocomplete-and-hybrid-search.md`.
- **Month 4 Pass Gate:** Complete 2 full 45-min mock system design grills in **Mode B** scoring **>= 8.5/10**.

---

### Month 5 (May 2027 | Weeks 17–20): Behavioral Bar-Raiser, Resume Polish & Live Loops
**Folder:** `06-month5-behavioral-and-mocks/` | **Tags:** `#M5-May2027` `#HM-BarRaiser`
- **Week 17:** Finalize `01-star-stories-and-resume-audit.md` — attach concrete metrics to ADEPT & Fuel-ix, rename resume PDF cleanly, rehearse 6 STAR stories (2-min versions + 5-min deep dives).
- **Week 18:** Warm-up applications (secondary targets / friendly recruiter screens) + full-loop mock (Round 1 Coding + Round 2 Design + Behavioral).
- **Weeks 19–20:** Primary target loops (EPAM, MongoDB, Atlassian, Razorpay, US/EU/GCC Staff & AI Architect roles). Log every screen in `03-mock-interview-scorecard-log.md`.

---

## Weekly Progress Tracker

| Month | Weeks | Focus | Target Pass Gate | Status |
|---|---|---|---|---|
| **Jan 2027** | W1–W4 | `02-month1-core-dsa-and-js` | 2 random R1 problems <= 45m + `npm test` green | `[ ]` |
| **Feb 2027** | W5–W8 | `03-month2-lld-react-python-db` | 1 Backend LLD + 1 React UI build <= 75m | `[ ]` |
| **Mar 2027** | W9–W12 | `04-month3-theory-and-applied-ai` | Mode D rapid-fire >= 8.5/10 in all 3 domains | `[ ]` |
| **Apr 2027** | W13–W16 | `05-month4-staff-system-design` | 2 full 45m Mode B HLD mocks >= 8.5/10 | `[ ]` |
| **May 2027** | W17–W20 | `06-month5-behavioral-and-mocks` | 6 crisp STAR stories + live target loops | `[ ]` |
