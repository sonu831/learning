# Final Revision & Interview-Day Checklist

> **Tracking:** `Version: v2.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`

**Why this chapter matters:** the last two weeks decide how much of six months you can actually *say* in a 45-minute round. No new topics here — only revision, mocks, logistics and the offer.

**Read first:** the 14-day flow, the night-before skim path and the interview-day checklist · **Skip if short on time:** the coding mastery checklist at the end (use it in Month 5–6).

```mermaid
flowchart TD
  A["D-14 to D-11: AI agents, RAG, BFSI"] --> B["D-10 to D-8: microservices, DB, cloud"]
  B --> C["D-7 to D-5: system design anchors"]
  C --> D["D-4 to D-3: STAR, frontend, full mock"]
  D --> E["D-2: weak list only"]
  E --> F["D-1: Must-Know and TOP badges"]
  F --> G["Interview day: checklist, then calm"]
  G --> H["After: log, fix, next loop"]
```

**Rule of the last 14 days:** every day = 1 block of reading (★★★ only) + 1 block of TOP questions *aloud* + 1 mock or drill. Log every mock in the [Mock Log](./03-mock-interview-scorecard-log.md).

---

## Last 14 days — day by day

| Day | Read (★★★ only) | Say aloud (TOP first) | Mock / drill |
|---|---|---|---|
| D-14 | [Must-Know](../00-must-know-first.md), [AI Basics](../04-month3-theory-and-applied-ai/00-ai-foundations-plain-english.md) | Tell me about yourself (3 versions) | Record TMAY, cut to 60 s |
| D-13 | [RAG](../04-month3-theory-and-applied-ai/01-applied-ai-rag-multi-agent.md) | RAG flow, hybrid search, evals | RAG flow in 3 min on paper |
| D-12 | [Agents](../04-month3-theory-and-applied-ai/05-ai-agents-fundamentals-and-design.md) | Agent loop, tools, HITL, budgets | AI design mock: agent |
| D-11 | [Multi-Agent](../04-month3-theory-and-applied-ai/08-multi-agent-systems-mcp-a2a-frameworks.md), [BFSI Agentic](../04-month3-theory-and-applied-ai/07-agentic-ai-bfsi-and-leadership.md) | Supervisor, MCP vs A2A, PoC to prod | AD-level mock (F7) |
| D-10 | [Microservices](../04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md) | Saga, outbox, idempotency | `npm run test:m2-india` |
| D-9 | [Node](../../nodejs/01-nodejs-internals-eventloop-streams.md), [DB](../03-month2-lld-react-python-db/05-db-mongo-postgres-coding-drills.md) | Event loop, indexes, isolation | SQL by hand, 3 queries |
| D-8 | [AWS](../../aws/01-aws-saa-and-microservices-qna.md), [K8s](../../aws/02-kubernetes-eks-ephemeral-envs.md), [AI Incidents](../04-month3-theory-and-applied-ai/04-real-world-scenarios-2025-2027.md) | Probes, scaling, incident shape | Incident mock: 2 scenarios |
| D-7 | [SD framework](../../system-design/README.md), [SD 02 ADEPT](../05-month4-staff-system-design/02-adept-multi-agent-log-triage.md) | ADEPT end to end | 45-min design mock |
| D-6 | [SD 01 Fuel-ix](../05-month4-staff-system-design/01-fuelix-multi-tenant-rag-platform.md), [SD 11 BFSI](../05-month4-staff-system-design/11-agentic-loan-kyc-automation-bfsi.md) | Tenant isolation, HITL on loans | 45-min design mock |
| D-5 | [SD 03 Alkami](../05-month4-staff-system-design/03-alkami-k8s-ephemeral-sandboxes.md), [SD 05](../05-month4-staff-system-design/05-distributed-rate-limiter-and-api-gateway.md), [SD 06](../05-month4-staff-system-design/06-idempotent-payment-and-ledger-system.md) | Rate limiter, ledger | Whiteboard one classic |
| D-4 | [STAR](./01-star-stories-and-resume-audit.md), [How to Answer](../01-market-playbook/04-how-to-answer-frameworks.md) | 10 stories, ≤ 2 min each | Behavioural mock |
| D-3 | [JS](../../JS/01-js-core-closures-this-prototypes-qna.md), [React](../../react/01-react-core-hooks-and-fiber-qna.md), [Next/MFE](../../react/02-nextjs-rsc-and-microfrontends.md) | Closures, hooks, RSC | Full mock loop (3 rounds) |
| D-2 | Your weak list from the Mock Log only | The 10 answers you scored lowest | Re-do the worst mock round |
| D-1 | Must-Know + red TOP badges (skim path below) | TMAY, best project, why change | None — sleep by 11 |

**Company-type tweak:** service/consulting → add [Client rounds](../01-market-playbook/03-tcs-wipro-infosys-midsize-gcc-guide.md) on D-4. GCC → add [Rounds by company type](../01-market-playbook/00-round1-round2-indian-global-playbook.md) on D-2. Use the [Question Bank](../01-market-playbook/02-complete-skill-question-bank-with-star-ratings.md) to find every ★★★ for that company's JD.

---

## Night before — the 1-page skim path

Don't read chapters. Skim only what jumps out in red.

1. [ ] [Must-Know First](../00-must-know-first.md), cover to cover (~30 min).
2. [ ] Every heading with a red **TOP** badge — read only the *In one line* and the first 2 lines of *Say it* (HTML copy: use the **TOP only** filter).
3. [ ] Your three TMAY versions — pick the one for tomorrow's company and say it once aloud.
4. [ ] S1–S3 "Numbers to say" from the [STAR chapter](./01-star-stories-and-resume-audit.md) — every `[fill-in]` must be filled.
5. [ ] Two questions to ask them, written down.
6. [ ] Close the book. Bag packed, alarm set, sleep.

---

## Interview-day checklist

### Online (most Indian first rounds)
- [ ] Laptop charged + charger; second device with the meeting link as backup.
- [ ] Wired or stable internet; mobile hotspot ready.
- [ ] Camera at eye level, face lit from the front, plain background.
- [ ] Headphones with mic tested on the actual platform (Teams / Zoom / Meet / HackerRank / CoderPad).
- [ ] Notifications off; other tabs closed; screen-share only one window.
- [ ] Blank paper and pen for design sketches; a drawing tool open (Excalidraw or the platform's whiteboard).
- [ ] Join 5 minutes early. Water nearby.

### In-office (GCCs and final rounds)
- [ ] Government photo ID (Aadhaar / PAN / passport) + printed or mobile call letter.
- [ ] 2 printed resume copies, same version you applied with.
- [ ] Reach 20–30 minutes early — security, visitor pass and lift queues in Indian tech parks take time.
- [ ] Laptop if asked (for live coding), charger, notebook, pen.

### India-specific answers ready
- [ ] **Notice period:** exact days, buyout / early-release possibility, last working day if resigned.
- [ ] **Current CTC breakup:** fixed, variable, ESOP/RSU, joining-bonus clawback if any — exact, not rounded up.
- [ ] **Expected CTC:** a researched range, tied to role scope (see Q4 in the [STAR chapter](./01-star-stories-and-resume-audit.md)).
- [ ] **Documents for BGV** (background verification): payslips (last 3 months), relieving letters, Form 16 / Form 26AS, degree certificates.
- [ ] **Location / hybrid:** preferred city and office days.

> **Real interview moment:** candidates in Indian HR rounds often report being asked for the last 3 payslips or a competing offer letter before the number is discussed. Keep them ready — but share a competing offer only if it is real and you are comfortable doing so.

### Dubai / EU / US notes
- [ ] **Time zone:** confirm the slot in *your* time (IST) in writing.
- [ ] **Dubai/UAE:** be ready for "when can you relocate?" and "family moving with you?"; visa is usually employer-sponsored.
- [ ] **EU:** expect structured, calm rounds; know the visa route (e.g. EU Blue Card) and your notice in months, not days.
- [ ] **US:** shorter, numbers-first answers; say clearly whether you need visa sponsorship, or are looking at remote / contractor / EOR (employer of record) roles.

---

## After-interview log (fill within 1 hour)

Copy each row into the [Mock Log](./03-mock-interview-scorecard-log.md).

| Date · Company · Round | Questions asked | Weak spot | Score /10 | Fix by (date) |
|---|---|---|---|---|
| `[date]` · `[company]` · `[R1/R2/HR]` | `[list every question]` | `[what you fumbled]` | `[x]` | `[ ]` `[date]` |

- [ ] Write every question asked — they repeat across companies of the same type.
- [ ] Add any new question to the right chapter's Part B (mark `[NEW vX]`).
- [ ] Thank-you note to the recruiter the same day (one line; common for Dubai/EU/US, nice-to-have in India).

---

## Offer-negotiation checklist

### India
- [ ] **CTC vs in-hand:** ask for the full breakup — fixed, variable (and its real payout history), PF, gratuity, insurance. Compare *monthly in-hand*, not CTC.
- [ ] **Variable pay:** is it guaranteed in year 1? Linked to company or personal rating?
- [ ] **Joining bonus:** amount, when it's paid, clawback period if you leave.
- [ ] **Notice buyout:** will they pay it? Does it come as a joining bonus (taxable) or direct buyout?
- [ ] **ESOP/RSU:** grant size, vesting schedule, cliff; for unlisted companies, how you can sell.
- [ ] **Role and level** in writing — title (Lead / Associate Director), band, reporting line.
- [ ] Never resign before you have the **signed offer letter**.

### Dubai / UAE
- [ ] Salary is **tax-free**, but check the split: basic vs housing vs transport allowance (gratuity is often on basic only).
- [ ] Visa, Emirates ID and medical cover for you *and* family; annual flight tickets home.
- [ ] Relocation support, temporary housing, school fees if relevant; probation period and notice.

### Europe / USA
- [ ] **EU:** gross annual salary vs net after tax; visa (e.g. Blue Card) sponsorship and timeline; relocation package; notice period in the contract.
- [ ] **USA:** base + bonus + equity; visa sponsorship (H-1B lottery timing) or remote via EOR/contractor; health insurance.
- [ ] Get the final number, start date and visa support **in writing** before giving notice.

> **Fun fact:** Hermann Ebbinghaus's 1885 memory experiments gave us the "forgetting curve" — without review, a big share of new material is gone within a day or two. That's why this plan revises every ★★★ topic more than once in the last 14 days instead of reading it once.

---

## Coding & system design mastery checklist (kept from v1 — use in Months 5–6)

Mapped to **Product**, **Service-Based** (EPAM, Sapient, Thoughtworks, Accenture) and **GCC** (JPMorgan, Visa, Walmart, Target) loops. Recency: 2024–2026 only. Stars per loop type: `[Product | Service | GCC]` — `★★★` high, `★★☆` medium-high, `★☆☆` specialist. All runnable via `npm test`.

### Level 1: Basic → Intermediate DSA (`01-basic-to-intermediate-dsa.js`)
- [ ] `[★★★|★★★|★★★]` **Hashing & Arrays:** Two Sum, Valid Anagram, First Unique Char, Group Anagrams, Product Except Self, Subarray Sum Equals K
- [ ] `[★★★|★★☆|★★★]` **Sliding Window & Kadane:** Longest Substring Without Repeating Chars, Maximum Subarray
- [ ] `[★★★|★★☆|★★☆]` **Two Pointers & Monotonic Stack:** Valid Parentheses, Daily Temperatures, 3Sum, Trapping Rain Water
- [ ] `[★★★|★★☆|★★☆]` **Linked Lists & Binary Search:** Reverse Linked List, Cycle Detection, Search Rotated Sorted Array, Koko Eating Bananas

### Level 2: Advanced DSA — Trees, Graphs, Heaps, DP (`02-advanced-dsa-trees-graphs-dp.js`)
- [ ] `[★★★|★★☆|★★☆]` **Trees:** Level Order Traversal, Lowest Common Ancestor, Validate BST, Binary Tree Maximum Path Sum
- [ ] `[★★★|★★☆|★★☆]` **Graphs & Shortest Path:** Number of Islands, Course Schedule (`topoSort`), Clone Graph, Dijkstra (MinHeap)
- [ ] `[★★★|★★☆|★★☆]` **Intervals, Buckets & DP:** Meeting Rooms II, Top K Frequent Elements, Coin Change, Longest Increasing Subsequence

### Level 3: Staff JS — Async & Concurrency (`03-js-async-machine-coding.js`)
- [ ] `[★★★|★★★|★★★]` `LRUCache` (`O(1)`) & `TTLCache` (LRU + expiration)
- [ ] `[★★★|★★★|★★★]` `promisePool(tasks, concurrency)` & `memoizeSingleflight` (cache stampede protection)
- [ ] `[★★★|★★★|★★★]` `retryWithBackoff` (exponential + full jitter) & `CircuitBreaker`
- [ ] `[★★★|★★☆|★★★]` `SlidingWindowRateLimiter` & `TokenBucketLimiter`
- [ ] `[★★★|★★★|★★★]` `debounce` (`cancel`/`flush`), `throttle`, `myPromiseAll`, `myPromiseAllSettled`
- [ ] `[★★☆|★★★|★★★]` `deepClone` (circular refs), `flattenObject`, `EventEmitter`, `Trie`, `createSSEParser`

### Level 4: India Round 2 Machine Coding / LLD (`01-lld-machine-coding-solutions.js`)
- [ ] `[★★★|★★☆|★★☆]` **Splitwise Engine** (Equal/Exact/Percent + greedy min-cash-flow debt simplification)
- [ ] `[★★★|★★★|★★★]` **Pluggable Notification Service** (Strategy channels, fallback, idempotency)
- [ ] `[★★★|★★☆|★★★]` **Pub/Sub Message Broker** (consistent-hash partitions, retries, DLQ)
- [ ] `[★★★|★★☆|★★☆]` **Flash Sale Inventory Reservation** (TTL expiry, no overselling, idempotent reservation)

### Level 5: 2026 Product, Service & GCC Pack (`02`, `04-ts`, `05-db`)
- [ ] `[★★★|★★☆|★★★]` `KeyedTaskQueue` (per-user sequential, across-users parallel — Razorpay / Banking)
- [ ] `[★★★|★★☆|★★★]` `paginateCursor` (keyset `(createdAt, id)` — Flipkart / MongoDB / GCC)
- [ ] `[★★★|★★★|★★★]` `IdempotentExecutor` (payload hash + concurrent in-flight dedup — Razorpay / EPAM / GCC)
- [ ] `[★★☆|★★☆|★☆☆]` `createObservable` (`Proxy` + `Reflect` — Swiggy)
- [ ] `[★★☆|★★★|★★☆]` `runSubAgentsWithFallback` (per-agent timeout + fallback — ADEPT / EPAM)
- [ ] `[★★☆|★★☆|★☆☆]` `uploadChunksResumable` & `semanticSentenceChunker` (EPAM / Enterprise S3)
- [ ] `[★★★|★★☆|★★☆]` `CircularQueue` (MongoDB) & `BatchTransformStream` (Node backpressure — Swiggy / GCC)
- [ ] `[★★★|★★★|★★★]` TypeScript (`04-typescript-staff-challenges.ts`): `DeepReadonly`, template-literal EventBus, `Result<T, E>`, runtime type guards
- [ ] `[★★★|★★★|★★★]` Database ([DB drills](../03-month2-lld-react-python-db/05-db-mongo-postgres-coding-drills.md)): MongoDB ESR, shard keys, OCC `__v`, Postgres `SKIP LOCKED`

### Level 6: JS Applied AI, React UI & Python Bridge
- [ ] `[★★★|★★★|★★★]` **Pure-JS Applied AI & RAG (`06-js-applied-ai-rag-agents-drills.js`):** `chunkTextJS`, `tenantVectorSearchJS`, `lexicalScoreSearchJS` + `reciprocalRankFusionJS`, `BoundedAgentOrchestrator`, `validateLogQueryArgs`, `buildTenantCacheKey`
- [ ] `[★★★|★★★|★★★]` **React ([UI drills](../03-month2-lld-react-python-db/03-react-ui-coding-drills.md)):** race-free `useAsyncSearch`, SSE `useStreamingChat`, `RemoteErrorBoundary`, Combobox ARIA, Nested Comments, File Explorer, `useSWR`, Virtualized Data Grid, Masked Fintech Input, Stale-Closure Debugging
- [ ] `[★☆☆|★★☆|★☆☆]` **Python Bridge (`04-python-ai-bridge-drills.py`):** `LRUCache`, `async_pool`, `retry_with_backoff`, `reciprocal_rank_fusion`, `SlidingWindowRateLimiter`, `topo_sort`, `cosine_similarity`, `chunk_with_overlap`

### System design blueprints (`05-month4-staff-system-design/`)
1. [ ] `[★★★|★★★|★★★]` [Fuel-ix Multi-Tenant RAG & Prompt Platform](../05-month4-staff-system-design/01-fuelix-multi-tenant-rag-platform.md)
2. [ ] `[★★★|★★★|★★☆]` [ADEPT Multi-Agent Production Log Triage](../05-month4-staff-system-design/02-adept-multi-agent-log-triage.md)
3. [ ] `[★★☆|★★★|★★★]` [Alkami Ephemeral K8s Developer Sandboxes](../05-month4-staff-system-design/03-alkami-k8s-ephemeral-sandboxes.md)
4. [ ] `[★★☆|★★☆|★★☆]` [TELUS 70+ Language Text & Voice Translation](../05-month4-staff-system-design/04-telus-realtime-text-voice-translation.md)
5. [ ] `[★★★|★★★|★★★]` [Distributed Rate Limiter & API Gateway](../05-month4-staff-system-design/05-distributed-rate-limiter-and-api-gateway.md)
6. [ ] `[★★★|★★☆|★★★]` [Idempotent Payment & Double-Entry Ledger](../05-month4-staff-system-design/06-idempotent-payment-and-ledger-system.md)
7. [ ] `[★★★|★★☆|★★☆]` [URL Shortener & ClickHouse Analytics](../05-month4-staff-system-design/07-url-shortener-and-analytics-pipeline.md)
8. [ ] `[★★★|★★★|★★★]` [Real-Time Notifications & Activity Feed](../05-month4-staff-system-design/08-realtime-notifications-and-activity-feed.md)
9. [ ] `[★★★|★★★|★★★]` [Distributed Webhook Delivery & Job Scheduler](../05-month4-staff-system-design/09-distributed-webhook-and-job-scheduler.md)
10. [ ] `[★★★|★★☆|★★☆]` [Scalable Typeahead Autocomplete & Hybrid Search](../05-month4-staff-system-design/10-scalable-autocomplete-and-hybrid-search.md)
11. [ ] `[★★★|★★★|★★★]` [Agentic Loan & KYC Automation (BFSI)](../05-month4-staff-system-design/11-agentic-loan-kyc-automation-bfsi.md) — matches the AD Agentic AI JD
