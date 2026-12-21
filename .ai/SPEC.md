# System Specification — Interview Readiness Book (Spec-Driven)

> **Purpose:** The authoritative spec for any human or AI agent working in this repo.
> Read this, then `profile/resume-profile.json`, then `.ai/MEMORY.md`.
> For writing content, load `.agents/skills/atlas-content-author/SKILL.md`.

---

## 1. What this repo is (in one paragraph)

A **personal 6-month interview readiness system** for one candidate (profile in
`profile/resume-profile.json`): a 13-YOE Staff Full Stack & AI Engineer moving to
**Lead / Architect / Associate Director (Agentic AI)** roles at **Indian service,
mid-size product, GCC and AI-consulting companies** (India first, then Dubai/UAE,
Europe, USA — explicitly *not* FAANG/MAANG). Markdown chapters compile into a
printable PDF book (`book/FullStack-AI-Architect-Atlas.pdf`) that the owner reads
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

## 3. Book map (Edition 1) — the `PARTS` contract in `scripts/book-parts.mjs`

| Part | Chapter file | Purpose |
|---|---|---|
| **0 Start Here** | `staff-architect-forge/00-edition-notes.md` | How to read, legend (stars, ask-frequency, badges), edition change log |
| | `staff-architect-forge/00-must-know-first.md` | The ~40 things to know cold before any interview (AI first) |
| | `staff-architect-forge/00-START-HERE-2027-PLAN.md` | 6-month week-by-week plan + monthly gates |
| **I Market & How to Answer** | `staff-architect-forge/01-market-playbook/00-round1-round2-indian-global-playbook.md` | Rounds by company type (India) + Dubai/EU/US differences |
| | `staff-architect-forge/01-market-playbook/04-how-to-answer-frameworks.md` | Answer structures: concept, design, behavioural, "I don't know", AD-level |
| | `staff-architect-forge/01-market-playbook/03-tcs-wipro-infosys-midsize-gcc-guide.md` | Service/GCC client-scenario & presales rounds |
| **II Applied AI (largest)** | `staff-architect-forge/04-month3-theory-and-applied-ai/00-ai-foundations-plain-english.md` | LLM basics in plain English |
| | `staff-architect-forge/04-month3-theory-and-applied-ai/01-applied-ai-rag-multi-agent.md` | RAG end-to-end (ingest → retrieve → rerank → generate → evaluate) |
| | `staff-architect-forge/04-month3-theory-and-applied-ai/05-ai-agents-fundamentals-and-design.md` | **AI agents (sharpest chapter):** agent loop, ReAct/plan-execute/reflection, tools, memory, LangGraph.js state graphs, HITL, budgets, agent evals |
| | `staff-architect-forge/04-month3-theory-and-applied-ai/08-multi-agent-systems-mcp-a2a-frameworks.md` | **Multi-agent systems:** supervisor/hierarchical/pipeline/handoff patterns, MCP, A2A, framework landscape (LangGraph, CrewAI, MS Agent Framework, OpenAI Agents SDK, ADK, Bedrock AgentCore) |
| | `staff-architect-forge/04-month3-theory-and-applied-ai/06-llmops-evals-observability-security.md` | Evals, observability, cost, guardrails, security, agent access control |
| | `staff-architect-forge/04-month3-theory-and-applied-ai/07-agentic-ai-bfsi-and-leadership.md` | BFSI agentic use cases, RPA vs agents, regulation, AD-level questions, Python/cloud bridge |
| | `staff-architect-forge/04-month3-theory-and-applied-ai/04-real-world-scenarios-2025-2027.md` | Production incident scenarios (AI-heavy) |
| **III Microservices, Backend & Cloud** | `staff-architect-forge/04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md` | Microservices patterns & Indian microservices round |
| | `nodejs/01-nodejs-internals-eventloop-streams.md` | Node.js internals |
| | `staff-architect-forge/03-month2-lld-react-python-db/05-db-mongo-postgres-coding-drills.md` | Postgres, MongoDB, Redis, messaging |
| | `aws/01-aws-saa-and-microservices-qna.md` | AWS architecture & cost |
| | `aws/02-kubernetes-eks-ephemeral-envs.md` | Docker & Kubernetes |
| **IV Frontend** | `JS/01-js-core-closures-this-prototypes-qna.md` | JS core |
| | `react/01-react-core-hooks-and-fiber-qna.md` | React core |
| | `react/02-nextjs-rsc-and-microfrontends.md` | Next.js & micro-frontends |
| | `staff-architect-forge/04-month3-theory-and-applied-ai/02-frontend-react-nextjs-mfe.md` | Frontend architecture, perf, security, testing (no duplicates of the three above) |
| | `staff-architect-forge/03-month2-lld-react-python-db/03-react-ui-coding-drills.md` | React machine-coding patterns |
| **V System Design** | `system-design/README.md` | 45-min framework + decision matrix |
| | `staff-architect-forge/05-month4-staff-system-design/01,02,11,03,05,06,08,09,10-*.md` | Profile anchors (Fuel-ix RAG, ADEPT agents, Agentic BFSI automation, Alkami K8s) then classics |
| **VI Leadership & Final Revision** | `staff-architect-forge/06-month5-behavioral-and-mocks/01-star-stories-and-resume-audit.md` | STAR stories + lead/AD behavioural questions |
| | `staff-architect-forge/01-market-playbook/02-complete-skill-question-bank-with-star-ratings.md` | Master question bank (every question, stars, ask-frequency, chapter pointer) |
| | `staff-architect-forge/06-month5-behavioral-and-mocks/02-master-2027-checklist.md` | Last-2-weeks revision + interview-day checklist |

Not in the PDF (kept in repo / PRD book): coding drills (`*.js/*.ts/*.py`),
`01-2026-2027-company-coding-matrix.md` (PRD book), HLD `04` and `07`,
`03-mock-interview-scorecard-log.md`.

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
| `scripts/build-textbook.mjs` | Compiles `PARTS` → HTML → A4 PDF via headless Chrome: mermaid SVGs, edition badges, TOP/MUST priority badges, clickable map/contents/index/cross-links, page numbers; the committed HTML copy is interactive (search, TOP filter) |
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
