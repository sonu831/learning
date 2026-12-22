---
name: atlas-content-author
description: >-
  Write, rewrite, or review any study chapter, question bank, system design, or
  plan in this interview-readiness repo. Enforces the owner's profile-first focus
  (AI/RAG/agents first, then microservices/backend, then frontend), the
  "Picture it → How it works → Say it → Traps" chapter template, ask-frequency
  labels on every question, mermaid diagrams, and the edition change-marking
  rules for already-printed books. Use before touching any .md under
  staff-architect-forge/, JS/, react/, nodejs/, aws/, system-design/, or PRD.md.
---

# Atlas Content Author — How to Write for This Book

This repo is one candidate's **6-month interview readiness book**. Read
`profile/resume-profile.json` and `.ai/SPEC.md` (chapter map) before writing.
The owner reads the PDF only — so every chapter must be clear enough to learn
from, short enough to revise from, and visual enough to recall in an interview.

---

## 1. Who you are writing for (non-negotiable)

- **Reader:** the owner — 13 YOE Staff Full Stack & AI Engineer, JS/TS-first,
  preparing for Lead / Architect / Associate Director (Agentic AI) roles.
- **Target market:** NOT FAANG/MAANG. Target is **Indian service companies,
  digital-engineering mid-size firms, mid-size product companies, GCCs, and
  AI consultancies** — in **India first**, then **Dubai/UAE, Europe, USA**.
  Example names are in `profile/resume-profile.json → candidate.targetCompanies`.
- **Focus order (weight of pages):**
  1. **Applied AI — ~40%**: **AI agents & multi-agent systems are the sharpest,
     deepest part** (see Section 3a), then RAG, LLM basics, MCP/A2A, evals,
     observability, guardrails, access control, BFSI agentic use cases.
  2. **Microservices, backend, data & cloud — ~30%**: microservices concepts and
     patterns (an Indian favourite round — cover basic to advanced questions), Node.js, Postgres/Mongo/Redis/RabbitMQ (+ Kafka
     comparison), AWS, Kubernetes, security.
  3. **Frontend — ~15%**: JS core, React, Next.js, MFE, performance, security.
  4. **Leadership, behavioural, how-to-answer — ~15%**.
- **Profile tech first, JD extras second.** Always explain using the owner's
  own stack (JS/TS, Node.js, `@langchain/langgraph`, `@anthropic-ai/sdk`,
  `openai`, `ai`, `zod`, pgvector, BullMQ, AWS/EKS). JD-only extras (Python,
  CrewAI, Microsoft Agent Framework/AutoGen, RPA, Azure/GCP) go in a short
  **"Bridge"** box *after* the profile-based answer — never lead with them.

## 2. Writing style

**Readable in one go.** The owner should understand a concept on the first read,
without re-reading or googling. Write the way a senior Indian engineer explains
things to a colleague over chai — natural, warm, conversational, confident:
"The idea is simple…", "Think of it like…", "So what goes wrong?", "In short…".
Not stiff textbook language, not marketing language, not a wall of jargon.
- One idea per paragraph; paragraphs ≤ 3 lines. Build from simple → detailed.
- Use "you" and "we"; answer scripts in first person ("In my project, I …").
- Prefer common words: "use" not "leverage", "pick" not "elect", "fast" not
  "performant". Expand an acronym the first time (e.g. "RRF — Reciprocal Rank Fusion").
- Every concept must answer three things in order: what is it, why do we need
  it, how does it work — before any production detail.
- Must-know first: mark the concepts/questions the owner must not skip with
  `★★★ Must-know`; the chapter's "Read first" line lists them.

- **Plain Indian engineering English.** Short sentences. No buzzword chains.
  If a term is needed, define it in one line the first time.
- **Explain like a senior teaching a smart junior**: analogy first, then mechanism,
  then the production detail. Analogies should be everyday Indian/real-world
  (UPI payment, Swiggy order, bank KYC desk, railway reservation, Zomato rush).
- **Precise and focused — the owner's time is precious.** Every line must help
  answer an interview question or understand a concept that interviewers test.
  Cut: history lessons, deep internals nobody asks about, repeated points, long
  intros, "nice to know" tangents, and fun facts longer than 2 lines. When in
  doubt, cut it. (Old-version content is kept only if it is interview-relevant.)
- **Concise > complete.** Target 25–60 lines per concept. No intro fluff, no
  "In today's world…", no repeated content across chapters (link instead:
  "See Ch. *RAG* → Q4").
- **Precise.** Numbers, defaults, and names must be correct. Mark anything
  uncertain or fast-changing with *(as of <month year>)*. Never invent
  benchmark numbers, company-specific claims, or quotes.
- **Visual + use case + example, always.** Every concept gets **at least one**
  mermaid picture, and **as many architecture-block and flow diagrams as the
  topic needs** to be understood without re-reading — e.g. a block diagram of the
  components *and* a flow of one request through them. Plus a **real use case**
  and a **small worked example**. System designs get at least **two** diagrams
  (architecture + request flow). A comparison gets a table, not prose.
- **Never boring — make it engaging.** The owner should *enjoy* reading this.
  Sprinkle, across every chapter (not just AI):
  - `> **Fun fact:** …` — a short, true, surprising detail (history, a famous
    outage, a number that sticks). Must be accurate and verifiable; if unsure, skip it.
  - `> **Real interview moment:** …` — how this question actually shows up in
    Indian / Dubai / EU / US loops, as candidates report it (Glassdoor,
    AmbitionBox, LeetCode Discuss), and the follow-up that usually comes next.
    Paraphrase; never invent a company-specific quote.
  - **Every example is a real use case** — something that actually happens in
    banking, fintech, e-commerce or SaaS — and, wherever possible, tied to the
    owner's own work so it is easy to relate to. No toy "foo/bar" examples.
  - **Real use cases from the owner's resume and skills** (ADEPT, Alkami SDK/K8s,
    Fuel-ix, TELUS translation, Cvent) — "this is exactly what you built".
  - Small stories ("Picture a Diwali sale at 12:00 AM…") beat abstract prose.
  Aim for 1 fun fact and 1 real interview moment every 2–3 concepts.
- **Very easy English.** Write so any Indian engineer understands it on the
  first read — simple words, short sentences, Indian everyday examples. If a
  sentence needs to be read twice, rewrite it.

## 3. Mandatory chapter template — Concepts first, then Questions

Every chapter has **two halves**. Part A teaches the concepts so the owner truly
understands them (not mugging up). Part B is the interview drill, which links back
to Part A instead of repeating it.

````markdown
# <Chapter title in plain words>

> **Tracking:** (auto-filled by `make sync` — leave the line if present)

**Why this chapter matters:** 2 lines — where this shows up in Indian / Dubai /
EU / US loops and for which roles.

**Read first (must-know):** C1, C2, Q1, Q3 · **Skip if short on time:** Q9, Q10

---

# Part A — Concepts in plain English

## C1. <Concept name>

**What it is:** 1–2 lines, zero jargon. Define any term the first time.

**Why it exists:** the problem it solves — "without this, X breaks because Y".

**Picture it:** a 2–3 line everyday Indian analogy (UPI payment, Swiggy order,
bank KYC desk, railway Tatkal rush, kirana shop ledger, Ola dispatch).

```mermaid
flowchart LR
  A["Step 1"] --> B["Step 2"] --> C["Result"]
```

**How it works:** 3–6 bullets — mechanism → production detail → tradeoff.

**Real use case:** where it is used in production (banking / fintech / e-commerce
/ SaaS), 2–3 lines with a concrete scenario.

**Example:** a small worked example — numbers traced step by step, a request
traced through the system, or ≤ 20 lines of JS/TS.

**From my projects:** 1–2 lines tying it to an anchor project in
`profile/resume-profile.json` (ADEPT, Alkami SDK K8s, Fuel-ix, TELUS translation,
Cvent). Use only facts in the profile; never invent metrics.

(Optional) **Bridge (JD extras):** 2–4 lines — Python / CrewAI / Azure equivalent.

---

# Part B — Interview questions

## Q1. <Question exactly as an interviewer would ask it>
`★★★ Must-know` · `Asked ~80/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**Concept:** see C1 (and C3).

**In one line:** the answer in ≤ 25 words.

**Say it in the interview (60–90 sec):**
> A spoken, first-person answer the owner can rehearse aloud — structure:
> definition → how → tradeoff → "in my project …".

**Follow-up traps:**
- *"trap question"* → one-line answer.
- *"trap question"* → one-line answer.

(Add a diagram to a question whenever it makes the answer easier to picture; otherwise point to Part A's.)

---

# Grill drill — how interviewers go deep

### Grill: <topic>
1. **Q:** opening question → **A:** one line.
2. **Q:** "Why?" / "How exactly?" → **A:** one line.
3. **Q:** "What breaks at 10x?" → **A:** one line.
4. **Q:** "What if X fails mid-way?" → **A:** one line.
5. **Q:** "How would you prove it works / measure it?" → **A:** one line.

---
## Quick revision (end of chapter)
| Question | One-line answer | ★ | Asked (est.) |
````

**Grill rule:** every chapter ends with **2–4 grill drills** — chains of 4–6
escalating follow-ups exactly the way a senior interviewer drills down to test real
understanding (basic → why → scale → failure → measure/trade-off), each with a
one-line answer. AI agents, RAG and microservices chapters get 4.

**Keep what was there (no content loss):** when rewriting a chapter, compare with
its previous version (`git show HEAD:<path>`). Every question, fact, number, example,
trap or diagram from the old version must survive — merged into the new template,
moved to the chapter that now owns the topic (link it), or explicitly dropped only
if it was wrong (then fix it). The owner relies on the old PDF content still being there.

**Coverage rule:** a chapter's Part B must list **every** interview question that
is commonly asked on that topic in 2024–26 Indian loops (service, mid-size
product, GCC, AI-consulting) — including basic ones like "what is a microservice"
— not only the "staff-level" ones. Basic questions get a short answer; senior
ones get the full script.

## 3a. AI agents — the sharpest part of the book

AI agents and multi-agent systems are the owner's headline skill (ADEPT) and the
reference JD's core. Agent chapters must be **deeper and sharper than any other
chapter**. Every agent chapter must cover, with a diagram each:

- **What an agent is** vs a chatbot vs a workflow vs RPA (decision table).
- **The agent loop**: perceive → reason/plan → act (tool call) → observe → repeat →
  stop. Where it can fail at each step.
- **Reasoning patterns**: ReAct, plan-and-execute, reflection/self-critique,
  router, tool-use with structured output.
- **Tools / function calling**: schema design, validation (Zod), idempotent writes,
  error messages that let the model self-correct.
- **Memory**: short-term (state/thread), long-term (vector/profile store),
  episodic; checkpointing and resume.
- **State machines / graphs** (LangGraph.js: state, nodes, edges, conditional
  edges, reducers, checkpointer, interrupt for HITL).
- **Multi-agent patterns**: supervisor, hierarchical, sequential pipeline,
  parallel fan-out/fan-in, handoff/swarm, debate/critic — when each fits and
  when a single agent is better.
- **Protocols**: MCP (host/client/server, tools/resources/prompts, transports,
  auth) and A2A (agent card, task lifecycle, streaming), MCP vs A2A.
- **Control & safety**: budgets (steps, tokens, time, money), loop detection,
  HITL approval gates, least-privilege tool access, agent identity, prompt-injection
  defence, sandboxing, audit trail.
- **Evaluation & observability**: task success rate, tool-call accuracy,
  trajectory eval, cost/latency per task, traces per step (OTel GenAI conventions,
  LangSmith/Langfuse).
- **Production failure stories** and how to answer them.
- **Framework landscape** (as of the edition date): LangGraph, CrewAI, Microsoft
  Agent Framework (successor of AutoGen + Semantic Kernel), OpenAI Agents SDK,
  Vercel AI SDK, Google ADK, AWS Bedrock AgentCore, Azure AI Foundry Agent Service
  — what each is good for, in a table.

Rules for the label line on **every** question:
- **Stars:** `★★★ Must-know` (asked in most loops — study first) ·
  `★★☆ Should-know` (separates senior from lead) · `★☆☆ Good-to-know`
  (only if JD mentions it).
- **Ask frequency:** `Asked ~NN/100 (est.)` — an *estimate* from 2024–2026
  public interview reports (Glassdoor, AmbitionBox, LeetCode Discuss, Reddit,
  prep guides) for 10–15 YOE lead/architect roles. Always keep the `(est.)`
  suffix; it is a study-priority signal, not measured data.
- **Where asked:** India company types first (`Service`, `GCC`, `Mid-product`,
  `AI-consult`), then regions (`Dubai`, `EU`, `US`) if relevant.

## 3b. Active learning — the book makes the reader think (owner's request, 2026-12-21)

The owner learns by doing, not by reading plain English. Every chapter with concepts
adds this layer (exact prefixes — the build styles and relocates them):

| Markup (blockquote) | Where | What to write |
|---|---|---|
| `> **Think first:** …` | Right under the label line of every ★★★ `## C…`, before "What it is" | One real-life question the reader answers *before* reading ("Your agent called the same tool 9 times. What would you add?"). No answer here — the concept text is the answer. |
| `> **Quick check:**` + numbered lines | End of every ★★★ concept | 2–3 short questions: one recall, one "true or false — why?", one apply-to-a-scenario. Keep each ≤ 1 line. |
| `> **Answers:** 1. … 2. … 3. …` | Immediately after the Quick check / Predict / Spot the bug it answers | Short answers, ≤ 2 lines total. Print moves them to an **answer key at the end of the chapter**; HTML hides them behind "Show answers". |
| `> **Predict the output:**` or `> **Spot the bug:**` + a code block | Code-heavy concepts (JS, Node, React, SQL, agents code) — 2–4 per such chapter | Small snippet (≤ 10 lines); then an `> **Answers:**` block. |
| `> **Draw from memory:** …` | Once per chapter, near the end of Part A | Name the chapter's architecture picture and list 4–6 boxes the drawing must have; say which diagram to check against. |

- Interview questions need no extra markup: the HTML **Practice mode** blurs every
  "Say it" answer until clicked, and the print tells the reader to answer aloud first.
- ★★☆/★☆☆ concepts: Think first / Quick check optional (Edition 2 brief asks for them on every concept).
- Questions must be answerable from the chapter; never trick questions; easy English.
- Answers must be correct and consistent with the chapter text.

## 4. Diagrams (mermaid, must render in headless Chrome)

- Use `flowchart LR/TD`, `sequenceDiagram`, or `stateDiagram-v2`.
- **Quote every label** that has spaces or symbols: `A["Vector DB (pgvector)"]`.
- No HTML tags, no `<br/>`, no emojis, no `&`-entities inside labels.
- Keep ≤ 12 nodes; split into two diagrams if bigger.
- A straight chain of ≤ 5 boxes uses `flowchart LR` (a tall TD chain wastes half a page).
- The build fits every diagram to the A4 text width (≈180 mm × 66 mm): it renders each
  flowchart both ways (TD and LR) and keeps the one that is shorter and/or has bigger text.
  So write the direction that reads best; don't fight the layout. PDF diagrams are vector
  (zoom stays sharp); in the HTML edition click a diagram → wheel or +/- to zoom, drag to pan.
- Use `subgraph` for trust boundaries (VPC, tenant, bank network).
- **Architecture block diagram is mandatory in every chapter.** Near the top
  (in "Read first" or C1), draw one `flowchart` showing the big blocks of the
  topic and how they connect: e.g. client → gateway → services → DB/queue for
  microservices; user → orchestrator → tools/RAG/memory → guardrails for agents;
  browser → CDN → Next.js server → API for frontend. Every system design adds a
  request-flow `sequenceDiagram` too. Keep it **focused**: only boxes that the
  answer needs, ≤ 12 nodes, labels say what the box *does* ("Retriever: top-k
  chunks"), not just a product name.

## 4b. Priority — so a skim catches the important questions

The label line under each `## Q…` heading drives the skim path; the build reads it:
| Label | Build shows | Meaning |
|---|---|---|
| `★★★ Must-know` + `Asked ~80/100` or more | red **TOP ~NN/100** badge + thick red bar | very common — read even on the last day |
| `★★★ Must-know` + below 80 | amber **MUST** badge + bar | must answer well |
| `★★☆` / `★☆☆` | plain heading | read if time allows |
- **Recency tag:** add `` · `Trend: rising → HOT 2027` `` at the end of the label line
  for questions that grew fastest in 2025–26 loops and will be even more common in 2027 (the owner interviews in 2027) (agents,
  MCP/A2A, multi-agent, RAG evals, LLM security/guardrails, LLMOps, AI coding
  assistants, React 19/RSC/Next.js caching, AI-in-BFSI regulation). The build shows a
  blue **HOT 2027** badge and the question bank lists them in their own section.
  Evergreen questions (event loop, closures, saga, indexes) never get it.
- So the label line must be **exactly** on the line right after the heading,
  format `` `★★★ Must-know` · `Asked ~NN/100 (est.)` · `India: …` · `Also: …` ``.
- Be honest with the number: only the truly common questions get ≥ 80.
  Aim for roughly 1–4 TOP questions per chapter, never all of them.
- Order Part B so TOP questions come first, then MUST, then the rest.
- The Contents shows "N TOP · N MUST" per chapter; the Topic Index marks
  TOP entries with ★ in bold.
- **Contents is a complete tree (Edition 2):** volume part → chapter → in-chapter
  `# Part A/B/C/D` and `# Grill drills` → every `## C…` / `## Q…` / `## S…`, each with
  its real page number and a clickable link. So: start in-chapter sections with
  `# Part X — …`, and keep `## C…`/`## Q…` titles short (they are cut at ~95 chars).

## 4c. Interactive guide (PDF + HTML)

- PDF: Topic Map, Contents, Index rows, the "Map · Contents · Index" row on
  every chapter and every `.md` link to another book chapter are **clickable**.
  So link to other chapters with relative `.md` links, not "see chapter X" text.
- HTML (`book/FullStack-AI-Architect-Atlas.html`, all four volumes): sidebar,
  search (`/`), **All / MUST + TOP / TOP only** filter, click a diagram to zoom.
  Screen-only — never changes the printed layout.

## 4a. A4 print-ready (the owner prints the book)

The PDF must print cleanly on **A4 paper** (home/office printer, often black & white):
- `build-textbook.mjs` owns layout: `@page { size: A4; margin: 14mm 12mm }`, body
  ≥ 10.5pt, page numbers in the footer, no content in the outer 5mm.
- **Write for the page width (~186 mm):** tables ≤ 5 columns with short cells;
  code lines ≤ 90 characters; mermaid ≤ 12 nodes and prefer `flowchart TD` for
  long chains (LR chains wider than ~6 boxes shrink to unreadable text).
- Never rely on colour alone — badges carry text (`NEW`, `UPDATED`, `OUTDATED`) and
  diagrams use labels, so a grayscale print still reads correctly.
- No external images or links that matter only on screen; everything needed to
  understand a concept must be printed on the page.
- After `make pdf` (or `make vol N=1`), open `book/Vol1-…` to `Vol4-…pdf` and spot-check
  that no table, diagram, or code block is cut at the right edge.

- **Spiral binding:** pages alternate an inner (binding) margin of ~16 mm and an
  outer margin of ~10 mm (`@page :left/:right`), so text never disappears into
  the spiral and there is no wasted padding.
- **Navigation:** the build adds a topic map, a complete contents tree with real page
  numbers (chapter → part → every concept and question), and a back-of-book topic index (built from every `## C…` / `## Q…`
  heading). So keep headings short and specific — they become index entries.

## 4d. Edition 2 — four printed volumes (~250–320 pages each) and one full HTML

> Decision: `.ai/decisions/2026-12-22-three-volume-deep-rewrite.md`. Chapter standard (wins over
> §2–§3 where they differ): `.ai/decisions/chapter-rewrite-brief.md`.

- **Vol 1** `book/Vol1-JavaScript-Coding-and-Node.pdf` · **Vol 2** `book/Vol2-React-and-Frontend.pdf`
  · **Vol 3** `book/Vol3-System-Design-and-Architecture.pdf` · **Vol 4** `book/Vol4-Applied-AI-and-Agents.pdf` — volumes and chapter order live in `VOLUMES`
  in `scripts/book-parts.mjs`. Target ~250–300 A4 pages each (owner: depth first; Vol 1 was split in two on 2026-12-22 instead of cutting answers).
- **Every printed question prints in full — never a one-liner.** ★★★ and ★★☆ print; ★☆☆ questions
  are listed by title at chapter end and answered in the HTML edition. Max 2 grill drills per
  chapter in print; Quick revision tables are HTML-only.
- **Full HTML edition** (`book/FullStack-AI-Architect-Atlas.html`): all volumes, every answer.
- Links to a chapter in another volume print as "Vol N".
- If a volume grows past ~320 pages: drop the least-asked ★★☆ questions to ★☆☆ or mark a
  low-priority chapter `print: false`. Never shorten an answer and never cut TOP/HOT content.
- Build one volume while writing: `make vol N=1`.
- **Chapter map (Edition 2):**
  - Vol 1: JS Core (Part C coding Q18–Q45) · **Coding rounds 1 & 2 (JS + DSA)** · Node.js.
  - Vol 2: React Core (Part C Q29–Q43) · Next.js & MFE · Frontend architecture · **React machine-coding
    questions** (Q1–Q29; old "Drill 1–10" renamed — Q6 typeahead, Q24 streaming chat, Q28 MFE
    error boundary). Node.js (Vol 1) has Part C coding Q23–Q39 and Part D backend scenarios Q40–Q59.
  - Vol 3: system-design framework · **Architecture styles & design patterns** (home of SOLID
    and GoF patterns) · **Distributed building blocks** (consistent hashing, IDs, leader election,
    quorum, SLO, Bloom filter) · **Most-asked system design questions** · microservices · DB ·
    AWS · K8s · designs · STAR.
  - Vol 4: Applied AI & Agents (unchanged order).
- Teaching companion for any concept: the Gemini Gem prompt in `.ai/gemini-gem-instructions.md`
  (visual-first, product-manager lens, summary card).

## 5. Edition change-marking (owner downloads/prints the books)

The current book is **Edition 1 (baseline)**. After a baseline is printed,
never silently rewrite printed text. Instead:

| Change | How to mark it in markdown | PDF renders as |
|---|---|---|
| New question/section | Append at the **end of the chapter** under `## Added in vX.Y.Z (YYYY-MM-DD)`, or add `[NEW vX.Y.Z]` at the end of the new heading | green **NEW** badge |
| Corrected text | Keep old text as `~~old text~~` then `[UPDATED vX.Y.Z]` + new text | red strike-through + amber **UPDATED** badge |
| Outdated/removed | Wrap in `~~…~~` and add `[OUTDATED vX.Y.Z]` — do not delete | red strike-through + grey **OUTDATED** badge |

- Every marked change must also get a row in `staff-architect-forge/00-edition-notes.md`
  (version, date, chapter, what changed) so the owner can re-print only those pages.
- Only the owner can declare a new clean edition (markers removed). Never do it unasked.

## 6. Registering files (keep the repo consistent)

1. New study file → add to its folder `README.md`, root `README.md`,
   `TRACKED_FILES` in `scripts/sync-profile-and-tags.mjs`.
2. Add to `PARTS` in `scripts/book-parts.mjs` **only** if it is a
   must-read concept/question/design chapter for the book. Raw `.js/.ts/.py`
   drills stay in `npm test`, not the PDF.
3. Runnable drills: zero-dependency, `node:assert` self-tests after a
   `// Self-Tests` comment, wired into `package.json`.
4. Verify: `make sync && make test && make pdf`. Mermaid errors show as
   "Syntax error" boxes in the PDF — open `book/*.html` to check.

## 7. Review checklist before you finish

- [ ] Profile stack explained first; JD extras only in **Bridge** boxes.
- [ ] Every question has stars + `Asked ~NN/100 (est.)` + where-asked line.
- [ ] Part A concepts each have: what, why, analogy, diagram, real use case, example.
- [ ] Part B lists every commonly asked question on the topic (basic → senior).
- [ ] Agent chapters meet every bullet of Section 3a.
- [ ] Chapter has a focused architecture block diagram near the top; system designs also have a request-flow diagram.
- [ ] Label line right under every `## Q…`; TOP (≥ 80) used honestly and TOP questions come first.
- [ ] Cross-chapter references are relative `.md` links (they become clickable).
- [ ] Active-learning layer (§3b): Think first + Quick check + Answers on every ★★★ concept; one Draw from memory; Predict/Spot the bug in code chapters.
- [ ] 2–4 grill drills at the end of the chapter.
- [ ] Fun facts + real interview moments present; examples are real, profile-relatable use cases.
- [ ] Nothing from the previous version (`git show HEAD:<path>`) was lost.
- [ ] Each answer has a "Say it in the interview" script.
- [ ] No content duplicated from another chapter (link instead).
- [ ] Fast-changing facts carry *(as of <month year>)*.
- [ ] Printed-edition changes are marked (Section 5) and logged in edition notes.
