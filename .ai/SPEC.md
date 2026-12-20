# System Specification — `architect-atlas` (Spec-Driven Development)

> **Purpose:** Authoritative technical specification for any human or AI coding agent working in this repository.

---

## 1. Architecture & Single Source of Truth
- **`profile/resume-profile.json`** is the single source of truth for:
  - `project`: `code`, `title`, `tagline`, `prepCycleLabel`
  - `prepYear` (`2027`) & `version` (`v2027.1.x`)
  - `resumeSource` & `resumeSha256`
  - `candidate`, `skills`, `anchorProjects`, `readingProgress`
- **`profile/profile.example.json`** is the portable starter template so anyone can fork and customize the atlas.

---

## 2. Folder Contracts
| Path | Responsibility |
|---|---|
| `JS/`, `react/`, `nodejs/`, `aws/`, `system-design/` | Evergreen domain tracks (with `README.md` TOC + Source Tree in each) |
| `staff-architect-forge/` | 5-month time-boxed execution plan (`01` Market Playbook .. `06` Behavioral/Mocks, each with `README.md`) |
| `scripts/sync-profile-and-tags.mjs` | Hashes `resumeSource`; propagates `PROJECT_HEADER` & `RESUME_PROFILE` blocks; stamps `Version \| Year \| Last-Read \| Status` across `TRACKED_FILES` |
| `scripts/build-textbook.mjs` | Compiles `PARTS` + `PRD_PARTS` into HTML + A4 PDFs via `marked`, `highlight.js`, `mermaid`, and headless Chrome (`@top-right` section/version, `@bottom-center` `Page X of Y`, `10mm 8mm` margins) |
| `scripts/mark-read.mjs` | Updates `readingProgress` with today's date (`unread` \| `read` \| `mastered`) and re-syncs |
| `scripts/watch-and-build.mjs` | Watches study folders + `resume/` and triggers `npm run build:book` |
| `book/` & `book/archive/` | Latest compiled PDFs + timestamped previous PDFs (`<name>_<version>_<YYYY-MM-DD_HH-mm-ss>.pdf`) indexed in `book/archive/manifest.json` |
| `.githooks/pre-commit` | Archives previous PDFs, runs `sync --bump`, builds latest PDFs, and stages outputs |
| `.githooks/pre-push` | Runs full `npm test` suite before allowing push to remote |

---

## 3. Non-Negotiable Invariants
1. **Test Gate (`npm test`):** All runnable coding suites (`JS/`, `nodejs/`, `staff-architect-forge/02-*`, `staff-architect-forge/03-*`) must pass with `0` errors and `0` warnings.
2. **JavaScript-First Applied AI:** Primary coding & RAG/Multi-Agent examples must be in **JavaScript/Node.js** using production JS libraries (`@anthropic-ai/sdk`, `openai`, `@langchain/langgraph`, `ai`, `zod`, `pgvector`, `bullmq`, `ioredis`). Python (`04-python-ai-bridge-drills.py`) is strictly an optional secondary bridge.
3. **Simple Indian-English + Zero-Bloat Diagram Structure:** Technical guides and coaching upgrades must be **strictly profile-specific, concise (no unnecessary filler), and high-ROI (`2024–2026` only)**, using plain Indian engineering English with: (1) *"Why it works"*, (2) concrete real-world examples (UPI/Flipkart/Alkami/TELUS), (3) `mermaid` **Flow Diagrams** AND **Architecture Diagrams** (rendered to SVG in PDF), (4) `2024–2026` star weightage + ask frequency (`~XX/100 loops`), and (5) *"What Question Can Be Asked Like That"* interview traps.
4. **Zero Orphaned Docs & Curated Runbook PDF:** Every `.md` file must appear in root `README.md` and its local folder `README.md`, and every study chapter must be listed in `TRACKED_FILES` (`sync-profile-and-tags.mjs`). `PARTS` (`build-textbook.mjs`) compiles ONLY the focused 2–3 month pre-interview concept/architecture/question runbook (`FullStack-AI-Architect-Atlas.pdf`) without dumping raw `.js`/`.ts`/`.py` coding files or low-yield filler.
5. **Config-Driven Metadata:** Never hardcode personal names, years, or project titles in scripts or templated blocks—read from `profile/resume-profile.json`.
6. **Git Hygiene:** `.DS_Store`, `node_modules/`, `.env`, `.venv/`, and intermediate `book/*.html` remain untracked via `.gitignore`.
