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
2. **Follow content invariants:**
   - Write code examples and Applied AI drills in **JavaScript / Node.js** first (`node:assert` self-tests for runnable `.js` files).
   - Write guides in clear, practical Indian engineering English with *"Why"*, real-world examples, `mermaid` diagrams, and *"What Question Can Be Asked Like That"* follow-up traps.
3. **Register the file everywhere:**
   - Add to `TRACKED_FILES` in `scripts/sync-profile-and-tags.mjs` (so it gets `Version | Year | Last-Read` tracking).
   - Add to `PARTS` (and `PRD_PARTS` if roadmap/PRD-related) in `scripts/build-textbook.mjs`.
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
