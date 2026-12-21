/**
 * `print: false` = kept in the full HTML edition only, left out of the printed core PDF
 * (keeps the print near 200 pages). Book map shared by the PDF builder and the question-bank generator. Keep in sync with .ai/SPEC.md §3. */
export const SF = 'staff-architect-forge';
export const AI = `${SF}/04-month3-theory-and-applied-ai`;
export const SD = `${SF}/05-month4-staff-system-design`;
export const MK = `${SF}/01-market-playbook`;
export const BH = `${SF}/06-month5-behavioral-and-mocks`;
export const M2 = `${SF}/03-month2-lld-react-python-db`;

// ---------------------------------------------------------------------------
// Book map — keep in sync with .ai/SPEC.md §3
// ---------------------------------------------------------------------------
export const PARTS = [
  {
    partTitle: 'Part 0 — Start Here',
    short: 'Start Here',
    chapters: [
      { title: 'How to Use This Book, Legend & Edition Notes', file: `${SF}/00-edition-notes.md`, topics: 'Stars, ask-frequency, badges, what changed' },
      { title: 'Must-Know First — The Non-Negotiables', file: `${SF}/00-must-know-first.md`, topics: 'Top concepts to know cold, AI first' },
      { title: '6-Month Interview Readiness Plan', file: `${SF}/00-START-HERE-2027-PLAN.md`, topics: 'Week-by-week plan, gates, daily routine', print: false },
    ],
  },
  {
    partTitle: 'Part I — Market, Rounds & How to Answer',
    short: 'Market & Answering',
    chapters: [
      { title: 'Interview Rounds by Company Type & Region', file: `${MK}/00-round1-round2-indian-global-playbook.md`, topics: 'India service, mid-size, GCC, AI-consult; Dubai, EU, US' },
      { title: 'How to Answer Any Interview Question', file: `${MK}/04-how-to-answer-frameworks.md`, topics: 'Concept, design, agent, incident, STAR, leadership' },
      { title: 'Service, Consulting & GCC Client-Scenario Rounds', file: `${MK}/03-tcs-wipro-infosys-midsize-gcc-guide.md`, topics: 'RFP, estimation, modernisation, presales' },
    ],
  },
  {
    partTitle: 'Part II — Applied AI: Agents, Multi-Agent Systems & RAG',
    short: 'Applied AI',
    chapters: [
      { title: 'AI Foundations in Plain English', file: `${AI}/00-ai-foundations-plain-english.md`, topics: 'Tokens, embeddings, context, prompting, fine-tuning' },
      { title: 'RAG End-to-End', file: `${AI}/01-applied-ai-rag-multi-agent.md`, topics: 'Chunking, hybrid search, rerank, evals, ACLs' },
      { title: 'AI Agents — Fundamentals & Design', file: `${AI}/05-ai-agents-fundamentals-and-design.md`, topics: 'Agent loop, ReAct, tools, memory, LangGraph, HITL' },
      { title: 'Multi-Agent Systems, MCP, A2A & Frameworks', file: `${AI}/08-multi-agent-systems-mcp-a2a-frameworks.md`, topics: 'Supervisor, handoff, MCP, A2A, framework choice' },
      { title: 'LLMOps — Evals, Observability, Cost & Security', file: `${AI}/06-llmops-evals-observability-security.md`, topics: 'Evals, tracing, guardrails, OWASP LLM, access control' },
      { title: 'Agentic AI in BFSI & AI Leadership', file: `${AI}/07-agentic-ai-bfsi-and-leadership.md`, topics: 'KYC, lending, claims, AML, RPA, regulation, AD questions' },
      { title: 'Production Incident Scenarios', file: `${AI}/04-real-world-scenarios-2025-2027.md`, topics: 'Agent cost blow-up, RAG leak, injection, outages' },
    ],
  },
  {
    partTitle: 'Part III — Microservices, Backend, Data & Cloud',
    short: 'Microservices & Cloud',
    chapters: [
      { title: 'Microservices Architecture & Patterns', file: `${AI}/03-backend-nodejs-aws-k8s.md`, topics: 'Gateway, saga, outbox, CQRS, Kafka vs RabbitMQ, patterns' },
      { title: 'Node.js Internals & Production Node', file: 'nodejs/01-nodejs-internals-eventloop-streams.md', topics: 'Event loop, libuv, streams, shutdown' },
      { title: 'Databases & Caching — Postgres, MongoDB, Redis', file: `${M2}/05-db-mongo-postgres-coding-drills.md`, topics: 'Indexes, isolation, locking, caching, CAP' },
      { title: 'AWS Architecture', file: 'aws/01-aws-saa-and-microservices-qna.md', topics: 'VPC, IAM, compute, DR, cost' },
      { title: 'Docker & Kubernetes (EKS)', file: 'aws/02-kubernetes-eks-ephemeral-envs.md', topics: 'Pods, probes, scaling, RBAC, troubleshooting' },
    ],
  },
  {
    partTitle: 'Part IV — Frontend',
    short: 'Frontend',
    chapters: [
      { title: 'JavaScript Core', file: 'JS/01-js-core-closures-this-prototypes-qna.md', topics: 'Event loop, closures, this, promises' },
      { title: 'React Core', file: 'react/01-react-core-hooks-and-fiber-qna.md', topics: 'Rendering, hooks, state, React 19' },
      { title: 'Next.js & Micro-Frontends', file: 'react/02-nextjs-rsc-and-microfrontends.md', topics: 'SSR, RSC, caching, Module Federation' },
      { title: 'Frontend Architecture, Performance, Security & Testing', file: `${AI}/02-frontend-react-nextjs-mfe.md`, topics: 'Web Vitals, XSS/CSRF, a11y, design systems' },
      { title: 'React Machine-Coding Patterns', file: `${M2}/03-react-ui-coding-drills.md`, topics: 'Typeahead, streaming chat, grids', print: false },
    ],
  },
  {
    partTitle: 'Part V — System Design',
    short: 'System Design',
    chapters: [
      { title: 'System Design: The 45-Minute Framework', file: 'system-design/README.md', topics: 'Steps, estimation, building blocks, question list' },
      { title: 'Design: Multi-Tenant RAG Platform (Fuel-ix)', file: `${SD}/01-fuelix-multi-tenant-rag-platform.md`, topics: 'Anchor project' },
      { title: 'Design: Multi-Agent Log Triage (ADEPT)', file: `${SD}/02-adept-multi-agent-log-triage.md`, topics: 'Anchor project' },
      { title: 'Design: Agentic Loan & KYC Automation (BFSI)', file: `${SD}/11-agentic-loan-kyc-automation-bfsi.md`, topics: 'JD-aligned design' },
      { title: 'Design: Ephemeral K8s Sandboxes (Alkami)', file: `${SD}/03-alkami-k8s-ephemeral-sandboxes.md`, topics: 'Anchor project' },
      { title: 'Design: Rate Limiter & API Gateway', file: `${SD}/05-distributed-rate-limiter-and-api-gateway.md`, topics: 'Classic' },
      { title: 'Design: Idempotent Payments & Ledger', file: `${SD}/06-idempotent-payment-and-ledger-system.md`, topics: 'Fintech classic' },
      { title: 'Design: Notifications & Activity Feed', file: `${SD}/08-realtime-notifications-and-activity-feed.md`, topics: 'Classic', print: false },
      { title: 'Design: Webhooks & Job Scheduler', file: `${SD}/09-distributed-webhook-and-job-scheduler.md`, topics: 'Classic', print: false },
      { title: 'Design: Autocomplete & Hybrid Search', file: `${SD}/10-scalable-autocomplete-and-hybrid-search.md`, topics: 'Search + AI', print: false },
    ],
  },
  {
    partTitle: 'Part VI — Leadership, Question Bank & Final Revision',
    short: 'Leadership & Revision',
    chapters: [
      { title: 'STAR Stories & Leadership Questions', file: `${BH}/01-star-stories-and-resume-audit.md`, topics: 'Projects, conflict, delivery, AD-level' },
      { title: 'Master Question Bank', file: `${MK}/02-complete-skill-question-bank-with-star-ratings.md`, topics: 'Every question, stars, ask-frequency, page' },
      { title: 'Final Revision & Interview-Day Checklist', file: `${BH}/02-master-2027-checklist.md`, topics: 'Last 2 weeks, day-of checklist', print: false },
    ],
  },
];

export const PRD_PARTS = [
  {
    partTitle: 'Preparation PRD, Plan & Market',
    short: 'PRD & Plan',
    chapters: [
      { title: 'Preparation PRD (Scope, Targets, Gates)', file: 'PRD.md', topics: 'Goals, personas, KPIs' },
      { title: '6-Month Interview Readiness Plan', file: `${SF}/00-START-HERE-2027-PLAN.md`, topics: 'Weekly plan' },
      { title: 'Interview Rounds by Company Type & Region', file: `${MK}/00-round1-round2-indian-global-playbook.md`, topics: 'Rounds' },
      { title: 'Coding Round Matrix (Runnable Drills)', file: `${MK}/01-2026-2027-company-coding-matrix.md`, topics: 'npm test mapping' },
      { title: 'Final Revision & Interview-Day Checklist', file: `${BH}/02-master-2027-checklist.md`, topics: 'Checklist' },
    ],
  },
];
