# Interview Rounds by Company Type & Region

> **Tracking:** `Version: v2.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`

**Why this chapter matters:** the same skill is tested very differently at a
service company, a GCC and an AI consultancy. Know the loop before you walk in.

**Read first (must-know):** Typical loop, India sections 1–4, AD loop ·
**Skip if short on time:** Europe, USA (read them only when you apply there).

**How to read this:** round structures below are *typical patterns reported in
2024–26 candidate reviews* (Glassdoor, AmbitionBox, LeetCode Discuss, company
career pages). They vary by team, level and account. Treat them as a map, not a
promise — and always ask the recruiter "what are the rounds?" on the first call.

---

## The typical lead / architect loop (India)

The idea is simple. Almost every loop is some mix of the same six boxes. What
changes is which box is heaviest and who sits in it.

```mermaid
flowchart TD
  A["Recruiter or HR screen"] --> B["Online test or live coding (not always)"]
  B --> C["Tech round 1: stack depth and coding"]
  C --> D["Tech round 2: design or architecture"]
  D --> E["Manager or delivery round"]
  E --> F["Client round (service cos, account hiring)"]
  F --> G["HR: band, CTC, notice"]
  D --> H["AI deep dive (AI consultancies)"]
  H --> E
```

| Company type | Usual rounds | Heaviest round | Common reject reason |
|---|---|---|---|
| Large IT services | 2–3 tech + manager + HR | Resume depth + solutioning | Can't defend resume claims |
| Digital-engineering mid-size | 2–3 tech + manager + HR | Hands-on coding + design | Rusty live coding |
| AI / data consultancy | coding + AI deep dive + fitment + HR | AI technical deep dive | Hand-wavy RAG/agents, no evals |
| GCC | coding + design + HM (often one day) | Coding / DSA basics | Weak basics under time pressure |
| Mid-size product / SaaS | coding + machine coding + HLD + HM | Machine coding / HLD | Over-engineering, no tests |

> **Fun fact:** in a 2013 interview, Google's then HR head Laszlo Bock said
> brainteasers like "how many golf balls fit in a plane?" were "a complete waste
> of time" for predicting performance. Practical rounds are the trend since.

---

## 1. Large IT services (TCS, Infosys, Wipro, HCLTech, Cognizant, Accenture…)

**Typical loop (reported, varies):** 2–3 technical rounds, then managerial and
HR. Reviews often say one round mainly checks "is the resume true?" — so every
line on your CV is a question. Account-specific roles may add a client round.

| Round | What it tests | Typical questions |
|---|---|---|
| Tech 1 | Stack depth on your resume | Event loop, microservices basics, REST vs gRPC |
| Tech 2 | Solutioning / architecture | Legacy modernisation, AWS design, cost, migration plan |
| Manager | Delivery and people | Estimation, team of 8–15, offshore-onsite, escalations |
| Client | Communication, confidence | "Walk us through a design you owned", "how would you start here?" |
| HR | Band fit, CTC, notice | Expected CTC, notice period, location |

**What gets people rejected:** going deep into code but never talking business
impact; no estimation method; salary ask far above the band for the grade.

**How to prepare:** Client chapter (`03-tcs-…`), Microservices, AWS, and the
How-to-answer chapter (client explanation + leadership frameworks).

**How a resume-depth round digs in** — expect three or four levels on one line:

```mermaid
flowchart LR
  A["One line from your resume"] --> B["What did you build?"]
  B --> C["Why this design, not another?"]
  C --> D["What broke in production?"]
  D --> E["What would you change now?"]
```

> **Real interview moment:** candidates often report the panel reading one
> resume line — say "Kubernetes ephemeral environments" — and asking how a
> namespace gets cleaned up. Usual follow-up: "What did it cost per day?"

### Likely opener: "Walk me through your current project's architecture."
`★★★ Must-know` · `Asked ~90/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai`

Use ADEPT or Alkami SDK K8s. Context → one diagram → your decisions → tradeoffs.

---

## 2. Digital-engineering mid-size (EPAM, Nagarro, Thoughtworks, Persistent…)

**Typical loop (reported, varies):** a long hands-on tech round (reports mention
1–1.5 hrs mixing coding, cloud and design), a system design round, a manager or
senior architect round, then HR. Some firms (Thoughtworks-style) run a
**pair-programming / TDD round** and a separate culture round.

| Round | What it tests | Typical questions |
|---|---|---|
| Tech 1 (hands-on) | Can a lead still code? | `promisePool`, `debounce`, LRU cache, SQL query |
| Pairing (some firms) | Clean code, tests, talking while coding | Extend a small codebase with TDD |
| Design | Microservices, cloud, tradeoffs | Rate limiter, notification service, saga |
| Manager / architect | Ownership, mentoring, client sense | Tech debt vs velocity, conflict in team |

**What gets people rejected:** can't write working code live after years of
leading; no tests; weak JS fundamentals (closures, `this`, event loop).

**How to prepare:** `npm run test:month1`, `test:m2-lld`, UI drills, SD 05/08.

> **Real interview moment:** in pairing rounds, candidates report getting a
> small working codebase and being asked to add one feature with tests first.
> The usual follow-up: "Now the requirement changed — what do you refactor?"

### Likely question: "Implement a promise pool with a concurrency limit."
`★★★ Must-know` · `Asked ~75/100 (est.)` · `India: Mid-product · Service · GCC` · `Also: EU · US`

Drill: `promisePool` in `02-month1-core-dsa-and-js/03-js-async-machine-coding.js`.

---

## 3. AI / data consultancies (Fractal, Tiger Analytics, Quantiphi, LatentView…)

**Typical loop (reported, varies):** live coding (often in Python), a deep GenAI
technical round (RAG, prompt engineering, transformer basics, agents and
LangGraph appear in 2025 reviews), a project deep dive, a "fitment" or role-
alignment round, then HR. Lead/AD roles add a client case and delivery round.

| Round | What it tests | Typical questions |
|---|---|---|
| Coding | Practical data/API code | Parse JSON, call an LLM API, chunk text, SQL |
| GenAI deep dive | Real understanding, not buzzwords | Why RAG fails, rerankers, evals, agent loops |
| Project deep dive | Did *you* build it? | Every decision in ADEPT / Fuel-ix, what broke |
| Fitment / client | Business sense | "A bank wants GenAI — where do you start?" |

**What gets people rejected:** no answer when asked "how did you measure it?";
Python gap with no bridge; describing agents without guardrails or cost.

**How to prepare:** all of Part II (AI), `test:m2-ai-js`, `test:m2-py` for the
Python bridge, the AD loop section below.

> **Real interview moment:** AI-consultancy candidates in 2025 reviews mention
> being asked to write a small RAG step live — often in Python — and then "How
> would you know if this answer is wrong?" Have your eval answer ready.

### Likely question: "How do you evaluate a RAG or agent system?"
`★★★ Must-know` · `Asked ~85/100 (est.)` · `India: AI-consult · GCC · Service` · `Also: Dubai · EU · US`

Retrieval metrics separately from answer metrics, golden set in CI, trajectory
eval for agents. See LLMOps chapter.

---

## 4. GCCs (BFSI, fintech and retail capability centres)

**Typical loop (reported, varies):** often a **hiring-drive day** with all rounds
back to back: coding/DSA, sometimes a separate SQL round, design, then hiring
manager. Engineering culture usually mirrors the parent company.

| Round | What it tests | Typical questions |
|---|---|---|
| Coding | Basics under time pressure | Arrays, strings, hash maps, intervals, BFS |
| SQL / data | Practical queries | Second-highest salary, top N per group |
| Design | Scale, security, reliability | Payment ledger, idempotent API, audit logs |
| HM | Ownership, stakeholder handling | Incident you owned, cross-team conflict |

**What gets people rejected:** freezing on a medium array/graph problem; no
security or compliance thinking for banking data; vague "we did" answers.

**How to prepare:** `test:m1-dsa-basic` and ★★★ of `test:m1-dsa-adv`, SQL
drills, SD 06 payment ledger, STAR stories with "I" not "we".

> **Real interview moment:** GCC hiring-drive candidates describe all rounds on
> one day, morning to evening, with results between rounds. Keep energy for the
> last round — it's often the hiring manager, and it decides the level.

### Likely question: "Design an idempotent payment API."
`★★★ Must-know` · `Asked ~80/100 (est.)` · `India: GCC · Mid-product` · `Also: Dubai · EU`

Drill: `IdempotentExecutor` (`test:m2-india`); design: SD 06.

---

## 5. Mid-size product & SaaS (India, also remote for Dubai/EU/US)

**Typical loop (reported, varies):** practical coding, a 60–90 min machine-coding
round, HLD, and a hiring-manager / culture round. Some send a take-home instead
of live machine coding.

| Round | What it tests | Typical questions |
|---|---|---|
| Coding | Practical problem solving | Rate limiter, LRU, event emitter |
| Machine coding | Working, extensible code in 90 min | Splitwise, file explorer, notification service |
| HLD | Product-scale design | Notifications, search autocomplete, webhooks |
| HM | Product sense, ownership | "What would you build first and why?" |

**What gets people rejected:** over-engineering (Kafka + K8s for 100 users), no
working MVP at the 45-minute mark, no tests.

**How to prepare:** `test:m2-lld`, UI drills 1–3, SD 08/09/10.

---

## Dubai / UAE

*Typical, varies — based on 2024–26 job postings and candidate reports.*

- **Who hires:** banks, government-linked entities, consulting and system
  integrators, and regional offices of Indian service firms.
- **Typical loop:** recruiter or agency screen → technical / architecture
  interview → often a **presentation or design task (~60–90 min)** → final
  with a senior leader. Some roles start with an online test.
- **What is valued:** banking / payments domain experience, cloud
  certifications (Azure appears often in postings; AWS is also accepted), and
  **presales skills** — discovery, solution design, demos, proposals.
- **Your angle:** AWS SAA certification + Alkami (serves financial
  institutions) + Fuel-ix enterprise AI. Add an Azure bridge (Azure OpenAI,
  AI Foundry, AKS) — see BFSI Agentic chapter.

> **Fun fact:** the UAE has no personal income tax on salary (as of Dec 2026),
> which is why Dubai offers are compared on the full package — base, housing,
> transport, schooling — not just the headline number.

### Likely question: "Present a solution for our use case in 20 minutes."
`★★☆ Should-know` · `Asked ~55/100 (est.)` · `India: Service · AI-consult` · `Also: Dubai`

Use the presales structure in the Client chapter: problem → options → pick → risks → plan.

---

## Europe

*Typical, varies — based on 2024–26 candidate reports.*

- **Typical loop:** recruiter → **take-home or live pair-programming** → review
  of your take-home (they ask you to extend it live) → system design →
  hiring manager / culture.

```mermaid
flowchart LR
  A["Recruiter call"] --> B["Take-home or pairing"] --> C["Review and extend live"] --> D["System design"] --> E["Manager and culture"]
```
- **What is valued:** code quality, readable tests, small commits, clear
  reasoning. Thoroughness beats speed.
- **Compliance awareness:** GDPR (data minimisation, right to erasure, DPA with
  LLM vendors, EU data residency) and the **EU AI Act** — a risk-based law,
  phased in from 2025 to 2027 (as of Dec 2026). Credit scoring of individuals is
  in its high-risk list, so BFSI agent designs need logging, human oversight and
  documentation.
- **Your angle:** spec-driven development, Zod-validated contracts, OTel traces.

> **Fun fact:** GDPR has applied since 25 May 2018, with fines up to €20 million
> or 4% of global yearly turnover, whichever is higher. That's why EU
> interviewers ask about data the moment you say "we send it to an LLM".

### Likely question: "How would GDPR change your RAG design?"
`★★☆ Should-know` · `Asked ~50/100 (est.)` · `India: GCC (EU parent)` · `Also: EU`

PII scrubbing before indexing, tenant/region-scoped stores, delete-by-user
cascades into vector store and caches, no training on customer data by vendor.

---

## USA (mid-size and remote)

*Typical, varies — based on 2024–26 candidate reports.*

- **Typical loop:** recruiter → practical live coding (realistic problem, not
  puzzle) → system design → behavioural / values → hiring manager.
- **AI take-home:** increasingly common for AI roles — build a small RAG or
  agent in a few hours, with a README on evals, cost and tradeoffs.
- **What is valued:** ownership stories, crisp written communication, async work
  across time zones, product impact.
- **Remote from India:** clarify employer of record vs contractor, overlap hours,
  and payroll currency early — not at the offer stage.

### Likely task: "Build a small RAG / agent service with an eval script."
`★★☆ Should-know` · `Asked ~45/100 (est.)` · `India: AI-consult · Mid-product` · `Also: US · EU`

Reuse your `06-js-applied-ai-rag-agents-drills.js` patterns; ship a README with
metrics, limits and "what I'd do next".

> **Real interview moment:** after a take-home, candidates report a review call
> that opens with "walk us through your tradeoffs", then "what would you do with
> one more week?" Write that answer in the README before they ask.

---

## The AI-consulting / Associate Director loop

This is your reference JD: *Associate Director – Agentic AI Implementation &
Process Automation* at an AI consulting firm serving financial services.

```mermaid
flowchart TD
  A["Recruiter: 8+ yrs, 2+ yrs agentic hands-on"] --> B["Agentic AI technical deep dive"]
  B --> C["Solution case: BFSI process automation"]
  C --> D["Delivery and leadership round"]
  D --> E["Partner or practice head round"]
  E --> F["HR and offer"]
```

| Round | What they probe | Your evidence (profile) | Read |
|---|---|---|---|
| Technical deep dive | Agents, multi-agent, MCP, A2A, RAG | ADEPT multi-agent + RAG triage | Agents, Multi-Agent |
| Solution case | Agent vs RPA, HITL, access control | Zod guardrails, HITL, OTel | BFSI Agentic, LLMOps |
| Delivery / leadership | Team, estimation, governance | Led 8-dev team on Fuel-ix | STAR, Client |
| Partner / practice | Practice building, presales, ROI | Spec-driven dev with Claude/Copilot | BFSI Agentic (AD Qs) |

**JD extras and your bridge:**

| JD asks | You have | Bridge line |
|---|---|---|
| Python | JS/TS + Python drills | "Same patterns; I prototype in Python when the team needs it." |
| CrewAI, AutoGen | LangGraph.js, custom DAG | "Role-based crews vs explicit state graphs — I pick per control need." |
| Azure, GCP | AWS (SAA-C03) | "Service mapping is direct: Bedrock ↔ Azure OpenAI, EKS ↔ AKS." |
| RPA | n8n queue mode, BullMQ | "RPA for stable UI steps; agents for judgement steps; often both." |

### "How would you take an agentic POC to production in a bank?"
`★★★ Must-know` · `Asked ~80/100 (est.)` · `India: AI-consult · GCC · Service` · `Also: Dubai · EU`

Success metric → narrow scope → guardrails and HITL → eval set → observability
→ phased rollout with a kill switch. Frame with the AI/agent design framework in
the How-to-answer chapter.

### "How would you build an agentic AI practice in your first 90 days?"
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: AI-consult · Service` · `Also: Dubai`

Strategy → people → delivery → risk → measurable outcome (leadership framework).

**What gets AD candidates rejected:** only technical depth, no practice or
revenue view; or only slides, no hands-on proof. You need both in one answer.

> **Real interview moment:** for AD roles, candidates report a partner asking,
> "A bank CXO gives you 30 minutes — what do you pitch?" The follow-up is
> almost always about ROI: "How will they know it worked in 90 days?"

---

## What Round 1 and Round 2 usually contain

- **Round 1 coding (1–2 problems, 45–60 min):** JS async — `LRUCache`, `promisePool`, `Promise.all` polyfill, `debounce`/`throttle`, `deepClone`, `EventEmitter`, `retryWithBackoff`, `createSSEParser`; arrays — two-sum, group anagrams, longest substring, subarray sum K, daily temperatures, merge intervals, meeting rooms, binary search on answer; trees/graphs — level order, LCA, valid BST, islands, course schedule. All mapped in the Coding Matrix (PRD book).
- **Round 1 rapid-fire (15–20 min):** event loop order, closure leaks, `AbortController`; why React re-renders, `useTransition`, RSC vs SSR; libuv thread pool, `stream.pipeline`, `worker_threads`; why naive RAG fails, RAGAS metrics, agent `maxSteps` and HITL.
- **Round 2, path A — machine coding (60–90 min):** Splitwise, rate limiter, notification service, pub/sub with DLQ, flash-sale inventory; frontend — typeahead, streaming chat, comments tree, file explorer, Kanban or data table.
- **Round 2, path B — design (45–60 min):** your anchors first (Fuel-ix RAG, ADEPT, Alkami K8s, TELUS translation), then classics (rate limiter, payment ledger, webhooks, notifications, URL shortener, autocomplete).

| Classic eliminator trap | What to do instead |
|---|---|
| Monotonic shard key (`_id`, `createdAt`) | Hashed or compound key, e.g. `{ tenantId, _id: "hashed" }` |
| Double charge on retry; float money | `Idempotency-Key`; store money as integer paise/cents |
| One giant switch-case in LLD | Strategy / Factory interfaces |
| Over-engineering before the MVP works | Working MVP by ~35 min, then extend |
| "Just chunk and embed" RAG, no evals | Hybrid search, reranker, retrieval + answer evals |
| Kafka and K8s for small scale | Postgres + Redis first; say when you'd upgrade |

**Lead-level signal rules:** clarify for the first 3 minutes; working, tested MVP in
30–35 min; say failure modes aloud — timeouts, idempotency, backpressure, tenant isolation.

---

## Quick revision

| Company type | Prepare most | Drill |
|---|---|---|
| Large IT services | Resume depth, client scenarios, AWS | Client chapter |
| Digital-engineering | Live JS coding, design | `test:month1`, `test:m2-lld` |
| AI consultancy | Agents, RAG, evals, Python bridge | `test:m2-ai-js`, `test:m2-py` |
| GCC | DSA basics, SQL, payment design | `test:m1-dsa-basic`, SD 06 |
| Mid-size product | Machine coding, HLD | `test:m2-lld`, SD 08–10 |
| Dubai · EU · US | Presales · code quality + GDPR · take-home | Sections above |
