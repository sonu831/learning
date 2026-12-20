# PRD — Learning & Interview Readiness 2027 (`learning-interview-readiness-2027`)

> **Tracking:** `Version: v2027.1.7 | Year: 2027 (#Year-2027) | Last-Read: Unread | Status: [ ] Unread`
<!-- PROJECT_HEADER_START -->
> **Project:** `learning-interview-readiness-2027` — **Learning & Interview Readiness 2027**
> **Owner:** Yogendra Singh | Staff Full Stack & AI Engineer | Solutions Architect (`13 years (05/2014 – Present)`, AWS Certified Solutions Architect – Associate (SAA-C03))
> **Focus:** Staff Full Stack & AI Architect Atlas — Production Engineering, Distributed Systems, Applied AI & Coding Suites
> **Active Cycle:** `2027` (20 Weeks: Jan – May 2027) — reusable across future cycles via [profile/resume-profile.json](./profile/resume-profile.json)
<!-- PROJECT_HEADER_END -->

---

## 1. Objective & Problem Statement
Transition into **Staff Full Stack & AI Engineer**, **Lead AI Solution Engineer**, or **Solutions Architect** roles across Tier-1 Indian product companies, global AI consultancies, and remote US/EU/GCC teams by systematically closing coding, system design, Applied AI, and bar-raiser gaps over a structured 4–5 month cycle.

### Verified Profile Baseline (Auto-Synced)
<!-- RESUME_PROFILE_START -->
> **Synced Resume Snapshot:** `v2027.1.7` | **Prep Year:** `2027` | **Source:** `resume/Yogenddra_Resume_Latest_2027.docx` (`sha256:dfbde8a7e6a1`) | **Last Synced:** `2026-12-20`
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

## 2. Target User Personas (Interview Loops)
1. **Product Fintech & Scale (Razorpay, Atlassian, Flipkart, Swiggy):** Tests clean OOP/LLD Machine Coding, React UI architecture, idempotency, and `O(N)` DSA under 60–90 min timers.
2. **Data & Infrastructure Product Cos (MongoDB, SaaS Infra):** Tests pointers/ring buffers, compound ESR indexing, shard key design, CAP/consistency, and `explain()`.
3. **Hybrid AI Consultancies & Global AI SaaS (EPAM, Global GCCs, Series B+ AI):** Tests production RAG (Hybrid BM25 + Vector + RRF, RAGAS evals), bounded Multi-Agent orchestration (timeouts/retries/HITL), and TypeScript/Python async execution.

---

## 3. Functional Scope (Repository Modules & Deliverables)

| Pillar | Folder | Acceptance Criteria (Done = Pass) |
|---|---|---|
| **M1: Core DSA, JS & TS** | `JS/`, `staff-architect-forge/02-month1-*` | 55 runnable test suites green (`npm run test:month1`); 2 random R1 problems solved blank in <= 45 min |
| **M2: LLD, React, Node, DB, JS AI** | `react/`, `nodejs/`, `staff-architect-forge/03-month2-*` | 30 runnable suites green (`npm run test:month2`); 1 Backend LLD + 1 React UI build <= 75 min |
| **M3: Deep Theory & Cloud** | `aws/`, `staff-architect-forge/04-month3-*` | >= 8.5/10 on Mode D rapid-fire across AI/RAG, React/MFE, Node/AWS/K8s |
| **M4: Staff System Design** | `system-design/`, `staff-architect-forge/05-month4-*` | All 10 blueprints whiteboard-ready in 45 min (4 resume anchors + 6 fintech/scale) |
| **M5: Behavioral & Loops** | `staff-architect-forge/06-month5-*` | 6 crisp STAR stories, metric-backed resume PDF, scorecard tracking |
| **Knowledge Compiler** | `scripts/build-textbook.mjs`, `book/` | Single command `npm run build:book` compiles repo into Textbook PDF + PRD PDF |

---

## 4. Non-Functional Requirements & Guardrails
- **Zero Fluff / Profile-Strict:** Every problem must map directly to verified resume stack (`React`, `Next.js`, `MFE`, `TS/JS`, `Node.js`, `Postgres`, `MongoDB`, `Redis`, `RabbitMQ`, `AWS/K8s`, `RAG/Agents`).
- **Offline Study Portability:** Everything builds cleanly into `book/FullStack-AI-Architect-Atlas.pdf` and `book/Career-Prep-PRD.pdf`.
- **Automated Verification:** `npm test` must exit `0` across all JS, Node.js, TypeScript, and Python assertions before any push.

---

## 5. Success Metrics (KPIs)
- **Automated Code Coverage:** `85/85` coding, Applied AI JS & LLD assertion suites passing (`npm test`).
- **Mock Bar-Raiser Threshold:** `>= 8.5/10` across Mode B (System Design), Mode C (Live Coding), and Mode D (Rapid-Fire) logged in `03-mock-interview-scorecard-log.md`.
- **Timeline Adherence:** 100% completion of Month 1–5 Pass Gates by **May 2027**.
