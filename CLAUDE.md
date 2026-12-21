# CLAUDE.md

Follow [AGENTS.md](./AGENTS.md), [.ai/SPEC.md](./.ai/SPEC.md), and [.ai/MEMORY.md](./.ai/MEMORY.md) as the authoritative project instructions.

Quick reminders for Claude Code sessions:
- Source of truth for candidate profile, target markets, focus order, version & edition: `profile/resume-profile.json`.
- Before writing or reviewing any chapter, load `.agents/skills/atlas-content-author/SKILL.md` (template, labels, diagrams, edition marking).
- Focus: profile tech first; Applied AI (RAG, agents, multi-agent, MCP/A2A) gets the most pages; microservices is a first-class chapter; target is Indian service / mid-size / GCC / AI-consulting loops (+ Dubai, EU, US).
- Printed books are stable: append or tag `[NEW vX]`, strike through + `[UPDATED vX]`/`[OUTDATED vX]`, and log in `staff-architect-forge/00-edition-notes.md`.
- Code and AI examples in **JavaScript / Node.js** first; `.ts` stays erasable.
- After edits: `make sync && make test` (and `make pdf` to check the book).
