# AGENTS.md — AI Agent Onboarding & Repository Rules (`architect-atlas`)

Read these three files first before modifying anything or coaching the user:
1. [profile/resume-profile.json](./profile/resume-profile.json) — Single source of truth for project metadata, owner skills, anchor projects, prep year, version, and chapter read-log.
2. [.ai/SPEC.md](./.ai/SPEC.md) — System architecture, script/hook contracts, and invariants.
3. [.ai/MEMORY.md](./.ai/MEMORY.md) — Decisions made, writing style, JS-first mandate, and coaching rules.

---

## Essential Commands
- `make test` (`npm test`) — Run all 87 JS, Node.js, TypeScript (Node 26 native erasable TS), and Python suites.
- `make sync` (`npm run sync:resume`) — Detect resume binary changes, sync `PROJECT_HEADER` & `RESUME_PROFILE` blocks, and stamp `Version | Year | Last-Read | Status` across tracked files.
- `make pdf` (`npm run build:book`) — Build `book/FullStack-AI-Architect-Atlas.pdf` & `book/Career-Prep-PRD.pdf` with visual Mermaid SVGs, `@top-right` header, and `@bottom-center` page numbers.
- `make read FILE=<query>` / `make list` — Track study dates in `profile/resume-profile.json`.

---

## Non-Negotiable Rules for Any Agent
1. **JS-First Coding & AI Examples:** Write coding problems, RAG pipelines, and Multi-Agent examples in **JavaScript / TypeScript + Node.js** (`@anthropic-ai/sdk`, `openai`, `@langchain/langgraph`, `ai`, `zod`, `pgvector`, `bullmq`, `ioredis`). Keep Python strictly secondary.
2. **Simple Indian-English + Zero-Bloat Structure:** Keep all content **very specific, compact, and high-ROI (`2024–2026`, `★★★` first)** with zero unnecessary filler (limited study time). Follow the plain Indian engineering English structure: explain **why**, give a concrete **real-world example** (UPI/Flipkart/Alkami/TELUS), draw both a **`mermaid` Flow Diagram** and **`mermaid` Architecture Diagram** (rendered as SVGs in PDF), label **`2024–2026` (last 2–3 years only) stars + ask frequency**, and list **"What Question Can Be Asked Like That"** traps.
3. **No Hardcoded Profile Facts:** Keep personal/project facts inside `profile/resume-profile.json` and update templated blocks via `make sync` instead of hardcoding.
4. **Update TOCs & Build Manifests:** Whenever adding a file, link it in its folder `README.md`, root `README.md`, and `TRACKED_FILES` (`scripts/sync-profile-and-tags.mjs`). Add to `PARTS` (`scripts/build-textbook.mjs`) **only** if it is a core `★★★` pre-interview concept/question/HLD for the 2–3 month runbook PDF (keep raw `.js`/`.ts`/`.py` drills in `npm test`, not in the PDF).
5. **Respect Git Hooks:** `.githooks/pre-commit` auto-archives old PDFs (`book/archive/`) with version + timestamp and builds new PDFs; `.githooks/pre-push` runs `npm test`. Never disable hooks permanently (`SKIP_PDF_HOOK=1` is only for emergency bypasses).

---

## Workspace Skills Available (`.agents/skills/`)
- `atlas-content-author`: Add/update study guides, coding drills, system designs, or sync a resume change cleanly.
- `staff-ai-interview-coach`: Run interactive Staff/Principal Full Stack & AI mock rounds (Modes A/B/C/D) and log scores.
