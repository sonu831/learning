# Round 1 & Round 2 Playbook — Indian Market & Global Product/AI Companies

> **Tracking:** `Version: v2027.1.0 | Year: 2027 (#Year-2027) | Last-Read: Unread | Status: [ ] Unread`
> **Tags:** `#2027-Plan` `#R1-Screen` `#R2-MachineCoding` `#EPAM` `#MongoDB` `#Atlassian` `#Razorpay` `#Flipkart` | **Status:** `[ ] Reviewed`

Tailored for **10–14 YOE Staff Full Stack Engineer**, **Lead AI Solution Engineer**, and **Solutions Architect** profiles.

---

## How Indian vs. Global First Two Rounds Work

| Company Type | Round 1 (60 min) | Round 2 (60–90 min) | Eliminator Traps |
|---|---|---|---|
| **EPAM / Global AI Consultancies** | Applied AI + Architecture Deep Dive (RAG, multi-hop, LangGraph/multi-agent state, timeouts, hallucination evals) | Hands-on Coding (array/string/cache + schema validation via Zod/Pydantic) + LLD + Cloud/MLOps | Hand-wavy RAG ("just chunk & embed"), no eval metrics, no failure/retry handling |
| **MongoDB / Infra Product Cos** | Live Coding (pointers, linked lists, circular buffers, caching, OOP/IoC) | Distributed Data & System Design (sharding keys, hot-spotting, CAP, `explain()`, embedding vs referencing) | Picking monotonic shard keys (`_id`/`createdAt`), weak `O(N)` vs `O(1)` reasoning |
| **Atlassian / Collaborative SaaS** | Machine Coding / LLD (pluggable notification dispatcher, token bucket rate limiter, Strategy/Observer) | HLD / Distributed Scale (collaborative editor, optimistic vs pessimistic locking, caching) | Monolithic switch-case code instead of extensible Strategy/Factory interfaces |
| **Razorpay / Zeta / Alkami-style Fintech** | DSA + High-Concurrency Coding (intervals, graphs, locks, race conditions) | Fintech LLD/HLD (Idempotent Payments, Double-Entry Ledger, Webhook DLQ + Retry, Saga + Outbox) | Double-charge on retry, missing `Idempotency-Key`, floating-point money math |
| **Flipkart / Swiggy / Uber India** | DSA Screening (Sliding Window, Monotonic Stack, Trees/Graphs, Binary Search on Answer) | 90-min Machine Coding (Splitwise, Rate Limiter, Pub/Sub Broker, File Explorer, Kanban) | Trying to over-engineer before MVP works, messy state, zero edge-case tests |
| **US / EU / GCC Remote Startups** | Practical Full-Stack / AI Coding (Async Pool, SSE streaming parser, Race-free React Hook, API integration) | Pragmatic System Design (Your exact ADEPT / Fuel-ix / K8s Sandbox architecture + cost/security) | Over-engineering K8s/Kafka where Postgres+Redis works, ignoring LLM cost/latency |

---

## Exact Questions Asked in Round 1 (India & Global)

### 1. Coding / DSA (Pick 1–2 in 45–60 min)
- **JS/TS & Async:** `LRUCache`, `promisePool(tasks, concurrency)`, `Promise.all` polyfill, `debounce`/`throttle` with `cancel`/`flush`, `deepClone` (circular refs), `EventEmitter`, `flattenObject`, `retryWithBackoff` + jitter, `createSSEParser`.
- **Arrays / Sliding Window / Stack:** `twoSum`, `groupAnagrams`, `lengthOfLongestSubstring`, `subarraySumEqualsK`, `dailyTemperatures`, `mergeIntervals`, `minMeetingRooms`, `kokoEatingBananas` (binary search on answer).
- **Trees & Graphs:** `levelOrder`, `lowestCommonAncestor`, `isValidBST`, `numIslands`, `courseSchedule` (`topoSort` + cycle check).

### 2. Core Runtime & Stack Rapid-Fire (15–20 min inside Round 1)
- **JS/Browser:** Call Stack -> Microtasks (`Promise`) -> `rAF`/Paint -> Macrotask (`setTimeout`); closure memory leaks; `AbortController`.
- **React/Next.js:** Why a component re-renders, `useTransition` vs `useDeferredValue`, Module Federation singletons, Next.js RSC vs SSR + stale cache traps.
- **Node.js:** `libuv` thread pool vs OS epoll, `stream.pipeline` backpressure, `worker_threads` for CPU tasks.
- **Applied AI:** Why naive RAG fails -> Hybrid Search (BM25 + Dense + RRF) + Reranker; RAGAS (`Recall@K`, `Faithfulness`); Multi-agent `max_steps` + loop detection + HITL write gates.

---

## Exact Questions Asked in Round 2 (India & Global)

### Path A: Machine Coding / Low-Level Design (60–90 min)
Build runnable, extensible code with clean separation of concerns:
1. **Backend LLD:** Splitwise expense splitter + debt simplification; Multi-tenant Rate Limiter; Pluggable Notification Service; In-Memory Pub/Sub Broker with DLQ; Flash-Sale Inventory Locking with TTL.
   - *Practice here:* [01-lld-machine-coding-solutions.js](../03-month2-lld-react-python-db/01-lld-machine-coding-solutions.js)
2. **Frontend Machine Coding:** Race-free Async Search Typeahead; Streaming AI Chat UI; Nested Comments Tree; File Explorer with search/rename; Kanban / Data Table.
   - *Practice here:* [03-react-ui-coding-drills.md](../03-month2-lld-react-python-db/03-react-ui-coding-drills.md)

### Path B: System Design (HLD) + Applied AI Architecture (45–60 min)
1. **Your Resume Deep Dives:** Multi-Tenant RAG (Fuel-ix), Multi-Agent Log Triage (ADEPT), K8s Ephemeral Sandboxes (Alkami SDK), 70+ Lang Text & Voice Pipeline (TELUS).
2. **Classic India/Global HLD:** Distributed Rate Limiter, Idempotent Payment & Ledger (Razorpay style), Webhook Delivery Engine + Job Scheduler, Real-Time Notifications & Feed, URL Shortener + ClickHouse Analytics, Search Autocomplete + Hybrid RAG.
   - *Practice here:* [05-month4-staff-system-design/](../05-month4-staff-system-design/01-fuelix-multi-tenant-rag-platform.md)

---

## The "12.5 YOE Staff Signal" Rules for Rounds 1 & 2
1. **First 3 minutes:** Clarify constraints, scale, and edge cases *before* typing a single line of code.
2. **Clean MVP first:** Get working, tested code in 30–35 minutes, then layer extensibility/concurrency.
3. **Always verbalize failure modes:** Timeouts, idempotency, backpressure, tenant ACL isolation, and `O(N)` vs `O(1)` memory.
