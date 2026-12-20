# Behavioral STAR Bank & Resume Reality Check

> **Tracking:** `Version: v2027.1.6 | Year: 2027 (#Year-2027) | Last-Read: Unread | Status: [ ] Unread`
> **Tags:** `#2027-Plan` `#M5-May2027` `#HM-BarRaiser` `#STAR` `#Resume-Audit` | **Status:** `[ ] Rehearsed`

---

## 0. Auto-Synced Resume Snapshot
<!-- RESUME_PROFILE_START -->
> **Synced Resume Snapshot:** `v2027.1.6` | **Prep Year:** `2027` | **Source:** `resume/Yogenddra_Resume_Latest_2027.docx` (`sha256:dfbde8a7e6a1`) | **Last Synced:** `2026-12-20`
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

## 1. Resume Reality Checks (Expect Bar-Raisers to Probe These)

1. **"13 years of hands-on experience" vs `05/2014 – Present` (~12.5 years as of late 2026):**
   - **Status:** You updated "14 years" to **"13 years"** in your latest `.docx` (much closer!). When asked verbally, frame cleanly: *"Over 12.5 years of hands-on industry experience since May 2014 (entering my 13th year), plus my CS degree in 2009–2013."*
2. **Filename typo (`Yogenddra_Resume_Latest_2027.docx`):**
   - Rename to `Yogendra_Singh_Staff_FullStack_AI_Architect.pdf` before uploading to portals or recruiters.
3. **Node.js/TS vs. Python/Go for AI Roles:**
   - **How to frame honestly & strongly:** *"My primary production backend stack is TypeScript/Node.js, where we built the ADEPT multi-agent orchestrator, Fuel-ix APIs, and SDK tooling. For AI/ML ecosystems (LangGraph, RAGAS evals, FastAPI services, PyTorch/embedding scripts), I comfortably read and write Python—and our agent patterns (bounded state machines, hybrid RRF, Zod/Pydantic validation) transfer directly across runtimes."*
4. **Missing Numbers on Newer Bullets (Alkami ADEPT & TELUS Fuel-ix):**
   - Your Cvent (`-15%` cloud cost), Cognizant (`50,000+` users, `+30%` efficiency), and Alkami K8s (`3,000+` FI customers) bullets have crisp metrics.
   - **Prep exact realistic impact numbers** (or truthful directional ranges like *cut initial triage time from ~45 min to <5 min*, *p95 API latency*, *cache hit %*) for ADEPT and Fuel-ix so you never sound vague under follow-up grilling.

---

## 2. Core STAR Stories (Staff / Principal Bar)

### Story 1: Multi-Agent & RAG Log Triage (Alkami — ADEPT)
- **S:** Cross-service fintech incidents required engineers to manually correlate Datadog logs, recent deploys, and scattered runbooks.
- **T:** Automate first-pass root-cause diagnosis safely in a regulated banking environment without risking prod mutations or PII leaks.
- **A:** Built a bounded multi-agent + RAG workflow (parallel log clustering, git/deploy correlation, runbook RAG) with PII scrubbing, strict schema validation, read-only tool permissions, and verifiable log/commit citations.
- **R:** Standardized incident triage and cut manual log-hunting overhead across the platform team.

### Story 2: K8s Ephemeral Sandboxes & Alkami SDK (3,000+ Customers)
- **S:** External client developers across 3,000+ FI customers faced environment drift and slow setup when building banking extensions.
- **T:** Deliver isolated, reproducible self-service dev/test sandboxes at scale.
- **A:** Spearheaded Docker containerization of the Alkami SDK and scaled ephemeral Kubernetes namespaces with `NetworkPolicy`, `ResourceQuota`, automated CI/CD provisioning, and TTL cleanup.
- **R:** Enabled daily self-service developer workflows across 3,000+ customers; won **Seek the Answer Award (2026)**.

### Story 3: Enterprise AI Platform & Design System (TELUS — Fuel-ix)
- **S:** Enterprise AI initiatives needed shared governance, prompt management, usage/cost analytics, and consistent UI across teams.
- **T:** Lead an 8-developer team collaborating directly with the client's AI design team.
- **A:** Architected shared UI Design System + MFE module sharing, RAG prompt management, and usage analytics backed by Redis caching, Postgres/MongoDB optimization, and Datadog monitoring.
- **R:** Accelerated multi-team feature delivery and won **Spotlight Award** & **Client Excellence Award**.

### Story 4: 70+ Language Text & Voice Translation Suite (TELUS)
- **S:** Global customer support teams needed instant translation inside web tools, Chrome browsers, Zendesk/Helpshift, and live voice calls.
- **T:** Architect an end-to-end low-latency multilingual suite across text and streaming audio.
- **A:** Built Next.js + Node.js REST platform (70+ languages), MV3 Chrome Extension (Shadow DOM + debounced DOM observation), CRM plugins, and React `AudioWorklet` + WebSocket voice streaming.
- **R:** Embedded real-time translation directly into global support workflows without disrupting agent UI performance.

### Story 5: Handling Technical / Architecture Disagreement (Staff Signal)
- **Template to customize (e.g., Micro-Frontends vs Monolith or Sync vs Async):**
  - **S/T:** Team debated tightly coupling shared state across MFE modules vs strict domain boundaries (or big-bang rewrite vs Strangler Fig).
  - **A:** Instead of winning by authority, wrote a 1-page RFC comparing deployment coupling, blast radius, and rollback speed; ran a time-boxed POC on one module; aligned on measurable SLOs/contracts.
  - **R:** Avoided distributed monolith coupling and established a reusable team RFC standard.

### Story 6: Spec-Driven AI Development & Code Review Bar
- **S/T:** Adopting Claude & GitHub Copilot across a 6-person team risked higher PR volume with subtle security/test bugs.
- **A:** Standardized Spec-Driven Development: write crisp spec (API contract, auth/tenant boundaries, failure modes, acceptance criteria) first -> generate small diffs -> enforce human review checklist (no mocked-away assertions, check `AbortController`, tenant ACL filters, and N+1 queries).
- **R:** Higher feature velocity and unit test coverage without sacrificing fintech production reliability.
