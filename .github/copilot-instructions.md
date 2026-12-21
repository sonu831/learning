# GitHub Copilot Instructions

Before generating code or documentation here, follow [AGENTS.md](../AGENTS.md),
[.ai/SPEC.md](../.ai/SPEC.md), and [.ai/MEMORY.md](../.ai/MEMORY.md):

1. **What this repo is:** a 6-month interview readiness book (markdown → PDF) + runnable drills for one candidate (`profile/resume-profile.json`).
2. **Content:** follow `.agents/skills/atlas-content-author/SKILL.md` — profile-first, AI-heavy, Indian-loop focus, every question labelled with stars + `Asked ~NN/100 (est.)`, at least one mermaid diagram per concept (more block/flow diagrams where they help), "Say it in the interview" script, plain Indian engineering English.
3. **Edits to printed chapters:** append or tag `[NEW vX]`; strike through + `[UPDATED vX]` / `[OUTDATED vX]`; log in `staff-architect-forge/00-edition-notes.md`.
4. **Code:** Node.js 24+ (CommonJS `.js` or erasable `.ts`), React/Next.js/TypeScript; AI code with `@anthropic-ai/sdk`, `openai`, `ai`, `@langchain/langgraph`, `zod`, `pgvector`, `bullmq`, `ioredis`. Drills include `node:assert` self-tests.
5. **Registration:** new study files go in `TRACKED_FILES`, folder + root `README.md`, and `PARTS` only if they are book chapters.
