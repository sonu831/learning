# Decision 2026-12-22 — Three-volume deep rewrite (owner request)

> Status: **Approved** 2026-12-22. Book rewrite in progress. This file is the plan of record; per-chapter audit findings are appended below.


## Context

The printed Atlas (`book/FullStack-AI-Architect-Atlas.pdf`) is one 256-page PDF built from `scripts/book-parts.mjs`. The owner says:

- Concepts are too thin: short bullets and quick examples. They want to *understand* each concept: what it is, why, how it flows, the architecture behind it, and the code explained simply.
- Too many low-value concepts. Keep only what interviewers test.
- Break the print into **3 volumes of ~200 pages each**.
- Interview focus stays the goal.

Decisions already made by the owner (AskUserQuestion):

- **Split by topic (revised):** Vol 1 JS/React/Node · Vol 2 System design & architecture · Vol 3 Applied AI.
- **Every question gets a detailed explanation, never a one-liner** (§3). Pages are controlled by printing fewer questions, chosen by stars and ask-frequency, not by shortening answers.
- **JS/React interview coding questions** with a solution, line-by-line explanation, and dry run (§2b).
- **Keep the full interactive HTML** as the complete reference, so nothing is deleted from the repo.

### Why the printed book reads thin today (found in the build script, not only the content)

- `compactMarkdown()` in `scripts/build-textbook.mjs` (~line 235, `COMPACT_MUST_AT = 65`) cuts every ★★/★ question and every ★★★ question asked ≤65/100 down to *heading + one line (+ Say-it)* and prints "Traps and details: HTML edition". The markdown has more than the PDF shows.
- Grill drills after the 2nd and the "Quick revision" tables are dropped from print. Quick-check answers move to a chapter-end key.
- Diagrams are fitted to ~180 × 66 mm (`build-textbook.mjs` ~line 740), so architecture diagrams print small.
- Concepts are bullet-dense (what/why/picture/how as one-line bullets). Code is mostly a fragment with no walkthrough.

**Fix:** remove the one-liner compaction (print only the selected questions, but in full). Let diagrams take full width and up to ~140 mm height (half a page) for architecture/flow diagrams, keeping 66 mm only for small decision diagrams. Then rewrite the content to the depth standard below.

## Step 1 (owner request): record this plan as a decision and push it first

- Copy this plan into the repo as `.ai/decisions/2026-12-22-three-volume-deep-rewrite.md`.
- Add a dated decision entry to `.ai/MEMORY.md` §2 pointing to it (3 volumes: JS/React/Node · System design · Applied AI; detailed answers for every question; JS/React coding Q&A with solutions).
- Link it from `.ai/SPEC.md` (top "read first" list).
- Commit only these files (no book rebuild needed; if the pre-commit hook rebuilds PDFs, let it run) and push to `main`.
- Per-chapter audit findings (all three volumes) are in Appendix A below.

## Approach

### 0. Make learning faster, more interactive, more visual (applies to all 3 volumes)

**Faster:**
- **Chapter opener page:** "In this chapter you will learn" (5 bullets), a one-page **visual map** of the chapter's concepts (mermaid mindmap), and "If you have 30 minutes, read: C1, C3, Q2, Q5".
- **Concept in 3 layers:** (1) *30-second version*, a boxed 3-line summary at the top; (2) *full explanation*; (3) *interview script*. Revision days need only layer 1 + 3.
- **One-page cheat sheet at the end of each chapter**: key diagram + 10 one-line facts + top 5 questions, made to be printed and pinned.
- **Revision ladder**: a Day 1 / Day 3 / Day 7 re-test list at chapter end (spaced repetition), pointing at the quick-check numbers.

**Interactive (print + HTML):**
- Keep *Think first*, *Quick check*, *Predict the output*, *Spot the bug*, *Draw it*. Make them **required**: every concept gets Think first + Quick check, and every code-heavy concept gets one Predict or Spot-the-bug.
- **New: "Explain it back"** — a fill-in-the-blank sentence after each concept ("An agent is ___ that decides ___ until ___"), answer in the key.
- **New: "Fix the design"** (Vol 2) — a broken architecture diagram with one flaw (single DB, no idempotency, no DLQ…) to spot.
- **New: "You are the interviewer"** — at chapter end, 3 bad candidate answers; the reader marks what is wrong.
- HTML: keep click-to-reveal + practice mode; add a **flashcard mode** (concept 30-second version on the back) and a per-chapter **progress tick** stored in localStorage.

**Visual:**
- Every concept: **architecture block diagram + flow/sequence diagram** (sequence diagrams for request/response, event loop, saga, agent loop, tool calling, RAG query).
- **Step-by-step "state boxes"**: for event loop, React render, agent loop and saga, show the same diagram over 3–4 numbered frames (call stack/queue contents per step) so motion is visible on paper.
- **Comparison = table**, always (var/let/const, SQL vs NoSQL, Kafka vs RabbitMQ, ReAct vs plan-execute).
- Colour legend kept to 3 colours: blue = your code, green = external service, red = failure point.
- Bigger diagrams (see fix above). Each diagram gets a 1-line caption saying what to notice.

**Simple language (lint-enforced):**
- Sentences ≤ 20 words, paragraphs ≤ 3 lines, every acronym expanded once, words list ("leverage, utilise, facilitate, robust, seamless" banned).
- Extend `scripts/lint-book.mjs` with: sentence length, banned words, missing 30-second box, missing second diagram, code block without a following "What this code does" walkthrough, question body shorter than ~120 words (one-liner detector).

### 1. Volume split (revised by owner: JS/React/Node together, system design separate, Applied AI separate)

| Volume | Contents (from `PARTS`) | Target |
|---|---|---|
| **Vol 1 — JavaScript, React & Node.js** | Start Here (edition notes, must-know) · JS core (closures, this, prototypes, event loop, promises) · React core (hooks, rendering, state, React 19) · Next.js & micro-frontends · frontend architecture/perf/security · React machine-coding patterns · Node.js internals (event loop, streams, shutdown) · **interview Q&A with full solutions and explanations** (see §2b) | ~200 pp |
| **Vol 2 — System Design & Architecture** | How to answer any question & market rounds · 45-min system-design framework · microservices patterns (gateway, saga, outbox, CQRS, Kafka vs RabbitMQ) · DB/cache/messaging (Postgres, Mongo, Redis) · AWS architecture · Docker & Kubernetes · the six printed designs (Fuel-ix, ADEPT, BFSI, Alkami, rate limiter, payments ledger) · STAR/leadership | ~200 pp |
| **Vol 3 — Applied AI & Agents** | AI foundations · RAG · AI agents · multi-agent/MCP/A2A · LLMOps/evals/security · BFSI agentic & AD leadership · AI incident scenarios · master question bank (AI-heavy) | ~200 pp |

Each volume gets its own cover, contents, and index. The build script writes three PDFs:
`book/Vol1-JavaScript-React-Node.pdf`, `book/Vol2-System-Design-and-Architecture.pdf`, `book/Vol3-Applied-AI-and-Agents.pdf`.
Start Here (must-know, legend) goes at the front of Vol 1 so every volume's reader starts from the same legend.
The old single PDF moves to `book/archive/` via the existing pre-commit archive step.

Critical files:
- `scripts/book-parts.mjs`: add a `volume` field per part, and move `print` flags to match the star rule.
- `scripts/build-textbook.mjs`: loop over volumes; render one PDF per volume plus the full HTML.
- `package.json` (`build:book`), `Makefile` (`TEXTBOOK_PDF` → three PDFs), `.githooks/pre-commit` (archive + rebuild all three).

### 2. Depth standard for every concept (new template)

Replace the current 6-part concept block with a teaching flow, about 2–3 printed pages per concept:

1. **Think first** — one question to hold in mind.
2. **What it is / why it exists** — plain English, no jargon left undefined.
3. **Picture it** — Indian everyday analogy (UPI, Swiggy, KYC desk, railway queue).
4. **Architecture block diagram** — the components and who talks to whom.
5. **Request/flow diagram** — one request traced step by step through that architecture.
6. **Worked example** — real numbers traced line by line (tokens, latency, retries, rows).
7. **Code walkthrough** — ≤30 lines of JS/Node (`.ts` erasable). Each block explained in plain sentences, not just a comment.
8. **Where it breaks** — 2–3 failure modes and the fix.
9. **Interview one-liner + Say-it script** — links back to the question(s).

Concept count drops to **6–8 per chapter**. Merge overlaps (e.g., ReAct, plan-and-execute, and reflection become one "reasoning patterns" concept with a comparison table).

Engagement boxes (fun fact, real interview moment) stay, capped at 2 lines each.

### 2b. JavaScript & React interview questions with solutions (Vol 1)

Vol 1 adds a Part C to the JS, React, and Node chapters: **"Interview coding questions — problem, solution, explanation"**. These are the questions Indian service, mid-size product, and GCC loops actually ask in the JS/React round. Each entry follows this pattern:

1. **Problem**: the question as the interviewer says it, with the expected input and output.
2. **Think first**: what the interviewer is really testing (closures, the event loop, re-renders…).
3. **Approach in plain English**: the idea before any code, 3–5 lines.
4. **Solution**: JS/React code, small and readable.
5. **Line-by-line explanation**: what each part does and why.
6. **Dry run**: trace one input through the code (values per step, or the order of console logs).
7. **Follow-ups and traps**: the next 2–3 questions the interviewer asks, plus edge cases.
8. **Say it**: a 30-second spoken explanation.

Question set (interview-frequency order, ★★★ first):
- **JS output/concept:** `var`/`let` in loops with `setTimeout`, event-loop log order (sync → microtask → macrotask), `this` in arrow vs normal functions, closures (counter, private state), hoisting/TDZ, `==` vs `===` traps, shallow vs deep copy.
- **JS implement-it:** debounce, throttle, `Promise.all` / `allSettled` / `race`, promise retry with backoff, `bind`/`call`/`apply` polyfills, `Array.prototype.map/filter/reduce` polyfills, deep clone, flatten array/object, memoize, curry, event emitter, LRU cache, async task queue with a concurrency limit.
- **React machine coding:** counter/todo with `useReducer`, search typeahead (debounced fetch + race-condition fix with `AbortController`), infinite scroll / pagination, custom hooks (`useFetch`, `useDebounce`, `useLocalStorage`), modal/accordion/tabs, form with validation, star rating, streaming chat UI.
- **React concept:** why a component re-renders and how to stop it (`memo`, `useMemo`, `useCallback`), stale closure in `useEffect`, the `key` prop in lists, controlled vs uncontrolled inputs, Context vs Redux/Zustand, error boundaries, Suspense/RSC basics.
- **Node:** event loop phases vs browser, streams with backpressure, cluster vs worker threads, graceful shutdown, a rate-limit middleware.

Runnable versions of the implement-it solutions are added as drills with `node:assert` self-tests and wired into `npm test`. That changes the "Out of scope" note below: only JS/React solution drills are added.

### 3. Question rules (print), revised: every printed question gets a full, detailed explanation

This applies to **all three volumes**: JS/React/Node, system design, and Applied AI. The owner wants **every question explained in detail, never a one-liner**. In Vol 2, design questions also get an architecture diagram, a request-flow diagram, and the trade-off table. So the volumes stay near 200 pages by printing **fewer questions** (only the important ones), not by giving shorter answers.

Every printed question includes:
1. Label line (stars, `Asked ~NN/100 (est.)`, where it is asked).
2. **What the interviewer is testing.**
3. **Detailed explanation**: the concept explained step by step from basics, with a diagram where it helps (not just a "see C3" link).
4. **Worked example**: real numbers, a traced request, or code with a line-by-line explanation.
5. **Common wrong answers / traps**, each with the reason it is wrong.
6. **Say it in the interview**: a 60–90 second spoken answer.

Which questions are printed:
- **★★★:** always printed, in full as above.
- **★★:** printed in full if the volume still has room. The ★★ questions that are asked most often go in first.
- **★:** full HTML edition only, still with the detailed answer.

If a volume runs over about 220 pages, drop the least-asked ★★ questions from print. Never shorten an answer.

Other print rules:
- Max 2 grill drills per chapter in print; full set stays in HTML.
- Keep every question and fact in the repo: anything cut from print stays in the full HTML (memory rule: no content loss).

### 4. Chapter work order

Build the three-volume pipeline first, so each volume's page count can be measured as its chapters are rewritten. Then go volume by volume, starting with the chapters that have the most ★★★ questions:

- Vol 1 (JS/React/Node): `JS/01-js-core-closures-this-prototypes-qna.md`, `react/01-react-core-hooks-and-fiber-qna.md`, `react/02-nextjs-rsc-and-microfrontends.md`, `04-month3-theory-and-applied-ai/02-frontend-react-nextjs-mfe.md`, `03-month2-lld-react-python-db/03-react-ui-coding-drills.md` (now printed), `nodejs/01-nodejs-internals-eventloop-streams.md`, `00-must-know-first.md`.
- Vol 2 (System design & architecture): `system-design/README.md`, `03-backend-nodejs-aws-k8s.md` (microservices), `05-db-mongo-postgres-coding-drills.md`, `aws/01`, `aws/02`, the six printed design files, `01-market-playbook/00`, `04`, `03`, `06-month5/01-star-stories`.
- Vol 3 (Applied AI): `05-ai-agents-fundamentals-and-design.md`, `08-multi-agent-systems-mcp-a2a-frameworks.md`, `01-applied-ai-rag-multi-agent.md`, `06-llmops-evals-observability-security.md`, `00-ai-foundations-plain-english.md`, `07-agentic-ai-bfsi-and-leadership.md`, `04-real-world-scenarios-2025-2027.md`, `02-complete-skill-question-bank`.

Each chapter rewrite is one edit pass: keep the existing questions and facts, expand concepts, and cut the duplicate bullets.

Use parallel subagents for independent chapters in the same volume. Each subagent gets this plan, the SKILL file, and its chapter list. Review each returned chapter before merging.

### 5. Governance files to update

- `.agents/skills/atlas-content-author/SKILL.md`: §2 writing style (depth standard), §3 template (new concept flow), §4d editions (3 volumes + star print rule; replaces the "≈250 pages" rule and the "never cut TOP" line).
- `.ai/SPEC.md`: §3 book map (volume column), §5 editions, §6 scripts (3 PDFs), §7 invariants.
- `.ai/MEMORY.md`: new dated decision (3 volumes, star print rule, Edition 2 restructure).
- `staff-architect-forge/00-edition-notes.md`: log Edition 2 — restructure into 3 volumes, concept depth, cuts moved to HTML.
- Folder `README.md`s and root `README.md`: point to the three volume PDFs.

### 6. Edition decision (flag for the owner)

This restructure changes printed text. The printed baseline (Edition 1) is already out, so I recommend a **clean Edition 2** logged in the edition notes. Pages cut from print stay in the full HTML, so nothing is removed from the repo. If the owner wants marked-diff changes instead of a clean edition, the build can tag them `[UPDATED v2.0.0]`; that would make the volumes much longer, so I recommend against it.

## Verification

1. `make sync && make test` — all suites pass, 0 failures.
2. `make pdf` — three PDFs built. Check each page count with the byte-count script used earlier (`/Type /Page` regex) and target 180–220 pages per volume.
3. Answer-depth check: a script flags any printed question missing one of the §3 parts (testing / explanation / example / traps / Say it) or any one-line answer. For §2b questions it also flags a missing solution, line-by-line explanation, or dry run.
4. Coverage check: every ★★★ question label in the source appears in the printed volumes. Every question in the full HTML still exists (compare Q-heading counts before and after).
5. Mermaid check: open `book/*.html` and confirm no "Syntax error" boxes.
6. Spot-read: one chapter per volume rendered to PNG; confirm the concept flow, diagrams, and code walkthroughs read clearly and fit A4.
7. Owner review: the owner reads one full concept plus one JS coding question (e.g., debounce) and confirms the depth is right before the rest is rewritten.

## Out of scope

- Changing the candidate profile (`profile/resume-profile.json`).
- New runnable drills outside JS/React/Node (the §2b solution drills are in scope).
- Marking any printed text as NEW/UPDATED (covered by the Edition 2 decision above).

---

# Appendix A — Chapter audit findings (2026-12-22)

## Vol 1 — JavaScript, React & Node.js

**Pattern across all files:** Part A has Think-first/Quick-check boxes and diagrams, but Part B answers are a one-liner + 3–4 sentence Say-it + one trap. No code is explained line by line; no worked example uses real numbers. Most diagrams are 3–5-node decision lists, not architecture/flow pictures.

**Questions with no Say-it at all (fix first):** JS Q12, Q13, Q15 · React Q12, Q13 · Next Q4 (hydration), Q7, Q11, Q12 · Frontend Q7, Q12, Q14 · UI drills 3, 4, 6, 7, 8, 9 (drills 4, 6–9 have no code).

| File | Thin spots | Cut from print | Add |
|---|---|---|---|
| `JS/01-js-core…` | C1 no stack/queue trace; C2 scope+hoisting+TDZ+closure in one para; C3 no prototype-chain diagram; C4 no all/allSettled/race/any timeline; C6 debounce/throttle code-golf; C7 mixes 4 topics; Q8 Promise.all one line; Q16/Q17 no dry run | Q15 Proxy/Reflect, CJS `require(esm)` trap | Polyfills explained (Promise.all/any/race, bind/call/apply, map/filter/reduce, flat), debounce leading/cancel, throttle trailing, memoize, once, deep equal, EventEmitter, retry/backoff, closure-loop IIFE fix, async/await output puzzles, `Object.freeze` vs `const` |
| `react/01-react-core…` | C1 Fiber jargon undrawn; C2 no re-render tree; C5 table only; C6/C7 version-fact lists; Q10 custom hook has no code | React 19.x version trivia, `<Activity>` | Batching/setState×3 output, effect order parent/child, custom hooks with code (useDebounce, usePrevious, useFetch, useLocalStorage, useInterval, useOnClickOutside), forwardRef, HOC vs render props, Suspense/lazy |
| `react/02-nextjs…` | Hydration defined in a parenthesis; "RSC payload" undefined; cache layers listed as API names; C4 code unexplained | Next 16 cacheLife/updateTag detail, single-spa/iframe, CVE note | SSR/CSR/RSC timeline, 4 cache layers as stacked boxes, hydration-mismatch Spot-the-bug, getServerSideProps vs getStaticProps, dynamic routes, auth in Next, SEO metadata |
| `forge/02-frontend…` | C3 XSS+CSRF+CSP+CORS crammed; C8 no code | Q12 MV3, Q14 voice client, C13 DeepReadonly, C9 → 5 lines | "What happens when you type a URL", critical rendering path, reflow vs repaint, CSS box model/specificity/flex, storage options, Service Worker/PWA, web workers; CSRF sequence diagram, virtual-list drawing, LCP breakdown bar |
| `forge/03-react-ui-coding-drills` | **Weakest file:** zero interactive boxes, one diagram, drills 4/6–9 no code, drills 1–2 code without notes | — | Typeahead component, infinite scroll, todo, star rating, tic-tac-toe, OTP input, progress bar, promise modal, pagination, carousel, accordion/tabs, countdown, useDebounce warm-up — all in §2b format; **print it** |
| `nodejs/01-…` | Best-structured. C6/C8 no Think/Quick check; C8 bundles 3 topics; phases as bullets | Q16 CFS detail, Q19, highWaterMark version numbers | Step tables for Predict puzzles, backpressure fill picture, SIGTERM→SIGKILL timeline, module wrapper & require cache, nextTick vs setImmediate with async/await, EventEmitter/promisify/rate-limit/JWT middleware/large-file line reader code |
| `00-must-know-first` | Zero interactive boxes; 70% AI/cloud; frontend = 5 one-liners; jargon tables | — | "Top 10 coding asks" section; split must-know per volume |

**Duplication — pick one home, link from the rest:** event loop ×6 (home: JS C1; Node keeps only phases), stale closure ×3 (React C3), AbortController race ×4 (UI drill typeahead), MFE error boundary ×4 (Next C5), virtualization ×3 (Frontend C2), streaming chat ×3 (UI drill), deepClone/debounce/LRU in both `JS/` and `forge/02-month1/03-js-async-machine-coding.js` (merge into §2b drills).

**Runnable drills that exist:** `JS/02-js-polyfills-and-output-puzzles.js`, `nodejs/02-nodejs-coding-and-output-traps.js`, `staff-architect-forge/02-month1-core-dsa-and-js/03-js-async-machine-coding.js` (tested, no prose). **No runnable React drills** (`react/react-rtk/` is empty).

## Vol 2 — System Design & Architecture

**Pattern:** concept chapters have the right shape (Think first → What → Why → analogy → diagram → Quick check), but "How it works" is packed jargon bullets, code is never explained line by line, and Part B answers are 3–5 sentence scripts. **14 of 20 files have zero interactive items** (all blueprints, playbooks, system-design README).

| File | Thin spots | Cut from print | Add |
|---|---|---|---|
| `system-design/README.md` | §7 outlines (chat, seat booking, flash sale, food delivery, LLM gateway) = 5 bullets, no diagram/numbers | §1 (repeats playbook 00) | Full worked estimate; "Do the numbers yourself"; promote top outlines to full designs. Fix URL-shortener ask-rate mismatch (55 vs 74). |
| `03-backend…` (microservices) | C8 event sourcing one-line example; C12–C14 thin; C16 12-factor in one bullet; undefined kube-proxy/CoreDNS, prefetch/DLX, JWKS/jti/RFC 8693; no code explained; Q15, Q19–Q33 no traps | Q32, Q33, C12 mesh depth, 6 fun facts | Saga failure-path sequence diagram, broker flow diagram, Predict (availability maths, partition ordering), Spot-bug (JWT `alg:none`) |
| `05-db-mongo-postgres…` | C6 no pool-sizing maths; C7 no code; C8 no `PARTITION BY`; C12 fencing token undrawn; C3 write skew undrawn; C10 Lua only described; many Qs no follow-ups | Q24, Q26, fun facts | **SQL window functions** (top-N per group, 2nd highest salary), MVCC/VACUUM, **consistent hashing**, B-tree vs LSM |
| `aws/01` | Bullet-only, no How/Example; no Node code (presigned URL, SQS consumer); no RPO/RTO cost maths; one-line grills | Q22, Q24, C11 pillars, fun facts | Route 53 routing, peering vs Transit Gateway, Terraform/IaC, Auto Scaling, upload + failover sequence diagrams |
| `aws/02` (K8s) | No Deployment/Service/HPA/NetworkPolicy/PDB YAML; C5 bare | Q21, Q23, Windows trap, duplicate fun facts | Init/sidecar containers, PV/PVC/StorageClass, taints/affinity, Role vs ClusterRole, `rollout undo` |
| Blueprints `05-month4/*` | Good skeleton (arch + sequence + numbers + failures). Capacity maths shows results, not working; 07 URL shortener and 04 TELUS thinnest; 05 no sliding-window Lua; 06 no refund saga; 08 no SSE code | — | "Do the numbers" before each table, cost section, design-vs-design trade-off table. **Missing designs:** chat/WhatsApp, BookMyShow/IRCTC, flash sale, ride-hailing geo, distributed cache, Snowflake IDs, order saga, log aggregation |
| Playbook 00 / 04 / 03 | Tables, no teaching; F6/F9 duplicate STAR | EU/US detail, F10–F11, Fowler fun fact dup | "Rewrite this weak answer" drills; sample RFP estimate with person-weeks |
| `01-star-stories` | S5, S6, S8–S10 are `[placeholders]` | Resume audit checklist | Owner must fill stories — needs owner input |

**Duplication — one home each:** idempotency/outbox (home: microservices C7; SD06 links), broker choice (microservices C9), rollouts (K8s C10), strangler fig (microservices C15), pod IAM/IRSA (K8s C9), liveness trap (K8s C6), ephemeral envs (SD03), replicas/pooling (DB C6–C7).

## Vol 3 — Applied AI & Agents

**Pattern:** structure is present in every concept; each step is 1–3 compressed bullets, and Part B is ~60–90 words with one-line traps. The real language problem is **jargon stacking** (3–5 new terms per bullet). Totals: ~73 Think-first / 73 Quick checks but only 4 Predict, 6 Spot-bug — and 07 + 04 have none. No "build it yourself" exercise anywhere.

**Proposed merged concept lists (6–8 per chapter):**
- **00 Foundations (7):** LLM + sampling · tokens/context/cost · embeddings + cosine (attention as sidebar) · hallucination · prompting + context engineering · model choice + prompt/RAG/fine-tune · streaming. (Tool calling/structured output → pointer to 05.)
- **01 RAG (8):** why RAG vs long context · ingestion + chunking + parent-child · embeddings + pgvector index · hybrid + RRF + rerank · query transforms (+ agentic/GraphRAG sidebar) · tenant ACLs · evals + debug ladder · freshness + cost/latency.
- **05 Agents (7):** agent vs workflow · loop + ReAct · patterns (plan-execute / reflection / router) · tools + structured output · state, memory, LangGraph, HITL · budgets & failure modes · security + evals (pointers to 06).
- **08 Multi-agent (7):** single vs multi · supervisor/hierarchy/handoff · pipeline/fan-out + critic · coordination failures · MCP architecture + transport/security · A2A + 3-layer comparison · frameworks (decision tree + 3-col table).
- **06 LLMOps (7):** evals + judge + prompt versioning · observability · cost + gateway/fallback · guardrails + OWASP · injection · access control · privacy.
- **07 BFSI (7):** use-case frame + KYC & AML deep dives (rest as table) · RPA/IDP/agent · selection + ROI (worked ₹ numbers) · PoC→prod + build/buy · governance + regulation · audit/explainability · Bridge → appendix.
- **04 Scenarios:** keep AI scenarios with timeline + numbers table each; move Q9 MFE, Q10 K8s/NAT, Q11 Next.js to Vol 1/Vol 2. Add: hallucinated policy answer, deleted doc still answered, PII in traces, HITL rubber-stamping, memory poisoning, judge drift after model upgrade.

**Too thin / one-liner hot spots:** 00 C4 attention, C8 cost maths, C9 fine-tuning; 01 C8, C10, Q16 nDCG (no calculation), ingestion code calls undefined helpers; 05 C4–C6 no Think/QC/code, LangGraph code uses undefined nodes; 08 no correct supervisor, no MCP **client** code, no A2A Agent Card; 06 Q10–Q19 no traps, eval example YAML only; **07 has zero JS** and the shortest answers in the book (Q1, Q4, Q5, Q13, Q15).

**Seven runnable code walkthroughs to add (≤30 lines JS, line-by-line notes):** minimal agent loop (`@anthropic-ai/sdk` + zod tool + budget + loop hash) · RAG on pgvector with RRF + citations · tool calling with zod + `is_error` retry · LangGraph interrupt/resume with all helpers defined · MCP server + client wired to Claude · eval runner with LLM judge · cosine/RRF/MRR calculator as a Predict exercise.

**Missing questions:** context engineering vs prompt engineering, KV cache vs prompt caching, thinking budgets, contextual retrieval, choosing top-K, citation verification, table/multimodal RAG, semantic cache, streaming agent progress to UI, durable long-running agents, computer-use agents, cost per case, GenAI SOW sizing, bias/fairness testing.

**Duplication — one home each:** tool calling/structured output (05), prompt injection + lethal trifecta (06), runaway loops (05 C11), evals (06 C1), cost levers (06 C4), tenant leak (01 C9), agent identity (06 C10), provider outage (06 C5), Python bridge (07 appendix).

**Build note:** `02-complete-skill-question-bank…` is generated by `scripts/build-question-bank.mjs` and links `#Q<n>` anchors — regenerate after any question merge/renumber.

---

# Appendix B — Owner additions (2026-12-22, during the rewrite)

1. **No one-liners anywhere** — rule added to `chapter-rewrite-brief.md`; `node scripts/lint-book.mjs --depth` lists thin concepts (< 350/220 words) and thin answers (< 180/120 words). Warnings now; becomes an error when all chapters are rewritten.
2. **New Vol 2 chapter:** `system-design/02-architecture-styles-and-design-patterns.md` — layered/MVC, monolith vs modular monolith vs microservices, microservices reference architecture, event-driven, serverless, hexagonal/clean, CQRS/ES, SOA, micro-frontends, SOLID, GoF patterns asked in Indian loops, cloud/distributed pattern table, "choose the architecture" scenarios.
3. **React questions checked against 2025–26 sources** (prep guides, candidate reports, machine-coding lists) and sent to the React chapter rewrites: performance/re-render diagnosis, effects misuse, stale closures, React 19 (Actions, useActionState, useOptimistic, use(), RSC), React Compiler, React Actions vs Next.js Server Actions, architecture of large apps, forms; machine-coding set incl. counter/todo/accordion/tabs/API list, typeahead, pagination, infinite scroll, multi-step form, nested comments, calculator, file explorer, kanban, data table.
4. **Print clarity:** body text pure black at 9.8pt, no grey text, code ≥ 8.6pt with dark syntax colours, dark table and diagram borders, mermaid `base` theme with black text and dark lines, diagram text capped near body size, darker running header and page numbers.
5. **Diagrams save paper:** each flowchart is rendered both top-down and left-right; the shorter one wins if its text stays readable (scale ≥ 0.62). Sequence diagrams no longer repeat the actor boxes at the bottom. Diagram text is normal weight, dark grey, ~9pt. Saved ~12–15 pages per volume.
6. **Coverage check of Vol 2 (microservices & system design):** strong on idempotency, outbox, saga, Kafka/RabbitMQ, gateway/BFF, resilience, canary, sharding, replicas. Missing → fixed:
   - New chapter `system-design/03-distributed-systems-building-blocks.md`: consistent hashing, Snowflake/UUID IDs, leader election & fencing, service discovery & load balancing, consistency models & quorum, SLI/SLO/error budget, Bloom filter/HyperLogLog.
   - URL shortener design now printed in Vol 2; TELUS translation design in Vol 3 (HTML only).
   - **Still to do in the Vol 2 rewrite:** SQL window functions (top-N per group, 2nd-highest salary, running totals) in the DB chapter; full chat app (WhatsApp) and seat booking (BookMyShow/IRCTC) designs (today README outlines only).
7. **Broken-content scan (all chapters):** no unclosed code fences, no duplicate question numbers, no dead links. Open items need the owner: ~30 `[fill in]` blanks with real numbers in the STAR stories chapter.
8. **Page budget relaxed:** the owner accepts up to ~80 extra pages per volume for depth (target ~200–280). Still never shorten an answer; over budget → least-asked ★★☆ to HTML only, or split a volume.
9. **Complete contents tree:** each volume's Contents lists chapter → in-chapter `# Part A/B/C/D` / `# Grill drills` → every `## C…`/`## Q…`/`## S…` with real page numbers (two columns, clickable). Built from the same page markers as the Topic Index (`state.tree` in `build-textbook.mjs`).
10. **New and renamed chapters:**
    - Vol 1: `staff-architect-forge/02-month1-core-dsa-and-js/05-coding-rounds-1-and-2-dsa-and-js.md` (most-asked round 1 / round 2 JS + DSA coding questions).
    - Vol 1: JS/01 Part C Q18–Q45 (output puzzles, debounce/throttle, promise helpers, polyfills, utilities); React/01 Part C Q29–Q43; Node/01 Part C Q23–Q39 and Part D Q40–Q59 (backend scenarios).
    - Vol 1: `03-react-ui-coding-drills.md` is now "React Machine-Coding Questions" Q1–Q29 and printed. Old drills map: 1+4→Q6, 2→Q24, 3→Q28, 5→Q18, 6→Q19, 7→Q27, 8→Q22/Q23, 9→Q29, 10→Q26.
    - Vol 2: `system-design/02-architecture-styles-and-design-patterns.md` (home of SOLID + GoF patterns), `system-design/03-distributed-systems-building-blocks.md`, `system-design/04-most-asked-system-design-questions.md` (how to tackle each, likely follow-ups).
11. **Star change:** JS Q15 Proxy/Reflect ★★☆ → ★☆☆ (HTML only), Node Q19 Express vs Fastify vs NestJS → ★☆☆.
12. **Gemini Gem prompt:** `.ai/gemini-gem-instructions.md` — visual-first teaching, diagrams/flowcharts/images, plain-English technical examples, product-manager lens (product + business use case, Indian examples, technology used) and a summary card.
13. **Agent workflow:** parallel chapter agents use their own scratch subfolder, never build or commit; the coordinator registers chapters (`VOLUMES`, READMEs, `TRACKED_FILES`), regenerates the question bank, builds and checks every volume.
14. **Split into four volumes (owner choice):** measured Vol 1 was 505 pages before the coding-rounds chapter (~600 with it): must-know 30, JS 101, React 67, Next.js 40, frontend 48, React machine coding 120, Node 90. Owner chose to split rather than move ★★☆ to HTML. New map: **Vol 1** JavaScript, Coding Rounds & Node.js · **Vol 2** React & Frontend · **Vol 3** System Design & Architecture (306 pages at first build) · **Vol 4** Applied AI & Agents. The title of this file keeps "three-volume" for link stability.
