# System Design 01 — Multi-Tenant Enterprise RAG & Prompt Platform (Fuel-ix Style) `★★★` `2024–26 · Asked ~88/100 loops`

> **Tracking:** `Version: v1.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`
> **Recency & Weightage:** `Last 2–3 Years Only (2024–2026)` | `★★★` Core (`~70–92/100 loops`) · `★★☆` Frequent (`~40–65/100 loops`) · `★☆☆` Specialist (`~15–35/100 loops`)

> **Interview Framing (45 min):** "Design an enterprise GenAI & RAG platform supporting hundreds of enterprise tenants, shared UI/prompt management, strict tenant isolation, citation-backed answers, and real-time usage/cost analytics."

---

## 1. Requirements & Back-of-the-Envelope Math

### Functional Requirements
- **Document Ingestion:** Upload PDFs, Confluence pages, DOCX, Markdown; async parsing, chunking, embedding, and re-indexing.
- **Query & RAG:** Hybrid search with citations, streaming SSE responses, prompt templates/versioning per tenant.
- **Governance & Analytics:** Multi-tenant RBAC/ABAC, per-tenant token budgets/rate limits, AI usage & cost dashboards.

### Non-Functional Targets & Scale Math
- **Scale:** 500 enterprise tenants, 50K DAU, ~2M queries/day (~23 QPS avg, ~120 QPS peak).
- **Corpus:** ~10M documents -> ~150M chunks (avg 400 tokens/chunk).
  - Vector storage (1536-dim float32 = 6 KB/vector): $150\text{M} \times 6\text{ KB} \approx 900\text{ GB}$ raw vectors (~1.5 TB with HNSW overhead; or ~225 GB with scalar/int8 quantization).
- **Latency SLOs:** TTFT (Time to First Token) **< 1.5s p95**; total retrieval + rerank **< 350ms**; ingestion-to-searchable **< 2 min** for standard docs.

---

## 2. High-Level Architecture

```mermaid
flowchart LR
  UI["React MFE + Design System"] --> GW["API Gateway (Auth, Tenant Rate Limit)"]
  GW --> Cache["Redis Semantic + Exact Cache"]
  GW --> Orches["RAG Orchestrator (Node/TS or Python)"]
  Orches --> Ret["Hybrid Retriever (BM25 + Vector + ACL Filter)"]
  Ret --> Rerank["Cross-Encoder Reranker"]
  Orches --> LLMGW["LLM Gateway (Tiering, Fallback, SSE)"]
  LLMGW --> Models["Claude / OpenAI / Bedrock"]
  Orches -. async .-> MQ["RabbitMQ / SQS"]
  MQ --> Billing["Usage & Cost Aggregator -> ClickHouse / Postgres"]

  S3["S3 Raw Docs"] --> IngestQ["Ingestion Queue"] --> Workers["Parse -> PII Redact -> Chunk -> Embed"] --> Ret
```

---

## 3. Staff-Level Deep Dives & Tradeoffs

### A. Multi-Tenant Data Isolation (Security First)
- **Rule #1:** Never filter tenant permissions *after* retrieval in the LLM prompt. Enforce `tenant_id` + `acl_groups` inside the vector/search query itself.
- **Tiered Isolation Model:**
  - *Standard tenants:* Shared vector collection with mandatory `tenant_id` metadata partition key + Postgres Row-Level Security (RLS) for metadata/prompts.
  - *Regulated enterprise tenants:* Dedicated vector namespace/index + customer-managed KMS encryption keys (CMK).
- **PII Redaction:** Run regex + NER scrubbing before indexing and before sending prompts to external LLM APIs; block raw secrets via output guardrails.

### B. Retrieval Quality (Why Naive RAG Fails)
1. **Structure-aware chunking + Parent-Child:** Split by headings/tables/AST rather than blind 500-token slices. Index small child chunks (200–300 tokens) for high precision, retrieve parent section (800–1200 tokens) for LLM context.
2. **Hybrid Search + RRF:** Run BM25 (exact SKUs, error codes, IDs) + dense vector search in parallel; fuse top-50 from each via **Reciprocal Rank Fusion** ($\text{score} = \sum \frac{1}{k + \text{rank}}$ with $k=60$).
3. **Cross-Encoder Reranker:** Score top 30–50 candidates down to top 5–8 chunks before prompt assembly.

### C. Embedding / Chunking Zero-Downtime Upgrades
- Maintain versioned indexes (`chunks_v1`, `chunks_v2`) behind a read alias.
- Dual-write new uploads to `v1` and `v2`, backfill `v2` asynchronously, run shadow RAGAS evals on `v2`, flip read alias atomically.

### D. Latency & Cost Optimization
- **L1/L2 Caching:** Exact prompt cache + Redis vector semantic cache (cosine > 0.96, scoped strictly by `tenant_id` + `acl_hash`!).
- **Model Tiering:** Route intent classification / query rewriting to small fast models; route synthesis only to frontier models.
- **Prompt Caching:** Pin static system prompt + prompt template prefix so provider-level prefix caching cuts input token cost 50–90%.

### E. Prompt Management & UI Architecture (Fuel-ix Angle)
- Versioned prompts (`prompt_id`, `version`, `model_config`, `eval_score`) with canary rollout (`10% -> 100%`) and one-click rollback.
- Shared UI Design System via Module Federation / versioned npm package + CSS variables so analytics, prompt studio, and admin modules ship independently.

---

## 4. Evals, Failure Modes & Observability
- **Offline CI Evals (RAGAS):** Golden dataset (unanswerable, multi-hop, adversarial). Gate deploys on `Recall@10 >= 0.85`, `Faithfulness >= 0.90`, `Refusal Accuracy`.
- **LLM Provider Outage:** Multi-provider circuit breaker in LLM Gateway (Primary Anthropic/OpenAI -> Fallback Bedrock/Vertex) + graceful lexical-only fallback.
- **Analytics Pipeline:** Stream token counts, latency, model ID, and cache hits asynchronously via RabbitMQ/Kafka into ClickHouse/partitioned Postgres so billing writes never slow down SSE streaming.

---

## 5. Bar-Raiser Follow-Up Traps
1. *"If two users in the SAME tenant have different document permissions, won't your semantic cache leak restricted answers?"*
   - **Fix:** Cache key must include `(tenant_id, user_acl_fingerprint)` or cache *only* retrieval/public docs while running ACL check before serving cached generation.
2. *"How do you keep `pgvector` fast if you store 50M chunks in Postgres?"*
   - **Fix:** Partition tables by `tenant_id` or hash bucket, use HNSW with scalar quantization (`halfvec`), tune `ef_search`, or offload >20M vectors to Qdrant/Milvus while keeping ACID permissions in Postgres.
