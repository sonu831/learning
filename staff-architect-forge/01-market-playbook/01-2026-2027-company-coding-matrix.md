# 2026–2027 Coding Round Matrix — Product, Service & GCCs (Strictly Tailored to Your Profile)

> **Tracking:** `Version: v1.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`

> **Star Weightage Legend:** `★★★` High (70–90% asked) | `★★☆` Medium-High (40–65% asked) | `★☆☆` Specialist (15–35% asked)
> **Profile Filter Applied:** Everything below maps directly to your verified resume (`React.js`, `Next.js`, `Micro-Frontends`, `TypeScript`, `JS`, `Node.js`, `Express`, `REST`, `PostgreSQL`, `MongoDB`, `Redis`, `RabbitMQ`, `AWS`, `Docker/K8s`, `RAG`, `Multi-Agent Systems`). Out-of-scope competitive programming is excluded.

---

## 1. Product Companies (India & Global)

### Razorpay / Zeta / Fintech (Matches Alkami Banking & Microservices)
| Question | Weightage | Why It's Asked for Your Profile | Solution File |
|---|---|---|---|
| Per-`userId` sequential / across-user parallel async runner | `★★★` | Fintech ledger/webhook ordering without global lock | [02-2026-india-profile-coding-pack.js](../03-month2-lld-react-python-db/02-2026-india-profile-coding-pack.js) (`KeyedTaskQueue`) |
| Idempotent API executor (`key + payloadHash` + in-flight dedup) | `★★★` | Preventing double charges / duplicate payouts on retries | [02-2026-india-profile-coding-pack.js](../03-month2-lld-react-python-db/02-2026-india-profile-coding-pack.js) (`IdempotentExecutor`) |
| Flash-sale / balance reservation with TTL expiry | `★★☆` | Concurrency-safe inventory / hold release | [01-lld-machine-coding-solutions.js](../03-month2-lld-react-python-db/01-lld-machine-coding-solutions.js) (`InventoryService`) |
| Masked Card/UPI form input with zero typing lag | `★★★` | Isolated React form state + validation | [03-react-ui-coding-drills.md](../03-month2-lld-react-python-db/03-react-ui-coding-drills.md) (Drill 9) |
| Intervals (`mergeIntervals`, `minMeetingRooms`) | `★★★` | Settlement window / rate-limit overlap | [02-advanced-dsa-trees-graphs-dp.js](../02-month1-core-dsa-and-js/02-advanced-dsa-trees-graphs-dp.js) |

### Atlassian / Collaborative SaaS (Matches Alkami SDK & Design Systems)
| Question | Weightage | Why It's Asked for Your Profile | Solution File |
|---|---|---|---|
| Pluggable Multi-Tenant Notification Dispatcher (Strategy + Fallback) | `★★★` | Extensible OOP + clean interfaces | [01-lld-machine-coding-solutions.js](../03-month2-lld-react-python-db/01-lld-machine-coding-solutions.js) (`NotificationService`) |
| Token Bucket & Sliding Window Rate Limiter | `★★★` | Multi-tenant API gateway fairness | [03-js-async-machine-coding.js](../02-month1-core-dsa-and-js/03-js-async-machine-coding.js) |
| `TTLCache` (LRU + expiration) | `★★★` | Client/gateway response caching | [03-js-async-machine-coding.js](../02-month1-core-dsa-and-js/03-js-async-machine-coding.js) |
| Accessible Multi-Select Combobox / Data Table + Stale-Closure Debugging | `★★★` | Design System / React Query cache bugs | [03-react-ui-coding-drills.md](../03-month2-lld-react-python-db/03-react-ui-coding-drills.md) (Drills 4, 8, 10) |
| File Explorer / Nested Comments Tree | `★★☆` | Normalized state + recursion | [03-react-ui-coding-drills.md](../03-month2-lld-react-python-db/03-react-ui-coding-drills.md) (Drills 5, 6) |

### MongoDB / Data-Heavy Product Companies (Matches Your Postgres + MongoDB Resume)
| Question | Weightage | Why It's Asked for Your Profile | Solution File |
|---|---|---|---|
| Circular Bounded Queue (`%` modulo arithmetic) | `★★★` | Ring buffer / log streaming | [02-2026-india-profile-coding-pack.js](../03-month2-lld-react-python-db/02-2026-india-profile-coding-pack.js) (`CircularQueue`) |
| Reverse Linked List / Cycle Detection / LRU Cache | `★★★` | Core pointer + `O(1)` eviction mechanics | [01-basic-to-intermediate-dsa.js](../02-month1-core-dsa-and-js/01-basic-to-intermediate-dsa.js), [03-js-async-machine-coding.js](../02-month1-core-dsa-and-js/03-js-async-machine-coding.js) |
| Keyset Cursor Pagination (`created_at, id` tie-breaker) | `★★★` | Scaling millions of rows without `OFFSET` | [02-2026-india-profile-coding-pack.js](../03-month2-lld-react-python-db/02-2026-india-profile-coding-pack.js) (`paginateCursor`) |
| MongoDB ESR Indexes, Shard Keys & Aggregation Drills | `★★★` | Avoiding monotonic hot-spotting | [05-db-mongo-postgres-coding-drills.md](../03-month2-lld-react-python-db/05-db-mongo-postgres-coding-drills.md) |

### Flipkart / Swiggy / High-Scale E-Commerce (Matches TELUS / Wonderment High-Traffic Web)
| Question | Weightage | Why It's Asked for Your Profile | Solution File |
|---|---|---|---|
| Splitwise Expense Splitter + Debt Simplification | `★★★` | Graph greedy settlement + clean LLD | [01-lld-machine-coding-solutions.js](../03-month2-lld-react-python-db/01-lld-machine-coding-solutions.js) (`SplitwiseEngine`) |
| Node.js Backpressure Batch `Transform` Stream | `★★★` | Large CSV/log ingestion without OOM | [02-2026-india-profile-coding-pack.js](../03-month2-lld-react-python-db/02-2026-india-profile-coding-pack.js) (`BatchTransformStream`) |
| Deep Reactive Observable (`Proxy` + `Reflect`) | `★★☆` | State management internals | [02-2026-india-profile-coding-pack.js](../03-month2-lld-react-python-db/02-2026-india-profile-coding-pack.js) (`createObservable`) |
| Virtualized Data Grid / Infinite Scroll + `AbortController` | `★★★` | High-throughput React rendering | [03-react-ui-coding-drills.md](../03-month2-lld-react-python-db/03-react-ui-coding-drills.md) (Drills 1, 8) |
| `mapLimit` / `promisePool`, `Promise.allSettled`, `debounce`, `throttle` | `★★★` | Async concurrency control | [03-js-async-machine-coding.js](../02-month1-core-dsa-and-js/03-js-async-machine-coding.js) |

---

## 2. Service & Hybrid AI Consultancies (EPAM, TCS, Wipro, Infosys, Sapient, Mid-Size)

### EPAM / AI Engineering & Digital Transformation
| Question | Weightage | Why It's Asked for Your Profile | Solution File |
|---|---|---|---|
| Parallel Sub-Agents with Per-Agent Timeout + Fallback | `★★★` | Directly mirrors your **Alkami ADEPT** work | [02-2026-india-profile-coding-pack.js](../03-month2-lld-react-python-db/02-2026-india-profile-coding-pack.js) (`runSubAgentsWithFallback`) |
| Sentence-Boundary Semantic Chunker with Overlap | `★★★` | Directly mirrors **Fuel-ix / RAG** ingestion | [02-2026-india-profile-coding-pack.js](../03-month2-lld-react-python-db/02-2026-india-profile-coding-pack.js) & [06-js-applied-ai-rag-agents-drills.js](../03-month2-lld-react-python-db/06-js-applied-ai-rag-agents-drills.js) |
| Resumable Chunked Uploader (React -> Node -> S3 pattern) | `★★☆` | Enterprise file ingestion resilience | [02-2026-india-profile-coding-pack.js](../03-month2-lld-react-python-db/02-2026-india-profile-coding-pack.js) (`uploadChunksResumable`) |
| Hybrid Search RRF Fusion + Bounded Agent Loop (JS) | `★★★` | Production RAG retrieval + loop guardrails | [06-js-applied-ai-rag-agents-drills.js](../03-month2-lld-react-python-db/06-js-applied-ai-rag-agents-drills.js) |
| First Unique Char, Valid Anagram, Subarray Sum K, Sliding Window | `★★★` | Fast 15-min Round 1 warm-ups | [01-basic-to-intermediate-dsa.js](../02-month1-core-dsa-and-js/01-basic-to-intermediate-dsa.js) |
| TypeScript `DeepReadonly`, Template-Literal Event Bus & Runtime Validation | `★★★` | Strict enterprise TS contracts (with Zod pattern) | [04-typescript-staff-challenges.ts](../02-month1-core-dsa-and-js/04-typescript-staff-challenges.ts) |

### TCS / Wipro / Infosys / Nagarro / Persistent / Publicis Sapient
| Question | Weightage | Why It's Asked for Your Profile | Solution File |
|---|---|---|---|
| Event Loop Output Prediction (`nextTick` vs `Promise` vs `setImmediate` vs `setTimeout`) | `★★★` | Node.js & Browser runtime mastery | [03-backend-nodejs-aws-k8s.md](../04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md) & [02-frontend-react-nextjs-mfe.md](../04-month3-theory-and-applied-ai/02-frontend-react-nextjs-mfe.md) |
| Lightweight Redux Store (`createStore`) & `runSeries` + `deepMerge` Guard | `★★★` | Classic mid-size (Nagarro/Persistent) Round 1–2 | [02-js-polyfills-and-output-puzzles.js](../../JS/02-js-polyfills-and-output-puzzles.js) |
| Pub/Sub Broker with Partitions, Retries & DLQ | `★★★` | Matches your RabbitMQ experience | [01-lld-machine-coding-solutions.js](../03-month2-lld-react-python-db/01-lld-machine-coding-solutions.js) (`MessageBroker`) |
| Streaming SSE Parser + `useStreamingChat` | `★★☆` | Matches AI chat / TELUS streaming UX | [03-js-async-machine-coding.js](../02-month1-core-dsa-and-js/03-js-async-machine-coding.js) & [03-react-ui-coding-drills.md](../03-month2-lld-react-python-db/03-react-ui-coding-drills.md) |
| `RemoteErrorBoundary` for Micro-Frontends | `★★★` | Matches Alkami / TELUS MFE shells | [03-react-ui-coding-drills.md](../03-month2-lld-react-python-db/03-react-ui-coding-drills.md) (Drill 3) |
| JS Hybrid RAG + Bounded Agent Orchestrator | `★★★` | Pure JS RAG/Multi-Agent without Python | [06-js-applied-ai-rag-agents-drills.js](../03-month2-lld-react-python-db/06-js-applied-ai-rag-agents-drills.js) |

---

## 3. India GCCs (US/EU Banking, Fintech & Retail: JPMorgan, Visa, Amex, Walmart, Target, Optum)
| Question / Drill | Weightage | Why It's Asked in GCC Loops | Solution File |
|---|---|---|---|
| Idempotent Payment / Transfer API + Integer Cents Ledger | `★★★` | Zero double-debit banking reliability | [02-2026-india-profile-coding-pack.js](../03-month2-lld-react-python-db/02-2026-india-profile-coding-pack.js) & [06-idempotent-payment-and-ledger-system.md](../05-month4-staff-system-design/06-idempotent-payment-and-ledger-system.md) |
| Race-free `useAsyncSearch` (`AbortController`) + Masked Card Input | `★★★` | Enterprise banking UI correctness & security | [03-react-ui-coding-drills.md](../03-month2-lld-react-python-db/03-react-ui-coding-drills.md) (Drills 1, 9) |
| Node.js `GracefulShutdownManager` + Backpressure `pipeline` | `★★★` | Zero-downtime EKS deploys & large batch files | [02-nodejs-coding-and-output-traps.js](../../nodejs/02-nodejs-coding-and-output-traps.js) |
| Postgres Keyset Cursor Pagination + `FOR UPDATE SKIP LOCKED` | `★★★` | High-volume audit logs & outbox workers | [05-db-mongo-postgres-coding-drills.md](../03-month2-lld-react-python-db/05-db-mongo-postgres-coding-drills.md) |
| Multi-Tenant Vector ACL Isolation + PII Scrubbing | `★★★` | Regulated banking GenAI compliance | [06-js-applied-ai-rag-agents-drills.js](../03-month2-lld-react-python-db/06-js-applied-ai-rag-agents-drills.js) |
| Polyfills (`myBind`, `myReduce`, `deepMerge`, `deepFreeze`, `LRUCache`) | `★★☆` | Classic GCC Round-1 JS fundamentals filter | [02-js-polyfills-and-output-puzzles.js](../../JS/02-js-polyfills-and-output-puzzles.js) |
