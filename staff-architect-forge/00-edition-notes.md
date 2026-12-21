# How to Use This Book, Legend & Edition Notes

> **Tracking:** `Version: v2.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`

This book is your one place for interview preparation over the next 6 months.
Read it, scribble on it, revise from it. Everything here is written for **your**
profile and for the companies you are targeting — Indian service companies,
mid-size digital-engineering firms, AI consultancies, GCCs and mid-size product
companies, plus Dubai, Europe and US roles. Not FAANG.

---

## 1. How to read this book

```mermaid
flowchart TD
  A["Part 0: Must-Know First"] --> B["Part II: Applied AI - go deepest here"]
  B --> C["Part III: Microservices, Backend, Cloud"]
  C --> D["Part V: System Design"]
  D --> E["Part IV: Frontend"]
  E --> F["Part VI: STAR, Question Bank, Final Checklist"]
  A -. "keep handy" .-> G["Part I: Rounds and How to Answer"]
```

- **Day 1:** read *Must-Know First* end to end. It tells you what you cannot skip.
- **Then follow the 6-month plan.** It tells you which chapter to read each week.
- **Inside a chapter:** first read **Part A — Concepts** (understand it), then
  **Part B — Interview questions** (practise saying it). Never mug up Part B
  without Part A.
- **Say the answers aloud.** Every question has a *"Say it in the interview"*
  script. Speak it, then say it again in your own words.
- **Last 2 weeks:** use the Master Question Bank and the Final Checklist.

## 2. Legend — what the labels mean

| Label | Meaning | What you do |
|---|---|---|
| `★★★ Must-know` | Comes up in most interviews for your target roles | Study first, revise weekly |
| `★★☆ Should-know` | Separates a senior from a lead/architect | Study after all ★★★ |
| `★☆☆ Good-to-know` | Only if the JD mentions it | Skim |
| `Asked ~NN/100 (est.)` | Out of ~100 interviews for 10–15 YOE lead/architect roles, roughly how many ask this | Higher number = higher priority |
| `India: Service · GCC · Mid-product · AI-consult` | Indian company types where this is common | Match to the company you are interviewing with |
| `Also: Dubai · EU · US` | Also common in these regions | Same |

**Skim path — when time is short.** The PDF marks the most important questions for you:

| You see | It means | Read it when |
|---|---|---|
| Red **TOP ~NN/100** badge + thick red bar | ★★★ and asked in about 80 or more of 100 interviews | Always — even the night before |
| Amber **MUST** badge + bar | Other ★★★ questions | Every revision cycle |
| Plain heading | ★★☆ / ★☆☆ | When you have time |
| Blue dashed **HOT 2027** badge | Grew fastest in 2025–26 interviews; expected even more in 2027 | Shows the panel you are current — don't skip |

In Contents, each chapter shows "N TOP · N MUST". In the Topic Index, TOP
entries have a **★**. In the HTML copy, press **TOP only** to see just those.

**Everything is clickable:** in the PDF, tap any Topic Map row, Contents row or
Index entry to jump to that page; every chapter has a *Map · Contents · Index*
row at the top to jump back. The HTML copy (`book/FullStack-AI-Architect-Atlas.html`)
adds search (press `/`), a chapter sidebar, the TOP filter and click-to-zoom diagrams.

**Learn by doing — the interactive boxes:**

| Box | What you do |
|---|---|
| Amber **? Think first** | Before reading the concept, answer it in your head or on paper. Then read and compare. |
| Green **Quick check** / **Predict the output** / **Spot the bug** | Answer without looking back. Check with the **answer key at the end of the chapter** (HTML: "Show answers"). |
| Dashed **Draw from memory** | Close the book, draw the picture, then tick each box it must have. |
| Blue **Say it in the interview** | Cover it, say your answer aloud in 60–90 s, then read. (HTML: **Practice mode** blurs it until you tap.) |

Score yourself per chapter: all Quick checks right → move on; 2+ wrong → re-read those concepts tomorrow.

**Two editions.** The printed book is the *core* edition (about 250 pages): every
concept and every important answer in full; less-asked questions print as one line.
The HTML edition has every chapter and every answer, so nothing is lost.

**About "Asked ~NN/100 (est.)":** these numbers are **estimates** built from
2024–2026 public interview reports (Glassdoor, AmbitionBox, LeetCode Discuss,
Reddit, prep guides). They are a study-priority signal, not measured data.

**Chapter sections you will see again and again:**

| Section | What it gives you |
|---|---|
| *What it is / Why it exists* | The concept in plain words, and the problem it solves |
| *Picture it* | An everyday Indian analogy so it sticks |
| Diagram | The flow or the architecture in one picture |
| *Real use case / Example* | Where it is used, and a small worked example |
| *From my projects* | How to connect it to your ADEPT, Alkami, Fuel-ix, TELUS work |
| *Say it in the interview* | A 60–90 second spoken answer |
| *Follow-up traps* | What the interviewer asks next, and a one-line answer |
| *Bridge* | How to answer JD extras you have not used (Python, CrewAI, Azure, RPA) |

## 3. Edition markers — how updates appear after you print

You will print this book. So after this edition, the content is **never silently
rewritten**. Any change is visible on the page:

| You see | It means |
|---|---|
| <span class="badge badge-new">NEW v2.1.0</span> | New question or section added in that version |
| ~~old text~~ <span class="badge badge-updated">UPDATED v2.1.0</span> | Old text struck out in red, corrected text right after |
| ~~old text~~ <span class="badge badge-outdated">OUTDATED v2.1.0</span> | No longer true or no longer asked — ignore it |
| `## Added in v2.1.0 (date)` at the end of a chapter | A block of new material for that chapter |

Every change is also listed in the change log below, with the chapter, so you
only need to re-print the pages that changed.

## 4. Change log

| Version | Date | Chapter | What changed |
|---|---|---|---|
| v2.0.0 | 2026-12-21 | All | **Edition 1 baseline.** Full rewrite: concepts-first template, AI agents and multi-agent chapters, RAG, LLMOps, BFSI agentic AI, microservices chapter, 6-month plan, topic map, page-numbered contents and topic index, A4 spiral-binding layout. |

*(New rows are added here for every later change.)*

## 5. Facts that change fast — re-check before each interview season

AI tooling moves quickly. These facts were checked in December 2026:

- LangGraph and LangChain reached 1.0 in October 2025.
- Microsoft Agent Framework 1.0 (April 2026) replaced AutoGen and Semantic Kernel,
  which are now in maintenance mode.
- A2A (Agent2Agent) is a Linux Foundation project with a stable v1.0 spec.
- MCP's 2025-11-25 spec added tasks and URL-mode elicitation; the old HTTP+SSE
  transport gave way to Streamable HTTP.
- RBI's FREE-AI committee report (August 2025): 7 sutras, 6 pillars,
  26 recommendations.
- EU AI Act: credit scoring is high-risk; the AI Omnibus (Regulation (EU)
  2026/1744, in force 27 July 2026) moves those duties to 2 December 2027.
- US model risk: SR 11-7 was replaced by revised interagency guidance (Fed SR 26-2,
  17 April 2026), which leaves generative and agentic AI out of scope for now.
- UAE: the central bank (CBUAE) issued an AI guidance note in February 2026.
- India: DPDP Rules notified November 2025; core duties apply from about May 2027.
