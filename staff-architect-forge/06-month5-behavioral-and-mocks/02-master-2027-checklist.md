# Master Coding & System Design Checklist (Basic -> Advanced -> Staff)

> **Tracking:** `Version: v2027.1.4 | Year: 2027 (#Year-2027) | Last-Read: Unread | Status: [ ] Unread`
> **Tags:** `#2027-Plan` `#M5-May2027` `#Master-Checklist` | **Status:** `[ ] All-Green`

Mapped to **Indian Market Rounds 1–2** (EPAM, MongoDB, Atlassian, Razorpay, Flipkart/Swiggy) and **Global Staff/Architect** loops.

---

## Coding Progression (All Runnable via `npm test`)

### Level 1: Basic -> Intermediate DSA (`01-basic-to-intermediate-dsa.js`)
- [ ] **Hashing & Arrays:** Two Sum, Valid Anagram, First Unique Char, Group Anagrams, Product Except Self, Subarray Sum Equals K
- [ ] **Sliding Window & Kadane:** Longest Substring Without Repeating Chars, Maximum Subarray
- [ ] **Two Pointers & Monotonic Stack:** Valid Parentheses, Daily Temperatures, 3Sum, Trapping Rain Water
- [ ] **Linked Lists & Binary Search:** Reverse Linked List, Cycle Detection, Search Rotated Sorted Array, Koko Eating Bananas

### Level 2: Advanced DSA — Trees, Graphs, Heaps, DP (`02-advanced-dsa-trees-graphs-dp.js`)
- [ ] **Trees:** Level Order Traversal, Lowest Common Ancestor, Validate BST, Binary Tree Maximum Path Sum
- [ ] **Graphs & Shortest Path:** Number of Islands, Course Schedule (`topoSort`), Clone Graph, Dijkstra (MinHeap)
- [ ] **Intervals, Buckets & DP:** Meeting Rooms II, Top K Frequent Elements, Coin Change, Longest Increasing Subsequence

### Level 3: Staff JS / Async & Concurrency (`03-js-async-machine-coding.js`)
- [ ] `LRUCache` (`O(1)`) & `TTLCache` (LRU + expiration)
- [ ] `promisePool(tasks, concurrency)` & `memoizeSingleflight` (cache stampede protection)
- [ ] `retryWithBackoff` (exponential + full jitter) & `CircuitBreaker`
- [ ] `SlidingWindowRateLimiter` & `TokenBucketLimiter`
- [ ] `debounce` (`cancel`/`flush`), `throttle`, `myPromiseAll`, `myPromiseAllSettled`
- [ ] `deepClone` (circular refs), `flattenObject`, `EventEmitter`, `Trie`, `createSSEParser`

### Level 4: India Round 2 Machine Coding / LLD (`04-lld-machine-coding-solutions.js`)
- [ ] **Splitwise Engine** (Equal/Exact/Percent + greedy min-cash-flow debt simplification)
- [ ] **Pluggable Notification Service** (Strategy channels, fallback, idempotency)
- [ ] **Pub/Sub Message Broker** (Consistent hash partitions, retries, DLQ)
- [ ] **Flash Sale Inventory Reservation** (TTL expiry, no overselling, idempotent reservation)

### Level 5: 2026 India Product-to-Service Pack (`08`, `09`, `10`)
- [ ] `KeyedTaskQueue` (per-user sequential, across-users parallel — Razorpay)
- [ ] `paginateCursor` (keyset `(createdAt, id)` — Flipkart / MongoDB)
- [ ] `IdempotentExecutor` (payload hash + concurrent in-flight dedup — Razorpay / EPAM)
- [ ] `createObservable` (`Proxy` + `Reflect` — Swiggy)
- [ ] `runSubAgentsWithFallback` (per-agent timeout + fallback — ADEPT / EPAM 2026)
- [ ] `uploadChunksResumable` & `semanticSentenceChunker` (EPAM 2026)
- [ ] `CircularQueue` (MongoDB) & `BatchTransformStream` (Node backpressure — Swiggy)
- [ ] TypeScript (`09-typescript-staff-challenges.ts`): `DeepReadonly`, Template-literal EventBus, `Result<T, E>`, runtime type guards
- [ ] Database (`10-db-mongo-postgres-coding-drills.md`): MongoDB ESR, Shard keys, OCC `__v`, Postgres `SKIP LOCKED`

### Level 6: React UI Machine Coding & Python AI Bridge
- [ ] **Pure-JS Applied AI & RAG (`06-js-applied-ai-rag-agents-drills.js`):** `chunkTextJS`, `tenantVectorSearchJS`, `lexicalScoreSearchJS` + `reciprocalRankFusionJS`, `BoundedAgentOrchestrator`, `validateLogQueryArgs`, `buildTenantCacheKey`
- [ ] **React (`03-react-ui-coding-drills.md`):** Race-free `useAsyncSearch`, SSE `useStreamingChat`, `RemoteErrorBoundary`, Combobox ARIA, Nested Comments, File Explorer, `useSWR`, Virtualized Data Grid, Masked Fintech Input, Stale-Closure Debugging
- [ ] **Python Bridge (`04-python-ai-bridge-drills.py`):** `LRUCache`, `async_pool`, `retry_with_backoff`, `reciprocal_rank_fusion`, `SlidingWindowRateLimiter`, `topo_sort`, `cosine_similarity`, `chunk_with_overlap`

---

## System Design Progression (10 Complete Blueprints in `05-month4-staff-system-design/`)
1. [Fuel-ix Multi-Tenant RAG & Prompt Platform](../05-month4-staff-system-design/01-fuelix-multi-tenant-rag-platform.md)
2. [ADEPT Multi-Agent Production Log Triage](../05-month4-staff-system-design/02-adept-multi-agent-log-triage.md)
3. [Alkami Ephemeral K8s Developer Sandboxes](../05-month4-staff-system-design/03-alkami-k8s-ephemeral-sandboxes.md)
4. [TELUS 70+ Language Text & Voice Translation](../05-month4-staff-system-design/04-telus-realtime-text-voice-translation.md)
5. [Distributed Rate Limiter & API Gateway](../05-month4-staff-system-design/05-distributed-rate-limiter-and-api-gateway.md)
6. [Idempotent Payment & Double-Entry Ledger](../05-month4-staff-system-design/06-idempotent-payment-and-ledger-system.md)
7. [URL Shortener & ClickHouse Analytics](../05-month4-staff-system-design/07-url-shortener-and-analytics-pipeline.md)
8. [Real-Time Notifications & Activity Feed](../05-month4-staff-system-design/08-realtime-notifications-and-activity-feed.md)
9. [Distributed Webhook Delivery & Job Scheduler](../05-month4-staff-system-design/09-distributed-webhook-and-job-scheduler.md)
10. [Scalable Typeahead Autocomplete & Hybrid Search](../05-month4-staff-system-design/10-scalable-autocomplete-and-hybrid-search.md)
