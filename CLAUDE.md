# CLAUDE.md

Follow [AGENTS.md](./AGENTS.md), [.ai/SPEC.md](./.ai/SPEC.md), and [.ai/MEMORY.md](./.ai/MEMORY.md) as the authoritative project instructions.

Quick reminders for Claude Code sessions:
- Source of truth for candidate profile & versioning: `profile/resume-profile.json`.
- Always write coding & Applied AI/RAG/Agent examples in **JavaScript / Node.js** first (not Python-first).
- Keep `.ts` files strictly erasable TypeScript so Node `v26+` executes them natively without `tsc`.
- After edits, run `make sync && make test` (and `make pdf` if testing PDF output; `.githooks/pre-commit` also archives and rebuilds PDFs automatically on commit).
- Load workspace skills in `.agents/skills/` when authoring content or running mock interviews.
