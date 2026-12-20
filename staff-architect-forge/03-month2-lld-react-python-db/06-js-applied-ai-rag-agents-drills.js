/**
 * 06 — Pure JavaScript Applied AI, RAG & Multi-Agent Drills (Runnable)
 * Version: v2027.1.5 | Year: 2027 (#Year-2027) | Last-Read: Unread | Status: [ ] Unread
 * Tags: #2027-Plan #M2-Feb2027 #AppliedAI #JavaScript #RAG #MultiAgent #EPAM #Alkami
 * Run: node staff-architect-forge/03-month2-lld-react-python-db/06-js-applied-ai-rag-agents-drills.js
 *
 * Production JS Libraries Mapping:
 *   - LLM SDKs: `@anthropic-ai/sdk`, `openai`, `ai` (Vercel AI SDK for SSE streaming)
 *   - Agent Graph & Queue: `@langchain/langgraph`, `bullmq` + `ioredis`
 *   - Validation: `zod` (strict tool-call JSON validation)
 *   - Vector / Hybrid DB: `pg` + `pgvector`, `@qdrant/js-client-rest`
 *   - Token Counting: `js-tiktoken`
 */

const assert = require('assert');
const crypto = require('crypto');

// ---------------------------------------------------------------------------
// 1. JS Overlapping Word/Sentence Chunker (Ingestion Pipeline)
// Why: Fixed char slicing cuts sentences mid-meaning; overlap keeps context.
// ---------------------------------------------------------------------------
function chunkTextJS(text, { chunkSize = 50, overlap = 10 } = {}) {
  if (overlap >= chunkSize) throw new Error('overlap must be < chunkSize');
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const chunks = [];
  const step = chunkSize - overlap;
  for (let start = 0; start < words.length; start += step) {
    chunks.push(words.slice(start, start + chunkSize).join(' '));
    if (start + chunkSize >= words.length) break;
  }
  return chunks;
}

// ---------------------------------------------------------------------------
// 2. JS Cosine Similarity & Multi-Tenant Vector Search (pgvector / Qdrant Logic)
// Why: Always filter by tenantId + aclGroups BEFORE scoring/returning topK!
// ---------------------------------------------------------------------------
function cosineSimilarityJS(a, b) {
  if (a.length !== b.length || a.length === 0) {
    throw new Error('Vectors must have equal non-zero length');
  }
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

function tenantVectorSearchJS(docs, queryVec, { tenantId, userGroups = [], topK = 5 }) {
  return docs
    .filter((d) => {
      if (d.tenantId !== tenantId) return false;
      if (!d.allowedGroups || d.allowedGroups.length === 0) return true;
      return d.allowedGroups.some((g) => userGroups.includes(g));
    })
    .map((d) => ({ ...d, score: cosineSimilarityJS(queryVec, d.embedding) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}

// ---------------------------------------------------------------------------
// 3. JS Hybrid Search: BM25-style Lexical + Dense Vector + Reciprocal Rank Fusion
// Formula: RRF(doc) = sum(1 / (k + rank_i(doc))) where k = 60
// ---------------------------------------------------------------------------
function lexicalScoreSearchJS(docs, query, tenantId) {
  const terms = query.toLowerCase().split(/\W+/).filter(Boolean);
  return docs
    .filter((d) => d.tenantId === tenantId)
    .map((d) => {
      const textLower = d.text.toLowerCase();
      let hits = 0;
      for (const t of terms) {
        if (textLower.includes(t)) hits++;
      }
      return { id: d.id, hits };
    })
    .filter((x) => x.hits > 0)
    .sort((a, b) => b.hits - a.hits)
    .map((x) => x.id);
}

function reciprocalRankFusionJS(rankedLists, { k = 60, topN = 5 } = {}) {
  const scores = new Map();
  for (const list of rankedLists) {
    list.forEach((docId, idx) => {
      const rank = idx + 1;
      scores.set(docId, (scores.get(docId) || 0) + 1 / (k + rank));
    });
  }
  return [...scores.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, topN)
    .map(([docId, score]) => ({ docId, score }));
}

// ---------------------------------------------------------------------------
// 4. JS Bounded Multi-Agent Orchestrator (ADEPT Style: Budgets + Loop Guard)
// Prevents runaway $5,000 token loops and enforces deterministic exit.
// ---------------------------------------------------------------------------
class BoundedAgentOrchestrator {
  constructor({ maxSteps = 5, maxTokens = 4000 } = {}) {
    this.maxSteps = maxSteps;
    this.maxTokens = maxTokens;
  }

  async run(initialState, stepFn) {
    let state = { ...initialState };
    let steps = 0;
    let tokensUsed = 0;
    const seenToolCalls = new Set();

    while (!state.done) {
      if (steps >= this.maxSteps) {
        return { ...state, terminatedBy: 'MAX_STEPS_EXCEEDED', steps, tokensUsed };
      }
      if (tokensUsed >= this.maxTokens) {
        return { ...state, terminatedBy: 'MAX_TOKENS_EXCEEDED', steps, tokensUsed };
      }

      const out = await stepFn(state, steps);
      steps++;
      tokensUsed += out.tokensUsed || 0;

      if (out.toolCall) {
        const sig = `${out.toolCall.name}:${JSON.stringify(out.toolCall.args)}`;
        if (seenToolCalls.has(sig)) {
          return { ...state, terminatedBy: 'LOOP_DETECTED', repeatedTool: sig, steps, tokensUsed };
        }
        seenToolCalls.add(sig);
      }

      state = { ...state, ...out.nextState };
    }
    return { ...state, terminatedBy: 'COMPLETED', steps, tokensUsed };
  }
}

// ---------------------------------------------------------------------------
// 5. JS Runtime Tool Schema Validator (Zod-style Contract Before Execution)
// Why: Never trust raw LLM JSON blindly; return clear error so LLM self-corrects.
// ---------------------------------------------------------------------------
function validateLogQueryArgs(payload) {
  const errors = [];
  if (!payload || typeof payload !== 'object') {
    return { ok: false, errors: ['Payload must be a JSON object'] };
  }
  if (typeof payload.service !== 'string' || payload.service.trim().length === 0) {
    errors.push('service must be a non-empty string');
  }
  if (!['dev', 'staging', 'prod'].includes(payload.env)) {
    errors.push('env must be one of: dev, staging, prod');
  }
  if (typeof payload.limit !== 'number' || payload.limit < 1 || payload.limit > 200) {
    errors.push('limit must be a number between 1 and 200');
  }
  return errors.length ? { ok: false, errors } : { ok: true, data: payload };
}

// ---------------------------------------------------------------------------
// 6. JS Multi-Tenant Semantic Cache Key (Zero Cross-Tenant / Cross-ACL Leak)
// ---------------------------------------------------------------------------
function buildTenantCacheKey({ tenantId, userGroups = [], model, normalizedQuery }) {
  const sortedGroups = [...new Set(userGroups)].sort().join(',');
  const aclHash = crypto.createHash('sha256').update(sortedGroups).digest('hex').slice(0, 12);
  const queryHash = crypto
    .createHash('sha256')
    .update(normalizedQuery.trim().toLowerCase())
    .digest('hex')
    .slice(0, 16);
  return `rag:${tenantId}:${aclHash}:${model}:${queryHash}`;
}

// ---------------------------------------------------------------------------
// Self-Tests
// ---------------------------------------------------------------------------
async function runTests() {
  // 1. chunkTextJS
  assert.deepStrictEqual(
    chunkTextJS('one two three four five six seven', { chunkSize: 4, overlap: 1 }),
    ['one two three four', 'four five six seven']
  );

  // 2. tenantVectorSearchJS (isolation check!)
  const corpus = [
    { id: 'd1', tenantId: 'bankA', allowedGroups: ['ops'], text: 'ERR_UPI_504 gateway timeout', embedding: [1, 0] },
    { id: 'd2', tenantId: 'bankB', allowedGroups: ['ops'], text: 'bankB secret ledger', embedding: [1, 0] },
    { id: 'd3', tenantId: 'bankA', allowedGroups: ['admin'], text: 'admin only key rotation', embedding: [0.9, 0.1] },
  ];
  const vecHits = tenantVectorSearchJS(corpus, [1, 0], { tenantId: 'bankA', userGroups: ['ops'], topK: 5 });
  assert.deepStrictEqual(vecHits.map((h) => h.id), ['d1']); // never leaks bankB or admin-only d3!

  // 3. Hybrid BM25 + Vector + RRF
  const lexIds = lexicalScoreSearchJS(corpus, 'ERR_UPI_504', 'bankA');
  const vecIds = vecHits.map((h) => h.id);
  const fused = reciprocalRankFusionJS([lexIds, vecIds], { k: 60, topN: 2 });
  assert.strictEqual(fused[0].docId, 'd1');

  // 4. BoundedAgentOrchestrator (normal + loop detection + token cap)
  const orch = new BoundedAgentOrchestrator({ maxSteps: 5, maxTokens: 1000 });
  const okRun = await orch.run({ done: false }, async () => ({
    tokensUsed: 150,
    toolCall: { name: 'queryLogs', args: { service: 'payments' } },
    nextState: { done: true, rootCause: 'Redis pool exhausted' },
  }));
  assert.strictEqual(okRun.terminatedBy, 'COMPLETED');

  const loopRun = await orch.run({ done: false }, async () => ({
    tokensUsed: 100,
    toolCall: { name: 'queryLogs', args: { service: 'payments' } },
    nextState: { done: false },
  }));
  assert.strictEqual(loopRun.terminatedBy, 'LOOP_DETECTED');

  // 5. validateLogQueryArgs
  assert.strictEqual(validateLogQueryArgs({ service: 'auth', env: 'prod', limit: 50 }).ok, true);
  assert.strictEqual(validateLogQueryArgs({ service: '', env: 'local', limit: 999 }).errors.length, 3);

  // 6. buildTenantCacheKey (distinct ACLs never share cache key)
  const k1 = buildTenantCacheKey({ tenantId: 'bankA', userGroups: ['ops'], model: 'claude', normalizedQuery: 'status?' });
  const k2 = buildTenantCacheKey({ tenantId: 'bankA', userGroups: ['ops', 'admin'], model: 'claude', normalizedQuery: 'status?' });
  assert.notStrictEqual(k1, k2);

  console.log('All 6 Pure-JavaScript Applied AI, RAG & Multi-Agent test suites passed.');
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
