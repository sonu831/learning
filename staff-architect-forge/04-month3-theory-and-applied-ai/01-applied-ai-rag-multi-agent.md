# 01 — Applied AI, RAG, Multi-Agent Systems & Automation (15 Questions)

> **Tracking:** `Version: v1.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`
> **Recency & Weightage:** `Last 2–3 Years Only (2024–2026)` | `★★★` Core (`~70–92/100 loops`) · `★★☆` Frequent (`~40–65/100 loops`) · `★☆☆` Specialist (`~15–35/100 loops`)

### Production JavaScript / Node.js AI Stack & Libraries (Know Every Library & Why)
Since **JavaScript / TypeScript + Node.js** is your primary runtime, explain RAG and Multi-Agent architectures using JS production tooling (while noting Python bridges like LangGraph/RAGAS only when asked):

| Layer | JS / TS Libraries Used | Why We Use It in Production |
|---|---|---|
| **LLM SDKs & Streaming** | `@anthropic-ai/sdk`, `openai`, `ai` (Vercel AI SDK) | Native SSE token streaming, tool calling, prompt caching, multi-provider routing |
| **Agent Orchestration** | `@langchain/langgraph`, custom TS state machine | Bounded cyclic graphs (`maxSteps`, loop detection, Redis/Postgres checkpoints) |
| **Validation & Guardrails** | `zod`, `ajv` | Strict runtime schema validation on LLM JSON/tool outputs before execution |
| **Vector & Hybrid Search** | `pg` + `pgvector`, `@qdrant/js-client-rest`, `@pinecone-database/pinecone` | ACID metadata/ACL filtering (`tenant_id`) + HNSW dense + BM25 lexical fusion |
| **Queues & Workflows** | `bullmq` + `ioredis`, `amqplib` (RabbitMQ), `n8n` (Queue Mode) | Async doc ingestion, retry with exponential backoff, Dead-Letter Queues (DLQ) |
| **Chunking & Token Counting** | `js-tiktoken`, `@langchain/textsplitters`, `tree-sitter` | Exact token budget enforcement (`400` tokens/chunk) & AST-aware code splitting |
| **Observability & Evals** | `@opentelemetry/sdk-node`, `dd-trace` (Datadog), `promptfoo` | Per-span token cost, latency p95, and CI golden-dataset regression checks |

*Runnable JS Practice:* [06-js-applied-ai-rag-agents-drills.js](../03-month2-lld-react-python-db/06-js-applied-ai-rag-agents-drills.js)

### Production Hybrid RAG Pipeline (Visual Flow — Why Each Box Exists)
Suppose an engineer searches *"Why is `ERR_UPI_504` failing after yesterday's deploy?"*. Pure vector embeddings miss the exact code `ERR_UPI_504`, while pure keyword search misses synonyms like *"payment gateway timeout"*. **Hybrid Search + Reranking** solves both:

```mermaid
flowchart LR
  Q["User Query + Tenant JWT"] --> ACL["Enforce tenant_id + RBAC Filter"]
  ACL --> BM25["BM25 Keyword Search (Exact Error Codes/IDs)"]
  ACL --> Vec["Dense Vector HNSW (Semantic Meaning)"]
  BM25 & Vec --> RRF["Reciprocal Rank Fusion (Top 30)"]
  RRF --> Rerank["Cross-Encoder Reranker (Top 5–8)"]
  Rerank --> LLM["LLM + Citations + Refusal Guard"]
```

---

### 1. Why does naive "chunk-and-embed" RAG fail in production, and how do you fix it? `★★★` `2024–26 · Asked ~92/100 loops`
**Strong Answer:**
Naive fixed-token chunking splits tables, code blocks, and cross-references mid-thought, and pure dense vector similarity misses exact identifiers (error codes, SKUs, function names, account IDs).
- **Ingestion:** Use structure-aware / semantic chunking (respect markdown headers, AST boundaries for code, row/header context for tables), attach rich metadata (`source`, `tenant_id`, `timestamp`, `section`), and use parent-child indexing (retrieve small child chunks, pass parent context to the LLM).
- **Retrieval:** Use **Hybrid Search** (BM25/lexical + dense vector embeddings fused via Reciprocal Rank Fusion), query rewriting/expansion for ambiguous queries, and a **cross-encoder reranker** (e.g., Cohere Rerank / BGE-reranker) over the top 20–50 candidates down to top 5–8.
- **Grounding:** Enforce inline source citations and an explicit "insufficient context" fallback.

---

### 2. How do you evaluate a RAG pipeline quantitatively before and after deployment? `★★★` `2024–26 · Asked ~84/100 loops`
**Strong Answer:**
Split evaluation into **Retrieval** and **Generation** using a curated golden dataset (adversarial, multi-hop, unanswerable, and common queries):
- **Retrieval metrics:** `Recall@K`, `MRR` (Mean Reciprocal Rank), `NDCG@K`, and Context Precision/Recall.
- **Generation metrics:** Faithfulness / Groundedness (does every claim trace to retrieved context?), Answer Relevance, and Refusal Accuracy on out-of-scope queries (using frameworks like **RAGAS**, **TruLens**, or LLM-as-a-judge with calibrated rubrics).
- **Online production metrics:** Thumbs up/down, citation click-through, latency p95, cost per query, and guardrail trigger rates. Run regression evals in CI on every prompt, chunking, or model change.

---

### 3. How do you design a Multi-Agent system so it doesn't loop infinitely or burn runaway tokens? `★★★` `2024–26 · Asked ~88/100 loops`
**Why this matters:** In Node.js/JS agent loops (`@langchain/langgraph` or custom `while` loops), a tool error can cause the LLM to retry the exact same query 50 times in 60 seconds, burning API quota.

```mermaid
flowchart LR
  In["Alert / Query"] --> Router["Supervisor Node (Checks maxSteps <= 8, maxTokens <= 40K)"]
  Router -->|Parallel Promise.all| W1["Log Tool (Read-Only)"]
  Router -->|Parallel Promise.all| W2["Git/Deploy Tool"]
  Router -->|Parallel Promise.all| W3["Runbook RAG Tool"]
  W1 & W2 & W3 --> Guard["Zod Schema + Loop Hash Check"]
  Guard -->|Valid & Within Budget| Out["Verified Output / HITL Write Gate"]
  Guard -->|Repeated Tool+Args| Stop["Circuit Breaker -> Graceful Escalation"]
```

**Strong Answer:**
Treat multi-agent orchestration like a deterministic state machine (e.g., `@langchain/langgraph` or custom JS state machine) rather than unconstrained chat:
- **Hard execution budgets:** Enforce `maxSteps`, `maxWallClockMs` (`AbortSignal.timeout`), and `maxTokens` (`js-tiktoken`) per trace.
- **Typed state & contracts:** Use strict **Zod** schemas (`z.object(...)`) between agents so state transitions and tool args are validated before execution.
- **Loop & cycle detection:** Track `Map`/`Set` of `(agent, tool, JSON.stringify(normalizedArgs))` hashes; trip a circuit breaker if the same tool call repeats.
- **Human-in-the-loop (HITL) gates:** Require explicit confirmation before destructive or external side-effect tools (writes, refunds, deployments).
- **Observability:** Emit OpenTelemetry (`@opentelemetry/sdk-node`) / Datadog spans per agent step, tool call, latency, and token cost.

---

### 4. Walk through designing an automated log-analysis & root-cause triage system (like ADEPT). `★★★` `2024–26 · Asked ~80/100 loops`
**Strong Answer:**
1. **Trigger & Normalization:** Ingest alert/incident payload (service name, timeframe, trace ID, error signature) and sanitize PII/secrets.
2. **Parallel Evidence Gathering:** Specialized tools/agents fetch recent logs (Datadog/Splunk), recent deployments/git commits, metrics spikes, and historical postmortems/runbooks via hybrid RAG.
3. **Hypothesis & Verification Agent:** Correlates timeline (did latency/5xx spike immediately after commit `abc123`?) and ranks root-cause hypotheses with confidence and direct log/commit links.
4. **Guardrails:** Read-only by default; outputs a structured triage brief to Slack/Jira rather than auto-mutating production infra.

---

### 5. How do you prevent Prompt Injection and Data Leakage in multi-tenant enterprise RAG? `★★★` `2024–26 · Asked ~86/100 loops`
**Strong Answer:**
- **Tenant ACLs at retrieval time (never post-filter in the prompt):** Enforce `tenant_id` and user RBAC/ABAC filters inside the vector/search query itself before any chunks reach the LLM.
- **PII & secret redaction:** Run regex + NER scrubbing before indexing and before sending logs/documents to external LLM APIs.
- **Untrusted content isolation:** Treat retrieved documents, emails, and web scrapes as untrusted data wrapped in delimiters with explicit system instructions ignoring embedded directives.
- **Least-privilege tool execution:** Tool permissions follow the calling user's auth token, never a global admin key, and validate tool arguments server-side.

---

### 6. How do you optimize LLM latency and token cost at scale? `★★★` `2024–26 · Asked ~86/100 loops`
**Strong Answer:**
- **Model routing (tiering):** Route classification, extraction, and simple queries to small/fast models; escalate only complex reasoning to frontier models.
- **Prompt caching & semantic caching:** Cache static system instructions/few-shot blocks at provider level and cache recurring semantically identical queries in Redis with TTL + tenant scoping.
- **Context pruning:** Rerank tightly (top 5 chunks instead of top 25) and summarize older chat turns into rolling memory rather than replaying full transcripts.
- **Streaming & parallelization:** Stream SSE tokens for UX; run independent retrieval/tool calls concurrently via `Promise.all` / async workers.

---

### 7. When should you use Prompt Engineering vs. RAG vs. Fine-Tuning? `★★★` `2024–26 · Asked ~78/100 loops`
**Strong Answer:**
- **Prompt Engineering + Structured Outputs:** First choice for formatting, tone, classification, and reasoning workflows. Fast iteration, zero training infra.
- **RAG:** When answers depend on dynamic, proprietary, frequently updated, or permissioned knowledge where citations matter.
- **Fine-Tuning (SFT / DPO):** When you need consistent domain style, complex tool-call syntax reliability, or distilling a large model's behavior into a smaller/cheaper low-latency model—*not* for memorizing rapidly changing facts.

---

### 8. How do you handle embedding model upgrades or chunking changes without downtime? `★★☆` `2024–26 · Asked ~54/100 loops`
**Strong Answer:**
You cannot mix vectors from different embedding models or dimensions in the same index.
- Use **versioned indexes/collections** (`docs_v1`, `docs_v2`) behind an alias or router.
- Run an asynchronous backfill pipeline to re-embed all documents into `docs_v2`, while dual-writing new updates to both `v1` and `v2`.
- Validate retrieval recall on `v2` via shadow evaluation, flip the read alias atomically, and decommission `v1`.

---

### 9. How do you design production n8n / workflow automation architectures for enterprise clients? `★★☆` `2024–26 · Asked ~42/100 loops`
**Strong Answer:**
Avoid single-instance SQLite happy-path workflows:
- **Queue Mode:** Run n8n with **Redis** (BullMQ queue) + **PostgreSQL** + horizontally scaled worker containers, with separate webhook-receiver pods.
- **Idempotency & Retries:** Assign deterministic idempotency keys per event/webhook so retries don't duplicate CRM records or billing emails; use exponential backoff on 429/5xx.
- **Error Workflows & DLQ:** Configure global Error Workflows pushing failed execution payloads + stack traces to a dead-letter store and Slack/PagerDuty alerts.
- **Code & Secrets Hygiene:** Store secrets in encrypted vaults/env vars, promote workflows via Git version control across dev/staging/prod, and keep PII encrypted/GDPR-compliant.

---

### 10. How do you make tool calling / MCP integrations deterministic and resilient? `★★★` `2024–26 · Asked ~78/100 loops`
**Strong Answer:**
- Keep tool schemas minimal, descriptive, and strongly typed (enums, explicit units/formats, concise parameter docs—too many overlapping tools degrade tool-selection accuracy).
- Validate every LLM-generated tool payload against JSON Schema / Zod before execution; return actionable validation error messages back to the model so it can self-correct.
- Make read tools idempotent and write tools guarded by idempotency keys, timeouts, and circuit breakers.

---

### 11. What is Context Rot / "Lost in the Middle", and how do you mitigate it? `★★☆` `2024–26 · Asked ~60/100 loops`
**Strong Answer:**
Even with 128K–1M+ token windows, LLMs show degraded recall for information buried in the middle of huge prompts, plus higher latency and cost.
- Mitigate by reranking strictly, placing the highest-relevance chunks at the beginning/end of the context block, trimming irrelevant boilerplate, and using map-reduce or agentic file/search tools instead of dumping entire corpora into one prompt.

---

### 12. How do you handle streaming structured JSON to a React frontend while keeping UI responsive? `★★★` `2024–26 · Asked ~74/100 loops`
**Strong Answer:**
- Use Server-Sent Events (SSE) or WebSockets from Node.js/Next.js API routes.
- Either stream plain text chunks and finalize structured metadata at `[DONE]`, or use an incremental/partial JSON parser on the client to progressively render fields (`title`, `summary`, `items[]`) with schema validation on completion.
- Handle `AbortController` cancellation cleanly so server-side LLM streams close immediately if the user navigates away or cancels.

---

### 13. How do you approach AI-assisted Spec-Driven Development across an engineering team? `★★☆` `2024–26 · Asked ~64/100 loops`
**Strong Answer:**
1. Write a concise, unambiguous **spec** first (API contracts, DB schema changes, edge cases, acceptance criteria, non-goals) before generating code.
2. Feed the spec + repo conventions (`CLAUDE.md` / `.cursorrules`) to coding assistants (Claude / GitHub Copilot) to scaffold implementation and unit/integration tests in small, reviewable diffs.
3. Enforce strict human ownership during code review: verify auth/tenant boundaries, error handling, N+1 queries, and test assertions (never merge unverified AI-generated tests that mock away the logic under test).

---

### 14. Explain Hybrid Vector + Metadata Indexing tradeoffs (pgvector vs. dedicated Vector DBs). `★★☆` `2024–26 · Asked ~62/100 loops`
**Strong Answer:**
- **PostgreSQL + `pgvector`:** Ideal when you already run Postgres and need **ACID transactions** between relational metadata/permissions and embeddings, moderate scale (millions of vectors with HNSW indexing), and simpler ops.
- **Dedicated Vector DB (Qdrant, Pinecone, Milvus, Weaviate):** Better when you have tens/hundreds of millions of vectors, need ultra-low-latency distributed sharding, built-in sparse+dense hybrid vectors, or high-throughput concurrent updates isolated from OLTP Postgres.

---

### 15. How do you handle LLM provider outages or rate limits in a live customer-facing app? `★★★` `2024–26 · Asked ~76/100 loops`
**Strong Answer:**
- Implement a gateway/abstraction layer supporting **multi-provider fallback** (e.g., primary Anthropic/OpenAI -> secondary Bedrock/Vertex/alternative model) with compatible prompt templates.
- Enforce per-tenant token-bucket rate limits, bounded retries with jitter on `429`/`503`, and graceful degradation (e.g., falling back to lexical search results with a clear message rather than a raw 500 error).
