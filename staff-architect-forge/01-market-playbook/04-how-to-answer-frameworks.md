# How to Answer Any Interview Question

> **Tracking:** `Version: v3.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`

**Why this chapter matters:** at lead level, people fail less on "didn't know" and
more on "answered in a messy order". A fixed shape per question type fixes that.

**Read first (must-know):** F1, F3, F4, F6, F9 · **Skip if short on time:** F10, F11

**Which framework do I use?** Listen to the first five words of the question:

```mermaid
flowchart TD
  Q["Interviewer asks"] --> A{"What kind of question?"}
  A -->|"What is X"| F1["F1 Concept"]
  A -->|"Explain to client"| F2["F2 Non-technical"]
  A -->|"Design X"| F3["F3 or F4 Design"]
  A -->|"What went wrong"| F5["F5 Incident"]
  A -->|"Tell me about a time"| F6["F6 STAR plus L"]
  A -->|"How would you lead"| F7["F7 Leadership"]
  A -->|"Have you used X"| F8["F8 Honest bridge"]
```

---

## F1. Concept question ("What is X?")
`★★★ Must-know` · `Asked ~95/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

The idea is simple: definition, then how, then the catch, then *your* proof.
Stop after ~90 seconds and let them pull the next thread.

```mermaid
flowchart LR
  A["Define in one line"] --> B["How it works"] --> C["Tradeoff or catch"] --> D["In my project"]
```

**Example — "What is hybrid search?"**
> Hybrid search runs keyword search (BM25) and vector search together and
> merges the two ranked lists, usually with RRF — Reciprocal Rank Fusion.
> Vectors catch meaning; BM25 catches exact terms like error codes. The catch is
> one more index to maintain and a fusion step to tune. In log triage work like
> ADEPT, exact error strings matter a lot, so hybrid with RRF is my default.

> **Real interview moment:** after a clean definition, candidates often report
> the next question is "When would you *not* use it?" Keep one "not when…"
> line ready for every concept — it's the senior signal.

---

## F2. "Explain this to a non-technical client"
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · AI-consult · GCC` · `Also: Dubai`

Think of it like explaining to your bank manager uncle. No acronyms. Lead with
what it does *for them*, then risk, then cost.

```mermaid
flowchart LR
  A["Everyday analogy"] --> B["What it does for you"] --> C["Risk and how we control it"] --> D["Cost, time, next step"]
```

**Example — "What is RAG, and is it safe for our bank?"**
> Think of a new joinee with a binder of your latest policies. Before answering
> a customer, they look up the right page and quote it. RAG does the same — the
> AI reads your approved documents first, so answers stay current. Risk: it can
> still misread, so we show sources and keep a human check on sensitive
> replies. We start with one team, measure accuracy for four weeks, then scale.

---

## F3. System design (45-minute framework)
`★★★ Must-know` · `Asked ~85/100 (est.)` · `India: GCC · Mid-product · Service · AI-consult` · `Also: Dubai · EU · US`

Full pacing: `system-design/README.md`. Always draw two diagrams — architecture,
then request flow. The short version:

```mermaid
flowchart TD
  A["Clarify scope and numbers (5 min)"] --> B["Estimate load and cost (5 min)"]
  B --> C["High-level boxes and happy path (12 min)"]
  C --> D["Deep dive 2 or 3 hard parts (15 min)"]
  D --> E["Failures, security, observability (6 min)"]
  E --> F["Recap and what next (2 min)"]
```

**Example opening — "Design document Q&A for a bank's operations team":**
> Before drawing, let me confirm: how many users and documents, do permissions
> differ by team, how fresh must answers be, and what accuracy do we need? I'll
> assume 2,000 users, ~200k documents, team-level access, daily updates.

---

## F4. AI / agent design question
`★★★ Must-know` · `Asked ~80/100 (est.)` · `India: AI-consult · GCC · Service` · `Also: Dubai · EU · US`

The senior move is step 2 — asking *whether* an agent is needed. Many problems
are a fixed workflow with one LLM call. Saying so earns trust.

```mermaid
flowchart TD
  A["Problem and success metric"] --> B{"Is an agent needed?"}
  B -->|"Fixed steps"| C["Workflow plus one LLM call"]
  B -->|"Open-ended steps"| D["Agent architecture"]
  D --> E["Guardrails and HITL"]
  C --> E
  E --> F["Evals"]
  F --> G["Cost, latency, rollout"]
```

**Example — "Design an agent to triage card-dispute emails":**
> Metric first: % routed correctly, time to first action. Classifying and
> extracting fields is a workflow — one LLM call with a Zod schema. The agent
> part is only investigation: look up transactions, check merchant history,
> draft a response. Tools are read-only; any refund needs human approval.
> Budgets: max steps, tokens and time per case. Evals: a golden set of past
> disputes, tool-call accuracy and trajectory checks in CI. Cost: small model
> to classify, bigger model only for investigation. It's the shape I use in
> ADEPT-style designs — bounded agents, Zod-validated tools, human in the loop.

> **Real interview moment:** in AI-lead loops, candidates report getting credit
> for saying "this part doesn't need an agent". Usual follow-up: "So which part
> *does*, and how would you test it before go-live?"

---

## F5. Production incident question
`★★★ Must-know` · `Asked ~85/100 (est.)` · `India: GCC · Service · Mid-product · AI-consult` · `Also: EU · US`

In short: stop the bleeding first, find the cause second, prevent it third.

```mermaid
flowchart LR
  A["Detect"] --> B["Contain or roll back"] --> C["Communicate"] --> D["Root cause"] --> E["Permanent guardrail"]
```

**Example — "Your agent's LLM bill spikes overnight. What do you do?"**
> Contain first: turn on the per-tenant budget cap or feature-flag the agent
> off. Tell stakeholders the impact and next update time. Then traces: is one
> tenant or one tool looping? Usually it is a retry loop or a tool error the
> model keeps re-trying. Fix: loop detection on repeated tool calls, max-step
> budget, cost alert per tenant, and a regression eval for that trajectory.

For real incidents you owned, use F6 and the STAR chapter — real details only.

> **Fun fact:** the "5 Whys" — keep asking "why?" until you reach the real cause
> — comes from Toyota's production system. Still the simplest RCA structure.

---

## F6. Behavioural — STAR + L
`★★★ Must-know` · `Asked ~90/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

STAR = Situation, Task, Action, Result. Add **L — Learning**: what you now do
differently. Spend 60% of the time on Action, and say "I", not "we".

```mermaid
flowchart LR
  A["Situation (15 sec)"] --> B["Task (10 sec)"] --> C["Action (60 sec)"] --> D["Result (15 sec)"] --> E["Learning (10 sec)"]
```

**Example — "Tell me about leading a team."**
> **S:** At TELUS, Fuel-ix was growing into an enterprise AI platform with
> several product teams. **T:** I led an 8-developer team and needed one
> consistent UI across them. **A:** I built a shared design system, set review
> standards and owned AI usage analytics and RAG prompt management. **R:** The
> work earned Spotlight and Client Excellence awards *[add your real adoption
> metric from the STAR chapter]*. **L:** Shared components need an owner and a
> versioning rule from day one.

Never invent numbers. If you don't have one, say what you observed.

---

## F7. Leadership / Associate Director questions
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: AI-consult · Service · GCC` · `Also: Dubai`

AD answers fail when they are only technical or only slides. Cover all five.

```mermaid
flowchart LR
  A["Strategy"] --> B["People"] --> C["Delivery"] --> D["Risk"] --> E["Measurable outcome"]
```

**Example — "First 90 days running our agentic AI practice?"**
> **Strategy:** pick 2–3 BFSI use cases with clear ROI, like KYC document
> checks. **People:** a small pod — architect, two engineers, a domain SME —
> plus a reusable starter kit. **Delivery:** POC in 4–6 weeks, then a
> production pilot with evals and observability built in. **Risk:** HITL on
> money-moving steps, audit trail, model-risk review. **Outcome:** one pilot
> live, with hours saved and accuracy measured against a baseline.

---

## F8. "I don't know" / "I haven't used X"
`★★★ Must-know` · `Asked ~65/100 (est.)` · `India: AI-consult · Service · GCC` · `Also: Dubai · EU · US`

Never bluff. Be honest, bridge to the nearest thing you've done, and show how
fast you'd close the gap.

```mermaid
flowchart LR
  A["Honest: not in production"] --> B["Nearest thing I've built"] --> C["How it maps"] --> D["How I'd ramp up"]
```

| They ask | Bridge line |
|---|---|
| Python | "My production work is JS/TS. Agent patterns are the same; I've done the Python versions in practice drills and can pair from week one." |
| CrewAI | "I've used LangGraph.js and custom DAGs. CrewAI is role-based crews; LangGraph is explicit state — I'd pick per control need." |
| Kafka | "I've worked with RabbitMQ. Kafka is a replayable log with partitions; RabbitMQ is a broker with routing. I know when to pick which." |
| Azure | "I'm AWS-certified. Mapping is direct: Bedrock to Azure OpenAI, EKS to AKS, IAM roles to managed identities." |

---

## F9. "Tell me about yourself" (60 seconds)
`★★★ Must-know` · `Asked ~95/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

Present → past highlights → why this role. Only real facts from your resume.

```mermaid
flowchart LR
  A["Who I am now"] --> B["Two proof points"] --> C["Earlier depth"] --> D["Why this role"]
```

**Script:**
> I'm a Staff Full Stack and AI Engineer with 13 years in JavaScript and
> TypeScript, now focused on agentic AI. At Alkami I built ADEPT, a multi-agent
> and RAG system for production log triage, and I dockerized the Alkami SDK with
> Kubernetes ephemeral environments used daily by 3,000+ financial institution
> customers. Before that, at TELUS, I led an 8-developer team on Fuel-ix, an
> enterprise AI platform, and built a 70+ language translation platform. I'm AWS
> Solutions Architect certified. I'm now looking to lead agentic AI delivery,
> which is why this role fits.

> **Real interview moment:** this opens almost every round, even the fifth.
> Common follow-up: "Why move now?" — answer forward ("to lead agentic AI
> delivery"), never against your current company.

---

## F10. Salary, notice and relocation
`★★☆ Should-know` · `Asked ~80/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

General guidance only — check current market data before every negotiation.

```mermaid
flowchart LR
  A["Research the band"] --> B["Give a range, not a number"] --> C["Compare total package"] --> D["Get it in writing"]
```

| Region | What to clarify |
|---|---|
| India | Fixed vs variable CTC, joining bonus, notice period and buyout, ESOPs |
| Dubai / UAE | Tax-free base, housing and transport allowance, visa, family cover, flights |
| Europe | Gross annual salary, tax, visa route, relocation support, notice in contract |
| USA | Base + bonus + equity, visa sponsorship, or contractor vs employer of record |

> Say it: "Based on the role scope and market data, I'm looking at a range of X
> to Y. I'm flexible on structure. My notice is N days, and I can explore buyout."

---

## F11. Questions to ask the interviewer
`★★☆ Should-know` · `Asked ~90/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

Ask two good questions. They show you think like an owner.

```mermaid
flowchart LR
  A["Tech round: how they build"] --> B["Manager: how success is measured"] --> C["Leader: where the business is going"]
```

- **Tech round:** "How do you evaluate agent quality before release today?"
- **Manager:** "What would make this hire a clear success in 6 months?"
- **AD / partner:** "Which BFSI use cases are clients actually paying for now?"

---

## Quick revision

| Question type | Shape |
|---|---|
| Concept | Define → how → tradeoff → my project |
| Non-technical client | Analogy → value → risk → cost and next step |
| System design | Clarify → estimate → boxes → deep dive → failures → recap |
| AI / agent design | Metric → agent needed? → architecture → guardrails → evals → cost |
| Incident | Detect → contain → communicate → root cause → guardrail |
| Behavioural | STAR + Learning, 60% on Action, "I" not "we" |
| Leadership / AD | Strategy → people → delivery → risk → outcome |
| Don't know | Honest → nearest → mapping → ramp-up |

### Grill: "Walk me through your multi-agent project"

1. *"Why multiple agents, not one?"* → Separate jobs (search logs, find root cause, summarise) are easier to test and bound one by one.
2. *"What stops an agent looping forever?"* → Max steps, token and time budgets, plus a check for the same tool call repeating.
3. *"How do you know the triage is right?"* → A golden set of past incidents, scored in CI on answer and on the tool path taken.
4. *"An agent gets a prompt injection from a log line. Then?"* → Logs are data, not instructions; tools are scoped, writes need human approval.
5. *"What does one triage cost, and how do you cut it?"* → Track tokens per task; small model for routing, big model only where needed, cache.
6. *"If you rebuilt it today, what changes?"* → Say one honest change and why — interviewers reward self-critique.
