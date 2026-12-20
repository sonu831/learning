# Learning & Interview Readiness 2027 (`learning-interview-readiness-2027`)

<!-- PROJECT_HEADER_START -->
> **Project:** `learning-interview-readiness-2027` — **Learning & Interview Readiness 2027**
> **Owner:** Yogendra Singh | Staff Full Stack & AI Engineer | Solutions Architect (`13 years (05/2014 – Present)`, AWS Certified Solutions Architect – Associate (SAA-C03))
> **Focus:** Staff Full Stack & AI Architect Atlas — Production Engineering, Distributed Systems, Applied AI & Coding Suites
> **Active Cycle:** `2027` (10-Week Focused Runbook (2–3 Months, 2027)) — reusable across future cycles via [profile/resume-profile.json](./profile/resume-profile.json)
<!-- PROJECT_HEADER_END -->

---

## 1. Quick Commands

```bash
make setup                            # Copy .env.example -> .env & install dependencies
make test                             # Run all 87 JS, Node.js, TypeScript & Python suites
make pdf                              # Smart incremental rebuild of Textbook & PRD PDFs
make watch                            # Auto-rebuild PDFs whenever any study file changes
make sync                             # Sync resume profile & v2027.x year/read tags across repo
make list                             # View 2027 reading progress & dates for all chapters
make read FILE=react/01               # Mark a file as read today
```

---

## 2. Live Resume Profile (Auto-Synced from `profile/resume-profile.json`)

<!-- RESUME_PROFILE_START -->
> **Synced Resume Snapshot:** `v1.0.0` | **Prep Year:** `2027` | **Source:** `resume/Yogenddra_Resume_Latest_2027.docx` (`sha256:dfbde8a7e6a1`) | **Last Synced:** `2026-12-20`
- **Candidate:** Yogendra Singh — Staff Full Stack & AI Engineer | Solutions Architect (13 years (05/2014 – Present))
- **Certification:** AWS Certified Solutions Architect – Associate (SAA-C03)
- **Core Stack:** React.js, Next.js, Micro-Frontends (Module Federation), TypeScript, JavaScript (ES6+), Redux, Design Systems, Node.js, Express.js, REST APIs, Microservices, AWS (SAA-C03), Kubernetes (EKS), Docker, CI/CD, RAG (Hybrid BM25 + Vector + RRF), Multi-Agent Systems (LangGraph.js / Custom DAG), LLM SDKs (@anthropic-ai/sdk, openai, Vercel AI SDK), Schema & Guardrails (Zod, HITL, OTel), Vector Databases (pgvector, Qdrant), Workflow Automation (n8n Queue Mode, BullMQ), PostgreSQL, MongoDB, Redis, RabbitMQ, Datadog, OpenTelemetry, Jest
- **Target Roles:** Staff Full Stack & AI Engineer | Lead AI Solution Engineer | Solutions Architect
- **Anchor Projects:**
- **ADEPT Multi-Agent & RAG Production Log Triage** (*Alkami Technology, 07/2025 – Present*): Automated log analysis and root-cause triage; Spec-Driven Development with Claude & GitHub Copilot
- **Alkami SDK Dockerization & K8s Ephemeral Environments** (*Alkami Technology, 07/2025 – Present*): Used daily by 3,000+ financial institution customers; Seek the Answer Award (2026) & Fan Favorite Hackathon (2026)
- **Fuel-ix Enterprise AI Platform & Shared Design System** (*TELUS International, 05/2020 – 07/2025*): Led 8-dev team; built shared UI design system, AI usage analytics, RAG prompt management; Spotlight & Client Excellence Awards
- **70+ Language Text & Voice Translation + Chrome/CRM Plugins** (*TELUS International, 05/2020 – 07/2025*): Next.js + Node.js REST platform, MV3 Chrome Extension, Zendesk/Helpshift plugins, low-latency Voice app
- **Passkey/Pago AWS APIs & First React Migration** (*Cvent, 05/2017 – 12/2018*): Cut cloud deployment costs by 15% and led first production migration to React.js
- **GSK JD Portal SPA** (*Cognizant, 05/2014 – 05/2017*): 50,000+ global users; +30% HR workflow efficiency
<!-- RESUME_PROFILE_END -->

---

## 3. Complete Table of Contents (All Markdown Guides & Runnable Suites)

> **Tip:** Press `Cmd+F` / `Ctrl+F` on this page to jump straight to any topic, company, or `.md` file.

### A. Strategy, PRD & Market Playbook
| File | Description | Tags |
|---|---|---|
| [PRD.md](./PRD.md) | Product Requirements Document: scope, target loops, pass gates & KPIs | `#PRD` `#2027-Plan` |
| [00-START-HERE-2027-PLAN.md](./staff-architect-forge/00-START-HERE-2027-PLAN.md) | Concrete 20-week (Jan–May 2027) execution roadmap & monthly gates | `#Roadmap` `#2027-Plan` |
| [01-market-playbook/README.md](./staff-architect-forge/01-market-playbook/README.md) | Market Playbook folder index | `#Index` |
| [00-round1-round2-indian-global-playbook.md](./staff-architect-forge/01-market-playbook/00-round1-round2-indian-global-playbook.md) | India & Global Round 1–2 breakdown (EPAM, MongoDB, Atlassian, Razorpay, Flipkart, Swiggy) | `#R1-Screen` `#R2-MachineCoding` |
| [01-2026-2027-company-coding-matrix.md](./staff-architect-forge/01-market-playbook/01-2026-2027-company-coding-matrix.md) | Company-by-company coding matrix (Product, Service & GCC) mapped to your profile | `#Company-Matrix` `#GCC` |
| [02-complete-skill-question-bank-with-star-ratings.md](./staff-architect-forge/01-market-playbook/02-complete-skill-question-bank-with-star-ratings.md) | **74-Question Master Bank** with `★★★` / `★★☆` / `★☆☆` weightage across Product, Service & GCC | `#Star-Ratings` `#All-Skills` |
| [03-tcs-wipro-infosys-midsize-gcc-guide.md](./staff-architect-forge/01-market-playbook/03-tcs-wipro-infosys-midsize-gcc-guide.md) | **TCS, Wipro, Infosys, Mid-Size & GCC Playbook** (AWS 3-Tier VPC, OAuth2 Rotation, RFPs, Prototype Pollution) | `#TCS` `#Wipro` `#Infosys` `#GCC` |

### B. JavaScript, TypeScript, React, Node.js, AWS & Kubernetes (Domain Tracks)
| File | Description | Tags |
|---|---|---|
| [JS/README.md](./JS/README.md) | JavaScript & Legacy DSA archive index | `#JavaScript` `#Index` |
| [JS/01-js-core-closures-this-prototypes-qna.md](./JS/01-js-core-closures-this-prototypes-qna.md) | Closures, TDZ, `this` rules, Prototypes, `WeakMap`, `Proxy`, Event Loop, ESM vs CJS | `#JavaScript` `#R1-Screen` |
| [JS/02-js-polyfills-and-output-puzzles.js](./JS/02-js-polyfills-and-output-puzzles.js) | Runnable polyfills (`myBind`, `myCall`, `myReduce`, `deepMerge`, `deepFreeze`, `queryString`) | `#JavaScript` `#6-Suites` |
| [JS/SaiRamSomanaboina/readme.md](./JS/SaiRamSomanaboina/readme.md) | Legacy JSON & Object Manipulation practice notes | `#Archive` |
| [react/README.md](./react/README.md) | React, Next.js & MFE folder index | `#React` `#Index` |
| [react/01-react-core-hooks-and-fiber-qna.md](./react/01-react-core-hooks-and-fiber-qna.md) | Re-renders, Fiber lanes (`useTransition`/`useDeferredValue`), Keys, Error Boundaries, Leaks | `#React` `#R1-Screen` |
| [react/02-nextjs-rsc-and-microfrontends.md](./react/02-nextjs-rsc-and-microfrontends.md) | Next.js RSC vs SSR, 4 Caching Layers, Module Federation Singletons & CSS Isolation | `#NextJS` `#MFE` |
| [nodejs/README.md](./nodejs/README.md) | Node.js Internals & Backend index | `#NodeJS` `#Index` |
| [nodejs/01-nodejs-internals-eventloop-streams.md](./nodejs/01-nodejs-internals-eventloop-streams.md) | `libuv` 6 phases, `nextTick` vs `setImmediate`, `worker_threads`, `pipeline`, `SIGTERM` | `#NodeJS` `#R1-Screen` |
| [nodejs/02-nodejs-coding-and-output-traps.js](./nodejs/02-nodejs-coding-and-output-traps.js) | Runnable Node.js I/O Event Loop traps, NDJSON backpressure & graceful shutdown | `#NodeJS` `#4-Suites` |
| [aws/README.md](./aws/README.md) | AWS & Kubernetes index | `#AWS` `#Index` |
| [aws/01-aws-saa-and-microservices-qna.md](./aws/01-aws-saa-and-microservices-qna.md) | ECS/EKS/Lambda, VPC Endpoints, NAT cost cuts, ALB vs API GW, S3 Multipart, IMDSv2/IRSA | `#AWS` `#SAA-C03` |
| [aws/02-kubernetes-eks-ephemeral-envs.md](./aws/02-kubernetes-eks-ephemeral-envs.md) | `NetworkPolicy`, `ResourceQuota`, Probes, KEDA scale-to-zero, Non-Root Dockerfiles | `#Kubernetes` `#Docker` |

### C. Coding, LLD, React UI, Python AI & Databases (`02-month1` & `03-month2`)
| File | Description | Tags |
|---|---|---|
| [02-month1-core-dsa-and-js/README.md](./staff-architect-forge/02-month1-core-dsa-and-js/README.md) | Month 1 Core DSA & JS Async index | `#M1-Jan2027` `#Index` |
| [01-basic-to-intermediate-dsa.js](./staff-architect-forge/02-month1-core-dsa-and-js/01-basic-to-intermediate-dsa.js) | 15 runnable Basic-to-Intermediate DSA suites | `#DSA-Basic` `#15-Suites` |
| [02-advanced-dsa-trees-graphs-dp.js](./staff-architect-forge/02-month1-core-dsa-and-js/02-advanced-dsa-trees-graphs-dp.js) | 12 runnable Advanced DSA suites (Trees, Graphs, Dijkstra, Intervals, DP) | `#DSA-Adv` `#12-Suites` |
| [03-js-async-machine-coding.js](./staff-architect-forge/02-month1-core-dsa-and-js/03-js-async-machine-coding.js) | 18 runnable JS/Async suites (`LRUCache`, `TTLCache`, `promisePool`, `CircuitBreaker`, `SSE`, `Trie`) | `#JS-Async` `#18-Suites` |
| [04-typescript-staff-challenges.ts](./staff-architect-forge/02-month1-core-dsa-and-js/04-typescript-staff-challenges.ts) | 4 runnable TypeScript Staff suites (`DeepReadonly`, Template-Literal EventBus, `Result`, Guards) | `#TypeScript` `#4-Suites` |
| [03-month2-lld-react-python-db/README.md](./staff-architect-forge/03-month2-lld-react-python-db/README.md) | Month 2 India LLD, React, Python & DB index | `#M2-Feb2027` `#Index` |
| [01-lld-machine-coding-solutions.js](./staff-architect-forge/03-month2-lld-react-python-db/01-lld-machine-coding-solutions.js) | 4 runnable India Round-2 LLD suites (Splitwise, Notifications, Pub/Sub + DLQ, Flash Sale TTL) | `#LLD` `#4-Suites` |
| [02-2026-india-profile-coding-pack.js](./staff-architect-forge/03-month2-lld-react-python-db/02-2026-india-profile-coding-pack.js) | 9 runnable 2026 profile suites (`KeyedTaskQueue`, Cursor, `IdempotentExecutor`, Sub-Agents, Chunker) | `#2026-Pack` `#9-Suites` |
| [03-react-ui-coding-drills.md](./staff-architect-forge/03-month2-lld-react-python-db/03-react-ui-coding-drills.md) | 10 React UI patterns (`useAsyncSearch`, SSE Chat, `RemoteErrorBoundary`, Combobox, Grid, Card Input) | `#React-UI` `#R2-MachineCoding` |
| [04-python-ai-bridge-drills.py](./staff-architect-forge/03-month2-lld-react-python-db/04-python-ai-bridge-drills.py) | 7 optional Python AI bridge suites (`async_pool`, RRF, Rate Limiter) | `#Python` `#7-Suites` |
| [05-db-mongo-postgres-coding-drills.md](./staff-architect-forge/03-month2-lld-react-python-db/05-db-mongo-postgres-coding-drills.md) | MongoDB ESR, Shard Keys, OCC `__v`, Postgres Keyset Pagination & `FOR UPDATE SKIP LOCKED` | `#MongoDB` `#PostgreSQL` |
| [06-js-applied-ai-rag-agents-drills.js](./staff-architect-forge/03-month2-lld-react-python-db/06-js-applied-ai-rag-agents-drills.js) | **6 Pure-JS AI Suites:** Chunking, Tenant Vector Search, BM25+RRF, Bounded Agents, Zod Guard, Cache Key | `#JavaScript` `#AppliedAI` `#6-Suites` |

### D. Applied AI, Deep Theory & Real-World Scenarios (`04-month3`)
| File | Description | Tags |
|---|---|---|
| [04-month3-theory-and-applied-ai/README.md](./staff-architect-forge/04-month3-theory-and-applied-ai/README.md) | Month 3 Theory & Applied AI index | `#M3-Mar2027` `#Index` |
| [01-applied-ai-rag-multi-agent.md](./staff-architect-forge/04-month3-theory-and-applied-ai/01-applied-ai-rag-multi-agent.md) | 15 Deep Q&As: Hybrid RAG, RAGAS Evals, Multi-Agent Guardrails, Multi-Tenant ACLs, n8n Queue Mode | `#AppliedAI` `#RAG` |
| [02-frontend-react-nextjs-mfe.md](./staff-architect-forge/04-month3-theory-and-applied-ai/02-frontend-react-nextjs-mfe.md) | 15 Deep Q&As: MFE, Fiber, Next.js Caching, LCP/INP, Heap Leaks, Chrome MV3, `AudioWorklet` | `#Frontend` `#MFE` |
| [03-backend-nodejs-aws-k8s.md](./staff-architect-forge/04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md) | 15 Deep Q&As: `libuv`, Backpressure, Idempotency, Redis Stampede, Postgres, Saga/Outbox, EKS, AWS | `#Backend` `#AWS` `#K8s` |
| [04-real-world-scenarios-2025-2027.md](./staff-architect-forge/04-month3-theory-and-applied-ai/04-real-world-scenarios-2025-2027.md) | 8 Production Scenarios (2025–2027): MCP on EKS, \$5K Agent Loop Guardrails, MFE Crash, NAT Bill | `#RealWorld` `#2025-2027` |

### E. Staff System Design — 10 Complete Blueprints (`system-design/` & `05-month4`)
| File | Description | Tags |
|---|---|---|
| [system-design/README.md](./system-design/README.md) | 45-Min Staff Whiteboard Framework & DB/Cache/Queue Decision Matrix | `#SystemDesign` `#Index` |
| [05-month4-staff-system-design/README.md](./staff-architect-forge/05-month4-staff-system-design/README.md) | Month 4 System Design folder index | `#M4-Apr2027` `#Index` |
| [01-fuelix-multi-tenant-rag-platform.md](./staff-architect-forge/05-month4-staff-system-design/01-fuelix-multi-tenant-rag-platform.md) | Multi-Tenant Enterprise RAG & Prompt Platform (Fuel-ix Style) | `#Resume-Anchor` `#RAG` |
| [02-adept-multi-agent-log-triage.md](./staff-architect-forge/05-month4-staff-system-design/02-adept-multi-agent-log-triage.md) | Multi-Agent Production Log Triage System (ADEPT Style) | `#Resume-Anchor` `#MultiAgent` |
| [03-alkami-k8s-ephemeral-sandboxes.md](./staff-architect-forge/05-month4-staff-system-design/03-alkami-k8s-ephemeral-sandboxes.md) | Ephemeral K8s Developer Sandboxes for 3,000+ Customers (Alkami SDK) | `#Resume-Anchor` `#K8s` |
| [04-telus-realtime-text-voice-translation.md](./staff-architect-forge/05-month4-staff-system-design/04-telus-realtime-text-voice-translation.md) | Real-Time 70+ Language Text & Voice Translation Pipeline (TELUS Style) | `#Resume-Anchor` `#Audio` |
| [05-distributed-rate-limiter-and-api-gateway.md](./staff-architect-forge/05-month4-staff-system-design/05-distributed-rate-limiter-and-api-gateway.md) | Distributed Rate Limiter & API Gateway (Redis Lua + Token Bucket) | `#Classic-HLD` |
| [06-idempotent-payment-and-ledger-system.md](./staff-architect-forge/05-month4-staff-system-design/06-idempotent-payment-and-ledger-system.md) | Idempotent Payment & Double-Entry Ledger System | `#Fintech` |
| [07-url-shortener-and-analytics-pipeline.md](./staff-architect-forge/05-month4-staff-system-design/07-url-shortener-and-analytics-pipeline.md) | URL Shortener & ClickHouse Analytics Pipeline | `#Classic-HLD` |
| [08-realtime-notifications-and-activity-feed.md](./staff-architect-forge/05-month4-staff-system-design/08-realtime-notifications-and-activity-feed.md) | Real-Time Notifications & Activity Feed Platform | `#Classic-HLD` |
| [09-distributed-webhook-and-job-scheduler.md](./staff-architect-forge/05-month4-staff-system-design/09-distributed-webhook-and-job-scheduler.md) | Distributed Webhook Delivery & Job Scheduler | `#Fintech` `#n8n` |
| [10-scalable-autocomplete-and-hybrid-search.md](./staff-architect-forge/05-month4-staff-system-design/10-scalable-autocomplete-and-hybrid-search.md) | Scalable Typeahead Autocomplete & Hybrid Search | `#AISearch` |

### F. Behavioral, Master Checklist, Scorecard & Forge Hub (`06-month5`)
| File | Description | Tags |
|---|---|---|
| [staff-architect-forge/README.md](./staff-architect-forge/README.md) | Complete 5-Month Forge Master Index | `#Forge` `#Index` |
| [06-month5-behavioral-and-mocks/README.md](./staff-architect-forge/06-month5-behavioral-and-mocks/README.md) | Month 5 Behavioral & Mocks index | `#M5-May2027` `#Index` |
| [01-star-stories-and-resume-audit.md](./staff-architect-forge/06-month5-behavioral-and-mocks/01-star-stories-and-resume-audit.md) | Synced Resume Snapshot, Reality Checks & 6 Staff STAR Stories | `#HM-BarRaiser` `#STAR` |
| [02-master-2027-checklist.md](./staff-architect-forge/06-month5-behavioral-and-mocks/02-master-2027-checklist.md) | Complete Coding (Levels 1–6) & System Design Mastery Checklist | `#Master-Checklist` |
| [03-mock-interview-scorecard-log.md](./staff-architect-forge/06-month5-behavioral-and-mocks/03-mock-interview-scorecard-log.md) | Mock Interview Scores (/10), Weak Spots & Remediation Log | `#Scorecard` |

### G. AI Agent Onboarding, Spec, Memory, Rules & Workspace Skills
| File | Description | Tags |
|---|---|---|
| [AGENTS.md](./AGENTS.md) | Universal AI agent entry point (Antigravity, Codex, OpenCode) | `#AI-Context` `#Rules` |
| [CLAUDE.md](./CLAUDE.md) | Claude Code repository instructions | `#AI-Context` `#Claude` |
| [.github/copilot-instructions.md](./.github/copilot-instructions.md) | GitHub Copilot coding & doc standards | `#AI-Context` `#Copilot` |
| [.ai/SPEC.md](./.ai/SPEC.md) | Formal Spec-Driven Development specification & invariants | `#Spec` `#Architecture` |
| [.ai/MEMORY.md](./.ai/MEMORY.md) | Living project memory, decisions & coaching bar-raiser protocol | `#Memory` |
| [.agents/rules/repo-invariants.md](./.agents/rules/repo-invariants.md) | Antigravity workspace invariants rule | `#Rule` |
| [.agents/skills/atlas-content-author/SKILL.md](./.agents/skills/atlas-content-author/SKILL.md) | Skill: add content, update TOCs & sync resume updates | `#Skill` |
| [.agents/skills/staff-ai-interview-coach/SKILL.md](./.agents/skills/staff-ai-interview-coach/SKILL.md) | Skill: run Staff/AI Bar-Raiser mock interviews (Modes A/B/C/D) | `#Skill` |

---

## 4. Complete Repository Source Tree

```text
architect-atlas/
├── README.md                                  # Master TOC, Source Tree & Authoring Guide
├── PRD.md                                     # Career & Interview Preparation PRD
├── AGENTS.md                                  # Universal AI Agent entry point
├── CLAUDE.md                                  # Claude Code instructions
├── Makefile                                   # make setup | test | pdf | watch | sync | list | read
├── package.json                               # npm scripts & marked/highlight.js/mermaid build deps
├── requirements.txt                           # Optional Python AI/eval dependencies
├── .env.example                               # Node.js, Python, DB, LLM & OTel env template
├── .ai/
│   ├── SPEC.md                                # System specification & contracts
│   └── MEMORY.md                              # Living project memory & coaching context
├── .agents/
│   ├── rules/repo-invariants.md               # Workspace invariants rule
│   └── skills/
│       ├── atlas-content-author/SKILL.md      # Content & resume-sync workflow skill
│       └── staff-ai-interview-coach/SKILL.md  # Interactive Staff/AI mock interview skill
├── .github/
│   └── copilot-instructions.md                # GitHub Copilot instructions
├── .githooks/
│   ├── pre-commit                             # Archives old PDFs (version+date/time), bumps version & builds latest PDFs
│   └── pre-push                               # Runs all 85 test suites (`npm test`) before pushing to GitHub
├── .gitignore
├── profile/
│   ├── resume-profile.json                    # Single source of truth (project, owner, skills, read log)
│   └── profile.example.json                   # Starter template for anyone forking this atlas
├── resume/
│   └── Yogenddra_Resume_Latest_2027.docx      # Resume source tracked via SHA-256
├── scripts/
│   ├── build-textbook.mjs                     # Compiles repo into Textbook PDF + PRD PDF (with timestamped archiving)
│   ├── sync-profile-and-tags.mjs              # Syncs resume snapshot & v2027.x/year/read tags
│   ├── mark-read.mjs                          # CLI tracker (`make read FILE=...` / `make list`)
│   └── watch-and-build.mjs                    # File watcher (`make watch`)
├── book/
│   ├── FullStack-AI-Architect-Atlas.pdf       # Latest compiled Textbook PDF
│   ├── Career-Prep-PRD.pdf                    # Latest compiled Preparation PRD PDF
│   └── archive/                               # Previous PDF versions tagged with version + YYYY-MM-DD_HH-mm-ss
├── JS/                                        # Core JS Q&As, Polyfills + Legacy DSA Archives
│   ├── README.md
│   ├── 01-js-core-closures-this-prototypes-qna.md
│   ├── 02-js-polyfills-and-output-puzzles.js
│   ├── Basic_Problem/ | Nagarro/ | RoadSideCoder/ | SaiRamSomanaboina/ | Udemey-Master_DSA/
├── react/                                     # React Fiber/Hooks, Next.js RSC & Micro-Frontends
│   ├── README.md
│   ├── 01-react-core-hooks-and-fiber-qna.md
│   ├── 02-nextjs-rsc-and-microfrontends.md
│   └── react-rtk/
├── nodejs/                                    # Node.js libuv, Streams/Backpressure & Shutdown
│   ├── README.md
│   ├── 01-nodejs-internals-eventloop-streams.md
│   ├── 02-nodejs-coding-and-output-traps.js
│   └── complete-node-bootcamp/ | myFirstNode/
├── aws/                                       # AWS SAA-C03, Cloud Costs & EKS Ephemeral Sandboxes
│   ├── README.md
│   ├── 01-aws-saa-and-microservices-qna.md
│   └── 02-kubernetes-eks-ephemeral-envs.md
├── system-design/                             # 45-Min Whiteboard Framework & Links to 10 HLDs
│   └── README.md
└── staff-architect-forge/                     # 5-Month Structured Execution Plan
    ├── README.md
    ├── 00-START-HERE-2027-PLAN.md
    ├── 01-market-playbook/                    # README + 2 market/company guides
    ├── 02-month1-core-dsa-and-js/             # README + 4 runnable JS/TS suites (49 assertions)
    ├── 03-month2-lld-react-python-db/         # README + LLD, 2026 pack, React, Python & DB
    ├── 04-month3-theory-and-applied-ai/       # README + 45 Q&As + 8 2025-2027 real-world scenarios
    ├── 05-month4-staff-system-design/         # README + 10 Staff 45-Min HLD Blueprints
    └── 06-month5-behavioral-and-mocks/        # README + STAR Stories, Checklist & Scorecard
```

---

## 5. How to Add New Content & Keep Book / PRD Updated

1. **Place the file in the right folder** (`JS/`, `react/`, `nodejs/`, `aws/`, or `staff-architect-forge/01..06/`).
2. **Update that folder's `README.md`** and the **root `README.md`** TOC, plus add the file to `TRACKED_FILES` in [scripts/sync-profile-and-tags.mjs](./scripts/sync-profile-and-tags.mjs) and `PARTS` in [scripts/build-textbook.mjs](./scripts/build-textbook.mjs).
3. **Commit & Push** (`.githooks/pre-commit` automatically archives previous PDFs into `book/archive/<name>_<version>_<YYYY-MM-DD_HH-mm-ss>.pdf`, bumps patch version, and builds the latest PDFs; `.githooks/pre-push` runs `npm test` before pushing — bypass with `SKIP_PDF_HOOK=1` if needed).

---

## 6. Customize This Atlas for Yourself (Or Any Engineer)

Anyone can fork/clone this repository and personalize the entire project name, owner details, resume baseline, target roles, and prep year from **one file**:

1. Copy [profile/profile.example.json](./profile/profile.example.json) -> `profile/resume-profile.json` (or edit `profile/resume-profile.json` directly) to update `project`, `prepYear`, `version`, `candidate`, `skills`, `anchorProjects`, and `resumeSource`.
2. Drop your resume into `resume/` and update `resumeSource` in `profile/resume-profile.json`.
3. Run:
   ```bash
   make sync && make test && make pdf
   ```
   All headers in `README.md`, `PRD.md`, every chapter's version/year tag, and both compiled PDFs (`book/FullStack-AI-Architect-Atlas.pdf` & `book/Career-Prep-PRD.pdf`) update automatically.
