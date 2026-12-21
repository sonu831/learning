# Coding Round Matrix by Company Type

> **Tracking:** `Version: v2.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`

**Why this matters:** your target companies (service, digital-engineering,
AI consultancies, GCCs, mid-size product) ask *practical* coding — JS problems,
machine coding, SQL — not LeetCode-hard puzzles. This page tells you which
problem each company type likes and the exact drill to practise it.

**How to drill:** write the function from blank → run the npm script → only
then compare with the solution. Talk aloud while coding, like in the round.

```mermaid
flowchart LR
  A["Write from blank, 20 min"] --> B["Run npm script"] --> C["Compare with solution"] --> D["Redo after 3 days"]
```

Ask frequencies are estimates from 2024–26 public candidate reports; keep the
"(est.)" in mind — it is a study-priority signal, not measured data.

---

## Asked almost everywhere (do these first)

- **Event loop output prediction** — `verifyEventLoopOrder`, `testEventLoopInIOCallback`
  `★★★ Must-know` · `Asked ~85/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU` → `npm run test:js-core`, `npm run test:node-core`
- **Promise pool / `Promise.all` polyfill** — `promisePool`, `myPromiseAll`, `myPromiseAllSettled`
  `★★★ Must-know` · `Asked ~75/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: US` → `npm run test:m1-js`
- **Debounce / throttle** — `debounce`, `throttle`
  `★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · Mid-product · GCC` · `Also: EU · US` → `npm run test:m1-js`
- **LRU / TTL cache** — `LRUCache`, `TTLCache`
  `★★★ Must-know` · `Asked ~70/100 (est.)` · `India: GCC · Mid-product · Service` · `Also: US` → `npm run test:m1-js`
- **SQL: joins, group by, top N per group, window functions**
  `★★★ Must-know` · `Asked ~65/100 (est.)` · `India: GCC · Service · AI-consult` · `Also: Dubai` → `03-month2-lld-react-python-db/05-db-mongo-postgres-coding-drills.md` (no script — write by hand)

---

> **Fun fact:** "debounce" comes from electronics — a mechanical switch
> physically bounces and sends several signals per press, so circuits ignore
> the extras. Your `debounce` does the same for keystrokes.

## 1. Large IT services (TCS, Infosys, Wipro, HCLTech, Cognizant…)

Mostly basics to confirm you still code. Clean, correct, explained.

- **Polyfills: flatten, deep merge with `__proto__` guard, curry, pipe** — `flattenArray`, `deepMerge`, `currySum`, `pipe`
  `★★★ Must-know` · `Asked ~60/100 (est.)` · `India: Service · GCC` · `Also: —` → `npm run test:js-core`
- **Strings and arrays: two-sum, anagram, first unique char, valid brackets** — `twoSum`, `isAnagram`, `firstUniqueChar`, `isValidParentheses`
  `★★★ Must-know` · `Asked ~60/100 (est.)` · `India: Service · GCC` · `Also: —` → `npm run test:m1-dsa-basic`
- **Express async error handling** — `asyncHandler`
  `★★☆ Should-know` · `Asked ~40/100 (est.)` · `India: Service · Mid-product` · `Also: —` → `npm run test:node-core`

---

## 2. Digital-engineering mid-size (EPAM, Nagarro, Persistent, Publicis Sapient…)

Hands-on round of 60–90 min. Expect live JS, a small LLD, sometimes TDD pairing.

- **Mini Redux store + run tasks in series** — `createStore`, `runSeries`
  `★★★ Must-know` · `Asked ~55/100 (est.)` · `India: Mid-product · Service` · `Also: EU` → `npm run test:js-core`
- **EventEmitter, deep clone, flatten object** — `EventEmitter`, `deepClone`, `flattenObject`
  `★★★ Must-know` · `Asked ~60/100 (est.)` · `India: Mid-product · Service · GCC` · `Also: EU` → `npm run test:m1-js`
- **Typed event bus + exhaustive switch in TypeScript** — `TypedEventBus`, `assertNever`
  `★★☆ Should-know` · `Asked ~40/100 (est.)` · `India: Mid-product · Service` · `Also: EU · US` → `npm run test:m1-ts`
- **LLD: notification service, pub/sub broker with DLQ** — `NotificationService`, `MessageBroker`
  `★★★ Must-know` · `Asked ~55/100 (est.)` · `India: Mid-product · Service` · `Also: EU` → `npm run test:m2-lld`
- **Sliding window: longest substring without repeats** — `lengthOfLongestSubstring`
  `★★☆ Should-know` · `Asked ~45/100 (est.)` · `India: Mid-product · GCC` · `Also: —` → `npm run test:m1-dsa-basic`
- **React: race-free search, MFE error boundary** — Drills 1 and 3
  `★★★ Must-know` · `Asked ~55/100 (est.)` · `India: Mid-product · Service · GCC` · `Also: EU` → `03-month2-lld-react-python-db/03-react-ui-coding-drills.md` (no script)

---

> **Real interview moment:** candidates often report that once the code passes,
> the interviewer says "now make it handle 10,000 calls" or "now add cancel".
> Leave a clean seam (options object, `AbortSignal`) so the extension is easy.

## 3. AI / data consultancies (Fractal, Tiger Analytics, Quantiphi, LatentView…)

Coding is about AI plumbing: chunking, similarity, fusion, agent loops, retries.
Many ask for Python — practise in JS first, then read the Python bridge.

- **Text chunker with overlap** — `chunkTextJS`, `semanticSentenceChunker`
  `★★★ Must-know` · `Asked ~60/100 (est.)` · `India: AI-consult · GCC` · `Also: US` → `npm run test:m2-ai-js`, `npm run test:m2-india`
- **Cosine similarity + tenant-filtered vector search** — `cosineSimilarityJS`, `tenantVectorSearchJS`
  `★★★ Must-know` · `Asked ~55/100 (est.)` · `India: AI-consult · GCC` · `Also: US · EU` → `npm run test:m2-ai-js`
- **Hybrid search fusion (RRF — Reciprocal Rank Fusion)** — `lexicalScoreSearchJS`, `reciprocalRankFusionJS`
  `★★★ Must-know` · `Asked ~50/100 (est.)` · `India: AI-consult · GCC` · `Also: US` → `npm run test:m2-ai-js`
- **Bounded agent loop + tool-argument validation** — `BoundedAgentOrchestrator`, `validateLogQueryArgs`
  `★★★ Must-know` · `Asked ~55/100 (est.)` · `India: AI-consult · GCC · Service` · `Also: US · EU` → `npm run test:m2-ai-js`
- **Parallel sub-agents with timeout and fallback** — `runSubAgentsWithFallback`
  `★★★ Must-know` · `Asked ~50/100 (est.)` · `India: AI-consult · Service` · `Also: US` → `npm run test:m2-india`
- **Retry with backoff for LLM 429s + SSE stream parser** — `retryWithBackoff`, `createSSEParser`
  `★★☆ Should-know` · `Asked ~45/100 (est.)` · `India: AI-consult · Mid-product` · `Also: US` → `npm run test:m1-js`
- **Same patterns in Python (bridge)** — read and run, don't memorise
  `★★☆ Should-know` · `Asked ~50/100 (est.)` · `India: AI-consult` · `Also: Dubai · US` → `npm run test:m2-py`

---

## 4. GCCs (BFSI, fintech and retail capability centres)

More DSA than service companies, but still mid-level. Plus banking-flavoured LLD.

- **Arrays: subarray sum = K, max subarray, product except self** — `subarraySum`, `maxSubArray`, `productExceptSelf`
  `★★★ Must-know` · `Asked ~55/100 (est.)` · `India: GCC · Mid-product` · `Also: US` → `npm run test:m1-dsa-basic`
- **Binary search: rotated array, search on answer** — `searchRotated`, `minEatingSpeed`
  `★★☆ Should-know` · `Asked ~40/100 (est.)` · `India: GCC` · `Also: US` → `npm run test:m1-dsa-basic`
- **Trees and graphs: level order, islands, course schedule** — `levelOrder`, `numIslands`, `findOrder`
  `★★☆ Should-know` · `Asked ~45/100 (est.)` · `India: GCC · Mid-product` · `Also: US` → `npm run test:m1-dsa-adv`
- **Intervals and heaps: meeting rooms, top-K frequent** — `minMeetingRooms`, `topKFrequent`
  `★★☆ Should-know` · `Asked ~40/100 (est.)` · `India: GCC · Mid-product` · `Also: US` → `npm run test:m1-dsa-adv`
- **Idempotent payment executor + keyset pagination** — `IdempotentExecutor`, `paginateCursor`
  `★★★ Must-know` · `Asked ~50/100 (est.)` · `India: GCC · Mid-product` · `Also: Dubai · EU` → `npm run test:m2-india`
- **Graceful shutdown + stream backpressure** — `GracefulShutdownManager`, `testStreamBackpressurePipeline`
  `★★☆ Should-know` · `Asked ~40/100 (est.)` · `India: GCC · Mid-product` · `Also: EU` → `npm run test:node-core`

---

## 5. Mid-size product & SaaS (India, and remote for Dubai / EU / US)

Machine coding is the big one: working, extensible code in 60–90 min.

- **Splitwise expense splitter** — `SplitwiseEngine`
  `★★★ Must-know` · `Asked ~50/100 (est.)` · `India: Mid-product` · `Also: —` → `npm run test:m2-lld`
- **Rate limiter: sliding window and token bucket** — `SlidingWindowRateLimiter`, `TokenBucketLimiter`
  `★★★ Must-know` · `Asked ~55/100 (est.)` · `India: Mid-product · GCC` · `Also: EU · US` → `npm run test:m1-js`
- **Circuit breaker + singleflight cache** — `CircuitBreaker`, `memoizeSingleflight`
  `★★☆ Should-know` · `Asked ~40/100 (est.)` · `India: Mid-product · GCC` · `Also: US` → `npm run test:m1-js`
- **Per-key ordered task queue + flash-sale reservation** — `KeyedTaskQueue`, `InventoryService`
  `★★☆ Should-know` · `Asked ~40/100 (est.)` · `India: Mid-product · GCC` · `Also: —` → `npm run test:m2-india`, `npm run test:m2-lld`
- **Autocomplete trie** — `Trie`
  `★★☆ Should-know` · `Asked ~35/100 (est.)` · `India: Mid-product` · `Also: US` → `npm run test:m1-js`
- **Batch transform stream + circular queue** — `BatchTransformStream`, `CircularQueue`
  `★☆☆ Good-to-know` · `Asked ~30/100 (est.)` · `India: Mid-product` · `Also: —` → `npm run test:m2-india`

---

## 6. More drills kept from the earlier matrix

- **Reverse linked list, cycle detection, two-pointer classics** — `reverseList`, `hasCycle`, `threeSum`, `trap`
  `★★☆ Should-know` · `Asked ~40/100 (est.)` · `India: GCC · Mid-product` · `Also: US` → `npm run test:m1-dsa-basic`
- **Harder graph/DP (only if a GCC JD hints DSA-heavy)** — `dijkstra`, `coinChange`, `lengthOfLIS`, `maxPathSum`
  `★☆☆ Good-to-know` · `Asked ~25/100 (est.)` · `India: GCC` · `Also: US` → `npm run test:m1-dsa-adv`
- **Deep freeze, query-string parse/build** — `deepFreeze`, `toQueryString`, `parseQueryString`
  `★★☆ Should-know` · `Asked ~35/100 (est.)` · `India: Service · GCC` · `Also: —` → `npm run test:js-core`
- **TS runtime guard for an API payload** — `isTenantRagRequest`, `formatResult`
  `★★☆ Should-know` · `Asked ~35/100 (est.)` · `India: Mid-product · AI-consult` · `Also: EU` → `npm run test:m1-ts`
- **Tenant-scoped cache key (no cross-tenant leaks)** — `buildTenantCacheKey`
  `★★☆ Should-know` · `Asked ~35/100 (est.)` · `India: AI-consult · GCC` · `Also: EU` → `npm run test:m2-ai-js`
- **Resumable chunked upload; Proxy-based observable** — `uploadChunksResumable`, `createObservable`
  `★☆☆ Good-to-know` · `Asked ~30/100 (est.)` · `India: Mid-product · AI-consult` · `Also: —` → `npm run test:m2-india`
- **React: combobox, `useSWR`, virtual grid, comments tree, file explorer, masked card input, stale closure** — Drills 4–10
  `★★☆ Should-know` · `Asked ~45/100 (est.)` · `India: Mid-product · GCC · Service` · `Also: EU` → `03-react-ui-coding-drills.md`
- **Mongo ESR index and shard key; Postgres `SKIP LOCKED` outbox; partial and GIN indexes**
  `★★★ Must-know` · `Asked ~50/100 (est.)` · `India: GCC · Mid-product · Service` · `Also: EU` → `05-db-mongo-postgres-coding-drills.md`

> **Fun fact:** Brendan Eich wrote the first version of JavaScript in about ten
> days in May 1995. Many of the quirks you're asked about date from those ten days.

---

## Script → file map

| npm script | File |
|---|---|
| `test:js-core` | `JS/02-js-polyfills-and-output-puzzles.js` |
| `test:node-core` | `nodejs/02-nodejs-coding-and-output-traps.js` |
| `test:m1-dsa-basic` · `test:m1-dsa-adv` | `02-month1-core-dsa-and-js/01-…` · `02-…` |
| `test:m1-js` · `test:m1-ts` | `02-month1-core-dsa-and-js/03-js-async-…` · `04-typescript-…` |
| `test:m2-lld` · `test:m2-india` | `03-month2-lld-react-python-db/01-lld-…` · `02-2026-india-…` |
| `test:m2-ai-js` · `test:m2-py` | `03-month2-…/06-js-applied-ai-…` · `04-python-ai-bridge-…` |
| `test:month1` · `test:month2` · `test` | Bundles of the above |
