# Yogendra Singh — Staff & AI Architect Interview Atlas (`2027 Prep`)

> **Project Name:** `yogendra-staff-ai-interview-atlas`
> **Profile:** Yogendra Singh | Staff Full Stack & AI Engineer | Solutions Architect (`13 YOE`, AWS SAA-C03)
> **Timeline:** 20 Weeks (**Jan – May 2027**) | **Target Loops:** Razorpay, Atlassian, MongoDB, Flipkart, Swiggy, EPAM, Global Remote AI SaaS

---

## 1. Quick Commands

```bash
npm test              # Run all 79 JS, Node.js, TypeScript & Python test suites
npm run test:month1   # Month 1 (Jan 2027): JS Core, DSA Basic/Adv, JS Async & TS (55 suites)
npm run test:month2   # Month 2 (Feb 2027): Node.js Internals, LLD, 2026 Pack & Python (24 suites)
npm run build:book    # Compile entire repo into PDF Textbook + PDF PRD inside book/
```

---

## 2. Complete Repository Structure & Content Map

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
| **`book/`** | `#PDF` `#OfflineStudy` | [Staff-AI-Architect-2027-Textbook.pdf](./book/Staff-AI-Architect-2027-Textbook.pdf) & [Staff-AI-Architect-2027-PRD.pdf](./book/Staff-AI-Architect-2027-PRD.pdf) |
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
3. **Verify & Rebuild PDFs before pushing:**
   ```bash
   npm test && npm run build:book
   ```
4. **Commit & Push** to GitHub so both your code assertions and PDF Textbook/PRD stay in sync.
