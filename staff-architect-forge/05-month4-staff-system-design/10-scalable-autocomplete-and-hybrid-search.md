# System Design 10 — Scalable Typeahead Autocomplete & Hybrid Search `★★★` `2024–26 · Asked ~78/100 loops`

> **Tracking:** `Version: v1.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`
> **Recency & Weightage:** `Last 2–3 Years Only (2024–2026)` | `★★★` Core (`~70–92/100 loops`) · `★★☆` Frequent (`~40–65/100 loops`) · `★☆☆` Specialist (`~15–35/100 loops`)

> **Asked at:** Amazon, Flipkart, Swiggy, MongoDB, and AI Search SaaS roles.

---

## 1. Requirements & Scale Math
- **Functional:** Instant prefix suggestions (`< 50ms p95`) as user types + full hybrid semantic/lexical search on submit.
- **Scale:** 50M queries/day (~600 QPS avg, 3K QPS peak); 10M indexed entities/docs.

---

## 2. Architecture

```mermaid
flowchart LR
  UI["React Combobox (Debounce 200ms + AbortController + Trie L1)"] --> Edge["CDN / Redis Prefix Cache"]
  Edge --> AutoSvc["Autocomplete Service (In-Memory Top-K Trie Shards)"]
  UI -->|Submit| SearchSvc["Hybrid Search API"]
  SearchSvc --> BM25["OpenSearch / Elasticsearch (BM25)"]
  SearchSvc --> Vec["Qdrant / pgvector (HNSW Dense)"]
  BM25 & Vec --> RRF["RRF Fusion + Cross-Encoder Reranker"]
  ClickLogs["Kafka Query Logs"] --> Agg["Spark/Flink Frequency Aggregator"] --> AutoSvc
```

---

## 3. Core Design Choices & Solutions
1. **Frontend Optimization:**
   - Debounce input (`150–250ms`), cancel stale in-flight requests with `AbortController`, cache prefix results locally for the session, and render accessible ARIA combobox markup.
2. **Backend Trie with Precomputed Top-K:**
   - Store the **top 5–10 weighted suggestions directly on each Trie node** (`O(prefix_len)` lookup — `< 2ms`, zero subtree DFS at query time!).
   - Rebuild/snapshot Trie shards asynchronously every 15–60 min from aggregated click/popularity logs (exponential time-decay so trending queries surface quickly).
   - Shard Tries by prefix range (`a-d`, `e-h`, ...) with replication for HA.
3. **Full Search (Hybrid BM25 + Vector + RRF):**
   - Prefix autocomplete handles fast navigation; on Enter/submit, run **BM25** (exact product SKUs, error codes, names) + **Dense Vector HNSW** (semantic intent) in parallel, fuse with **RRF**, and rerank top 30 -> top 10.
