# STAR Stories & Leadership Questions

> **Tracking:** `Version: v3.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`

**Why this chapter matters:** every loop — Indian service company, GCC, mid-size product, AI consultancy, Dubai, EU or US — has a manager or HR round, and for Lead / Associate Director roles it often decides the offer. Tech rounds check if you *can* build; this round checks if you *did*, and if you can lead others to do it.

**Read first (must-know):** C1, C2, C3, S1, S2, S3, "Tell me about yourself", Q1–Q4, Q7 · **Skip if short on time:** Q17–Q20

**How to use it:** learn the shapes in Part A, rehearse the 10 stories aloud (≤ 2 min each), then map them to the questions in Part B. Answer frameworks live in [How to Answer](../01-market-playbook/04-how-to-answer-frameworks.md) (F6 STAR, F7 leadership, F9–F11) — this chapter fills them with *your* stories.

```mermaid
flowchart LR
  P["Resume facts only"] --> SB["Story bank: 10 STAR stories"]
  SB --> T["Tell me about yourself"]
  SB --> D["Project deep-dive ladder"]
  SB --> B["Behavioural questions"]
  SB --> L["Lead and AD questions"]
  T --> S["Panel scores: ownership, depth, influence, judgement"]
  D --> S
  B --> S
  L --> S
```

## Your resume snapshot (auto-synced — the only facts you may quote)
<!-- RESUME_PROFILE_START -->
> **Synced Resume Snapshot:** `v3.0.0` | **Prep Year:** `2027` | **Source:** `resume/Yogenddra_Resume_Latest_2027.docx` (`sha256:dfbde8a7e6a1`) | **Last Synced:** `2026-12-22`
- **Candidate:** Yogendra Singh — Staff Full Stack & AI Engineer | Solutions Architect (13 years (05/2014 – Present))
- **Certification:** AWS Certified Solutions Architect – Associate (SAA-C03)
- **Core Stack:** React.js, Next.js, Micro-Frontends (Module Federation), TypeScript, JavaScript (ES6+), Redux, Design Systems, Node.js, Express.js, REST APIs, Microservices, AWS (SAA-C03), Kubernetes (EKS), Docker, CI/CD, RAG (Hybrid BM25 + Vector + RRF), Multi-Agent Systems (LangGraph.js / Custom DAG), LLM SDKs (@anthropic-ai/sdk, openai, Vercel AI SDK), Schema & Guardrails (Zod, HITL, OTel), Vector Databases (pgvector, Qdrant), Workflow Automation (n8n Queue Mode, BullMQ), PostgreSQL, MongoDB, Redis, RabbitMQ, Datadog, OpenTelemetry, Jest
- **Target Roles:** Associate Director / Lead – Agentic AI Implementation | Lead AI Solution Engineer / AI Architect | Staff Full Stack & AI Engineer | Solutions Architect
- **Anchor Projects:**
- **ADEPT Multi-Agent & RAG Production Log Triage** (*Alkami Technology, 07/2025 – Present*): Automated log analysis and root-cause triage; Spec-Driven Development with Claude & GitHub Copilot
- **Alkami SDK Dockerization & K8s Ephemeral Environments** (*Alkami Technology, 07/2025 – Present*): Used daily by 3,000+ financial institution customers; Seek the Answer Award (2026) & Fan Favorite Hackathon (2026)
- **Fuel-ix Enterprise AI Platform & Shared Design System** (*TELUS International, 05/2020 – 07/2025*): Led 8-dev team; built shared UI design system, AI usage analytics, RAG prompt management; Spotlight & Client Excellence Awards
- **70+ Language Text & Voice Translation + Chrome/CRM Plugins** (*TELUS International, 05/2020 – 07/2025*): Next.js + Node.js REST platform, MV3 Chrome Extension, Zendesk/Helpshift plugins, low-latency Voice app
- **Passkey/Pago AWS APIs & First React Migration** (*Cvent, 05/2017 – 12/2018*): Cut cloud deployment costs by 15% and led first production migration to React.js
- **GSK JD Portal SPA** (*Cognizant, 05/2014 – 05/2017*): 50,000+ global users; +30% HR workflow efficiency
<!-- RESUME_PROFILE_END -->

---

# Part A — Concepts in plain English

## C1. STAR + R — the shape of every story

> **Think first:** Recall a time you cut cost or time on a project (Cvent AWS, Alkami SDK). Tell it aloud in 90 seconds now — did you reach the result before the minute ran out?

**What it is:** STAR = **S**ituation, **T**ask, **A**ction, **R**esult. We add a second **R — Reflection**: what you learned or now do differently.

**Why it exists:** without a shape, stories wander — two minutes of background and no result. The panel is scoring ownership and impact; STAR + R pushes both out in about 90 seconds.

**Picture it:** a good cricket replay — match situation, what the batter needed, the shot, the scoreboard, and the expert's "next time he'll play it straighter".

```mermaid
flowchart LR
  S["Situation: 15 sec"] --> T["Task: 10 sec"] --> A["Action: 50 to 60 sec"] --> R["Result: 15 sec"] --> F["Reflection: 10 sec"]
```

**How it works:**
- Spend ~60% on **Action**. Say "I" for your work, "we" only for the team result.
- **Result** = a number with a baseline, or a clear observable change. Never an invented number.
- **Reflection** = one line, a real change in how you work today. It is the senior signal.
- Keep a 2-minute and a 30-second version of every story.

**Example (Cvent):** *S:* Passkey/Pago APIs ran on AWS. *T:* cut the deployment bill. *A:* `[what you changed — sizing, pipeline, scheduling]`. *R:* cloud deployment cost down 15%. *Reflection:* measure the baseline before you start, or the 15% can't be defended.

> **Quick check:**
> 1. Does your Action take about 60% of the time, and do you say "I" for your own work?
> 2. Does your Result have a number with a baseline (or a clear, observable change)?
> 3. Does your story end with a one-line Reflection — what you do differently today?

> **Answers:** A good story: S + T in ~25 sec; Action ~60% in "I" language; Result as a real number with its baseline ("cost down 15%"), never invented; one-line Reflection that shows a changed habit; a 30-sec version ready too.

## C2. The project deep-dive ladder

> **Think first:** Recall a time a panel asked "and then?" three times about one resume line. On which rung did you start guessing?

**What it is:** the panel picks one resume line and keeps asking "and then?" until they reach the edge of what you personally did.

**Why it exists:** to separate the person who built it from the person who sat near it. Every resume now says "agentic AI"; the ladder is the filter.

**Picture it:** a loan officer checking your income — first the salary slip, then the bank statement, then Form 16. Every level must match the one above.

```mermaid
flowchart TD
  L0["Resume line: built ADEPT multi-agent triage"] --> L1["1. What did you build?"]
  L1 --> L2["2. Why this design, not another?"]
  L2 --> L3["3. What did you do vs the team?"]
  L3 --> L4["4. What broke and how did you fix it?"]
  L4 --> L5["5. How did you measure it?"]
  L5 --> L6["6. What would you change today?"]
```

**How to prepare:**
- For each top-3 project (S1–S3) write one honest line per level. Levels 3 and 5 are where most candidates fall.
- Reached your edge? Say it: "That part was owned by `[teammate]`; what I know of it is…". Honesty scores; bluffing gets caught at the next rung.
- Every number on the resume must survive "how did you measure that?".

> **Real interview moment:** candidates in Indian service and GCC manager rounds often report the panel reading one line aloud — "cut cloud cost by 15%" — then asking "15% of what, over which period, and how did you measure it?". The next question is usually "what did *you* change, not the team?".

> **Quick check:**
> 1. Can you answer all six rungs for ADEPT, Alkami SDK envs and Fuel-ix without guessing?
> 2. For each resume number, can you say the baseline, the period and how it was measured?
> 3. Do you have a ready line for when you reach your edge ("That part was owned by…")?

> **Answers:** A good ladder answer: one honest line per rung; rung 3 says exactly what *you* did vs the team; rung 5 names the metric and how it was measured; at your edge, say who owned it — never bluff.

## C3. Talking about AI projects honestly

> **Think first:** Recall the last time you described ADEPT or Fuel-ix to someone. Did you say "we built an AI platform" or name the exact part you built?

**What it is:** a few rules for describing AI work without over-claiming — what *you* built vs the team, what the numbers are, and what failed.

**Why it exists:** 2025–26 panels test AI claims hard: "accuracy?", "cost per run?", "what went wrong?". A vague answer sounds like a demo, not production.

**Picture it:** a food review. "Great food" means nothing. "Biryani was hot, ₹350, 30-minute wait" — that you believe.

```mermaid
flowchart TD
  A["Claim about my AI project"] --> B{"Real number with a baseline?"}
  B -->|"Yes"| C["Say number, baseline, how measured"]
  B -->|"No"| D["Say what you observed and how you would measure it"]
  C --> E["Name one failure and the fix"]
  D --> E
```

| Say this | Not this |
|---|---|
| "I designed the agent graph and tool contracts; a teammate built the UI" | "We built an AI platform" |
| "`[N]` of `[M]` golden cases correct" or "no clean metric yet; I saw…" | "Highly accurate" |
| "Early on it gave a confident wrong answer, so we added citations" | "It worked perfectly" |
| "Read-only tools, PII scrubbing, human decides" | "Fully autonomous" |

- **The system, not the model:** talk about tools, guardrails, evals and cost — not "we used GPT/Claude".
- **Python gap:** say it straight — production work is JS/TS; agent patterns transfer; show your ramp plan ([How to Answer](../01-market-playbook/04-how-to-answer-frameworks.md) F8).

> **Quick check:**
> 1. Does your AI story name what *you* built and what a teammate built?
> 2. Is your accuracy claim a real count (`[N]` of `[M]` golden cases) — or an honest "no clean metric yet"?
> 3. Do you name one failure and its fix, and the guardrails (read-only tools, PII scrubbing, HITL)?

> **Answers:** A good AI answer: talks about the system (tools, guardrails, evals, cost), not "we used GPT/Claude"; real numbers with a baseline or an honest "not measured yet, here's how I would"; one failure + fix; the Python gap stated straight.

## C4. Leadership signals for Lead and Associate Director roles

> **Think first:** Recall a time you changed a team decision without being the boss. What did you use — authority, or data and a POC?

**What it is:** the five things a Lead/AD panel listens for in *every* answer — not just in "leadership" questions.

**Why it exists:** at 13 years, "I wrote great code" is assumed. The question is: can you make a team, a client and a risk committee succeed?

**Picture it:** a cricket captain. Not always the best batter, but sets the field, rotates bowlers, takes the DRS call and backs a young player.

```mermaid
flowchart LR
  ST["Your story bank"] --> I["Influence without authority"]
  ST --> D["Delivery and estimation"]
  ST --> H["Hiring and mentoring"]
  ST --> C["Stakeholder and client trust"]
  ST --> G["Governance and risk"]
  I --> V["Verdict: can own a practice"]
  D --> V
  H --> V
  C --> V
  G --> V
```

| Signal | What they listen for | Your story |
|---|---|---|
| Influence | RFC, data, POC — not authority | S9, S7 |
| Delivery | Scope cut, estimates, risk named early | S5, S2 |
| Hiring / mentoring | One person you grew, how | S7, S3 |
| Client trust | Options with cost, bad news early | S10, S3 |
| Governance | Read-only tools, audit, HITL, evals | S1, S8 |

> **Fun fact:** Google's Project Oxygen study of its own managers (2008–09) ranked "has key technical skills" *last* of the eight behaviours of its best managers — coaching and clear communication came first.

> **Quick check:**
> 1. Can you map each of the five signals to at least one story (S1–S10)?
> 2. Does your mentoring story name one real person you grew, from what to what?
> 3. Does at least one story show bad news told early, with options and their cost?

> **Answers:** A good Lead/AD answer touches the signals even in a "technical" story: influence via RFC/data/POC; delivery with scope cut and risk named early; one person grown; client trust through options with cost; governance (read-only tools, audit, HITL, evals).

> **Draw from memory:** The project deep-dive ladder. Must show: the resume line at the top, then the six rungs — what you built, why this design, you vs the team, what broke, how you measured, what you'd change. Check against the diagram in C2.

---

# Story bank — 10 ready STAR stories

*Facts come only from your resume. Reflections are suggestions — swap in your real lesson. Fill every `[…]` before your first interview.*

### S1. ADEPT — multi-agent log triage (Alkami, 2025–now)
- **S:** Cross-service incidents in a banking platform meant engineers manually correlating Datadog logs, recent deploys and scattered runbooks.
- **T:** Automate first-pass root-cause triage safely — no production writes, no PII leaks.
- **A:** I built a bounded multi-agent + RAG workflow (LangGraph.js / custom DAG): parallel log clustering, git/deploy correlation, runbook RAG. PII scrubbing, Zod-checked outputs, read-only tools, log/commit citations on every claim. Built spec-first with Claude and GitHub Copilot.
- **R:** One standard triage shape; less manual log-hunting across the platform team. *Reflection:* evidence IDs on every hypothesis are what made engineers trust it.
- **Numbers to say:** `[triage time before → after]` · `[incidents triaged per month]` · `[% briefs where top hypothesis was right]`. (Shape only: "first triage from ~45 min to < 5 min" — use *your* real figures.)
- **Likely follow-ups:** "Why multi-agent, not one prompt?" · "What stops it touching prod?" · "How do you know it's right?" → Grill below and [ADEPT design](../05-month4-staff-system-design/02-adept-multi-agent-log-triage.md).

### S2. Alkami SDK on Docker + K8s ephemeral environments
- **S:** Developers at Alkami's financial-institution customers build banking extensions with the SDK; local setups drifted and were slow to start.
- **T:** Give every developer an isolated, repeatable, self-service dev/test environment at scale.
- **A:** I led Docker containerisation of the SDK and ephemeral Kubernetes namespaces with `NetworkPolicy`, `ResourceQuota`, CI/CD provisioning and TTL clean-up.
- **R:** Used daily by 3,000+ FI customers; Seek the Answer Award (2026) and Fan Favorite at the 2026 hackathon. *Reflection:* build clean-up (TTL) on day one — idle environments are where cost hides.
- **Numbers to say:** 3,000+ FI customers daily · `[env setup time before → after]` · `[envs created per day]` · `[cost per env, if tracked]`.
- **Likely follow-ups:** "Namespace or cluster per tenant?" · "How do you stop one noisy env?" · "What did the award recognise?" → [K8s sandboxes design](../05-month4-staff-system-design/03-alkami-k8s-ephemeral-sandboxes.md).

### S3. Fuel-ix — enterprise AI platform + shared design system (TELUS)
- **S:** Fuel-ix was growing into an enterprise AI platform; several teams needed prompt management, usage/cost analytics, governance and one consistent UI.
- **T:** Lead an 8-developer team, working directly with the client's AI design team.
- **A:** I architected a shared UI design system with MFE module sharing, RAG prompt management and AI usage analytics — Redis caching, Postgres/MongoDB tuning, Datadog monitoring.
- **R:** Faster multi-team delivery; Spotlight Award and Client Excellence Award. *Reflection:* shared components need an owner and a versioning rule from day one.
- **Numbers to say:** 8 developers · 2 awards · `[teams/apps on the design system]` · `[prompts managed]` · `[p95 latency or cache hit %]`.
- **Likely follow-ups:** "How did you version prompts?" · "Tenant isolation in RAG?" · "How did you track AI cost per team?" → [Fuel-ix design](../05-month4-staff-system-design/01-fuelix-multi-tenant-rag-platform.md).

### S4. 70+ language text and voice translation (TELUS)
- **S:** Global support agents served customers in many languages and switched tools to translate.
- **T:** One low-latency translation suite inside the tools agents already use — web, Chrome, Zendesk/Helpshift, live voice.
- **A:** I built a Next.js + Node.js REST platform (70+ languages), an MV3 Chrome extension (Shadow DOM, debounced DOM observation), CRM plugins, and React `AudioWorklet` + WebSocket voice streaming.
- **R:** Translation embedded in agents' daily workflow without slowing their UI. *Reflection:* meet users where they work — a plugin beats a new portal.
- **Numbers to say:** 70+ languages · 4 surfaces (web, Chrome, CRM, voice) · `[agents using it]` · `[voice latency p95]`.
- **Likely follow-ups:** "Why Shadow DOM?" → style isolation from the host page · "Why WebSocket for voice?" → two-way streaming · [Translation design](../05-month4-staff-system-design/04-telus-realtime-text-voice-translation.md).

### S5. Cvent — AWS cost cut and the first React migration
- **S:** At Cvent (2017–18) I worked on the Passkey/Pago AWS APIs; the front end was on `[older stack]`.
- **T:** Reduce cloud deployment cost and lead the first production move to React.js.
- **A:** `[what you changed in AWS deployment]`; for React, `[which screens first and why — strangler, not big-bang]`, with old and new UI running side by side.
- **R:** Cloud deployment cost down 15%; React in production for the first time. *Reflection:* the first migration becomes the template — so write the playbook.
- **Numbers to say:** 15% (resume) · `[baseline monthly cost]` · `[how measured]` · `[screens migrated]`.
- **Likely follow-ups:** "15% of what, measured how?" · "Big-bang or strangler?" · "How did you keep both UIs consistent?"

### S6. GSK JD Portal SPA (Cognizant) — early-career impact
- **S:** GSK needed one single-page portal for job-description (JD) workflows used by HR worldwide.
- **T:** Build and ship the SPA as an early-career engineer.
- **A:** `[your part — screens, APIs, performance work]`.
- **R:** 50,000+ global users; +30% HR workflow efficiency. *Reflection:* measure the workflow, not just the screen.
- **Numbers to say:** 50,000+ users · +30% efficiency · `[how the 30% was measured]`.
- **Likely follow-ups:** "What was hard at 50,000 users?" · Keep this one to 30 seconds — it proves a long track record, not current depth.

### S7. Mentoring 8 developers + raising the bar with spec-driven AI development
- **S:** At TELUS I led an 8-developer team on Fuel-ix, `[spread across which locations / time zones — e.g. India team, client in another region]`. Later, adopting Claude and GitHub Copilot in a `[team size — old notes say ~6]`-person team raised PR volume and hid subtle security and test bugs.
- **T:** Grow the developers and keep delivery predictable, without lowering the fintech quality bar.
- **A:** Clear ownership per module; written specs and recorded design notes so people in other time zones weren't blocked waiting for me `[your real rituals — overlap hours, async updates]`. I standardised Spec-Driven Development: spec first (API contract, auth/tenant boundaries, failure modes, acceptance criteria) → small AI-generated diffs → a human review checklist (no mocked-away assertions, `AbortController`, tenant ACL filters, N+1 queries). Juniors paired with me on writing specs.
- **R:** Higher feature velocity and unit-test coverage without hurting reliability; `[one person you grew, from what to what]`. *Reflection:* with AI, the review checklist is the real quality gate.
- **Numbers to say:** 8-dev team (TELUS) · `[coverage before → after]` · `[PR cycle time]` · `[promotions or new owners]`.
- **Likely follow-ups:** "Does AI make juniors weaker?" · "How do you review AI-written code?" → see [AI Incidents](../04-month3-theory-and-applied-ai/04-real-world-scenarios-2025-2027.md) Q12.

### S8. An incident or failure you owned (fill from real life)
- **S:** `[system — Alkami SDK envs / ADEPT / TELUS voice]`, `[what broke, when, who was hit]`.
- **T:** Restore service first, then make sure it can't happen the same way again.
- **A:** Contain (rollback or feature flag) → update stakeholders on a fixed rhythm → root cause with 5 Whys → guardrail (test, alert, limit). Name *your* mistake in one line.
- **R:** `[time to restore]` · `[the guardrail that exists now]`. *Reflection:* what you would do earlier next time.
- **Seed (use only if true):** why does ADEPT cite evidence on every hypothesis? If an early version gave a confident but wrong root cause, that is your failure story.
- **Likely follow-ups:** "What was *your* mistake?" · "How did you tell the client?" · "What did you change in the process?"

### S9. A technical disagreement (customise with your real case)
- **S/T:** The team debated sharing state tightly across MFE modules vs strict domain boundaries (or big-bang rewrite vs strangler fig). `[your real case, who, what was at stake]`
- **A:** I didn't win by authority. I wrote a 1-page RFC comparing deployment coupling, blast radius and rollback speed, ran a time-boxed POC on one module, and agreed measurable SLOs and contracts.
- **R:** Avoided a distributed monolith; the RFC format became a team standard. *Reflection:* argue with data, then commit fully once decided.
- **Numbers to say:** `[POC duration]` · `[rollback time or deploy independence after]`.
- **Likely follow-ups:** "What if you'd been wrong?" · "Your manager overrules you — then?" → disagree, then commit.

### S10. Client and stakeholder trust (Fuel-ix)
- **S:** On Fuel-ix my team worked directly with the client's AI design team; `[the friction — shifting priorities, a late scope ask]`.
- **T:** Keep the client's trust while protecting delivery quality.
- **A:** `[weekly demo / shared backlog / options with cost and risk]` — never a flat "no"; always "here are two options and what each costs".
- **R:** Client Excellence Award. `[what the client said, extended or renewed]`. *Reflection:* share bad news early, with a plan.
- **Numbers to say:** award · `[releases on time]` · `[scope changes absorbed]`.
- **Likely follow-ups:** "Client wants a change mid-sprint?" · "How do you say no to a senior client?" → Q12, Q14.

---

## Tell me about yourself — 60-second and 2-minute versions

Shape: now → two proof points → earlier depth → why this role. 60 seconds is ~150 spoken words. The 2-minute version adds one story beat and one leadership beat — nothing else.

```mermaid
flowchart LR
  A["Now: role and focus"] --> B["Proof 1: ADEPT"] --> C["Proof 2: SDK envs or Fuel-ix"] --> D["Earlier depth"] --> E["Why this role"]
```

### (a) Indian service company or GCC
> **60 sec:** I'm a Staff Full Stack and AI Engineer with 13 years in JavaScript and TypeScript — React and Next.js up front, Node.js, AWS and Kubernetes behind — and AWS Solutions Architect certified. At Alkami Technology, in banking tech, I built ADEPT, a multi-agent and RAG system that automates production log analysis and root-cause triage, and I dockerised the Alkami SDK with Kubernetes ephemeral environments used daily by 3,000+ financial institution customers — that won the Seek the Answer Award in 2026. Before that, five years at TELUS International: I led an 8-developer team on Fuel-ix, an enterprise AI platform, and built a 70+ language text and voice translation suite. Earlier at Cvent I cut cloud deployment cost by 15% and led the first React migration. Now I want a lead role owning delivery for BFSI clients end to end — which is this role.

**2 min adds:** how ADEPT stays safe in a bank (read-only tools, PII scrubbing, citations, human decides) · the Fuel-ix team story with Spotlight and Client Excellence awards · "I'm used to InfoSec and audit reviews in regulated work".

### (b) AI consulting — Associate Director, Agentic AI (BFSI)
> **60 sec:** I design and lead agentic AI delivery in regulated settings. At Alkami I built ADEPT — multi-agent and RAG triage of production incidents: parallel specialist agents, runbook RAG, read-only tools, PII scrubbing, schema-checked outputs and a citation on every claim, built spec-first with Claude and Copilot. Before that, at TELUS International, I led an 8-developer team on Fuel-ix, an enterprise AI platform — RAG prompt management, AI usage analytics, a shared design system — and we earned the Client Excellence Award. 13 years overall, AWS certified, JS/TS-first; my agent patterns map directly to LangGraph, CrewAI or Python stacks. What I want next is exactly your JD: take BFSI agentic use cases from PoC to production across clients, with evals, observability and access control built in from day one.

**2 min adds:** your first-90-days plan ([How to Answer](../01-market-playbook/04-how-to-answer-frameworks.md) F7, [BFSI Agentic](../04-month3-theory-and-applied-ai/07-agentic-ai-bfsi-and-leadership.md) Q3) · the honest Python bridge line · S10 client story in 20 seconds.

### (c) Dubai, Europe, USA
> **60 sec:** I'm a Staff Full Stack and AI Engineer with 13 years, focused on agentic AI for financial services. Two things I'm proud of: ADEPT at Alkami — multi-agent triage of production incidents, built so it can never change production and every finding cites its evidence; and the Alkami SDK environments on Kubernetes that 3,000+ financial institutions use every day. Before that I led an 8-developer team at TELUS International on an enterprise AI platform. I'm AWS certified and comfortable owning a system from React to Kubernetes. I'm based in Delhi NCR, `[relocation and visa line]`, and my notice is `[N]` days.

**Regional tweaks:** *Dubai* — lead with banking and regulated work, say you can relocate. *EU* — calm, structured; mention data protection habits (PII scrubbing, least privilege). *US* — shorter, numbers first, "I" not "we".

---

# Part B — Interview questions

## Q1. Tell me about yourself.
`★★★ Must-know` · `Asked ~95/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**Concept:** section above · **In one line:** now → two proof points → earlier depth → why this role, in 60 seconds, only resume facts.
> **Say it in the interview (60–90 sec):** use version (a), (b) or (c) above. Stop at 60–75 seconds and let them pick a thread — usually ADEPT.

**Follow-up traps:** *"Skip the resume — who are you?"* → one line on how you work: "I turn fuzzy AI ideas into bounded systems a bank can trust." *"Which are you proudest of?"* → ADEPT, and why in one line.

## Q2. Walk me through your best project.
`★★★ Must-know` · `Asked ~90/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**Concept:** C2, C3, S1 · **In one line:** problem → what I built → hardest decision → result with a number → what I'd change.
> **Say it in the interview (60–90 sec):** My best recent one is ADEPT at Alkami. Incidents crossed services, so on-call engineers spent the first part of every incident hunting logs, deploys and runbooks by hand. I built a bounded multi-agent workflow: parallel specialists for log clustering, deploy correlation and runbook RAG, each returning evidence IDs, and a summary where every claim cites a log line or a commit. The hard part was safety in a bank — read-only tools, PII scrubbing before anything reaches the model, Zod-checked outputs, and step and token budgets. Result: `[your number]`. If I rebuilt it, I'd `[one honest change]`.

**Follow-up traps:** *"Which part did you write yourself?"* → name the exact pieces (C3 table). *"Accuracy?"* → real number, or "no clean metric yet; here's how I'd measure it with a golden set".

## Q3. Why are you looking for a change?
`★★★ Must-know` · `Asked ~85/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**Concept:** C4 · **In one line:** move *towards* a bigger scope — leading agentic AI delivery — never away from a bad boss.
> **Say it in the interview (60–90 sec):** I've done what I came to Alkami to do — ADEPT is running and the SDK environments are used daily by 3,000+ FI customers. The next step for me is leading agentic AI delivery across several clients and a team, not one product. That scope isn't in my current role, and it's exactly what this role is. My five years at TELUS show I stay and build when the work is right.

**Follow-up traps:** *"You joined Alkami only in mid-2025 — why move so soon?"* → scope, not escape; point to TELUS tenure. *"Will a counter-offer keep you?"* → "If it were about money I wouldn't be here; it's about the role."

## Q4. What is your notice period, current CTC and expected CTC?
`★★★ Must-know` · `Asked ~85/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai`

**Concept:** see [offer checklist](./02-master-2027-checklist.md) · **In one line:** exact notice, honest CTC breakup, expected as a researched range tied to role scope.
> **Say it in the interview (60–90 sec):** My notice period is `[N]` days, and `[early release or buyout is possible / not possible]`. My current CTC is `[X]` LPA — `[fixed]` fixed, `[variable]` variable `[plus ESOP/RSU]`. For a Lead / Associate Director scope, and based on market data, I'm looking at `[range]`. I'm flexible on structure — fixed vs variable, joining bonus — for the right role.

**Follow-up traps:** *"Any other offers?"* → honest: "In process with `[n]`; you're my preference because…". *"Why such a big hike?"* → anchor on role scope and market, not on current pay. *"Can you join in 30 days?"* → promise only what your notice allows.

## Q5. Why us — why a service company, GCC or AI consultancy?
`★★★ Must-know` · `Asked ~75/100 (est.)` · `India: Service · GCC · AI-consult` · `Also: Dubai · EU`

**Concept:** C4 · **In one line:** one real reason about *their* work + one about *your* fit + one about growth.
> **Say it in the interview (60–90 sec):** *(Service)* You run BFSI programmes at scale; I want to build reusable agentic AI accelerators that many clients use. *(GCC)* You own the platform for one bank long term; I want depth — the same production rigour I practise at Alkami, at bank scale. *(AI consultancy)* Your work is my JD word for word — agentic AI for financial services, PoC to production. At TELUS International I already led a team working directly with a client's AI design team and earned the Client Excellence Award, so client delivery isn't new to me.

**Follow-up traps:** *"Why not a product company?"* → breadth of BFSI problems; never run down product companies. *"Can you handle utilisation and billing pressure?"* → yes; give the TELUS client example.

## Q6. Tell me about a conflict with a peer or your manager.
`★★★ Must-know` · `Asked ~72/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**Concept:** C1, S9 · **In one line:** disagree with data (RFC + POC), keep it about the problem, commit once decided.
> **Say it in the interview (60–90 sec):** Tell S9: the shared-state vs domain-boundary debate. Stress three things — you understood their view first, you moved the argument to data (RFC, time-boxed POC, SLOs), and once the team decided, you backed it fully. End with the reflection: argue with data, then commit.

**Follow-up traps:** *"What if the manager still says no?"* → I commit, record the risk, and agree a checkpoint to review it. *"Have you ever been wrong?"* → yes — have one real example ready. *"Influence without authority?"* → same story; RFC and POC are the tools.

## Q7. How do you mentor and grow 4–8 developers across time zones?
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · GCC · AI-consult · Mid-product` · `Also: Dubai · EU · US`

**Concept:** C4, S7 · **In one line:** clear ownership, written specs so nobody waits on you, reviews that teach the "why", and stretch work with a safety net.
> **Say it in the interview (60–90 sec):** At TELUS I led an 8-developer team on Fuel-ix. Three habits matter most when people sit in different time zones. One, clear ownership — each person owns a module end to end, so decisions don't queue up behind me. Two, write it down — specs, design notes and a short async update, so someone starting their day while I'm offline isn't blocked; we keep `[your real overlap window]` for live discussion. Three, teach through reviews and pairing — my review comments explain *why*, using a shared checklist, and juniors pair with me on writing specs before they prompt Claude or Copilot. Then stretch ownership with me as backup. One example: `[person, from what to what]`.

**Follow-up traps:** *"How do you know mentoring worked?"* → people taking ownership, fewer repeat review comments, `[promotions]`. *"Someone is always blocked by the time gap?"* → move their decision rights closer, or shift their overlap hours. *"Do 1:1s still happen?"* → yes, `[cadence]`, on their working hours, not mine.

## Q8. What is your biggest failure?
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**Concept:** S8 · **In one line:** a real mistake you owned, the fix, and the guardrail that exists because of you.
> **Say it in the interview (60–90 sec):** Tell S8 with your real incident. Own one specific mistake in one sentence — "I didn't add a budget limit before rollout" — then spend most of the time on what you did next and the guardrail that still exists. Finish with what you now do differently on every project.

**Follow-up traps:** *"That sounds like a team failure."* → name your part clearly. *"Any failure with AI?"* → if true, the ADEPT seed in S8; never invent one.

## Q9. How do you take an AI PoC to production?
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: AI-consult · GCC · Service` · `Also: Dubai · EU · US` · `Trend: rising → HOT 2027`

**Concept:** [BFSI Agentic](../04-month3-theory-and-applied-ai/07-agentic-ai-bfsi-and-leadership.md) C10, Q4 · **In one line:** agree production criteria *before* the PoC; shadow pilot; risk sign-off; SLOs and fallback.
> **Say it in the interview (60–90 sec):** Before the PoC starts I agree what "production-ready" means: a golden eval set, accuracy and cost targets, and who signs off. The pilot runs in shadow mode on real cases. Before go-live: risk and InfoSec review, dashboards, runbooks and a manual fallback. PoCs stall when these come last, so I pull them first. ADEPT followed the same idea — read-only tools, cited evidence and a human deciding are what a bank's risk team needs to see.

**Follow-up traps:** *"The demo worked, client wants go-live next week."* → show the gap list with dates; offer a limited pilot.

## Q10. Tell me about delivering under a tight deadline.
`★★★ Must-know` · `Asked ~65/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · US`

**Concept:** C1, C4 · **In one line:** cut scope, not quality; daily risk check; tell stakeholders early.
> **Say it in the interview (60–90 sec):** Use your real case `[deadline story — e.g. the 2026 hackathon or a client release]`. Structure: what was fixed (date) and what could move (scope); how you split must-have from nice-to-have with the stakeholder; what you protected (tests, security review); how you tracked risk daily; the result and what moved to phase 2.

**Follow-up traps:** *"Did the team work weekends?"* → be honest; say how you avoided making it the norm.

## Q11. How do you estimate and commit to a client?
`★★★ Must-know` · `Asked ~62/100 (est.)` · `India: Service · GCC · AI-consult` · `Also: Dubai`

**Concept:** [Client rounds](../01-market-playbook/03-tcs-wipro-infosys-midsize-gcc-guide.md) S1 · **In one line:** break down, three-point estimate, written assumptions, commit in phases.
> **Say it in the interview (60–90 sec):** I break the work into modules and estimate each three ways — optimistic, likely, pessimistic — then use (O + 4M + P) / 6. For AI work I add a separate eval-and-tuning budget because accuracy is uncertain. Assumptions and risks go in writing. I commit in phases: a fixed-time PoC, then a pilot with milestones, then production. If scope changes, I show the client two options and what each costs — never a silent stretch.

**Follow-up traps:** *"Sales already promised a date."* → re-plan openly, offer a reduced scope that meets the date.

## Q12. A bank client reports the AI gave a wrong answer to a customer. What do you do?
`★★★ Must-know` · `Asked ~58/100 (est.)` · `India: AI-consult · GCC` · `Also: Dubai · EU · US` · `Trend: rising → HOT 2027`

**Concept:** [AI Incidents](../04-month3-theory-and-applied-ai/04-real-world-scenarios-2025-2027.md) C1, Q6 · **In one line:** contain → inform → find root cause from traces → fix → add the case to the eval set.
> **Say it in the interview (60–90 sec):** First contain: switch that flow to human-only or safe answers, and pull the bad output. Then inform the client within the agreed window — facts and the next update time, no guessing. From the traces I check where it broke: retrieval missed the right document, the prompt or model changed, or a tool returned bad data. Fix the cause, then add this exact case to the golden eval set so it can't regress. Finally, a short written RCA for the client and risk team.

**Follow-up traps:** *"Do you tell them before you know the cause?"* → yes — what you know, and when you'll know more. *"How do you stop it next time?"* → grounding check, citation required, eval gate in CI.

## Q13. How do you handle an underperformer?
`★★★ Must-know` · `Asked ~58/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Concept:** C4 · **In one line:** clear expectations, find the real cause, a written plan with support, then HR process.
> **Say it in the interview (60–90 sec):** First I check if expectations were clear. Then a private 1:1 to find the cause — skill, motivation, or something personal. Skill gaps get pairing and a smaller, clear goal; we review weekly. If nothing changes in `[4–6]` weeks, I involve HR with notes. Meanwhile I protect delivery by moving critical work, without shaming anyone.

**Follow-up traps:** *"The team is complaining."* → acknowledge, re-balance short term, keep details private.

## Q14. Tell me about managing a difficult client or stakeholder.
`★★☆ Should-know` · `Asked ~60/100 (est.)` · `India: Service · AI-consult · GCC` · `Also: Dubai`

**Concept:** S10 · **In one line:** understand the real worry, give options with cost, share bad news early.
> **Say it in the interview (60–90 sec):** Tell S10. Key beats: I found what the client was really worried about, gave two options with cost and risk instead of a flat no, agreed it in writing, and kept a weekly demo so there were no surprises. Result: the Client Excellence Award.

**Follow-up traps:** *"The client escalates to your boss."* → brief your boss first, with facts and the options.

## Q15. What are your strengths and weaknesses?
`★★☆ Should-know` · `Asked ~70/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai`

**Concept:** C3 · **In one line:** one strength with proof, one real weakness with what you're doing about it.
> **Say it in the interview (60–90 sec):** Strength: turning fuzzy AI ideas into bounded systems a bank can trust — ADEPT is the proof. Weakness: my production AI work is JS/TS, so Python in production is newer for me; I'm closing it with the Python versions of my agent drills and can pair from week one. `[Or another real weakness with a real fix.]`

**Follow-up traps:** *"That's a strength in disguise."* → pick a genuine one; show the fix in progress.

## Q16. Do you have any questions for us?
`★★☆ Should-know` · `Asked ~90/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**Concept:** [How to Answer](../01-market-playbook/04-how-to-answer-frameworks.md) F11 · **In one line:** always ask two — one about how they build, one about how success is measured.
> **Say it in the interview (60–90 sec):** "How do you evaluate agent quality before release today?" · "What would make this hire a clear success in six months?" · For an AD panel: "Which BFSI use cases are clients actually paying for now?"

**Follow-up traps:** never ask about leave or perks in a tech round — keep those for HR.

## Q17. How do you keep up with AI, and how do you use it at work?
`★★☆ Should-know` · `Asked ~60/100 (est.)` · `India: AI-consult · Mid-product · GCC` · `Also: EU · US` · `Trend: rising → HOT 2027`

**Concept:** S7 · **In one line:** read release notes and specs, build small spikes, and use AI daily inside a spec-and-review process.
> **Say it in the interview (60–90 sec):** I follow model release notes, the MCP spec and LangGraph changes, and I try new things in small spikes rather than slides. At work I use Claude and GitHub Copilot daily, but inside Spec-Driven Development — spec first, small diffs, human review checklist. That's how I got speed without bugs leaking into a fintech codebase.

**Follow-up traps:** *"Name one thing you tried and dropped."* → `[real example]`.

## Q18. How would you set up an AI CoE or AI governance?
`★★☆ Should-know` · `Asked ~55/100 (est.)` · `India: AI-consult · GCC · Service` · `Also: Dubai · EU` · `Trend: rising → HOT 2027`

**Concept:** [BFSI Agentic](../04-month3-theory-and-applied-ai/07-agentic-ai-bfsi-and-leadership.md) C12, Q11 · **In one line:** inventory and risk tiers, one shared guarded platform, a playbook, and a review board with risk and compliance.
> **Say it in the interview (60–90 sec):** Start with an inventory of AI use cases and tier them by risk. Build one shared platform — model gateway, eval harness, audit store, access control — so every team gets guardrails for free. Write a playbook: PoC criteria, HITL rules, release gates. A small review board with risk and compliance signs off higher tiers. Measure adoption, incidents and value delivered.

**Follow-up traps:** *"Won't governance slow teams down?"* → low-risk tiers get a fast lane; the platform removes repeated work.

## Q19. How do you hire and build a team?
`★★☆ Should-know` · `Asked ~50/100 (est.)` · `India: AI-consult · Service · GCC` · `Also: Dubai`

**Concept:** C4, [BFSI Agentic](../04-month3-theory-and-applied-ai/07-agentic-ai-bfsi-and-leadership.md) Q14 · **In one line:** hire for fundamentals and learning speed; test on a real problem; build pods around a shared platform.
> **Say it in the interview (60–90 sec):** I hire for fundamentals, judgement and learning speed over framework names — AI tools change every quarter. The interview is a practical problem close to our work, plus a design discussion. For an agentic AI team, a pod is an architect, two or three engineers, someone owning evals and quality, and a domain SME from the business.

**Follow-up traps:** *"Senior or junior heavy?"* → a few seniors to set patterns, juniors to scale them.

## Q20. Where do you see yourself in five years?
`★★☆ Should-know` · `Asked ~50/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Concept:** C4 · **In one line:** leading an agentic AI practice, still hands-on in design reviews.
> **Say it in the interview (60–90 sec):** Leading an agentic AI practice — owning outcomes for BFSI clients, growing a team of strong engineers, and still close enough to the code to review designs. This role is the first step on that path. For Dubai/EU/US roles add your relocation intent in one line.

**Follow-up traps:** *"Would you go back to pure coding?"* → "I'll always design and review; I want my impact to be through a team."

---

## Resume audit checklist (expect panels to probe these)

- [ ] **Experience years:** resume says 13 years; `05/2014 – present` is ~12.6 years in Dec 2026 and 13 from May 2027. Before then say: *"Over 12.5 years since May 2014 — entering my 13th year — plus my CS degree (2009–2013)."* `[confirm degree years]`
- [ ] **Filename typo:** `Yogenddra_Resume_Latest_2027.docx` → upload as `Yogendra_Singh_Staff_FullStack_AI_Architect.pdf`.
- [ ] **Node.js/TS vs Python:** old framing — *"My primary production stack is TypeScript/Node.js (ADEPT orchestrator, Fuel-ix APIs, SDK tooling). For AI/ML ecosystems — LangGraph, RAGAS evals, FastAPI, embedding scripts — I read and write Python, and our patterns (bounded state machines, hybrid RRF, Zod/Pydantic validation) transfer across runtimes."* Say "comfortably" only if you've written Python recently; else use F8.
- [ ] **Missing numbers on ADEPT and Fuel-ix:** Cvent (−15%), Cognizant (50,000+ users, +30%) and Alkami SDK (3,000+ FI customers) are crisp. Prepare real or truthfully directional numbers for ADEPT and Fuel-ix — triage time, p95 latency, cache hit %.
- [ ] **Target role line** matches the JD title you apply for (Lead / Associate Director – Agentic AI).
- [ ] **Every bullet** = verb + what + how + number. No "responsible for".
- [ ] **Awards carry a year:** Seek the Answer (2026), Fan Favorite Hackathon (2026), Spotlight `[year]`, Client Excellence `[year]`.
- [ ] **Each top-3 project** passes the 6-rung ladder (C2) aloud.
- [ ] **LinkedIn and Naukri** dates and headline match the resume — Indian recruiters cross-check.
- [ ] **AWS SAA-C03** validity date `[expiry]` — renew if it lapses before the loop.

---

# Grill drill — how interviewers go deep

### Grill: Walk me through ADEPT
1. **Q:** "What is ADEPT, in one line?" → **A:** Multi-agent + RAG triage that gives on-call a cited root-cause brief without touching production.
2. **Q:** "What exactly did *you* build?" → **A:** `[graph and tool contracts, RAG over runbooks, guardrails — be exact; name what others built]`.
3. **Q:** "Why several agents and not one prompt?" → **A:** separate jobs (logs, deploys, runbooks) run in parallel and are easier to bound and test one by one.
4. **Q:** "It names the wrong root cause at 2 a.m. — what happens?" → **A:** a human decides; every claim has evidence IDs, so a wrong one is easy to spot; that case joins the eval set.
5. **Q:** "How do you prove it's worth it?" → **A:** `[triage time before → after]` on real incidents, plus how often engineers mark the brief correct.

### Grill: "You say you led a team"
1. **Q:** "How big, and what was your role?" → **A:** 8 developers on Fuel-ix at TELUS; I set architecture and review standards and owned the design system.
2. **Q:** "Did you hire anyone?" → **A:** `[honest yes/no — if no: "I interviewed for the team; hiring decisions were with my manager"]`.
3. **Q:** "Someone kept missing deadlines — what did you do?" → **A:** Q13's steps, with your real example `[…]`.
4. **Q:** "How did the client rate the team?" → **A:** Client Excellence Award; `[one line of client feedback]`.

---

## Quick revision

| Question | One-line answer | ★ | Asked (est.) |
|---|---|---|---|
| Q1 Tell me about yourself | Now → 2 proofs → earlier → why this role | ★★★ | ~95 |
| Q2 Best project | ADEPT: problem, build, safety, number, change | ★★★ | ~90 |
| Q3 Why change | Towards bigger scope, never away | ★★★ | ~85 |
| Q4 Notice and CTC | Exact notice, honest breakup, range | ★★★ | ~85 |
| Q5 Why us | Their work + my fit + growth | ★★★ | ~75 |
| Q6 Conflict | Data, RFC, POC, then commit | ★★★ | ~72 |
| Q7 Mentor across time zones | Ownership, written specs, teach why | ★★★ | ~70 |
| Q8 Failure | Own one mistake, fix, guardrail | ★★★ | ~70 |
| Q9 PoC to production | Criteria first, shadow pilot, risk sign-off | ★★★ | ~70 |
| Q10 Tight deadline | Cut scope not quality, flag early | ★★★ | ~65 |
| Q11 Estimate and commit | 3-point, assumptions, phased commit | ★★★ | ~62 |
| Q12 Wrong AI answer | Contain, inform, trace, fix, eval case | ★★★ | ~58 |
| Q13 Underperformer | Expectations, cause, plan, HR | ★★★ | ~58 |
| Q14 Difficult client | Real worry, options with cost | ★★☆ | ~60 |
| Q15 Strength, weakness | Proof; real gap with fix | ★★☆ | ~70 |
| Q16 Questions for us | How you build, how success is measured | ★★☆ | ~90 |
| Q17 Keep up with AI | Specs, spikes, spec-driven daily use | ★★☆ | ~60 |
| Q18 AI CoE | Inventory, tiers, platform, review board | ★★☆ | ~55 |
| Q19 Hiring | Fundamentals, real problem, pods | ★★☆ | ~50 |
| Q20 Five years | Lead a practice, still review designs | ★★☆ | ~50 |
