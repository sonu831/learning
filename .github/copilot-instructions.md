# GitHub Copilot Instructions (`architect-atlas`)

Before generating code or documentation in this repository, follow [AGENTS.md](../AGENTS.md), [.ai/SPEC.md](../.ai/SPEC.md), and [.ai/MEMORY.md](../.ai/MEMORY.md):

1. **Language & Runtime:** Target **Node.js 26+ (CommonJS `.js` or erasable `.ts`)** and **React / Next.js / TypeScript**. For Applied AI/RAG/Multi-Agent code, use JavaScript/TypeScript patterns (`@anthropic-ai/sdk`, `openai`, `@langchain/langgraph`, `ai`, `zod`, `pgvector`, `bullmq`, `ioredis`).
2. **Self-Tested Drills:** Every new coding drill file must include zero-dependency `node:assert` self-tests runnable via `npm test`.
3. **Documentation Standard:** Write in clear, practical Indian engineering English with *Why it works*, real fintech/scale examples, Mermaid diagrams, and follow-up interview traps.
4. **Sync & TOCs:** Register new study files in `scripts/sync-profile-and-tags.mjs`, `scripts/build-textbook.mjs`, the local `README.md`, and root `README.md`.
