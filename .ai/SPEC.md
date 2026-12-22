# System Specification — Interview Readiness Book (Spec-Driven)

> **Purpose:** The authoritative spec for any human or AI agent working in this repo.
> Read this, then `profile/resume-profile.json`, then `.ai/MEMORY.md`.
> For writing content, load `.agents/skills/atlas-content-author/SKILL.md`.
> **In progress (2026-12-22):** the book is being restructured into 3 deeper volumes —
> plan of record and per-chapter audit: [.ai/decisions/2026-12-22-three-volume-deep-rewrite.md](./decisions/2026-12-22-three-volume-deep-rewrite.md).
> Where it conflicts with §3–§5 below, the decision file wins until this spec is updated.

---

## 1. What this repo is (in one paragraph)

A **personal 6-month interview readiness system** for one candidate (profile in
`profile/resume-profile.json`): a 13-YOE Staff Full Stack & AI Engineer moving to
**Lead / Architect / Associate Director (Agentic AI)** roles at **Indian service,
mid-size product, GCC and AI-consulting companies** (India first, then Dubai/UAE,
Europe, USA — explicitly *not* FAANG/MAANG). Markdown chapters compile into a
printable book in four volume PDFs (`book/Vol1-JavaScript-Coding-and-Node.pdf`, `book/Vol2-React-and-Frontend.pdf`, `book/Vol3-System-Design-and-Architecture.pdf`, `book/Vol4-Applied-AI-and-Agents.pdf`) that the owner reads
offline; runnable JS/TS/Python drills (`npm test`) cover hands-on coding.

## 2. Product goals (what "good" looks like)

1. **Interview-ready, not encyclopaedic.** Every page answers *"what will they ask,
   how often, and what do I say?"*
2. **Profile-first.** Owner's real stack and projects first; JD-only extras in short
   "Bridge" boxes.
3. **AI-heavy, agent-sharp.** Applied AI gets the most pages; **AI agents and
   multi-agent systems** are the deepest, sharpest chapters (owner's headline skill
   and the reference JD's core), followed by RAG, LLM basics, evals, guardrails,
   and BFSI agentic automation.
4. **Indian-loop focus** with microservices as a first-class round, plus regional
   notes for Dubai/UAE, Europe, USA.
5. **Concepts first, then questions.** Each concept is taught in plain Indian
   engineering English with an analogy, as many block/flow diagrams as needed (at least one), a real use case, and a worked
   example; then the interview questions link back to it.
6. **Print-stable.** After a printed baseline, changes are appended or marked
   (NEW / UPDATED / OUTDATED + strike-through), never silently rewritten.

## 3. Book map (Edition 2) — the `VOLUMES` contract in `scripts/book-parts.mjs`

Four printed volumes plus one full HTML (every chapter, every answer). `PARTS` is derived from `VOLUMES`.

| Volume · part | Chapter file | Purpose |
|---|---|---|
| **Vol 1 · Start Here** | `staff-architect-forge/00-edition-notes.md` | How to read, legend, edition change log |
| | `staff-architect-forge/00-must-know-first.md` | Must-know items per volume, top 10 coding + design asks |
| | `staff-architect-forge/00-START-HERE-2027-PLAN.md` | 6-month plan (HTML + PRD book only) |
| **Vol 1 · JavaScript & coding rounds** | `JS/01-js-core-closures-this-prototypes-qna.md` | JS core + Part C coding questions (Q18–Q45) |
| | `staff-architect-forge/02-month1-core-dsa-and-js/05-coding-rounds-1-and-2-dsa-and-js.md` | Round 1 / round 2 coding: most-asked JS + DSA problems with solutions and dry runs |
| **Vol 1 · Node.js** | `nodejs/01-nodejs-internals-eventloop-streams.md` | Node internals + Part C coding + Part D backend scenarios |
| **Vol 2 · React & frontend** | `react/01-react-core-hooks-and-fiber-qna.md` | React core + Part C coding/output questions (Q29–Q43) |
| | `react/02-nextjs-rsc-and-microfrontends.md` | Next.js & micro-frontends |
| | `staff-architect-forge/04-month3-theory-and-applied-ai/02-frontend-react-nextjs-mfe.md` | Frontend architecture, performance, security, testing |
| | `staff-architect-forge/03-month2-lld-react-python-db/03-react-ui-coding-drills.md` | React machine-coding questions Q1–Q29 |
| **Vol 3 · Market & how to answer** | `staff-architect-forge/01-market-playbook/00-…`, `04-how-to-answer-frameworks.md`, `03-tcs-wipro-infosys-midsize-gcc-guide.md` | Rounds by company type, answer frameworks, client-scenario rounds |
| **Vol 3 · Microservices, data & cloud** | `staff-architect-forge/04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md`, `staff-architect-forge/03-month2-lld-react-python-db/05-db-mongo-postgres-coding-drills.md`, `aws/01-…`, `aws/02-…` | Microservices patterns, databases & caching, AWS, Docker & K8s |
| **Vol 3 · System design** | `system-design/README.md` | 45-minute framework |
| | `system-design/02-architecture-styles-and-design-patterns.md` | Architecture styles, SOLID, design patterns (home topic) |
| | `system-design/03-distributed-systems-building-blocks.md` | Consistent hashing, IDs, leader election, quorum, SLOs, Bloom filters |
| | `system-design/04-most-asked-system-design-questions.md` | Most-asked designs, how to tackle them, follow-ups |
| | `staff-architect-forge/05-month4-staff-system-design/07, 05, 06, 03, 08-*.md` (09, 10 HTML only) | URL shortener, rate limiter, payments ledger, Alkami sandboxes, notifications |
| **Vol 3 · Leadership** | `staff-architect-forge/06-month5-behavioral-and-mocks/01-star-stories-and-resume-audit.md` | STAR stories + lead/AD behavioural questions |
| **Vol 4 · Applied AI** | `staff-architect-forge/04-month3-theory-and-applied-ai/00, 01, 05, 08, 06, 07, 04-*.md` | Foundations, RAG, agents, multi-agent/MCP/A2A, LLMOps, BFSI & leadership, incident scenarios |
| **Vol 4 · AI system design** | `staff-architect-forge/05-month4-staff-system-design/01, 02, 11-*.md` (04 HTML only) | Fuel-ix RAG, ADEPT multi-agent, agentic loan & KYC |
| **Vol 4 · Revision** | `staff-architect-forge/01-market-playbook/02-complete-skill-question-bank-with-star-ratings.md` | Master question bank (generated) |
| | `staff-architect-forge/06-month5-behavioral-and-mocks/02-master-2027-checklist.md` | Final checklist (HTML + PRD book only) |

Not printed (repo / HTML / PRD book): coding drills (`*.js/*.ts/*.py`), `01-2026-2027-company-coding-matrix.md`,
HLD `04`, `09`, `10`, `03-mock-interview-scorecard-log.md`. Each volume's Contents is a complete tree
(chapter → Part A/B/C/D → every concept and question, with page numbers).

## 4. Content contract (every chapter)

Defined in full in `.agents/skills/atlas-content-author/SKILL.md`. Summary:
- **Part A — Concepts:** each concept = what → why → *Picture it* (Indian analogy) →
  diagram → how it works → real use case → worked example → from my projects.
- **Part B — Questions:** every commonly asked question on the topic (basic → senior),
  each with label line → concept link → *In one line* → *Say it in the interview* → traps.
- AI agents / multi-agent chapters are the deepest in the book (skill §3a).
- Label line: `★★★/★★☆/★☆☆` + `Asked ~NN/100 (est.)` + where-asked (India company
  types first, then Dubai/EU/US). Ask-frequency is an estimate and must keep `(est.)`.
- Weight: AI ~40%, microservices/backend/cloud ~30%, frontend ~15%, leadership ~15%.

## 5. Edition & change-marking contract

- `profile.edition` = current printed baseline number. Edition 1 = this rewrite.
- After a baseline, changes use markers rendered by `build-textbook.mjs`:
  `[NEW vX.Y.Z]`, `[UPDATED vX.Y.Z]`, `[OUTDATED vX.Y.Z]`, and `~~strike~~`.
- New material is appended at chapter end under `## Added in vX.Y.Z (date)` or
  tagged inline; corrected/removed text is struck through, not deleted.
- Every change gets a row in `00-edition-notes.md`.

## 6. Scripts & automation

| Path | Responsibility |
|---|---|
| `profile/resume-profile.json` | Single source of truth: candidate, skills, anchor projects, target markets, focus order, version, edition, reading progress |
| `scripts/sync-profile-and-tags.mjs` | Hashes resume; syncs `PROJECT_HEADER` / `RESUME_PROFILE` blocks; stamps `Version \| Year \| Last-Read \| Status` across `TRACKED_FILES` |
| `scripts/book-parts.mjs` | `PARTS` (book) + `PRD_PARTS` (plan) — the chapter list, shared by the scripts below |
| `scripts/build-textbook.mjs` | Compiles `VOLUMES` → one A4 PDF per volume (`book/Vol1-…` to `Vol4-…`) + one full interactive HTML via headless Chrome: mermaid SVGs (auto vertical/horizontal layout), TOP/MUST badges, clickable map, **complete contents tree** (chapter → part → every concept/question with page numbers), index and cross-volume links; `--vol=N` builds one volume |
| (editions) | Printed **core** PDF ≈ 250 A4 pages (compacted, `print: false` chapters left out) + **full** interactive HTML with everything — see SKILL §4d |
| `scripts/build-question-bank.mjs` | Regenerates the Master Question Bank (sections 1–3) from every `## Q…` label line, sorted TOP → MUST → rest; run by `npm run sync:resume` and the pre-commit hook |
| `scripts/mark-read.mjs` | `make read FILE=…` updates reading progress |
| `.githooks/pre-commit` | Archives previous PDFs to `book/archive/`, bumps patch version, rebuilds PDFs |
| `.githooks/pre-push` | Runs `npm test` |

## 7. Invariants

1. `npm test` passes with 0 failures.
2. Every `.md` study file is linked in its folder `README.md` and root `README.md`,
   and listed in `TRACKED_FILES`.
3. `PARTS` holds only book chapters (Section 3); no raw code files.
4. No hardcoded personal facts outside `profile/resume-profile.json` and the synced blocks.
5. JS/TS first for code; `.ts` stays erasable (Node 24+ runs it natively).
6. `.DS_Store`, `node_modules/`, `.env`, `book/*.html` stay untracked.
