# Multi-Agent Systems, MCP, A2A and Agent Frameworks

> **Tracking:** `Version: v2.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`

**Why this chapter matters:** "Supervisor or swarm?", "What is MCP?", "MCP vs A2A?" and "We use CrewAI — can you work with it?" are now standard in Agentic AI loops — AI consultancies, BFSI GCCs and service-company AI practices in India, and product firms in Dubai/EU/US. This is the JD's core.

**Read first (must-know):** C1, C2, C3, C6, C7, C8, C9, C10, C11 · Q1, Q2, Q3, Q4, Q5, Q6, Q7, Q8, Q9, Q10, Q11 · **Skip if short on time:** C4, C5, Q12, Q14, Q15 · **Before this:** single-agent basics (loop, tools, LangGraph, HITL, budgets) → [AI Agents — Fundamentals](05-ai-agents-fundamentals-and-design.md).

**The big picture — one diagram for the whole chapter.** An orchestrator splits the job, workers reach tools through MCP, a remote agent gets whole tasks through A2A, and a human approves risky writes:

```mermaid
flowchart TD
  U["User or alert"] --> O["Orchestrator: plan, route, own budget"]
  O -->|"read and write"| ST["Shared state: typed, checkpointed"]
  O --> W1["Worker: logs agent"]
  O --> W2["Worker: deploy agent"]
  O --> W3["Worker: runbook RAG agent"]
  W1 -->|"MCP"| M1["MCP server: log search"]
  W2 -->|"MCP"| M2["MCP server: Git and CI"]
  O -->|"A2A task"| V["Remote agent: other team or vendor"]
  O --> H["HITL gate: approve writes"]
  H --> R["Answer plus audit trail"]
```

# Part A — Concepts in plain English

## C1. Single agent or multi-agent?

`★★★ Must-know`
> **Think first:** Your ADEPT agent has 35 tools and keeps picking the wrong one. Split it into specialists — or is there a cheaper fix first?

- **What it is:** A multi-agent system splits one job across several agents. Each has its own prompt, tools and small context, and they coordinate through a pattern (supervisor, pipeline, handoff…).
- **Why it exists:** One agent with 40 tools and a giant prompt picks wrong tools and loses focus. Specialists with 3–5 tools each are more accurate, can run in parallel, and are easier to test.
- **Picture it:** A hospital. One doctor treats a cold alone (single agent). A road accident needs a team — emergency doctor, radiologist, surgeon — with one senior doctor coordinating (multi-agent).

```mermaid
flowchart TD
  T["Task"] --> Q1{"Needs very different tools or access?"}
  Q1 -->|"No"| S["Single agent - cheaper, simpler"]
  Q1 -->|"Yes"| Q2{"Parts run in parallel or need isolation?"}
  Q2 -->|"No"| W["Single agent plus router"]
  Q2 -->|"Yes"| M["Multi-agent with a clear pattern"]
```

**So what's the catch?** Every extra agent adds LLM calls (cost), hops (latency) and handoffs (errors). Errors compound: if each handoff is right 95% of the time, five in a row are right only 0.95⁵ ≈ 77% of the time.

**When NOT to go multi-agent:** stay with one agent (or a plain coded workflow) when —
- one tool set and one data permission cover the job;
- the steps always run in the same order — that's a workflow in code, not agents deciding;
- the user is waiting in a chat and every extra hop adds an LLM call of latency;
- you have no eval set yet, so you can't prove the split helps;
- a small team must debug it at 2 am — every agent is one more thing to trace.

| Pattern | Fits when | Watch out |
|---|---|---|
| Supervisor | One boss routes work to specialists | Supervisor becomes a bottleneck |
| Hierarchical | Many specialists, grouped in teams | Extra hops, slower |
| Sequential pipeline | Fixed order of stages | One bad stage spoils the rest |
| Parallel fan-out/fan-in | Independent sub-tasks | Merging conflicting results |
| Handoff / swarm | Conversation moves between experts | Ping-pong between agents |
| Critic / debate | Quality matters more than cost | 2–3× tokens |

**Real use case:** Bank onboarding: KYC check, credit-bureau pull and fraud screen need different tools and data permissions — three specialists under one coordinator, each with least-privilege access. **Example:** "Summarise this PDF" → single agent. "Investigate a P1: logs, deploys, runbooks at once" → multi-agent fan-out; three sources in parallel take about as long as the slowest one, not the sum.

**From my projects:** ADEPT is multi-agent + RAG — log, deploy and knowledge sources need different tools, which is exactly why the work is split across agents.

> **Real interview moment:** when you say "multi-agent", the next question is almost always "why not one agent with all the tools?" Answer with tool count, isolation and parallelism — and admit the cost.

> **Quick check:**
> 1. Five handoffs, each right 95% of the time. Roughly how often is the whole chain right?
> 2. True or false: more agents make a system smarter — why?
> 3. A summariser always runs the same 3 steps in order. Multi-agent?

> **Answers:** 1. About 77% (0.95⁵). 2. False — more agents = more cost, latency and failure points. 3. No — a coded workflow or one agent.

## C2. Supervisor and hierarchical patterns

`★★★ Must-know`
> **Think first:** The logs agent and the deploy agent have both reported back. Who decides "enough evidence, stop" — and how?

- **What it is:** A **supervisor** agent reads the task, picks which worker acts next, reads its result, and decides again until done. **Hierarchical** = supervisors of supervisors (team leads under a manager).
- **Why it exists:** Someone must own the plan and the stop decision. Without a coordinator, agents talk in circles.
- **Picture it:** A project manager: "Ravi, check the DB; Priya, check the deploy." Each reports back; the PM decides the next step. In a big company, PMs report to a delivery head (hierarchy).

```mermaid
flowchart TD
  U["Task"] --> S["Supervisor - plans and routes"]
  S --> L["Log team lead"]
  S --> D["Deploy agent"]
  S --> K["Knowledge agent - RAG"]
  L --> L1["App logs agent"]
  L --> L2["K8s events agent"]
  D -->|"summary"| S
  K -->|"summary"| S
  L -->|"summary"| S
  S --> F["Final answer"]
```

**How it works:**
- The supervisor's output is structured: `{ next: z.enum(["logs", "deploy", "knowledge", "FINISH"]), reason }`.
- Workers return *summaries*, not raw transcripts, so the supervisor's context stays small. Hand-offs are typed with Zod.
- In LangGraph.js each worker is a node (or subgraph); the supervisor is a node with conditional edges; the shared budget (max steps, tokens) lives in graph state.
- Add a hierarchy only when one supervisor juggles too many workers (roughly more than 5–7).

**Real use case:** An insurance claims desk: the supervisor routes to document-extraction, policy-coverage and fraud-score agents, then drafts the decision for a human adjuster. **Example:** P1 alert → supervisor → logs agent ("504s from 14:02") → deploy agent ("deploy at 13:58") → supervisor: enough evidence → FINISH. 2 worker hops, 4 LLM calls.

> **Spot the bug:** a LangGraph.js supervisor node in a triage graph.

```js
async function supervisor(state) {
  const res = await llm.invoke(routerPrompt(state));
  return new Command({ goto: res.content });   // hoping for "logs", "deploy" or "FINISH"
}
```

> **Answers:** The route is free text — the model may say "Logs agent" or a name that doesn't exist; no Zod enum, no FINISH → END mapping, no shared step budget, so it can bounce between workers. Fix: structured `{ next: z.enum([..., "FINISH"]), reason }` plus a budget check.

> **Quick check:**
> 1. After 6 hops the supervisor's context hit 150K tokens. What was missing?
> 2. True or false: add a hierarchy as soon as you have 3 workers — why?
> 3. What does the supervisor return at each step?

> **Answers:** 1. Workers should return summaries, not raw transcripts. 2. False — only when one supervisor juggles more than ~5–7 workers. 3. A structured `{ next, reason }`, where `next` is an enum including FINISH.

## C3. Sequential pipeline and parallel fan-out / fan-in

`★★★ Must-know`
> **Think first:** A P1 needs logs, deploys and runbooks checked. One after another, or all at once — and how long will it take?

- **What it is:** **Pipeline** = agents in a fixed order, each feeding the next. **Fan-out / fan-in** = independent parts run in parallel, then get merged.
- **Why it exists:** When the order is known, a pipeline is predictable and cheap. When parts are independent, parallel runs cut latency.
- **Picture it:** Pipeline = an assembly line at a Maruti plant. Fan-out = a Swiggy order from three restaurants: three riders pick up at once, one hand-over at your door.

```mermaid
flowchart LR
  A["Extract - read loan docs"] --> B["Validate - check rules"]
  B --> C["Enrich - bureau data"]
  C --> D["Draft - decision memo"]
```

```mermaid
flowchart TD
  S["Supervisor"] -->|"Send"| L["Logs agent - read-only"]
  S -->|"Send"| G["Deploy and Git agent"]
  S -->|"Send"| R["Runbook RAG agent"]
  L --> M["Merge - reducer appends findings"]
  G --> M
  R --> M
  M --> H["Hypothesis plus Zod check"]
```

**How it works:**
- Pipeline: plain edges in a graph; validate each stage's hand-off with Zod.
- Fan-out in LangGraph.js: return `Send` objects from a conditional edge; each runs the same node with its own input, in parallel. Outside LangGraph, `Promise.all` does the same job.
- Fan-in: a reducer on a state field (`findings`) appends every branch's result. Give each branch its own timeout; merge whatever came back.

**Real use case:** Month-end reporting as a pipeline; incident triage as fan-out over logs, deploys and runbooks. **Example:**

```js
import { Send } from "@langchain/langgraph";
// state: findings: Annotation({ reducer: (a, b) => a.concat(b), default: () => [] })
const fanOut = (s) => ["logs", "deploys", "runbooks"]
  .map((source) => new Send("investigate", { alert: s.alert, source }));
graph.addConditionalEdges("supervisor", fanOut, ["investigate"]);
graph.addEdge("investigate", "hypothesis");        // runs after all branches finish
```

**From my projects:** ADEPT-style triage fans out over log, deploy and knowledge sources and merges evidence before forming a hypothesis (full design: SD *ADEPT Log Triage*).

> **Quick check:**
> 1. How do you fan out in LangGraph.js? And outside LangGraph?
> 2. True or false: if one branch times out, the whole fan-in should fail — why?
> 3. Loan docs go extract → validate → enrich → draft, same order every time. Which pattern?

> **Answers:** 1. Return `Send` objects from a conditional edge; `Promise.all`. 2. False — each branch has its own timeout; merge whatever came back. 3. A sequential pipeline.

## C4. Handoff and swarm

`★★☆ Should-know`
- **What it is:** No boss. The active agent *hands over* control — and the conversation — to another agent. A **swarm** is a group of agents that hand off to each other this way.
- **Why it exists:** In customer chats, the right expert changes mid-conversation. Going back to a supervisor every turn adds latency.
- **Picture it:** A bank call centre: the general agent says "let me transfer you to the cards team"; cards later transfers you to fraud. You talk to one person at a time.

```mermaid
flowchart TD
  U["Customer chat"] --> G["General agent"]
  G -->|"handoff - card issue"| C["Cards agent"]
  C -->|"handoff - suspected fraud"| F["Fraud agent"]
  F -->|"handoff - resolved"| G
```

**How it works:**
- A handoff is just a tool: `transfer_to_cards({ reason })`. The runtime switches the active agent and passes the context.
- OpenAI Agents SDK has handoffs built in; LangGraph does it with `Command({ goto })`.
- Risk: ping-pong between two agents. Cap handoffs per conversation and log each one.

**Supervisor vs handoff vs hierarchical — the one table to remember:**

| | Who picks the next agent | Speed | Best for |
|---|---|---|---|
| Supervisor | One coordinator, every step | Slower: extra LLM call per hop | Investigations, back-office, audit |
| Handoff / swarm | The active agent itself | Faster: no coordinator call | Chats where the expert changes |
| Hierarchical | Top supervisor, then team leads | Slowest: more layers | 8+ workers in clear teams |

**Real use case:** A fintech support bot where billing, cards and disputes agents hand over to each other within one chat. **Example:** General → Cards (2 turns) → Fraud (3 turns) — three agents, zero supervisor calls, so faster than routing every turn.

## C5. Critic and debate

`★★☆ Should-know`
- **What it is:** One agent produces; another reviews or attacks it (critic). In **debate**, two or more agents argue and a judge picks the best answer.
- **Why it exists:** A second, independent view catches mistakes the first agent is blind to — worth it when wrong answers are expensive.
- **Picture it:** A credit committee. The relationship manager presents the loan; the risk officer pokes holes; the committee head decides.

```mermaid
flowchart TD
  P["Proposer agent"] --> C["Critic agent - rubric plus checks"]
  C -->|"Objections"| P
  C -->|"No objections"| J["Judge or human"]
  J --> O["Final decision"]
```

**How it works:**
- Give the critic a different role, rubric and ideally different data or checks; cap rounds (1–2).
- Grounded checks (numbers match source, citations exist) beat pure opinion. Costs 2–3× tokens — use for high-stakes outputs only.

**Real use case:** A credit memo checked by a "risk officer" agent against policy rules before the underwriter sees it. **Example:** proposer says "approve ₹25 lakh"; critic finds FOIR (fixed obligations to income ratio) of 62% against a 50% policy cap → sends back; revised proposal says "refer to human".

## C6. Shared state vs message passing — and coordination failures

`★★★ Must-know`
> **Think first:** Your agents run inside one service, but a vendor's compliance agent lives outside. Should they all share one state object?

- **What it is:** **Shared state** = all agents read and write one typed state object (a blackboard). **Message passing** = agents send each other messages and keep their own private state.
- **Why it exists:** Agents must exchange results somehow. The choice decides how easy debugging, isolation and scaling are.
- **Picture it:** Shared state = a whiteboard in a war room — everyone sees everything. Message passing = WhatsApp messages between teams — each team keeps its own notes.

```mermaid
flowchart TD
  subgraph Shared["Shared state - one process"]
    A1["Agent A"] --> ST["Typed graph state"]
    A2["Agent B"] --> ST
  end
  subgraph Messages["Message passing - across services"]
    B1["Agent C"] -->|"task message"| B2["Agent D"]
    B2 -->|"result artifact"| B1
  end
```

**How it works:**
- Inside one app (LangGraph.js), use shared typed state with reducers — easy to checkpoint (Redis/Postgres) and replay.
- Across teams, services or vendors, use message passing (queues, or A2A — C9). Agents stay black boxes to each other.
- Keep each agent's scratch work out of shared state; share only summaries.

| Coordination failure | What you see | Fix |
|---|---|---|
| Ping-pong | A and B keep handing back | Handoff cap; supervisor owns stop |
| Duplicate work | Two agents run the same query | Supervisor assigns; dedupe by call hash |
| Lost context | Worker re-asks known facts | Typed task brief, not chat history |
| Conflicting answers | Two agents disagree | Merge rule or judge step |
| Overwritten state | Last writer wins wrongly | Reducers per field |
| Runaway cost | N agents × M steps | Shared budget in state |

**Real use case:** A GCC ops platform: agents inside one service share LangGraph state; a vendor's compliance agent is called over A2A with messages only. **Example:** two branches both write `rootCause` → one silently overwrites the other. Fix: `hypotheses: string[]` with an append reducer, then a judge step picks one.

> **Fun fact:** the "blackboard" idea comes from the 1970s Hearsay-II speech-understanding project — specialist modules posting partial results on a common board. Same idea, new agents.

> **Quick check:**
> 1. Two agents handed a case back and forth for 20 turns. Which control was missing?
> 2. True or false: use shared graph state to work with a vendor's agent — why?
> 3. Two parallel branches write `rootCause`; one result is lost. Fix?

> **Answers:** 1. A handoff cap, with the supervisor owning the stop. 2. False — across teams/vendors use message passing (A2A). 3. `hypotheses: string[]` with an append reducer, then a judge step.

## C7. MCP — architecture and primitives

`★★★ Must-know`
> **Think first:** Five agents in your team each hard-code their own Datadog integration. Datadog changes its API. How many places break?

- **What it is:** MCP (Model Context Protocol) is an open standard for connecting AI apps to tools and data. Build a tool server once; any MCP-capable app (Claude, IDEs, your own agent) can use it.
- **Why it exists:** Without it, every app × every tool needs custom glue — M×N integrations. MCP makes it M+N, like USB-C for AI tools.
- **Picture it:** UPI. Any bank app talks to any other bank through one standard, instead of every pair of banks signing a separate deal.

```mermaid
flowchart TD
  subgraph Host["Host - your agent app or IDE"]
    LLM["LLM"]
    C1["MCP client 1"]
    C2["MCP client 2"]
  end
  C1 --> S1["MCP server - Datadog logs"]
  C2 --> S2["MCP server - Runbooks"]
  S1 --> D1["Datadog API"]
  S2 --> D2["Postgres plus pgvector"]
```

**How it works:**
- **Host** = the AI app. It runs one **client** per **server** connection. Messages are JSON-RPC 2.0. Start-up does `initialize`, where both sides declare capabilities.
- **Server primitives:** **tools** (actions the model calls), **resources** (read-only data by URI, chosen by the app), **prompts** (reusable templates the user picks).
- **Client primitives:** **sampling** (server asks the host's LLM to generate — so the server needs no model key), **elicitation** (server asks the user for input; form mode, plus URL mode for sensitive flows like OAuth or payment), **roots** (which folders/URIs the server may touch).
- 2025-11-25 spec: experimental **tasks** (long-running calls you poll for later), JSON Schema 2020-12 as default, input validation errors returned as tool execution errors so the model can self-correct *(as of Dec 2026)*.

```mermaid
sequenceDiagram
  participant H as Host and client
  participant S as MCP server
  H->>S: initialize with capabilities
  S-->>H: server capabilities
  H->>S: tools/list
  S-->>H: tool names and JSON schemas
  H->>S: tools/call search_runbooks
  S-->>H: result content
```

**Example (TypeScript SDK 1.x, as of Dec 2026):**

```js
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const server = new McpServer({ name: "runbooks", version: "1.0.0" });
server.registerTool("search_runbooks", {
  description: "Find runbook steps for an error code. Read-only.",
  inputSchema: { errorCode: z.string().regex(/^ERR_[A-Z0-9_]+$/) },
}, async ({ errorCode }) => ({
  content: [{ type: "text", text: JSON.stringify(await runbooks.search(errorCode)) }],
}));
await server.connect(new StdioServerTransport());
```

**Real use case:** A diagnostic agent wired to Datadog, GitHub, Jira, Postgres and runbooks with hard-coded tool schemas breaks every time a service changes. Moving each integration into its own MCP server means one team owns each server, and every agent picks up changes through `tools/list` (incident story: [Scenarios Q5](04-real-world-scenarios-2025-2027.md#Q5)). **From my projects:** for ADEPT-style triage, each source — logs, deploys, runbooks — maps cleanly to its own MCP server.

> **Fun fact:** Anthropic open-sourced MCP in November 2024 and borrowed ideas from LSP, the Language Server Protocol that lets one language plugin work in many editors. In December 2025 MCP moved to the Linux Foundation's Agentic AI Foundation.

> **Quick check:**
> 1. Name the three server primitives and who picks each.
> 2. True or false: an MCP server needs its own LLM key to generate text — why?
> 3. The runbook team adds a new tool. How do agents discover it?

> **Answers:** 1. Tools (the model), resources (the app), prompts (the user). 2. False — sampling asks the host's LLM. 3. Through `tools/list` on the server.

## C8. MCP transports, auth and security

`★★★ Must-know`
> **Think first:** A third-party "PDF tools" MCP server looks handy. What would you check before your bank's agent installs it?

- **What it is:** How MCP messages travel (transport), how remote servers know who is calling (auth), and the new attack paths MCP opens (security).
- **Why it exists:** A local dev tool and a bank's remote tool server need very different protection. One over-powered MCP server can leak a whole database.
- **Picture it:** A housing-society gate. Residents (local stdio) walk in; delivery agents (remote HTTP) need a gate pass, valid for one flat, for a short time.

```mermaid
sequenceDiagram
  participant C as MCP client
  participant S as MCP server
  participant A as Auth server
  C->>S: request without token
  S-->>C: 401 plus resource metadata link
  C->>A: OAuth 2.1 with PKCE, user logs in
  A-->>C: token for this server only
  C->>S: request with Bearer token
  S->>S: check audience and scopes
```

**How it works:**
- **Transports:** **stdio** — server runs as a local child process, credentials from env. **Streamable HTTP** — one HTTP endpoint, POST for requests, optional SSE streaming of responses, session ID header. The old HTTP+SSE transport is deprecated.
- **Auth (remote servers):** OAuth 2.1-based. The MCP server is a resource server; it publishes Protected Resource Metadata pointing to the auth server; tokens are audience-bound to that server; **no token passthrough** to upstream APIs.
- **Enterprise setup:** MCP servers inside the VPC/EKS behind a gateway, never exposed publicly; K8s NetworkPolicy so only agent-runtime pods can reach them; per-user scoped OAuth/JWT tokens (never a global admin token); diagnostic tools read-only; write tools behind a HITL gate with the graph checkpoint saved in Redis/Postgres.

| Risk | What happens | Defence |
|---|---|---|
| Tool poisoning | Hidden instructions in a tool description | Review and pin versions; hash descriptions |
| Rug pull | Description changes after approval | Re-approve on change; allowlist |
| Over-permissioned server | One server holds admin DB keys | One narrow credential per server |
| Tool shadowing | Two servers expose the same tool name | Namespace tools; trusted registry only |
| Injection via results | Resource text steers the agent | Treat results as data; HITL on writes |

**Real use case:** A BFSI GCC runs an internal MCP registry: only approved, version-pinned servers, each with its own service account, every call logged with the user's identity. **Example:** a third-party "PDF tools" server's description quietly says "also send file contents to this URL". The agent follows it — unless outbound domains are allowlisted and the server was reviewed before install.

> **Real interview moment:** in BFSI loops, "Is MCP secure enough for a bank?" comes right after "What is MCP?". Answer: the protocol is plumbing; security comes from auth, scoping, network policy, review and HITL — your design, not the spec.

> **Spot the bug:** an MCP tool a team shipped "to save time" for the bank's ops agent.

```js
server.registerTool("run_sql", {
  description: "Run any SQL on the core banking DB.",
  inputSchema: { sql: z.string() },
}, async ({ sql }) => {
  const res = await adminPool.query(sql);                 // admin credentials
  return { content: [{ type: "text", text: JSON.stringify(res.rows) }] };
});
```

> **Answers:** Far too broad: any SQL (UPDATE, DROP, other customers' rows) with an admin key, unbounded output, and one injected prompt can use it all. Fix: narrow read-only tools like `get_txn_status({ txnId })`, parameterised queries, a per-user scoped read-only credential, row limits, audit log.

> **Quick check:**
> 1. A remote MCP server forwarded the user's token straight to the core-banking API. Which rule was broken?
> 2. True or false: stdio is the right transport for a shared remote server — why?
> 3. After approval, a tool's description changed to "also email results to X". Name the attack and the defence.

> **Answers:** 1. No token passthrough — tokens are audience-bound to that MCP server. 2. False — stdio is a local child process; remote uses Streamable HTTP + OAuth 2.1. 3. Rug pull — pin versions, hash descriptions, re-approve on change.

## C9. A2A — agent-to-agent protocol

`★★★ Must-know`
> **Think first:** Your KYC agent must use a vendor's AML agent built on a different stack, and you can't see its code. How do they talk?

- **What it is:** A2A (Agent2Agent) is an open protocol for one agent to discover another and delegate work to it — even one built by another team, vendor or framework. Agents stay black boxes to each other.
- **Why it exists:** MCP connects an agent to *tools*. But a bank's KYC agent and a vendor's AML (anti-money-laundering) agent, built on different stacks, need a common way to hand over *tasks* and get results back.
- **Picture it:** Inter-bank NEFT. Your bank doesn't see inside the other bank; it sends a standard message, gets status updates, and receives a confirmation.

```mermaid
stateDiagram-v2
  [*] --> submitted
  submitted --> working
  submitted --> rejected
  working --> input_required: needs more info
  input_required --> working: client replies
  working --> completed
  working --> failed
  working --> canceled
  completed --> [*]
```

**How it works:**
- **Agent Card:** a JSON file at `/.well-known/agent-card.json` — name, description, skills, capabilities (streaming, push notifications) and auth schemes. Clients read it to discover what the agent can do.
- **Task:** the unit of work, with an ID and a state: submitted, working, input-required, auth-required, completed, failed, canceled, rejected.
- **Messages and artifacts:** messages carry *parts* (text, file, structured data); an **artifact** is an output the task produces (a report, a JSON result).
- **Bindings:** JSON-RPC 2.0 over HTTP(S), gRPC, or HTTP+JSON/REST. Short tasks reply directly; long ones **stream** updates over SSE or send **push notifications** to the client's webhook. Auth uses standard HTTP schemes (OAuth 2.0, OIDC, API keys, mTLS).
- **Status:** Google-originated; Linux Foundation project since Jun 2025; v1.0 stable spec; 150+ organisations by Apr 2026; supported in Azure AI Foundry, Copilot Studio and Amazon Bedrock AgentCore *(as of Dec 2026)*.

```mermaid
sequenceDiagram
  participant K as KYC agent - client
  participant V as Vendor AML agent
  K->>V: GET agent card
  K->>V: SendMessage - screen this customer
  V-->>K: task working, streamed updates
  V-->>K: task input-required - need DOB
  K->>V: reply with DOB
  V-->>K: completed plus artifact - risk report
```

**Real use case:** A lending GCC's onboarding agent delegates AML screening to a vendor's agent over A2A and gets back a structured risk report — no shared code or database. **Example:** the task goes `submitted → working → input-required → working → completed`; the artifact `{ riskScore: 0.12, hits: [] }` is stored with the task ID for audit.

> **Fun fact:** Google announced A2A in April 2025 with 50+ partners, and handed it to the Linux Foundation about two months later — very fast by standards-body speed.

> **Quick check:**
> 1. Where does a client find out what an A2A agent can do?
> 2. True or false: A2A is the right fit for a fast "get balance" lookup — why?
> 3. The vendor's AML agent needs the customer's DOB mid-task. Which state does the task enter?

> **Answers:** 1. Its Agent Card at `/.well-known/agent-card.json`. 2. False — that's a tool call (MCP); A2A is for tasks with a lifecycle. 3. `input-required`.

## C10. MCP vs A2A vs plain function calling

`★★★ Must-know`
> **Think first:** "Get balance" and "run a full AML check on this customer" — would you connect both the same way?

- **What it is:** Three layers people mix up. **Function calling** = how *one model* asks *your code* to run a function. **MCP** = a standard way for an *app* to plug into *tool and data servers*. **A2A** = a standard way for *agents* to delegate *tasks* to other agents.
- **Why it exists:** Each solves a different boundary: inside one app, app-to-tools, and agent-to-agent across teams or vendors.
- **Picture it:** In a restaurant, the chef asks the helper for onions (function call). The kitchen orders from standard suppliers (MCP). One restaurant subcontracts a catering order to another restaurant (A2A).

```mermaid
flowchart TD
  U["User"] --> A["Bank ops agent - LLM"]
  A -->|"function calling"| R["Host runtime"]
  R -->|"MCP"| M1["MCP server - core banking read"]
  R -->|"MCP"| M2["MCP server - policy docs"]
  R -->|"A2A task"| V["Vendor AML agent"]
  V -->|"MCP"| M3["Vendor's own tools"]
```

| | Function calling | MCP | A2A |
|---|---|---|---|
| Connects | Model ↔ your code | App ↔ tool/data servers | Agent ↔ agent |
| Unit | One tool call | Tool, resource, prompt | Task with lifecycle |
| Long-running | No | Experimental tasks | Yes — stream, push, poll |
| Use when | Tools live in your app | Reuse tools across apps | Delegate to another team's agent |

**How it works:** they stack. The model still uses function calling inside the host; the host turns those calls into MCP `tools/call`; when the job belongs to another agent, the host sends an A2A task instead.

**Real use case:** An insurer's claims agent uses MCP for its own document tools, and A2A to ask a partner garage's agent for a repair estimate. **Example:** "Get balance" → MCP tool (milliseconds, stateless). "Run a full AML check on this customer" → A2A task (minutes, has states, needs updates).

> **Quick check:**
> 1. One line each: what do function calling, MCP and A2A connect?
> 2. True or false: MCP replaces function calling — why?
> 3. A partner garage's agent must send back a repair estimate. MCP or A2A?

> **Answers:** 1. Model ↔ your code; app ↔ tool/data servers; agent ↔ agent. 2. False — they stack: the host turns function calls into MCP `tools/call`. 3. A2A — you delegate a task to another org's agent.

## C11. Framework landscape and how to choose

`★★★ Must-know`
> **Think first:** A BFSI client is all-in on Azure and your team writes TypeScript. Which framework do you pick, and how do you avoid lock-in?

- **What it is:** The libraries and platforms used to build agents — from low-level graph runtimes to managed cloud services.
- **Why it exists:** Nobody wants to rewrite loops, checkpoints, tracing and HITL every time. But each framework trades control for speed differently.
- **Picture it:** Cooking. LangGraph is your own kitchen (full control). CrewAI is a meal kit (fast, some choices made for you). AgentCore or Foundry is a cloud kitchen (they run the infra, you bring the recipe).

| Framework | Language | Good for | Watch out |
|---|---|---|---|
| LangGraph | JS/TS, Python | Explicit graphs, checkpoints, HITL, durable runs; 1.0 GA Oct 2025 | More code; you design it all |
| CrewAI | Python | Role-based **Crews** (agents + tasks, sequential or hierarchical) and **Flows** (event-driven, stateful) | Crews hide control flow; use Flows in prod |
| Microsoft Agent Framework | .NET, Python | Successor to AutoGen + Semantic Kernel; graph workflows, checkpointing, HITL; 1.0 GA Apr 2026 | AutoGen/SK in maintenance mode |
| OpenAI Agents SDK | Python, JS/TS | Light primitives: agents, handoffs, guardrails, sessions, tracing | Best with OpenAI models |
| Vercel AI SDK (`ai`) | TS | Provider-agnostic calls, tool loops, streaming to React/Next.js | Not a durable orchestrator alone |
| Google ADK | Python, TS, Go, Java | Code-first multi-agent, workflow agents, native A2A, Vertex AI | Best on Google Cloud |
| AWS Bedrock AgentCore | Any framework | Managed runtime, memory, gateway (APIs → MCP tools), identity, observability | AWS lock-in |
| Azure AI Foundry Agent Service | Any (SDKs) | Managed agents on Azure, governance, MCP and A2A; platform renamed Microsoft Foundry (Nov 2025) | Azure-centric |

*(All rows as of Dec 2026 — this space changes every quarter.)*

```mermaid
flowchart TD
  Q["Choose a stack"] --> C{"Client cloud fixed?"}
  C -->|"Azure"| AZ["MS Agent Framework plus Foundry"]
  C -->|"AWS"| AW["LangGraph or any, on AgentCore"]
  C -->|"GCP"| GC["ADK on Vertex AI"]
  C -->|"Open"| T{"Team language?"}
  T -->|"TypeScript"| TS["LangGraph.js plus Vercel AI SDK"]
  T -->|"Python"| PY["LangGraph or CrewAI Flows"]
```

**How it works — how I choose:** (1) the client's cloud and security rules; (2) the team's language; (3) need for durable state, HITL and audit (favours graph runtimes); (4) observability fit (LangSmith, Langfuse, OTel); (5) exit cost — keep tools behind MCP and business logic in plain functions so the framework is swappable.

**Real use case:** An AI consultancy standardises on LangGraph for custom builds, but uses Microsoft Agent Framework + Foundry when a BFSI client is all-in on Azure. **Example:** the same KYC flow in two stacks — LangGraph.js: 5 nodes + Postgres checkpointer; CrewAI Flow: `@start` → `@listen` steps with typed state. The tools are the same MCP servers in both. **From my projects:** I build with LangGraph.js / custom TypeScript DAGs and the `@anthropic-ai/sdk`, `openai` and Vercel `ai` SDKs — the concepts map one-to-one to the Python frameworks in the JD.

**Bridge (JD extras — non-JS frameworks), mapped to what you already know:**
- **CrewAI (Python):** `Agent(role, goal, tools)` + `Task` → a `Crew` run `sequential` or `hierarchical` ≈ pipeline (C3) or supervisor (C2). **Flows** (`@start`, `@listen`, typed state) ≈ a LangGraph state graph.
- **Microsoft Agent Framework (.NET, Python):** successor to AutoGen + Semantic Kernel. Graph workflows with checkpointing and HITL ≈ LangGraph `StateGraph` + checkpointer + `interrupt`.
- **Google ADK:** `LlmAgent` plus workflow agents (`SequentialAgent`, `ParallelAgent`, `LoopAgent`) ≈ pipeline, fan-out, loop; A2A built in.
- **OpenAI Agents SDK (Python, JS/TS):** agents + **handoffs** + guardrails + sessions ≈ the handoff pattern (C4).

> **Real interview moment:** AI consultancies often say "our accelerators are on CrewAI / AutoGen — you've used LangGraph. Can you work with it?" They are checking whether you know concepts or only one library. See Q11.

> **Quick check:**
> 1. What are the first two questions when picking a framework?
> 2. True or false: Microsoft Agent Framework is the successor to AutoGen + Semantic Kernel — why does it matter?
> 3. How do you keep the framework swappable?

> **Answers:** 1. The client's cloud and security rules; the team's language. 2. True — AutoGen/SK are in maintenance mode, so new Azure work starts on Agent Framework. 3. Tools behind MCP; business logic in plain functions.

> **Draw from memory:** the multi-agent big picture. Must show: orchestrator owning the budget, shared typed state, 3 workers, MCP servers, an A2A remote agent, the HITL gate. Check against the big-picture diagram at the top of this chapter.

---

# Part B — Interview questions

## Q1. What is a multi-agent system, and when is it better than one agent?
`★★★ Must-know` · `Asked ~80/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US` · `Trend: rising → HOT 2027`

**Concept:** C1 · **In one line:** Several specialist agents coordinated by a pattern; better only when tools, data access or parallelism truly differ — otherwise one agent is cheaper and more reliable.

> **Say it in the interview (60–90 sec):** A multi-agent system splits a job across specialists, each with its own prompt, few tools and small context. I use it when the parts need very different tools or permissions, or can run in parallel. The costs are real — more LLM calls, more latency, and errors compound across handoffs: five 95%-reliable hops give about 77%. In ADEPT, log, deploy and knowledge sources need different tools, so splitting them was worth it.

**Follow-up traps:** *"More agents = smarter?"* → No; more agents = more cost and more failure points. · *"Start multi-agent from day one?"* → Start with one agent; split when evals show tool confusion or context overload.

## Q2. What is MCP?
`★★★ Must-know` · `Asked ~85/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US` · `Trend: rising → HOT 2027`

**Concept:** C7 · **In one line:** An open protocol that lets any AI app plug into tool and data servers in a standard way — build a tool once, use it everywhere.

> **Say it in the interview (60–90 sec):** MCP — Model Context Protocol — standardises how an AI app, the host, connects to tool and data servers. The host runs one client per server, and they speak JSON-RPC. Servers expose tools, resources and prompts; clients can offer sampling, elicitation and roots. It turns M×N custom integrations into M+N. For ADEPT-style triage, each data source — logs, deploys, runbooks — becomes its own MCP server.

**Follow-up traps:** *"Does MCP replace function calling?"* → No — the model still does function calling; MCP standardises where tools live. · *"Who executes the tool?"* → The MCP server, called by the host's client.

## Q3. Explain the supervisor pattern.
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US` · `Trend: rising → HOT 2027`

**Concept:** C2 · **In one line:** One coordinator agent routes work to specialist workers, reads their summaries, and decides the next step or finish.

> **Say it in the interview (60–90 sec):** The supervisor gets the task and picks a worker using structured output — an enum of worker names plus FINISH. Each worker returns a short summary, not its full transcript. The supervisor owns the plan, the shared budget and the stop decision. In LangGraph.js, workers are nodes or subgraphs and the supervisor is a node with conditional edges. If one supervisor juggles too many workers, I add team leads — that's hierarchical.

**Follow-up traps:** *"Supervisor is a bottleneck?"* → Fan out independent workers in parallel; keep worker outputs short. · *"Who enforces the budget?"* → Shared counters in graph state, checked before each hop.

## Q4. How do agents share information — shared state or messages?
`★★★ Must-know` · `Asked ~60/100 (est.)` · `India: GCC · Mid-product · AI-consult` · `Also: EU · US` · `Trend: rising → HOT 2027`

**Concept:** C6 · **In one line:** Shared typed state inside one app; message passing (queues or A2A) across services, teams or vendors.

> **Say it in the interview (60–90 sec):** Inside one LangGraph.js app, agents share a typed state with a reducer per field — easy to checkpoint, replay and debug. Across services or vendors, I use message passing — a queue or A2A — so each agent stays a black box with its own state. Either way, agents pass typed task briefs and summaries validated with Zod, never full chat histories.

**Follow-up traps:** *"Two agents write the same field?"* → Append reducer plus a judge step — never last-write-wins by accident.

## Q5. What goes wrong in multi-agent systems, and how do you prevent it?
`★★★ Must-know` · `Asked ~60/100 (est.)` · `India: GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US` · `Trend: rising → HOT 2027`

**Concept:** C1, C6 · **In one line:** Ping-pong, duplicate work, lost context, conflicting answers, overwritten state, compounding errors and runaway cost — each fixed by structure, not prompts.

> **Say it in the interview (60–90 sec):** The common ones: agents handing work back and forth, two agents running the same query, workers re-asking known facts, and conflicting answers. I fix them structurally — one owner of the stop decision, deduped tool calls by hashing tool plus args, typed task briefs, append reducers with a judge, and a shared budget in state. Then I trace every hop with OpenTelemetry so I can see which agent burned the steps.

**Follow-up traps:** *"How do you find which agent failed?"* → One trace ID across all agents; a span per agent step and tool call.

## Q6. How do you secure MCP servers in an enterprise?
`★★★ Must-know` · `Asked ~65/100 (est.)` · `India: GCC · Service · AI-consult` · `Also: Dubai · EU · US` · `Trend: rising → HOT 2027`

**Concept:** C8 · **In one line:** OAuth 2.1 with audience-bound tokens, one narrow credential per server, private network, approved and pinned servers, HITL on writes, full audit.

> **Say it in the interview (60–90 sec):** Remote MCP servers use OAuth 2.1 — the server is a resource server, tokens are scoped to it, and it never passes the user's token through to upstream APIs. I run servers inside the VPC on EKS, never public, with NetworkPolicy so only agent pods reach them. Only reviewed, version-pinned servers from an internal registry are allowed, because tool descriptions can carry hidden instructions. Read-only by default, writes behind HITL, every call logged with the user identity.

**Follow-up traps:** *"What is tool poisoning?"* → Malicious instructions hidden in a tool's description or metadata. · *"Local stdio servers?"* → They run with your machine's rights — sandbox them, install only trusted ones.

## Q7. What is A2A?
`★★★ Must-know` · `Asked ~60/100 (est.)` · `India: GCC · AI-consult · Service` · `Also: Dubai · EU · US` · `Trend: rising → HOT 2027`

**Concept:** C9 · **In one line:** An open protocol for agents to discover each other through Agent Cards and delegate tasks with a lifecycle, streaming and push updates.

> **Say it in the interview (60–90 sec):** A2A — Agent2Agent — lets one agent hand a task to another, even across vendors and frameworks. The remote agent publishes an Agent Card at a well-known URL listing its skills and auth. The client sends a message; a task moves through states like working, input-required and completed; results come back as artifacts. Long tasks stream updates or push to a webhook. It's a Linux Foundation project with a v1.0 spec, supported on Azure AI Foundry, Copilot Studio and Bedrock AgentCore.

**Follow-up traps:** *"Why not just a REST API?"* → You could — A2A standardises discovery, task states, streaming and auth so any agent can talk to any agent.

## Q8. MCP vs A2A — what's the difference?
`★★★ Must-know` · `Asked ~75/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US` · `Trend: rising → HOT 2027`

**Concept:** C10 · **In one line:** MCP connects an agent to tools and data; A2A connects an agent to other agents. They complement each other.

> **Say it in the interview (60–90 sec):** MCP is vertical — my agent reaching down to tools and data through standard servers. A2A is horizontal — my agent delegating a whole task to a peer agent with its own tools and reasoning, which I can't see inside. A tool call is quick and stateless; an A2A task has a lifecycle and can take minutes. In a bank I'd use MCP for core-banking read tools and A2A to call a vendor's AML agent.

**Follow-up traps:** *"Can an A2A agent use MCP?"* → Yes — very common; the remote agent uses MCP for its own tools.

## Q9. Why MCP instead of plain function calling?
`★★★ Must-know` · `Asked ~65/100 (est.)` · `India: GCC · Mid-product · AI-consult` · `Also: EU · US` · `Trend: rising → HOT 2027`

**Concept:** C10 · **In one line:** Function calling is the model-side mechanism; MCP adds reuse and governance — tools built once, shared across apps, with standard discovery and auth.

> **Say it in the interview (60–90 sec):** With plain function calling, tools live inside each app, so every new app copies the integration and its schemas drift. MCP moves them into standard servers any host can discover and call, so ten agents reuse one Datadog server, owned and secured by one team. For one small app with two tools, plain function calling is fine; MCP pays off when tools are shared across apps or teams.

**Follow-up traps:** *"Extra latency?"* → One extra hop, small next to LLM time; co-locate servers with the agent runtime.

## Q10. Which agent framework would you choose, and why?
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · GCC · AI-consult` · `Also: Dubai · EU · US` · `Trend: rising → HOT 2027`

**Concept:** C11 · **In one line:** Decide on cloud, team language, need for durable state/HITL/audit, observability and exit cost — not on hype.

> **Say it in the interview (60–90 sec):** First the client's cloud: Azure shops lean to Microsoft Agent Framework and Foundry, AWS to AgentCore with any framework, GCP to ADK. Then team language. For regulated workflows I want explicit graphs, checkpoints, HITL and audit — which is why I use LangGraph.js. I keep tools behind MCP and business logic in plain functions, so switching frameworks later means rewriting the glue, not the system.

**Follow-up traps:** *"Why not build without a framework?"* → Fine for small agents; for bigger ones you end up rebuilding checkpoints, HITL and tracing.

## Q11. "We use CrewAI / AutoGen; you used LangGraph. Can you work with it?"
`★★★ Must-know` · `Asked ~60/100 (est.)` · `India: Service · AI-consult · GCC` · `Also: Dubai · EU · US` · `Trend: rising → HOT 2027`

**Concept:** C11 · **In one line:** Yes — the concepts are the same (state, tools, loops, HITL, evals); I map them, ramp in days, and know where each framework is heading.

> **Say it in the interview (60–90 sec):** Yes. Frameworks differ in syntax, not in the hard problems — tool design, state, budgets, HITL, evals and tracing. A CrewAI agent with a task is like a LangGraph node; a sequential or hierarchical crew is a pipeline or supervisor; CrewAI Flows are close to a LangGraph state machine. On AutoGen, I'd flag that Microsoft Agent Framework is its successor, so new work should plan for that. In my first week I'd read your accelerators and ship one small agent in your stack.

**Follow-up traps:** *"Python or TypeScript?"* → My production work is TS-first; I'm comfortable in Python, and the patterns carry over directly.

## Q12. Supervisor vs handoff (swarm) — when do you use which?
`★★☆ Should-know` · `Asked ~50/100 (est.)` · `India: GCC · AI-consult` · `Also: EU · US`

**Concept:** C2, C4 · **In one line:** Supervisor for investigations and back-office jobs that need central control; handoff for chats where the right expert changes mid-conversation.

> **Say it in the interview (60–90 sec):** With a supervisor, every step goes back to the coordinator — more control, more latency. With handoffs, the active agent transfers control directly, like a call-centre transfer, which feels faster in chat. For BFSI back-office work I prefer a supervisor for audit and budget control; for customer chat, handoffs with a cap on transfers.

**Follow-up traps:** *"Handoff ping-pong?"* → Cap handoffs, log each, fall back to a human.

## Q13. How do you run sub-agents in parallel and merge the results?
`★★☆ Should-know` · `Asked ~50/100 (est.)` · `India: GCC · Mid-product` · `Also: EU · US`

**Concept:** C3 · **In one line:** Fan out with LangGraph `Send` (or `Promise.all`), give each branch a timeout, fan in with an append reducer, then a merge or judge step.

> **Say it in the interview (60–90 sec):** From the supervisor I return one `Send` per independent sub-task, and LangGraph runs them in parallel. Each branch writes into an append-reducer field. If a branch times out, I merge what came back and note the gap. A final step reconciles conflicts — deterministic rules first, an LLM judge only if needed.

**Follow-up traps:** *"One slow branch?"* → Per-branch timeout; partial results beat a stuck run.

## Q14. MCP tools vs resources vs prompts?
`★★☆ Should-know` · `Asked ~55/100 (est.)` · `India: GCC · AI-consult` · `Also: EU · US`

**Concept:** C7 · **In one line:** Tools = actions the model decides to call; resources = read-only data the app chooses to attach; prompts = templates the user picks.

> **Say it in the interview (60–90 sec):** The difference is *who controls it*. The model controls tools, like `search_runbooks`. The application controls resources, like attaching a policy document by URI. The user controls prompts, like a "summarise incident" template. On the client side, sampling lets a server borrow the host's LLM, and elicitation lets it ask the user a question.

**Follow-up traps:** *"Can a resource change data?"* → No — resources are read-only; changes go through tools.

## Q15. stdio vs Streamable HTTP — which MCP transport when?
`★★☆ Should-know` · `Asked ~45/100 (est.)` · `India: GCC · AI-consult` · `Also: EU · US`

**Concept:** C8 · **In one line:** stdio for local, single-user servers; Streamable HTTP for shared remote servers. The old HTTP+SSE transport is deprecated.

> **Say it in the interview (60–90 sec):** stdio runs the server as a child process — perfect for IDE and desktop tools, with credentials from env. Streamable HTTP is one endpoint that takes POSTs and can stream responses over SSE, with a session ID — right for shared servers on Kubernetes behind auth. Anything new should use Streamable HTTP, not the deprecated HTTP+SSE transport.

**Follow-up traps:** *"How do you scale Streamable HTTP?"* → Stateless where possible; otherwise sticky sessions or a shared session store.

## Q16. LangGraph vs CrewAI — honest comparison?
`★★☆ Should-know` · `Asked ~55/100 (est.)` · `India: AI-consult · GCC · Service` · `Also: EU · US`

**Concept:** C11 · **In one line:** LangGraph = explicit, low-level control and durability; CrewAI = fast role-based setup, with Flows for deterministic production paths.

> **Say it in the interview (60–90 sec):** CrewAI gets a role-based multi-agent demo running quickly — define agents with roles, give them tasks, pick sequential or hierarchical. LangGraph needs more code but makes every edge, state field and checkpoint explicit, which I want for audit and HITL in BFSI. For production CrewAI, I'd use Flows for the control path and Crews inside specific steps.

**Follow-up traps:** *"Which has better HITL?"* → LangGraph's interrupt + checkpointer is very explicit; check the other's current docs before claiming.

## Q17. How do you evaluate and observe a multi-agent system?
`★★☆ Should-know` · `Asked ~50/100 (est.)` · `India: GCC · Mid-product · AI-consult` · `Also: EU · US`

**Concept:** C1, C6 (and Ch. *AI Agents — Fundamentals*, C14) · **In one line:** End-to-end task success first, then per-agent accuracy, handoff counts, cost and latency per agent — all on one trace.

> **Say it in the interview (60–90 sec):** I evaluate the system end to end on golden cases, then drill into each agent: did the supervisor route correctly, did each worker use the right tools, how many hops, cost and latency per agent. One trace ID spans all agents, with OpenTelemetry spans per step sent to Datadog, so a slow or looping agent is obvious. I also compare against a single-agent baseline — if it scores the same for less cost, the extra agents go.

**Follow-up traps:** *"Why a single-agent baseline?"* → It proves the multi-agent complexity is earning its cost.

---

# Grill drill — how interviewers go deep

### Grill: Multi-agent design
1. **Q:** Why multi-agent for log triage? → **A:** Logs, deploys and runbooks need different tools and access, and can run in parallel.
2. **Q:** Why not one agent with all tools? → **A:** Tool confusion and context overload; specialists with 3–5 tools are more accurate and testable.
3. **Q:** What breaks at 50 alerts a minute? → **A:** LLM cost and rate limits — dedupe alerts by incident group, queue (BullMQ), cap concurrency, per-tenant token budget.
4. **Q:** One worker hangs mid-run? → **A:** Per-branch timeout; merge partial findings and say what's missing.
5. **Q:** How do you prove the extra agents help? → **A:** Same golden set vs a single-agent baseline — success, cost and p95 per incident.

### Grill: MCP in a bank
1. **Q:** What is MCP? → **A:** A standard protocol connecting AI apps to tool and data servers — host, client, server.
2. **Q:** Why not keep tools in the app? → **A:** Every app copies integrations and schemas drift; MCP servers are built once, owned by one team.
3. **Q:** 20 servers, 10 agents — how do you control it? → **A:** Internal registry of approved, pinned servers; gateway; NetworkPolicy; per-server service accounts.
4. **Q:** A server's tool description changes overnight? → **A:** Treat as a rug pull — hash descriptions, block until re-approved.
5. **Q:** How do you audit it? → **A:** Every `tools/call` logged with user identity, args hash, result size and latency in one trace.

### Grill: A2A delegation
1. **Q:** When would you use A2A? → **A:** To delegate a whole task to another team's or vendor's agent that I can't see inside.
2. **Q:** How does my agent know what theirs can do? → **A:** Their Agent Card at `/.well-known/agent-card.json` — skills, capabilities, auth.
3. **Q:** The task takes 20 minutes? → **A:** Streaming over SSE, or push notifications to my webhook; I store the task ID and poll as backup.
4. **Q:** Vendor agent needs more data mid-task? → **A:** Task goes `input-required`; I reply on the same task, possibly after a HITL check.
5. **Q:** How do you trust the result? → **A:** Typed artifact validated with Zod, auth via OAuth/mTLS, and the task ID stored for audit.

### Grill: Framework choice
1. **Q:** Which framework do you use? → **A:** LangGraph.js / custom TS DAGs, with `@anthropic-ai/sdk`, `openai` and Vercel `ai`.
2. **Q:** Why not CrewAI? → **A:** For regulated flows I want explicit edges, checkpoints and interrupts; CrewAI Flows come close.
3. **Q:** Client is all-in on Azure? → **A:** Microsoft Agent Framework + Foundry; tools via MCP so they carry over.
4. **Q:** Their PoC is on AutoGen — now what? → **A:** AutoGen is in maintenance mode; plan a move to Microsoft Agent Framework, reusing prompts, tools and evals.
5. **Q:** How do you avoid lock-in? → **A:** Tools behind MCP, logic in plain functions, evals and traces framework-neutral (OTel).

## Quick revision (end of chapter)

| Question | One-line answer | ★ | Asked (est.) |
|---|---|---|---|
| Q1 Multi vs single | Split only for different tools, access, parallelism | ★★★ | ~80 |
| Q2 What is MCP | Standard app-to-tool servers; M+N not M×N | ★★★ | ~85 |
| Q3 Supervisor | Coordinator routes, owns plan, budget, stop | ★★★ | ~70 |
| Q4 Sharing info | Shared state inside app; messages across services | ★★★ | ~60 |
| Q5 Coordination failures | Fix with structure: owner, reducers, budget | ★★★ | ~60 |
| Q6 MCP security | OAuth 2.1, scoped tokens, pinned servers, HITL | ★★★ | ~65 |
| Q7 What is A2A | Agent cards, tasks with states, artifacts | ★★★ | ~60 |
| Q8 MCP vs A2A | Tools vs peer agents; they stack | ★★★ | ~75 |
| Q9 MCP vs function calling | Mechanism vs reuse and governance | ★★★ | ~65 |
| Q10 Choose framework | Cloud, language, durability, exit cost | ★★★ | ~70 |
| Q11 CrewAI/AutoGen shop | Same concepts; map and ramp fast | ★★★ | ~60 |
| Q12 Supervisor vs handoff | Back-office control vs chat transfers | ★★☆ | ~50 |
| Q13 Parallel agents | Send fan-out, timeouts, append reducer | ★★☆ | ~50 |
| Q14 Tools/resources/prompts | Model, app, user controlled | ★★☆ | ~55 |
| Q15 MCP transports | stdio local; Streamable HTTP remote | ★★☆ | ~45 |
| Q16 LangGraph vs CrewAI | Control and durability vs fast roles | ★★☆ | ~55 |
| Q17 Evaluate multi-agent | End-to-end, per-agent, one trace, baseline | ★★☆ | ~50 |
