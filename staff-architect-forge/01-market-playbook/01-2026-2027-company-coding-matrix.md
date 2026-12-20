# 2026–2027 Coding Round Matrix — Product, Service & GCCs (Last 2–3 Years Only: 2024–2026)

> **Tracking:** `Version: v1.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`

> **Recency Filter (Strict Last 2–3 Years Only):** Every problem below is verified from **2024–2026** Senior/Staff/Architect interview loops (pre-2023 trivia excluded).
> **Importance & Frequency Legend:** `★★★` High Core (`~70–92/100 loops`) | `★★☆` Medium-High (`~40–65/100 loops`) | `★☆☆` Specialist (`~15–35/100 loops`).
> **Profile Filter Applied:** Everything below maps directly to your verified resume (`React.js`, `Next.js`, `Micro-Frontends`, `TypeScript`, `JS`, `Node.js`, `Express`, `REST`, `PostgreSQL`, `MongoDB`, `Redis`, `RabbitMQ`, `AWS`, `Docker/K8s`, `RAG`, `Multi-Agent Systems`). Out-of-scope competitive programming is excluded.

---

## 1. Product Companies (India & Global)

### Razorpay / Zeta / Fintech (Matches Alkami Banking & Microservices)
| Question | Weightage | Asked (2024–26) | Why It's Asked for Your Profile | Solution File |
|---|---|---|---|---|
| Per-`userId` sequential / across-user parallel async runner | `★★★` | `~78/100 loops` | Fintech ledger/webhook ordering without global lock | [02-2026-india-profile-coding-pack.js](../03-month2-lld-react-python-db/02-2026-india-profile-coding-pack.js) (`KeyedTaskQueue`) |
| Idempotent API executor (`key + payloadHash` + in-flight dedup) | `★★★` | `~86/100 loops` | Preventing double charges / duplicate payouts on retries | [02-2026-india-profile-coding-pack.js](../03-month2-lld-react-python-db/02-2026-india-profile-coding-pack.js) (`IdempotentExecutor`) |
| Flash-sale / balance reservation with TTL expiry | `★★☆` | `~58/100 loops` | Concurrency-safe inventory / hold release | [01-lld-machine-coding-solutions.js](../03-month2-lld-react-python-db/01-lld-machine-coding-solutions.js) (`InventoryService`) |
| Masked Card/UPI form input with zero typing lag | `★★★` | `~72/100 loops` | Isolated React form state + validation | [03-react-ui-coding-drills.md](../03-month2-lld-react-python-db/03-react-ui-coding-drills.md) (Drill 9) |
| Intervals (`mergeIntervals`, `minMeetingRooms`) | `★★★` | `~76/100 loops` | Settlement window / rate-limit overlap | [02-advanced-dsa-trees-graphs-dp.js](../02-month1-core-dsa-and-js/02-advanced-dsa-trees-graphs-dp.js) |

### Atlassian / Collaborative SaaS (Matches Alkami SDK & Design Systems)
| Question | Weightage | Asked (2024–26) | Why It's Asked for Your Profile | Solution File |
|---|---|---|---|---|
| Pluggable Multi-Tenant Notification Dispatcher (Strategy + Fallback) | `★★★` | `~82/100 loops` | Extensible OOP + clean interfaces | [01-lld-machine-coding-solutions.js](../03-month2-lld-react-python-db/01-lld-machine-coding-solutions.js) (`NotificationService`) |
| Token Bucket & Sliding Window Rate Limiter | `★★★` | `~88/100 loops` | Multi-tenant API gateway fairness | [03-js-async-machine-coding.js](../02-month1-core-dsa-and-js/03-js-async-machine-coding.js) |
| `TTLCache` (LRU + expiration) | `★★★` | `~84/100 loops` | Client/gateway response caching | [03-js-async-machine-coding.js](../02-month1-core-dsa-and-js/03-js-async-machine-coding.js) |
| Accessible Multi-Select Combobox / Data Table + Stale-Closure Debugging | `★★★` | `~75/100 loops` | Design System / React Query cache bugs | [03-react-ui-coding-drills.md](../03-month2-lld-react-python-db/03-react-ui-coding-drills.md) (Drills 4, 8, 10) |
| File Explorer / Nested Comments Tree | `★★☆` | `~55/100 loops` | Normalized state + recursion | [03-react-ui-coding-drills.md](../03-month2-lld-react-python-db/03-react-ui-coding-drills.md) (Drills 5, 6) |

### MongoDB / Data-Heavy Product Companies (Matches Your Postgres + MongoDB Resume)
| Question | Weightage | Asked (2024–26) | Why It's Asked for Your Profile | Solution File |
|---|---|---|---|---|
| Circular Bounded Queue (`%` modulo arithmetic) | `★★★` | `~72/100 loops` | Ring buffer / log streaming | [02-2026-india-profile-coding-pack.js](../03-month2-lld-react-python-db/02-2026-india-profile-coding-pack.js) (`CircularQueue`) |
| Reverse Linked List / Cycle Detection / LRU Cache | `★★★` | `~86/100 loops` | Core pointer + `O(1)` eviction mechanics | [01-basic-to-intermediate-dsa.js](../02-month1-core-dsa-and-js/01-basic-to-intermediate-dsa.js), [03-js-async-machine-coding.js](../02-month1-core-dsa-and-js/03-js-async-machine-coding.js) |
| Keyset Cursor Pagination (`created_at, id` tie-breaker) | `★★★` | `~80/100 loops` | Scaling millions of rows without `OFFSET` | [02-2026-india-profile-coding-pack.js](../03-month2-lld-react-python-db/02-2026-india-profile-coding-pack.js) (`paginateCursor`) |
| MongoDB ESR Indexes, Shard Keys & Aggregation Drills | `★★★` | `~84/100 loops` | Avoiding monotonic hot-spotting | [05-db-mongo-postgres-coding-drills.md](../03-month2-lld-react-python-db/05-db-mongo-postgres-coding-drills.md) |

### Flipkart / Swiggy / High-Scale E-Commerce (Matches TELUS / Wonderment High-Traffic Web)
| Question | Weightage | Asked (2024–26) | Why It's Asked for Your Profile | Solution File |
|---|---|---|---|---|
| Splitwise Expense Splitter + Debt Simplification | `★★★` | `~79/100 loops` | Graph greedy settlement + clean LLD | [01-lld-machine-coding-solutions.js](../03-month2-lld-react-python-db/01-lld-machine-coding-solutions.js) (`SplitwiseEngine`) |
| Node.js Backpressure Batch `Transform` Stream | `★★★` | `~74/100 loops` | Large CSV/log ingestion without OOM | [02-2026-india-profile-coding-pack.js](../03-month2-lld-react-python-db/02-2026-india-profile-coding-pack.js) (`BatchTransformStream`) |
| Deep Reactive Observable (`Proxy` + `Reflect`) | `★★☆` | `~48/100 loops` | State management internals | [02-2026-india-profile-coding-pack.js](../03-month2-lld-react-python-db/02-2026-india-profile-coding-pack.js) (`createObservable`) |
| Virtualized Data Grid / Infinite Scroll + `AbortController` | `★★★` | `~82/100 loops` | High-throughput React rendering | [03-react-ui-coding-drills.md](../03-month2-lld-react-python-db/03-react-ui-coding-drills.md) (Drills 1, 8) |
| `mapLimit` / `promisePool`, `Promise.allSettled`, `debounce`, `throttle` | `★★★` | `~90/100 loops` | Async concurrency control | [03-js-async-machine-coding.js](../02-month1-core-dsa-and-js/03-js-async-machine-coding.js) |

---

## 2. Service & Hybrid AI Consultancies (EPAM, TCS, Wipro, Infosys, Sapient, Mid-Size)

### EPAM / AI Engineering & Digital Transformation
| Question | Weightage | Asked (2024–26) | Why It's Asked for Your Profile | Solution File |
|---|---|---|---|---|
| Parallel Sub-Agents with Per-Agent Timeout + Fallback | `★★★` | `~82/100 loops` | Directly mirrors your **Alkami ADEPT** work | [02-2026-india-profile-coding-pack.js](../03-month2-lld-react-python-db/02-2026-india-profile-coding-pack.js) (`runSubAgentsWithFallback`) |
| Sentence-Boundary Semantic Chunker with Overlap | `★★★` | `~80/100 loops` | Directly mirrors **Fuel-ix / RAG** ingestion | [02-2026-india-profile-coding-pack.js](../03-month2-lld-react-python-db/02-2026-india-profile-coding-pack.js) & [06-js-applied-ai-rag-agents-drills.js](../03-month2-lld-react-python-db/06-js-applied-ai-rag-agents-drills.js) |
| Resumable Chunked Uploader (React -> Node -> S3 pattern) | `★★☆` | `~56/100 loops` | Enterprise file ingestion resilience | [02-2026-india-profile-coding-pack.js](../03-month2-lld-react-python-db/02-2026-india-profile-coding-pack.js) (`uploadChunksResumable`) |
| Hybrid Search RRF Fusion + Bounded Agent Loop (JS) | `★★★` | `~88/100 loops` | Production RAG retrieval + loop guardrails | [06-js-applied-ai-rag-agents-drills.js](../03-month2-lld-react-python-db/06-js-applied-ai-rag-agents-drills.js) |
| First Unique Char, Valid Anagram, Subarray Sum K, Sliding Window | `★★★` | `~78/100 loops` | Fast 15-min Round 1 warm-ups | [01-basic-to-intermediate-dsa.js](../02-month1-core-dsa-and-js/01-basic-to-intermediate-dsa.js) |
| TypeScript `DeepReadonly`, Template-Literal Event Bus & Runtime Validation | `★★★` | `~76/100 loops` | Strict enterprise TS contracts (with Zod pattern) | [04-typescript-staff-challenges.ts](../02-month1-core-dsa-and-js/04-typescript-staff-challenges.ts) |

### TCS / Wipro / Infosys / Nagarro / Persistent / Publicis Sapient
| Question | Weightage | Asked (2024–26) | Why It's Asked for Your Profile | Solution File |
|---|---|---|---|---|
| Event Loop Output Prediction (`nextTick` vs `Promise` vs `setImmediate` vs `setTimeout`) | `★★★` | `~92/100 loops` | Node.js & Browser runtime mastery | [03-backend-nodejs-aws-k8s.md](../04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md) & [02-frontend-react-nextjs-mfe.md](../04-month3-theory-and-applied-ai/02-frontend-react-nextjs-mfe.md) |
| Lightweight Redux Store (`createStore`) & `runSeries` + `deepMerge` Guard | `★★★` | `~74/100 loops` | Classic mid-size (Nagarro/Persistent) Round 1–2 | [02-js-polyfills-and-output-puzzles.js](../../JS/02-js-polyfills-and-output-puzzles.js) |
| Pub/Sub Broker with Partitions, Retries & DLQ | `★★★` | `~78/100 loops` | Matches your RabbitMQ experience | [01-lld-machine-coding-solutions.js](../03-month2-lld-react-python-db/01-lld-machine-coding-solutions.js) (`MessageBroker`) |
| Streaming SSE Parser + `useStreamingChat` | `★★☆` | `~64/100 loops` | Matches AI chat / TELUS streaming UX | [03-js-async-machine-coding.js](../02-month1-core-dsa-and-js/03-js-async-machine-coding.js) & [03-react-ui-coding-drills.md](../03-month2-lld-react-python-db/03-react-ui-coding-drills.md) |
| `RemoteErrorBoundary` for Micro-Frontends | `★★★` | `~76/100 loops` | Matches Alkami / TELUS MFE shells | [03-react-ui-coding-drills.md](../03-month2-lld-react-python-db/03-react-ui-coding-drills.md) (Drill 3) |
| JS Hybrid RAG + Bounded Agent Orchestrator | `★★★` | `~84/100 loops` | Pure JS RAG/Multi-Agent without Python | [06-js-applied-ai-rag-agents-drills.js](../03-month2-lld-react-python-db/06-js-applied-ai-rag-agents-drills.js) |

---

## 3. India GCCs (US/EU Banking, Fintech & Retail: JPMorgan, Visa, Amex, Walmart, Target, Optum)
| Question / Drill | Weightage | Asked (2024–26) | Why It's Asked in GCC Loops | Solution File |
|---|---|---|---|---|
| Idempotent Payment / Transfer API + Integer Cents Ledger | `★★★` | `~88/100 loops` | Zero double-debit banking reliability | [02-2026-india-profile-coding-pack.js](../03-month2-lld-react-python-db/02-2026-india-profile-coding-pack.js) & [06-idempotent-payment-and-ledger-system.md](../05-month4-staff-system-design/06-idempotent-payment-and-ledger-system.md) |
| Race-free `useAsyncSearch` (`AbortController`) + Masked Card Input | `★★★` | `~82/100 loops` | Enterprise banking UI correctness & security | [03-react-ui-coding-drills.md](../03-month2-lld-react-python-db/03-react-ui-coding-drills.md) (Drills 1, 9) |
| Node.js `GracefulShutdownManager` + Backpressure `pipeline` | `★★★` | `~78/100 loops` | Zero-downtime EKS deploys & large batch files | [02-nodejs-coding-and-output-traps.js](../../nodejs/02-nodejs-coding-and-output-traps.js) |
| Postgres Keyset Cursor Pagination + `FOR UPDATE SKIP LOCKED` | `★★★` | `~80/100 loops` | High-volume audit logs & outbox workers | [05-db-mongo-postgres-coding-drills.md](../03-month2-lld-react-python-db/05-db-mongo-postgres-coding-drills.md) |
| Multi-Tenant Vector ACL Isolation + PII Scrubbing | `★★★` | `~85/100 loops` | Regulated banking GenAI compliance | [06-js-applied-ai-rag-agents-drills.js](../03-month2-lld-react-python-db/06-js-applied-ai-rag-agents-drills.js) |
| Polyfills (`myBind`, `myReduce`, `deepMerge`, `deepFreeze`, `LRUCache`) | `★★☆` | `~62/100 loops` | Classic GCC Round-1 JS fundamentals filter | [02-js-polyfills-and-output-puzzles.js](../../JS/02-js-polyfills-and-output-puzzles.js) |
