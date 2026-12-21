# Agentic AI in BFSI — Use Cases, Delivery, Regulation and AD-Level Questions

> **Tracking:** `Version: v2.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`

**Why this chapter matters:** AI-consulting firms, BFSI GCCs and Dubai banks don't stop at "how does an agent work". They ask "which bank process would you automate, how do you keep it safe, how do you take it live". The tech lives in [AI Agents](05-ai-agents-fundamentals-and-design.md), [Multi-Agent Systems](08-multi-agent-systems-mcp-a2a-frameworks.md) and [LLMOps](06-llmops-evals-observability-security.md) — here we only link to it.

**Read first (must-know):** C1, C2, C8, C10, C13, C14, Q1, Q2, Q3, Q4, Q6, Q7, Q8, Q16 · **Skip if short on time:** C7, C15, Q15

**The big picture — one reference architecture for every BFSI use case below.** Draw this first in any case round, then zoom into the use case:

```mermaid
flowchart TD
  CH["Channels: app, branch, ops queue"] --> OR["Agent orchestrator: plan, budget, state"]
  OR --> IDP["IDP: documents into fields"]
  OR --> RE["Rules engine or scorecard: decides"]
  OR --> MCP["MCP tools: core banking, bureau, screening"]
  OR --> RAG["Policy RAG: cited answers"]
  OR --> GW["LLM gateway: in-region model, PII masked"]
  OR --> HITL["Maker-checker: human approves"]
  HITL --> SOR["System of record: LOS, CBS"]
  OR -.-> AUD["Audit store: every step, append-only"]
```

# Part A — Concepts in plain English

**One frame for every BFSI use case.** When a panel says "pick a banking process", answer in four parts: *what the agent does → where the human stays → which systems it touches → what you measure*. Learn the frame, not the boxes. The table after C7 fills it in for all seven use cases.

## C1. KYC and onboarding agent

KYC (Know Your Customer) is the bank checking you are who you say you are. Today the KYC desk reads PAN, address proof and selfie, and checks names against sanctions lists. The agent does the reading and cross-checking; the officer handles only exceptions.

```mermaid
flowchart TD
  A["Customer uploads PAN, address, selfie"] --> B["IDP: classify, extract fields"]
  B --> C["KYC agent: cross-check name, DOB, address"]
  C --> D["Screening tool: sanctions and PEP lists"]
  D --> E{"All clean and confident?"}
  E -->|"Yes"| F["Straight-through: customer record created"]
  E -->|"No"| G["KYC officer reviews evidence pack"]
```

> **Fun fact:** RBI allowed Video-based Customer Identification (V-CIP) in January 2020. That's why fully digital onboarding — with an agent preparing the case for a human officer — is realistic in India today.

## C2. Loan origination and underwriting assist

Think of a sharp junior at the branch who collects payslips, bank statements and ITR and writes the credit note; the credit manager still signs (maker-checker). LOS = Loan Origination System; FOIR = Fixed Obligation to Income Ratio. Golden rule: *the approved scorecard or rules engine decides; the LLM explains and finds discrepancies.*

```mermaid
flowchart TD
  A["Application in LOS"] --> B["Document agent: payslips, statements, ITR"]
  B --> C["Bureau tool and rules engine: score, FOIR, cut-offs"]
  C --> D["Underwriting agent: credit note with cited reasons"]
  D --> E{"Credit manager approves or rejects"}
  E --> F["LOS updated, evidence to audit store"]
```

## C3. Insurance claims agent

Claims are document-heavy — bills, discharge summary, photos. The agent reads them, checks the policy wording, and fast-tracks only small, clean claims. Every rejection stays human, because a "no" hurts the customer most.

```mermaid
flowchart TD
  A["Claim with bills and photos"] --> B["IDP: bill lines, policy number"]
  B --> C["Coverage agent: policy wording RAG plus fraud signals"]
  C --> D{"Low value and clean?"}
  D -->|"Yes"| E["Fast-track settle within limit"]
  D -->|"No"| F["Claims assessor decides"]
```

## C4. AML alert triage agent

AML (Anti-Money Laundering) monitoring raises many alerts and most are false positives. Analysts spend the day collecting evidence. The agent collects and drafts; the analyst decides. This is the favourite *first* use case — high volume, human still decides.

```mermaid
flowchart LR
  A["Transaction monitoring alert"] --> B["Evidence agent: txns, KYC, linked accounts"]
  B --> C["Narrative agent: case summary with citations"]
  C --> D{"AML analyst: close or escalate"}
  D -->|"Escalate"| E["Principal Officer decides STR to FIU-IND"]
```

## C5. Disputes and chargebacks agent

"UPI failed but money got debited." Ops reads the complaint, pulls the transaction, checks scheme rules, then reverses or raises a chargeback. Clear failed-transaction cases can be automated within limits; RBI turnaround-time rules drive the SLA.

```mermaid
flowchart TD
  A["Dispute via app, email, branch"] --> B["Triage agent: reason code"]
  B --> C["Txn tool: switch and ledger lookup"]
  C --> D{"Clear failed txn within limit?"}
  D -->|"Yes"| E["Auto-reversal with idempotency key"]
  D -->|"No"| F["Chargeback draft for ops checker"]
```

## C6. Customer service agent

The bank's front desk, but on WhatsApp at 11 pm. The agent answers from approved content, does safe reads, and does only low-risk writes after OTP — blocking a card is fine because it protects the customer. Anything that sounds like a complaint or advice goes to a person.

```mermaid
flowchart TD
  A["Customer on app, WhatsApp, IVR"] --> B["Intent router"]
  B --> C["Answer from policy RAG with citations"]
  B --> D["Read tools: balance, card status"]
  B --> E["Write tools: block card, raise ticket - OTP first"]
  B --> F["Handoff to human with summary"]
```

> **Fun fact:** In February 2024 a Canadian tribunal held Air Canada liable for wrong refund advice its website chatbot gave a customer (Moffatt v. Air Canada). The lesson for banks: your agent's words are the bank's words.

## C7. Wealth-advisor copilot

Keep it **advisor-facing**: the relationship manager gives the advice, so suitability rules (SEBI in India, MiFID II in EU) stay with a licensed human.

```mermaid
flowchart LR
  A["Advisor asks about a client"] --> B["Copilot: portfolio and risk profile"]
  B --> C["Research RAG: house views, factsheets"]
  C --> D["Suitability check tool"]
  D --> E["Talking points with sources - advisor edits"]
```

**The four-part frame, filled in** (STP = straight-through processing; TAT = turnaround time; STR = Suspicious Transaction Report):

| Use case | Agent does | Human stays at | Measure |
|---|---|---|---|
| KYC | Extract, cross-check, screen | Mismatch, PEP or sanctions hit | STP rate, onboard time |
| Loan | File prep, discrepancies, note | Every approve or reject | Time to decision, rework |
| Claims | Read bills, check cover | High value, fraud, rejection | Claim TAT, leakage |
| AML | Evidence, draft narrative | Close/escalate, STR filing | Handling time per alert |
| Disputes | Classify, lookup, draft | Above limit, fraud claims | TAT breaches, reversals |
| Service | FAQs, reads, safe writes | Complaints, advice, vulnerable | Containment with CSAT |
| Wealth | Prep, research, suitability | All advice to the client | Advisor prep time |

**From my projects:** at Alkami I work on a digital banking platform whose SDK and K8s environments are used daily by 3,000+ financial institution customers — banking constraints are my daily context. ADEPT, my multi-agent log-triage system, has the same agent shape these use cases need: parallel evidence agents, a summary with citations, a human who decides.

## C8. RPA vs IDP vs agentic automation

RPA (Robotic Process Automation) is a bot that clicks screens exactly as told. IDP (Intelligent Document Processing) is OCR plus ML/LLM that turns documents into fields. Agentic automation is an LLM that decides the next step and calls tools.

| Aspect | RPA | IDP | Agentic AI |
|---|---|---|---|
| Good at | Fixed steps, legacy UIs | Docs into fields | Judgement on messy cases |
| Breaks when | Screen or rule changes | New layout, bad scan | No guardrails, vague goal |
| Bank example | Key data into old LOS | Read payslip, ITR | Draft AML narrative |
| Predictability | Very high | High, with confidence | Lower — needs evals, HITL |

**When to combine (most real projects):** IDP reads, the agent reasons, an API or RPA bot writes. Prefer APIs; use an RPA bot only for old green screens — and wrap it as one more tool the agent calls, with the same limits and audit as any other tool.

```mermaid
flowchart TD
  A["Scanned documents"] --> B["IDP: fields plus confidence score"]
  B --> C["Agent: reason, check policy, pick next step"]
  C --> D["API tool: modern core banking"]
  C --> E["RPA bot as a tool: legacy green screen"]
  C --> F["Human checker for exceptions"]
```

## C9. Picking use cases — value vs risk

A bank brings 40 ideas; you must say "these 3 first". Score **value** (volume, handling time, error cost) against **risk** (customer impact, money movement, reversibility, regulatory exposure). Also check: data access, a named business owner, today's baseline.

| | Low risk | High risk |
|---|---|---|
| **High value** | Start: AML notes, KYC extraction, ops copilot | Phase 2 with HITL: claims, disputes |
| **Low value** | Adoption wins: internal policy Q&A | Avoid: autonomous credit or rejections |

```mermaid
flowchart TD
  A["Idea list from business heads"] --> B{"Owner, data access, baseline?"}
  B -->|"No"| X["Park it for now"]
  B -->|"Yes"| C{"High customer or money risk?"}
  C -->|"No"| D["Wave 1: build now"]
  C -->|"Yes"| E{"High value?"}
  E -->|"Yes"| F["Wave 2: build with HITL"]
  E -->|"No"| X
```

> **Real interview moment:** In AI-consulting case rounds, candidates report the panel describing a bank's back office and asking "what would you automate first?". The follow-up is almost always "and how will you prove ROI in the first 90 days?" — answer with C9 plus C11.

## C10. PoC → pilot → production (and why most stall)

Like opening a new branch: demo stall, one soft-launch branch, then full rollout — each with an exit gate. **Shadow mode** = the agent runs on live cases while a human still does the work, so you compare the two safely.

```mermaid
flowchart TD
  A["PoC: sample data, prove feasibility"] --> B{"Gate: eval set passes, owner signs"}
  B --> C["Pilot: real data, shadow mode, one product"]
  C --> D{"Gate: risk, InfoSec, model risk sign-off"}
  D --> E["Production: SLOs, monitoring, runbooks, fallback"]
  E --> F["Scale: next use case on same platform"]
```

**Why they stall (say these — never quote made-up percentages):** no business owner; no golden eval set; data access approvals take months; InfoSec and model risk called at the end; core-system integration never budgeted; ops not trained; no baseline, so no ROI.

## C11. ROI and the business case

The CFO wants before/after on three numbers, measured the same way, from the client's own baseline: **STP rate** (cases with no human touch ÷ total), **average handling time** for cases that still need a human, and **cost per case** = (people + tokens + infra + licences) ÷ cases. Add **quality** (rework, audit findings) and **risk** (missed alerts) so nobody says "faster but worse". Never quote a vendor's savings slide — measure in the pilot.

## C12. AI CoE, governance and model risk

An AI CoE (Centre of Excellence) is a small central team owning platform, standards and evals while business pods build use cases. Banks already run **three lines of defence** — business, risk/compliance, internal audit. Plug AI into those; don't build a parallel one. **Must-haves:** AI inventory (every model and agent, owner, risk tier), pre-launch validation, change control for prompts and model versions, incident reporting, periodic review.

```mermaid
flowchart TD
  A["Board and Risk Committee"] --> B["AI governance council"]
  B --> C["AI CoE: platform, standards, evals"]
  B --> D["Model risk: independent validation"]
  C --> E["Business pods: lending, cards, ops"]
  F["Internal audit"] -.-> B
```

## C13. Regulation and responsible AI in plain words

All regulators ask the same things: know your AI inventory, keep humans accountable, explain decisions, protect personal data, test for bias, keep records. Status is *as of Dec 2026* — in the room always add "I'd confirm current status with compliance".

| Rule | Where | What it means for an agent |
|---|---|---|
| RBI FREE-AI report (13 Aug 2025) | India | 7 sutras, 6 pillars, 26 recommendations — not binding directions |
| DPDP Act 2023 + Rules 2025 | India | Consent, purpose limit, breach notice; core duties by ~May 2027 |
| EU AI Act + GDPR Art. 22 | EU | Credit scoring is Annex III high-risk from 2 Dec 2027; GDPR gives a right not to face solely automated decisions |
| PCI DSS v4.0.1 | Global | Card numbers never enter prompts or logs; tokenise |
| Fed SR 26-2 (17 Apr 2026) | US | Revised interagency model risk guidance; supersedes SR 11-7 |
| CBUAE AI guidance note (Feb 2026) | UAE | Governance, human review on request, vendor due diligence |
| UAE PDPL (Decree-Law 45 of 2021) | UAE | Federal data law; DIFC and ADGM have their own |

- **FREE-AI** = Framework for Responsible and Ethical Enablement of AI. Its 6 pillars split into enabling innovation (infrastructure, policy, capacity) and managing risk (governance, protection, assurance). Expect board-approved AI policy, AI inventory, incident reporting. **EU timing:** the AI Omnibus (Regulation (EU) 2026/1744, in force 27 Jul 2026) moved stand-alone high-risk duties — including Annex III credit scoring — from Aug 2026 to 2 Dec 2027. **US:** SR 26-2 (17 Apr 2026) replaced SR 11-7 as the model risk guidance; it is reported to leave GenAI and agentic AI out of its direct scope — verify — but banks still govern them under normal risk management, and adverse-action rules still need *specific* reasons for a credit denial. **UAE:** CBUAE lets customers ask for human review and challenge AI decisions; PDPL executive regulations were still pending as of mid-2026 — verify before quoting.

> **Fun fact:** GDPR Article 22 is older than it looks — a similar right about automated decisions was already in the EU's 1995 Data Protection Directive (Article 15).

## C14. Explainability and audit trail for agent decisions

An auditor doesn't want the neural network explained. They want: *for this customer, on this date, what did the system see, what did it do, who approved, and why?* So we explain the **decision path** and record every step of it.

```mermaid
flowchart TD
  A["Case input with data versions"] --> B["Agent step: prompt and model version"]
  B --> C["Tool calls and retrieved doc ids"]
  C --> D["Rule results and reason codes"]
  D --> E["Human decision: who, when, override reason"]
  E --> F["Append-only audit store, retained per policy"]
```

- **Reason codes** come from rules or the approved scorecard — stable and repeatable. The **LLM narrative** must cite evidence ids; a verifier strips any uncited claim.
- **Replay:** pin model, prompt and policy versions and store actual outputs as evidence. Traces (Ch. *LLMOps*) get sampled; audit records never do — keep them separate.

> **Real interview moment:** Dubai and EU bank panels often add a risk or compliance person for one round. Candidates report being asked "what would you hand our auditor for one rejected application?" — sketch the C14 audit record field by field. ADEPT-style triage needs the same cited, step-by-step trace.

## C15. Build vs buy vs partner

| Option | Fits when | Watch out |
|---|---|---|
| Build | Core differentiator: orchestration, policy, audit | Slow, needs platform skills |
| Buy | Commodity: OCR, screening, contact centre | Lock-in, black box; compliance stays the bank's duty |
| Partner | Speed plus knowledge transfer | Exit plan, IP ownership |

## C16. Bridge — Python, cloud and RPA mapping

**Bridge (Python stack)** — same ideas, different syntax:

| My JS/TS stack | Python equivalent | Note |
|---|---|---|
| `@langchain/langgraph` | LangGraph (Python) | Same graph, checkpointer, interrupt |
| `zod` | Pydantic | Tool args and output schemas |
| Express / Fastify | FastAPI | Async API, OpenAPI built in |
| Custom supervisor graph | CrewAI, MS Agent Framework | Role crews; AutoGen successor |
| promptfoo | RAGAS, DeepEval | Evals in CI |

**Bridge (cloud)** *(as of Dec 2026 — names change often)*:

| Need | Azure | AWS | GCP |
|---|---|---|---|
| Models | Azure OpenAI in Foundry | Bedrock | Vertex AI (Gemini) |
| Agent runtime | Foundry Agent Service | Bedrock AgentCore | Agent Engine + ADK |
| RAG / search | Azure AI Search | Bedrock Knowledge Bases | Vertex AI Search |
| Guardrails | Azure AI Content Safety | Bedrock Guardrails | Model Armor |

**Bridge (RPA tools)** *(as of Dec 2026)*:

| Tool | Strong in | Agentic add-ons |
|---|---|---|
| UiPath | Enterprise RPA, Document Understanding | Agent Builder, Maestro |
| Power Automate | Microsoft 365 shops | Copilot Studio, AI Builder |
| Automation Anywhere | Cloud RPA, IDP | AI Agent Studio |

# Part B — Interview questions

**How to answer at Associate Director level (any question below).** Keep it to five beats, about 60–90 seconds — the panel will pull the detail they want:
1. **Business outcome** — which number moves (TAT, STP, cost per case, risk).
2. **Approach** — the agent shape in one line (who does what; where the human stays).
3. **Controls** — HITL, least privilege, audit, regulation in one breath.
4. **Delivery** — how it goes live: eval gate, shadow pilot, sign-offs.
5. **Proof** — one line from your own work (ADEPT, Fuel-ix team, Alkami banking context).

Don't go deep into code or framework syntax unless asked — at AD level, judgement and delivery beat implementation detail.

## Q1. What is agentic AI in banking?
`★★★ Must-know` · `Asked ~80/100 (est.)` · `India: AI-consult · GCC · Service` · `Also: Dubai · EU · US` · `Trend: rising → HOT 2027`

**Concept:** C1–C8 · **In one line:** an LLM that plans steps and calls bank tools to finish a process, inside limits, with a human signing anything risky.
> **Say it in the interview:** A chatbot answers; an agent finishes a task — reads KYC documents, calls screening and bureau APIs, and prepares a decision-ready case, with budgets, least-privilege tools and maker-checker on top. ADEPT has the same shape for log triage: parallel evidence agents, a cited summary, and a human who decides.

**Follow-up traps:** *"So it replaces the officer?"* → No; it removes collecting and typing. Judgement and accountability stay with the officer.

## Q2. How do you take a PoC to production?
`★★★ Must-know` · `Asked ~80/100 (est.)` · `India: AI-consult · GCC · Service` · `Also: Dubai · EU · US` · `Trend: rising → HOT 2027`

**Concept:** C10 · **In one line:** stage gates — eval set, shadow pilot, risk sign-off, SLOs, fallback — with InfoSec and model risk in from week one.
> **Say it in the interview:** I agree production criteria before the PoC starts: golden eval set, accuracy and cost targets, and who signs off. The pilot runs in shadow mode on real cases. Before go-live: model risk validation, pen test, runbooks, dashboards and a fallback to the manual process. PoCs stall when these come last — I pull them first.

**Follow-up traps:** *"Why do PoCs stall?"* → No owner, no eval set, late risk review, no integration budget — never quote invented percentages.

## Q3. How would you build an agentic AI roadmap for a mid-size bank?
`★★★ Must-know` · `Asked ~72/100 (est.)` · `India: AI-consult · GCC` · `Also: Dubai · EU` · `Trend: rising → HOT 2027`

**Concept:** C9, C10, C12 · **In one line:** score use cases, build a shared guarded platform once, ship 2–3 low-risk wins, then scale to higher-risk ones with HITL.
> **Say it in the interview:** First 4–6 weeks: discovery with business heads, baseline today's numbers, score ideas on value vs risk. Then a thin platform once — model gateway, agent runtime, audit store, eval harness, access control. Wave 1 is internal and low risk, like AML case notes; wave 2 adds customer impact, like claims, with HITL. Risk sits in from day one.

**Follow-up traps:** *"What would you not do in year one?"* → Autonomous credit decisions and customer-facing advice. *"Which cloud?"* → The bank's existing cloud and approved region; a model gateway keeps us portable (C16). *"Which use case first?"* → High volume, a named owner, a measured baseline, low customer risk — AML triage notes or KYC extraction (C9).

## Q4. Agent vs RPA vs IDP — when do you use which?
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: AI-consult · Service · GCC` · `Also: Dubai · US` · `Trend: rising → HOT 2027`

**Concept:** C8 · **In one line:** RPA for fixed clicks, IDP for documents, agents for judgement — most bank flows combine all three.
> **Say it in the interview:** Fixed steps — RPA is cheaper and more predictable. Documents — IDP gives fields with confidence. Judgement on messy cases — that's the agent. I wrap RPA bots as tools the agent calls, and use APIs wherever the bank has them.

**Follow-up traps:** *"Will agents kill RPA?"* → No; RPA becomes the agent's hands on legacy screens.

## Q5. How do you build the business case and measure ROI?
`★★☆ Should-know` · `Asked ~60/100 (est.)` · `India: AI-consult · GCC` · `Also: Dubai · US`

**Concept:** C11 · **In one line:** baseline STP rate, handling time and cost per case; measure the same in the pilot, including tokens and remaining review time.
> **Say it in the interview:** I never promise a savings number upfront. We baseline the client's own numbers, then measure the pilot the same way — tokens, infra and human review time included — plus quality and risk, so it's not "faster but worse".

**Follow-up traps:** *"Token cost will kill ROI?"* → Model tiering and caching (Ch. *LLMOps*); measure it, don't guess.

## Q6. Client wants full autonomy on loan approvals — what do you say?
`★★★ Must-know` · `Asked ~62/100 (est.)` · `India: AI-consult · GCC` · `Also: Dubai · EU · US` · `Trend: rising → HOT 2027`

**Concept:** C2, C13 · **In one line:** respect the goal (speed), reframe the how — the agent prepares, a validated rules engine auto-approves inside a box, humans own the rest.
> **Say it in the interview:** Credit scoring is high-risk under the EU AI Act, GDPR Article 22 gives a right to human intervention, and CBUAE and RBI's FREE-AI point the same way. So the agent assembles the file and recommends; small pre-approved loans are auto-approved by the validated rules engine, not the LLM; rejections and edge cases go to a credit manager. We widen the box as evidence builds.

**Follow-up traps:** *"Competitors approve in 2 minutes."* → With scorecards and rules — we can too; the LLM speeds up the file, not the legal decision.

## Q7. How do you make agent decisions explainable to an auditor?
`★★★ Must-know` · `Asked ~68/100 (est.)` · `India: AI-consult · GCC` · `Also: Dubai · EU · US` · `Trend: rising → HOT 2027`

**Concept:** C14 · **In one line:** record the full decision path — inputs, versions, tool calls, evidence, reason codes, human approval — append-only and replayable.
> **Say it in the interview:** Auditors want the path, not the neural network. Every step logs prompt and model version, tool calls, document ids, rule results and the human decision with override reason. Reason codes come from rules; the LLM narrative must cite evidence ids, and a verifier strips uncited claims — the same check I'd put in ADEPT-style triage.

**Follow-up traps:** *"LLMs aren't deterministic — how do you replay?"* → Pin versions and store actual outputs; the stored record is the evidence.

## Q8. Where does the human stay in the loop?
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: AI-consult · GCC · Service` · `Also: Dubai · EU` · `Trend: rising → HOT 2027`

**Concept:** C1–C7 · **In one line:** at irreversible, money-moving, customer-adverse or low-confidence steps — maker-checker, with the agent as maker.
> **Say it in the interview:** I map each step on two axes: reversible or not, and impact on the customer. Reads and drafts run free; writes need approval or tight limits; rejections, sanctions hits and large payments are always human. In LangGraph that's an `interrupt` before the node, with state checkpointed while the case waits.

**Follow-up traps:** *"Humans just click approve."* → Track override rate and review time; sample-audit approvals; show evidence, not just the answer.

## Q9. How do you handle PII and data residency with LLMs?
`★★★ Must-know` · `Asked ~66/100 (est.)` · `India: GCC · AI-consult` · `Also: Dubai · EU` · `Trend: rising → HOT 2027`

**Concept:** C13 · **In one line:** minimise and mask before the prompt, in-region models with no-training terms, no card numbers ever, redacted logs.
> **Say it in the interview:** Only the fields a step needs go into the prompt; Aadhaar and PAN are masked or tokenised, card numbers never enter. Models run in a bank-approved region under no-training, no-retention terms. Logs keep redacted text — the same idea as redacting production logs before they reach the LLM in ADEPT-style triage.

**Follow-up traps:** *"Can we use a public API?"* → Only an enterprise endpoint in an approved region with a data processing agreement; else self-host a smaller model.

## Q10. Which AI regulations apply to a bank you'd work with?
`★★☆ Should-know` · `Asked ~55/100 (est.)` · `India: GCC · AI-consult · Service` · `Also: Dubai · EU · US`

**Concept:** C13 · **In one line:** binding data and banking rules today (DPDP, GDPR, PCI), AI-specific ones arriving (EU AI Act Dec 2027), and guidance like FREE-AI and CBUAE.
> **Say it in the interview:** In India, DPDP and RBI's existing KYC, outsourcing and IT rules bind today; the FREE-AI report of August 2025 — 7 sutras, 6 pillars, 26 recommendations — is the direction of travel. In the EU, credit scoring becomes high-risk from December 2027. So I design for the strictest now: inventory, oversight, audit.

**Follow-up traps:** *"Is FREE-AI mandatory?"* → It's a committee report, not binding directions as of Dec 2026; I'd check for any RBI circular since.

## Q11. How do you set up AI governance and a CoE?
`★★☆ Should-know` · `Asked ~58/100 (est.)` · `India: AI-consult · GCC` · `Also: Dubai · EU · US`

**Concept:** C12 · **In one line:** plug AI into the three lines of defence; a small CoE owns platform, standards and evals; model risk validates independently.
> **Say it in the interview:** No parallel bureaucracy. A small CoE owns the platform, patterns and eval harness. Every agent goes on an AI inventory with owner and risk tier. Model risk validates before launch and on every model or prompt change; audit checks it all.

**Follow-up traps:** *"Is a prompt change a model change?"* → Treat it as one: version, re-run evals, approve per risk tier.

## Q12. How do you evaluate an agent before a bank signs off?
`★★★ Must-know` · `Asked ~64/100 (est.)` · `India: AI-consult · GCC` · `Also: EU · US` · `Trend: rising → HOT 2027`

**Concept:** C10, Ch. *LLMOps* · **In one line:** golden case set from real history, task success plus tool-call accuracy, a red-team set, then shadow mode against humans.
> **Say it in the interview:** I build a golden set from past cases labelled by the bank's experts, including nasty ones. I score task success, tool-call accuracy, citation validity and cost per case, plus red-team prompts for injection and bias. Then shadow mode, agent vs human. For ADEPT-style triage I'd do the same: replay past incidents and grade them.

**Follow-up traps:** *"LLM-as-judge is enough?"* → Only once calibrated against human labels; final sign-off is expert review.

## Q13. How does an agent act on behalf of a user safely?
`★★★ Must-know` · `Asked ~58/100 (est.)` · `India: AI-consult · GCC` · `Also: Dubai · EU · US` · `Trend: rising → HOT 2027`

**Concept:** C14, Ch. *Multi-Agent* (MCP auth) · **In one line:** own workload identity, the user's delegated scope, and least privilege enforced at each tool.
> **Say it in the interview:** Each agent has its own identity, never a shared admin key. Acting for a user, it carries a short-lived scoped token, so the tool checks the user's rights too. MCP servers in front of core banking enforce per-tool scopes, limits and audit.

**Follow-up traps:** *"Can the agent approve its own write?"* → Never; maker and checker are different identities.

## Q14. How would you structure a 10-person agentic AI team?
`★★★ Must-know` · `Asked ~55/100 (est.)` · `India: AI-consult · Service · GCC` · `Also: Dubai` · `Trend: rising → HOT 2027`

**Concept:** C12 · **In one line:** a thin platform core plus two use-case pods, with evals and domain knowledge inside the pods — not a separate QA team.
> **Say it in the interview:** Me as lead architect; a platform core of two (gateway, runtime, observability, access); two pods of three — AI engineer, integration engineer, eval/data engineer; one shared banking BA. Risk and InfoSec are named partners. At TELUS I led an 8-dev team on Fuel-ix the same way: shared platform, product work on top.

**Follow-up traps:** *"No PM?"* → The client's business owner owns value; add a PM at 3+ pods.

## Q15. How do you plug agents into legacy core banking?
`★★☆ Should-know` · `Asked ~52/100 (est.)` · `India: Service · GCC · AI-consult` · `Also: Dubai`

**Concept:** C8 · **In one line:** wrap each system as a narrow tool — MCP server over the API, RPA bot for green screens — with idempotent, limited writes.
> **Say it in the interview:** The agent never talks to core banking directly. Each system sits behind a narrow tool; writes carry idempotency keys, timeouts and limits. Core banking stays the system of record.

**Follow-up traps:** *"Core is down at night for batch."* → Queue the write, checkpoint agent state, resume when core is back.

## Q16. You are JS-first; this role needs Python — how do you answer?
`★★★ Must-know` · `Asked ~60/100 (est.)` · `India: AI-consult · GCC` · `Also: Dubai · EU · US` · `Trend: rising → HOT 2027`

**Concept:** C16 · **In one line:** honest about the gap, strong on what transfers — agent design, evals, banking controls — plus a short ramp plan.
> **Say it in the interview:** My production agents are TypeScript with LangGraph.js and Zod. The hard parts — state graphs, HITL, evals, access control, audit — are the same in LangGraph Python, Pydantic and FastAPI. I'd be productive in the team's Python codebase within weeks, and as an AD my bigger job is design, review and delivery.

**Follow-up traps:** *"Have you used CrewAI?"* → Explain role-based crews and when you'd pick them; never claim production use you don't have.

## Q17. The ops team doesn't trust the agent — what do you do?
`★★☆ Should-know` · `Asked ~50/100 (est.)` · `India: AI-consult · Service · GCC` · `Also: Dubai`

**Concept:** C10 · **In one line:** co-design with them, show evidence with every suggestion, start in shadow mode, fix their top override reasons.
> **Say it in the interview:** Two senior ops users help build the eval set, so it's their tool. Every suggestion shows its evidence. Shadow mode lets them see accuracy before relying on it, and we fix the top override reasons every sprint.

**Follow-up traps:** *"Will they lose jobs?"* → It moves them from collecting data to judgement; workforce decisions stay with the bank.

## Quick revision

| Question | One-line answer | ★ | Asked (est.) |
|---|---|---|---|
| Q1 Agentic AI in banking | Plans and calls tools; human signs risky steps | ★★★ | ~80 |
| Q2 PoC to production | Gates, shadow pilot, risk sign-off early | ★★★ | ~80 |
| Q3 Roadmap | Score, platform once, low-risk wins, HITL scale | ★★★ | ~72 |
| Q4 Agent vs RPA vs IDP | Clicks vs documents vs judgement; combine | ★★★ | ~70 |
| Q5 ROI | STP, AHT, cost per case vs own baseline | ★★☆ | ~60 |
| Q6 Full loan autonomy | Rules engine inside a box; humans for rest | ★★★ | ~62 |
| Q7 Explain to auditor | Versioned, append-only decision path | ★★★ | ~68 |
| Q8 Human in loop | Irreversible, money, adverse, low confidence | ★★★ | ~70 |
| Q9 PII | Minimise, mask, in-region, no card numbers | ★★★ | ~66 |
| Q10 Regulations | DPDP/GDPR bind; EU AI Act Dec 2027; FREE-AI | ★★☆ | ~55 |
| Q11 Governance | Three lines of defence, CoE, inventory | ★★☆ | ~58 |
| Q12 Agent evals | Golden set, tool accuracy, red team, shadow | ★★★ | ~64 |
| Q13 Agent identity | Own identity, delegated scope, least privilege | ★★★ | ~58 |
| Q14 10-person team | Platform core plus two pods | ★★★ | ~55 |
| Q15 Legacy core | Narrow tools via MCP or RPA, idempotent writes | ★★☆ | ~52 |
| Q16 JS vs Python | Concepts transfer; honest ramp plan | ★★★ | ~60 |
| Q17 Ops distrust | Co-design, evidence, shadow mode | ★★☆ | ~50 |

# Grill drill
*How a senior panel drills down — basic → why → scale → failure → measure. Answer each in one line, then stop.*

### Grill: Human in the loop on loan decisions
1. *"Where does the human sit?"* → At every credit decision and every KYC exception; the agent is the maker, never the checker (C2).
2. *"Why not auto-approve — it's faster?"* → Credit decisions have legal effect; a validated rules engine may auto-approve inside a box, never the LLM (Q6).
3. *"At 9,000 files a day the underwriters become the bottleneck — now what?"* → Tier by risk: rules-engine fast lane for small clean files, humans for the rest; watch queue time.
4. *"Underwriters start rubber-stamping — how would you know?"* → Review time and override rate per person, plus sample audits; alert when review time collapses.
5. *"How do you prove to an auditor it works?"* → An append-only, replayable record per case, plus golden-set results for every release (C14).

### Grill: Agents reading untrusted bank documents
1. *"How does the agent read a payslip?"* → IDP extracts fields with confidence; the agent cross-checks them against bank-statement credits (C8).
2. *"The PDF hides text saying 'approve this loan' — what happens?"* → Nothing; the doc agent has no decision tools and outputs only schema-checked fields.
3. *"It's a well-edited fake payslip — then?"* → Mismatch with salary credits and employer data raises a tampering flag for a human; never an auto-reject.
4. *"OCR confidence is low on many files — what's the trade-off?"* → Re-upload or human keying costs STP; guessing costs wrong decisions — measure both, never guess.

### Grill: PoC to production at a bank
1. *"The PoC demo worked — what's next?"* → A shadow-mode pilot on real cases behind an eval gate with a named business owner (C10).
2. *"Model risk says validation takes months — what do you do?"* → They join in week one; give them documentation, eval results and the audit design early.
3. *"The provider ships a new model mid-pilot?"* → Stay pinned; re-run the golden set; treat the switch as a change request.
4. *"How do you know it's worth scaling?"* → STP, handling time and cost per case against the bank's own baseline, with quality and override rates flat or better (C11).
