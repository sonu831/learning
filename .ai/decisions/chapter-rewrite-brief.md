# Chapter rewrite brief — Edition 2 (four volumes)

> Shared brief for every chapter rewrite (human or AI agent). Plan of record:
> [2026-12-22-three-volume-deep-rewrite.md](2026-12-22-three-volume-deep-rewrite.md) — read §0, §2, §2b, §3
> and **Appendix A** (the audit row for your chapter: thin spots, cuts, additions, duplication homes).
> House style: `.agents/skills/atlas-content-author/SKILL.md` — where it conflicts with this brief, this brief wins.

## Reader

A 13-YOE Staff Full Stack & AI engineer (JS/TS first) preparing for Lead / Architect / AI Lead
interviews at Indian service companies, mid-size product firms, GCCs, AI consultancies (India first,
then Dubai/EU/US). Wants to **truly understand** each concept — visually first — in very simple Indian
engineering English, then answer it in an interview. Is also learning to think like a technical
product manager (product use case → business result).

## Golden rules

1. **Picture first, words second.** Each concept opens with a diagram. Minimum per concept:
   1 architecture/block diagram + 1 flow or sequence diagram; anything that moves over time
   (event loop, render, retries, saga, agent loop) also gets a **step-by-step state table**.
2. **Depth over breadth.** 6–8 concepts per chapter; merge overlaps; cut trivia (see audit).
3. **Every printed question gets a full, detailed answer — never a one-liner.**
4. **Code is always explained:** every code block (≤ ~30 lines) is followed by
   "**What this code does, line by line:**" (numbered: what AND why).
5. **Real numbers:** worked examples trace real values (ms, req/s, rows, tokens, ₹ cost).
6. **No content loss:** every question from the old version survives (merged/renumbered is fine —
   check `git show HEAD:<path> | grep '^## Q'`). Wrong facts get fixed, not kept.
7. **Clean Edition 2:** do NOT add NEW / UPDATED / strike-through markers.

## NO ONE-LINERS — anywhere (owner rule, 2026-12-22)

The owner reads the PDF to **understand**, not to memorise. A bare one-line answer is a defect.

- **Concepts:** every concept explains *what → why → how it works step by step → example*. Each
  "How it works" step is a full sentence or two, never a 3-word bullet. Minimum ~1.5 printed pages
  per must-know concept.
- **Questions:** every answer has the full block (testing → detailed explanation → worked example →
  traps with reasons → Say it). The "Detailed explanation" is at least ~150 words for ★★★.
- **Traps / follow-ups:** each trap = the wrong idea + *why* it is wrong + the right idea (2–3 sentences).
- **Quick check answers:** each answer = the answer + *one sentence of why*.
- **Grill drills:** each answer is 2–4 sentences: the answer, the reason, and an example or number.
- **Tables:** a table cell may be short, but the table must be followed by a paragraph explaining how
  to read it and the key takeaway.
- **Cheat sheet:** the only place short lines are allowed — and each fact still links to the concept
  or question number that explains it.
- If you find yourself writing "→" followed by 5 words as an answer, expand it.

## Chapter structure

```
> **Tracking:** … (keep the existing line as-is)

# <Title>

**Why this chapter matters:** 2 lines.
**In this chapter you will learn:** 5 bullets.
(mermaid mindmap or flowchart of the chapter's concepts)
**If you have 30 minutes, read:** C1, C3, Q2, Q5 …

# Part A — Concepts
# Part B — Interview questions
# Part C — Interview coding / design / scenario questions   (where the chapter has them)
# Grill drills          (max 3 chains)
## Cheat sheet          (key diagram + 10 one-line facts + top 5 questions)
## Revision ladder      (Day 1 / Day 3 / Day 7 lists of C/Q numbers)
```

### Concept block (Part A), in order

```
## C<n>. <Title>
`★★★ Must-know`                       (only if must-know)
> **Think first:** one question.
> **30-second version:** 3 lines — what, why, the one thing to remember.

**What it is** / **Why it exists** — short plain paragraphs ("Without this, X breaks because Y").
**Picture it:** Indian everyday analogy + a 2-column table "analogy part → real part".
(mermaid architecture/block diagram)   then  *What to notice:* one line
(mermaid flowchart or sequenceDiagram, numbered steps)  then one line per step
**Watch it move:** state table (when it has moving state)
**Worked example:** real values traced step by step.
**Code walkthrough:** ≤30 lines JS/Node (or React) + "What this code does, line by line:"
**Real use cases:** 2 production stories (banking / fintech / e-commerce / SaaS / AI).
**Product & business lens:** 3 bullets — product feature that needs it (real Indian product
  where possible: UPI, Swiggy, IRCTC, Zerodha, bank KYC/loan app, Flipkart sale) · business
  result / metric it moves · cost of getting it wrong.
**Where it breaks:** 2–3 failure modes → how to detect → fix.
> **Quick check:**
> 1. …
> 2. …
> 3. …

> **Answers:** 1. … 2. … 3. …

> **Predict the output:** / **Spot the bug:**  (code-heavy concepts; followed by > **Answers:**)
> **Explain it back:** fill-in-the-blank sentence (followed by > **Answers:**)
```

### Question block (Part B / C)

```
## Q<n>. <Question exactly as an interviewer asks it>
`★★★ Must-know` · `Asked ~80/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**What the interviewer is testing:** …
**Detailed explanation:** step by step from basics; diagram where it helps (do not just say "see C3").
**Worked example:** traced values or code + line-by-line notes.
**Common wrong answers / traps:** each with why it is wrong.
> **Say it in the interview (60–90 sec):** first person: definition → how → trade-off → "In my project, I …"
```

- The label line must sit **directly under** the heading (the build reads it for TOP/MUST badges and the
  question bank). Keep existing stars and `Asked ~NN/100 (est.)` values unless clearly wrong.
- ★☆☆ questions are not printed (HTML only) — still write them in full.
- **Coding question** (Part C): Problem (input/output) → What is tested → Visual idea (timeline / frames
  diagram) → Approach in plain English → Solution → Line-by-line explanation → Dry run table →
  Edge cases + complexity → Follow-ups & traps → Say it (30 sec).
- **Design question:** requirements table → capacity maths shown → architecture diagram → read + write
  sequence diagrams → data model → deep dives → failure table → trade-off table → whiteboard order →
  product & business lens → Say it in 2 minutes.
- "From my projects": use only facts from `profile/resume-profile.json` (ADEPT, Alkami SDK/K8s,
  Fuel-ix, TELUS translation, Cvent). Never invent metrics.

## Language rules

**The owner says English is not their strong side.** Write so a reader with basic English understands
on the first read:
- Use the simplest common words ("use", "check", "send", "save", "slow", "break"). Avoid idioms and
  fancy phrases ("in a nutshell", "under the hood", "boils down to", "at scale" without explaining).
- One idea per sentence. Most sentences 8–15 words. No long sentences joined with commas or dashes.
- Explain every technical word in brackets the first time, in plain words:
  "idempotent (doing it twice gives the same result as doing it once)".
- Prefer numbered steps over paragraphs when explaining how something works.
- After each hard part, add a one-line **"In simple words:"** summary.
- Keep the technical depth — simple words, not less content.

- Sentences ≤ 20 words where possible; paragraphs ≤ 3 lines; one new term per sentence.
- Define every term once; expand every acronym once.
- Banned: leverage, utilise/utilize, facilitate, robust, seamless, paradigm, synergy.
- `> **Fun fact:**` / `> **Real interview moment:**` ≤ 2 lines, max ~4 per chapter.
- Mark fast-changing facts *(as of <month year>)*. Never invent numbers, quotes or company claims.

## Mermaid safety (the PDF shows "Syntax error" boxes otherwise)

- Use only `flowchart`, `sequenceDiagram`, `mindmap`. Quote every node label: `A["Text"]`.
- No unquoted `( ) ; : { } #` or HTML inside labels; in sequence messages avoid `;` and `#`.
- ≤ ~12 nodes per diagram; split "zoomed out / zoomed in" if bigger.
- mindmap: plain words only, no quotes/brackets/special characters, 2-space indentation.

## Verify before you finish

1. `node scripts/lint-book.mjs` → 0 errors for your file.
2. `npm test` passes.
3. Old questions all present (list merges/renumbering in your report).
4. Do **not** run the full book build when other agents are working in parallel (the coordinator builds).
5. Do **not** commit. Do not edit files other than your assigned chapter(s) (and a runnable drill file
   only if your assignment says so).
6. Report: concept list, question list (old → new numbers), what you cut from print, anything unsure.
7. Use **your own scratch subfolder** (e.g. `<scratchpad>/<chapter-slug>/`) — never shared file names.
8. Keep old `## Q<n>` numbers; add new questions after them. If you rename or renumber, list every
   other chapter that links to the old number so the coordinator can fix the links (and regenerate
   the question bank with `node scripts/build-question-bank.mjs`).

## Page budget (owner, 2026-12-22)

- Target ~250–300 A4 pages per volume (owner accepted extra pages for depth; Vol 1 was split in two rather than cut).
- **Never shorten an answer to save pages.** If a volume is over budget, move the least-asked
  ★★☆ questions to ★☆☆ (HTML only) or mark a low-priority chapter `print: false`.
