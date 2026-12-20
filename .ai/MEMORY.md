# Living Project Memory — `architect-atlas`

> **Purpose:** Fast context handoff so any AI agent (Antigravity, Claude Code, GitHub Copilot, Codex) immediately understands the repo state, decisions made, and how to help the user.

---

## 1. Current State & Owner Context
- **Repository:** `architect-atlas` (GitHub: `sonu831/learning`, branch `main`)
- **Owner Baseline:** Stored in `profile/resume-profile.json` (`Yogendra Singh`, 13 YOE, Staff Full Stack & AI Engineer | Solutions Architect, AWS SAA-C03). Always read `profile/resume-profile.json` rather than assuming static facts.
- **Prep Window:** 20-week plan (`Jan – May 2027`, reusable for `2028+` via `prepYear` in `profile/resume-profile.json`).
- **Environment:** macOS, Node `v26+` (runs `.ts` erasable syntax natively), Python `3.14+`, Google Chrome headless installed for PDF rendering.

---

## 2. Key Architectural Decisions Already Implemented
1. **Evergreen Naming:** Project renamed from interview/year-specific names to `architect-atlas` (`Full Stack & AI Architect Atlas`) with outputs `book/FullStack-AI-Architect-Atlas.pdf` and `book/Career-Prep-PRD.pdf`.
2. **Resume Change Propagation:** `npm run sync:resume` hashes `resume/Yogenddra_Resume_Latest_2027.docx`. Any change to the resume binary or `profile/resume-profile.json` propagates to `README.md`, `PRD.md`, `01-star-stories-and-resume-audit.md`, file tracking headers, and PDF covers.
3. **PDF Archiving + Git Hooks:** `.githooks/pre-commit` archives previous PDFs into `book/archive/<name>_<version>_<YYYY-MM-DD_HH-mm-ss>.pdf`, bumps patch version, and rebuilds latest PDFs; `.githooks/pre-push` runs `npm test` (85 assertion suites).
4. **PDF Styling:** Compact `10mm 8mm` A4 margins, `@top-right` section/version header, `@bottom-center` `Page X of Y`, and embedded `mermaid.min.js` rendering visual SVG diagrams offline inside Chrome headless.
5. **JS-First Mandate:** User's primary backend/AI runtime is **JavaScript / TypeScript + Node.js**. All coding drills and Applied AI examples default to JS (`06-js-applied-ai-rag-agents-drills.js`).
6. **Communication Style Preference:** Clear, direct Indian engineering English; explain *why* things work, include concrete examples (UPI/Razorpay/Flipkart/Swiggy/Alkami/TELUS), visual Mermaid diagrams, and *"What Question Can Be Asked Like That"* traps.

---

## 3. How to Resume Coaching Mode Immediately
If the user asks for interview coaching / mock rounds:
- Run interactively **one round or one question at a time** (do not dump long lectures).
- Offer or continue **Mode A** (20-week / 7-day plan), **Mode B** (Applied AI & System Design grilling), **Mode C** (Timed Live Coding in JS/TS/React/Node), or **Mode D** (Rapid-fire 10-question quiz).
- Grade every answer out of **10** (Staff/Principal hiring bar), call out missing tradeoffs/numbers/security/cost/failure modes, provide a crisp 4–6 line **10/10 Staff Answer Upgrade**, fire a follow-up trap, and record scores in `staff-architect-forge/06-month5-behavioral-and-mocks/03-mock-interview-scorecard-log.md`.
