# RAG End-to-End — Ingest, Retrieve, Rerank, Generate, Evaluate

> **Tracking:** `Version: v3.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`

**Why this chapter matters:** RAG (Retrieval-Augmented Generation) is the most-asked applied-AI topic in Indian lead/architect loops. Service companies ask "explain the pipeline"; GCCs and AI consultancies ask "why did it give a wrong answer, and how do you measure it?". Dubai, EU and US loops add tenant isolation and data residency.

**Read first (must-know):** C1, C2, C3, C6, C7, C9, C11, C14 · Q1, Q2, Q3, Q7, Q8, Q9, Q11, Q12, Q15, Q19, Q20 · **Skip if short on time:** C10, Q13, Q14

**Chapter names used in links:** *Foundations* = `00-ai-foundations-plain-english.md` · *Agents* = `05-ai-agents-fundamentals-and-design.md` · *Multi-agent* = `08-multi-agent-systems-mcp-a2a-frameworks.md` · *LLMOps* = `06-llmops-evals-observability-security.md` · *Scenarios* = `04-real-world-scenarios-2025-2027.md` · *SD-01* / *SD-02* = Fuel-ix RAG / ADEPT system designs.

**Where the old agent questions went:** runaway loops and budgets → *Agents* C11, Q12 · ADEPT triage design → *Agents* Q18 + *SD-02* · tool-calling and MCP resilience → *Agents* C7, Q7, Q13 + *Multi-agent* · spec-driven development with AI → *Scenarios* · provider outages, prompt injection, cost, n8n automation → *LLMOps*.

**Your JS RAG toolkit (know each library and why):**

| Layer | JS / TS libraries | Why in production |
|---|---|---|
| LLM SDKs and streaming | `@anthropic-ai/sdk`, `openai`, `ai` (Vercel AI SDK) | SSE streaming, tool calling, prompt caching, multi-provider |
| Validation | `zod`, `ajv` | Validate LLM JSON and tool args before use |
| Vector and hybrid search | `pg` + `pgvector`, `@qdrant/js-client-rest`, `@pinecone-database/pinecone` | ACL metadata filters + HNSW + BM25 fusion |
| Queues and workflows | `bullmq` + `ioredis`, `amqplib`, n8n (queue mode) | Async ingestion, retries with backoff, DLQ |
| Chunking and tokens | `js-tiktoken`, `@langchain/textsplitters`, `tree-sitter` | Token-budgeted chunks, AST-aware code splitting |
| Observability and evals | `@opentelemetry/sdk-node`, `dd-trace`, `promptfoo` | Per-span tokens and latency, CI golden-set checks |
| Agent orchestration | `@langchain/langgraph` | See *Agents* — not covered here |

---

# Part A — Concepts in plain English

## C1. Why RAG — and when long context is enough
> **Think first:** Branch staff ask about last week's staff-loan circular. The LLM was trained a year ago. How can it answer — and only from circulars their role may see?

- **What it is:** Before answering, we fetch the most relevant pieces of *our own* documents and put them in the prompt. The LLM answers from those pieces and cites them.
- **Why we need it:** The model doesn't know our private documents, knows nothing after its cutoff, and can't respect who-may-see-what. Fine-tuning facts in is slow, goes stale and loses citations (*Foundations* C9).
- **Picture it:** An open-book exam. The librarian (retriever) brings the right 5 pages; the student (LLM) writes the answer and quotes the page numbers.

```mermaid
flowchart LR
  subgraph Offline["Offline: ingestion (C2-C5)"]
    D["Sources: S3, Confluence"] --> W["Workers: parse, redact, chunk, embed"]
    W --> X["Index: vector + BM25 + ACL metadata"]
  end
  subgraph Online["Online: query (C6-C9)"]
    Q["Question + verified JWT"] --> RW["Rewrite follow-ups"]
    RW --> R["Hybrid search with tenant filter"]
    R --> RR["Rerank: keep top 5"]
    RR --> L["LLM: cite or say not found"]
  end
  X --> R
  L --> E["Golden-set evals + traces (C11)"]
```

**How it works:**
- Two pipelines: **offline ingestion** (C2–C5) and **online query** (C6–C8), wrapped in **permissions** (C9) and **evaluation** (C11).
- The prompt says: "Answer only from the context. Cite `[doc-id]`. If the answer isn't there, say *insufficient context*." That refusal path matters as much as the answer.
- **Long context vs RAG:** *(as of Dec 2026)* 1M-token windows exist. A small fixed corpus (one 200-page contract) can go whole with prompt caching. RAG still wins when the corpus is far bigger than the window, changes daily, needs per-user permissions, or cost and latency matter — and long prompts suffer "lost in the middle" (*Foundations* C2). Many systems combine both: RAG picks 20–50K tokens, long context reasons over them.

* **Example:** 10,000 policy docs × 5,000 tokens = 50M tokens — 50× a 1M window. Even one 100K-token contract per question at $2 per 1M input *(illustrative)* = $0.20, vs ~$0.007 for a 3,300-token RAG prompt.
* **Real use case:** A bank's policy assistant answers "Can we waive the processing fee for staff loans?" with the circular number — only from circulars the user's role may see.
* **From my projects:** Fuel-ix (enterprise AI platform with RAG prompt management) and ADEPT (multi-agent + RAG log triage) are both open-book systems.

> **Fun fact:** The term RAG comes from a 2020 Facebook AI Research paper led by Patrick Lewis. He later joked that the team would have picked a nicer name had they known how widely it would spread.

> **Quick check:**
> 1. What must the prompt say when the answer is not in the context?
> 2. True or false: with 1M-token windows, RAG is no longer needed — why?
> 3. One fixed 200-page contract, asked about daily. RAG or long context?

> **Answers:** 1. Say "insufficient context" — refuse, don't guess. 2. False — RAG wins for big, changing, permissioned corpora, and on cost/latency. 3. Long context + prompt caching is fine.

## C2. Ingestion pipeline
> **Think first:** Ingestion runs inside your API pods, and chat freezes whenever a 300-page PDF arrives. Why?

- **What it is:** The async pipeline that turns raw files into searchable chunks: load → parse → clean and redact PII → chunk → add metadata → embed → upsert into the indexes.
- **Why we need it:** Retrieval quality is mostly decided here. A badly parsed PDF table or a missing `tenant_id` ruins everything downstream.
- **Picture it:** A courier sorting hub. Parcels are opened, labelled with pincode and owner, split into packets, barcoded and shelved — so the delivery boy finds them in seconds later.

```mermaid
flowchart TD
  S["S3, SharePoint, Confluence"] --> Q["Queue (BullMQ or SQS)"]
  Q --> P["Parse: layout, tables, OCR"]
  P --> R["Redact PII and secrets"]
  R --> C["Chunk + metadata"]
  C --> E["Embed in batches"]
  E --> U["Upsert vector + keyword index"]
  P -->|"fails 3 times"| DLQ["Dead-letter queue + alert"]
```

**How it works:**
- Run it on **worker pods behind a queue**, never on API pods — parsing and embedding are heavy and block the Node event loop. Retries with exponential backoff, a DLQ (dead-letter queue) for poison files.
- **Parse with layout awareness:** keep headings, tables as Markdown rows with their header, OCR scanned pages. Bad parsing is the #1 silent killer.
- **Redact PII and secrets** (regex + NER — named-entity recognition) *before* indexing and before any external embedding API call.
- **Metadata on every chunk:** `tenant_id`, `acl_groups`, source URL, section path, doc version, `updated_at`, content hash, embedding model version. Filters (C9) and freshness (C12) depend on it.
- **Idempotent:** deterministic chunk IDs + content hash, so re-running a job never duplicates chunks.

**Example:**
```js
import { Worker } from "bullmq";
new Worker("ingest", async (job) => {
  const { tenantId, docId, s3Key } = job.data;
  const text = await parseWithLayout(await s3Get(s3Key));      // tables kept
  const chunks = chunkByHeadings(redactPii(text), { maxTokens: 400 });
  const vectors = await embedBatch(chunks.map((c) => c.text)); // batched API calls
  await upsertChunks({ tenantId, docId, chunks, vectors });    // one DB transaction
}, { connection, concurrency: 4 });
```

* **Real use case:** An insurer ingests 50,000 policy PDFs once, then Confluence edits every few minutes through the same queue.
* **From my projects:** n8n (queue mode) and BullMQ are in my stack — the same queue-and-worker pattern runs ingestion.

> **Quick check:**
> 1. Name three metadata fields every chunk needs.
> 2. True or false: re-running a job may duplicate chunks, and that's fine — why?
> 3. A scanned PDF fails parsing 3 times. Where does it go?

> **Answers:** 1. Any three: `tenant_id`, `acl_groups`, source URL, doc version, `updated_at`, content hash, embedding model. 2. False — deterministic chunk IDs + content hash keep it idempotent. 3. Dead-letter queue + alert.

## C3. Chunking strategies
> **Think first:** The bot says "prepayment fee 2%" but misses the "not for individuals" exception one paragraph later. What went wrong?

- **What it is:** How we split documents into retrievable pieces (*chunks*).
- **Why we need it:** Too big → diluted embedding, wasted tokens. Too small → the chunk loses meaning. Wrong boundaries cut a table row or a clause in half — the main reason naive "chunk-and-embed" RAG fails.
- **Picture it:** Serving a thali — each katori should hold one complete dish. Don't split the dal across two bowls, and don't dump the whole meal in one.

```mermaid
flowchart LR
  D["Loan policy"] --> P["Parent: section 4.2, 1,200 tokens"]
  P --> C1["Child 1: 300"]
  P --> C2["Child 2: 300"]
  C2 -->|"query matches child"| L["LLM gets full parent section"]
```

| Strategy | How it splits | Best for |
|---|---|---|
| Fixed-size + overlap | Every N tokens, 10–20% overlap | Quick baseline, uniform text |
| Recursive | Paragraph → sentence → word until it fits | General default |
| Structure-aware | Headings, table rows with header, clauses, code functions (AST) | Policies, contracts, docs, code |
| Semantic | Where meaning shifts (embedding similarity drops) | Long free-flowing text |
| Parent-child (small-to-big) | Index small children, return the parent | Precise match + full context |

**How it works:**
- Start around **300–500 tokens with ~10–15% overlap**, structure-aware wherever the document has structure. Then tune with Recall@K on your golden set (C11), not by taste.
- **Prepend context** to each chunk before embedding: document title + section path ("Loan Policy > Charges > 4.2 Prepayment"). Cheap, and it fixes many "chunk makes no sense alone" misses.
- **Parent-child:** match on small children (precise), send the parent section (complete) to the LLM.

* **Example:** Query "foreclosure fee for floating-rate loans" matches child 2 of section 4.2. The LLM receives all of 4.2 with its header path, so it also sees the "not applicable to individuals" exception sitting in child 3.
* **Real use case:** A contract-review tool chunks by clause, so "termination" answers never mix two clauses.
* **From my projects:** For ADEPT-style data, split runbooks by heading and logs by event or trace — the source's natural structure, not fixed slices.

> **Real interview moment:** "What chunk size do you use?" is a near-certain question in service and GCC AI rounds. A number alone is weak. The follow-up is always "why that size?" → "structure-aware, then tuned by Recall@K on our golden set".

> **Quick check:**
> 1. A sensible starting chunk size and overlap?
> 2. True or false: bigger chunks always give better answers — why?
> 3. The query matches a small chunk, but the answer needs the whole section. Which strategy?

> **Answers:** 1. ~300–500 tokens, ~10–15% overlap. 2. False — diluted embeddings, wasted tokens. 3. Parent-child: match the child, send the parent.

## C4. Choosing an embedding model
> **Think first:** TELUS-style users type Hinglish — "mera recharge fail ho gaya". Will an English-only embedding model find the right article?

- **What it is:** Picking the model that turns chunks and queries into vectors (*Foundations* C3).
- **Why we need it:** It sets the ceiling for semantic recall, and switching later means re-embedding everything (C12). Choose with data, once.
- **Picture it:** Choosing the language of a library catalogue — every book and every reader's query must use the same language, and changing it means re-cataloguing the whole library.

```mermaid
flowchart LR
  C["3-4 candidate models"] --> G["Run golden set"]
  G --> M["Recall at 10, latency, cost"]
  M --> P["Pick and pin version"]
```

**How it works:**
- **Criteria:** recall on *your* data (the public MTEB leaderboard = shortlist only), languages (Hindi, Hinglish, Arabic for Dubai), max input tokens, dimensions (storage), price, and hosting (API vs self-hosted for data residency).
- **Options** *(as of Dec 2026)*: OpenAI `text-embedding-3-small` / `-large` (1,536 / 3,072 dims), Cohere, Voyage, Google, and open models (BGE, E5, multilingual variants) on your own GPUs.
- **Dimensions:** models trained Matryoshka-style allow cutting vectors short (e.g. 3,072 → 1,024) with small quality loss. Some models want different "query" vs "document" input types — follow their docs.
- Store `embedding_model` + version on every row. Never mix models or dimensions in one index.

* **Example:** 10M chunks × 1,536 dims × 4 bytes (float32) ≈ **61 GB** raw. At 1,024 dims as `halfvec` (2 bytes) ≈ **20 GB** — plus index overhead in both cases.
* **Real use case:** A telecom support bot gets Hinglish queries ("mera recharge fail ho gaya"); the multilingual model beat the English-only one on real transcripts.
* **From my projects:** The TELUS platform handled 70+ languages — always test multilingual retrieval before picking a model.

> **Quick check:**
> 1. What picks the embedding model — the MTEB leaderboard or your golden set?
> 2. True or false: two embedding models can share one index — why?
> 3. 10M chunks × 1,536 dims × 4 bytes. Roughly how much raw storage?

> **Answers:** 1. Your golden set; MTEB is a shortlist only. 2. False — vectors aren't comparable; re-embed (C12). 3. ~61 GB, plus index overhead.

## C5. Vector indexes and stores — HNSW vs IVF, pgvector vs the rest
> **Think first:** Your fintech already runs Postgres with 5M help-article chunks. Do you need a new vector database?

- **What it is:** A *vector index* does approximate nearest-neighbour (ANN) search. A *vector store* is the database hosting it — pgvector (Postgres), Qdrant, Pinecone, Weaviate, Milvus, OpenSearch.
- **Why we need it:** Exact search compares the query with every vector — 10M × 1,536 multiplications per query is too slow. ANN gives up a little recall for a huge speed-up.
- **Picture it:** **HNSW** is finding a house via highway → main road → gali (layers of shortcuts). **IVF** is first picking the right pincode, then searching only inside it.

```mermaid
flowchart LR
  Q["Query vector"] --> T["Top layer: few nodes, long jumps"]
  T --> M["Middle layer: closer neighbours"]
  M --> B["Bottom layer: all vectors"]
  B --> K["Top-K nearest chunks"]
```

**How it works:**
- **HNSW** (Hierarchical Navigable Small World): a layered graph. High recall and speed; more RAM and slower builds. Knobs: `m`, `ef_construction`, `ef_search` (pgvector defaults 16 / 64 / 40). Raise `ef_search` for better recall.
- **IVF** (Inverted File, e.g. IVFFlat): k-means clusters (`lists`); search the nearest `probes` clusters. Faster build, less memory; build after loading data; recall depends on `probes`. Quantisation (halfvec, int8, binary, PQ) shrinks memory further.

| Option | Pick it when | Watch out |
|---|---|---|
| pgvector | Already on Postgres; millions to tens of millions of vectors; need ACID joins with ACL data | Filtered-search tuning; shares OLTP resources |
| Qdrant / Milvus / Weaviate | Tens to hundreds of millions; heavy filters; built-in sparse + dense; sharding; high write rates isolated from OLTP | One more system to run and secure |
| Pinecone (managed) | Zero ops, serverless scaling | Cost at scale, residency, lock-in |
| OpenSearch / Elastic | Already run it for BM25 search | Heavier ops; vector features vary by version |

**Example:**
```sql
CREATE INDEX ON chunks USING hnsw (embedding vector_cosine_ops)
  WITH (m = 16, ef_construction = 64);
SET hnsw.ef_search = 100;  -- higher = better recall, slower query
```

* **Real use case:** A fintech with 5M help-article chunks stays on Postgres + pgvector (one DB, ACID, RLS). A marketplace with 300M product vectors runs a dedicated engine.
* **From my projects:** Both pgvector and Qdrant are in my stack — argue the trade-off from use, not brochures.

> **Fun fact:** HNSW was published by Yury Malkov and Dmitry Yashunin in 2016. Its "highway → local road" layering borrows from skip lists, a 1989 data structure.

> **Quick check:**
> 1. Which HNSW knob do you raise for better recall at query time?
> 2. True or false: ANN search returns the exact nearest neighbours — why?
> 3. 300M product vectors, heavy filters, high write rate. pgvector or a dedicated engine?

> **Answers:** 1. `ef_search` (pgvector default 40). 2. False — approximate: a little recall for a big speed-up. 3. A dedicated engine (Qdrant, Milvus, Weaviate).

## C6. Hybrid search — BM25 + vector + RRF
> **Think first:** An ADEPT engineer searches `ERR_UPI_504`; vector search returns generic "payment failure" docs. What is missing?

- **What it is:** Run keyword search (**BM25**) and vector search in parallel, then merge the two ranked lists — usually with **RRF (Reciprocal Rank Fusion)**.
- **Why we need it:** Vectors miss exact tokens (`ERR_UPI_504`, IFSC codes, SKUs, "clause 4.2(b)"). Keywords miss synonyms ("payment gateway timeout" vs "UPI 504"). Together they cover both.
- **Picture it:** Two witnesses. One remembers the exact number plate; the other remembers "a red SUV". Trust the car both of them point to.

```mermaid
flowchart LR
  Q["Query + tenant filter"] --> B["BM25 top 50: exact codes"]
  Q --> V["Vector HNSW top 50: meaning"]
  B --> F["RRF fusion: top 30"]
  V --> F
  F --> R["Cross-encoder rerank: top 5-8 (C7)"]
```

**How it works:**
- **BM25** scores keyword matches: rare words count more, repeats saturate, long docs are normalised. Get it from OpenSearch/Elasticsearch, Postgres full-text (`tsvector` — similar ranking, not exact BM25), or sparse vectors in Qdrant.
- **RRF:** `score(d) = Σ 1 / (k + rank_i(d))`, usually `k = 60`. It uses only ranks, so you never compare BM25 scores with cosine scores. A doc ranked well by both lists beats a doc ranked #1 by only one.
- Alternative: weighted score fusion (normalise, then `α·vector + (1−α)·bm25`) — needs tuning per domain.

**Example:**
```js
function rrf(lists, k = 60) {
  const score = new Map();
  for (const list of lists)
    list.forEach((id, i) => score.set(id, (score.get(id) ?? 0) + 1 / (k + i + 1)));
  return [...score].sort((a, b) => b[1] - a[1]).map(([id]) => id);
}
// BM25: A, C, X   Vector: B, D, A, E, C
// A = 1/61 + 1/63 = 0.0323 · C = 1/62 + 1/65 = 0.0315 · B = 1/61 = 0.0164
rrf([["A", "C", "X"], ["B", "D", "A", "E", "C"]]); // → A, C, B, D, X, E
```

* **Real use case:** An engineer searches "Why is `ERR_UPI_504` failing after yesterday's deploy?". BM25 finds the exact code; vectors find the "payment gateway timeout" runbook. RRF puts the doc that has both on top.
* **From my projects:** Hybrid BM25 + vector + RRF is a headline skill on my profile; ADEPT's log triage is full of exact error codes that pure vector search misses.

> **Fun fact:** BM25 means "Best Matching 25" — from the Okapi search system at City University London in the 1990s. RRF's `k = 60` comes from a 2009 paper by Cormack, Clarke and Büttcher.

> **Quick check:**
> 1. Does RRF combine scores or ranks?
> 2. True or false: a doc ranked #1 in one list always beats a doc ranked well in both — why?
> 3. Query: "penalty under clause 4.2(b)". Which retriever catches "4.2(b)"?

> **Answers:** 1. Ranks only (`k = 60`). 2. False — in the example, A (1st and 3rd) beats B (1st in one list only). 3. BM25 keyword search.

## C7. Reranking with a cross-encoder
> **Think first:** Hybrid search hands you 30 chunks. Do you send all 30 to the LLM?

- **What it is:** A second-stage model that re-scores the top 20–50 candidates against the query and keeps the best 5–8.
- **Why we need it:** First-stage retrieval is fast but rough. A reranker reads query and chunk *together*, so it judges relevance much better — fewer, better chunks, cheaper prompts.
- **Picture it:** Campus placement. Resume shortlisting is fast and rough (retrieval); the face-to-face interview of the top 30 is slow and accurate (reranking).

```mermaid
flowchart LR
  A["Lakhs of chunks"] --> B["Hybrid retrieval: top 30"]
  B --> C["Cross-encoder reranker"]
  C --> D["Top 5 above threshold"]
  D --> E["LLM"]
```

**How it works:**
- **Bi-encoder** (the embedding model): query and doc are embedded separately, doc vectors are precomputed → fast but approximate. **Cross-encoder**: (query, doc) go in as one pair → precise score, but nothing can be precomputed → use only on a small candidate set.
- Options *(as of Dec 2026)*: Cohere Rerank, Voyage, Jina, open BGE-reranker (self-host), or an LLM as reranker (accurate, costly). It adds latency per query — measure it in your budget (C13).
- Use a **score threshold**: if even the best chunk scores low, say "not found" instead of answering from junk.

* **Example:** Hybrid gives 30 chunks × 400 tokens = 12,000 tokens. After reranking, keep 6 = 2,400 tokens — **80% fewer input tokens**, with the best chunk first.
* **Real use case:** Compliance Q&A where only the top 1–2 chunks really matter; precision beats recall.
* **From my projects:** Log triage uses the same idea — rank evidence hard so the model reasons over the few lines that matter.

> **Quick check:**
> 1. Why can't a cross-encoder score every chunk in the index?
> 2. True or false: if even the best reranked chunk scores very low, still answer from it — why?
> 3. 30 chunks × 400 tokens, reranked to 6. How many input tokens saved?

> **Answers:** 1. It scores each (query, chunk) pair live — nothing precomputed, too slow. 2. False — use a threshold, say "not found". 3. 9,600 (80%).

## C8. Query rewriting, multi-query and HyDE
> **Think first:** After "1-year FD rate?", the user types "and for senior citizens?". What will the retriever search for?

- **What it is:** Changing the question before retrieval. **Rewrite** = make it standalone and clean. **Multi-query** = 3–5 variants, retrieve for each, fuse. **HyDE** (Hypothetical Document Embeddings) = draft a fake answer, embed it, search with that. **Decomposition** = split multi-part questions.
- **Why we need it:** Users type short, vague, Hinglish follow-ups ("and for NRIs?"); documents are formal. That gap kills recall.
- **Picture it:** A good bank officer turns the customer's "my money is stuck" into "UPI transaction pending, reversal timeline" before opening the manual.

```mermaid
flowchart LR
  H["Chat history + question"] --> W["Rewrite (small fast LLM)"]
  W --> V["3 query variants"]
  V --> R["Retrieve each"]
  R --> F["RRF fuse"]
```

**How it works:**
- **Conversational rewrite** is a must for chat — follow-ups with "it" or "that" retrieve nothing alone. Summarise older turns into a rolling memory, don't replay the transcript.
- **Multi-query** raises recall for one cheap LLM call + N retrievals. **HyDE** helps when questions and documents look very different — but a wrong fake answer pulls wrong documents; never show it to users.
- Use a small fast model, cache rewrites, and skip rewriting for keyword-like queries (error codes, IDs).

* **Example:** After "1-year FD rates?", the user asks "and for senior citizens?" → rewritten to "1-year fixed deposit interest rate for senior citizens" → retrieves the right rate table.
* **Real use case:** An e-commerce returns bot handling Hinglish ("refund kab aayega") rewrites into the policy's wording first.
* **From my projects:** With Fuel-ix-style prompt management, rewrite prompts are prompts too — versioned and evaluated like the answer prompt.

> **Quick check:**
> 1. What does HyDE embed?
> 2. True or false: rewrite every query, even error codes — why?
> 3. "refund kab aayega" retrieves nothing. Fix?

> **Answers:** 1. A drafted, hypothetical answer. 2. False — skip rewrite for codes and IDs; it only adds latency. 3. Rewrite into the policy's wording with a small fast model, then retrieve.

## C9. Metadata filters and multi-tenant ACLs (pre-filtering)
> **Think first:** A teller at Bank A sees a citation from Bank B's circular. Where would you look first?

- **What it is:** Restricting search to chunks this user may see — tenant, department, role, region, document status — **inside the retrieval query itself**.
- **Why we need it:** Retrieve-then-filter (or "tell the LLM to ignore other tenants") lets restricted text reach the prompt, logs and caches — a data leak. Post-filtering also leaves you with too few results.
- **Picture it:** A bank locker room. The guard checks your key *before* you enter the aisle, not after you've opened every locker.

```mermaid
flowchart LR
  J["Verified JWT"] --> F["Server builds filter: tenant + groups"]
  subgraph T["Tenant boundary"]
    F --> S["Search WHERE tenant AND acl"]
    S --> C["Cache key: tenant + ACL hash"]
  end
  C --> L["Top-K to LLM"]
```

**How it works:**
- Store `tenant_id`, `acl_groups[]`, classification and region on every chunk (C2). Build filters **server-side from the verified token** — never from the client or the LLM.
- **Filtered ANN gotcha:** an HNSW scan that filters afterwards can return fewer than K rows. Fix with iterative index scans (pgvector 0.8+), per-tenant partitions or partial indexes for big tenants, or engines with filter-aware indexes (Qdrant payload indexes).
- **Isolation tiers:** shared index + tenant filter + Postgres RLS (Row-Level Security) for standard tenants; separate collection/namespace for regulated ones; dedicated cluster + customer-managed keys for top-tier BFSI.
- Every cache (semantic, rewrite) is keyed by tenant + ACL hash (*LLMOps* C4). Retrieved text is untrusted data — injection defence is in *LLMOps* C9.

**Example:**
```js
import pgvector from "pgvector/pg";
const { rows } = await pg.query(
  `SELECT id, text FROM chunks
   WHERE tenant_id = $1 AND acl_groups && $2::text[]
   ORDER BY embedding <=> $3 LIMIT 20`,
  [user.tenantId, user.groups, pgvector.toSql(queryVec)]);
```

* **Real use case:** One SaaS cluster serving 50 banks — a teller in Bank A must never see Bank B's circulars, or even Bank A's HR-only documents.
* **From my projects:** Fuel-ix was an enterprise AI platform, so tenant isolation at retrieval time is the first thing to design (*SD-01*).

> **Real interview moment:** Product and GCC panels often give this as a scenario: "users sometimes see citations from another tenant — find the bug". The usual follow-up: "two users in the same tenant with different permissions — can your semantic cache leak?" → yes, unless the ACL hash is in the key.

> **Spot the bug:** this endpoint passed the demo. Why does it leak in a 50-bank SaaS?

```js
app.post("/ask", auth, async (req, res) => {
  const vec = await embed(req.body.question);
  const { rows } = await pg.query(
    `SELECT id, text FROM chunks
     WHERE acl_groups && $1::text[]
     ORDER BY embedding <=> $2 LIMIT 20`,
    [req.body.groups, pgvector.toSql(vec)]);
  res.json(await answer(req.body.question, rows));
});
```

> **Answers:** Two bugs. (1) No `tenant_id = $n` filter — Bank B's chunks with a matching group name (e.g. "tellers") come back. (2) Groups come from `req.body`, so the client can claim any group. Fix: `WHERE tenant_id = $1 AND acl_groups && $2`, with `req.user.tenantId` and `req.user.groups` from the verified JWT.

> **Quick check:**
> 1. Where must the tenant/ACL filter be built from?
> 2. True or false: fetch the top 20, then drop other tenants' chunks — safe? Why?
> 3. Two users, same tenant, different roles, one shared semantic cache. Risk?

> **Answers:** 1. Server-side, from the verified token — never client or LLM. 2. False — restricted text already hit memory, logs, caches, and you get fewer than K. 3. A leak — key the cache by tenant + ACL hash.

## C10. GraphRAG and agentic RAG (brief)
> **Think first:** "Which merchants share devices with accounts that raised chargebacks?" Can top-5 chunk search answer that?

- **What it is:** **GraphRAG** extracts entities and relationships into a knowledge graph (often with community summaries) and retrieves by walking it. **Agentic RAG** lets an agent decide whether, what and where to retrieve, check the results, and retry.
- **Why we need it:** Plain top-K chunk search fails on multi-hop questions ("which merchants share devices with accounts that raised chargebacks?") and on corpus-wide questions ("main themes across 5,000 complaints").
- **Picture it:** GraphRAG = an org chart instead of a pile of letters. Agentic RAG = a researcher who decides which library to visit next.

```mermaid
flowchart TD
  Q["Question"] --> A{"Agent: what do I need?"}
  A -->|"Docs"| V["Hybrid search"]
  A -->|"Relationships"| G["Graph query"]
  A -->|"Numbers"| S["SQL tool"]
  V --> E{"Enough evidence?"}
  G --> E
  S --> E
  E -->|"No, within budget"| A
  E -->|"Yes"| R["Answer with citations"]
```

**How it works:**
- **GraphRAG** costs LLM extraction over the whole corpus plus graph upkeep — worth it for relationship-heavy domains (fraud rings, AML, supplier networks), not for FAQ bots.
- **Agentic RAG** improves complex answers but adds latency, cost and non-determinism; it needs step budgets and loop guards (*Agents* C11). Start with a fixed pipeline, add a simple router, go fully agentic only when evals prove the gain.

* **Example:** "What is the chargeback window?" → plain RAG. "Which customers linked to merchant M via shared devices raised chargebacks last month?" → graph + SQL, agentic.
* **Real use case:** AML investigation copilots combine transaction graphs with case notes.
* **From my projects:** ADEPT combines multi-agent orchestration with RAG for log triage — an agentic-RAG shape; design depth lives in *Agents*, *Multi-agent* and *SD-02*.

> **Quick check:**
> 1. What does GraphRAG search over instead of plain chunks?
> 2. True or false: go fully agentic from day one — why?
> 3. An FAQ bot answers "what is the chargeback window?". GraphRAG needed?

> **Answers:** 1. A knowledge graph of entities and relationships. 2. False — fixed pipeline first, then a router; agentic only when evals prove the gain. 3. No — plain RAG.

## C11. RAG evaluation — retrieval and generation, separately
> **Think first:** The bot gave a wrong answer. How do you prove whether retrieval or generation failed?

- **What it is:** Measuring retrieval and generation separately on a **golden set** (curated questions with known good sources and answers).
- **Why we need it:** "Looks good in the demo" hides regressions. When an answer is wrong you must know whether retrieval or generation failed — the fixes are different.
- **Picture it:** Judging a restaurant: was the right ingredient in the kitchen (retrieval), and did the chef cook it right (generation)?

```mermaid
flowchart LR
  G["Golden set"] --> R["Retriever"]
  R --> RM["Recall at K, MRR, nDCG"]
  R --> L["Generator"]
  L --> GM["Faithfulness, relevance, refusals"]
  RM --> C["Report and CI gate"]
  GM --> C
```

**How it works:**
- **Golden set:** 100–300 real questions with expected chunks and reference answers — include unanswerable, multi-hop, permission-restricted, Hinglish and adversarial cases. Build from real logs + SMEs; add every production bug.
- **Retrieval metrics:** **Recall@K** — was a relevant chunk in the top K? **MRR** (Mean Reciprocal Rank) — average of 1 / rank of the first relevant chunk. **nDCG@K** — graded relevance, discounted by position. **Context precision / recall** — how much of the context is relevant, and how much of the needed info was retrieved.
- **Generation metrics:** **faithfulness / groundedness** (every claim traces to the context), **answer relevance**, correctness vs reference, **refusal accuracy** on out-of-scope questions, citation accuracy.
- **Online metrics:** thumbs up/down, citation click-through, "not found" rate, p95 latency, cost per query, guardrail trigger rate.
- Tools: RAGAS, TruLens, promptfoo, DeepEval, LangSmith/Langfuse datasets. LLM judges with calibrated rubrics and CI gating: *LLMOps* C1–C2.

* **Example:** 3 queries, first relevant chunk at rank 1, rank 3, and not in top 5 → Recall@5 = 2/3 = **0.67**; MRR = (1 + 1/3 + 0) / 3 = **0.44**. An answer with 5 claims, 4 supported by context → faithfulness **0.8**.
* **Real use case:** Before changing chunk size from 800 to 400 tokens, the team runs the golden set and ships only if Recall@10 and faithfulness hold or improve.
* **From my projects:** With RAG prompt management (Fuel-ix), every prompt change is judged on a golden set, not by eyeballing a few chats.

> **Real interview moment:** "How do you evaluate RAG?" separates builders from tutorial-readers in AI-consultancy loops. Expect the drill-down: "which metric tells you retrieval failed?" → Recall@K; "and if Recall is fine but answers are wrong?" → faithfulness and prompt.

> **Quick check:**
> 1. Which metric tells you retrieval failed?
> 2. True or false: high Recall@K guarantees correct answers — why?
> 3. Two queries; first relevant chunk at rank 1 and rank 2. MRR?

> **Answers:** 1. Recall@K (then MRR, nDCG). 2. False — generation can still fail; check faithfulness. 3. (1 + 1/2) / 2 = **0.75**.

## C12. Freshness, re-indexing and embedding upgrades
> **Think first:** A circular deleted last week still shows up in answers. What did your sync miss?

- **What it is:** Keeping the index in sync with source systems (adds, edits, deletes, permission changes), and migrating safely when the embedding model or chunking changes.
- **Why we need it:** Stale answers (last month's FD rate) and "zombie" chunks from deleted documents are top production complaints — and a compliance issue when data must be erased.
- **Picture it:** A railway departure board. When a train is cancelled, every board on every platform must update, not just the main one.

```mermaid
flowchart TD
  E["Source change: webhook, CDC, S3 event"] --> Q["Queue"]
  Q --> H{"What changed?"}
  H -->|"Content"| U["Re-chunk, re-embed, replace by docId"]
  H -->|"ACL only"| M["Update metadata, no re-embed"]
  H -->|"Deleted"| D["Delete all chunks of docId"]
  N["Nightly reconciliation: source IDs vs index"] --> Q
```

**How it works:**
- **Event-driven sync** (webhooks, CDC — Change Data Capture, S3 events) plus a **nightly reconciliation** job that finds orphans and misses.
- Deterministic chunk IDs (`docId#section#n`); on update, replace all chunks of the doc in one transaction — no orphans.
- **Embedding or chunking upgrade (zero downtime):** different models or dimensions can't share an index. Build `docs_v2`, dual-write new docs to v1 and v2, backfill v2 async with rate limits, shadow-evaluate v2 on the golden set, flip the read alias atomically, keep v1 for rollback, then drop it.
- Show "last updated" dates in citations; boost recent docs where the domain needs it.

```mermaid
flowchart LR
  A["Create docs_v2"] --> B["Dual-write v1 + v2"]
  B --> C["Backfill v2"]
  C --> D["Shadow eval v2"]
  D --> E["Flip read alias"]
  E --> F["Drop v1 later"]
```

* **Example:** Backfilling 2M chunks at an assumed 3,000 chunks/minute embedding rate limit = 2,000,000 / 3,000 ≈ 667 min ≈ **11 hours** — a background job, not a deploy step.
* **Real use case:** A bank revises FD rates monthly; the old rate sheet must vanish from answers the same day.
* **From my projects:** Re-index jobs use the same BullMQ worker pattern as ingestion — retries, DLQ, rate limits.

> **Quick check:**
> 1. What catches orphan chunks that events missed?
> 2. True or false: an ACL-only change needs re-embedding — why?
> 3. You switch to a new embedding model. Name the steps in order.

> **Answers:** 1. Nightly reconciliation (source IDs vs index). 2. False — update metadata only. 3. Create `docs_v2` → dual-write → backfill → shadow eval → flip alias → drop v1 later.

## C13. RAG cost and latency budget
> **Think first:** Your RAG bot takes 4 seconds before the first word appears. Which step do you fix first?

- **What it is:** Breaking per-query latency and cost into RAG steps, and tuning the biggest ones first.
- **Why we need it:** RAG adds steps before the first token; users feel anything over 2–3 seconds. Cost grows mainly with how many chunk tokens you send the LLM.
- **Picture it:** A Swiggy delivery timeline — prep, pickup, ride. You fix the slowest leg, not all of them.

```mermaid
flowchart TD
  A["Auth + filters: 20 ms"] --> B["Rewrite, small model: 300 ms"]
  B --> C["Embed + hybrid search in parallel: 100 ms"]
  C --> D["Rerank top 30: 150 ms"]
  D --> E["LLM time to first token: 700 ms"]
  E --> F["Stream answer: about 1.3 s TTFT total"]
```

**How it works:**
- **Latency:** skip rewrite for standalone queries; run BM25 and vector search with `Promise.all`; cache query embeddings; rerank only ~30; stream the answer (*Foundations* C10). Measure your own budget per step.
- **Cost:** the biggest lever is **fewer, better chunks** after reranking (top 5, not top 25). Then prompt caching of the static system prompt, model tiering and a tenant-scoped semantic cache — generic levers in *LLMOps* C4.
- **Storage:** quantise (halfvec, int8, binary) and use fewer dimensions (C4).

* **Example:** System 800 + 10 chunks × 400 + question 100 = 4,900 input + 300 output tokens on a mid-tier model at $2 / $10 per 1M *(illustrative prices — check current pricing)* → $0.0098 + $0.003 = **$0.0128 per query** ≈ $12,800 per 1M queries. Rerank down to 5 chunks → 2,900 input → **$0.0088** ≈ $8,800 — about 31% cheaper.
* **Real use case:** An e-commerce support bot during a festive-sale midnight rush — a smaller context and a semantic cache keep both p95 latency and the bill in check.
* **From my projects:** Fuel-ix's AI usage analytics is what makes a budget like this measurable per team and per feature.

> **Quick check:**
> 1. What is the biggest cost lever in RAG?
> 2. True or false: run BM25, then vector search, one after the other — why?
> 3. With the prices above, 10 chunks → 5 chunks (400 tokens each). Input saved per query?

> **Answers:** 1. Fewer, better chunks after reranking. 2. False — run both in parallel with `Promise.all`. 3. 2,000 tokens = $0.004.

## C14. Common RAG failures and fixes
> **Think first:** The bot says the prepayment fee is 2%; the policy says 0%. Do you blame the model first?

- **What it is:** The usual ways RAG breaks in production, and a fixed order to debug them.
- **Why we need it:** "The bot gave a wrong answer — debug it" is a favourite senior question. Walking layer by layer shows real experience.
- **Picture it:** A doctor ruling out causes one by one — first check whether the right page was ever retrieved, before blaming the model.

```mermaid
flowchart TD
  W["Wrong answer"] --> A{"Right chunk in index?"}
  A -->|"No"| F1["Fix ingestion, parsing, freshness"]
  A -->|"Yes"| B{"In top-K?"}
  B -->|"No"| F2["Fix retrieval: hybrid, rewrite, chunking"]
  B -->|"Yes"| C{"In final context?"}
  C -->|"No"| F3["Fix rerank, threshold, top-N"]
  C -->|"Yes"| F4["Fix generation: prompt, order, model"]
```

| Symptom | Likely cause | Fix |
|---|---|---|
| Exact code or ID not found | Vector-only search | Hybrid BM25 + RRF (C6) |
| Answer quotes an old policy | Stale index, no deletes | Event sync + reconciliation (C12) |
| Wrong numbers from tables | Table split or parsed as plain text | Layout-aware parsing, structure chunks (C2–C3) |
| Follow-up question fails | No conversational rewrite | Query rewrite (C8) |
| Right chunk retrieved, answer still wrong | Too many chunks, buried mid-context | Rerank to top 5, best first, cite-or-refuse prompt |
| Another tenant's data appears | Post-filtering or shared cache | Pre-filter + tenant-scoped caches (C9) |
| Confident answer to out-of-scope question | No refusal path | Rerank threshold + "insufficient context" rule |

* **Example:** Bot says the prepayment fee is 2%; the policy says 0% for floating-rate loans. Chunk exists ✓ → retrieved at rank 14 with top-K = 10 ✗ → the 1,500-token chunk diluted the embedding, and BM25 missed "foreclosure" vs "prepayment". Fix: smaller structure-aware chunks + hybrid; add the case to the golden set.
* **Real use case:** Most production RAG incidents in banking and SaaS trace back to parsing, freshness or permissions — not to the LLM.
* **From my projects:** ADEPT is itself a triage system — debug RAG the same way, one layer at a time, with evidence.

> **Quick check:**
> 1. What is the first question in the debug flow?
> 2. True or false: most banking RAG incidents trace back to the LLM — why?
> 3. Follow-up questions fail; standalone ones work. Fix?

> **Answers:** 1. Is the right chunk in the index at all? 2. False — mostly parsing, freshness or permissions. 3. Conversational query rewrite (C8).

> **Draw from memory:** Production RAG, offline + online. Must show: sources → queue workers (parse, redact, chunk, embed), index with ACL metadata, query rewrite, hybrid search with tenant filter, rerank to top 5, LLM cite-or-refuse, golden-set evals. Check against the diagram in C1.

---

# Part B — Interview questions

## Q1. What is RAG, and why not just ask the LLM?
`★★★ Must-know` · `Asked ~90/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**Concept:** C1 · **In one line:** Retrieve relevant private documents at question time and answer only from them, with citations and permission checks.

> **Say it:** "The LLM doesn't know our private or recent data and can't enforce who sees what. RAG retrieves the most relevant chunks for this user and question, puts them in the prompt, and the model answers only from them with citations — or says insufficient context. It's cheaper and fresher than fine-tuning facts in. Fuel-ix had RAG prompt management, and ADEPT uses RAG for production log triage."

**Traps:** *"Does RAG stop hallucination?"* → Reduces it; measure faithfulness (C11). · *"RAG vs fine-tuning?"* → Facts vs behaviour (*Foundations* C9).

## Q2. Walk me through a production RAG pipeline end to end.
`★★★ Must-know` · `Asked ~85/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**Concept:** C1–C9 · **In one line:** Async ingestion (parse, chunk, embed, index) plus online query (rewrite, filtered hybrid search, rerank, grounded generation), evaluated continuously.

```mermaid
sequenceDiagram
  participant U as React UI
  participant A as Node API
  participant S as Search (BM25 + vector)
  participant R as Reranker
  participant L as LLM
  U->>A: Question + JWT
  A->>A: Verify token, build tenant filter, rewrite
  A->>S: Hybrid search with filter
  S-->>A: Top 30 after RRF
  A->>R: Rerank
  R-->>A: Top 5 chunks
  A->>L: Prompt: cite or say not found
  L-->>U: Streamed answer with citations
```

> **Say it:** "Offline, documents go through a queue to workers that parse with layout awareness, redact PII, chunk by structure, attach tenant and ACL metadata, embed, and upsert into vector and keyword indexes. Online, I verify the token, rewrite the question if it's a follow-up, run BM25 and vector search in parallel with tenant filters inside the query, fuse with RRF, rerank the top 30 to 5, and prompt the LLM to answer with citations or say not found, streaming the result. Around it: a golden-set eval in CI, a trace per step, and usage analytics."

**Traps:** *"Where does PII redaction happen?"* → Before indexing and before any external LLM call. · *"Sync or async ingestion?"* → Async workers; keep the API event loop free.

## Q3. How do you choose chunk size and chunking strategy?
`★★★ Must-know` · `Asked ~80/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**Concept:** C3 · **In one line:** Structure-aware chunks of ~300–500 tokens with small overlap and header context, tuned by Recall@K on a golden set.

> **Say it:** "I follow the document's structure — headings, clauses, table rows with headers, code functions via AST — rather than blind fixed slices. I start around 300–500 tokens with 10–15% overlap, prepend the title and section path to each chunk, and use parent-child when answers need the whole section. Then the golden set decides: I compare Recall@K and faithfulness across two or three settings."

**Traps:** *"Bigger chunks = more context = better?"* → Diluted embeddings and wasted tokens. · *"Tables?"* → Keep rows with headers; never split a row.

## Q4. What is parent-child (small-to-big) retrieval?
`★★☆ Should-know` · `Asked ~50/100 (est.)` · `India: GCC · Mid-product · AI-consult` · `Also: EU · US`

**Concept:** C3 · **In one line:** Match on small precise child chunks, then send their larger parent section to the LLM for complete context.

> **Say it:** "Small chunks embed sharply, so they match well, but they lack surrounding context. So I index ~300-token children, and when a child matches I fetch its ~1,200-token parent section for the prompt — de-duplicating when several children share a parent. Precision from the small, completeness from the big."

## Q5. How do you choose an embedding model?
`★★☆ Should-know` · `Asked ~55/100 (est.)` · `India: GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**Concept:** C4 · **In one line:** Shortlist from public benchmarks, then pick on Recall@K on your own data, languages, dimensions, cost and hosting needs.

> **Say it:** "MTEB is only a shortlist. I run three or four candidates on our golden set and compare Recall@10, latency and cost — and for Indian users I always include Hinglish and regional-language queries. Dimensions drive storage, so Matryoshka-style truncation or halfvec helps. Data residency may force a self-hosted open model. I pin the version and store it on every row, because switching means re-embedding everything."

**Traps:** *"Same provider as the chat model?"* → Not required; pick on recall. · *"Mix models?"* → Never in one index (C12).

## Q6. How does vector search scale — HNSW vs IVF?
`★★☆ Should-know` · `Asked ~55/100 (est.)` · `India: GCC · Mid-product · AI-consult` · `Also: EU · US`

**Concept:** C5 · **In one line:** Both are approximate nearest-neighbour indexes: HNSW is a layered graph (fast, high recall, more RAM); IVF is clustering (cheaper build, recall depends on probes).

> **Say it:** "Exact search over millions of vectors is too slow, so we use ANN. HNSW builds a multi-layer graph — long jumps on top, fine search at the bottom — giving high recall at low latency, but it's memory-hungry and slower to build; I tune `ef_search` for recall. IVF clusters vectors and searches only the nearest `probes` clusters — lighter and faster to build, but recall drops if probes are low. For memory I add quantisation like halfvec or int8."

**Traps:** *"Why not exact search?"* → Fine for small sets; at millions of vectors latency explodes. · *"Filters with HNSW?"* → Can under-return; use iterative scans or filter-aware engines (C9).

## Q7. pgvector or a dedicated vector database — which and when?
`★★★ Must-know` · `Asked ~65/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**Concept:** C5 · **In one line:** pgvector when you're on Postgres and need ACID joins with permissions at moderate scale; a dedicated engine for very large scale, heavy filtering or zero-ops.

> **Say it:** "If the team already runs Postgres and the corpus is in the millions to tens of millions of chunks, pgvector wins: one database, transactions across chunks and permissions, Row-Level Security, simple ops. I'd move to Qdrant or Milvus for hundreds of millions of vectors, heavy filters, built-in sparse-plus-dense hybrid, or high write rates that shouldn't touch OLTP Postgres. Pinecone if the client wants managed and accepts the cost and residency trade-off. I've used both pgvector and Qdrant."

**Traps:** *"50M chunks in pgvector — still fast?"* → Partition by tenant or hash, HNSW with halfvec, tune `ef_search`; or offload vectors and keep ACLs in Postgres. · *"Where do ACLs live?"* → Source of truth in Postgres, copied into chunk metadata.

## Q8. What is hybrid search, and how does RRF work?
`★★★ Must-know` · `Asked ~75/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US` · `Trend: rising → HOT 2027`

**Concept:** C6 · **In one line:** Run BM25 and vector search in parallel and fuse by rank: score = Σ 1/(60 + rank), so agreement across both lists wins.

> **Say it:** "Vectors are great at meaning but miss exact tokens like `ERR_UPI_504` or IFSC codes; BM25 is the opposite. I run both in parallel and fuse with Reciprocal Rank Fusion — each list adds 1 over 60 plus rank. It uses only ranks, so I never compare BM25 scores with cosine scores. A doc ranked 1st and 3rd scores 0.0323, beating a doc ranked 1st in only one list at 0.0164. This hybrid setup is a core skill on my profile."

**Traps:** *"Why k = 60?"* → An empirical default from the 2009 RRF paper that softens top-rank dominance. · *"Postgres BM25?"* → `tsvector` ranking is close, not exact BM25.

## Q9. What is a reranker? Bi-encoder vs cross-encoder?
`★★★ Must-know` · `Asked ~65/100 (est.)` · `India: GCC · Mid-product · AI-consult · Service` · `Also: Dubai · EU · US` · `Trend: rising → HOT 2027`

**Concept:** C7 · **In one line:** A cross-encoder scores each (query, chunk) pair together for precision; it runs on the top 20–50 from fast bi-encoder retrieval.

> **Say it:** "Embeddings are bi-encoders: query and documents are encoded separately, so document vectors are precomputed and search is fast but approximate. A cross-encoder reads the query and one chunk together and outputs a relevance score — far more accurate, but it can't be precomputed. So I retrieve about 30 with hybrid search, rerank to 5–8 with something like Cohere Rerank or BGE-reranker, and use a score threshold to refuse when nothing is relevant. It also cuts prompt tokens a lot."

**Traps:** *"Rerank everything?"* → Too slow; only a candidate set. · *"LLM as reranker?"* → Works, costs more; use for small, high-value sets.

## Q10. When do you use query rewriting, multi-query or HyDE?
`★★☆ Should-know` · `Asked ~45/100 (est.)` · `India: GCC · Mid-product · AI-consult` · `Also: EU · US`

**Concept:** C8 · **In one line:** Rewrite for chat follow-ups, multi-query for recall on vague questions, HyDE when questions and documents look very different.

> **Say it:** "In chat, I always rewrite follow-ups into standalone questions with a small model. For vague or broad questions, multi-query generates a few variants and I fuse results with RRF. HyDE — embedding a hypothetical answer — helps when user language and document language differ a lot, but a wrong draft drags in wrong docs, so I gate it with evals. I skip all this for keyword-like queries such as error codes."

## Q11. How do you prevent cross-tenant data leaks in RAG?
`★★★ Must-know` · `Asked ~76/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US` · `Trend: rising → HOT 2027`

**Concept:** C9 (security side: *LLMOps* C7–C10) · **In one line:** Filter by tenant and ACL inside the retrieval query using server-verified identity, scope every cache, and isolate regulated tenants physically.

> **Say it:** "Never retrieve-then-filter, and never trust the prompt to hide data. Each chunk carries tenant and ACL metadata; the server builds the filter from the verified JWT and applies it inside the vector and keyword queries, backed by Postgres RLS. Semantic and rewrite caches are keyed by tenant plus an ACL hash. PII is redacted before indexing. Regulated tenants get their own collection or cluster with their own keys. And I test it: an integration test proves tenant B gets zero rows."

**Traps:** *"Same tenant, different roles?"* → ACL groups per chunk + ACL hash in cache keys. · *"Filtered HNSW returns 3 of 10?"* → Iterative scans or per-tenant partitions.

## Q12. With 1M-token context windows, do we still need RAG?
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: GCC · Mid-product · AI-consult · Service` · `Also: Dubai · EU · US`

**Concept:** C1, *Foundations* C2 · **In one line:** For small fixed corpora, long context can replace RAG; for large, changing, permissioned corpora, RAG is still cheaper, faster and safer.

> **Say it:** "If the knowledge is one contract or a small fixed manual, I'll send it whole with prompt caching — simpler. But enterprise corpora are usually far bigger than any window, change daily and need per-user permissions. Sending 500K tokens per question is slow and expensive, and recall drops in the middle of long prompts — context rot. So I use RAG to select the best 20–50K tokens and let long context reason over them — both together."

**Traps:** *"Doesn't prompt caching fix cost?"* → Only for a stable shared prefix; per-user permissions and fresh data break it.

## Q13. What is GraphRAG, and when is it worth it?
`★☆☆ Good-to-know` · `Asked ~30/100 (est.)` · `India: AI-consult · GCC` · `Also: EU · US`

**Concept:** C10 · **In one line:** Build an entity-relationship graph from documents and retrieve by traversal; worth it for multi-hop, relationship-heavy questions.

> **Say it:** "GraphRAG uses an LLM to extract entities and relationships into a knowledge graph, sometimes with community summaries, then answers by traversing it. It shines for multi-hop and corpus-wide questions — fraud rings, AML, supplier networks. Extraction cost and graph upkeep are high, so for normal policy Q&A, hybrid RAG with reranking is enough."

## Q14. What is agentic RAG?
`★★☆ Should-know` · `Asked ~50/100 (est.)` · `India: GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**Concept:** C10 (deep dive: *Agents*) · **In one line:** An agent decides when and where to retrieve, checks the evidence and retries, instead of one fixed retrieve-then-answer pass.

> **Say it:** "In agentic RAG, retrieval becomes a tool. The agent decides whether it needs documents, SQL or a graph query, checks whether the evidence is enough, and loops within a step budget. It handles complex multi-source questions better but adds latency, cost and non-determinism, so I start with a fixed pipeline plus a router and go agentic only when evals justify it. ADEPT — multi-agent plus RAG for log triage — has this shape."

**Traps:** *"How do you stop loops?"* → Step, token and time budgets plus repeat-call detection (*Agents* C11).

## Q15. How do you evaluate a RAG pipeline before and after deployment?
`★★★ Must-know` · `Asked ~85/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US` · `Trend: rising → HOT 2027`

**Concept:** C11 (pipeline and judges: *LLMOps* C1–C2) · **In one line:** Golden set; retrieval metrics (Recall@K, MRR, nDCG) and generation metrics (faithfulness, relevance, refusals) separately; gate changes in CI; watch online signals.

> **Say it:** "I build a golden set of 100–300 real questions with expected sources and answers, including unanswerable, multi-hop, adversarial and permission-restricted ones. I score retrieval separately — Recall@K, MRR, nDCG, context precision — so I know if the right chunk even arrived. Then generation — faithfulness, answer relevance, refusal accuracy — with RAGAS-style LLM judges calibrated against human labels. Every chunking, prompt or model change runs this in CI. Online, I track thumbs, citation clicks, not-found rate, p95 latency, cost per query and guardrail triggers."

**Traps:** *"Who writes the golden set?"* → SMEs + real queries from logs; it grows with every bug. · *"Is an LLM judge reliable?"* → Only after checking agreement with humans (*LLMOps* C2).

## Q16. Explain Recall@K, MRR and nDCG with an example.
`★★☆ Should-know` · `Asked ~50/100 (est.)` · `India: GCC · AI-consult · Mid-product` · `Also: EU · US`

**Concept:** C11 · **In one line:** Recall@K = found in top K; MRR = average 1/rank of the first hit; nDCG = graded relevance with a position discount.

> **Say it:** "Take three queries whose first relevant chunk lands at rank 1, rank 3, and not in the top 5. Recall@5 is 2 of 3, 0.67. MRR averages 1 over rank — 1, a third and 0 — giving 0.44, so it rewards ranking the answer high. nDCG goes further: it allows graded relevance, like highly versus partly relevant, and discounts by log of position. Recall tells me if retrieval finds it; MRR and nDCG tell me if it ranks it well."

## Q17. How do you keep the index fresh and handle deletes?
`★★☆ Should-know` · `Asked ~50/100 (est.)` · `India: GCC · Mid-product · Service` · `Also: EU · US`

**Concept:** C12 · **In one line:** Event-driven sync by content hash, replace-by-docId on update, metadata-only ACL updates, and nightly reconciliation for orphans.

> **Say it:** "Source changes arrive as webhooks, CDC or S3 events on a queue. Workers compare content hashes: unchanged docs are skipped, changed docs have all their chunks replaced in one transaction, deleted docs have all chunks removed, and permission changes only update metadata. A nightly job reconciles source IDs against the index to catch misses. Citations show 'last updated' so users can judge freshness."

**Traps:** *"Right to erasure?"* → Delete chunks, vectors, caches and logs too (*LLMOps* C11).

## Q18. How do you upgrade the embedding model or chunking without downtime?
`★★☆ Should-know` · `Asked ~54/100 (est.)` · `India: GCC · Mid-product · AI-consult` · `Also: EU · US`

**Concept:** C12 · **In one line:** Versioned index (`docs_v1` → `docs_v2`), dual-write, background backfill, shadow evaluation, atomic alias flip, keep the old one for rollback.

> **Say it:** "You cannot mix vectors from different models or dimensions in one index. I create `docs_v2` behind a read alias, dual-write new documents to v1 and v2, and backfill v2 in a rate-limited background job — 2M chunks can take around 11 hours at a few thousand per minute. I shadow-evaluate v2 on the golden set; if Recall@K and faithfulness hold, I flip the alias atomically, keep v1 for quick rollback, then decommission it."

## Q19. Why does naive "chunk-and-embed" RAG fail — and how do you debug a wrong answer?
`★★★ Must-know` · `Asked ~88/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US` · `Trend: rising → HOT 2027`

**Concept:** C14 (with C3, C6, C7) · **In one line:** Blind chunks and vector-only search lose structure and exact IDs; debug layer by layer — in index? in top-K? in final context? — before blaming the model.

> **Say it:** "Naive RAG cuts tables and clauses mid-thought, and pure vector search misses exact identifiers like error codes or account IDs. I fix that with structure-aware chunks plus metadata, parent-child retrieval, hybrid search with RRF, query rewriting, a cross-encoder reranker from top 30 to 5–8, and a cite-or-refuse prompt. For a specific wrong answer, I pull the trace and walk the layers: was the chunk indexed, was it in the top-K, did it survive reranking? Only if it was in the context do I touch the prompt or model. Then the case joins the golden set. That evidence-first habit comes from building ADEPT's triage."

**Traps:** *"Just switch to a bigger model?"* → Only if the right chunk was in the context; most failures are upstream.

## Q20. How do you cut RAG latency and cost?
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US` · `Trend: rising → HOT 2027`

**Concept:** C13 (generic levers: *LLMOps* C4) · **In one line:** Fewer, better chunks via reranking; parallel retrieval; skip needless steps; stream; then caching and model tiering.

> **Say it:** "I first measure each step. For latency: skip rewriting for standalone queries, run BM25 and vector search in parallel with `Promise.all`, cache query embeddings, rerank only about 30 candidates, and stream for a time to first token under about 1.5 seconds. For cost, the biggest lever is sending 5 strong chunks instead of 10 or 25 weak ones — in my example that cut cost by about 31%. Then prompt caching for the static prefix, a small model for rewrites, and a tenant-scoped semantic cache. Usage analytics, like we had in Fuel-ix, keeps it visible."

**Traps:** *"Cache answers globally?"* → Never across tenants or ACLs.

---

# Grill drill — how interviewers go deep

### Grill: Chunking
1. **Q:** How do you chunk documents? → **A:** Structure-aware, ~300–500 tokens, small overlap, title + section path prepended.
2. **Q:** Why not 2,000-token chunks for more context? → **A:** The embedding gets diluted and prompts get costly; use parent-child instead.
3. **Q:** A 300-page PDF with tables? → **A:** Layout-aware parsing; tables as Markdown rows with headers; never split a row.
4. **Q:** Chunk size changes next quarter — impact? → **A:** Full re-embed into a versioned index; dual-write, backfill, shadow eval, alias flip.
5. **Q:** How do you prove the new size is better? → **A:** Recall@K and faithfulness on the golden set, before vs after.

### Grill: Hybrid search and reranking
1. **Q:** Why hybrid? → **A:** BM25 catches exact codes; vectors catch meaning.
2. **Q:** How do you merge the two lists? → **A:** RRF, `1/(60 + rank)` summed — ranks only, no score normalisation.
3. **Q:** Latency doubled after adding a reranker. Now? → **A:** Rerank fewer candidates (~30), smaller or self-hosted model, run in parallel where possible.
4. **Q:** The reranker service is down. Then? → **A:** Fall back to RRF order with a tighter top-N; alert; never fail the whole answer.
5. **Q:** How do you know the reranker earns its cost? → **A:** Compare MRR/nDCG and faithfulness with and without it on the golden set.

### Grill: Multi-tenant isolation
1. **Q:** How do you isolate tenants? → **A:** Tenant and ACL filters inside the search query, built from the verified JWT.
2. **Q:** Why not filter after retrieval? → **A:** Restricted text can reach prompts, logs and caches, and top-K shrinks.
3. **Q:** 50M chunks in one pgvector table — still fast with filters? → **A:** Partition by tenant, iterative scans, halfvec; move big tenants to a dedicated collection.
4. **Q:** Same tenant, two roles, one semantic cache — leak? → **A:** Yes, unless the cache key includes the ACL hash.
5. **Q:** How do you prove isolation? → **A:** Integration tests where tenant B gets zero rows, plus audit logs of filters per query.

### Grill: RAG evaluation
1. **Q:** How do you evaluate RAG? → **A:** Golden set; retrieval and generation metrics separately.
2. **Q:** Which metric shows retrieval failed? → **A:** Recall@K; MRR/nDCG for ranking quality.
3. **Q:** Recall is fine but users complain. Why? → **A:** Generation: unfaithful answers, wrong order, weak prompt — check faithfulness.
4. **Q:** Your LLM judge says 0.95 but users disagree. Now? → **A:** Calibrate the judge against human labels; fix the rubric (*LLMOps* C2).
5. **Q:** How does this run every release? → **A:** CI gate on prompt, chunking or model change; block the merge if thresholds drop.
6. **Q:** And after release? → **A:** Online thumbs, not-found rate, citation clicks, p95 latency, cost per query.

---

## Quick revision
| Q | One-line answer | ★ | Asked (est.) |
|---|---|---|---|
| Q1 Why RAG | Private, fresh, permissioned facts with citations | ★★★ | ~90 |
| Q2 Pipeline | Ingest async; filter, hybrid, rerank, cite | ★★★ | ~85 |
| Q3 Chunking | Structure-aware 300–500 tokens, tuned by Recall@K | ★★★ | ~80 |
| Q4 Parent-child | Match small, send big | ★★☆ | ~50 |
| Q5 Embedding model | Own golden set, languages, residency, pin it | ★★☆ | ~55 |
| Q6 HNSW vs IVF | Graph vs clusters; recall vs memory | ★★☆ | ~55 |
| Q7 pgvector vs DB | Postgres + ACID first; dedicated at huge scale | ★★★ | ~65 |
| Q8 Hybrid + RRF | BM25 + vector; Σ 1/(60 + rank) | ★★★ | ~75 |
| Q9 Reranker | Cross-encoder on top 30 → 5–8 | ★★★ | ~65 |
| Q10 Rewrite/HyDE | Follow-ups, vague queries, style gap | ★★☆ | ~45 |
| Q11 Tenant leaks | Pre-filter in query + scoped caches | ★★★ | ~76 |
| Q12 Long context | Small fixed corpus only; else RAG | ★★★ | ~70 |
| Q13 GraphRAG | Multi-hop relationships; costly | ★☆☆ | ~30 |
| Q14 Agentic RAG | Agent decides retrieval; budgets | ★★☆ | ~50 |
| Q15 Evaluation | Golden set; retrieval vs generation; CI | ★★★ | ~85 |
| Q16 Metrics | Recall@K, MRR, nDCG | ★★☆ | ~50 |
| Q17 Freshness | Events + hash + reconciliation | ★★☆ | ~50 |
| Q18 Model upgrade | v2 index, dual-write, alias flip | ★★☆ | ~54 |
| Q19 Naive RAG / debug | Layer by layer: index → top-K → context | ★★★ | ~88 |
| Q20 Latency/cost | Fewer better chunks, parallel, stream | ★★★ | ~70 |
