# PRD — Learning & Interview Readiness 2027 (`learning-interview-readiness-2027`)

> **Tracking:** `Version: v3.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`
<!-- PROJECT_HEADER_START -->
> **Project:** `learning-interview-readiness-2027` — **Learning & Interview Readiness 2027**
> **Owner:** Yogendra Singh | Staff Full Stack & AI Engineer | Solutions Architect (`13 years (05/2014 – Present)`, AWS Certified Solutions Architect – Associate (SAA-C03))
> **Focus:** 6-Month Interview Readiness Guide — AI Agents, Multi-Agent Systems & RAG first, then Microservices, Backend, Cloud & Frontend
> **Active Cycle:** `2027` (6-Month Interview Readiness Guide (2027)) — reusable across future cycles via [profile/resume-profile.json](./profile/resume-profile.json)
<!-- PROJECT_HEADER_END -->

---

## 1. Objective & Problem Statement
Get interview-ready in **6 months** for **Associate Director / Lead – Agentic AI**,
**Lead AI Solution Engineer / AI Architect**, **Staff Full Stack & AI Engineer** and
**Solutions Architect** roles at **Indian service companies, digital-engineering
mid-size firms, AI consultancies, GCCs and mid-size product companies** — India
first, then Dubai/UAE, Europe and USA. Not FAANG/MAANG.

**The problem:** too much scattered material, too little time, and interviewers
who probe *understanding* (agents, RAG, microservices) rather than memorised
answers. **The fix:** one printable book that teaches each concept in plain
English with diagrams, then drills exactly the questions these companies ask,
with an estimated ask-frequency so study time goes where it pays.

### Verified Profile Baseline (Auto-Synced)
<!-- RESUME_PROFILE_START -->
> **Synced Resume Snapshot:** `v3.0.0` | **Prep Year:** `2027` | **Source:** `resume/Yogenddra_Resume_Latest_2027.docx` (`sha256:dfbde8a7e6a1`) | **Last Synced:** `2026-12-22`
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

## 2. Target Interview Loops (Personas)

| Loop | What they test most | Where this book helps |
|---|---|---|
| **AI consulting / Agentic AI lead (e.g. BFSI-focused AI firms)** | Agent and multi-agent design, RAG, MCP/A2A, evals, guardrails, BFSI use cases, delivery leadership | Part II (Applied AI), Design 02 & 11, Part VI |
| **Indian IT services & digital engineering (TCS, Infosys, EPAM, Nagarro…)** | Microservices round, cloud architecture, client scenarios, design patterns, leadership | Part III, Part I client scenarios, Part V |
| **GCCs (BFSI, fintech, retail)** | System design with security/compliance, microservices, cloud, stakeholder management | Part III, Part V, Part VI |
| **Mid-size product / SaaS (India, Dubai, EU, US)** | Practical coding, system design, AI features in product, ownership | Parts II–V, coding drills |

## 3. Scope (What the Repo Delivers)

| Pillar | Where | Done = |
|---|---|---|
| Interview Readiness Book (A4, spiral-bound) | `book/FullStack-AI-Architect-Atlas.pdf` | Topic map, page-numbered contents, topic index, 35+ chapters |
| Applied AI (largest part) | `staff-architect-forge/04-month3-*` | Explain and design agents, multi-agent, RAG, LLMOps without notes |
| Microservices, backend & cloud | `04-month3-*/03`, `nodejs/`, `aws/`, DB chapter | Answer the Indian microservices round end to end |
| System design | `system-design/`, `05-month4-*` | Whiteboard any anchor design in 45 min |
| Coding drills | `02-month1-*`, `03-month2-*`, `JS/`, `nodejs/` | `npm test` green; solve 2 practical problems in 45 min |
| Leadership & behavioural | `06-month5-*`, `01-market-playbook/` | 8 STAR stories + AD-level answers rehearsed |
| Plan & tracking | `00-START-HERE-2027-PLAN.md`, `make read` | Weekly gates met |

## 4. Requirements & Guardrails
- **Profile-first:** every answer grounded in the owner's real stack and projects (`profile/resume-profile.json`); JD-only extras in "Bridge" boxes.
- **Concepts first, then questions:** each concept has what/why/analogy/diagram/use case/example; each question has stars, `Asked ~NN/100 (est.)`, and a spoken answer.
- **Print-stable:** A4, spiral-binding margins; after printing, changes are marked (NEW / UPDATED / OUTDATED) and logged in the edition notes.
- **Verified:** `npm test` passes; book builds with zero diagram errors.

## 5. Success Metrics
- **Mock score ≥ 8/10** in AI agents, RAG, microservices, system design and leadership modes (logged in `03-mock-interview-scorecard-log.md`).
- **Monthly gates** in the 6-month plan met on time.
- **Applications from Month 4**, interview loops in Months 5–6.
