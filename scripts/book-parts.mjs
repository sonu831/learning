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
// Book map — Edition 2: four printed volumes (~200–300 A4 pages each) + one full HTML.
// Decision: .ai/decisions/2026-12-22-three-volume-deep-rewrite.md. Keep in sync with .ai/SPEC.md §3.
// `print: false` = chapter is in the full HTML only. PARTS (below) is the flat list
// used by the question bank, the lint and the full HTML edition.
// ---------------------------------------------------------------------------
export const VOLUMES = [
  {
    no: 1,
    slug: 'Vol1-JavaScript-Coding-and-Node',
    title: 'JavaScript, Coding Rounds & Node.js',
    subtitle: 'JS core · Round 1 & 2 coding (JS + DSA) · Node.js internals, coding and backend scenarios',
    parts: [
      {
        partTitle: 'Part 0 — Start Here',
        short: 'Start Here',
        chapters: [
          { title: 'How to Use This Book, Legend & Edition Notes', file: `${SF}/00-edition-notes.md`, topics: 'Stars, ask-frequency, badges, what changed' },
          { title: 'Must-Know First — The Non-Negotiables', file: `${SF}/00-must-know-first.md`, topics: 'Top concepts to know cold' },
          { title: '6-Month Interview Readiness Plan', file: `${SF}/00-START-HERE-2027-PLAN.md`, topics: 'Week-by-week plan, gates, daily routine', print: false },
        ],
      },
      {
        partTitle: 'Part I — JavaScript & Coding Rounds',
        short: 'JavaScript & Coding',
        chapters: [
          { title: 'JavaScript Core', file: 'JS/01-js-core-closures-this-prototypes-qna.md', topics: 'Event loop, closures, this, promises, polyfills, output puzzles' },
          { title: 'Coding Rounds 1 & 2 — JavaScript & DSA', file: `${SF}/02-month1-core-dsa-and-js/05-coding-rounds-1-and-2-dsa-and-js.md`, topics: '12 patterns, most-asked round 1 and round 2 problems, dry runs' },
        ],
      },
      {
        partTitle: 'Part II — Node.js',
        short: 'Node.js',
        chapters: [
          { title: 'Node.js Internals & Production Node', file: 'nodejs/01-nodejs-internals-eventloop-streams.md', topics: 'Event loop, libuv, streams, shutdown, coding, backend scenarios' },
        ],
      },
    ],
  },
  {
    no: 2,
    slug: 'Vol2-React-and-Frontend',
    title: 'React & Frontend',
    subtitle: 'React core · Next.js & micro-frontends · Frontend architecture · React machine-coding questions',
    parts: [
      {
        partTitle: 'Part I — React & Next.js',
        short: 'React & Next.js',
        chapters: [
          { title: 'React Core', file: 'react/01-react-core-hooks-and-fiber-qna.md', topics: 'Rendering, hooks, state, custom hooks, coding questions' },
          { title: 'Next.js & Micro-Frontends', file: 'react/02-nextjs-rsc-and-microfrontends.md', topics: 'SSR, RSC, hydration, caching, Module Federation' },
        ],
      },
      {
        partTitle: 'Part II — Frontend Architecture & Machine Coding',
        short: 'Frontend & Machine Coding',
        chapters: [
          { title: 'Frontend Architecture, Performance, Security & Testing', file: `${AI}/02-frontend-react-nextjs-mfe.md`, topics: 'Browser, Web Vitals, XSS/CSRF, a11y' },
          { title: 'React Machine-Coding Questions', file: `${M2}/03-react-ui-coding-drills.md`, topics: 'Typeahead, pagination, infinite scroll, forms, modal, kanban, chat' },
        ],
      },
    ],
  },
  {
    no: 3,
    slug: 'Vol3-System-Design-and-Architecture',
    title: 'System Design & Architecture',
    subtitle: 'How to answer · Microservices · Databases & caching · AWS · Kubernetes · System designs · Leadership stories',
    parts: [
      {
        partTitle: 'Part I — Market, Rounds & How to Answer',
        short: 'Market & Answering',
        chapters: [
          { title: 'Interview Rounds by Company Type & Region', file: `${MK}/00-round1-round2-indian-global-playbook.md`, topics: 'India service, mid-size, GCC, AI-consult; Dubai, EU, US' },
          { title: 'How to Answer Any Interview Question', file: `${MK}/04-how-to-answer-frameworks.md`, topics: 'Concept, design, incident, STAR, leadership' },
          { title: 'Service, Consulting & GCC Client-Scenario Rounds', file: `${MK}/03-tcs-wipro-infosys-midsize-gcc-guide.md`, topics: 'RFP, estimation, modernisation, presales' },
        ],
      },
      {
        partTitle: 'Part II — Microservices, Data & Cloud',
        short: 'Microservices & Cloud',
        chapters: [
          { title: 'Microservices Architecture & Patterns', file: `${AI}/03-backend-nodejs-aws-k8s.md`, topics: 'Gateway, saga, outbox, CQRS, Kafka vs RabbitMQ' },
          { title: 'Databases & Caching — Postgres, MongoDB, Redis', file: `${M2}/05-db-mongo-postgres-coding-drills.md`, topics: 'Indexes, isolation, locking, caching, sharding' },
          { title: 'AWS Architecture', file: 'aws/01-aws-saa-and-microservices-qna.md', topics: 'VPC, IAM, compute, DR, cost' },
          { title: 'Docker & Kubernetes (EKS)', file: 'aws/02-kubernetes-eks-ephemeral-envs.md', topics: 'Pods, probes, scaling, RBAC, troubleshooting' },
        ],
      },
      {
        partTitle: 'Part III — System Design',
        short: 'System Design',
        chapters: [
          { title: 'System Design: The 45-Minute Framework', file: 'system-design/README.md', topics: 'Steps, estimation, building blocks' },
          { title: 'Architecture Styles & Design Patterns', file: 'system-design/02-architecture-styles-and-design-patterns.md', topics: 'Monolith vs microservices, event-driven, serverless, hexagonal, SOLID, GoF' },
          { title: 'Distributed Systems Building Blocks', file: 'system-design/03-distributed-systems-building-blocks.md', topics: 'Consistent hashing, IDs, leader election, quorum, SLO, Bloom filter' },
          { title: 'Most-Asked System Design Questions', file: 'system-design/04-most-asked-system-design-questions.md', topics: 'How to tackle each, follow-ups they ask' },
          { title: 'Design: URL Shortener & Analytics', file: `${SD}/07-url-shortener-and-analytics-pipeline.md`, topics: 'Classic warm-up design' },
          { title: 'Design: Rate Limiter & API Gateway', file: `${SD}/05-distributed-rate-limiter-and-api-gateway.md`, topics: 'Classic' },
          { title: 'Design: Idempotent Payments & Ledger', file: `${SD}/06-idempotent-payment-and-ledger-system.md`, topics: 'Fintech classic' },
          { title: 'Design: Ephemeral K8s Sandboxes (Alkami)', file: `${SD}/03-alkami-k8s-ephemeral-sandboxes.md`, topics: 'Anchor project' },
          { title: 'Design: Notifications & Activity Feed', file: `${SD}/08-realtime-notifications-and-activity-feed.md`, topics: 'Classic' },
          { title: 'Design: Webhooks & Job Scheduler', file: `${SD}/09-distributed-webhook-and-job-scheduler.md`, topics: 'Classic', print: false },
          { title: 'Design: Autocomplete & Hybrid Search', file: `${SD}/10-scalable-autocomplete-and-hybrid-search.md`, topics: 'Search + AI', print: false },
        ],
      },
      {
        partTitle: 'Part IV — Leadership',
        short: 'Leadership',
        chapters: [
          { title: 'STAR Stories & Leadership Questions', file: `${BH}/01-star-stories-and-resume-audit.md`, topics: 'Projects, conflict, delivery, AD-level' },
        ],
      },
    ],
  },
  {
    no: 4,
    slug: 'Vol4-Applied-AI-and-Agents',
    title: 'Applied AI & Agents',
    subtitle: 'LLM basics · RAG · AI agents · Multi-agent, MCP & A2A · Evals & security · BFSI agentic AI · AI system designs',
    parts: [
      {
        partTitle: 'Part I — Applied AI',
        short: 'Applied AI',
        chapters: [
          { title: 'AI Foundations in Plain English', file: `${AI}/00-ai-foundations-plain-english.md`, topics: 'Tokens, embeddings, context, prompting, fine-tuning' },
          { title: 'RAG End-to-End', file: `${AI}/01-applied-ai-rag-multi-agent.md`, topics: 'Chunking, hybrid search, rerank, evals, ACLs' },
          { title: 'AI Agents — Fundamentals & Design', file: `${AI}/05-ai-agents-fundamentals-and-design.md`, topics: 'Agent loop, ReAct, tools, memory, LangGraph, HITL' },
          { title: 'Multi-Agent Systems, MCP, A2A & Frameworks', file: `${AI}/08-multi-agent-systems-mcp-a2a-frameworks.md`, topics: 'Supervisor, handoff, MCP, A2A, framework choice' },
          { title: 'LLMOps — Evals, Observability, Cost & Security', file: `${AI}/06-llmops-evals-observability-security.md`, topics: 'Evals, tracing, guardrails, OWASP LLM, access control' },
          { title: 'Agentic AI in BFSI & AI Leadership', file: `${AI}/07-agentic-ai-bfsi-and-leadership.md`, topics: 'KYC, lending, AML, RPA, regulation, AD questions' },
          { title: 'Production Incident Scenarios', file: `${AI}/04-real-world-scenarios-2025-2027.md`, topics: 'Agent cost blow-up, RAG leak, injection, outages' },
        ],
      },
      {
        partTitle: 'Part II — AI System Design',
        short: 'AI System Design',
        chapters: [
          { title: 'Design: Multi-Tenant RAG Platform (Fuel-ix)', file: `${SD}/01-fuelix-multi-tenant-rag-platform.md`, topics: 'Anchor project' },
          { title: 'Design: Multi-Agent Log Triage (ADEPT)', file: `${SD}/02-adept-multi-agent-log-triage.md`, topics: 'Anchor project' },
          { title: 'Design: Agentic Loan & KYC Automation (BFSI)', file: `${SD}/11-agentic-loan-kyc-automation-bfsi.md`, topics: 'JD-aligned design' },
          { title: 'Design: Real-Time Text & Voice Translation (TELUS)', file: `${SD}/04-telus-realtime-text-voice-translation.md`, topics: 'Anchor project', print: false },
        ],
      },
      {
        partTitle: 'Part III — Question Bank & Final Revision',
        short: 'Revision',
        chapters: [
          { title: 'Master Question Bank (all volumes)', file: `${MK}/02-complete-skill-question-bank-with-star-ratings.md`, topics: 'Every question, stars, ask-frequency' },
          { title: 'Final Revision & Interview-Day Checklist', file: `${BH}/02-master-2027-checklist.md`, topics: 'Last 2 weeks, day-of checklist', print: false },
        ],
      },
    ],
  },
];

/** Flat part list (all volumes, in order), with the volume number on every part. */
export const PARTS = VOLUMES.flatMap((v) => v.parts.map((p) => ({ ...p, volume: v.no, partTitle: `Vol ${v.no} · ${p.partTitle}` })));

/** file -> volume number, for "see Vol 2" cross-references in print. */
export const FILE_VOLUME = new Map(VOLUMES.flatMap((v) => v.parts.flatMap((p) => p.chapters.map((c) => [c.file, v.no]))));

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
