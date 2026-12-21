# Master Question Bank — Every Question, Sorted by Priority

> **Tracking:** `Version: v2.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`

This is the whole book's question list on a few pages, **most important first**.
Use it for the last 2 weeks, before every mock, and the night before an interview.

```mermaid
flowchart LR
  A["1: TOP"] --> B["2: MUST"] --> R["3: HOT for 2027"] --> C["4: By chapter"] --> D["5: Extra old-bank"]
```

**How to use it:**
- Read the question, **say your answer aloud in 60–90 seconds**, then tap the page
  number to check it against the book. Tick it only if you said it cleanly.
- Short on time? Do Section 1 only. One week left? Sections 1 and 2.
- `Asked ~NN` is an **estimate** out of 100 interviews for 10–15 YOE lead/architect
  roles in Indian service, mid-size, GCC and AI-consulting loops, from 2024–2026 reports and projected to your 2027 interviews.
  It is a study-priority signal, not measured data.
- Sections 1–3 are generated from the chapters, so they always match the book.

<!-- GENERATED:START (scripts/build-question-bank.mjs — do not edit by hand) -->

**Totals:** 322 questions — **51 TOP**, 174 MUST, 97 should/good-to-know; 81 marked HOT for 2027.

## 1. TOP — asked in about 80+ of 100 interviews (51)

Read these even on the last night. Tap the page number to jump.

| # | Question | Asked | Ch | Page |
|---|---|---|---|---|
| 1 | Tell me about yourself. | ~95 | 34 | [p.](../06-month5-behavioral-and-mocks/01-star-stories-and-resume-audit.md#Q1) |
| 2 | What is RAG, and why not just ask the LLM? | ~90 | 8 | [p.](../04-month3-theory-and-applied-ai/01-applied-ai-rag-multi-agent.md#Q1) |
| 3 | What is an AI agent? | ~90 | 9 | [p.](../04-month3-theory-and-applied-ai/05-ai-agents-fundamentals-and-design.md#Q1) |
| 4 | Explain the event loop | ~90 | 19 | [p.](../../JS/01-js-core-closures-this-prototypes-qna.md#Q1) |
| 5 | Why does a component re-render? How do you stop extra renders? | ~90 | 20 | [p.](../../react/01-react-core-hooks-and-fiber-qna.md#Q2) |
| 6 | Walk me through your best project. | ~90 | 34 | [p.](../06-month5-behavioral-and-mocks/01-star-stories-and-resume-audit.md#Q2) |
| 7 | Why does naive "chunk-and-embed" RAG fail — and how do you debug a wrong answer? | ~88 | 8 | [p.](../04-month3-theory-and-applied-ai/01-applied-ai-rag-multi-agent.md#Q19) |
| 8 | Explain the event loop phases. | ~88 | 15 | [p.](../../nodejs/01-nodejs-internals-eventloop-streams.md#Q2) |
| 9 | How do you optimise LLM latency and token cost at scale? | ~86 | 11 | [p.](../04-month3-theory-and-applied-ai/06-llmops-evals-observability-security.md#Q2) |
| 10 | What is prompt injection — direct vs indirect — and how do you defend? | ~86 | 11 | [p.](../04-month3-theory-and-applied-ai/06-llmops-evals-observability-security.md#Q3) |
| 11 | Cross-tenant data shows up in RAG answers | ~86 | 13 | [p.](../04-month3-theory-and-applied-ai/04-real-world-scenarios-2025-2027.md#Q2) |
| 12 | Payment double-charged on retry | ~86 | 13 | [p.](../04-month3-theory-and-applied-ai/04-real-world-scenarios-2025-2027.md#Q3) |
| 13 | What is an LLM, in simple words? | ~85 | 7 | [p.](../04-month3-theory-and-applied-ai/00-ai-foundations-plain-english.md#Q1) |
| 14 | What is hallucination, and how do you reduce it? | ~85 | 7 | [p.](../04-month3-theory-and-applied-ai/00-ai-foundations-plain-english.md#Q7) |
| 15 | Walk me through a production RAG pipeline end to end. | ~85 | 8 | [p.](../04-month3-theory-and-applied-ai/01-applied-ai-rag-multi-agent.md#Q2) |
| 16 | How do you evaluate a RAG pipeline before and after deployment? | ~85 | 8 | [p.](../04-month3-theory-and-applied-ai/01-applied-ai-rag-multi-agent.md#Q15) |
| 17 | How is an agent different from a single LLM call or a chatbot? | ~85 | 9 | [p.](../04-month3-theory-and-applied-ai/05-ai-agents-fundamentals-and-design.md#Q2) |
| 18 | How does function / tool calling work under the hood? | ~85 | 9 | [p.](../04-month3-theory-and-applied-ai/05-ai-agents-fundamentals-and-design.md#Q6) |
| 19 | How do you stop an agent looping or burning runaway cost? | ~85 | 9 | [p.](../04-month3-theory-and-applied-ai/05-ai-agents-fundamentals-and-design.md#Q12) |
| 20 | What is MCP? | ~85 | 10 | [p.](../04-month3-theory-and-applied-ai/08-multi-agent-systems-mcp-a2a-frameworks.md#Q2) |
| 21 | How do you evaluate an LLM app before and after release? | ~85 | 11 | [p.](../04-month3-theory-and-applied-ai/06-llmops-evals-observability-security.md#Q1) |
| 22 | What are microservices? Pros and cons? | ~85 | 14 | [p.](../04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#Q1) |
| 23 | Output order: nextTick, Promise, setTimeout, setImmediate? | ~85 | 15 | [p.](../../nodejs/01-nodejs-internals-eventloop-streams.md#Q3) |
| 24 | What is a closure? Where do you use it? Can it leak? | ~85 | 19 | [p.](../../JS/01-js-core-closures-this-prototypes-qna.md#Q4) |
| 25 | useEffect vs useLayoutEffect; dependencies and cleanup | ~85 | 20 | [p.](../../react/01-react-core-hooks-and-fiber-qna.md#Q5) |
| 26 | Why are you looking for a change? | ~85 | 34 | [p.](../06-month5-behavioral-and-mocks/01-star-stories-and-resume-audit.md#Q3) |
| 27 | What is your notice period, current CTC and expected CTC? | ~85 | 34 | [p.](../06-month5-behavioral-and-mocks/01-star-stories-and-resume-audit.md#Q4) |
| 28 | Agent loop burns the token budget | ~84 | 13 | [p.](../04-month3-theory-and-applied-ai/04-real-world-scenarios-2025-2027.md#Q1) |
| 29 | Design a secure 3-tier architecture on AWS. | ~84 | 17 | [p.](../../aws/01-aws-saa-and-microservices-qna.md#Q1) |
| 30 | What is a cache stampede? How do you stop it? | ~82 | 16 | [p.](../03-month2-lld-react-python-db/05-db-mongo-postgres-coding-drills.md#Q2) |
| 31 | Liveness vs readiness vs startup — should liveness check the DB? | ~82 | 18 | [p.](../../aws/02-kubernetes-eks-ephemeral-envs.md#Q1) |
| 32 | What are embeddings, and how is similarity measured? | ~80 | 7 | [p.](../04-month3-theory-and-applied-ai/00-ai-foundations-plain-english.md#Q3) |
| 33 | Prompt engineering vs RAG vs fine-tuning — how do you decide? | ~80 | 7 | [p.](../04-month3-theory-and-applied-ai/00-ai-foundations-plain-english.md#Q13) |
| 34 | How do you choose chunk size and chunking strategy? | ~80 | 8 | [p.](../04-month3-theory-and-applied-ai/01-applied-ai-rag-multi-agent.md#Q3) |
| 35 | Walk me through an agent you built. | ~80 | 9 | [p.](../04-month3-theory-and-applied-ai/05-ai-agents-fundamentals-and-design.md#Q18) |
| 36 | What is a multi-agent system, and when is it better than one agent? | ~80 | 10 | [p.](../04-month3-theory-and-applied-ai/08-multi-agent-systems-mcp-a2a-frameworks.md#Q1) |
| 37 | What is agentic AI in banking? | ~80 | 12 | [p.](../04-month3-theory-and-applied-ai/07-agentic-ai-bfsi-and-leadership.md#Q1) |
| 38 | How do you take a PoC to production? | ~80 | 12 | [p.](../04-month3-theory-and-applied-ai/07-agentic-ai-bfsi-and-leadership.md#Q2) |
| 39 | How do microservices communicate? Sync vs async? | ~80 | 14 | [p.](../04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#Q2) |
| 40 | What is a saga? Why not 2PC? | ~80 | 14 | [p.](../04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#Q3) |
| 41 | Is Node.js really single-threaded? | ~80 | 15 | [p.](../../nodejs/01-nodejs-internals-eventloop-streams.md#Q1) |
| 42 | How do you handle async errors in Express? | ~80 | 15 | [p.](../../nodejs/01-nodejs-internals-eventloop-streams.md#Q4) |
| 43 | A query is slow. How do you find and fix it? | ~80 | 16 | [p.](../03-month2-lld-react-python-db/05-db-mongo-postgres-coding-drills.md#Q1) |
| 44 | Explain the CAP theorem. What about PACELC? | ~80 | 16 | [p.](../03-month2-lld-react-python-db/05-db-mongo-postgres-coding-drills.md#Q3) |
| 45 | How did you reduce AWS cost? What are the top levers? | ~80 | 17 | [p.](../../aws/01-aws-saa-and-microservices-qna.md#Q2) |
| 46 | A pod is in CrashLoopBackOff — how do you debug? | ~80 | 18 | [p.](../../aws/02-kubernetes-eks-ephemeral-envs.md#Q2) |
| 47 | How is `this` decided? call vs apply vs bind? | ~80 | 19 | [p.](../../JS/01-js-core-closures-this-prototypes-qna.md#Q5) |
| 48 | Promises vs callbacks; error handling with async/await | ~80 | 19 | [p.](../../JS/01-js-core-closures-this-prototypes-qna.md#Q7) |
| 49 | Why keys? Why not array index? | ~80 | 20 | [p.](../../react/01-react-core-hooks-and-fiber-qna.md#Q7) |
| 50 | Context vs Redux Toolkit vs Zustand vs TanStack Query | ~80 | 20 | [p.](../../react/01-react-core-hooks-and-fiber-qna.md#Q11) |
| 51 | CSR vs SSR vs SSG vs ISR — which when? | ~80 | 21 | [p.](../../react/02-nextjs-rsc-and-microfrontends.md#Q1) |

## 2. MUST — other ★★★ must-know questions (174)

| # | Question | Asked | Ch | Page |
|---|---|---|---|---|
| 1 | Prompt injection through an email or document | ~78 | 13 | [p.](../04-month3-theory-and-applied-ai/04-real-world-scenarios-2025-2027.md#Q4) |
| 2 | What is a circuit breaker? | ~78 | 14 | [p.](../04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#Q7) |
| 3 | What blocks the event loop and how do you detect it? | ~78 | 15 | [p.](../../nodejs/01-nodejs-internals-eventloop-streams.md#Q6) |
| 4 | Optimistic vs pessimistic locking? | ~78 | 16 | [p.](../03-month2-lld-react-python-db/05-db-mongo-postgres-coding-drills.md#Q9) |
| 5 | EC2 vs ECS/Fargate vs EKS vs Lambda — how do you choose? | ~78 | 17 | [p.](../../aws/01-aws-saa-and-microservices-qna.md#Q7) |
| 6 | Output-order puzzle (setTimeout vs Promise vs await) | ~78 | 19 | [p.](../../JS/01-js-core-closures-this-prototypes-qna.md#Q2) |
| 7 | var vs let vs const, hoisting and TDZ | ~78 | 19 | [p.](../../JS/01-js-core-closures-this-prototypes-qna.md#Q3) |
| 8 | Debounce vs throttle — write one | ~78 | 19 | [p.](../../JS/01-js-core-closures-this-prototypes-qna.md#Q11) |
| 9 | Virtual DOM, reconciliation and Fiber | ~78 | 20 | [p.](../../react/01-react-core-hooks-and-fiber-qna.md#Q1) |
| 10 | useMemo vs useCallback vs React.memo — when do they help? | ~78 | 20 | [p.](../../react/01-react-core-hooks-and-fiber-qna.md#Q3) |
| 11 | How do you prevent cross-tenant data leaks in RAG? | ~76 | 8 | [p.](../04-month3-theory-and-applied-ai/01-applied-ai-rag-multi-agent.md#Q11) |
| 12 | How do you handle LLM provider outages or rate limits in a live app? | ~76 | 11 | [p.](../04-month3-theory-and-applied-ai/06-llmops-evals-observability-security.md#Q6) |
| 13 | The LLM provider goes down | ~76 | 13 | [p.](../04-month3-theory-and-applied-ai/04-real-world-scenarios-2025-2027.md#Q6) |
| 14 | Why is OFFSET pagination slow? What do you use instead? | ~76 | 16 | [p.](../03-month2-lld-react-python-db/05-db-mongo-postgres-coding-drills.md#Q12) |
| 15 | How do you upload a 2 GB file from the browser? | ~76 | 17 | [p.](../../aws/01-aws-saa-and-microservices-qna.md#Q11) |
| 16 | What is a token, and why should an architect care? | ~75 | 7 | [p.](../04-month3-theory-and-applied-ai/00-ai-foundations-plain-english.md#Q2) |
| 17 | What is function calling (tool calling)? | ~75 | 7 | [p.](../04-month3-theory-and-applied-ai/00-ai-foundations-plain-english.md#Q11) |
| 18 | What is hybrid search, and how does RRF work? | ~75 | 8 | [p.](../04-month3-theory-and-applied-ai/01-applied-ai-rag-multi-agent.md#Q8) |
| 19 | Explain the ReAct pattern. | ~75 | 9 | [p.](../04-month3-theory-and-applied-ai/05-ai-agents-fundamentals-and-design.md#Q4) |
| 20 | How does memory work in an agent? | ~75 | 9 | [p.](../04-month3-theory-and-applied-ai/05-ai-agents-fundamentals-and-design.md#Q9) |
| 21 | How do you test non-deterministic agents? | ~75 | 9 | [p.](../04-month3-theory-and-applied-ai/05-ai-agents-fundamentals-and-design.md#Q14) |
| 22 | MCP vs A2A — what's the difference? | ~75 | 10 | [p.](../04-month3-theory-and-applied-ai/08-multi-agent-systems-mcp-a2a-frameworks.md#Q8) |
| 23 | What guardrails do you put on an LLM app in production? | ~75 | 11 | [p.](../04-month3-theory-and-applied-ai/06-llmops-evals-observability-security.md#Q7) |
| 24 | What is an API gateway? Gateway vs BFF? | ~75 | 14 | [p.](../04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#Q6) |
| 25 | How do you make an API idempotent? | ~75 | 14 | [p.](../04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#Q11) |
| 26 | OAuth2 vs OIDC vs JWT — which flow when? | ~75 | 14 | [p.](../04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#Q14) |
| 27 | Explain SOLID with examples. | ~75 | 14 | [p.](../04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#Q17) |
| 28 | Which design patterns have you used? | ~75 | 14 | [p.](../04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#Q18) |
| 29 | worker_threads vs cluster vs child_process vs more pods? | ~75 | 15 | [p.](../../nodejs/01-nodejs-internals-eventloop-streams.md#Q7) |
| 30 | SQL vs NoSQL — how do you choose? | ~75 | 16 | [p.](../03-month2-lld-react-python-db/05-db-mongo-postgres-coding-drills.md#Q4) |
| 31 | Cache-aside vs write-through vs write-behind? How do you invalidate? | ~75 | 16 | [p.](../03-month2-lld-react-python-db/05-db-mongo-postgres-coding-drills.md#Q17) |
| 32 | Explain Kubernetes architecture. | ~75 | 18 | [p.](../../aws/02-kubernetes-eks-ephemeral-envs.md#Q7) |
| 33 | Write promisePool(tasks, limit) | ~75 | 19 | [p.](../../JS/01-js-core-closures-this-prototypes-qna.md#Q16) |
| 34 | Write a custom hook | ~75 | 20 | [p.](../../react/01-react-core-hooks-and-fiber-qna.md#Q10) |
| 35 | What are React Server Components? RSC vs SSR? | ~75 | 21 | [p.](../../react/02-nextjs-rsc-and-microfrontends.md#Q2) |
| 36 | Core Web Vitals — how do you fix bad LCP, INP and CLS? | ~75 | 22 | [p.](../04-month3-theory-and-applied-ai/02-frontend-react-nextjs-mfe.md#Q1) |
| 37 | Where do you store a JWT — localStorage or cookie? | ~75 | 22 | [p.](../04-month3-theory-and-applied-ai/02-frontend-react-nextjs-mfe.md#Q6) |
| 38 | Why us — why a service company, GCC or AI consultancy? | ~75 | 34 | [p.](../06-month5-behavioral-and-mocks/01-star-stories-and-resume-audit.md#Q5) |
| 39 | How do you secure a Node.js / Express API? | ~74 | 15 | [p.](../../nodejs/01-nodejs-internals-eventloop-streams.md#Q14) |
| 40 | MongoDB: embed or reference? | ~74 | 16 | [p.](../03-month2-lld-react-python-db/05-db-mongo-postgres-coding-drills.md#Q15) |
| 41 | How do you get reliable JSON out of an LLM? | ~72 | 7 | [p.](../04-month3-theory-and-applied-ai/00-ai-foundations-plain-english.md#Q10) |
| 42 | How do you pause an agent for human approval and resume it? | ~72 | 9 | [p.](../04-month3-theory-and-applied-ai/05-ai-agents-fundamentals-and-design.md#Q11) |
| 43 | How would you build an agentic AI roadmap for a mid-size bank? | ~72 | 12 | [p.](../04-month3-theory-and-applied-ai/07-agentic-ai-bfsi-and-leadership.md#Q3) |
| 44 | An MCP tool is misused | ~72 | 13 | [p.](../04-month3-theory-and-applied-ai/04-real-world-scenarios-2025-2027.md#Q5) |
| 45 | What are streams? Name the types. | ~72 | 15 | [p.](../../nodejs/01-nodejs-internals-eventloop-streams.md#Q8) |
| 46 | How do you find and fix a memory leak? | ~72 | 15 | [p.](../../nodejs/01-nodejs-internals-eventloop-streams.md#Q11) |
| 47 | How do you shut down a Node service gracefully in Kubernetes? | ~72 | 15 | [p.](../../nodejs/01-nodejs-internals-eventloop-streams.md#Q12) |
| 48 | IAM user vs role vs policy — how do you apply least privilege? | ~72 | 17 | [p.](../../aws/01-aws-saa-and-microservices-qna.md#Q6) |
| 49 | SQS vs SNS vs EventBridge vs Kinesis? | ~72 | 17 | [p.](../../aws/01-aws-saa-and-microservices-qna.md#Q12) |
| 50 | Pod vs ReplicaSet vs Deployment? | ~72 | 18 | [p.](../../aws/02-kubernetes-eks-ephemeral-envs.md#Q8) |
| 51 | Requests vs limits — what is OOMKilled and what are QoS classes? | ~72 | 18 | [p.](../../aws/02-kubernetes-eks-ephemeral-envs.md#Q11) |
| 52 | Tell me about a conflict with a peer or your manager. | ~72 | 34 | [p.](../06-month5-behavioral-and-mocks/01-star-stories-and-resume-audit.md#Q6) |
| 53 | Temperature vs top-p — what do you set, and when? | ~70 | 7 | [p.](../04-month3-theory-and-applied-ai/00-ai-foundations-plain-english.md#Q6) |
| 54 | Zero-shot vs few-shot vs chain-of-thought — when to use each? | ~70 | 7 | [p.](../04-month3-theory-and-applied-ai/00-ai-foundations-plain-english.md#Q8) |
| 55 | How do you choose a model — reasoning vs standard, small vs frontier? | ~70 | 7 | [p.](../04-month3-theory-and-applied-ai/00-ai-foundations-plain-english.md#Q12) |
| 56 | With 1M-token context windows, do we still need RAG? | ~70 | 8 | [p.](../04-month3-theory-and-applied-ai/01-applied-ai-rag-multi-agent.md#Q12) |
| 57 | How do you cut RAG latency and cost? | ~70 | 8 | [p.](../04-month3-theory-and-applied-ai/01-applied-ai-rag-multi-agent.md#Q20) |
| 58 | When should you NOT use an agent? | ~70 | 9 | [p.](../04-month3-theory-and-applied-ai/05-ai-agents-fundamentals-and-design.md#Q3) |
| 59 | How do you design good tools for an agent? | ~70 | 9 | [p.](../04-month3-theory-and-applied-ai/05-ai-agents-fundamentals-and-design.md#Q7) |
| 60 | How do you get reliable structured output from an LLM? | ~70 | 9 | [p.](../04-month3-theory-and-applied-ai/05-ai-agents-fundamentals-and-design.md#Q8) |
| 61 | What is LangGraph, and why use it over a simple loop? | ~70 | 9 | [p.](../04-month3-theory-and-applied-ai/05-ai-agents-fundamentals-and-design.md#Q10) |
| 62 | How do you secure an agent's tools against prompt injection? | ~70 | 9 | [p.](../04-month3-theory-and-applied-ai/05-ai-agents-fundamentals-and-design.md#Q15) |
| 63 | Explain the supervisor pattern. | ~70 | 10 | [p.](../04-month3-theory-and-applied-ai/08-multi-agent-systems-mcp-a2a-frameworks.md#Q3) |
| 64 | Which agent framework would you choose, and why? | ~70 | 10 | [p.](../04-month3-theory-and-applied-ai/08-multi-agent-systems-mcp-a2a-frameworks.md#Q10) |
| 65 | What do you trace in an LLM or agent application? | ~70 | 11 | [p.](../04-month3-theory-and-applied-ai/06-llmops-evals-observability-security.md#Q5) |
| 66 | Your agent calls banking APIs — whose credentials does it use, and how do you control access? | ~70 | 11 | [p.](../04-month3-theory-and-applied-ai/06-llmops-evals-observability-security.md#Q8) |
| 67 | Agent vs RPA vs IDP — when do you use which? | ~70 | 12 | [p.](../04-month3-theory-and-applied-ai/07-agentic-ai-bfsi-and-leadership.md#Q4) |
| 68 | Where does the human stay in the loop? | ~70 | 12 | [p.](../04-month3-theory-and-applied-ai/07-agentic-ai-bfsi-and-leadership.md#Q8) |
| 69 | A poison message blocks the queue | ~70 | 13 | [p.](../04-month3-theory-and-applied-ai/04-real-world-scenarios-2025-2027.md#Q8) |
| 70 | Why database per service? How do you query across services? | ~70 | 14 | [p.](../04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#Q9) |
| 71 | Design a transaction across order, payment and inventory. | ~70 | 14 | [p.](../04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#Q10) |
| 72 | Kafka vs RabbitMQ vs SQS? | ~70 | 14 | [p.](../04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#Q12) |
| 73 | REST API best practices — verbs, status codes, PUT vs PATCH? | ~70 | 14 | [p.](../04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#Q13) |
| 74 | How do you migrate a monolith to microservices with zero downtime? | ~70 | 14 | [p.](../04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#Q16) |
| 75 | What is the libuv thread pool and what uses it? | ~70 | 15 | [p.](../../nodejs/01-nodejs-internals-eventloop-streams.md#Q5) |
| 76 | What is backpressure? Why `pipeline` over `.pipe()`? | ~70 | 15 | [p.](../../nodejs/01-nodejs-internals-eventloop-streams.md#Q9) |
| 77 | What is an index? When should you not add one? | ~70 | 16 | [p.](../03-month2-lld-react-python-db/05-db-mongo-postgres-coding-drills.md#Q5) |
| 78 | What is ACID? | ~70 | 16 | [p.](../03-month2-lld-react-python-db/05-db-mongo-postgres-coding-drills.md#Q7) |
| 79 | How do you handle read replicas and replica lag? | ~70 | 16 | [p.](../03-month2-lld-react-python-db/05-db-mongo-postgres-coding-drills.md#Q13) |
| 80 | Why is Redis fast? Which data structures have you used? | ~70 | 16 | [p.](../03-month2-lld-react-python-db/05-db-mongo-postgres-coding-drills.md#Q16) |
| 81 | RDS vs Aurora vs DynamoDB — and Multi-AZ vs read replica? | ~70 | 17 | [p.](../../aws/01-aws-saa-and-microservices-qna.md#Q14) |
| 82 | Containers vs virtual machines? | ~70 | 18 | [p.](../../aws/02-kubernetes-eks-ephemeral-envs.md#Q3) |
| 83 | Service types — and how does a request reach a pod? | ~70 | 18 | [p.](../../aws/02-kubernetes-eks-ephemeral-envs.md#Q9) |
| 84 | Promise.all vs allSettled vs race vs any | ~70 | 19 | [p.](../../JS/01-js-core-closures-this-prototypes-qna.md#Q8) |
| 85 | `==` vs `===`, coercion outputs | ~70 | 19 | [p.](../../JS/01-js-core-closures-this-prototypes-qna.md#Q9) |
| 86 | Write an LRUCache with O(1) get and put | ~70 | 19 | [p.](../../JS/01-js-core-closures-this-prototypes-qna.md#Q17) |
| 87 | Rules of hooks — why not inside an if? | ~70 | 20 | [p.](../../react/01-react-core-hooks-and-fiber-qna.md#Q4) |
| 88 | How do you handle race conditions when fetching data? | ~70 | 20 | [p.](../../react/01-react-core-hooks-and-fiber-qna.md#Q6) |
| 89 | Controlled vs uncontrolled components | ~70 | 20 | [p.](../../react/01-react-core-hooks-and-fiber-qna.md#Q8) |
| 90 | When do you add 'use client'? | ~70 | 21 | [p.](../../react/02-nextjs-rsc-and-microfrontends.md#Q3) |
| 91 | How does caching work in Next.js 15 and 16? Why stale data? | ~70 | 21 | [p.](../../react/02-nextjs-rsc-and-microfrontends.md#Q5) |
| 92 | When are micro-frontends justified? | ~70 | 21 | [p.](../../react/02-nextjs-rsc-and-microfrontends.md#Q8) |
| 93 | How do you reduce bundle size? | ~70 | 22 | [p.](../04-month3-theory-and-applied-ai/02-frontend-react-nextjs-mfe.md#Q2) |
| 94 | How do you prevent XSS? What is CSP? | ~70 | 22 | [p.](../04-month3-theory-and-applied-ai/02-frontend-react-nextjs-mfe.md#Q4) |
| 95 | TypeScript in API clients: generics, unions, utility types, Zod | ~70 | 22 | [p.](../04-month3-theory-and-applied-ai/02-frontend-react-nextjs-mfe.md#Q13) |
| 96 | How do you mentor and grow 4–8 developers across time zones? | ~70 | 34 | [p.](../06-month5-behavioral-and-mocks/01-star-stories-and-resume-audit.md#Q7) |
| 97 | What is your biggest failure? | ~70 | 34 | [p.](../06-month5-behavioral-and-mocks/01-star-stories-and-resume-audit.md#Q8) |
| 98 | How do you take an AI PoC to production? | ~70 | 34 | [p.](../06-month5-behavioral-and-mocks/01-star-stories-and-resume-audit.md#Q9) |
| 99 | How do you make agent decisions explainable to an auditor? | ~68 | 12 | [p.](../04-month3-theory-and-applied-ai/07-agentic-ai-bfsi-and-leadership.md#Q7) |
| 100 | HA vs DR — explain RPO, RTO and the four DR strategies. | ~68 | 17 | [p.](../../aws/01-aws-saa-and-microservices-qna.md#Q15) |
| 101 | What are IMDSv2 and IRSA, and why do they matter? | ~68 | 17 | [p.](../../aws/01-aws-saa-and-microservices-qna.md#Q17) |
| 102 | Write a production Dockerfile for a Node.js service. | ~68 | 18 | [p.](../../aws/02-kubernetes-eks-ephemeral-envs.md#Q5) |
| 103 | Rolling vs blue-green vs canary? | ~68 | 18 | [p.](../../aws/02-kubernetes-eks-ephemeral-envs.md#Q15) |
| 104 | How do you handle PII and data residency with LLMs? | ~66 | 12 | [p.](../04-month3-theory-and-applied-ai/07-agentic-ai-bfsi-and-leadership.md#Q9) |
| 105 | Quality drops after a model upgrade | ~66 | 13 | [p.](../04-month3-theory-and-applied-ai/04-real-world-scenarios-2025-2027.md#Q7) |
| 106 | ALB vs NLB vs API Gateway? | ~66 | 17 | [p.](../../aws/01-aws-saa-and-microservices-qna.md#Q9) |
| 107 | How do you get zero-downtime deployments on Kubernetes? | ~66 | 18 | [p.](../../aws/02-kubernetes-eks-ephemeral-envs.md#Q17) |
| 108 | What is a context window, and what happens when it's full? | ~65 | 7 | [p.](../04-month3-theory-and-applied-ai/00-ai-foundations-plain-english.md#Q5) |
| 109 | How do you stream LLM responses to a React UI? | ~65 | 7 | [p.](../04-month3-theory-and-applied-ai/00-ai-foundations-plain-english.md#Q15) |
| 110 | pgvector or a dedicated vector database — which and when? | ~65 | 8 | [p.](../04-month3-theory-and-applied-ai/01-applied-ai-rag-multi-agent.md#Q7) |
| 111 | What is a reranker? Bi-encoder vs cross-encoder? | ~65 | 8 | [p.](../04-month3-theory-and-applied-ai/01-applied-ai-rag-multi-agent.md#Q9) |
| 112 | How do you handle tool failures, timeouts and retries? | ~65 | 9 | [p.](../04-month3-theory-and-applied-ai/05-ai-agents-fundamentals-and-design.md#Q13) |
| 113 | What failure modes have you seen in production agents? | ~65 | 9 | [p.](../04-month3-theory-and-applied-ai/05-ai-agents-fundamentals-and-design.md#Q17) |
| 114 | How do you secure MCP servers in an enterprise? | ~65 | 10 | [p.](../04-month3-theory-and-applied-ai/08-multi-agent-systems-mcp-a2a-frameworks.md#Q6) |
| 115 | Why MCP instead of plain function calling? | ~65 | 10 | [p.](../04-month3-theory-and-applied-ai/08-multi-agent-systems-mcp-a2a-frameworks.md#Q9) |
| 116 | What is LLM-as-a-judge, and what are its biases? | ~65 | 11 | [p.](../04-month3-theory-and-applied-ai/06-llmops-evals-observability-security.md#Q4) |
| 117 | How do you handle PII with external LLM APIs under DPDP and GDPR? | ~65 | 11 | [p.](../04-month3-theory-and-applied-ai/06-llmops-evals-observability-security.md#Q9) |
| 118 | When would you NOT use microservices? | ~65 | 14 | [p.](../04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#Q4) |
| 119 | How do you decide service boundaries? | ~65 | 14 | [p.](../04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#Q5) |
| 120 | How do you stop cascading failures? What is a bulkhead? | ~65 | 14 | [p.](../04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#Q8) |
| 121 | How do you trace a request and debug latency across services? | ~65 | 14 | [p.](../04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#Q15) |
| 122 | unhandledRejection, uncaughtException — and operational vs programmer errors? | ~65 | 15 | [p.](../../nodejs/01-nodejs-internals-eventloop-streams.md#Q10) |
| 123 | Why does composite index column order matter? | ~65 | 16 | [p.](../03-month2-lld-react-python-db/05-db-mongo-postgres-coding-drills.md#Q6) |
| 124 | Two users book the last seat at once. How do you stop overselling? | ~65 | 16 | [p.](../03-month2-lld-react-python-db/05-db-mongo-postgres-coding-drills.md#Q10) |
| 125 | What is the N+1 problem? | ~65 | 16 | [p.](../03-month2-lld-react-python-db/05-db-mongo-postgres-coding-drills.md#Q11) |
| 126 | How does a server in a private subnet reach the internet? | ~65 | 17 | [p.](../../aws/01-aws-saa-and-microservices-qna.md#Q4) |
| 127 | Lambda limits, cold starts, and Lambda with RDS? | ~65 | 17 | [p.](../../aws/01-aws-saa-and-microservices-qna.md#Q8) |
| 128 | HPA vs KEDA vs Cluster Autoscaler vs Karpenter? | ~65 | 18 | [p.](../../aws/02-kubernetes-eks-ephemeral-envs.md#Q12) |
| 129 | Pod stuck in Pending or ImagePullBackOff — why? | ~65 | 18 | [p.](../../aws/02-kubernetes-eks-ephemeral-envs.md#Q16) |
| 130 | Shallow vs deep copy | ~65 | 19 | [p.](../../JS/01-js-core-closures-this-prototypes-qna.md#Q10) |
| 131 | How do you render 100,000 rows? | ~65 | 22 | [p.](../04-month3-theory-and-applied-ai/02-frontend-react-nextjs-mfe.md#Q3) |
| 132 | CSRF vs CORS — what is the difference? | ~65 | 22 | [p.](../04-month3-theory-and-applied-ai/02-frontend-react-nextjs-mfe.md#Q5) |
| 133 | What is your frontend testing strategy? | ~65 | 22 | [p.](../04-month3-theory-and-applied-ai/02-frontend-react-nextjs-mfe.md#Q9) |
| 134 | Tell me about delivering under a tight deadline. | ~65 | 34 | [p.](../06-month5-behavioral-and-mocks/01-star-stories-and-resume-audit.md#Q10) |
| 135 | How do you evaluate an agent before a bank signs off? | ~64 | 12 | [p.](../04-month3-theory-and-applied-ai/07-agentic-ai-bfsi-and-leadership.md#Q12) |
| 136 | Client wants full autonomy on loan approvals — what do you say? | ~62 | 12 | [p.](../04-month3-theory-and-applied-ai/07-agentic-ai-bfsi-and-leadership.md#Q6) |
| 137 | CommonJS vs ES Modules? | ~62 | 15 | [p.](../../nodejs/01-nodejs-internals-eventloop-streams.md#Q15) |
| 138 | Security group vs NACL? | ~62 | 17 | [p.](../../aws/01-aws-saa-and-microservices-qna.md#Q3) |
| 139 | SQS: visibility timeout, DLQ, FIFO vs standard? | ~62 | 17 | [p.](../../aws/01-aws-saa-and-microservices-qna.md#Q13) |
| 140 | How do you manage secrets and encryption keys on AWS? | ~62 | 17 | [p.](../../aws/01-aws-saa-and-microservices-qna.md#Q16) |
| 141 | How do Docker image layers work, and how do you make images small? | ~62 | 18 | [p.](../../aws/02-kubernetes-eks-ephemeral-envs.md#Q4) |
| 142 | How do you isolate teams or tenants in one cluster? | ~62 | 18 | [p.](../../aws/02-kubernetes-eks-ephemeral-envs.md#Q13) |
| 143 | Design ephemeral environments for thousands of customers or PRs. | ~62 | 18 | [p.](../../aws/02-kubernetes-eks-ephemeral-envs.md#Q18) |
| 144 | How do you estimate and commit to a client? | ~62 | 34 | [p.](../06-month5-behavioral-and-mocks/01-star-stories-and-resume-audit.md#Q11) |
| 145 | How do agents share information — shared state or messages? | ~60 | 10 | [p.](../04-month3-theory-and-applied-ai/08-multi-agent-systems-mcp-a2a-frameworks.md#Q4) |
| 146 | What goes wrong in multi-agent systems, and how do you prevent it? | ~60 | 10 | [p.](../04-month3-theory-and-applied-ai/08-multi-agent-systems-mcp-a2a-frameworks.md#Q5) |
| 147 | What is A2A? | ~60 | 10 | [p.](../04-month3-theory-and-applied-ai/08-multi-agent-systems-mcp-a2a-frameworks.md#Q7) |
| 148 | "We use CrewAI / AutoGen; you used LangGraph. Can you work with it?" | ~60 | 10 | [p.](../04-month3-theory-and-applied-ai/08-multi-agent-systems-mcp-a2a-frameworks.md#Q11) |
| 149 | You are JS-first; this role needs Python — how do you answer? | ~60 | 12 | [p.](../04-month3-theory-and-applied-ai/07-agentic-ai-bfsi-and-leadership.md#Q16) |
| 150 | What is the right Express middleware order? | ~60 | 15 | [p.](../../nodejs/01-nodejs-internals-eventloop-streams.md#Q13) |
| 151 | Explain isolation levels and anomalies. What's Postgres's default? | ~60 | 16 | [p.](../03-month2-lld-react-python-db/05-db-mongo-postgres-coding-drills.md#Q8) |
| 152 | Partitioning vs sharding? | ~60 | 16 | [p.](../03-month2-lld-react-python-db/05-db-mongo-postgres-coding-drills.md#Q14) |
| 153 | Your database is the bottleneck. How do you scale it? | ~60 | 16 | [p.](../03-month2-lld-react-python-db/05-db-mongo-postgres-coding-drills.md#Q18) |
| 154 | What are VPC endpoints? Gateway vs interface? | ~60 | 17 | [p.](../../aws/01-aws-saa-and-microservices-qna.md#Q5) |
| 155 | How do you secure container images? | ~60 | 18 | [p.](../../aws/02-kubernetes-eks-ephemeral-envs.md#Q6) |
| 156 | ConfigMap vs Secret — are Kubernetes Secrets secure? | ~60 | 18 | [p.](../../aws/02-kubernetes-eks-ephemeral-envs.md#Q10) |
| 157 | How do you control Kubernetes cost? | ~60 | 18 | [p.](../../aws/02-kubernetes-eks-ephemeral-envs.md#Q19) |
| 158 | Prototypal inheritance vs classes | ~60 | 19 | [p.](../../JS/01-js-core-closures-this-prototypes-qna.md#Q6) |
| 159 | Event bubbling and delegation | ~60 | 19 | [p.](../../JS/01-js-core-closures-this-prototypes-qna.md#Q14) |
| 160 | useState vs useRef | ~60 | 20 | [p.](../../react/01-react-core-hooks-and-fiber-qna.md#Q9) |
| 161 | What is new in React 19? Do we still need useMemo? | ~60 | 20 | [p.](../../react/01-react-core-hooks-and-fiber-qna.md#Q14) |
| 162 | What are Server Actions? Are they secure? | ~60 | 21 | [p.](../../react/02-nextjs-rsc-and-microfrontends.md#Q6) |
| 163 | Module Federation and shared singletons | ~60 | 21 | [p.](../../react/02-nextjs-rsc-and-microfrontends.md#Q9) |
| 164 | How do MFEs communicate without a distributed monolith? | ~60 | 21 | [p.](../../react/02-nextjs-rsc-and-microfrontends.md#Q10) |
| 165 | How does an agent act on behalf of a user safely? | ~58 | 12 | [p.](../04-month3-theory-and-applied-ai/07-agentic-ai-bfsi-and-leadership.md#Q13) |
| 166 | p99 latency spikes every few minutes — how do you debug? | ~58 | 15 | [p.](../../nodejs/01-nodejs-internals-eventloop-streams.md#Q16) |
| 167 | What is CloudFront, and how do you keep the S3 origin private? | ~58 | 17 | [p.](../../aws/01-aws-saa-and-microservices-qna.md#Q10) |
| 168 | A bank client reports the AI gave a wrong answer to a customer. What do you do? | ~58 | 34 | [p.](../06-month5-behavioral-and-mocks/01-star-stories-and-resume-audit.md#Q12) |
| 169 | How do you handle an underperformer? | ~58 | 34 | [p.](../06-month5-behavioral-and-mocks/01-star-stories-and-resume-audit.md#Q13) |
| 170 | How would you structure a 10-person agentic AI team? | ~55 | 12 | [p.](../04-month3-theory-and-applied-ai/07-agentic-ai-bfsi-and-leadership.md#Q14) |
| 171 | How does a pod get AWS permissions on EKS? | ~55 | 18 | [p.](../../aws/02-kubernetes-eks-ephemeral-envs.md#Q14) |
| 172 | How do you build and version a design system for many teams? | ~55 | 22 | [p.](../04-month3-theory-and-applied-ai/02-frontend-react-nextjs-mfe.md#Q8) |
| 173 | Design a dashboard or chat UI (frontend system design) | ~55 | 22 | [p.](../04-month3-theory-and-applied-ai/02-frontend-react-nextjs-mfe.md#Q10) |
| 174 | How do you build a streaming AI chat UI? | ~50 | 22 | [p.](../04-month3-theory-and-applied-ai/02-frontend-react-nextjs-mfe.md#Q11) |

## 3. HOT for 2027 — the questions growing fastest (81)

You are interviewing in 2027. Evergreen questions (event loop, saga, indexes) will
still come, but these are the ones that grew fastest in 2025–26 loops and will be
asked even more in 2027: agents, MCP/A2A, RAG evals, AI security, LLMOps, React 19/RSC.
Panels use them to check that you are current — never skip these.

| # | Question | Asked | Ch | Page |
|---|---|---|---|---|
| 1 | What is an AI agent? | ~90 | 9 | [p.](../04-month3-theory-and-applied-ai/05-ai-agents-fundamentals-and-design.md#Q1) |
| 2 | Why does naive "chunk-and-embed" RAG fail — and how do you debug a wrong answer? | ~88 | 8 | [p.](../04-month3-theory-and-applied-ai/01-applied-ai-rag-multi-agent.md#Q19) |
| 3 | How do you optimise LLM latency and token cost at scale? | ~86 | 11 | [p.](../04-month3-theory-and-applied-ai/06-llmops-evals-observability-security.md#Q2) |
| 4 | What is prompt injection — direct vs indirect — and how do you defend? | ~86 | 11 | [p.](../04-month3-theory-and-applied-ai/06-llmops-evals-observability-security.md#Q3) |
| 5 | Cross-tenant data shows up in RAG answers | ~86 | 13 | [p.](../04-month3-theory-and-applied-ai/04-real-world-scenarios-2025-2027.md#Q2) |
| 6 | What is hallucination, and how do you reduce it? | ~85 | 7 | [p.](../04-month3-theory-and-applied-ai/00-ai-foundations-plain-english.md#Q7) |
| 7 | How do you evaluate a RAG pipeline before and after deployment? | ~85 | 8 | [p.](../04-month3-theory-and-applied-ai/01-applied-ai-rag-multi-agent.md#Q15) |
| 8 | How is an agent different from a single LLM call or a chatbot? | ~85 | 9 | [p.](../04-month3-theory-and-applied-ai/05-ai-agents-fundamentals-and-design.md#Q2) |
| 9 | How does function / tool calling work under the hood? | ~85 | 9 | [p.](../04-month3-theory-and-applied-ai/05-ai-agents-fundamentals-and-design.md#Q6) |
| 10 | How do you stop an agent looping or burning runaway cost? | ~85 | 9 | [p.](../04-month3-theory-and-applied-ai/05-ai-agents-fundamentals-and-design.md#Q12) |
| 11 | What is MCP? | ~85 | 10 | [p.](../04-month3-theory-and-applied-ai/08-multi-agent-systems-mcp-a2a-frameworks.md#Q2) |
| 12 | How do you evaluate an LLM app before and after release? | ~85 | 11 | [p.](../04-month3-theory-and-applied-ai/06-llmops-evals-observability-security.md#Q1) |
| 13 | Agent loop burns the token budget | ~84 | 13 | [p.](../04-month3-theory-and-applied-ai/04-real-world-scenarios-2025-2027.md#Q1) |
| 14 | Prompt engineering vs RAG vs fine-tuning — how do you decide? | ~80 | 7 | [p.](../04-month3-theory-and-applied-ai/00-ai-foundations-plain-english.md#Q13) |
| 15 | Walk me through an agent you built. | ~80 | 9 | [p.](../04-month3-theory-and-applied-ai/05-ai-agents-fundamentals-and-design.md#Q18) |
| 16 | What is a multi-agent system, and when is it better than one agent? | ~80 | 10 | [p.](../04-month3-theory-and-applied-ai/08-multi-agent-systems-mcp-a2a-frameworks.md#Q1) |
| 17 | What is agentic AI in banking? | ~80 | 12 | [p.](../04-month3-theory-and-applied-ai/07-agentic-ai-bfsi-and-leadership.md#Q1) |
| 18 | How do you take a PoC to production? | ~80 | 12 | [p.](../04-month3-theory-and-applied-ai/07-agentic-ai-bfsi-and-leadership.md#Q2) |
| 19 | Prompt injection through an email or document | ~78 | 13 | [p.](../04-month3-theory-and-applied-ai/04-real-world-scenarios-2025-2027.md#Q4) |
| 20 | How do you prevent cross-tenant data leaks in RAG? | ~76 | 8 | [p.](../04-month3-theory-and-applied-ai/01-applied-ai-rag-multi-agent.md#Q11) |
| 21 | How do you handle LLM provider outages or rate limits in a live app? | ~76 | 11 | [p.](../04-month3-theory-and-applied-ai/06-llmops-evals-observability-security.md#Q6) |
| 22 | The LLM provider goes down | ~76 | 13 | [p.](../04-month3-theory-and-applied-ai/04-real-world-scenarios-2025-2027.md#Q6) |
| 23 | What is a token, and why should an architect care? | ~75 | 7 | [p.](../04-month3-theory-and-applied-ai/00-ai-foundations-plain-english.md#Q2) |
| 24 | What is hybrid search, and how does RRF work? | ~75 | 8 | [p.](../04-month3-theory-and-applied-ai/01-applied-ai-rag-multi-agent.md#Q8) |
| 25 | Explain the ReAct pattern. | ~75 | 9 | [p.](../04-month3-theory-and-applied-ai/05-ai-agents-fundamentals-and-design.md#Q4) |
| 26 | How does memory work in an agent? | ~75 | 9 | [p.](../04-month3-theory-and-applied-ai/05-ai-agents-fundamentals-and-design.md#Q9) |
| 27 | How do you test non-deterministic agents? | ~75 | 9 | [p.](../04-month3-theory-and-applied-ai/05-ai-agents-fundamentals-and-design.md#Q14) |
| 28 | MCP vs A2A — what's the difference? | ~75 | 10 | [p.](../04-month3-theory-and-applied-ai/08-multi-agent-systems-mcp-a2a-frameworks.md#Q8) |
| 29 | What guardrails do you put on an LLM app in production? | ~75 | 11 | [p.](../04-month3-theory-and-applied-ai/06-llmops-evals-observability-security.md#Q7) |
| 30 | What are React Server Components? RSC vs SSR? | ~75 | 21 | [p.](../../react/02-nextjs-rsc-and-microfrontends.md#Q2) |
| 31 | Core Web Vitals — how do you fix bad LCP, INP and CLS? | ~75 | 22 | [p.](../04-month3-theory-and-applied-ai/02-frontend-react-nextjs-mfe.md#Q1) |
| 32 | How do you get reliable JSON out of an LLM? | ~72 | 7 | [p.](../04-month3-theory-and-applied-ai/00-ai-foundations-plain-english.md#Q10) |
| 33 | How do you pause an agent for human approval and resume it? | ~72 | 9 | [p.](../04-month3-theory-and-applied-ai/05-ai-agents-fundamentals-and-design.md#Q11) |
| 34 | How would you build an agentic AI roadmap for a mid-size bank? | ~72 | 12 | [p.](../04-month3-theory-and-applied-ai/07-agentic-ai-bfsi-and-leadership.md#Q3) |
| 35 | An MCP tool is misused | ~72 | 13 | [p.](../04-month3-theory-and-applied-ai/04-real-world-scenarios-2025-2027.md#Q5) |
| 36 | How do you choose a model — reasoning vs standard, small vs frontier? | ~70 | 7 | [p.](../04-month3-theory-and-applied-ai/00-ai-foundations-plain-english.md#Q12) |
| 37 | How do you cut RAG latency and cost? | ~70 | 8 | [p.](../04-month3-theory-and-applied-ai/01-applied-ai-rag-multi-agent.md#Q20) |
| 38 | When should you NOT use an agent? | ~70 | 9 | [p.](../04-month3-theory-and-applied-ai/05-ai-agents-fundamentals-and-design.md#Q3) |
| 39 | How do you design good tools for an agent? | ~70 | 9 | [p.](../04-month3-theory-and-applied-ai/05-ai-agents-fundamentals-and-design.md#Q7) |
| 40 | How do you get reliable structured output from an LLM? | ~70 | 9 | [p.](../04-month3-theory-and-applied-ai/05-ai-agents-fundamentals-and-design.md#Q8) |
| 41 | What is LangGraph, and why use it over a simple loop? | ~70 | 9 | [p.](../04-month3-theory-and-applied-ai/05-ai-agents-fundamentals-and-design.md#Q10) |
| 42 | How do you secure an agent's tools against prompt injection? | ~70 | 9 | [p.](../04-month3-theory-and-applied-ai/05-ai-agents-fundamentals-and-design.md#Q15) |
| 43 | Explain the supervisor pattern. | ~70 | 10 | [p.](../04-month3-theory-and-applied-ai/08-multi-agent-systems-mcp-a2a-frameworks.md#Q3) |
| 44 | Which agent framework would you choose, and why? | ~70 | 10 | [p.](../04-month3-theory-and-applied-ai/08-multi-agent-systems-mcp-a2a-frameworks.md#Q10) |
| 45 | What do you trace in an LLM or agent application? | ~70 | 11 | [p.](../04-month3-theory-and-applied-ai/06-llmops-evals-observability-security.md#Q5) |
| 46 | Your agent calls banking APIs — whose credentials does it use, and how do you control access? | ~70 | 11 | [p.](../04-month3-theory-and-applied-ai/06-llmops-evals-observability-security.md#Q8) |
| 47 | Agent vs RPA vs IDP — when do you use which? | ~70 | 12 | [p.](../04-month3-theory-and-applied-ai/07-agentic-ai-bfsi-and-leadership.md#Q4) |
| 48 | Where does the human stay in the loop? | ~70 | 12 | [p.](../04-month3-theory-and-applied-ai/07-agentic-ai-bfsi-and-leadership.md#Q8) |
| 49 | When do you add 'use client'? | ~70 | 21 | [p.](../../react/02-nextjs-rsc-and-microfrontends.md#Q3) |
| 50 | How does caching work in Next.js 15 and 16? Why stale data? | ~70 | 21 | [p.](../../react/02-nextjs-rsc-and-microfrontends.md#Q5) |
| 51 | How do you take an AI PoC to production? | ~70 | 34 | [p.](../06-month5-behavioral-and-mocks/01-star-stories-and-resume-audit.md#Q9) |
| 52 | How do you make agent decisions explainable to an auditor? | ~68 | 12 | [p.](../04-month3-theory-and-applied-ai/07-agentic-ai-bfsi-and-leadership.md#Q7) |
| 53 | How do you handle PII and data residency with LLMs? | ~66 | 12 | [p.](../04-month3-theory-and-applied-ai/07-agentic-ai-bfsi-and-leadership.md#Q9) |
| 54 | Quality drops after a model upgrade | ~66 | 13 | [p.](../04-month3-theory-and-applied-ai/04-real-world-scenarios-2025-2027.md#Q7) |
| 55 | What is a context window, and what happens when it's full? | ~65 | 7 | [p.](../04-month3-theory-and-applied-ai/00-ai-foundations-plain-english.md#Q5) |
| 56 | What is a reranker? Bi-encoder vs cross-encoder? | ~65 | 8 | [p.](../04-month3-theory-and-applied-ai/01-applied-ai-rag-multi-agent.md#Q9) |
| 57 | How do you handle tool failures, timeouts and retries? | ~65 | 9 | [p.](../04-month3-theory-and-applied-ai/05-ai-agents-fundamentals-and-design.md#Q13) |
| 58 | What failure modes have you seen in production agents? | ~65 | 9 | [p.](../04-month3-theory-and-applied-ai/05-ai-agents-fundamentals-and-design.md#Q17) |
| 59 | How do you secure MCP servers in an enterprise? | ~65 | 10 | [p.](../04-month3-theory-and-applied-ai/08-multi-agent-systems-mcp-a2a-frameworks.md#Q6) |
| 60 | Why MCP instead of plain function calling? | ~65 | 10 | [p.](../04-month3-theory-and-applied-ai/08-multi-agent-systems-mcp-a2a-frameworks.md#Q9) |
| 61 | What is LLM-as-a-judge, and what are its biases? | ~65 | 11 | [p.](../04-month3-theory-and-applied-ai/06-llmops-evals-observability-security.md#Q4) |
| 62 | How do you handle PII with external LLM APIs under DPDP and GDPR? | ~65 | 11 | [p.](../04-month3-theory-and-applied-ai/06-llmops-evals-observability-security.md#Q9) |
| 63 | How do you evaluate an agent before a bank signs off? | ~64 | 12 | [p.](../04-month3-theory-and-applied-ai/07-agentic-ai-bfsi-and-leadership.md#Q12) |
| 64 | Client wants full autonomy on loan approvals — what do you say? | ~62 | 12 | [p.](../04-month3-theory-and-applied-ai/07-agentic-ai-bfsi-and-leadership.md#Q6) |
| 65 | How do agents share information — shared state or messages? | ~60 | 10 | [p.](../04-month3-theory-and-applied-ai/08-multi-agent-systems-mcp-a2a-frameworks.md#Q4) |
| 66 | What goes wrong in multi-agent systems, and how do you prevent it? | ~60 | 10 | [p.](../04-month3-theory-and-applied-ai/08-multi-agent-systems-mcp-a2a-frameworks.md#Q5) |
| 67 | What is A2A? | ~60 | 10 | [p.](../04-month3-theory-and-applied-ai/08-multi-agent-systems-mcp-a2a-frameworks.md#Q7) |
| 68 | "We use CrewAI / AutoGen; you used LangGraph. Can you work with it?" | ~60 | 10 | [p.](../04-month3-theory-and-applied-ai/08-multi-agent-systems-mcp-a2a-frameworks.md#Q11) |
| 69 | You are JS-first; this role needs Python — how do you answer? | ~60 | 12 | [p.](../04-month3-theory-and-applied-ai/07-agentic-ai-bfsi-and-leadership.md#Q16) |
| 70 | What is new in React 19? Do we still need useMemo? | ~60 | 20 | [p.](../../react/01-react-core-hooks-and-fiber-qna.md#Q14) |
| 71 | What are Server Actions? Are they secure? | ~60 | 21 | [p.](../../react/02-nextjs-rsc-and-microfrontends.md#Q6) |
| 72 | How do you keep up with AI, and how do you use it at work? | ~60 | 34 | [p.](../06-month5-behavioral-and-mocks/01-star-stories-and-resume-audit.md#Q17) |
| 73 | How does an agent act on behalf of a user safely? | ~58 | 12 | [p.](../04-month3-theory-and-applied-ai/07-agentic-ai-bfsi-and-leadership.md#Q13) |
| 74 | A bank client reports the AI gave a wrong answer to a customer. What do you do? | ~58 | 34 | [p.](../06-month5-behavioral-and-mocks/01-star-stories-and-resume-audit.md#Q12) |
| 75 | How would you structure a 10-person agentic AI team? | ~55 | 12 | [p.](../04-month3-theory-and-applied-ai/07-agentic-ai-bfsi-and-leadership.md#Q14) |
| 76 | Design a dashboard or chat UI (frontend system design) | ~55 | 22 | [p.](../04-month3-theory-and-applied-ai/02-frontend-react-nextjs-mfe.md#Q10) |
| 77 | How would you set up an AI CoE or AI governance? | ~55 | 34 | [p.](../06-month5-behavioral-and-mocks/01-star-stories-and-resume-audit.md#Q18) |
| 78 | useTransition vs useDeferredValue | ~50 | 20 | [p.](../../react/01-react-core-hooks-and-fiber-qna.md#Q13) |
| 79 | How do you build a streaming AI chat UI? | ~50 | 22 | [p.](../04-month3-theory-and-applied-ai/02-frontend-react-nextjs-mfe.md#Q11) |
| 80 | How would you run a RAG or agent workload securely on AWS? | ~45 | 17 | [p.](../../aws/01-aws-saa-and-microservices-qna.md#Q25) |
| 81 | App Router vs Pages Router | ~45 | 21 | [p.](../../react/02-nextjs-rsc-and-microfrontends.md#Q12) |

## 4. Should-know and good-to-know, by chapter (97)

**Ch 7 — AI Foundations in Plain English:** Explain transformers and attention simply. (★★☆, ~50, [p.](../04-month3-theory-and-applied-ai/00-ai-foundations-plain-english.md#Q4)) · System prompt vs user prompt — and where do prompts live in your code? (★★☆, ~50, [p.](../04-month3-theory-and-applied-ai/00-ai-foundations-plain-english.md#Q9)) · Explain SFT, LoRA and DPO in plain words. (★★☆, ~40, [p.](../04-month3-theory-and-applied-ai/00-ai-foundations-plain-english.md#Q14))

**Ch 8 — RAG End-to-End:** How do you choose an embedding model? (★★☆, ~55, [p.](../04-month3-theory-and-applied-ai/01-applied-ai-rag-multi-agent.md#Q5)) · How does vector search scale — HNSW vs IVF? (★★☆, ~55, [p.](../04-month3-theory-and-applied-ai/01-applied-ai-rag-multi-agent.md#Q6)) · How do you upgrade the embedding model or chunking without downtime? (★★☆, ~54, [p.](../04-month3-theory-and-applied-ai/01-applied-ai-rag-multi-agent.md#Q18)) · What is parent-child (small-to-big) retrieval? (★★☆, ~50, [p.](../04-month3-theory-and-applied-ai/01-applied-ai-rag-multi-agent.md#Q4)) · What is agentic RAG? (★★☆, ~50, [p.](../04-month3-theory-and-applied-ai/01-applied-ai-rag-multi-agent.md#Q14)) · Explain Recall@K, MRR and nDCG with an example. (★★☆, ~50, [p.](../04-month3-theory-and-applied-ai/01-applied-ai-rag-multi-agent.md#Q16)) · How do you keep the index fresh and handle deletes? (★★☆, ~50, [p.](../04-month3-theory-and-applied-ai/01-applied-ai-rag-multi-agent.md#Q17)) · When do you use query rewriting, multi-query or HyDE? (★★☆, ~45, [p.](../04-month3-theory-and-applied-ai/01-applied-ai-rag-multi-agent.md#Q10)) · What is GraphRAG, and when is it worth it? (★☆☆, ~30, [p.](../04-month3-theory-and-applied-ai/01-applied-ai-rag-multi-agent.md#Q13))

**Ch 9 — AI Agents — Fundamentals & Design:** ReAct vs plan-and-execute vs reflection — when do you use which? (★★☆, ~55, [p.](../04-month3-theory-and-applied-ai/05-ai-agents-fundamentals-and-design.md#Q5)) · Design the state for a loan-processing agent. (★★☆, ~45, [p.](../04-month3-theory-and-applied-ai/05-ai-agents-fundamentals-and-design.md#Q16))

**Ch 10 — Multi-Agent Systems, MCP, A2A & Frameworks:** MCP tools vs resources vs prompts? (★★☆, ~55, [p.](../04-month3-theory-and-applied-ai/08-multi-agent-systems-mcp-a2a-frameworks.md#Q14)) · LangGraph vs CrewAI — honest comparison? (★★☆, ~55, [p.](../04-month3-theory-and-applied-ai/08-multi-agent-systems-mcp-a2a-frameworks.md#Q16)) · Supervisor vs handoff (swarm) — when do you use which? (★★☆, ~50, [p.](../04-month3-theory-and-applied-ai/08-multi-agent-systems-mcp-a2a-frameworks.md#Q12)) · How do you run sub-agents in parallel and merge the results? (★★☆, ~50, [p.](../04-month3-theory-and-applied-ai/08-multi-agent-systems-mcp-a2a-frameworks.md#Q13)) · How do you evaluate and observe a multi-agent system? (★★☆, ~50, [p.](../04-month3-theory-and-applied-ai/08-multi-agent-systems-mcp-a2a-frameworks.md#Q17)) · stdio vs Streamable HTTP — which MCP transport when? (★★☆, ~45, [p.](../04-month3-theory-and-applied-ai/08-multi-agent-systems-mcp-a2a-frameworks.md#Q15))

**Ch 11 — LLMOps — Evals, Observability, Cost & Security:** Offline vs online evaluation — what's the difference? (★★☆, ~55, [p.](../04-month3-theory-and-applied-ai/06-llmops-evals-observability-security.md#Q10)) · How do you gate prompt or model changes in CI? (★★☆, ~55, [p.](../04-month3-theory-and-applied-ai/06-llmops-evals-observability-security.md#Q11)) · Prompt caching vs semantic caching — what's the difference? (★★☆, ~55, [p.](../04-month3-theory-and-applied-ai/06-llmops-evals-observability-security.md#Q13)) · Walk me through the OWASP Top 10 for LLM applications. (★★☆, ~55, [p.](../04-month3-theory-and-applied-ai/06-llmops-evals-observability-security.md#Q15)) · How do you prevent runaway cost — unbounded consumption? (★★☆, ~55, [p.](../04-month3-theory-and-applied-ai/06-llmops-evals-observability-security.md#Q18)) · How do you version and roll out prompts? (★★☆, ~50, [p.](../04-month3-theory-and-applied-ai/06-llmops-evals-observability-security.md#Q14)) · What is excessive agency, and how do you prevent it? (★★☆, ~50, [p.](../04-month3-theory-and-applied-ai/06-llmops-evals-observability-security.md#Q17)) · How do you prevent system prompt leakage and sensitive information disclosure? (★★☆, ~45, [p.](../04-month3-theory-and-applied-ai/06-llmops-evals-observability-security.md#Q16)) · How do you run n8n or workflow automation for enterprise clients in production? (★★☆, ~42, [p.](../04-month3-theory-and-applied-ai/06-llmops-evals-observability-security.md#Q19)) · What are the OpenTelemetry GenAI semantic conventions? (★★☆, ~40, [p.](../04-month3-theory-and-applied-ai/06-llmops-evals-observability-security.md#Q12))

**Ch 12 — Agentic AI in BFSI & AI Leadership:** How do you build the business case and measure ROI? (★★☆, ~60, [p.](../04-month3-theory-and-applied-ai/07-agentic-ai-bfsi-and-leadership.md#Q5)) · How do you set up AI governance and a CoE? (★★☆, ~58, [p.](../04-month3-theory-and-applied-ai/07-agentic-ai-bfsi-and-leadership.md#Q11)) · Which AI regulations apply to a bank you'd work with? (★★☆, ~55, [p.](../04-month3-theory-and-applied-ai/07-agentic-ai-bfsi-and-leadership.md#Q10)) · How do you plug agents into legacy core banking? (★★☆, ~52, [p.](../04-month3-theory-and-applied-ai/07-agentic-ai-bfsi-and-leadership.md#Q15)) · The ops team doesn't trust the agent — what do you do? (★★☆, ~50, [p.](../04-month3-theory-and-applied-ai/07-agentic-ai-bfsi-and-leadership.md#Q17))

**Ch 13 — Production Incident Scenarios:** K8s nodes OOM and the NAT bill triples (★★☆, ~62, [p.](../04-month3-theory-and-applied-ai/04-real-world-scenarios-2025-2027.md#Q10)) · Micro-frontend white screen in banking app (★★☆, ~60, [p.](../04-month3-theory-and-applied-ai/04-real-world-scenarios-2025-2027.md#Q9)) · An AI-generated PR shipped a tenant bug (★★☆, ~58, [p.](../04-month3-theory-and-applied-ai/04-real-world-scenarios-2025-2027.md#Q12)) · Next.js cache shows one user's data to another (★★☆, ~55, [p.](../04-month3-theory-and-applied-ai/04-real-world-scenarios-2025-2027.md#Q11))

**Ch 14 — Microservices Architecture & Patterns:** How do you retry safely? (★★☆, ~60, [p.](../04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#Q21)) · What is the transactional outbox pattern? (★★☆, ~60, [p.](../04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#Q22)) · How do you secure service-to-service calls? (★★☆, ~60, [p.](../04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#Q28)) · Blue-green vs canary vs rolling? Feature flags? (★★☆, ~60, [p.](../04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#Q30)) · REST vs gRPC vs GraphQL — when each? (★★☆, ~55, [p.](../04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#Q19)) · Is exactly-once delivery possible? (★★☆, ~55, [p.](../04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#Q23)) · How do you handle poison messages and DLQs? (★★☆, ~55, [p.](../04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#Q26)) · How do you version APIs without breaking clients? (★★☆, ~55, [p.](../04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#Q27)) · How do you revoke a JWT on logout across 10 services? (★★☆, ~55, [p.](../04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#Q29)) · What is service discovery? Client-side vs server-side? (★★☆, ~50, [p.](../04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#Q20)) · CQRS and event sourcing — what and when? (★★☆, ~50, [p.](../04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#Q24)) · How do you test microservices? What is contract testing? (★★☆, ~50, [p.](../04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#Q31)) · Kafka or RabbitMQ for payment events? (★★☆, ~45, [p.](../04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#Q25)) · What is a service mesh? Do you need one? (★☆☆, ~40, [p.](../04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#Q32)) · What is a twelve-factor app? (★☆☆, ~35, [p.](../04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#Q33))

**Ch 15 — Node.js Internals & Production Node:** How do you make a Node API faster? (★★☆, ~60, [p.](../../nodejs/01-nodejs-internals-eventloop-streams.md#Q20)) · What is EventEmitter? What is the MaxListeners warning? (★★☆, ~50, [p.](../../nodejs/01-nodejs-internals-eventloop-streams.md#Q17)) · Express vs Fastify vs NestJS? (★★☆, ~48, [p.](../../nodejs/01-nodejs-internals-eventloop-streams.md#Q19)) · How do you carry a request id across async calls? (★★☆, ~45, [p.](../../nodejs/01-nodejs-internals-eventloop-streams.md#Q18))

**Ch 16 — Databases & Caching — Postgres, MongoDB, Redis:** What is the ESR rule for MongoDB indexes? (★★☆, ~66, [p.](../03-month2-lld-react-python-db/05-db-mongo-postgres-coding-drills.md#Q22)) · "Too many connections" — how do you fix it? (★★☆, ~58, [p.](../03-month2-lld-react-python-db/05-db-mongo-postgres-coding-drills.md#Q21)) · Redis eviction policies and persistence? (★★☆, ~54, [p.](../03-month2-lld-react-python-db/05-db-mongo-postgres-coding-drills.md#Q24)) · How do you choose a shard key? (★★☆, ~50, [p.](../03-month2-lld-react-python-db/05-db-mongo-postgres-coding-drills.md#Q23)) · How do you build a distributed lock with Redis? Is Redlock safe? (★★☆, ~50, [p.](../03-month2-lld-react-python-db/05-db-mongo-postgres-coding-drills.md#Q25)) · What are partial, covering and GIN indexes? (★★☆, ~45, [p.](../03-month2-lld-react-python-db/05-db-mongo-postgres-coding-drills.md#Q19)) · Many workers poll one table. How do they not pick the same job? (★★☆, ~45, [p.](../03-month2-lld-react-python-db/05-db-mongo-postgres-coding-drills.md#Q20)) · Does MongoDB support transactions? (★☆☆, ~40, [p.](../03-month2-lld-react-python-db/05-db-mongo-postgres-coding-drills.md#Q26))

**Ch 17 — AWS Architecture:** Explain S3 storage classes and lifecycle rules. (★★☆, ~55, [p.](../../aws/01-aws-saa-and-microservices-qna.md#Q19)) · Design an event-driven serverless pipeline. (★★☆, ~52, [p.](../../aws/01-aws-saa-and-microservices-qna.md#Q23)) · How does cross-account access work with STS AssumeRole? (★★☆, ~50, [p.](../../aws/01-aws-saa-and-microservices-qna.md#Q18)) · How do you protect an API from DDoS and web attacks? (★★☆, ~50, [p.](../../aws/01-aws-saa-and-microservices-qna.md#Q21)) · What are the Well-Architected pillars? (★★☆, ~50, [p.](../../aws/01-aws-saa-and-microservices-qna.md#Q22)) · CloudWatch vs CloudTrail vs X-Ray? (★★☆, ~48, [p.](../../aws/01-aws-saa-and-microservices-qna.md#Q24)) · How do you design a DynamoDB partition key? (★★☆, ~45, [p.](../../aws/01-aws-saa-and-microservices-qna.md#Q20)) · How would you run a RAG or agent workload securely on AWS? (★★☆, ~45, [p.](../../aws/01-aws-saa-and-microservices-qna.md#Q25))

**Ch 18 — Docker & Kubernetes (EKS):** StatefulSet vs Deployment? When DaemonSet, Job, CronJob? (★★☆, ~58, [p.](../../aws/02-kubernetes-eks-ephemeral-envs.md#Q20)) · What is Helm? Helm vs Kustomize? (★★☆, ~55, [p.](../../aws/02-kubernetes-eks-ephemeral-envs.md#Q21)) · What is GitOps? How does ArgoCD work? (★★☆, ~52, [p.](../../aws/02-kubernetes-eks-ephemeral-envs.md#Q22)) · How do you run untrusted customer code safely in a shared cluster? (★★☆, ~40, [p.](../../aws/02-kubernetes-eks-ephemeral-envs.md#Q23))

**Ch 19 — JavaScript Core:** Currying and higher-order functions (★★☆, ~55, [p.](../../JS/01-js-core-closures-this-prototypes-qna.md#Q12)) · Map/Set vs WeakMap/WeakSet; ESM vs CommonJS (★★☆, ~45, [p.](../../JS/01-js-core-closures-this-prototypes-qna.md#Q13)) · Proxy and Reflect — how does reactivity work? (★★☆, ~40, [p.](../../JS/01-js-core-closures-this-prototypes-qna.md#Q15))

**Ch 20 — React Core:** Error boundaries — what do they catch? (★★☆, ~55, [p.](../../react/01-react-core-hooks-and-fiber-qna.md#Q12)) · useTransition vs useDeferredValue (★★☆, ~50, [p.](../../react/01-react-core-hooks-and-fiber-qna.md#Q13))

**Ch 21 — Next.js & Micro-Frontends:** What is hydration? Why hydration mismatch errors? (★★☆, ~55, [p.](../../react/02-nextjs-rsc-and-microfrontends.md#Q4)) · Middleware (proxy.ts) — what for? (★★☆, ~50, [p.](../../react/02-nextjs-rsc-and-microfrontends.md#Q7)) · Module Federation vs monorepo vs iframe vs single-spa (★★☆, ~45, [p.](../../react/02-nextjs-rsc-and-microfrontends.md#Q11)) · App Router vs Pages Router (★★☆, ~45, [p.](../../react/02-nextjs-rsc-and-microfrontends.md#Q12))

**Ch 22 — Frontend Architecture, Performance, Security & Testing:** How do you make a React app accessible? (★★☆, ~50, [p.](../04-month3-theory-and-applied-ai/02-frontend-react-nextjs-mfe.md#Q7)) · Chrome extension MV3 — what changed from MV2? (★☆☆, ~20, [p.](../04-month3-theory-and-applied-ai/02-frontend-react-nextjs-mfe.md#Q12)) · Low-latency voice client in the browser (★☆☆, ~20, [p.](../04-month3-theory-and-applied-ai/02-frontend-react-nextjs-mfe.md#Q14))

**Ch 34 — STAR Stories & Leadership Questions:** Do you have any questions for us? (★★☆, ~90, [p.](../06-month5-behavioral-and-mocks/01-star-stories-and-resume-audit.md#Q16)) · What are your strengths and weaknesses? (★★☆, ~70, [p.](../06-month5-behavioral-and-mocks/01-star-stories-and-resume-audit.md#Q15)) · Tell me about managing a difficult client or stakeholder. (★★☆, ~60, [p.](../06-month5-behavioral-and-mocks/01-star-stories-and-resume-audit.md#Q14)) · How do you keep up with AI, and how do you use it at work? (★★☆, ~60, [p.](../06-month5-behavioral-and-mocks/01-star-stories-and-resume-audit.md#Q17)) · How would you set up an AI CoE or AI governance? (★★☆, ~55, [p.](../06-month5-behavioral-and-mocks/01-star-stories-and-resume-audit.md#Q18)) · How do you hire and build a team? (★★☆, ~50, [p.](../06-month5-behavioral-and-mocks/01-star-stories-and-resume-audit.md#Q19)) · Where do you see yourself in five years? (★★☆, ~50, [p.](../06-month5-behavioral-and-mocks/01-star-stories-and-resume-audit.md#Q20))

<!-- GENERATED:END -->

## 5. Extra questions from the earlier bank

Questions from the v1 bank that live inside another answer (not as their own `## Q…`).
Keep them here so nothing from the earlier edition is lost. The other 70 of the
74 old questions are already inside the chapters (as a Q, a trap, a concept or a story).

| # | Question | Stars · Asked | Short answer hook (1 line) | Read in |
|---|---|---|---|---|
| 1 | Write `deepClone` that does not crash on circular references | ★★☆ · ~55 | Recurse; keep a `WeakMap` of seen objects and return the saved copy on repeat. In real code, `structuredClone` (no functions). | [inside JS Q10, p.](../../JS/01-js-core-closures-this-prototypes-qna.md#Q10) |
| 2 | TypeScript utility types — `Partial`, `Pick`, `Omit`, `Record`, `DeepReadonly` | ★★☆ · ~50 | Make new types from one source type, so API and MFE contracts never drift; `DeepReadonly` is a recursive mapped type. | [inside FE Q13, p.](../04-month3-theory-and-applied-ai/02-frontend-react-nextjs-mfe.md#Q13) |

## Quick revision

| Days left | Do this |
|---|---|
| 14+ | Sections 1–3, one chapter's questions per day, aloud |
| 7 | Sections 1 and 2, twice; mocks on weak ones |
| 1 | Section 1 only, then sleep |
