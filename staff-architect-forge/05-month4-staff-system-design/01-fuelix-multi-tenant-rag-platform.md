# Design 01 — Fuel-ix: Multi-Tenant Enterprise RAG and Prompt Platform

> **Tracking:** `Version: v3.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`

`★★★ Must-know` · `Asked ~80/100 (est.)` · `India: AI-consult · GCC · Service · Mid-product` · `Also: Dubai · EU · US`

> **Honest framing:** At TELUS I led an 8-developer team on Fuel-ix, an enterprise AI platform — I built the shared UI design system, AI usage analytics and RAG prompt management. All scale numbers below are **assumptions for the interview**, not real Fuel-ix metrics. Swap in your real implementation choices where they differ.

**Interview prompt:** *"Design an enterprise GenAI platform for many business units or client tenants: chat over company documents with citations, prompt management with versions, and per-tenant usage and cost analytics."*

> **Real interview moment:** service-company architect panels often frame it as a client case: "A bank wants a ChatGPT-like assistant over its policy documents for 20 departments with different access." The usual follow-up: "How do you make sure HR documents never show up for a branch employee?"

**Theory lives elsewhere:** chunking, hybrid search, reranking, RAG evals → [RAG End-to-End](../04-month3-theory-and-applied-ai/01-applied-ai-rag-multi-agent.md). Guardrails, cost, tracing → [LLMOps, Evals and Observability](../04-month3-theory-and-applied-ai/06-llmops-evals-observability-security.md). This page is only the design.

## Picture it

Think of a big co-working building in Gurugram. Many companies share the lifts, security desk and power backup — but each company's cabin is locked, and each has its own electricity meter. Reception checks your badge before you enter any floor.

Fuel-ix is the same: shared platform (gateway, models, design system), locked cabins (tenant data isolation), one meter per tenant (usage analytics), and a notice board of approved templates (prompt registry).

> **Fun fact:** the term RAG (Retrieval-Augmented Generation) comes from a 2020 research paper by Patrick Lewis and colleagues at Facebook AI Research. A five-year-old idea now sits behind most enterprise AI assistants.

## Requirements

**Functional:**

- Ingest documents (PDF, DOCX, Confluence, Markdown): parse, redact, chunk, embed, index.
- Ask questions with streamed answers and **citations**; say "I don't know" when context is missing.
- Prompt management: versioned templates, eval scores, canary rollout, one-click rollback.
- Usage analytics: tokens, cost, latency by tenant, user, feature, model and prompt version.
- Admin: onboard tenant, set budgets and model allowlist; shared design system for all UIs.

**Non-functional:** time to first token (TTFT) **< 1.5 s p95**; retrieval + rerank **< 300 ms**; chat API **99.9%**; new document searchable in **< 5 min**; **zero** cross-tenant leaks.

**Compliance:** tenant data residency (EU tenants in an EU region for GDPR, Indian tenants under the DPDP Act); PII redaction before any external LLM; provider terms with no training on our data; audit log of who asked what; right-to-erasure must delete chunks, vectors **and** caches.

## Numbers (assumptions for the interview)

| Item | Assumption | Result |
|---|---|---|
| Tenants and users | 200 tenants, 20K daily active users | 10 questions/user/day → 200K/day |
| Query rate | 200K ÷ ~86,400 s | ~2.3 QPS avg, ~12 QPS peak (×5) |
| Open streams | 12 QPS × ~8 s per answer | ~100 concurrent SSE streams |
| Corpus | 2M docs × 10 chunks | 20M chunks |
| Vectors | 20M × 1536 dims × 4 bytes | ~120 GB raw, ~200 GB with HNSW |
| Tokens per query | 1K prompt + 3K chunks + 1K history | ~5K input, ~400 output |

The insight: QPS is tiny, but each request holds a connection for ~8 seconds and costs real money. So the hard parts are **isolation, streaming concurrency and cost** — not raw throughput.

## Architecture

```mermaid
flowchart TD
  subgraph Client["Tenant users"]
    UI["React apps on shared design system"]
  end
  subgraph Platform["Platform VPC"]
    GW["API gateway: auth, tenant, rate limit"]
    OR["RAG orchestrator: build prompt, stream answer"]
    PR["Prompt registry: versions, canary"]
    RC["Redis: cache, budgets"]
    RT["Hybrid retriever: BM25, pgvector, ACL filter"]
    RR["Reranker: keep best 6 chunks"]
    LG["LLM gateway: routing, fallback, metering"]
    IW["Ingestion workers: parse, redact, chunk, embed"]
    AN["Usage events to ClickHouse"]
  end
  subgraph Ext["External LLM providers"]
    PV["LLM APIs: Claude, OpenAI, Bedrock"]
  end
  UI --> GW --> OR
  OR --> PR
  OR --> RC
  OR --> RT --> RR
  OR --> LG --> PV
  LG -.-> AN
  IW --> RT
```

## Request flow

```mermaid
sequenceDiagram
  participant U as User UI
  participant GW as Gateway
  participant OR as Orchestrator
  participant PR as Prompt registry
  participant RT as Retriever
  participant LG as LLM gateway
  participant AN as Analytics
  U->>GW: question plus JWT
  GW->>GW: resolve tenant, check rate limit and budget
  GW->>OR: question, tenant id, user groups
  OR->>PR: active prompt version (canary bucket)
  OR->>RT: BM25 plus vector, filtered by tenant and ACL
  RT-->>OR: top 6 chunks after RRF and rerank
  OR->>LG: prompt, chunks, model tier
  LG-->>U: streamed tokens with citation markers (SSE)
  LG-)AN: usage event (tokens, cost, prompt version)
```

## Deep dive 1 — Tenant isolation

The golden rule: **filter inside the search query, never after it.** If you fetch top 20 and then drop other tenants' chunks, one bug leaks data. Put `tenant_id` and ACL groups in the `WHERE` clause itself.

```mermaid
flowchart LR
  A["Question plus JWT"] --> B["Gateway reads tenant and groups"]
  B --> C["Search with tenant and ACL filter inside the query"]
  C --> D["Only allowed chunks"]
  D --> E["LLM never sees other tenants"]
```

| Tier | How | When |
|---|---|---|
| Shared table | `tenant_id` column + Postgres Row-Level Security | Most tenants; cheapest |
| Partition per tenant | List partition or separate HNSW index | Big tenants; also fixes filtered-search recall |
| Dedicated store | Own database or vector collection, own KMS key | Regulated tenants, residency demands |

**Gotcha with pgvector:** HNSW finds nearest neighbours first, then applies the filter, so a small tenant can get only 2 of the 6 results it asked for. Fix with iterative index scans (`hnsw.iterative_scan`, pgvector 0.8+) or a partition per large tenant *(as of Dec 2026)*.

**Caches leak too.** Every cache key includes `tenant_id` plus a hash of the user's ACL groups. Erasure requests purge chunks, vectors and cache entries together.

## Deep dive 2 — Retrieval quality, in short

Naive "split every 500 tokens and embed" fails on tables, code and error codes. What we do (theory in [RAG End-to-End](../04-month3-theory-and-applied-ai/01-applied-ai-rag-multi-agent.md)):

- **Structure-aware chunks** by headings and tables; **parent-child**: search small chunks, send the parent section to the LLM.
- **Hybrid search:** BM25 keyword catches exact codes like `ERR_UPI_504`; vectors catch meaning. Merge with RRF (Reciprocal Rank Fusion, `k = 60`).
- **Rerank** the top ~40 down to 6 with a cross-encoder; refuse when the best score is low.
- **Embedding upgrades:** new versioned index, backfill, shadow-eval, then flip a read alias.

## Deep dive 3 — Prompt management (the Fuel-ix angle)

Why not keep prompts in code? Business teams want to tune prompts weekly, and a bad prompt must roll back in seconds — not wait for a deploy. Why not free-form editing? Because nobody would know if v7 is worse than v6. So prompts are **versioned config with an eval gate**.

```ts
const PromptVersion = z.object({
  promptId: z.string(),
  version: z.number().int(),
  template: z.string(), // with {{context}} and {{question}} slots
  model: z.enum(["small", "large"]),
  evalScore: z.number().min(0).max(1).optional(),
  status: z.enum(["draft", "canary", "active", "retired"]),
});
```

```mermaid
flowchart LR
  A["Draft"] --> B["Eval on golden set in CI"]
  B -->|"score OK"| C["Canary: 10% of tenants"]
  B -->|"score drops"| A
  C -->|"feedback OK"| D["Active"]
  C -->|"thumbs-down spike"| E["Auto rollback"]
```

Lifecycle: **draft → eval on golden set in CI → canary 10% (hash of tenant) → active**. Rollback = flip `active` back to the old version. Because every usage event carries the prompt version, analytics shows cost and thumbs-up rate **per version** — that is how you prove v8 is better.

## Deep dive 4 — Usage analytics and budgets

Every LLM call emits one event: tenant, user, feature, prompt version, model, input/output/cached tokens, latency, cost. It goes on a queue to ClickHouse **asynchronously** — billing must never slow down the stream.

- **Why ClickHouse, not Postgres?** "Cost by tenant by day for 90 days" scans hundreds of millions of rows; a column store does it in under a second without touching the OLTP database.
- **Budgets at the LLM gateway:** Redis counters per tenant per month. At 80% send an alert; at 100% fall back to the small model or block, as the tenant chose.
- **Per-tenant provider keys:** some enterprises want their own model contract — the gateway stores a provider credential per tenant.

## Deep dive 5 — Shared design system

With an 8-dev team shipping many AI screens (prompt management, usage analytics and more), a **shared design system** (versioned npm package, design tokens as CSS variables, per-tenant theming) keeps them consistent and lets each module ship on its own. The chat UI streams tokens over SSE and renders citations as clickable source chips.

## Failure modes and fixes

| Failure | What you see | Fix |
|---|---|---|
| Cross-tenant cache hit | User sees another tenant's answer | Cache key = tenant + ACL hash; isolation tests in CI |
| Provider outage or 429 | Stalled streams | Gateway fallback to second provider; else show sources only |
| Big upload floods ingestion | Other tenants wait hours | Per-tenant queue concurrency; priority for small docs |
| Prompt regression | Thumbs-down spike | Canary auto-rollback on eval or feedback drop |
| Noisy tenant | Latency for everyone | Per-tenant rate limit and budget at gateway |
| Stale document | Wrong policy quoted | Re-ingest on change webhook; show doc date in citation |

## Evaluation and observability

- **Offline:** a golden set per major tenant — normal, multi-hop, adversarial and **unanswerable** questions. Retrieval: Recall@10, MRR. Generation: faithfulness, answer relevance, refusal accuracy. Gate every prompt, chunking or model change in CI.
- **Online:** thumbs up/down, citation click-through, "I don't know" rate, TTFT p95, cost per answer, guardrail triggers.
- **Tracing:** OpenTelemetry spans for retrieve, rerank and generate with `tenant_id` and prompt version, so one slow tenant or one bad version stands out.

## Cost

Using assumed prices ($3 input / $15 output per 1M tokens for a large model): 5K × $3/1M + 400 × $15/1M ≈ **$0.021 per query**, so 200K queries/day ≈ $4.2K/day if everything hits the large model.

| Lever | Effect (rough) |
|---|---|
| Route ~60% of simple queries to a small model | Blended ≈ $0.01 per query |
| Prompt caching on system prompt and template | Cuts repeated input cost |
| Tighter rerank (6 chunks, not 20) | Fewer input tokens, better answers |
| Exact and semantic cache (tenant-scoped) | Skips the LLM for repeated questions |
| Per-tenant budgets | Spend is predictable and billable |

## Say it in 2 minutes

> "At TELUS I led an 8-developer team on Fuel-ix, an enterprise AI platform. I built the shared design system, the AI usage analytics and RAG prompt management.
>
> The design I'd present: React apps on one design system talk to a gateway that resolves the tenant and checks rate limits and budget. A Node.js orchestrator loads the active prompt version from a registry, runs hybrid retrieval — BM25 plus pgvector — with tenant and ACL filters inside the query, reranks to six chunks, and streams the answer with citations through an LLM gateway that handles routing and fallback.
>
> Three things I'd stress. One, isolation is enforced in the query and in every cache key, with dedicated stores for regulated tenants. Two, prompts are versioned config with an eval gate and canary, so we can prove a new version is better and roll back in seconds. Three, every call emits a usage event to ClickHouse asynchronously, which powers per-tenant cost dashboards and budgets."

## Follow-up traps (the grill, easy to hard)

- *"Why not fine-tune instead of RAG?"* → Facts change daily and need citations and permissions; fine-tuning is for style or format, not fresh facts.
- *"Two users in one tenant have different permissions — won't the semantic cache leak?"* → Key the cache by tenant plus ACL hash, or cache only retrieval, never the final answer.
- *"An EU client wants data to stay in the EU."* → Pin that tenant to an EU region: storage, vectors and an in-region model endpoint.
- *"pgvector at 50M vectors — still OK?"* → Partition by tenant, use `halfvec`, tune `ef_search`; past ~50–100M, move vectors to Qdrant and keep ACLs in Postgres.
- *"How do you prove prompt v2 is better?"* → Golden-set eval in CI, then canary with feedback and cost per version from analytics.
