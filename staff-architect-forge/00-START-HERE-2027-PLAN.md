# 6-Month Interview Readiness Plan

> **Tracking:** `Version: v3.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`

**Why this plan matters:** 26 weeks, one chapter or drill at a time, in the order
interviewers will test you. AI agents first, because that is your headline skill.

**Read first (must-know):** Day 1, Daily routine, Monthly gates, When to apply ·
**Skip if short on time:** jump straight to the 6-week fast track at the end.

---

## The plan in one picture

The idea is simple. Build your strongest story first (AI agents and RAG), then
the backend depth they will probe, then design, then polish and mocks.

```mermaid
flowchart TD
  D1["Day 1: Must-Know First chapter"] --> M1["Month 1: AI foundations, RAG, JS and Node refresh"]
  M1 --> M2["Month 2: AI agents, multi-agent, MCP and A2A, LLMOps"]
  M2 --> M3["Month 3: Microservices, databases, AWS and K8s"]
  M3 --> M4["Month 4: System design and BFSI agentic"]
  M4 --> M5["Month 5: Frontend, coding, leadership and STAR"]
  M5 --> M6["Month 6: Mocks, company prep, final revision"]
  M4 --> AP["Start applying from Week 15"]
  AP --> M6
```

**Time split:** AI ~40% · microservices, backend, cloud ~30% · frontend ~15% · leadership ~15%.

---

## Day 1 — start with the must-know list

Before Week 1, read `00-must-know-first.md` once, end to end. It lists the ~40
things you must know cold before any interview, AI first.

Don't try to master it on Day 1. Tick what you can already explain and circle
what you can't — the circled items are your Month 1–2 targets. You'll read the
same chapter again in the final week (Week 26).

---

## Chapter key (short names used below)

Folders: `sa/` = `staff-architect-forge/`, `m2/` = `sa/03-month2-lld-react-python-db/`,
`m3/` = `sa/04-month3-theory-and-applied-ai/`, `sd/` = `sa/05-month4-staff-system-design/`,
`m5/` = `sa/06-month5-behavioral-and-mocks/`, `mp/` = `sa/01-market-playbook/`.

| Short name | File |
|---|---|
| Must-Know | `sa/00-must-know-first.md` |
| Rounds · Answer · Client | `mp/00-round1-…` · `mp/04-how-to-answer-…` · `mp/03-tcs-…` |
| AI Basics | `m3/00-ai-foundations-plain-english.md` |
| RAG | `m3/01-applied-ai-rag-multi-agent.md` |
| Agents | `m3/05-ai-agents-fundamentals-and-design.md` |
| Multi-Agent | `m3/08-multi-agent-systems-mcp-a2a-frameworks.md` |
| LLMOps | `m3/06-llmops-evals-observability-security.md` |
| BFSI Agentic | `m3/07-agentic-ai-bfsi-and-leadership.md` |
| AI Incidents | `m3/04-real-world-scenarios-2025-2027.md` |
| Microservices | `m3/03-backend-nodejs-aws-k8s.md` |
| Node · DB | `nodejs/01-…` · `m2/05-db-mongo-postgres-coding-drills.md` |
| AWS · K8s | `aws/01-aws-saa-…` · `aws/02-kubernetes-eks-…` |
| JS · React · Next | `JS/01-…` · `react/01-…` · `react/02-…` |
| FE Arch · UI Drills | `m3/02-frontend-…` · `m2/03-react-ui-coding-drills.md` |
| SD Framework · SD nn | `system-design/README.md` · `sd/nn-*.md` |
| STAR · Q-Bank | `m5/01-star-…` · `mp/02-complete-skill-question-bank-…` |
| Checklist · Mock Log | `m5/02-master-2027-checklist.md` · `m5/03-mock-…` |

**SD 11 (agentic BFSI design):**
[05-month4-staff-system-design/11-agentic-loan-kyc-automation-bfsi.md](./05-month4-staff-system-design/11-agentic-loan-kyc-automation-bfsi.md)

**Drill scripts** (run with `npm run <name>`): `test:js-core`, `test:node-core`, `test:m1-js`,
`test:m1-ts`, `test:m1-dsa-basic`, `test:m1-dsa-adv`, `test:m2-lld`, `test:m2-india`,
`test:m2-ai-js`, `test:m2-py`, and the bundles `test:month1`, `test:month2`.

---

## Daily routine (working professional)

Think of it like a gym routine — short and regular beats long and random.

```mermaid
flowchart LR
  A["Recall yesterday"] --> B["Learn one concept"] --> C["Say answers aloud"] --> D["Code one drill"] --> E["Log one weak spot"]
```

| Slot | Weekday (~90 min) | Weekend (~3 hrs, one block) |
|---|---|---|
| Warm-up | 10 min: recall yesterday's 3 answers aloud | 15 min: week's notes |
| Learn | 40 min: one concept (Part A) from the week's chapter | 60 min: finish the week's chapter |
| Say it | 15 min: 2–3 Part B answers aloud, phone timer | 30 min: record one answer, replay |
| Do | 20 min: one drill function from blank, then run tests | 60 min: timed design or machine coding |
| Log | 5 min: one line in Mock Log — what was weak | 15 min: tick gate items, plan next week |

**Rules that keep it working:**
- Code from blank, then run the script — reading solutions isn't practice. Say answers aloud.
- Miss a day? Don't double up. Just continue. Miss a week? Drop one ★☆☆ topic.
- Mark progress with `make read FILE=<path>` so the PDF shows what is done.

> **Fun fact:** in 1885 Hermann Ebbinghaus measured how fast we forget — the
> "forgetting curve". The 10-minute morning recall is there to beat exactly that.

---

## Month 1 (Weeks 1–4) — AI foundations, RAG, JS/Node refresh

**Goal:** explain LLMs and RAG end to end in your own words, with your Fuel-ix
and ADEPT examples, and get your JS hands warm again.

| Week | Read | Drill (code from blank) | Output |
|---|---|---|---|
| 1 | Must-Know, AI Basics (tokens, embeddings, context) | `test:js-core` (polyfills, event loop) | 1-page LLM cheat-sheet |
| 2 | RAG Part A (chunk, embed, hybrid search, rerank) | `test:m2-ai-js`: chunk, cosine, RRF | Draw RAG flow in 3 min |
| 3 | RAG Part B, Node internals | `test:m2-ai-js`: tenant search; `test:node-core` | Say 10 RAG answers aloud |
| 4 | Rounds + Answer chapters (know the target) | `test:m1-js` (pool, retry, debounce, LRU, TTL cache), `test:m1-ts` | Fuel-ix story draft |

> **Fun fact:** the word "RAG" (Retrieval-Augmented Generation) comes from a 2020
> research paper by Lewis and colleagues at Facebook AI. The idea is only a few years old.

**Month 1 exit gate (all must be true):**
- [ ] Explain the RAG pipeline (ingest → retrieve → rerank → generate → evaluate) in 5 min, no notes.
- [ ] Explain RRF (Reciprocal Rank Fusion) and why hybrid beats pure vector search, in 60 sec.
- [ ] Answer 8 of 10 random ★★★ AI items from Must-Know without looking.
- [ ] `npm run test:month1` green after writing at least 6 functions from blank.

---

## Month 2 (Weeks 5–9) — AI agents & multi-agent (deepest month)

**Goal:** this is your headline. By the end you should design an agent system
like ADEPT on a whiteboard and defend every choice — loop, tools, memory,
guardrails, evals, cost. Five weeks, because this is where offers are won.

| Week | Read | Drill / build | Output |
|---|---|---|---|
| 5 | Agents: agent vs workflow vs RPA, agent loop, ReAct, plan-execute | `test:m2-ai-js`: `BoundedAgentOrchestrator` | Agent loop diagram from memory |
| 6 | Agents: tools + Zod, memory, LangGraph.js state, HITL | `validateLogQueryArgs`; build a small LangGraph.js agent | Tool-schema checklist |
| 7 | Multi-Agent: supervisor, pipeline, fan-out, handoff, frameworks | `test:m2-india`: `runSubAgentsWithFallback` | Pattern choice table |
| 8 | Multi-Agent: MCP and A2A; LLMOps: evals, traces, guardrails | Tiny MCP server in Node; `createSSEParser` | MCP vs A2A in 2 min |
| 9 | LLMOps: security, access control, cost; AI Incidents | `test:m2-py` (Python bridge, read-only) | AI mock #1 |

The LangGraph.js agent and MCP server are small scratch projects outside this
repo (~150 lines each) — so you can honestly say you *built* it recently.

> **Fun fact:** the ReAct pattern (reason, then act with a tool) was published in
> 2022, and Anthropic released MCP (Model Context Protocol) in November 2024.
> Most of what you study this month is younger than your current laptop.

> **Real interview moment:** candidates for AI lead roles often report that the
> interviewer picks the word "multi-agent" from the resume and asks, "Why not one
> agent with more tools?" The usual follow-up: "What stops it looping forever?"

**Month 2 exit gate:**
- [ ] Design an ADEPT-style multi-agent triage system in 30 min with guardrails, evals and cost.
- [ ] Answer "Do we even need an agent here?" with a clear workflow-vs-agent rule.
- [ ] Explain MCP vs A2A, and LangGraph vs CrewAI vs Microsoft Agent Framework, in 2 min each.
- [ ] AI mock #1 ≥ 7/10 (log it in Mock Log). `npm run test:month2` green.

---

## Month 3 (Weeks 10–13) — Microservices, databases, AWS & K8s

**Goal:** Indian loops love a dedicated microservices round. Cover basics
("what is a microservice") up to saga, outbox and idempotency — plus SQL.

| Week | Read | Drill | Output |
|---|---|---|---|
| 10 | Microservices: basics → gateway, saga, outbox, circuit breaker | `test:m2-india`: `IdempotentExecutor`, `KeyedTaskQueue` | 15 answers aloud |
| 11 | DB: Postgres indexes, keyset paging, Mongo, Redis, RabbitMQ vs Kafka | `paginateCursor`, `MessageBroker` (DLQ); 5 SQL queries by hand | SQL sheet (joins, window) |
| 12 | AWS: VPC, IAM, Lambda vs ECS vs EKS, cost, DR | `test:node-core`: `GracefulShutdownManager` | 3-tier VPC in 5 min |
| 13 | K8s: probes, HPA, NetworkPolicy, IRSA | `test:m1-js`: `CircuitBreaker`, `TokenBucketLimiter`, `SlidingWindowRateLimiter` | Microservices mock #2 |

> **Real interview moment:** in Indian service and GCC loops, the microservices
> round often starts basic — "monolith vs microservices?" — and within ten minutes
> reaches "how do you keep data consistent across two services without 2PC?"
> (Saga + outbox). Prepare the whole ladder, not just the top.

**Month 3 exit gate:**
- [ ] Answer 15 random ★★★ microservices questions aloud, each under 90 sec.
- [ ] Draw a 3-tier AWS VPC (public, app, DB subnets) from memory in 5 min.
- [ ] Write a join + group-by + window-function SQL query in 20 min total.
- [ ] Microservices mock #2 ≥ 7.5/10. Resume and LinkedIn updated (needed for Week 15).

---

## Month 4 (Weeks 14–17) — System design (AI anchors first) + BFSI agentic

**Goal:** run the 45-minute framework on your own projects first, then classics.
Every design gets two diagrams: architecture + request flow.

| Week | Read | Timed practice (45 min each) | Output |
|---|---|---|---|
| 14 | SD Framework, SD 01 Fuel-ix RAG, SD 02 ADEPT agents | Both anchors, whiteboard | Two clean diagrams each |
| 15 | BFSI Agentic, SD 11 loan/KYC agentic automation, SD 03 Alkami K8s | SD 11 + SD 03 | First 10 applications |
| 16 | SD 05 rate limiter, SD 06 payment ledger, SD 08 notifications | Any two, random pick | Design mock #3 |
| 17 | SD 09 webhooks/scheduler, SD 10 hybrid search; Client chapter | One classic + one client case | RFP / estimation script |

**Month 4 exit gate:**
- [ ] Each AI anchor (SD 01, 02, 11) done in 45 min with both diagrams, cost and failure modes.
- [ ] Explain agent vs RPA for a BFSI process (e.g. KYC) in 2 min.
- [ ] Design mock #3 ≥ 8/10.
- [ ] At least 10 applications out; 2+ recruiter calls booked.

> **Real interview moment:** remote design rounds are usually drawn live on a
> shared whiteboard tool. Candidates often say the time ran out before they
> reached failures and cost — so practise with a visible timer, every time.

---

## When to start applying (by Month 4)

In short: **start in Week 15, not after Month 6.** Indian loops take 3–6 weeks,
and notice periods are often 60–90 days, so an offer in Month 6 means a join
date months later.

```mermaid
flowchart LR
  A["Weeks 1-14: build depth"] --> B["Week 15: first applications"] --> C["Weeks 15-18: warm-up loops"] --> D["Weeks 19-24: target loops"] --> E["Week 26: offers and notice"]
```

| Phase | Weeks | Who to apply to |
|---|---|---|
| Warm-up | 15–18 | 5–10 roles you'd accept but aren't your top choice — real practice |
| Main | 19–24 | Target list: AI consultancies, digital-engineering firms, BFSI GCCs |
| Abroad | 20+ | Dubai/UAE, EU, US remote — only after 2 Indian loops reach final rounds |

Before Week 15: resume tuned to the reference JD, LinkedIn headline matches your
target role, and the 60-second intro rehearsed (see Answer chapter).

---

## Month 5 (Weeks 18–22) — Frontend, coding, leadership & STAR

**Goal:** close the frontend and coding gaps without losing AI sharpness, and
make your leadership stories crisp. Keep one AI answer aloud daily as revision.

| Week | Read | Drill | Output |
|---|---|---|---|
| 18 | JS core, React core | `test:js-core`, `test:m1-js`: `EventEmitter`, `throttle` | 15 FE answers aloud |
| 19 | Next.js + MFE, FE Arch | UI Drills 1–3 and 9 (search, streaming chat, MFE boundary, masked card input) | One drill, 45 min |
| 20 | Machine coding patterns | `test:m2-lld`: Splitwise, NotificationService; `BatchTransformStream` | 90-min timed build |
| 21 | Coding Matrix (PRD book), ★★★ DSA only (level order, LCA, islands, topo sort, intervals) | `test:m1-dsa-basic`, `test:m1-dsa-adv` | 2 problems in 45 min |
| 22 | STAR, BFSI Agentic (AD questions), Answer chapter | 8 stories, 2 min each, recorded | Behavioural mock #4 |

**Month 5 exit gate:**
- [ ] One machine-coding problem in 90 min, working, with at least 3 tests.
- [ ] Two practical JS problems in 45 min, talking while coding.
- [ ] 8 STAR stories, each ≤ 2 min, every number taken from your real resume.
- [ ] Behavioural / leadership mock #4 ≥ 8/10.

> **Fun fact:** "rubber duck debugging" — explaining code line by line to a toy
> duck — comes from the book *The Pragmatic Programmer* (1999). Talking while
> coding in interviews is the same trick, with a human duck.

---

## Month 6 (Weeks 23–26) — Mocks, company prep, final revision

**Goal:** no new topics. Convert knowledge into offers.

| Week | Focus | Output |
|---|---|---|
| 23 | Full mock loop A (coding + AI design + manager); Rounds chapter for each company type | Mock loop ≥ 8/10 |
| 24 | Full mock loop B; Client chapter; region notes for Dubai/EU/US | Salary and notice answers ready |
| 25 | Q-Bank: every ★★★ answered aloud; fix the weakest 10 from Mock Log | Weak-list empty |
| 26 | **Must-Know again, cover to cover**; Checklist; rest before interviews | Interview-day kit ready |

**Month 6 exit gate:**
- [ ] 3 full mock loops, average ≥ 8/10, no single round below 7.
- [ ] Every ★★★ in Q-Bank answered aloud at least once in Month 6.
- [ ] Must-Know: explain every item without notes.
- [ ] 3+ live interview loops in progress.

---

## How to run a mock (and score it)

- Use a friend, a peer, or the `staff-ai-interview-coach` skill. Score 1–10 on
  structure, depth, tradeoffs, communication and the "my project" link.
- Log each mock in Mock Log with one thing to fix. Below 7? Repeat that month's
  weakest week before moving on.

---

## If you only have 6 weeks (fast track)

You'll need ~2 hrs on weekdays and ~4 hrs on weekends. Read only ★★★ items.
Skip: Python bridge, DSA advanced, MFE deep dive, SD 04/07, all ★☆☆ questions.

| Week | Read (★★★ only) | Drill / practice |
|---|---|---|
| 1 | Must-Know, AI Basics, RAG | `test:m2-ai-js`; RAG flow in 3 min |
| 2 | Agents, Multi-Agent (MCP, A2A, patterns) | `BoundedAgentOrchestrator`, `runSubAgentsWithFallback` |
| 3 | LLMOps, BFSI Agentic; SD 01, SD 02, SD 11 | Two 45-min AI designs; start applying |
| 4 | Microservices, DB, AWS | `test:m2-india`, SQL by hand; SD 05, SD 06 |
| 5 | JS core, React core; STAR (6 stories); Answer chapter | `test:js-core`, `test:m1-js`, React machine-coding Q6 |
| 6 | Q-Bank ★★★ sweep; Must-Know again; Checklist | 2 full mock loops ≥ 8/10 |
