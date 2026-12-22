# Service, Consulting & GCC Client-Scenario Rounds

> **Tracking:** `Version: v3.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`

**Why this chapter matters:** at service companies, consultancies and GCCs, the
architect or manager round is often a *client case*, not a coding problem. They
want to see how you think when money, deadlines and people are involved.

**Read first (must-know):** the 5-step shape, S1, S2, S5 · **Skip if short on
time:** S6 (only for presales-heavy roles), S7.

**Moved out of this chapter (one-line links):**
- AWS 3-tier secure VPC, Security Groups vs NACLs → [aws/01-aws-saa-and-microservices-qna.md](../../aws/01-aws-saa-and-microservices-qna.md)
- OAuth2 / JWT rotation and revocation, shared Redis sessions → [staff-architect-forge/04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md](../04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md)
- Prototype pollution (`__proto__` in `deepMerge`), heap-leak debugging → `JS/01-…` and `nodejs/01-…`
- How service vs mid-size vs GCC loops differ → Rounds chapter (`00-round1-…`)

---

## The 5-step shape for any client scenario

Think of it like a doctor's visit: ask before you prescribe. Most candidates
jump straight to a tech stack. The senior move is to clarify the business goal
and constraints first, then give *options*, then a pick with risks.

```mermaid
flowchart LR
  A["Clarify goal and constraints"] --> B["Options (2 or 3)"]
  B --> C["Recommend one, say why"]
  C --> D["Risks and mitigation"]
  D --> E["Phased plan and metric"]
```

**Words that signal seniority:** "phase 1", "what does success look like",
"blast radius", "reversible decision", "we'll measure X after 4 weeks".

---

## S1. RFP response and estimation
`★★★ Must-know` · `Asked ~75/100 (est.)` · `India: Service · AI-consult · GCC` · `Also: Dubai`

**Situation:** "A client sent an RFP (Request for Proposal) to modernise their
customer portal and add an AI assistant. How do you estimate effort and team?"

**How to structure it:**
- Break scope into epics → features → rough size (S/M/L in person-weeks).
- Use two estimates — bottom-up (features) and top-down (similar past project) — and reconcile.
- Add buffers openly: integration risk, unclear requirements, data quality for AI.
- Team topology: pods (e.g. 1 lead + 4–5 devs + QA), onsite coordinator if needed.
- Cost: people + cloud + LLM tokens. Give a range, not a single number.

```mermaid
flowchart TD
  A["RFP scope"] --> B["Epics and features"]
  B --> C["Bottom-up estimate"]
  A --> D["Top-down from past project"]
  C --> E["Reconcile and add risk buffer"]
  D --> E
  E --> F["Team, phases, cost range"]
```

**Say it:**
> First I'd split the RFP into epics and size each feature roughly. Then I'd
> cross-check with a top-down estimate from a similar past project. Where they
> differ a lot, that's where the risk is — usually integrations or AI data
> quality — and I'd call that out as an assumption with a buffer. I'd propose a
> phase 1 that delivers one visible outcome in 8–10 weeks, with a cost range
> and the LLM token cost shown separately so there are no surprises.

> **Fun fact:** "Adding people to a late software project makes it later" is
> Brooks's law, from Fred Brooks's 1975 book *The Mythical Man-Month*. Quote it
> when a client asks to "just add five more developers".

> **Real interview moment:** candidates report the panel replying to an
> estimate with "The client's budget is half of that." The follow-up they want:
> what you cut, what you phase, and what risk you openly accept.

---

## S2. Legacy modernisation case
`★★★ Must-know` · `Asked ~75/100 (est.)` · `India: Service · GCC` · `Also: Dubai · EU`

**Situation:** "The bank's legacy backend runs hourly batch jobs. The business
wants real-time dashboards in React. How do you modernise without a big-bang
rewrite?"

**How to structure it:**
- **Phase 1 — no core rewrite:** capture changes with CDC (Change Data Capture, e.g. Debezium)
  or a delta poller → write to Postgres/Redis → Node.js gateway pushes to React
  via SSE (Server-Sent Events). Show "synced 30s ago" honestly.
- **Phase 2 — Strangler Fig:** put an API gateway in front; move one business
  flow at a time to new services publishing events (RabbitMQ/Kafka).
- **Last:** split database ownership only after traffic has moved.

```mermaid
flowchart LR
  L["Legacy batch system"] --> C["CDC or delta poller"]
  C --> S["Postgres or Redis"]
  S --> G["Node.js gateway"]
  G --> R["React via SSE"]
```

**Say it:**
> I wouldn't touch the core first. Phase 1 gets near-real-time data by capturing
> changes and pushing them over SSE, so the business sees value in weeks. Phase
> 2 uses the Strangler Fig pattern — route one flow at a time through a gateway
> to new services, with rollback at every step. Database split comes last,
> because that's the riskiest and least reversible part.

> **Fun fact:** Martin Fowler named the Strangler Fig pattern in 2004 after
> strangler fig trees he saw in Australia — they grow around an old tree until
> they can stand on their own. That's exactly how the new system replaces the old.

---

## S3. Offshore–onsite governance
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · GCC` · `Also: Dubai · EU · US`

**Situation:** "Your team is split between India and the client's country.
Quality is slipping and the client feels out of the loop. What do you do?"

**How to structure it:**
- **Visibility:** one shared board, weekly demo, short written status (done,
  next, risks) — not long reports.
- **Overlap:** fix a 2-hour overlap window for decisions; async for the rest.
- **Quality gates:** CI checks (ESLint, `tsc`, Jest, Trivy image scan), PR
  review checklist, 1-page RFCs, shared AI-assistant rules (`CLAUDE.md` /
  Copilot instructions), and expand-and-contract DB migrations.
- **Ownership:** each module has a named owner on both sides.

```mermaid
flowchart TD
  subgraph IN["India offshore team"]
    D["Developers and QA"] --> L["Offshore lead"]
  end
  subgraph CL["Client site"]
    O["Onsite coordinator"] --> P["Client product owner"]
  end
  L -->|"Daily overlap window"| O
  P -->|"Weekly demo and written risks"| L
  D --> CI["CI gates: lint, types, tests, scan"]
```

**Say it:**
> I'd first ask the client what "out of the loop" means — late surprises,
> quality, or decisions made without them. Usually it's surprises. So I'd add a
> weekly demo, a short written status with risks on top, and a fixed overlap
> window for decisions. For quality, I'd move rules into CI so they don't depend
> on who's reviewing at 11 pm. Then I'd check in after two sprints.

---

## S4. Tech debt vs delivery velocity
`★★★ Must-know` · `Asked ~75/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU · US`

**Situation:** "The client wants features every sprint. Your team says the
codebase is slowing everyone down. How do you get time for tech debt?"

**How to structure it:**
- Never argue "clean code". Translate debt into **business cost**: incidents,
  slower releases, longer QA, onboarding time.
- Propose a fixed share (e.g. 15–20% of each sprint) or one targeted sprint.
- Pick debt that blocks the roadmap first. Show before/after metrics.

```mermaid
flowchart LR
  A["Debt item"] --> B["Business cost today"] --> C["Fix size"] --> D["Metric after fix"]
```

**Say it:**
> I'd never pitch it as refactoring. I'd show the cost — for example, how many
> incidents or delayed releases came from one fragile module last quarter — and
> propose a small fixed slice of each sprint for the items blocking the next
> features. Then I'd report the effect, like lead time or incident count, so the
> client sees it as an investment, not a pause.

---

## S5. Client wants "AI everywhere"
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: AI-consult · Service · GCC` · `Also: Dubai · EU · US`

**Situation:** "The CXO says: put GenAI in every product this year. Where do
you start?"

**How to structure it:**
- Collect use cases → score on **value, feasibility, risk, data readiness**.
- Pick 2–3 quick wins; say no (or "not yet") to the rest, politely.
- Decide per use case: plain automation, single LLM call, RAG, or agent.
- Set up the platform once: model gateway, evals, guardrails, cost tracking.

```mermaid
flowchart TD
  A["Use case list"] --> B["Score: value, feasibility, risk, data"]
  B --> C["Top 2 or 3 pilots"]
  B --> D["Parked with reason"]
  C --> E["Pick: rules, LLM call, RAG or agent"]
  E --> F["Pilot with evals and cost tracking"]
  F --> G["Scale what works"]
```

**Say it:**
> I'd welcome the push but turn it into a portfolio. We list use cases and
> score each on value, feasibility, risk and data readiness. Two or three go to
> pilot with clear metrics; the rest are parked with a reason. For each pilot,
> we choose the simplest thing that works — often a single LLM call or RAG, not
> an agent. And we build shared guardrails, evals and cost tracking once, so
> the next ten use cases are cheaper. On Fuel-ix, the enterprise AI platform I
> worked on, AI usage analytics and shared RAG prompt management did that job.

> **Real interview moment:** AI-consulting candidates report this exact CXO
> scenario, with the follow-up "Fine — what will you say *no* to?" Have one
> polite no ready, e.g. "not for credit decisions until we have evals and audit".

---

## S6. Presales solutioning (demo, POC, proposal)
`★★☆ Should-know` · `Asked ~55/100 (est.)` · `India: AI-consult · Service` · `Also: Dubai`

**Situation:** "You have one week to prepare a solution and demo for a BFSI
prospect who wants to automate loan document checks."

**How to structure it:**
- **Discovery:** current process, volumes, error cost, systems, compliance.
- **Solution:** extract (LLM + schema) → validate (rules) → agent only for
  exceptions → human approval → audit trail.
- **Demo:** one realistic happy path + one exception path. Show the human
  approval step — buyers in banks want to see control.
- **Proposal:** phases, success metric, cost range, assumptions, risks.

```mermaid
flowchart LR
  A["Discovery"] --> B["Solution sketch"]
  B --> C["Demo: happy and exception path"]
  C --> D["Proposal with phases"]
  D --> E["POC success criteria"]
```

**Say it:**
> I'd spend the first day on discovery — volumes, error cost, systems and
> compliance rules. The demo would show one clean flow and one exception that
> goes to a human, because control matters more than magic to a bank. The
> proposal ends with POC success criteria we agree up front, so the POC
> doesn't drift into a never-ending pilot.

---

## S7. Handling a client escalation
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · GCC` · `Also: Dubai · EU · US`

**Situation:** "The client's VP escalates: a release broke a key flow, and
they're questioning your team's competence."

**How to structure it:**
- **Listen and acknowledge** — no defending in the first call.
- **Contain:** rollback or hotfix, with a clear next-update time.
- **Root cause, blameless:** what in the *process* let it through.
- **Prevent:** a test, gate or alert that makes it unlikely to repeat.
- **Rebuild trust:** share the RCA (Root Cause Analysis) and follow-up dates, then deliver on them.

```mermaid
flowchart LR
  A["Listen and acknowledge"] --> B["Contain"]
  B --> C["Blameless RCA"]
  C --> D["Prevention"]
  D --> E["Follow-up and trust"]
```

**Say it:**
> I'd take the call myself and start by acknowledging the impact — no
> excuses. Then I'd give the containment plan and a time for the next update.
> Within a couple of days I'd share a blameless RCA: what happened, why our
> process didn't catch it, and the specific gate we've added. Then I'd keep
> every follow-up date I promised, because trust comes back through reliability.

> **Fun fact:** on 1 August 2012, a faulty deployment at Knight Capital ran old
> trading code and lost about $440 million in roughly 45 minutes. Release gates
> and kill switches are not paperwork — they protect the client's business.

---

## Quick revision

| Scenario | One-line answer | ★ | Asked (est.) |
|---|---|---|---|
| RFP / estimation | Two estimates, reconcile, risk buffer, phase 1 in 8–10 weeks | ★★★ | ~75/100 |
| Legacy modernisation | CDC + SSE first, Strangler Fig next, DB split last | ★★★ | ~75/100 |
| Offshore–onsite | Weekly demo, written risks, overlap window, CI gates | ★★★ | ~70/100 |
| Tech debt vs velocity | Show business cost, fixed sprint slice, report metric | ★★★ | ~75/100 |
| AI everywhere | Score use cases, 2–3 pilots, simplest fit, shared platform | ★★★ | ~70/100 |
| Presales | Discovery, demo with HITL, proposal with POC criteria | ★★☆ | ~55/100 |
| Escalation | Acknowledge, contain, blameless RCA, prevent, follow up | ★★★ | ~70/100 |

### Grill: "Modernise our legacy banking portal"

1. *"Where do you start?"* → Top 3 user journeys, today's pain and SLAs — not the tech stack.
2. *"Big-bang or step by step?"* → Step by step with Strangler Fig; rollback at each step. Tie it to your Cvent React migration (real details from the STAR chapter).
3. *"How do old and new screens live together?"* → Route by path at the gateway or CDN, shared login session, an MFE shell if many teams.
4. *"The database is shared. Now what?"* → New services read via API or CDC first; split ownership last with expand-and-contract migrations.
5. *"They also want cloud cost down."* → Right-size, VPC endpoints, Graviton/Spot; at Cvent I cut cloud deployment cost by 15%.
6. *"How will you prove it worked?"* → Before/after: release frequency, incidents, page load time, monthly cost.
