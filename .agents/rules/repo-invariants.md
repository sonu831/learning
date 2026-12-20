# Workspace Invariants — `architect-atlas`

- **Single Source of Truth:** Read `profile/resume-profile.json` for candidate skills, anchor projects, project title, `prepYear`, and `version`. Never duplicate static personal info outside `<!-- PROJECT_HEADER -->` / `<!-- RESUME_PROFILE -->` sync markers.
- **JS-First Coding & AI:** All new coding drills and RAG/Multi-Agent examples must be implemented in **JavaScript / Node.js** (zero external dependencies in runnable drills, verified with `node:assert`). Keep TypeScript drills strictly erasable for native Node 26 execution.
- **Explanatory Indian-English Standard:** Every markdown guide must include *Why it matters*, concrete real-world examples, `mermaid` architecture/flow diagrams, and *"What Question Can Be Asked Like That"* interview traps.
- **TOC & Build Registration:** Any new `.md`, `.js`, `.ts`, or `.py` study file must be added to its folder `README.md`, root `README.md`, `TRACKED_FILES` in `scripts/sync-profile-and-tags.mjs`, and `PARTS` in `scripts/build-textbook.mjs`.
- **Verification Gate:** Run `make sync && make test` before committing; `.githooks/pre-commit` will archive previous PDFs into `book/archive/` with version + timestamp and rebuild latest PDFs, and `.githooks/pre-push` enforces `npm test`.
