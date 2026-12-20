# PRD — Learning & Interview Readiness 2027 (`learning-interview-readiness-2027`)

> **Tracking:** `Version: v1.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`
<!-- PROJECT_HEADER_START -->
> **Project:** `learning-interview-readiness-2027` — **Learning & Interview Readiness 2027**
> **Owner:** Yogendra Singh | Staff Full Stack & AI Engineer | Solutions Architect (`13 years (05/2014 – Present)`, AWS Certified Solutions Architect – Associate (SAA-C03))
> **Focus:** Staff Full Stack & AI Architect Atlas — Production Engineering, Distributed Systems, Applied AI & Coding Suites
> **Active Cycle:** `2027` (10-Week Focused Runbook (2–3 Months, 2027)) — reusable across future cycles via [profile/resume-profile.json](./profile/resume-profile.json)
<!-- PROJECT_HEADER_END -->

---

## 1. Objective & Problem Statement
Transition into **Staff Full Stack & AI Engineer**, **Lead AI Solution Engineer**, or **Solutions Architect** roles across Tier-1 Indian product companies, global AI consultancies, and GCCs using a **focused 2–3 Month (10-Week) Pre-Interview Runbook**—covering ONLY high-ROI `2024–2026` (`★★★`) concepts, architectures, and coding drills instead of an endless study loop.

### Verified Profile Baseline (Auto-Synced)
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

## 2. Target User Personas (Interview Loops)
1. **Product Fintech & Scale (Razorpay, Atlassian, Flipkart, Swiggy):** Tests clean OOP/LLD Machine Coding, React UI architecture, idempotency, and `O(N)` DSA under 60–90 min timers.
2. **Data & Infrastructure Product Cos (MongoDB, SaaS Infra):** Tests pointers/ring buffers, compound ESR indexing, shard key design, CAP/consistency, and `explain()`.
3. **Hybrid AI Consultancies & Global AI SaaS (EPAM, Global GCCs, Series B+ AI):** Tests production RAG (Hybrid BM25 + Vector + RRF, RAGAS evals), bounded Multi-Agent orchestration (timeouts/retries/HITL), and TypeScript/Python async execution.

---

## 3. Functional Scope (Repository Modules & Deliverables)

| Pillar | Folder | Acceptance Criteria (Done = Pass) |
|---|---|---|
| **W1–W3: Core JS/TS, DSA & React** | `JS/`, `react/`, `02-month1-*` | Run `npm run test:month1` green; master top `★★★` JS/React/Async drills |
| **W4–W6: Node, DB, AWS/K8s & LLD** | `nodejs/`, `aws/`, `03-month2-*` | Run `npm run test:month2` green; master Idempotency, Postgres/Mongo, EKS & 2 LLD patterns |
| **W7–W8: Applied AI & Core HLD** | `04-month3-*`, `05-month4-*` | Drill Hybrid RAG/Agents (`★★★`) + whiteboard top 8 `★★★` HLD blueprints in 45m |
| **W9–W10: STAR Stories & Mocks** | `06-month5-*`, `01-market-playbook/` | 6 metric-backed STAR stories + Mode B/C/D mocks `>= 8.5/10` |
| **Runbook PDF Compiler** | `scripts/build-textbook.mjs`, `book/` | `npm run build:book` compiles ONLY must-know `★★★` concepts & architectures (zero test-code bloat) |

---

## 4. Non-Functional Requirements & Guardrails
- **Zero Fluff / Profile-Strict:** Every problem must map directly to verified resume stack (`React`, `Next.js`, `MFE`, `TS/JS`, `Node.js`, `Postgres`, `MongoDB`, `Redis`, `RabbitMQ`, `AWS/K8s`, `RAG/Agents`).
- **Offline Study Portability:** Everything builds cleanly into `book/FullStack-AI-Architect-Atlas.pdf` and `book/Career-Prep-PRD.pdf`.
- **Automated Verification:** `npm test` must exit `0` across all JS, Node.js, TypeScript, and Python assertions before any push.

---

## 5. Success Metrics (KPIs)
- **Automated Code Coverage:** `87/87` coding, Applied AI JS & LLD assertion suites passing (`npm test`).
- **Mock Bar-Raiser Threshold:** `>= 8.5/10` across Mode B (System Design), Mode C (Live Coding), and Mode D (Rapid-Fire) logged in `03-mock-interview-scorecard-log.md`.
- **Timeline Adherence:** Complete Weeks 1–10 Runbook Pass Gates in **2–3 Months** and enter live interview loops immediately.
