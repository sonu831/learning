---
name: atlas-content-author
description: >-
  Add or update study guides, JavaScript coding suites, Applied AI drills,
  system design blueprints, or sync resume updates in the architect-atlas
  repository while keeping TOCs, version tags, tests, and PDFs consistent.
---

# Atlas Content Authoring & Resume Sync Runbook

Use this skill whenever adding study content, updating resume details, or modifying the textbook/PRD build.

## 1. Adding a New Study File or Coding Suite
1. **Pick the right location:**
   - Core JS / Polyfills -> `JS/`
   - React / Next.js / MFE -> `react/`
   - Node.js internals / streams -> `nodejs/`
   - AWS / EKS / Docker -> `aws/`
   - Month 1–5 structured drills & system designs -> `staff-architect-forge/01..06/`
2. **Follow Mandatory Indian-English + Zero-Bloat Authoring Structure (Non-Negotiable):**
   - **Strictly Specific & Zero Unnecessary Content (Time-Crunched Rule):** The owner has very limited prep time. NEVER add generic textbook trivia, verbose prose, duplicate explanations, or low-yield `★☆☆` filler. Every question MUST be hyper-specific to `profile/resume-profile.json` and **`2024–2026` (`★★★` ~70–92/100 loops)** target rounds.
   - **Language & Tone:** Always write in **simple, practical Indian engineering English** (clear plain words, everyday analogies, compact bullets).
   - **JS-First Mandate:** Write code examples and Applied AI drills in **JavaScript / TypeScript + Node.js** first (`node:assert` self-tests for runnable `.js` files; omit test boilerplate in PDF builds).
   - **Mandatory 6-Part Structure for Every Concept / Q&A / System Design (Keep Each Tight):**
     1. **Why & Plain-English Meaning:** Start with *why* this matters in production (1–2 crisp sentences).
     2. **Real-World Example:** Ground it in Indian/global fintech, e-commerce, or resume projects (UPI/Razorpay checkout, Flipkart sale, Alkami banking/ADEPT, TELUS Fuel-ix).
     3. **Flow Diagram (`mermaid`):** Visual step-by-step execution, event loop, or request flow diagram (`flowchart LR/TD` or `sequenceDiagram`).
     4. **Architecture Diagram (`mermaid`):** Component/system boundary diagram showing clients, gateways, queues, caches, DBs, and security walls.
     5. **JS / TS Implementation Snippet:** Clean, minimal production-grade JavaScript/Node.js code where applicable.
     6. **Recency, Star Rating & Interview Traps:** Stamp **`Last 2–3 Years Only (2024–2026)`**, star weightage (`★★★`/`★★☆`/`★☆☆`), calibrated ask frequency (`~XX/100 loops`), and *"What Question Can Be Asked Like That"* follow-up traps.
   - *(Note: All `mermaid` blocks compile cleanly to SVG inside `make pdf` via Chrome headless—avoid HTML tags inside Mermaid node labels and quote labels containing parentheses/brackets.)*
3. **Register the file everywhere:**
   - Add to `TRACKED_FILES` in `scripts/sync-profile-and-tags.mjs` (so it gets `Version | Year | Last-Read` tracking).
   - Add to `PARTS` (and `PRD_PARTS` if roadmap/PRD-related) in `scripts/build-textbook.mjs` **only** if it is a core `★★★` pre-interview concept/Q&A/HLD for the 2–3 month runbook PDF (keep raw `.js`/`.ts`/`.py` drills in `npm test`, not in the PDF).
   - Link it in the local folder's `README.md` AND root `README.md` (if runnable, wire into `package.json` `test:month1` or `test:month2`).
4. **Verify:**
   ```bash
   make sync && make test && make pdf
   ```

## 2. Updating Resume Details
1. Update the binary in `resume/` and update `candidate`, `skills`, `anchorProjects`, or `prepYear` in `profile/resume-profile.json`.
2. Run `make sync && make test && make pdf`.
3. Verify `README.md`, `PRD.md`, `01-star-stories-and-resume-audit.md`, and both PDFs reflect the updated snapshot.
4. Commit & push normally—`.githooks/pre-commit` archives the prior PDFs with version + timestamp and builds the new release, and `.githooks/pre-push` validates `npm test`.
