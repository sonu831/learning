# 10-Week (2–3 Month) Pre-Interview Runbook (`2024–2026` High-ROI Only)

> **Tracking:** `Version: v1.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`
> **Target Roles:** Staff Full Stack & AI Engineer | Lead AI Solution Engineer | Solutions Architect
> **Target Companies:** Product (Atlassian, Razorpay, MongoDB, Flipkart, Swiggy), Consultancies (EPAM, TCS, Wipro, Infosys, Sapient), GCCs (JPMorgan, Visa, Walmart, Target)
> **Runbook Philosophy:** **No endless learning loop.** Read ONLY the specific `★★★` (`~70–92/100 loops · 2024–26`) concepts in this book, run `npm test` to drill coding hands-on, and get interview-ready in **2–3 months (10 weeks)**.

---

## Daily 75-Min Focused Run Loop (Mon–Fri) + Weekend Mock (2 Hrs)
1. **30 min — Hands-On Coding (`npm test`):** Pick 1–2 problems from [01-2026-2027-company-coding-matrix.md](./01-market-playbook/01-2026-2027-company-coding-matrix.md), write from scratch without peeking, and verify against the assertions.
2. **25 min — Pre-Interview Concept Recall:** Read 3–4 `★★★` Q&As from this PDF aloud (*Why + Real Example + Diagram + Trap*). Skip `★☆☆` (`<35/100 loops`).
3. **20 min — Architecture / STAR Recall:** Sketch 1 HLD flow or rehearse 1 STAR project bullet with numbers.
4. **Weekend (2 hrs):** Run 1 timed 45-min whiteboard HLD + 1 live 60-min Machine Coding / Mock round.

---

## 10-Week (2–3 Month) Execution Run Guide

### Month 1 (Weeks 1–3): Core JS/TS, Async Coding & React/Next.js Must-Knows
- **Week 1 (JS Core + DSA Warmups):**
  - Read `JS/01` (Event Loop, Closures, `this`, TDZ — `★★★` only).
  - Run & code blank from `staff-architect-forge/02-month1-*`: `01-basic-to-intermediate-dsa.js` (Hashing, Sliding Window, Kadane, Prefix Sum, Valid Parentheses, Binary Search on Answer) + `JS/02` (`myBind`, `createStore`, `deepMerge`, Event Loop puzzles).
- **Week 2 (Async Concurrency + TypeScript + Graphs/Intervals):**
  - Run & code blank: `03-js-async-machine-coding.js` (**Top 8 `★★★` only:** `LRUCache`, `TTLCache`, `promisePool`, `retryWithBackoff`, `CircuitBreaker`, `SlidingWindowRateLimiter`, `debounce/throttle`, `createSSEParser`) + `04-typescript-staff-challenges.ts`.
  - From `02-advanced-dsa-trees-graphs-dp.js`: drill **Top 5 `★★★`** (`levelOrder`, `lowestCommonAncestor`, `numIslands`, `topoSort`, `mergeIntervals`/`minMeetingRooms`).
- **Week 3 (React, Next.js & MFE):**
  - Read `react/01`, `react/02`, and `04-month3/02-frontend` (`★★★` items: Fiber/`useTransition`, Re-render colocation, `AbortController` + Heap leaks, MFE singletons, RSC vs SSR + Next.js 4 caching layers, LCP/INP, XSS/CSRF).
  - Practice Top 4 React UI drills (`03-react-ui-coding-drills.md`): `useAsyncSearch`, `useStreamingChat` (SSE), `RemoteErrorBoundary`, Masked Input / Stale-Closure Debugging.
- **Month 1 Gate:** Solve any 2 random Round-1 JS/DSA problems in `<= 45 min` and `npm run test:month1` green.

### Month 2 (Weeks 4–7): Node.js, DBs, India Round-2 LLD, AWS/EKS & Applied AI
- **Week 4 (Node.js + Databases):**
  - Read `nodejs/01` (`libuv`, `worker_threads` vs pods, `stream.pipeline`, `SIGTERM` drain) + `05-db-mongo-postgres-coding-drills.md` (Mongo ESR/Shard/OCC + Postgres Cursor/`SKIP LOCKED`).
  - Run `nodejs/02-nodejs-coding-and-output-traps.js`.
- **Week 5 (India Round-2 LLD & Profile Pack):**
  - Run & code from scratch (`01-lld` & `02-india-pack`): **Splitwise** or **NotificationDispatcher**, `KeyedTaskQueue`, `IdempotentExecutor`, `MessageBroker` (DLQ), `runSubAgentsWithFallback`, `BatchTransformStream`.
- **Week 6 (AWS Cost/Security + Kubernetes EKS):**
  - Read `aws/01` + `aws/02` + `04-month3/03-backend` (`★★★` items: NAT/VPC Endpoints, Graviton/Spot, Presigned S3, IMDSv2/IRSA, K8s `NetworkPolicy`/`ResourceQuota`, Probes trap, Idempotency, Redis Stampede, Saga+Outbox, Rate Limiting, Strangler Fig).
- **Week 7 (Applied AI, RAG & Multi-Agent — JS-First):**
  - Read `04-month3/01-applied-ai-rag-multi-agent.md` + `04-real-world-scenarios-2025-2027.md` (Hybrid BM25+Vector+RRF, Reranking, RAGAS evals, Pre-Retrieval Tenant ACLs, Bounded Agent Loops, Model Tiering/Caching, MCP + Zod, LLM Fallbacks).
  - Run & master `06-js-applied-ai-rag-agents-drills.js` (**6 suites**).
- **Month 2 Gate:** Complete 1 Backend LLD (`<= 60 min`) + `npm run test:month2` green + pass Mode D Applied AI/Backend quiz `>= 8.5/10`.

### Month 3 (Weeks 8–10): Core `★★★` System Design, STAR Bank & Live Loops
- **Week 8 (Your 3 Resume Anchor HLDs — 45-Min Whiteboard Each):**
  1. `01-fuelix-multi-tenant-rag-platform.md` (`★★★ · ~88/100`)
  2. `02-adept-multi-agent-log-triage.md` (`★★★ · ~78/100`)
  3. `03-alkami-k8s-ephemeral-sandboxes.md` (`★★★ · ~72/100`)
- **Week 9 (Top 5 High-Frequency Scale & Fintech HLDs):**
  4. `05-distributed-rate-limiter-and-api-gateway.md` (`★★★ · ~86/100`)
  5. `06-idempotent-payment-and-ledger-system.md` (`★★★ · ~84/100`)
  6. `08-realtime-notifications-and-activity-feed.md` (`★★★ · ~80/100`)
  7. `10-scalable-autocomplete-and-hybrid-search.md` (`★★★ · ~78/100`)
  8. `09-distributed-webhook-and-job-scheduler.md` (`★★★ · ~76/100`)
- **Week 10 (STAR Audit, Final Mocks & Target Loops):**
  - Finalize `01-star-stories-and-resume-audit.md` (exact ADEPT & Fuel-ix impact numbers, 6 crisp STAR stories).
  - Run 2 full mock loops (Round 1 Coding + Round 2 HLD + HM Bar-Raiser) scoring `>= 8.5/10`, then start target interviews!

---

## Runnable Coding Commands (`npm test` — 87 Suites)
- `npm test` — Run all 87 JS, TS, Node.js & Python bridge assertions
- `npm run test:month1` — JS Polyfills, DSA Basic, DSA Advanced, JS Async, TypeScript
- `npm run test:month2` — Node Traps, India LLD, Profile Coding Pack, JS Applied AI, Python Bridge
- `make list` / `make read FILE=<name>` — Track completed chapters in `profile/resume-profile.json`
