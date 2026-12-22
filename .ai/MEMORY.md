# Living Project Memory — Interview Readiness Book

> **Purpose:** Fast context handoff so any AI agent (Claude Code, Copilot, Codex,
> Antigravity) understands the repo state, decisions, and how to help the owner.

---

## 1. Current state & owner context
- **Repo:** `sonu831/learning` (`main`). Project code/title live in `profile/resume-profile.json → project`.
- **Owner:** see `profile/resume-profile.json` (13 YOE, Staff Full Stack & AI Engineer,
  AWS SAA-C03, JS/TS-first). Never assume facts not in the profile.
- **Prep window:** 6 months (2027 cycle). Plan: `staff-architect-forge/00-START-HERE-2027-PLAN.md`.
- **Env:** macOS, Node 24+ (native erasable TS), Python 3, Google Chrome (headless PDF).

## 2. Decisions (newest first)

### 2026-12-22 — Three-volume deep rewrite (owner request) — plan of record: [.ai/decisions/2026-12-22-three-volume-deep-rewrite.md](decisions/2026-12-22-three-volume-deep-rewrite.md)
1. **Three printed volumes, ~200 A4 pages each (relaxed to ~280, see 7), split by topic:** Vol 1 JavaScript, React & Node.js · Vol 2 System Design & Architecture (microservices, DB, AWS, K8s, designs, how-to-answer, STAR) · Vol 3 Applied AI & Agents. Full interactive HTML stays the complete reference.
2. **Depth over breadth:** fewer concepts (6–8 per chapter, overlaps merged), each taught in detail: think first → what/why → analogy → architecture diagram → flow diagram → worked example with numbers → ≤30-line JS with line-by-line explanation → where it breaks → Say-it.
3. **Every printed question gets a detailed explanation — never a one-liner.** Pages are controlled by printing fewer questions (★★★ always; ★★ if room; ★ HTML only), not by shortening answers. This retires the print one-liner compaction in `build-textbook.mjs` (`COMPACT_MUST_AT`).
4. **Vol 1 adds JS/React/Node interview coding questions** with problem → approach → solution → line-by-line explanation → dry run → follow-ups; runnable drills with `node:assert`.
5. **Faster, interactive, visual:** 30-second box per concept, chapter visual map + cheat sheet, Predict/Spot-the-bug/Explain-it-back/Fix-the-design required, bigger diagrams (up to ~140 mm), simple-language lint rules.
6. Treated as a clean **Edition 2**, logged in `00-edition-notes.md`. Supersedes the "~250-page core print" rule (SKILL §4d) once the build change lands.
7. **Later owner asks (same day):** no one-liners anywhere; very simple English (terms explained in brackets, numbered steps, "In simple words:" lines); crisp dark print with lighter, normal-weight diagram text; diagrams auto-pick vertical or horizontal layout to save pages; **page budget relaxed to ~280 pages per volume** (never shorten answers); **complete contents tree** with page numbers (chapter → Part A/B/C/D → every concept and question).
8. **New chapters:** Vol 1 coding rounds 1 & 2 (JS + DSA); Vol 3 architecture styles & design patterns, distributed building blocks, most-asked system design questions. JS/React/Node chapters got Part C coding questions (solution, line by line, dry run) and Node Part D backend scenarios; React UI drills became "React Machine-Coding Questions" Q1–Q29.
9. **Gemini Gem prompt** for visual, plain-English concept teaching with a product-manager lens: `.ai/gemini-gem-instructions.md`.
10. **Four volumes (owner choice, 2026-12-22):** with every answer in full, Vol 1 reached ~600 pages, so it was split instead of cut: Vol 1 JavaScript, Coding Rounds & Node.js · Vol 2 React & Frontend · Vol 3 System Design & Architecture · Vol 4 Applied AI & Agents. Files: `book/Vol1-JavaScript-Coding-and-Node.pdf`, `book/Vol2-React-and-Frontend.pdf`, `book/Vol3-System-Design-and-Architecture.pdf`, `book/Vol4-Applied-AI-and-Agents.pdf`. Target ~250–300 pages each.

### 2026-12-21 — Edition 1 rewrite (owner request)
1. **Book = interview readiness guide**, read offline as PDF only. Content must be
   clear, visual, plain Indian engineering English, concise — no noise.
2. **Target market changed:** not FAANG/MAANG. Indian service companies, mid-size
   digital-engineering firms, mid-size product companies, GCCs, AI consultancies —
   India first, then Dubai/UAE, Europe, USA.
3. **Focus order:** owner's own profile tech first. Applied AI (RAG, AI agents,
   multi-agent, MCP/A2A, evals, observability, guardrails) gets the most pages;
   **microservices** is a first-class chapter (Indian favourite round); then
   backend/cloud, frontend, leadership.
4. **Reference JD:** "Associate Director – Agentic AI Implementation & Process
   Automation" (AI consulting for financial services): Agentic AI, multi-agent,
   LLMs, Python, LangGraph, CrewAI, AutoGen, MCP, A2A, RAG, AI process automation,
   Azure/AWS/GCP, API integration, RPA, K8s, CI/CD, AI evaluation, agent
   observability, access control; BFSI domain. Covered in chapter `07-agentic-ai-bfsi-and-leadership.md`; agents in `05-ai-agents-fundamentals-and-design.md` + `08-multi-agent-systems-mcp-a2a-frameworks.md` (sharpest chapters)
   as *how to answer* — not deep tutorials. JD extras appear as "Bridge" boxes.
5. **Every question carries** stars + `Asked ~NN/100 (est.)` + where-asked.
   Frequencies are *estimates* from public 2024–26 interview reports — keep `(est.)`.
6. **Chapter template:** Part A concepts (what → why → Indian analogy → diagrams →
   how it works → use case → example → from my projects), then Part B questions
   (label → one line → Say it in the interview → traps). Very easy English; at least
   one diagram per concept and as many architecture-block / flow diagrams as the
   topic needs; two or more per system design.
7. **Print-stable editions:** owner downloads/prints the final books. After a
   baseline, new content is appended or tagged `[NEW vX]`; changed/outdated text
   is struck through (`~~…~~`) with `[UPDATED vX]`/`[OUTDATED vX]`, and logged in
   `00-edition-notes.md`. Edition 1 baseline itself is a clean rewrite.
8. **Plan length:** 6 months (was 10 weeks).
9. **Engaging, not boring:** every chapter mixes in `> **Fun fact:**` boxes (true,
   verifiable), `> **Real interview moment:**` boxes (how candidates report the
   question being asked, paraphrased) and real use cases from the owner's resume.
10. **Print layout:** A4, double-sided, spiral binding (inner 16 mm / outer 10 mm,
    alternating), page numbers on outer corner, topic map + page-numbered contents
    + back-of-book topic index generated by `build-textbook.mjs` (multi-pass via pdfjs).
11. **Very easy English + many diagrams:** at least one diagram per concept and as
    many architecture-block/flow diagrams as needed.
13. **Grill drills:** every chapter ends with 2–4 chains of escalating follow-ups
    (basic → why → scale → failure → measure), one-line answers each.
14. **No content loss:** rewrites must keep every question/fact/example from the
    previous version (check `git show HEAD:<path>`); real, profile-relatable examples only.
12. **Git:** no intermediate commits/pushes — one commit + push when everything is done.

### Earlier (still valid)
- Evergreen naming; outputs (Edition 2) `book/Vol1-JavaScript-Coding-and-Node.pdf`, `book/Vol2-React-and-Frontend.pdf`, `book/Vol3-System-Design-and-Architecture.pdf`, `book/Vol4-Applied-AI-and-Agents.pdf`, the full `book/FullStack-AI-Architect-Atlas.html` + `book/Career-Prep-PRD.pdf`.
- Resume hash sync (`npm run sync:resume`) propagates profile blocks and version stamps.
- Pre-commit archives old PDFs to `book/archive/` and rebuilds; pre-push runs `npm test`.
- JS-first mandate for all code and AI examples (`@anthropic-ai/sdk`, `openai`, `ai`,
  `@langchain/langgraph`, `zod`, `pgvector`, `bullmq`, `ioredis`).

### Facts verified 2026-12 (fast-changing — re-check before next edition)
- LangGraph / LangChain 1.0 GA: Oct 2025.
- Microsoft Agent Framework 1.0 GA: Apr 2026 — successor to AutoGen + Semantic Kernel (both in maintenance mode).
- A2A: Linux Foundation project (Jun 2025); v1.0 stable spec; supported in Azure AI Foundry, Bedrock AgentCore.
- MCP spec 2025-11-25: tasks (experimental), URL-mode elicitation, JSON Schema 2020-12 default; HTTP+SSE transport deprecated in favour of Streamable HTTP.
- RBI FREE-AI committee report: 13 Aug 2025 — 7 sutras, 6 pillars, 26 recommendations (recommendations, not binding directions).
- EU AI Act: credit scoring is Annex III high-risk; AI Omnibus (Regulation (EU) 2026/1744, in force 27 Jul 2026) moves those obligations to 2 Dec 2027.

## 3. How to coach (mock interviews)
- Use `.agents/skills/staff-ai-interview-coach/SKILL.md`. One question at a time,
  score /10, give an upgrade answer in the book's template, fire one trap, log to
  `staff-architect-forge/06-month5-behavioral-and-mocks/03-mock-interview-scorecard-log.md`.

## 2026-12-21 additions
15. **Skim priority:** build shows TOP badge (★★★ + Asked ≥ 80; ~64 questions book-wide) and MUST badge (other ★★★); index marks TOP with ★; TOC shows TOP counts. Label line must sit right under the Q heading.
16. **Architecture diagrams:** every chapter has a focused architecture block diagram near the top; system designs add a request-flow diagram.
17. **Interactive guide:** PDF links are clickable (map, contents, index, chapter `.md` links); committed HTML adds sidebar, search, TOP-only filter, diagram zoom (screen-only).
18. **Regulation facts (verified Dec 2026):** SR 11-7 replaced by revised interagency model-risk guidance (Fed SR 26-2, 17 Apr 2026; gen/agentic AI out of scope). EU AI Omnibus = Regulation (EU) 2026/1744, in force 27 Jul 2026; Annex III (credit scoring) from 2 Dec 2027. CBUAE AI guidance note Feb 2026. DPDP Rules notified Nov 2025, core duties ~May 2027.
19. **Recency:** label line may end with `Trend: rising → HOT 2027` → HOT 2027 badge + own bank section; owner interviews in **2027**, so book is organised around questions asked 2024–2026 projected to 2027 loops, how to answer them, and target company types.
20. ~~**Page budget (2026-12-21):**~~ *Superseded 2026-12-22 by the three-volume decision (§2).*  owner wants the printed book ~200 pages (±50). Printed PDF = core edition (251 pages, 30 chapters); full HTML = everything. Compaction rules in SKILL §4d; plan, React drills, 3 classic designs and the final checklist are `print: false` (checklist and plan still print in the PRD book).
21. **Interactive learning (2026-12-21):** owner wants active learning, not plain reading. SKILL §3b: Think first, Quick check + Answers (answer key at chapter end in print, click-to-reveal in HTML), Predict/Spot the bug, Draw from memory; HTML Practice mode blurs Say-it answers. Print stays ≤ ~250 pages.
