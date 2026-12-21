# Workspace Invariants — Interview Readiness Book

- **Single source of truth:** `profile/resume-profile.json` (candidate, skills, anchor projects, target markets, focus order, version, edition). Never duplicate personal facts outside the `PROJECT_HEADER` / `RESUME_PROFILE` sync blocks.
- **Profile-first, AI-heavy focus:** Applied AI (RAG, AI agents, multi-agent, MCP/A2A, evals, observability, guardrails, BFSI agentic automation) ≈ 40% of pages; microservices/backend/cloud ≈ 30%; frontend ≈ 15%; leadership/how-to-answer ≈ 15%. JD-only extras go in "Bridge" boxes after the profile-based answer.
- **Target market:** Indian service, mid-size product, GCC and AI-consulting companies first; Dubai/UAE, Europe, USA notes second. Not FAANG/MAANG.
- **Every question is labelled:** `★★★/★★☆/★☆☆` + `Asked ~NN/100 (est.)` + where-asked. Frequencies are estimates — keep `(est.)`.
- **Template:** Part A concepts (what → why → Indian analogy → diagrams → how it works → use case → example → from my projects), then Part B questions (label → one line → Say it in the interview → traps). At least one mermaid diagram per concept, plus as many architecture-block/flow diagrams as the topic needs; system designs get architecture + flow. Very easy Indian engineering English, concise, no filler, no duplication across chapters.
- **Print-stable editions:** after a printed baseline, never silently rewrite. Append under `## Added in vX.Y.Z (date)` or tag `[NEW vX.Y.Z]`; strike old text with `~~…~~` + `[UPDATED vX.Y.Z]` / `[OUTDATED vX.Y.Z]`; log every change in `staff-architect-forge/00-edition-notes.md`.
- **JS-first code:** runnable drills are zero-dependency with `node:assert`; `.ts` stays erasable.
- **Registration:** new study file → folder `README.md`, root `README.md`, `TRACKED_FILES`; `PARTS` only for book chapters (see `.ai/SPEC.md` §3).
- **Verification gate:** `make sync && make test && make pdf` before committing.
