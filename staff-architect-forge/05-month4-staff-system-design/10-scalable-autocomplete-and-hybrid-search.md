# System Design 10 — Autocomplete (Typeahead) & Hybrid Search

> **Tracking:** `Version: v2.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`

`★★★ Must-know` · `Asked ~78/100 (est.)` · `India: Mid-product · Service · GCC · AI-consult` · `Also: Dubai · EU · US`

**The prompt (as asked):** *"Design the search box for a food or shopping app. Show suggestions as the user types, then good results when they press Enter."*

> **Real interview moment:** Food, e-commerce and travel product loops ask "design typeahead". AI-consulting and GCC panels now add: "How would you add semantic search on top?" That is where hybrid BM25 + vector + RRF earns you extra points (Deep dive 4).

**Theory lives elsewhere:** BM25, embeddings and RRF → [RAG End-to-End](../04-month3-theory-and-applied-ai/01-applied-ai-rag-multi-agent.md).

## Picture it

Open Swiggy and type "bir". Before you finish, you see "Biryani", "Biryani Blues",
"Behrouz Biryani". That is **autocomplete** — a fast guess from the prefix. Now type "something spicy for a cold night" and press Enter. No dish has that name, but
you want soup. That is **search** — it must understand meaning. Two problems, two tools.

## Requirements

**Functional:**

- Top 5–10 suggestions per keystroke, ranked by popularity, freshness and city.
- Handle typos and Hinglish spellings ("panner", "panir" → "paneer").
- Trending queries show up within ~15 minutes; block offensive suggestions.
- On Enter: full search with filters (veg, rating, open now) over dishes and restaurants.

**Non-functional:**

- Suggestions **< 50 ms p95** end to end (server ~10–20 ms); search **< 300 ms p95**.
- 10M items indexed. If suggest is down, the search box must still work.

## Back-of-envelope (interview assumptions)

| Item | Assumption | Result |
| --- | --- | --- |
| Searches | 10M DAU x 5 searches | 50M/day, ~600/s avg, ~3K/s peak |
| Suggest calls | ~4 per search after debounce | 200M/day, ~2.3K/s avg, ~12K/s peak |
| Distinct queries kept | Top 5M per city set | Trie ~2–4 GB in memory (rough) |
| Search catalog | 10M dishes and restaurants | 768-dim float32 = 3 KB each, ~30 GB vectors |

12K/s from memory is easy. The real work is **ranking quality and keeping data fresh**.

## Architecture

```mermaid
flowchart TD
  UI["App or browser: debounce, cancel stale calls"]
  subgraph Online["Online path - milliseconds"]
    CDN["CDN or Redis: cache short prefixes"] --> SUG["Suggest service: trie in memory"]
    SRCH["Search API: Node.js"] --> OS["OpenSearch: BM25 keyword index"]
    SRCH --> VEC["Vector index, HNSW: pgvector or Qdrant"]
    SRCH --> RR["RRF fusion plus reranker"]
  end
  subgraph Offline["Offline pipeline - every 15-60 min"]
    LOGS["Query and click logs"] --> MQ["RabbitMQ, or Kafka at big scale"]
    MQ --> AGG["Aggregator: Node batch or Spark, decayed counts"] --> S3["S3: trie snapshot per city"]
  end
  UI --> CDN
  UI --> SRCH
  S3 --> SUG
```

## Request flow

```mermaid
sequenceDiagram
  participant U as User
  participant C as Client
  participant S as Suggest Service
  participant A as Search API
  participant O as OpenSearch
  participant V as Vector Index
  U->>C: Types b, i, r
  C->>C: Wait 150 ms, cancel older request
  C->>S: GET /suggest?q=bir and city=delhi
  S-->>C: Top 8 from trie node, about 2 ms
  U->>C: Presses Enter on spicy soup
  C->>A: GET /search?q=spicy soup
  par run both in parallel
    A->>O: BM25 top 50
    A->>V: Embedding k-NN top 50
  end
  A->>A: RRF fuse, rerank top 30, filter
  A-->>C: Top 10 results
```

## Deep dive 1 — Trie vs search index for suggestions

| Option | How | Good | Weak spot |
| --- | --- | --- | --- |
| Trie with top-K per node | Walk prefix, read stored list | ~1–2 ms, full control | Build and ship yourself |
| OpenSearch completion / edge n-grams | Index prefixes | No custom code | More latency, less ranking control |
| Redis sorted set per prefix | `ZREVRANGE prefix:bir 0 9` | Simple, shared | Memory grows with prefixes |

**My pick: trie with top-K stored at each node.** Without it, you must walk the whole
subtree under "b" at query time. With it, lookup is just `O(prefix length)`.

```mermaid
flowchart TD
  R["root"] --> B["b: Biryani, Burger, Butter Chicken"]
  B --> BI["bi: Biryani, Biryani Blues, Bisi Bele Bath"]
  B --> BU["bu: Burger, Butter Chicken, Bun Samosa"]
  BI --> BIR["bir: Biryani, Biryani Blues, Behrouz Biryani"]
```

```js
function suggest(root, prefix) {
  let node = root;
  for (const ch of prefix.toLowerCase()) {
    node = node.children.get(ch);
    if (!node) return [];          // fall back to fuzzy search if needed
  }
  return node.topK;                // precomputed at build time, e.g. 10 items
}
```

- Insert every **word start** of a name, so "Behrouz Biryani" also shows under "bir".
- Rebuild **offline** every 15–60 min from logs; snapshot to S3; pods hot-swap it.
- **Shard by city or language**, not by alphabet — "s" alone is huge and makes hot shards.

## Deep dive 2 — Ranking and freshness

- Score = popularity with **time decay** (`count x 0.5^(age / 7 days)`), so old hits fade.
- Mix in **city** (Delhi wants chole bhature) and light **personal** history at the client.
- Trending: a 15-minute window counter in Redis is merged on top of the trie, so
  "World Cup final snacks" shows up fast without a rebuild.

## Deep dive 3 — Typos and Hinglish

- On suggest: if the exact prefix has no node, try **edit distance 1** variants (cheap for
  short prefixes) or fall back to an OpenSearch fuzzy query.
- Build a **spelling map from logs**: users who typed "panner" and then clicked "paneer".
- On search: OpenSearch `fuzziness: AUTO`, plus synonyms ("cold drink" → "soft drinks").
- Vector search also helps — "panir tikka" and "paneer tikka" embed close together.

## Deep dive 4 — Hybrid search with RRF

Keyword search (BM25 — a classic term-matching score) is great for exact names, SKUs,
brands and error codes. Vector search (HNSW — a fast nearest-neighbour graph index) is great for meaning. Each misses what the other catches, so run both in parallel and **fuse** the lists with RRF (Reciprocal Rank Fusion).

`RRF score = sum of 1 / (k + rank)` over each list, with `k = 60` as the usual default.

| Item | BM25 rank | Vector rank | RRF score |
| --- | --- | --- | --- |
| Hot and sour soup | 1 | 5 | 1/61 + 1/65 = 0.0318 |
| Manchow soup | 8 | 1 | 1/68 + 1/61 = 0.0311 |
| Spicy fries | 3 | — | 1/63 = 0.0159 |

RRF uses only ranks, so we never have to normalise BM25 and cosine scores to one scale.

> **Fun fact:** RRF comes from a 2009 SIGIR paper by Cormack, Clarke and Büttcher. The
> `k = 60` everyone copies today is the value that paper used.

After fusion, a cross-encoder reranker turns the top 30 into the final top 10. I have used this same BM25 + vector + RRF pattern for RAG retrieval.

## Deep dive 5 — Client side matters too

- **Debounce** 150–250 ms; **cancel** old requests with `AbortController`, else a slow
  response for "bi" can overwrite the newer "bir" list.
- Cache prefix results in memory for the session (a small client-side trie works too).
- Accessible combobox: arrow keys, `aria-activedescendant`, highlight the matched part.

## Failure modes and fixes

| What breaks | Effect | Fix |
| --- | --- | --- |
| Out-of-order responses | Wrong list shown | `AbortController` plus request sequence id |
| Bad trie build | Junk suggestions | Validate snapshot, keep last good one, rollback |
| Hot shard on popular prefix | Slow suggestions | Shard by city, replicas, CDN for short prefixes |
| Vector index slow | Search p95 breached | Timeout, return BM25-only results |
| Offensive or spam queries | Brand damage | Blocklist plus moderation before indexing |

## Say it in 2 minutes

> "I'd treat autocomplete and search as two systems. For suggestions, the client debounces
> and cancels stale calls. The suggest service keeps a trie in memory, sharded by city,
> with the top 10 completions stored on each node — so a lookup is just walking the prefix,
> about a millisecond. The trie is built offline from query logs with time-decayed counts,
> saved to S3 and hot-swapped; a small Redis window adds trending queries quickly.
>
> On Enter, the search API runs BM25 in OpenSearch and vector k-NN in parallel, fuses them
> with Reciprocal Rank Fusion, and reranks the top 30. BM25 catches exact names; vectors
> catch meaning and Hinglish spellings; if vectors are slow, I fall back to BM25 only. In
> short: precomputed trie for speed, hybrid retrieval for quality, logs for freshness."

## Follow-up traps (the grill, easy to hard)

- **Basic:** *"Why not `LIKE 'bir%'` in Postgres?"* → Fine for 10K rows; at 12K req/s it
  cannot rank by popularity and it hammers the DB.
- **Why:** *"Why RRF and not a weighted sum of scores?"* → BM25 and cosine scores live on
  different scales; RRF needs only ranks and works without tuning.
- **Why:** *"How do you update the trie live?"* → Never mutate in place; build a new
  snapshot and swap the pointer. Trending comes from a small Redis layer.
- **Scale:** *"IPL final night, traffic 10x?"* → Pods are stateless (snapshot from S3), so
  add replicas; CDN serves 1–2 letter prefixes; client caches what it has seen.
- **Failure:** *"Suggest service is down?"* → Client hides the dropdown; search still works.
  Bad build? Keep the last good snapshot and roll back.
- **Measure:** *"How do you know suggestions are good?"* → Suggestion click-through rate,
  zero-result rate, keystrokes saved, p95 latency; A/B test every ranking change.
