# Must-Know First — The Non-Negotiables

> **Tracking:** `Version: v2.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`

- **What this is:** the whole book on a few pages — 7 pictures, 30 concepts, 15 questions, 5 numbers, 5 mistakes. Nothing new; every line links to the chapter that goes deep.
- **Day 1:** read it once and mark every line you cannot explain aloud in 30 seconds. Those marks are your study plan.
- **Night before the interview:** redraw the 7 pictures on blank paper, say the 15 answer hooks aloud, tick the Quick revision table.
- **Badges:** a red **TOP** badge anywhere in the book = asked in ~80+ of 100 interviews (est.); amber **MUST** = other must-know.
- **Links are clickable** in the PDF and HTML — tap any **Read** link to jump straight to that concept (C) or question (Q).

---

## 1. The 7 architecture pictures to draw from memory

Design rounds are judged on the first picture you draw. Practise each on paper in under 2 minutes: boxes first, then say what each box *does*, then one tradeoff.

### Picture 1 — RAG pipeline: ingest and query

```mermaid
flowchart TD
  subgraph OFF["Offline ingest"]
    D["Sources: PDFs, wiki, tickets"] --> W["Workers: parse, redact PII, chunk"]
    W --> E["Embed plus tenant and ACL tags"]
  end
  subgraph ON["Online query"]
    U["User question plus JWT"] --> RW["Rewrite plus tenant filter"]
    RW --> HS["Hybrid search: BM25 plus vector, RRF"]
    HS --> RR["Reranker: top 30 to top 5"]
    RR --> G["LLM: answer with citations or not found"]
  end
  E --> IX[("Index: pgvector plus keyword")]
  IX --> HS
```

**Say it:** "Two pipelines. Offline, a queue feeds workers that parse, redact PII, chunk by structure, tag tenant and ACL, embed and index. Online, I build the tenant filter from the token, run BM25 and vector search in parallel, fuse with RRF, rerank to 5, and the LLM answers with citations — or says not found."

**Your project:** Fuel-ix — RAG prompt management on an enterprise AI platform; ADEPT — RAG for log triage. · **Read:** [RAG Q2](./04-month3-theory-and-applied-ai/01-applied-ai-rag-multi-agent.md#Q2) · [Fuel-ix design](./05-month4-staff-system-design/01-fuelix-multi-tenant-rag-platform.md)

### Picture 2 — One AI agent: the loop and what guards it

```mermaid
flowchart TD
  T["Task or alert"] --> RT["Agent runtime: runs the loop"]
  RT --> L["LLM: picks next action"]
  L -->|"tool call"| GD["Guardrails: Zod args, policy, budget"]
  GD -->|"safe read"| TL["Tools: APIs, DB, MCP servers"]
  GD -->|"risky write"| H["HITL: human approves"]
  H --> TL
  TL -->|"observe result"| RT
  RT --> M[("Memory: thread state, checkpoints")]
  L -->|"final answer"| OUT["Answer plus audit trail"]
```

**Say it:** "An agent is LLM + tools + a loop. The model picks the next step, but my code validates and runs it, and the result goes back in. It stops on a final answer or when a budget — steps, tokens, time, money — runs out. Writes wait for a human; checkpoints let it pause and resume."

**Your project:** ADEPT — automated log analysis and root-cause triage as a bounded graph with Zod, HITL and OTel. · **Read:** [Agents C2](./04-month3-theory-and-applied-ai/05-ai-agents-fundamentals-and-design.md#C2) · [Agents Q12](./04-month3-theory-and-applied-ai/05-ai-agents-fundamentals-and-design.md#Q12)

### Picture 3 — Multi-agent: supervisor, MCP tools, A2A

```mermaid
flowchart TD
  U["Incident or user request"] --> SUP["Supervisor: plan, route, merge"]
  SUP --> A1["Log agent"]
  SUP --> A2["Deploy agent"]
  SUP --> A3["Knowledge agent: RAG"]
  A1 --> M1["MCP server: logs"]
  A2 --> M2["MCP server: CI-CD history"]
  A3 --> M3["MCP server: runbooks"]
  SUP -->|"A2A task"| EXT["Remote agent: other team or vendor"]
  SUP --> ST[("Shared state plus checkpoints")]
  SUP --> OUT["Merged brief: human approves"]
```

**Say it:** "A supervisor plans, routes to specialists and merges their results. Each specialist reaches its few tools through MCP — vertical, agent to tools. A2A is horizontal — handing a whole task to another agent. I split into agents only when tools or permissions differ: five 95%-reliable hops give only ~77%."

**Your project:** ADEPT — log, deploy and knowledge sources need different tools, so the split was worth it. · **Read:** [Multi-agent C2](./04-month3-theory-and-applied-ai/08-multi-agent-systems-mcp-a2a-frameworks.md#C2) · [MCP vs A2A Q8](./04-month3-theory-and-applied-ai/08-multi-agent-systems-mcp-a2a-frameworks.md#Q8) · [ADEPT design](./05-month4-staff-system-design/02-adept-multi-agent-log-triage.md)

### Picture 4 — LLMOps: evals, tracing and guardrails around an agent in prod

```mermaid
flowchart TD
  U["User request"] --> IG["Input guard: PII mask, injection check"]
  IG --> GW["LLM gateway: auth, budget, model routing"]
  GW --> AG["Agent or RAG app"]
  AG --> OG["Output guard: schema, grounding, policy"]
  OG --> R["Response to user"]
  AG -.-> TR["Tracing: OTel span per step"]
  TR --> DB["Dashboards: cost, p95, errors"]
  TR --> OE["Online evals: sampled, LLM judge"]
  OE -->|"new bad cases"| CI["Offline evals: golden set in CI"]
  CI -->|"gate every release"| AG
```

**Say it:** "In production the agent is the small part. Around it: guards on input and output, a gateway for auth, per-tenant budget and model routing, a trace per step, and two kinds of evals — a golden set that gates every release, and sampled online evals that feed new bad cases back."

**Your project:** ADEPT — OpenTelemetry on each step; Fuel-ix — AI usage analytics per team. · **Read:** [LLMOps chapter](./04-month3-theory-and-applied-ai/06-llmops-evals-observability-security.md) · [Agent evals C14](./04-month3-theory-and-applied-ai/05-ai-agents-fundamentals-and-design.md#C14) · [RAG evals C11](./04-month3-theory-and-applied-ai/01-applied-ai-rag-multi-agent.md#C11) · [Audit trail C14](./04-month3-theory-and-applied-ai/07-agentic-ai-bfsi-and-leadership.md#C14)

### Picture 5 — Microservices reference architecture

```mermaid
flowchart TD
  C["Web and mobile clients"] --> GW["API gateway: auth, rate limit, routing"]
  GW --> OS["Order service"]
  GW --> PS["Payment service: Idempotency-Key"]
  OS --> ODB[("Order DB plus outbox table")]
  PS --> PDB[("Payment DB")]
  OS --> RC[("Redis: cache-aside")]
  ODB -->|"relay publishes"| MQ["Broker: RabbitMQ or Kafka"]
  MQ --> NS["Notification service: idempotent consumer"]
  MQ --> DLQ["DLQ: poison messages"]
  GW -.-> OBS["Observability: logs, metrics, traces"]
```

**Say it:** "Split by business capability; each service owns its database. Sync calls only where the user is waiting; side effects go out as events. Outbox to publish safely, idempotent consumers, a DLQ, timeouts plus circuit breakers on every call, and one trace id end to end."

**Your project:** your real stack — Node.js, Postgres, Redis, RabbitMQ; Cvent Passkey/Pago AWS APIs. · **Read:** [Backend C1](./04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#C1) · [Outbox C7](./04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#C7) · [Saga Q3](./04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#Q3)

### Picture 6 — AWS 3-tier with EKS on a VPC

```mermaid
flowchart TD
  U["Users"] --> CF["CloudFront plus WAF: edge cache, block attacks"]
  subgraph VPC["VPC across 3 AZs"]
    ALB["ALB: public subnets"]
    EKS["EKS pods: private subnets, namespace per env"]
    RDS[("Aurora or RDS: isolated DB subnets")]
    RED[("ElastiCache Redis")]
    NAT["NAT gateway: outbound only"]
    VPE["VPC endpoints: S3, ECR, Bedrock"]
  end
  CF --> ALB
  ALB --> EKS
  EKS --> RDS
  EKS --> RED
  EKS --> NAT
  EKS --> VPE
  EKS --> SM["Secrets Manager plus KMS"]
```

**Say it:** "A VPC across three AZs. Only the ALB and NAT sit in public subnets. Pods in private subnets accept traffic only from the ALB's security group; the DB has no internet route. AWS services via VPC endpoints, secrets from Secrets Manager, pod permissions via IRSA — no static keys."

**Your project:** Alkami SDK Dockerization and K8s ephemeral environments, used daily by 3,000+ FI customers; Cvent — cut cloud deployment cost by 15%. · **Read:** [AWS Q1](../aws/01-aws-saa-and-microservices-qna.md#Q1) · [K8s C3](../aws/02-kubernetes-eks-ephemeral-envs.md#C3) · [Alkami design](./05-month4-staff-system-design/03-alkami-k8s-ephemeral-sandboxes.md)

### Picture 7 — Next.js frontend architecture

```mermaid
flowchart TD
  B["Browser: shell plus Client Components"] --> CDN["CDN: JS, CSS, SSG and ISR pages"]
  CDN --> PX["Proxy or middleware: auth check, locale"]
  PX --> RSC["Next.js server: RSC fetch, SSR, stream with Suspense"]
  RSC --> CA[("Data cache: tagged, revalidate")]
  RSC --> BFF["BFF: Route Handlers, Server Actions"]
  B -->|"SSE for AI chat"| BFF
  BFF --> API["Node APIs and AI services"]
  MFE["Remote MFEs: Module Federation"] -.-> B
```

**Say it:** "Server Components fetch data on the server and ship no JS; only interactive leaves are Client Components. The CDN serves static and ISR pages; per-user parts stream with Suspense. A BFF — Route Handlers or Server Actions — keeps tokens off the browser and shapes data; AI answers stream over SSE."

**Your project:** TELUS 70+ language translation platform on Next.js + Node.js; Fuel-ix shared UI design system. · **Read:** [Next.js C1](../react/02-nextjs-rsc-and-microfrontends.md#C1) · [Frontend chapter](./04-month3-theory-and-applied-ai/02-frontend-react-nextjs-mfe.md)

---

## 2. Top 30 concepts in one line each

### AI and agents (13)

| Concept | One line in plain English | Read |
|---|---|---|
| LLM, tokens, context window | A next-token predictor; it sees only its context window, and you pay per token in and out | [Found. C2](./04-month3-theory-and-applied-ai/00-ai-foundations-plain-english.md#C2) |
| Embeddings | Text turned into a vector; similar meaning lands close together (cosine similarity) | [Found. C3](./04-month3-theory-and-applied-ai/00-ai-foundations-plain-english.md#C3) |
| Hallucination | Confident but wrong output; reduce with grounding, citations, "say not found", evals — never zero | [Found. C5](./04-month3-theory-and-applied-ai/00-ai-foundations-plain-english.md#C5) |
| Prompt vs RAG vs fine-tune | Prompt first; RAG for facts that change; fine-tune for behaviour, style or format | [Found. C9](./04-month3-theory-and-applied-ai/00-ai-foundations-plain-english.md#C9) |
| RAG | Fetch the right private chunks at question time; answer only from them, with citations | [RAG C1](./04-month3-theory-and-applied-ai/01-applied-ai-rag-multi-agent.md#C1) |
| Hybrid search and rerank | BM25 catches exact words, vectors catch meaning, RRF fuses ranks, cross-encoder picks top 5 | [RAG C6](./04-month3-theory-and-applied-ai/01-applied-ai-rag-multi-agent.md#C6) |
| Tenant isolation in RAG | Tenant and ACL filter goes inside the search query, never after; cache keys include tenant | [RAG C9](./04-month3-theory-and-applied-ai/01-applied-ai-rag-multi-agent.md#C9) |
| AI agent loop | LLM + tools + loop: model picks the next action, until done or a budget stops it | [Agents C2](./04-month3-theory-and-applied-ai/05-ai-agents-fundamentals-and-design.md#C2) |
| Tool calling | Model returns tool name + JSON args; your code validates (Zod), checks policy, runs it | [Agents C7](./04-month3-theory-and-applied-ai/05-ai-agents-fundamentals-and-design.md#C7) |
| State graph and HITL | Agent as a graph over shared state; checkpoints let it pause for a human and resume | [Agents C10](./04-month3-theory-and-applied-ai/05-ai-agents-fundamentals-and-design.md#C10) |
| Supervisor multi-agent | One agent routes to specialists and merges; use only when tools or permissions differ | [Multi C2](./04-month3-theory-and-applied-ai/08-multi-agent-systems-mcp-a2a-frameworks.md#C2) |
| MCP vs A2A | MCP: agent to tools and data. A2A: agent to agent, with a task lifecycle | [Multi C10](./04-month3-theory-and-applied-ai/08-multi-agent-systems-mcp-a2a-frameworks.md#C10) |
| Evals and observability | Golden set in CI + sampled online evals; retrieval and answer scored apart; trace each step | [LLMOps chapter](./04-month3-theory-and-applied-ai/06-llmops-evals-observability-security.md) |

### Microservices, backend and cloud (9)

| Concept | One line in plain English | Read |
|---|---|---|
| Microservices vs modular monolith | Split by business capability, own data, deploy alone; small team or fuzzy domain → monolith | [Backend C1](./04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#C1) |
| Sync vs async | REST or gRPC when the user waits; events through a broker for side effects | [Backend C3](./04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#C3) |
| Resilience | Timeouts, retries with backoff and jitter, circuit breaker, bulkhead — contain one slow service | [Backend C5](./04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#C5) |
| Saga | Local transactions with compensations; orchestrate money flows; no 2PC across services | [Backend C6](./04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#C6) |
| Outbox and idempotency | Row + event in one transaction; consumers dedupe; same Idempotency-Key replays the saved reply | [Backend C7](./04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#C7) |
| RabbitMQ vs Kafka vs SQS | RabbitMQ = task queue with routing; Kafka = replayable log; SQS = managed queue on AWS | [Backend C9](./04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#C9) |
| Node.js event loop | Your JS runs on one thread; libuv handles I/O; never block it with CPU work | [Node C1](../nodejs/01-nodejs-internals-eventloop-streams.md#C1) |
| AWS 3-tier VPC | Public ALB, private app, isolated DB, 3 AZs, security groups chained | [AWS C1](../aws/01-aws-saa-and-microservices-qna.md#C1) |
| K8s probes | Startup protects boot, readiness gates traffic, liveness restarts — liveness never checks the DB | [K8s C6](../aws/02-kubernetes-eks-ephemeral-envs.md#C6) |

### Frontend (5)

| Concept | One line in plain English | Read |
|---|---|---|
| Microtasks vs macrotasks | Sync code, then all microtasks (promises, await), then paint, then one macrotask | [JS C1](../JS/01-js-core-closures-this-prototypes-qna.md#C1) |
| Why React re-renders | Own state, context or parent change; fix structure first, `memo` last | [React C2](../react/01-react-core-hooks-and-fiber-qna.md#C2) |
| CSR, SSR, SSG, ISR | Static if same for all, ISR if it changes on a schedule, SSR per user, CSR for widgets | [Next.js C1](../react/02-nextjs-rsc-and-microfrontends.md#C1) |
| RSC vs SSR | SSR still ships component JS to hydrate; Server Components ship none | [Next.js C2](../react/02-nextjs-rsc-and-microfrontends.md#C2) |
| Micro-frontends | Solve team scaling, not speed; worth it only with many teams blocked by releases | [Next.js C5](../react/02-nextjs-rsc-and-microfrontends.md#C5) |

### Leadership (3)

| Concept | One line in plain English | Read |
|---|---|---|
| STAR + L | Situation, Task, Action (60% of time, say "I"), Result, Learning | [Answering F6](./01-market-playbook/04-how-to-answer-frameworks.md) |
| PoC to production | Most AI PoCs stall on owner, evals, data access, InfoSec — plan them from week 1 | [BFSI C10](./04-month3-theory-and-applied-ai/07-agentic-ai-bfsi-and-leadership.md#C10) |
| Explainable agent decisions | Log inputs, model version, tool calls, doc ids and approver, so an auditor can replay it | [BFSI C14](./04-month3-theory-and-applied-ai/07-agentic-ai-bfsi-and-leadership.md#C14) |

---

## 3. Top 15 questions you will almost surely get

Picked from the highest `Asked ~NN/100 (est.)` labels across the book. Say the hook in 20 seconds, then expand with the chapter's script.

1. **"Tell me about yourself."** *(~95)* — Now (Staff Full Stack & AI Engineer, ADEPT at Alkami) → two proof points → earlier depth → why this role. 60 seconds, real facts only. · [F9](./01-market-playbook/04-how-to-answer-frameworks.md)
2. **"Walk me through your current project's architecture."** *(~90)* — ADEPT or Alkami K8s: context → one diagram (Picture 3 or 6) → your decisions → tradeoffs. · [Playbook](./01-market-playbook/00-round1-round2-indian-global-playbook.md)
3. **"What is an AI agent? How does tool calling work?"** *(~90)* — LLM + tools + loop; the model only *asks* for a tool, my code validates with Zod and runs it. · [Agents Q1](./04-month3-theory-and-applied-ai/05-ai-agents-fundamentals-and-design.md#Q1) · [Q6](./04-month3-theory-and-applied-ai/05-ai-agents-fundamentals-and-design.md#Q6)
4. **"What is RAG? Walk me through a production pipeline."** *(~90)* — Draw Picture 1: offline ingest, online filtered hybrid search, rerank, grounded answer with citations. · [RAG Q1](./04-month3-theory-and-applied-ai/01-applied-ai-rag-multi-agent.md#Q1) · [Q2](./04-month3-theory-and-applied-ai/01-applied-ai-rag-multi-agent.md#Q2)
5. **"Explain the event loop."** *(~90)* — Browser: sync → all microtasks → paint → one macrotask. Node: timers → poll → check, microtasks drained after every callback. · [JS Q1](../JS/01-js-core-closures-this-prototypes-qna.md#Q1) · [Node Q2](../nodejs/01-nodejs-internals-eventloop-streams.md#Q2)
6. **"Why does a React component re-render, and how do you stop it?"** *(~90)* — State, context or parent; profile first, move state down, pass `children`, split context, then `memo`. · [React Q2](../react/01-react-core-hooks-and-fiber-qna.md#Q2)
7. **"Tell me about a time you led a team through a hard problem."** *(~90)* — STAR + L, 60% on Action, "I" not "we", a defendable result. Fuel-ix (8-dev team) is your story. · [F6](./01-market-playbook/04-how-to-answer-frameworks.md)
8. **"Naive RAG gives a wrong answer — how do you debug it?"** *(~88)* — Split it: was the right chunk retrieved (Recall@K)? If yes, was the answer faithful? Fix the failing half. · [RAG Q19](./04-month3-theory-and-applied-ai/01-applied-ai-rag-multi-agent.md#Q19)
9. **"Tenant A sees tenant B's data in RAG answers. What happened?"** *(~86)* — Filter applied after search, or a cache key without `tenant_id`. Filter inside the query; tenant in every key. · [Scenario Q2](./04-month3-theory-and-applied-ai/04-real-world-scenarios-2025-2027.md#Q2)
10. **"A payment got charged twice on retry. Fix it."** *(~86)* — Idempotency-Key stored with request hash and response in the same transaction; retry replays the saved receipt. · [Scenario Q3](./04-month3-theory-and-applied-ai/04-real-world-scenarios-2025-2027.md#Q3)
11. **"What is MCP? How is it different from A2A?"** *(~85)* — MCP: standard plug from an AI app to tool servers (M×N → M+N). A2A: agent hands a task to another agent. · [Multi Q2](./04-month3-theory-and-applied-ai/08-multi-agent-systems-mcp-a2a-frameworks.md#Q2) · [Q8](./04-month3-theory-and-applied-ai/08-multi-agent-systems-mcp-a2a-frameworks.md#Q8)
12. **"How do you stop an agent looping or burning cost?"** *(~85)* — Caps on steps, tokens, time, money; hash tool + args to catch repeats; per-tenant budget at the gateway. · [Agents Q12](./04-month3-theory-and-applied-ai/05-ai-agents-fundamentals-and-design.md#Q12)
13. **"How do you evaluate a RAG or agent system?"** *(~85)* — Retrieval and answer scored separately, golden set gating CI, trajectory evals for agents, sampled online. · [RAG Q15](./04-month3-theory-and-applied-ai/01-applied-ai-rag-multi-agent.md#Q15)
14. **"What are microservices? Pros and cons?"** *(~85)* — Services by business capability, each owns its data and deploys alone; you pay with network failures and ops. · [Backend Q1](./04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#Q1)
15. **"Design a secure 3-tier architecture on AWS."** *(~84)* — Draw Picture 6: CloudFront + WAF → ALB → private app → isolated DB, 3 AZs, chained security groups. · [AWS Q1](../aws/01-aws-saa-and-microservices-qna.md#Q1)

> **Real interview moment:** Candidates in Indian service and GCC AI rounds often report the same chain: "Draw your RAG pipeline" in the first 10 minutes, then "Where exactly does the tenant filter go?", then "How do you know the answer is right?" That is Pictures 1 and 4, back to back — practise them as one story.

---

## 4. Five numbers and facts to have on your tongue

1. **Tokens drive cost.** Cost = input tokens × input price + output tokens × output price. Rule of thumb: 1 token ≈ ¾ of an English word. In the [RAG cost example](./04-month3-theory-and-applied-ai/01-applied-ai-rag-multi-agent.md#C13), reranking 10 chunks down to 5 cut input from ~4,900 to ~2,900 tokens — about 31% cheaper. Frontier windows are ~200K to 1M tokens *(as of Dec 2026)*, but a big window still loses facts in the middle.
2. **Latency is a per-step budget, at p95 not average.** Users feel anything over 2–3 seconds before the first token, so stream. Reliability multiplies too: 4 sync services at 99.9% ≈ 99.6%; 5 agent hops at 95% ≈ 77%.
3. **RAG starting points (rules of thumb, then tune on a golden set):** chunks of 300–500 tokens with 10–15% overlap; retrieve ~30, rerank to ~5; RRF's constant k = 60.
4. **Idempotency keys live longer than the client's retry window** — rule of thumb 24 hours to 7 days. Store them in Postgres in the same transaction as the payment; Redis only as a cache. "Exactly-once" = at-least-once + idempotent processing.
5. **Framework and protocol facts** *(as of Dec 2026)*: LangGraph 1.0 GA Oct 2025 · Microsoft Agent Framework 1.0 GA Apr 2026, successor to AutoGen + Semantic Kernel (now maintenance mode) · A2A v1.0, a Linux Foundation project since Jun 2025 · MCP spec 2025-11-25, transports stdio (local) and Streamable HTTP (remote, OAuth). See [Multi-agent C11](./04-month3-theory-and-applied-ai/08-multi-agent-systems-mcp-a2a-frameworks.md#C11).

> **Fun fact:** Reciprocal Rank Fusion comes from a 2009 SIGIR paper by Cormack, Clarke and Büttcher. Their k = 60 is still the common default in hybrid-search engines today.

---

## 5. Five mistakes that get senior candidates rejected

1. **Naming tools before the problem.** Saying "LangGraph + Kafka + Pinecone" before asking about users, scale and compliance. Panels in Indian loops score structure first: requirements → picture → decisions → tradeoffs.
2. **"We did…" with no "I" and no numbers — or numbers you can't defend.** Say what *you* decided. Quote only real metrics (3,000+ FI customers, 15% cost cut, 8-dev team); otherwise explain what you measured.
3. **Over-engineering by default.** Microservices, multi-agent or Kafka for a 2-team product. Always say when *not* to use it — "start with a modular monolith / one agent, split when evals or teams demand it".
4. **Demo-level AI answers.** No evals, no cost, no tenant isolation, no prompt-injection defence, no HITL. BFSI and consulting panels reject this fastest — always add Picture 4 to any AI design.
5. **Weak basics or a shallow resume.** Seniors still get filtered in Round 1 on event-loop output puzzles and SQL. And every resume line gets drilled — "K8s ephemeral environments" leads straight to "how does a namespace get cleaned up?"

---

## Quick revision

| Done | Item | Read |
|---|---|---|
| [ ] | Drew Picture 1 (RAG) from memory in under 2 minutes | [RAG Q2](./04-month3-theory-and-applied-ai/01-applied-ai-rag-multi-agent.md#Q2) |
| [ ] | Drew Picture 2 (agent loop) and named every guard | [Agents C2](./04-month3-theory-and-applied-ai/05-ai-agents-fundamentals-and-design.md#C2) |
| [ ] | Drew Picture 3 and said MCP vs A2A in one line | [Multi Q8](./04-month3-theory-and-applied-ai/08-multi-agent-systems-mcp-a2a-frameworks.md#Q8) |
| [ ] | Drew Picture 4 and named both kinds of evals | [Agents C14](./04-month3-theory-and-applied-ai/05-ai-agents-fundamentals-and-design.md#C14) |
| [ ] | Drew Picture 5 with outbox, DLQ and idempotent consumer | [Backend C7](./04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#C7) |
| [ ] | Drew Picture 6 with public, private and DB subnets | [AWS Q1](../aws/01-aws-saa-and-microservices-qna.md#Q1) |
| [ ] | Drew Picture 7 and explained RSC vs SSR | [Next.js Q2](../react/02-nextjs-rsc-and-microfrontends.md#Q2) |
| [ ] | Said all 30 concept one-liners aloud without looking | Section 2 |
| [ ] | Said the 15 answer hooks aloud in 20 seconds each | Section 3 |
| [ ] | 60-second "tell me about yourself" timed on a phone | [F9](./01-market-playbook/04-how-to-answer-frameworks.md) |
| [ ] | One STAR + L story ready for lead, conflict, failure | [F6](./01-market-playbook/04-how-to-answer-frameworks.md) |
| [ ] | The 5 numbers and the framework dates, with "as of Dec 2026" | Section 4 |
| [ ] | Solved one event-loop output puzzle on paper | [JS Q2](../JS/01-js-core-closures-this-prototypes-qna.md#Q2) |
| [ ] | Can answer "when would you NOT use agents / microservices?" | [Agents Q3](./04-month3-theory-and-applied-ai/05-ai-agents-fundamentals-and-design.md#Q3) |
| [ ] | Read the 5 mistakes once more, morning of the interview | Section 5 |
