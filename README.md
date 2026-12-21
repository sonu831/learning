# Learning & Interview Readiness 2027 (`learning-interview-readiness-2027`)

<!-- PROJECT_HEADER_START -->
> **Project:** `learning-interview-readiness-2027` — **Learning & Interview Readiness 2027**
> **Owner:** Yogendra Singh | Staff Full Stack & AI Engineer | Solutions Architect (`13 years (05/2014 – Present)`, AWS Certified Solutions Architect – Associate (SAA-C03))
> **Focus:** 6-Month Interview Readiness Guide — AI Agents, Multi-Agent Systems & RAG first, then Microservices, Backend, Cloud & Frontend
> **Active Cycle:** `2027` (6-Month Interview Readiness Guide (2027)) — reusable across future cycles via [profile/resume-profile.json](./profile/resume-profile.json)
<!-- PROJECT_HEADER_END -->

**What this is:** a personal **6-month interview readiness book** — markdown chapters
compiled into a printable A4, spiral-binding-ready PDF with a topic map, page-numbered
contents and a topic index — plus runnable JS/TS coding drills. AI agents, multi-agent
systems and RAG come first; then microservices, backend, cloud, frontend, system design
and leadership. Target: Indian service, mid-size, GCC and AI-consulting loops (+ Dubai,
EU, US). Rules for humans and AI agents: [AGENTS.md](./AGENTS.md) · [.ai/SPEC.md](./.ai/SPEC.md).

---

## 1. Quick Commands

```bash
make setup                            # Copy .env.example -> .env & install dependencies
make test                             # Run all JS, Node.js, TypeScript & Python drill suites
make pdf                              # Rebuild the A4 book & PRD PDFs (topic map, page numbers, index)
make watch                            # Auto-rebuild PDFs whenever any study file changes
make sync                             # Sync profile blocks & version/read tags across repo
make list                             # View reading progress & dates for all chapters
make read FILE=react/01               # Mark a file as read today
```

---

## 2. Live Resume Profile (Auto-Synced from `profile/resume-profile.json`)

<!-- RESUME_PROFILE_START -->
> **Synced Resume Snapshot:** `v2.0.0` | **Prep Year:** `2027` | **Source:** `resume/Yogenddra_Resume_Latest_2027.docx` (`sha256:dfbde8a7e6a1`) | **Last Synced:** `2026-12-20`
- **Candidate:** Yogendra Singh — Staff Full Stack & AI Engineer | Solutions Architect (13 years (05/2014 – Present))
- **Certification:** AWS Certified Solutions Architect – Associate (SAA-C03)
- **Core Stack:** React.js, Next.js, Micro-Frontends (Module Federation), TypeScript, JavaScript (ES6+), Redux, Design Systems, Node.js, Express.js, REST APIs, Microservices, AWS (SAA-C03), Kubernetes (EKS), Docker, CI/CD, RAG (Hybrid BM25 + Vector + RRF), Multi-Agent Systems (LangGraph.js / Custom DAG), LLM SDKs (@anthropic-ai/sdk, openai, Vercel AI SDK), Schema & Guardrails (Zod, HITL, OTel), Vector Databases (pgvector, Qdrant), Workflow Automation (n8n Queue Mode, BullMQ), PostgreSQL, MongoDB, Redis, RabbitMQ, Datadog, OpenTelemetry, Jest
- **Target Roles:** Associate Director / Lead – Agentic AI Implementation | Lead AI Solution Engineer / AI Architect | Staff Full Stack & AI Engineer | Solutions Architect
- **Anchor Projects:**
- **ADEPT Multi-Agent & RAG Production Log Triage** (*Alkami Technology, 07/2025 – Present*): Automated log analysis and root-cause triage; Spec-Driven Development with Claude & GitHub Copilot
- **Alkami SDK Dockerization & K8s Ephemeral Environments** (*Alkami Technology, 07/2025 – Present*): Used daily by 3,000+ financial institution customers; Seek the Answer Award (2026) & Fan Favorite Hackathon (2026)
- **Fuel-ix Enterprise AI Platform & Shared Design System** (*TELUS International, 05/2020 – 07/2025*): Led 8-dev team; built shared UI design system, AI usage analytics, RAG prompt management; Spotlight & Client Excellence Awards
- **70+ Language Text & Voice Translation + Chrome/CRM Plugins** (*TELUS International, 05/2020 – 07/2025*): Next.js + Node.js REST platform, MV3 Chrome Extension, Zendesk/Helpshift plugins, low-latency Voice app
- **Passkey/Pago AWS APIs & First React Migration** (*Cvent, 05/2017 – 12/2018*): Cut cloud deployment costs by 15% and led first production migration to React.js
- **GSK JD Portal SPA** (*Cognizant, 05/2014 – 05/2017*): 50,000+ global users; +30% HR workflow efficiency
<!-- RESUME_PROFILE_END -->

---

## 3. Table of Contents — in Book Order

The printed book (`book/FullStack-AI-Architect-Atlas.pdf`) follows this order. "In book" shows the chapter number; `—` means repo-only (drills, logs).

### Part 0 — Start Here
| File | What it covers | In book |
|---|---|---|
| [00-edition-notes.md](./staff-architect-forge/00-edition-notes.md) | How to use the book, legend (stars, ask-frequency, badges), change log | Ch 1 |
| [00-must-know-first.md](./staff-architect-forge/00-must-know-first.md) | The non-negotiables to know cold before any interview (AI first) | Ch 2 |
| [00-START-HERE-2027-PLAN.md](./staff-architect-forge/00-START-HERE-2027-PLAN.md) | 6-month week-by-week plan, gates, daily routine, 6-week fast track | Ch 3 |
| [PRD.md](./PRD.md) | Preparation PRD: goals, target loops, scope, metrics | PRD book |

### Part I — Market, Rounds & How to Answer
| File | What it covers | In book |
|---|---|---|
| [00-round1-round2-indian-global-playbook.md](./staff-architect-forge/01-market-playbook/00-round1-round2-indian-global-playbook.md) | Rounds by company type (India service, mid-size, GCC, AI-consult) + Dubai, EU, US | Ch 4 |
| [04-how-to-answer-frameworks.md](./staff-architect-forge/01-market-playbook/04-how-to-answer-frameworks.md) | Answer frameworks: concept, design, agent, incident, STAR, leadership, haven't-used-X | Ch 5 |
| [03-tcs-wipro-infosys-midsize-gcc-guide.md](./staff-architect-forge/01-market-playbook/03-tcs-wipro-infosys-midsize-gcc-guide.md) | Service / consulting / GCC client-scenario rounds (RFP, modernisation, presales) | Ch 6 |
| [01-2026-2027-company-coding-matrix.md](./staff-architect-forge/01-market-playbook/01-2026-2027-company-coding-matrix.md) | Practical coding questions per company type mapped to runnable drills | PRD book |

### Part II — Applied AI: Agents, Multi-Agent Systems & RAG (largest part)
| File | What it covers | In book |
|---|---|---|
| [00-ai-foundations-plain-english.md](./staff-architect-forge/04-month3-theory-and-applied-ai/00-ai-foundations-plain-english.md) | LLM basics: tokens, embeddings, context, prompting, structured output, fine-tuning | Ch 7 |
| [01-applied-ai-rag-multi-agent.md](./staff-architect-forge/04-month3-theory-and-applied-ai/01-applied-ai-rag-multi-agent.md) | RAG end-to-end: chunking, hybrid search, rerank, ACLs, evals, upgrades | Ch 8 |
| [05-ai-agents-fundamentals-and-design.md](./staff-architect-forge/04-month3-theory-and-applied-ai/05-ai-agents-fundamentals-and-design.md) | **AI agents:** agent loop, ReAct, tools, memory, LangGraph.js, HITL, budgets, evals | Ch 9 |
| [08-multi-agent-systems-mcp-a2a-frameworks.md](./staff-architect-forge/04-month3-theory-and-applied-ai/08-multi-agent-systems-mcp-a2a-frameworks.md) | **Multi-agent:** patterns, MCP, A2A, framework landscape | Ch 10 |
| [06-llmops-evals-observability-security.md](./staff-architect-forge/04-month3-theory-and-applied-ai/06-llmops-evals-observability-security.md) | LLMOps: evals, tracing, cost, guardrails, OWASP LLM Top 10, agent access control | Ch 11 |
| [07-agentic-ai-bfsi-and-leadership.md](./staff-architect-forge/04-month3-theory-and-applied-ai/07-agentic-ai-bfsi-and-leadership.md) | Agentic AI in BFSI, RPA vs agents, regulation, Associate Director questions | Ch 12 |
| [04-real-world-scenarios-2025-2027.md](./staff-architect-forge/04-month3-theory-and-applied-ai/04-real-world-scenarios-2025-2027.md) | Production incident scenarios (agent cost blow-up, RAG leak, injection, outages) | Ch 13 |
| [06-js-applied-ai-rag-agents-drills.js](./staff-architect-forge/03-month2-lld-react-python-db/06-js-applied-ai-rag-agents-drills.js) | Runnable JS drills: chunking, tenant vector search, BM25+RRF, bounded agents | — |
| [04-python-ai-bridge-drills.py](./staff-architect-forge/03-month2-lld-react-python-db/04-python-ai-bridge-drills.py) | Optional Python bridge drills (async pool, RRF, rate limiter) | — |

### Part III — Microservices, Backend, Data & Cloud
| File | What it covers | In book |
|---|---|---|
| [03-backend-nodejs-aws-k8s.md](./staff-architect-forge/04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md) | **Microservices:** gateway, saga, outbox, CQRS, Kafka vs RabbitMQ, auth, patterns | Ch 14 |
| [01-nodejs-internals-eventloop-streams.md](./nodejs/01-nodejs-internals-eventloop-streams.md) | Node.js internals: event loop, libuv, streams, shutdown, leaks | Ch 15 |
| [05-db-mongo-postgres-coding-drills.md](./staff-architect-forge/03-month2-lld-react-python-db/05-db-mongo-postgres-coding-drills.md) | Databases & caching: Postgres, MongoDB, Redis, isolation, locking, CAP | Ch 16 |
| [01-aws-saa-and-microservices-qna.md](./aws/01-aws-saa-and-microservices-qna.md) | AWS architecture: VPC, IAM, compute choice, DR, cost | Ch 17 |
| [02-kubernetes-eks-ephemeral-envs.md](./aws/02-kubernetes-eks-ephemeral-envs.md) | Docker & Kubernetes (EKS): probes, scaling, RBAC, troubleshooting | Ch 18 |
| [02-nodejs-coding-and-output-traps.js](./nodejs/02-nodejs-coding-and-output-traps.js) | Runnable Node.js event-loop and backpressure drills | — |

### Part IV — Frontend
| File | What it covers | In book |
|---|---|---|
| [01-js-core-closures-this-prototypes-qna.md](./JS/01-js-core-closures-this-prototypes-qna.md) | JavaScript core: event loop, closures, this, promises | Ch 19 |
| [01-react-core-hooks-and-fiber-qna.md](./react/01-react-core-hooks-and-fiber-qna.md) | React core: rendering, hooks, state, React 19 | Ch 20 |
| [02-nextjs-rsc-and-microfrontends.md](./react/02-nextjs-rsc-and-microfrontends.md) | Next.js rendering & caching, micro-frontends | Ch 21 |
| [02-frontend-react-nextjs-mfe.md](./staff-architect-forge/04-month3-theory-and-applied-ai/02-frontend-react-nextjs-mfe.md) | Frontend architecture: Web Vitals, security, a11y, design systems, testing | Ch 22 |
| [03-react-ui-coding-drills.md](./staff-architect-forge/03-month2-lld-react-python-db/03-react-ui-coding-drills.md) | React machine-coding patterns | Ch 23 |
| [02-js-polyfills-and-output-puzzles.js](./JS/02-js-polyfills-and-output-puzzles.js) | Runnable JS polyfills & output puzzles | — |

### Part V — System Design
| File | What it covers | In book |
|---|---|---|
| [README.md](./system-design/README.md) | 45-minute framework, estimation cheat sheet, most-asked HLD list | Ch 24 |
| [01-fuelix-multi-tenant-rag-platform.md](./staff-architect-forge/05-month4-staff-system-design/01-fuelix-multi-tenant-rag-platform.md) | Multi-tenant RAG platform (Fuel-ix anchor) | Ch 25 |
| [02-adept-multi-agent-log-triage.md](./staff-architect-forge/05-month4-staff-system-design/02-adept-multi-agent-log-triage.md) | Multi-agent log triage (ADEPT anchor) | Ch 26 |
| [11-agentic-loan-kyc-automation-bfsi.md](./staff-architect-forge/05-month4-staff-system-design/11-agentic-loan-kyc-automation-bfsi.md) | Agentic loan & KYC automation for a bank (JD-aligned) | Ch 27 |
| [03-alkami-k8s-ephemeral-sandboxes.md](./staff-architect-forge/05-month4-staff-system-design/03-alkami-k8s-ephemeral-sandboxes.md) | Ephemeral K8s sandboxes (Alkami anchor) | Ch 28 |
| [05-distributed-rate-limiter-and-api-gateway.md](./staff-architect-forge/05-month4-staff-system-design/05-distributed-rate-limiter-and-api-gateway.md) | Rate limiter & API gateway | Ch 29 |
| [06-idempotent-payment-and-ledger-system.md](./staff-architect-forge/05-month4-staff-system-design/06-idempotent-payment-and-ledger-system.md) | Idempotent payments & double-entry ledger | Ch 30 |
| [08-realtime-notifications-and-activity-feed.md](./staff-architect-forge/05-month4-staff-system-design/08-realtime-notifications-and-activity-feed.md) | Notifications & activity feed | Ch 31 |
| [09-distributed-webhook-and-job-scheduler.md](./staff-architect-forge/05-month4-staff-system-design/09-distributed-webhook-and-job-scheduler.md) | Webhooks & job scheduler | Ch 32 |
| [10-scalable-autocomplete-and-hybrid-search.md](./staff-architect-forge/05-month4-staff-system-design/10-scalable-autocomplete-and-hybrid-search.md) | Autocomplete & hybrid search | Ch 33 |
| [04-telus-realtime-text-voice-translation.md](./staff-architect-forge/05-month4-staff-system-design/04-telus-realtime-text-voice-translation.md) | Real-time text & voice translation (TELUS anchor) | — |
| [07-url-shortener-and-analytics-pipeline.md](./staff-architect-forge/05-month4-staff-system-design/07-url-shortener-and-analytics-pipeline.md) | URL shortener & analytics | — |

### Part VI — Leadership, Question Bank & Final Revision
| File | What it covers | In book |
|---|---|---|
| [01-star-stories-and-resume-audit.md](./staff-architect-forge/06-month5-behavioral-and-mocks/01-star-stories-and-resume-audit.md) | STAR stories, resume reality check, lead/AD behavioural questions | Ch 34 |
| [02-complete-skill-question-bank-with-star-ratings.md](./staff-architect-forge/01-market-playbook/02-complete-skill-question-bank-with-star-ratings.md) | Master question bank: every question, stars, ask-frequency, chapter | Ch 35 |
| [02-master-2027-checklist.md](./staff-architect-forge/06-month5-behavioral-and-mocks/02-master-2027-checklist.md) | Last-2-weeks revision + interview-day checklist | Ch 36 |
| [03-mock-interview-scorecard-log.md](./staff-architect-forge/06-month5-behavioral-and-mocks/03-mock-interview-scorecard-log.md) | Mock interview scores and gaps | — |

### Coding drills (run with `npm test`, not printed)
| File | What it covers | In book |
|---|---|---|
| [01-basic-to-intermediate-dsa.js](./staff-architect-forge/02-month1-core-dsa-and-js/01-basic-to-intermediate-dsa.js) | Basic to intermediate DSA | — |
| [02-advanced-dsa-trees-graphs-dp.js](./staff-architect-forge/02-month1-core-dsa-and-js/02-advanced-dsa-trees-graphs-dp.js) | Trees, graphs, intervals, DP | — |
| [03-js-async-machine-coding.js](./staff-architect-forge/02-month1-core-dsa-and-js/03-js-async-machine-coding.js) | LRU, promise pool, retry, circuit breaker, rate limiter, SSE parser | — |
| [04-typescript-staff-challenges.ts](./staff-architect-forge/02-month1-core-dsa-and-js/04-typescript-staff-challenges.ts) | TypeScript type-level challenges | — |
| [01-lld-machine-coding-solutions.js](./staff-architect-forge/03-month2-lld-react-python-db/01-lld-machine-coding-solutions.js) | LLD machine coding: Splitwise, notifications, pub/sub, flash sale | — |
| [02-2026-india-profile-coding-pack.js](./staff-architect-forge/03-month2-lld-react-python-db/02-2026-india-profile-coding-pack.js) | Profile coding pack: keyed queue, idempotent executor, chunker | — |

### Folder indexes
| Folder | Index |
|---|---|
| Forge hub | [staff-architect-forge/README.md](./staff-architect-forge/README.md) |
| Market playbook | [01-market-playbook/README.md](./staff-architect-forge/01-market-playbook/README.md) |
| Coding drills | [02-month1-core-dsa-and-js/README.md](./staff-architect-forge/02-month1-core-dsa-and-js/README.md) · [03-month2-lld-react-python-db/README.md](./staff-architect-forge/03-month2-lld-react-python-db/README.md) |
| Applied AI & theory | [04-month3-theory-and-applied-ai/README.md](./staff-architect-forge/04-month3-theory-and-applied-ai/README.md) |
| System design | [05-month4-staff-system-design/README.md](./staff-architect-forge/05-month4-staff-system-design/README.md) · [system-design/README.md](./system-design/README.md) |
| Behavioural & mocks | [06-month5-behavioral-and-mocks/README.md](./staff-architect-forge/06-month5-behavioral-and-mocks/README.md) |
| Domain tracks | [JS](./JS/README.md) · [react](./react/README.md) · [nodejs](./nodejs/README.md) · [aws](./aws/README.md) · [SaiRam notes](./JS/SaiRamSomanaboina/readme.md) |

### G. AI Agent Onboarding, Spec, Memory, Rules & Workspace Skills
| File | Description | Tags |
|---|---|---|
| [AGENTS.md](./AGENTS.md) | Universal AI agent entry point (Antigravity, Codex, OpenCode) | `#AI-Context` `#Rules` |
| [CLAUDE.md](./CLAUDE.md) | Claude Code repository instructions | `#AI-Context` `#Claude` |
| [.github/copilot-instructions.md](./.github/copilot-instructions.md) | GitHub Copilot coding & doc standards | `#AI-Context` `#Copilot` |
| [.ai/SPEC.md](./.ai/SPEC.md) | Formal Spec-Driven Development specification & invariants | `#Spec` `#Architecture` |
| [.ai/MEMORY.md](./.ai/MEMORY.md) | Living project memory, decisions & coaching bar-raiser protocol | `#Memory` |
| [.agents/rules/repo-invariants.md](./.agents/rules/repo-invariants.md) | Antigravity workspace invariants rule | `#Rule` |
| [.agents/skills/atlas-content-author/SKILL.md](./.agents/skills/atlas-content-author/SKILL.md) | Skill: write/rewrite/review chapters (template, labels, diagrams, A4 print, edition marking) | `#Skill` |
| [.agents/skills/staff-ai-interview-coach/SKILL.md](./.agents/skills/staff-ai-interview-coach/SKILL.md) | Skill: mock interviews (agents, RAG, microservices, design, coding, leadership, JD-tailored) | `#Skill` |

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
│   └── pre-push                               # Runs `npm test` before pushing
├── .gitignore
├── profile/
│   ├── resume-profile.json                    # Single source of truth (project, owner, skills, read log)
│   └── profile.example.json                   # Starter template for anyone forking this atlas
├── resume/
│   └── Yogenddra_Resume_Latest_2027.docx      # Resume source tracked via SHA-256
├── scripts/
│   ├── book-parts.mjs                         # Book map: PARTS (chapters in order) + PRD_PARTS
│   ├── build-textbook.mjs                     # Compiles the book PDF + interactive HTML + PRD PDF (with archiving)
│   ├── build-question-bank.mjs                # Regenerates the Master Question Bank, sorted TOP → MUST → rest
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
└── staff-architect-forge/                     # The book's core chapters + drills
    ├── README.md
    ├── 00-edition-notes.md                    # Legend + change log (print-stable editions)
    ├── 00-must-know-first.md                  # Non-negotiables
    ├── 00-START-HERE-2027-PLAN.md             # 6-month plan
    ├── 01-market-playbook/                    # Rounds, how-to-answer, client scenarios, question bank
    ├── 02-month1-core-dsa-and-js/             # Runnable JS/TS coding drills
    ├── 03-month2-lld-react-python-db/         # LLD, React UI, DB chapter, AI drills
    ├── 04-month3-theory-and-applied-ai/       # AI foundations, RAG, agents, multi-agent, LLMOps, BFSI, microservices, frontend
    ├── 05-month4-staff-system-design/         # 11 design blueprints
    └── 06-month5-behavioral-and-mocks/        # STAR, final checklist, mock scorecard
```

---

## 5. How to Add New Content & Keep Book / PRD Updated

1. **Place the file in the right folder** (`JS/`, `react/`, `nodejs/`, `aws/`, or `staff-architect-forge/01..06/`).
2. **Write it with the skill** [.agents/skills/atlas-content-author/SKILL.md](./.agents/skills/atlas-content-author/SKILL.md) (concepts first, labels, diagrams, A4 rules). If the chapter is already printed, mark changes (`[NEW vX]`, `~~old~~ [UPDATED vX]`) and log them in [00-edition-notes.md](./staff-architect-forge/00-edition-notes.md).
3. **Register it:** folder `README.md`, root `README.md`, `TRACKED_FILES` in [scripts/sync-profile-and-tags.mjs](./scripts/sync-profile-and-tags.mjs), and `PARTS` in [scripts/book-parts.mjs](./scripts/book-parts.mjs) if it belongs in the book.
4. **Commit & Push** (`.githooks/pre-commit` automatically archives previous PDFs into `book/archive/<name>_<version>_<YYYY-MM-DD_HH-mm-ss>.pdf`, bumps patch version, and builds the latest PDFs; `.githooks/pre-push` runs `npm test` before pushing — bypass with `SKIP_PDF_HOOK=1` if needed).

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
