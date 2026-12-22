# AGENTS.md — AI Agent Onboarding & Repository Rules

This repo is a **personal 6-month interview readiness book** (markdown → printable
PDF) plus runnable coding drills. Read these first:
1. [profile/resume-profile.json](./profile/resume-profile.json) — candidate, skills, anchor projects, target markets, focus order, version, edition.
2. [.ai/SPEC.md](./.ai/SPEC.md) — what the repo is, the book's chapter map, content & edition contracts, scripts.
3. [.ai/MEMORY.md](./.ai/MEMORY.md) — decisions, verified fast-changing facts, coaching rules.

---

## Essential commands
- `make test` (`npm test`) — run all JS / Node / TS / Python drill suites.
- `make sync` — sync profile blocks + `Version | Year | Last-Read | Status` stamps.
- `make pdf` / `make book` — build the four volume PDFs (`book/Vol1-…` to `Vol4-…`), the full HTML and `book/Career-Prep-PRD.pdf`. `make vol N=1` — rebuild one volume.
- Writing a chapter? Follow `.ai/decisions/chapter-rewrite-brief.md` (Edition 2 standard).
- `make read FILE=<query>` / `make list` — track reading progress.

---

## Non-negotiable rules
1. **Profile-first, AI-heavy.** Owner's stack first; Applied AI (RAG, agents,
   multi-agent, MCP/A2A, evals, guardrails) gets the most pages; microservices is a
   first-class chapter; JD-only extras (Python, CrewAI, AutoGen/MS Agent Framework,
   RPA, Azure/GCP) go in short "Bridge" boxes.
2. **Target market:** Indian service / mid-size product / GCC / AI-consulting
   companies (India first; then Dubai/UAE, Europe, USA). Not FAANG/MAANG.
3. **Chapter template + labels:** follow `.agents/skills/atlas-content-author/SKILL.md`.
   Every question has stars + `Asked ~NN/100 (est.)` + where-asked, at least one diagram (more block/flow diagrams where they help),
   and a "Say it in the interview" script. Plain Indian engineering English, concise.
4. **Print-stable edits:** after a printed baseline, append or tag `[NEW vX]`;
   strike through (`~~…~~`) + `[UPDATED vX]` / `[OUTDATED vX]` instead of silently
   rewriting; log in `staff-architect-forge/00-edition-notes.md`.
5. **JS-first code.** `.ts` stays erasable. Drills use `node:assert`.
6. **No hardcoded profile facts** outside `profile/resume-profile.json` and synced blocks.
7. **Register new files** in folder `README.md`, root `README.md`, `TRACKED_FILES`;
   add to `VOLUMES` in `scripts/book-parts.mjs` only if it is a book chapter (see SPEC §3).
8. **Respect git hooks.** Pre-commit archives + rebuilds PDFs; pre-push runs tests.
9. **Edition 2 chapter standard** (depth, no one-liners, simple English, Part C coding format):
   [.ai/decisions/chapter-rewrite-brief.md](./.ai/decisions/chapter-rewrite-brief.md).
   Parallel agents: each uses its own scratch subfolder, edits only its own chapter, never
   builds the book or commits — the coordinator registers chapters, builds and checks.

---

## Workspace skills (`.agents/skills/`)
- `atlas-content-author` — write/rewrite/review any chapter, question bank, design, or plan.
- `staff-ai-interview-coach` — interactive mock interviews (incl. Agentic AI / BFSI JD mode) with scoring.
