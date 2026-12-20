# Full Stack & AI Architect Atlas (`architect-atlas`)

<!-- PROJECT_HEADER_START -->
> **Project:** `architect-atlas` — **Full Stack & AI Architect Atlas**
> **Owner:** Yogendra Singh | Staff Full Stack & AI Engineer | Solutions Architect (`13 years (05/2014 – Present)`, AWS Certified Solutions Architect – Associate (SAA-C03))
> **Focus:** Production Engineering, Distributed Systems, Applied AI & Architecture Playbook
> **Active Cycle:** `2027` (20 Weeks: Jan – May 2027) — reusable across future cycles via [profile/resume-profile.json](./profile/resume-profile.json)
<!-- PROJECT_HEADER_END -->

---

## 1. Quick Commands

```bash
make setup                            # Copy .env.example -> .env & install dependencies
make test                             # Run all 79 JS, Node.js, TypeScript & Python suites
make pdf                              # Smart incremental rebuild of Textbook & PRD PDFs
make watch                            # Auto-rebuild PDFs whenever any study file changes
make sync                             # Sync resume profile & v2027.x year/read tags across repo
make list                             # View 2027 reading progress & dates for all 39 chapters
make read FILE=react/01               # Mark a file as read today
```

---

## 2. Live Resume Profile (Auto-Synced from `profile/resume-profile.json`)

<!-- RESUME_PROFILE_START -->
> **Synced Resume Snapshot:** `v2027.1.0` | **Prep Year:** `2027` | **Source:** `resume/Yogenddra_Resume_Latest_2027.docx` (`sha256:dfbde8a7e6a1`) | **Last Synced:** `2026-12-20`
- **Candidate:** Yogendra Singh — Staff Full Stack & AI Engineer | Solutions Architect (13 years (05/2014 – Present))
- **Certification:** AWS Certified Solutions Architect – Associate (SAA-C03)
- **Core Stack:** React.js, Next.js, Micro-Frontends, TypeScript, JavaScript (ES6+), Redux, Design Systems, Node.js, Express.js, REST APIs, Microservices, AWS, Kubernetes, Docker, CI/CD, RAG (Retrieval-Augmented Generation), Multi-Agent Systems, LLM Integration (Claude, OpenAI), Vector Databases, PostgreSQL, MongoDB, Redis, RabbitMQ, Datadog, Jest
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

## 3. Complete Repository Structure & Content Map

| Folder / File | Purpose & Tags | What's Inside |
|---|---|---|
| **`PRD.md`** | `#2027-Plan` `#PRD` | Objectives, target company personas, functional scope, pass gates & KPIs ([PRD.md](./PRD.md)) |
| **`staff-architect-forge/`** | `#2027-Plan` `#M1`–`#M5` | **5-Month Execution Engine** ([00-START-HERE-2027-PLAN.md](./staff-architect-forge/00-START-HERE-2027-PLAN.md)) |
| ├── `01-market-playbook/` | `#R1-Screen` `#R2-MachineCoding` | India & Global Round 1–2 breakdown + company-by-company coding matrix |
| ├── `02-month1-core-dsa-and-js/` | `#M1-Jan2027` | 15 Basic DSA, 12 Adv DSA (Trees/Graphs/DP), 18 JS Async, 4 TS Staff suites |
| ├── `03-month2-lld-react-python-db/` | `#M2-Feb2027` | 4 India Round-2 LLD suites, 9 2026 profile suites, 10 React UI drills, 7 Python AI suites, Mongo/Postgres drills |
| ├── `04-month3-theory-and-applied-ai/` | `#M3-Mar2027` | 45 deep Q&As across Applied AI/RAG, Frontend/Next.js/MFE, and Node/AWS/K8s |
| ├── `05-month4-staff-system-design/` | `#M4-Apr2027` `#R2-R3-HLD` | 10 complete 45-min whiteboard blueprints (Fuel-ix, ADEPT, Alkami K8s, TELUS + 6 fintech/scale classics) |
| └── `06-month5-behavioral-and-mocks/` | `#M5-May2027` `#HM-BarRaiser` | STAR story bank, resume audit, master checklist, and mock interview scorecard log |
| **`JS/`** | `#JavaScript` `#DSA` | [JS/README.md](./JS/README.md) — Core JS Q&As (closures, `this`, prototypes), runnable polyfills (`myBind`, `deepMerge`, `deepFreeze`), plus legacy DSA archives (`Udemey-Master_DSA`, `RoadSideCoder`, `Nagarro`, `SaiRamSomanaboina`) |
| **`react/`** | `#React` `#NextJS` `#MFE` | [react/README.md](./react/README.md) — React Fiber/Hooks Q&As, Next.js App Router/RSC/Caching, Module Federation & Design Systems |
| **`nodejs/`** | `#NodeJS` `#Backend` | [nodejs/README.md](./nodejs/README.md) — `libuv` phases, streams/backpressure, `SIGTERM` graceful shutdown, runnable Event Loop traps |
| **`aws/`** | `#AWS` `#SAA-C03` `#Kubernetes` | [aws/README.md](./aws/README.md) — ECS/EKS/Lambda, VPC Endpoints, cost levers, EKS `NetworkPolicy`/`ResourceQuota`, multi-stage Docker |
| **`system-design/`** | `#SystemDesign` `#HLD` | [system-design/README.md](./system-design/README.md) — 45-min pacing framework, DB/Cache/Queue matrix & links to all 10 blueprints |
| **`scripts/`** | `#Automation` | [build-textbook.mjs](./scripts/build-textbook.mjs) — Compiles all repo chapters into PDF Textbook & PDF PRD |
| **`book/`** | `#PDF` `#OfflineStudy` | [FullStack-AI-Architect-Atlas.pdf](./book/FullStack-AI-Architect-Atlas.pdf) & [Career-Prep-PRD.pdf](./book/Career-Prep-PRD.pdf) |
| **`Makefile` & `.env.example`** | `#Automation` `#NodeJS` `#Python` | [Makefile](./Makefile), [.env.example](./.env.example), [requirements.txt](./requirements.txt) — One-command test/PDF watch & Python/Node env template |
| **`resume/`** | `#Profile` | Updated resume source ([Yogenddra_Resume_Latest_2027.docx](./resume/Yogenddra_Resume_Latest_2027.docx)) |

---

## 3. How to Add New Content & Keep the Book / PRD Updated

Whenever you learn a new topic or add interview questions from a live loop:

1. **Place the file in the right folder** with a `#2027-Plan` tag header at the top:
   - New React/Next/MFE note -> `react/`
   - New Node/Backend note or runnable `.js` -> `nodejs/`
   - New AWS/K8s/Docker note -> `aws/`
   - New JS polyfill / DSA problem -> `JS/` or `staff-architect-forge/02-month1-core-dsa-and-js/`
   - New LLD / India Round 2 drill -> `staff-architect-forge/03-month2-lld-react-python-db/`
   - New System Design blueprint -> `staff-architect-forge/05-month4-staff-system-design/`
   - New Mock Score / Gap -> `staff-architect-forge/06-month5-behavioral-and-mocks/03-mock-interview-scorecard-log.md`
2. **Update the folder's `README.md`** and add the file path to `PARTS` inside [scripts/build-textbook.mjs](./scripts/build-textbook.mjs).
3. **Sync profile, verify & rebuild PDFs before pushing:**
   ```bash
   npm run sync:resume && npm test && npm run build:book
   ```
   *(If you edit your resume in `resume/`, `npm run sync:resume` detects the SHA-256 change, bumps `version` in [profile/resume-profile.json](./profile/resume-profile.json), updates all file headers, and propagates your updated snapshot to `README.md`, `PRD.md`, STAR stories, and both PDFs.)*
4. **Commit & Push** to GitHub so both your code assertions and PDF Textbook/PRD stay in sync.

---

## 5. Customize This Atlas for Yourself (Or Any Engineer)

Anyone can fork/clone this repository and personalize the entire project name, owner details, resume baseline, target roles, and prep year from **one file**:

1. Copy [profile/profile.example.json](./profile/profile.example.json) -> `profile/resume-profile.json` (or edit `profile/resume-profile.json` directly) to update `project`, `prepYear`, `version`, `candidate`, `skills`, `anchorProjects`, and `resumeSource`.
2. Drop your resume into `resume/` and update `resumeSource` in `profile/resume-profile.json`.
3. Run:
   ```bash
   make sync && make test && make pdf
   ```
   All headers in `README.md`, `PRD.md`, every chapter's version/year tag, and both compiled PDFs (`book/FullStack-AI-Architect-Atlas.pdf` & `book/Career-Prep-PRD.pdf`) update automatically.
