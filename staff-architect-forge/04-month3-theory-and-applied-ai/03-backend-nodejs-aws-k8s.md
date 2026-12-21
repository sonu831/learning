# Microservices Architecture & Patterns — The Indian Microservices Round

> **Tracking:** `Version: v2.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`

**Why this chapter matters:** The microservices round is one of the most common rounds for lead and architect roles at Indian service companies (TCS, Infosys, Wipro, LTIMindtree), digital-engineering firms (EPAM, Nagarro, Publicis Sapient) and GCCs. Dubai, EU and US loops ask the same patterns, usually inside system design.\
**Linked, not repeated:** event loop, streams, graceful shutdown → [Node.js internals](../../nodejs/01-nodejs-internals-eventloop-streams.md). Postgres locks, Redis, caching → [Databases & Caching](../03-month2-lld-react-python-db/05-db-mongo-postgres-coding-drills.md). SQS, SNS, gateways on AWS → [AWS](../../aws/01-aws-saa-and-microservices-qna.md). Docker, probes, rollouts → [Docker & Kubernetes](../../aws/02-kubernetes-eks-ephemeral-envs.md). Full designs → [Idempotent payments & ledger](../05-month4-staff-system-design/06-idempotent-payment-and-ledger-system.md), [Rate limiter & API gateway](../05-month4-staff-system-design/05-distributed-rate-limiter-and-api-gateway.md).

**Read first (must-know):** C1–C7, C9–C11, C13, C15, C17 · Q1–Q3 (TOP), then Q4–Q18 · **Skip if short on time:** Q32, Q33

**The big picture — one request through a microservices system.** Every box below is a concept in Part A; learn the picture first, then each box.

```mermaid
flowchart TD
  CL["Web and mobile clients"] --> GW["API gateway: TLS, auth, rate limit - C4, C11"]
  GW --> BFF["BFF: one call per screen - C4"]
  BFF -->|"sync REST or gRPC - C3"| OS["Order service"]
  OS -->|"timeout, retry, breaker - C5"| PS["Payment service"]
  OS --> ODB[("Order DB + outbox - C6, C7")]
  PS --> PDB[("Payment DB, own data - C6")]
  ODB -->|"relay publishes events"| MQ["Broker: RabbitMQ or Kafka - C9"]
  MQ --> NS["Notification: idempotent consumer - C7"]
  OT["Traces, logs, metrics - C13"] -.-> OS
```

# Part A — Concepts in plain English

## C1. Monolith vs modular monolith vs microservices
`★★★ Must-know`
> **Think first:** A 6-person team asks you to build a lending MVP as 12 microservices. What do you tell them?

**What it is:** A monolith is one deployable app with one database. A modular monolith is still one deployable, split inside into strict modules (orders, payments, users) that talk only through public functions. Microservices are small services, each owning one business capability and its data, deployed on their own.\
**Why we need the choice:** Match the architecture to team size and scale. Microservices buy independent deploys and scaling; you pay with network calls, split data and more ops.\
**Picture it:** A monolith is one big joint-family kitchen — easy to coordinate, but one spill stops dinner for everyone. Microservices are a food court — each stall has its own kitchen, but now you need tokens, billing and a manager.
```mermaid
flowchart LR
  A["Monolith: one app, one DB"] -->|"code gets tangled"| B["Modular monolith: strict modules"]
  B -->|"teams, scale or compliance differ"| C["Microservices: own code, DB, deploy"]
```
**How it works:**
- Start with a modular monolith when you have one or two teams or the domain is still changing. Module boundaries become future service boundaries.
- Split a module out only for a real reason: different scaling, different release speed, a separate team, or a compliance boundary (payments under PCI DSS, the card-data security standard).
- Don't split when one small team owns everything, you have no CI/CD and tracing yet, or every feature touches all services together. That last one is a **distributed monolith** — the pain of both, the gain of neither. In short: microservices are an organisation tool first (Conway's law — systems copy the shape of the teams that build them), a technical tool second.

**Real use case:** In a Swiggy-style app, menu browsing far outweighs order placing, and payments need separate audit. So catalog, order and payment become services; restaurant onboarding can stay a modular monolith.\
**Example:** A 6-person team builds a lending MVP as a Node modular monolith (`modules/loan`, `modules/kyc`, `modules/notify`, own tables, no cross-module joins). In year two KYC gets a vendor integration, its own team and a stricter SLA — so KYC is extracted first, with almost no rewrite.\
**From my projects:** Alkami SDK Dockerization and K8s ephemeral environments (used daily by 3,000+ financial institution customers) show you know the ops cost: every deployable needs a cheap way to run and test alone.
> **Fun fact:** In 2023 Amazon's Prime Video team wrote that moving one monitoring service from many distributed serverless parts into a single process cut its infrastructure cost by over 90%. Microservices are a tool, not a religion.

> **Quick check:**
> 1. Name four real reasons to split a module out as a service.
> 2. True or false: if every feature touches all services together, your split is fine — why?
> 3. One small team, no CI/CD or tracing yet, a changing domain. Which architecture?

> **Answers:** 1. Different scaling, release speed, a separate team, a compliance boundary. 2. False — that's a distributed monolith. 3. A modular monolith.

## C2. Finding service boundaries — business capability and DDD
`★★★ Must-know`
> **Think first:** In a bank, "customer" means a KYC record, a borrower and a cardholder. One shared Customer table for all three?

**What it is:** Decomposition means deciding what goes into which service. Two ways: by **business capability** (what the business does — ordering, billing, delivery) and by **DDD bounded context** (Domain-Driven Design: an area where a word has one clear meaning and one model).\
**Why we need it:** Wrong boundaries are the costliest mistake. If two services always change together or call each other on every request, the line is wrong.\
**Picture it:** In a bank, "customer" is a KYC record at the onboarding desk, a borrower at the loans desk, a cardholder at the cards desk. Each desk keeps its own file — that's a bounded context.
```mermaid
flowchart LR
  K["Onboarding context: customer = KYC record"] -->|"CustomerVerified"| L["Loans: customer = borrower"]
  K -->|"CustomerVerified"| C["Cards context: customer = cardholder"]
```
**How it works:**
- Run event storming with domain experts: stick domain events ("OrderPlaced", "PaymentFailed") on a wall in time order. Clusters of events become candidate contexts.
- One bounded context → one service (or a few). It owns its data and its words (the "ubiquitous language").
- Between contexts share only IDs and events, never tables. Use an anti-corruption layer (a translator) at legacy edges so the old model doesn't leak in. Check: high cohesion inside, loose coupling outside, one team can own it end to end.

**Real use case:** An insurance GCC splits Policy, Claims and Billing. Claims keeps a read-only policy snapshot fed by events, not a call to Policy per claim.\
**Example:** Swiggy-style split: Order (cart, order states), Restaurant (menu, availability), Delivery (rider, route), Payment. "Order" inside Delivery is just pickup, drop and rider — it never needs cart items.\
**From my projects:** On the TELUS translation platform (Next.js + Node.js REST for a Chrome extension and Zendesk/Helpshift plugins), explain the real line between core translation APIs and channel integrations.

> **Quick check:**
> 1. What is a bounded context?
> 2. True or false: two contexts may share a table if they're careful — why?
> 3. Claims needs policy data on every claim. Call Policy each time, or what?

> **Answers:** 1. An area where a word has one clear meaning and one model. 2. False — share only IDs and events, never tables. 3. Keep a read-only policy snapshot fed by events.

## C3. Sync vs async communication — REST, gRPC, events
`★★★ Must-know`
> **Think first:** Order → Payment → Inventory → Notification are all sync calls, and Notification is down. Should orders fail?

**What it is:** Sync means the caller waits for the answer (REST over HTTP, gRPC). Async means the caller drops a message on a broker (RabbitMQ, Kafka, SQS) and moves on.\
**Why we need it:** Sync calls chain availability: four services at 99.9% in one chain give about 99.6%. Async decouples time — the receiver can be down and catch up.\
**Picture it:** Sync is a phone call — both must be free at the same moment. Async is WhatsApp — you send, they reply when free.
```mermaid
sequenceDiagram
  participant U as App
  participant O as Order service
  participant P as Payment service
  participant B as Broker
  U->>O: POST /orders
  O->>P: sync - authorise payment
  P-->>O: approved
  O->>B: publish OrderPlaced, consumers read later
  O-->>U: 201 Created
```
**How it works:**
- **REST** (JSON over HTTP): simple, cacheable, every tool supports it — the default for public and partner APIs.
- **gRPC** (HTTP/2 + Protobuf binary contracts): fast, typed, supports streaming — good for chatty internal calls. Browsers need gRPC-Web or a gateway.
- **Events** say "something happened" (OrderPlaced) and the publisher doesn't know who listens. **Commands** say "please do this" (ChargeCard) to one known receiver. Rule of thumb: sync when the user needs the answer now (price, auth, payment approval); async for side effects (SMS, loyalty points, search index, analytics). GraphQL fits at the edge (BFF), rarely between services.

**Real use case:** In a UPI payment the app needs a sync answer — debited or not. SMS, rewards and statement updates go async.\
**Example:** Chain Order → Payment → Inventory → Notification, each 99.9%: 0.999⁴ ≈ 99.6%, about 35 hours down a year versus ~9 for one service. Make Notification async and it leaves the chain.\
**From my projects:** TELUS had a Node REST translation API and a low-latency voice app — a story for when plain request/response is enough and when it isn't.
> **Real interview moment:** In service-company rounds the opener is often "how do your services talk to each other?" The quick follow-up: "the second service is down — what happens to the first?" That is your cue for timeouts, retries and sagas (C5, C6).

> **Quick check:**
> 1. Event vs command — what's the difference?
> 2. True or false: four sync services at 99.9% each give 99.9% overall — why?
> 3. After a UPI payment: debit result, SMS, rewards. Which one is sync?

> **Answers:** 1. Event = "it happened", publisher doesn't know listeners; command = "do this", one receiver. 2. False — 0.999⁴ ≈ 99.6%. 3. Only the debit result.

## C4. API gateway, BFF and service discovery
`★★★ Must-know`
> **Think first:** A bank's mobile home screen makes 4 calls over 4G and takes 3 s. Where would you fix it?

**What it is:** An **API gateway** is the single front door: TLS, auth, rate limiting, routing, request logs. A **BFF** (Backend for Frontend) is a thin API per client type (web, mobile, partner) that shapes data for that screen. **Service discovery** is how a service finds the current addresses of another service.\
**Why we need it:** Without a gateway every service re-does auth and limits, and clients know 20 URLs. Without discovery, pods get new IPs and hard-coded addresses break.\
**Picture it:** The gateway is the society security gate — checks ID, sends you to the right tower. The BFF is a concierge for each kind of visitor. Discovery is the intercom directory that is always up to date.
```mermaid
flowchart TD
  W["Web app"] --> G["API gateway: TLS, auth, rate limit, routing"]
  M["Mobile app"] --> G
  G --> BW["Web BFF"]
  G --> BM["Mobile BFF"]
  BW --> O["Order service: 3 pods"]
  BM --> O
  BM --> C["Catalog service: 5 pods"]
  D["Discovery: K8s DNS or Consul"] -.->|"current pod IPs"| BM
```
**How it works:**
- Gateways: AWS API Gateway, Kong, NGINX, Envoy-based; on K8s an Ingress or Gateway API controller. Keep it thin — no business logic.
- A BFF fans out calls in parallel inside the data centre and trims payloads, so one mobile screen is one call over the slow network. Owned by the frontend team; GraphQL often lives here.
- **Server-side discovery:** client calls a stable name, a load balancer picks a healthy pod (K8s Service + CoreDNS + kube-proxy, AWS ALB). **Client-side:** client asks a registry (Consul, Eureka) and picks an instance itself (round robin, least connections). Health checks remove dead instances; readiness probes decide when a pod gets traffic ([Docker & Kubernetes C6](../../aws/02-kubernetes-eks-ephemeral-envs.md#C6)).

**Real use case:** A bank's gateway enforces OAuth tokens and per-customer limits; the Mobile BFF builds the home screen (balance, last 5 transactions, offers) in one call.\
**Example:** Without a BFF the app makes 4 sequential calls over 4G. With it, the app makes 1 call; the BFF makes the 4 in parallel on the fast internal network.\
**From my projects:** Cvent Passkey/Pago AWS APIs (where you cut cloud deployment cost by 15%) — explain how those APIs were exposed and routed; AWS gateway options are in [AWS C4](../../aws/01-aws-saa-and-microservices-qna.md#C4).

> **Quick check:**
> 1. What belongs in an API gateway, and what doesn't?
> 2. True or false: on K8s you can hard-code another service's pod IPs — why?
> 3. Web and mobile need different payload shapes. What do you add?

> **Answers:** 1. TLS, auth, rate limit, routing, logs — no business logic. 2. False — pods get new IPs; call the K8s Service name via CoreDNS. 3. A BFF per client type.

## C5. Resilience — timeouts, retries, circuit breaker, bulkhead
`★★★ Must-know`
> **Think first:** At a sale the PSP slows down, and soon checkout, catalog and login all time out. Why did one slow PSP take everything down?

**What it is:** Patterns that stop one slow or dead service from taking down everything: timeouts, retries with backoff and jitter, circuit breaker, bulkhead, fallback and rate limiting.\
**Why we need it:** In distributed systems, slow is worse than down. A slow dependency holds sockets and memory; callers pile up and fail too — a cascading failure.\
**Picture it:** IRCTC Tatkal at 10 AM. If everyone keeps hitting refresh, the site dies. A queue token (rate limit), a "come back in 2 minutes" board (circuit breaker) and a separate senior-citizen counter (bulkhead) keep it alive.
```mermaid
stateDiagram-v2
  [*] --> Closed
  Closed --> Open: failures cross threshold
  Open --> HalfOpen: cool-off timer ends
  HalfOpen --> Closed: trial calls succeed
  HalfOpen --> Open: trial call fails
```
```mermaid
flowchart LR
  API["Checkout API"] --> PA["Bulkhead A: 20 slots for PSP calls"]
  API --> PB["Bulkhead B: 50 slots for catalog calls"]
  PA -->|"timeout 2 s, breaker"| PSP["Slow PSP"]
  PA -.->|"breaker open"| FB["Fallback: backup PSP"]
  PB --> CAT["Catalog stays fast"]
```
**How it works:**
- **Timeout** every remote call. No timeout means waiting forever. Budget it: if the API promises 2 s, downstream timeouts must fit inside that.
- **Retry** only idempotent calls (or ones with an idempotency key), 2–3 times, with exponential backoff + jitter (random spread) so retries don't arrive in waves. Retry at one layer only — 3 layers × 3 retries = 27 calls.
- **Circuit breaker:** after N failures, fail fast for a cool-off, then let a few trial calls through (half-open). In Node: the `opossum` library, or let the mesh do it.
- **Bulkhead:** separate pools or concurrency limits per dependency, so a slow PSP (payment service provider) can't eat the connections catalog needs. **Fallback:** cached or default answer ("balance as of 10:02"). **Rate limiting:** token bucket or sliding window in Redis via a Lua script (atomic — no GET/INCR race; [Databases C10](../03-month2-lld-react-python-db/05-db-mongo-postgres-coding-drills.md#C10)), in tiers: per IP, per tenant or API key, per token cost for LLM endpoints; return 429 with `Retry-After` and `X-RateLimit-*` headers. Full design: [Rate limiter & API gateway](../05-month4-staff-system-design/05-distributed-rate-limiter-and-api-gateway.md).

**Real use case:** In a sale, one PSP's latency spikes. Its breaker opens, checkout fails fast or routes to a backup PSP, and catalog stays healthy thanks to separate pools.\
**Example:** waits are random(0–100 ms), then random(0–200), then random(0–400), capped at 2 s.
```js
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function callWithRetry(url, init, retries = 3, baseMs = 100, capMs = 2000) {
  for (let attempt = 0; ; attempt++) {
    try {
      const res = await fetch(url, { ...init, signal: AbortSignal.timeout(1500) });
      if (res.status < 500 && res.status !== 429) return res; // 2xx/4xx: no retry
      if (attempt >= retries) return res;
    } catch (err) {
      if (attempt >= retries) throw err; // timeout or network error
    }
    await sleep(Math.random() * Math.min(capMs, baseMs * 2 ** attempt)); // full jitter
  }
}
```
**From my projects:** With RabbitMQ and Datadog on your stack, tell one real story where a timeout, a retry limit and an alert kept a slow dependency from spreading.

> **Spot the bug:** A customer is debited twice after one slow PSP call. Why?

```js
// Debit ₹1,500; uses callWithRetry() from the example above
async function debit(accountId, amountPaise) {
  return callWithRetry('https://psp.example.com/debits', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ accountId, amountPaise }),
  });
}
```

> **Answers:** POST is not idempotent and there's no idempotency key. The first call debited but timed out, so the retry debited again. Send `Idempotency-Key` (one UUID per payment, same on every retry) — C7.
> **Fun fact:** The circuit breaker pattern was made popular by Michael Nygard's book *Release It!* (2007). Netflix's famous breaker library Hystrix went into maintenance mode in 2018; today Node teams use opossum or let a service mesh do it.

> **Quick check:**
> 1. Name the three circuit-breaker states.
> 2. True or false: retry at every layer to be safe — why?
> 3. A slow PSP eats the connections catalog needs. Which pattern?

> **Answers:** 1. Closed, Open, Half-open. 2. False — 3 layers × 3 retries = 27 calls; retry at one layer. 3. Bulkhead: separate pools per dependency.

## C6. Database per service, 2PC vs saga
`★★★ Must-know`
> **Think first:** Stock is reserved in one service, then payment fails in another. Each has its own DB. What undoes the reservation?

**What it is:** Each service owns its tables; no other service touches them directly. A business transaction across services (order + payment + inventory) can't use one DB transaction, so we use a **saga**: a chain of local transactions, each with a **compensating action** that undoes it.\
**Why we need it:** A shared DB is hidden coupling — one schema change breaks five services. But split data loses cross-service ACID. 2PC (two-phase commit: a coordinator asks every DB to "prepare", then "commit") holds locks across services, blocks if the coordinator dies, and most brokers, NoSQL stores and SaaS APIs can't join it.\
**Picture it:** Booking a trip — train, hotel, cab from three companies. Nobody can lock all three. You book one by one; if the hotel fails, you cancel the train (compensation) and maybe pay a fee — a new action, not an undo.
```mermaid
flowchart TD
  S["Order created: PENDING"] --> I["Inventory: reserve stock"]
  I -->|"ok"| P["Payment: charge"]
  I -->|"out of stock"| X["Order: CANCELLED"]
  P -->|"ok"| D["Order: CONFIRMED"]
  P -->|"declined"| R["Inventory: release stock - compensation"]
  R --> X
```
```mermaid
flowchart LR
  O["Order service"] -->|"OrderPlaced"| I["Inventory service"]
  I -->|"StockReserved"| P["Payment service"]
  P -->|"PaymentDone"| O
  P -->|"PaymentFailed: release stock"| I
```
**How it works:**
- **Choreography:** each service reacts to events (OrderPlaced → Inventory reserves → StockReserved → Payment charges). No central brain; fine for 2–4 steps, but the full flow is hard to see.
- **Orchestration:** one orchestrator (a persisted state machine) tells each service what to do. Easier to monitor and change; use for 4+ steps or money flows. Tools: Temporal, AWS Step Functions, Camunda, or a table-driven state machine.
- Compensations must be idempotent and business-level (refund, release stock). Persist saga state so a crash resumes, not restarts. Put the cheapest-to-undo step first.
- Sagas have no isolation — others see in-between states. Use explicit states (PENDING), reserve-then-confirm, and the outbox (C7) so no event is lost. Reads across services: API composition or an event-fed read model (C8).

**Real use case:** Loan disbursal — KYC verified → credit check → sanction (maker-checker approval) → disburse — fits an orchestrator with a human approval step.\
**Example:**
```js
// Orchestrated saga: run steps in order, compensate done steps in reverse.
// Production: persist state after every step so a restart can resume.
async function runSaga(steps, ctx) {
  const done = [];
  for (const step of steps) {
    try { await step.action(ctx); done.push(step); } catch (err) {
      for (const s of done.reverse()) await s.compensate(ctx); // idempotent
      throw err;
    }
  }
}
// runSaga([{ action: reserveStock, compensate: releaseStock },
//          { action: charge, compensate: refund }], { orderId: 42 });
```
**From my projects:** On Alkami, any money movement is a saga candidate — explain it with states and compensations, and say where an orchestrator beats events.
> **Fun fact:** Sagas are older than microservices by decades — the idea comes from a 1987 database paper, "Sagas" by Garcia-Molina and Salem, about long-running transactions.

> **Quick check:**
> 1. Choreography vs orchestration — when do you pick each?
> 2. True or false: a compensation is an exact undo — why?
> 3. Why not 2PC across order, payment and the PSP?

> **Answers:** 1. Choreography for 2–4 simple steps; orchestration for 4+ steps or money flows. 2. False — it's a new business action (refund, maybe a fee). 3. Locks across services, blocks if the coordinator dies; PSPs and brokers can't join.

## C7. Transactional outbox, inbox and idempotency keys
`★★★ Must-know`
> **Think first:** The order was saved, then the pod crashed before publishing OrderPlaced. Who ever learns about that order?

**What it is:** **Outbox:** write the business row and the event row in the same local DB transaction; a relay publishes the event later. **Inbox** (idempotent consumer): the consumer records processed message IDs so a duplicate does nothing. **Idempotency key:** a client-sent unique key so a retried API call doesn't run twice.\
**Why we need it:** The dual-write problem — "save order, then publish event" — breaks if the process dies in between. Brokers deliver at-least-once and clients retry, so duplicates are normal.\
**Picture it:** A kirana shopkeeper writes the sale and the "send to supplier" note on the same page, in one go. The delivery boy picks notes later. If a note comes twice, the supplier checks its number and ignores the repeat.
```mermaid
flowchart LR
  API["Order API"] -->|"one DB transaction"| DB[("orders + outbox")]
  DB --> RL["Relay: poller or CDC"]
  RL --> MQ["RabbitMQ"]
  MQ --> C["Consumer"]
  C -->|"insert message_id, skip if exists"| IN[("inbox table")]
```
```mermaid
sequenceDiagram
  participant A as Mobile app
  participant S as Payment API
  participant D as Postgres
  A->>S: POST /payments, Idempotency-Key k1
  S->>D: save k1 IN_PROGRESS, charge, save response
  S--xA: response lost, network drop
  A->>S: retry with same key k1
  S->>D: k1 found, COMPLETED
  S-->>A: same receipt, no second debit
```
**How it works:**
- Relay: a poller using `FOR UPDATE SKIP LOCKED` ([Databases C4](../03-month2-lld-react-python-db/05-db-mongo-postgres-coding-drills.md#C4)) or CDC (Change Data Capture — e.g. Debezium reading the DB log). Delivery is at-least-once.
- Consumer: in one transaction insert `message_id` into `processed_messages` (primary key, `ON CONFLICT DO NOTHING`) and apply the change. Insert conflicts → duplicate → ack and skip. Ack the broker only after commit.
- Idempotency key on `POST /payments`: store (client_id, key, request hash, status, response). Same key + same body → return stored response. Same key + different body → 422. Still in progress → 409.
- "Exactly-once delivery" doesn't exist over a network. We build at-least-once delivery + idempotent processing = effectively once.

**Real use case:** A ₹1,500 UPI payment: the bank debits, the network drops before the app sees 200 OK. The app retries with the same key and gets the same receipt, not a second debit.\
**Example:**
```js
// Outbox: business row and event row commit together, or not at all
async function placeOrder(pool, order) {
  const db = await pool.connect();
  try {
    await db.query('BEGIN');
    await db.query('INSERT INTO orders (id, amount_paise, status) VALUES ($1, $2, $3)',
      [order.id, order.amountPaise, 'PENDING']);
    await db.query('INSERT INTO outbox (type, payload) VALUES ($1, $2)',
      ['OrderPlaced', JSON.stringify(order)]);
    await db.query('COMMIT');
  } catch (e) { await db.query('ROLLBACK'); throw e; } finally { db.release(); }
}
```
**From my projects:** Banking APIs (Alkami) are where double-submits hurt most — explain idempotency there, on your real Node + Postgres + RabbitMQ stack.

> **Spot the bug:** Orders sometimes exist with no OrderPlaced event ever sent. Why?

```js
const db = await pool.connect(); // inside placeOrder(pool, order)
try {
  await db.query('BEGIN');
  await db.query('INSERT INTO orders (id, status) VALUES ($1,$2)', [order.id, 'PENDING']);
  await db.query('COMMIT');
  await pool.query('INSERT INTO outbox (type, payload) VALUES ($1, $2)',
    ['OrderPlaced', JSON.stringify(order)]);
} catch (e) { await db.query('ROLLBACK'); throw e; } finally { db.release(); }
```

> **Answers:** The outbox insert runs after COMMIT, on another pool connection — outside the transaction. A crash in between saves the order with no event (dual write). Insert into outbox on `db` before COMMIT.
> **Real interview moment:** GCC and fintech panels love this: "Payment went through, but the order service crashed before saving. What does the customer see?" They want outbox + idempotency key + a reconciliation job, then ask "what if the event comes twice?"

> **Quick check:**
> 1. What does the inbox table store, and why?
> 2. True or false: brokers deliver exactly once, so consumers needn't dedupe — why?
> 3. A retry has the same Idempotency-Key but a different body. What do you return?

> **Answers:** 1. Processed message IDs, so a duplicate does nothing. 2. False — at-least-once delivery + idempotent processing = effectively once. 3. 422.

## C8. CQRS and event sourcing
> **Think first:** An auditor asks for a wallet's balance as it was on 1 March. With only a `balance` column, can you answer?

**What it is:** **CQRS** (Command Query Responsibility Segregation) separates the write model (commands, rules) from the read model (queries, flattened views). **Event sourcing** stores every change as an immutable event (Deposited 500, Withdrew 200) and builds current state by replaying them.\
**Why we need it:** Reads and writes differ in shape and load — a dashboard wants a joined view, writes want strict rules. Event sourcing adds a full audit trail and "state as of any date", which ledgers love.\
**Picture it:** A bank passbook — entries are written once, never erased; the balance is just the sum. The mini-statement printout is the read view made from it.
```mermaid
flowchart LR
  CMD["Command: Withdraw 200"] --> W["Write model: check rules"]
  W --> ES[("Event store: append-only")]
  ES --> PR["Projector"]
  PR --> RV[("Read view: balance, statement")]
  Q["Query: get statement"] --> RV
```
**How it works:**
- CQRS can be light (same DB, separate read queries or views) or heavy (separate read store such as Elasticsearch or Mongo, updated by events). Read views are eventually consistent. Event sourcing: state = replay of events. Take snapshots every N events to avoid replaying millions. Events live forever, so event schema versioning is the hard part.
- Worth it for ledgers, audit-heavy domains and many read shapes. Not worth it for CRUD admin screens or small teams. CQRS without event sourcing is common; event sourcing almost always needs CQRS.

**Real use case:** A wallet keeps an append-only ledger (write side) and a statement view plus a fraud view built from the same events.\
**Example:** Events Deposited ₹500, Withdrew ₹200 → `events.reduce(...)` gives balance ₹300; a "balance on 1 March" is the replay up to that date.\
**From my projects:** If Fuel-ix AI usage analytics was a reporting view separate from transactional writes, it's your CQRS-style example — describe it as built.

> **Quick check:**
> 1. CQRS in one line.
> 2. True or false: event sourcing suits a simple CRUD admin screen — why?
> 3. Replaying millions of events is slow. Fix?

> **Answers:** 1. Separate the write model (commands, rules) from the read model (views). 2. False — schema versioning and projections cost more than they give there. 3. Snapshots every N events.

## C9. Messaging — RabbitMQ vs Kafka vs SQS, DLQ
`★★★ Must-know`
> **Think first:** Order 42's Shipped event was processed before Paid. What did the producer get wrong?

**What it is:** Brokers carry async messages. **RabbitMQ** is a smart broker with exchanges routing into queues. **Kafka** is a distributed append-only log that consumers read at their own offset. **Amazon SQS** is a fully managed queue.\
**Why we need it:** The choice decides ordering, replay, throughput and ops cost. Every broker needs a plan for messages that keep failing (poison messages): the DLQ (dead-letter queue).\
**Picture it:** RabbitMQ is a post office sorting letters into boxes; once collected, a letter is gone. Kafka is a newspaper archive — everyone reads at their own speed and can go back to last week. SQS is Amazon running the post office for you.

| | RabbitMQ | Kafka | Amazon SQS |
|---|---|---|---|
| Model | Exchanges → queues, push | Partitioned log, pull | Managed queue, pull |
| Ordering | Per queue (one consumer) | Per partition (by key) | FIFO queues per group |
| Replay | No after ack (Streams: yes) | Yes, by offset, in retention | No |
| Best for | Task queues, routing, retries | Event streams, many readers | AWS-native, zero ops |

```mermaid
flowchart LR
  P["Producer"] --> Q["Main queue"]
  Q --> C["Consumer"]
  C -->|"fails, attempt under 3"| R["Retry queue with delay"]
  R --> Q
  C -->|"fails 3 times"| D["DLQ"]
  D --> A["Alert, inspect, replay after fix"]
```
```mermaid
flowchart LR
  PR["Producer: key = orderId"] --> P0["Partition 0"]
  PR --> P1["Partition 1"]
  PR --> P2["Partition 2"]
  P0 --> C1["Consumer 1, group payments"]
  P1 --> C1
  P2 --> C2["Consumer 2, group payments"]
```
**How it works:**
- **RabbitMQ:** exchange (direct, topic, fanout) → queues; manual ack after work; `prefetch` caps unacked messages per consumer; quorum queues for durability; a DLX (dead-letter exchange) catches rejected or expired messages.
- **Kafka:** topics split into partitions; the key picks the partition, so one order's events stay in order; a consumer group shares partitions; commit offsets after processing. A poison message blocks its partition, so use retry and DLQ topics.
- **SQS:** visibility timeout hides a message while a consumer works; `maxReceiveCount` in the redrive policy moves it to a DLQ; Standard is at-least-once, FIFO keeps order per group → [AWS C7](../../aws/01-aws-saa-and-microservices-qna.md#C7).
- Poison messages: bounded retries, then DLQ, an alert and a replay tool. Never requeue forever. Honest line: "I used RabbitMQ in production; I'd pick Kafka when I need replay, many independent consumers, or very high event volume."

**Real use case:** Payments: RabbitMQ for command-style work (webhooks, statements) with per-message retry; Kafka for a transaction event stream feeding fraud, analytics and ledger read models.\
**Example:** Order 42's events (Created, Paid, Shipped) keyed by `orderId` land in one Kafka partition and are read in order. With random keys, Shipped can be processed before Paid.\
**From my projects:** RabbitMQ is on your stack (plus BullMQ and n8n queue mode) — talk prefetch, ack-after-commit and Datadog DLQ alerts from what you ran.
> **Fun fact:** Kafka was built at LinkedIn and open-sourced in 2011. Jay Kreps named it after the writer Franz Kafka because it is "a system optimised for writing".

> **Quick check:**
> 1. How does Kafka keep one order's events in order?
> 2. True or false: requeue a failing message until it succeeds — why?
> 3. You need replay and many independent readers of payment events. Which broker?

> **Answers:** 1. Same key (`orderId`) → same partition, read in order. 2. False — bounded retries, then DLQ, alert and replay. 3. Kafka.

## C10. API design — REST, versioning, pagination, errors
`★★★ Must-know`
> **Think first:** A Zendesk plugin breaks because you renamed `status` to `state` in your API. How should that change have shipped?

**What it is:** Rules that make HTTP APIs predictable and safe to change: resource URLs, the right verbs and status codes, versioning, pagination, one error format, and a written contract (OpenAPI).\
**Why we need it:** Other teams and vendors use your API; a bad contract costs months of coordination to change.\
**Picture it:** A railway timetable — same format for every station, and changes come as a new edition, never silently.
```mermaid
flowchart LR
  L0["Level 0: one URL, everything is POST"] --> L1["Level 1: resources like /orders/42"]
  L1 --> L2["Level 2: HTTP verbs and status codes"]
  L2 --> L3["Level 3: hypermedia links - HATEOAS"]
```
**How it works:**
- Richardson maturity model above; most real APIs live at Level 2. Nouns, plural: `GET /orders/42`, `POST /orders`. GET is safe; PUT and DELETE are idempotent; POST is not (add an idempotency key); PATCH is a partial update. Status codes: 201 + `Location`, 204, 400 bad input, 401 not logged in, 403 not allowed, 404, 409 conflict, 422 rule violation, 429 slow down, 5xx our fault.
- Versioning: URL (`/v1/orders`) is simplest and most common; header versioning is cleaner but harder to test. Additive changes (new optional field) need no new version; removing or renaming does. Announce with `Deprecation`/`Sunset` headers.
- Pagination: cursor (keyset) for big or live lists, offset for small admin lists ([Databases C5](../03-month2-lld-react-python-db/05-db-mongo-postgres-coding-drills.md#C5)). Errors: one central Express error middleware maps every error to RFC 9457 Problem Details (`application/problem+json`) with `type`, `title`, `status`, `detail` and your `traceId`. Contract-first: write OpenAPI, generate docs, mocks and SDKs; validate requests at runtime with Zod.

**Real use case:** A GCC's partner APIs: OpenAPI plus a sandbox lets vendors integrate without meetings.\
**Example:** A failed transfer returns `422` with body `{ "type": ".../insufficient-funds", "title": "Insufficient funds", "status": 422, "detail": "Balance ₹1,200 is less than ₹1,500", "traceId": "4bf9…" }`.\
**From my projects:** TELUS Node.js REST APIs served a Chrome extension and Zendesk/Helpshift plugins — clients on their own release cycles, the best case for additive, versioned changes.

> **Quick check:**
> 1. Which common HTTP methods are idempotent?
> 2. True or false: a new optional response field needs a new API version — why?
> 3. A transfer fails for low balance. Which status code and body format?

> **Answers:** 1. GET, PUT, DELETE (POST isn't). 2. False — additive changes are safe; removing or renaming needs a version. 3. 422 with RFC 9457 Problem Details.

## C11. Security — OAuth2, OIDC, JWT, service-to-service auth
`★★★ Must-know`
> **Think first:** A customer reports a stolen laptop and your API uses JWTs. How do you log them out right now?

**What it is:** **OAuth2** issues access tokens (permission to call an API). **OIDC** (OpenID Connect) adds login on top: an ID token that says who the user is. **JWT** (JSON Web Token) is a signed token format. Service-to-service uses OAuth2 **client credentials**, **mTLS** (mutual TLS: both sides show certificates) or **API keys** for simple partners.\
**Why we need it:** Every service must answer "who is calling, and are they allowed?" without a central session lookup per request.\
**Picture it:** OIDC is your Aadhaar check at airport entry (who you are). The access token is the boarding pass — which flight, which seat, valid for a short time. mTLS is two bank branches exchanging sealed letters, each checking the other's seal.
```mermaid
sequenceDiagram
  participant U as Browser
  participant A as Identity provider
  participant G as API gateway
  participant S as Order service
  U->>A: login - auth code + PKCE
  A-->>U: ID token, access token, refresh token
  U->>G: call with Bearer access token
  G->>G: verify signature via JWKS, iss, aud, exp
  G->>S: forward over mTLS
  S->>S: check scope or role for this action
```
**How it works:**
- Users: Authorization Code + PKCE (Proof Key for Code Exchange) for web, SPA and mobile. Implicit and password grants are dropped in OAuth 2.1 — don't use them. Machines: client credentials with narrow scopes.
- Validate every JWT: signature with the IdP's public keys (JWKS), an algorithm allowlist (never `none`), `iss`, `aud`, `exp`, `nbf`, then scopes and roles (RBAC) or attributes (ABAC). Check at the gateway and again in the service (zero trust). Take `tenantId` from the verified token, never from the request body; validate every payload with Zod.
- Short-lived access JWT (5–15 min). Refresh token in an `HttpOnly; Secure; SameSite=Strict` cookie, stored in Redis as a "token family" and rotated on every use; reuse of an old one → revoke the family (likely theft). Logout or stolen laptop: delete the refresh family and put the access token's `jti` (token ID) on a Redis blocklist with TTL = remaining token life (≤ 15 min), so the blocklist stays tiny.
- Service-to-service: client-credentials tokens or mTLS identities (a mesh issues and rotates certs). Pass user context with token exchange (RFC 8693), not by forwarding the user token everywhere. API keys: hash at rest, rotate, add IP allowlists.

**Real use case:** A bank GCC: the mobile app logs in with OIDC + PKCE; the payment service calls the ledger with a client-credentials token scoped `ledger:write`; the mesh enforces mTLS inside.\
**Example:**
```js
import { createRemoteJWKSet, jwtVerify } from 'jose';
const JWKS = createRemoteJWKSet(new URL('https://idp.example.com/jwks'));

export async function auth(req, res, next) {
  try {
    const token = req.headers.authorization?.replace(/^Bearer /, '');
    const { payload } = await jwtVerify(token, JWKS, { // also checks exp and nbf
      issuer: 'https://idp.example.com/', audience: 'orders-api', algorithms: ['RS256'],
    });
    if (await redis.exists(`revoked:${payload.jti}`)) return res.sendStatus(401);
    req.user = payload; next();
  } catch { res.sendStatus(401); }
}
```
**From my projects:** Alkami serves regulated financial institutions — describe edge token validation plus per-service checks as you saw them; don't claim an IdP you didn't run.
> **Real interview moment:** A very common one: "JWT is stateless — so how do you log a user out right now?" Saying "delete it from localStorage" loses the round. The next question is usually "and where do you keep the refresh token?"

> **Quick check:**
> 1. OAuth2 vs OIDC in one line.
> 2. True or false: after verifying the JWT, read `tenantId` from the request body — why?
> 3. Which grant for a SPA login, and which for service-to-service?

> **Answers:** 1. OAuth2 gives access tokens (permission); OIDC adds an ID token (who you are). 2. False — take it from the verified token. 3. Auth Code + PKCE; client credentials.

## C12. Service mesh and sidecar
> **Think first:** A bank rule says all internal traffic must use mTLS. You have 30 services in 3 languages. Code it 30 times?

**What it is:** A **sidecar** is a helper container next to your app in the same pod that handles network work. A **service mesh** (Istio, Linkerd) is a fleet of these proxies plus a control plane, giving mTLS, retries, timeouts, traffic splits and telemetry without code changes.\
**Why we need it:** With 30 services in 3 languages, re-coding mTLS, retries and metrics in each is error-prone; the mesh moves it to infra.\
**Picture it:** Every shop in a mall gets a guard at its door from mall management. Shops focus on selling; one control room sets rules for every guard.
```mermaid
flowchart LR
  A["order app"] --> SA["order pod sidecar"]
  SA -->|"mTLS, retries, metrics"| SB["payment pod sidecar"]
  SB --> B["payment app"]
  CP["Control plane: certs, policies"] -.-> SA
  CP -.-> SB
```
**How it works:**
- Data plane: proxies (Envoy in Istio, linkerd2-proxy in Linkerd) intercept all traffic in and out of the pod.
- Control plane pushes routing rules ("5% to v2"), auto-rotated mTLS certificates and authorization policies ("only order may call payment").
- Cost: extra CPU, memory and a little latency per hop, and more to debug. Istio's ambient mode (no per-pod sidecar) is GA *(as of Dec 2026)* to cut that cost. Not needed for ~10 services, one language, one team — a good HTTP client, a gateway and the OTel SDK are enough.

**Real use case:** A bank rule, "all internal traffic encrypted and authenticated": a mesh gives mTLS everywhere in one rollout.\
**Example:** Canary through the mesh: route weights v1 = 95, v2 = 5; watch errors in Datadog; then 75/25, 50/50, 0/100.\
**From my projects:** From the Alkami SDK K8s ephemeral environments, explain sidecars from real pods and say clearly whether a mesh was used.

> **Quick check:**
> 1. Data plane vs control plane?
> 2. True or false: a 10-service, one-team Node shop needs Istio — why?
> 3. How do you canary v2 at 5% with a mesh?

> **Answers:** 1. Data plane = proxies carrying traffic; control plane = pushes rules, certs, policies. 2. False — HTTP client, gateway and OTel SDK are enough. 3. Route weights 95/5, watch errors, then grow.

## C13. Observability — logs, metrics, traces
`★★★ Must-know`
> **Think first:** One ADEPT triage run touched 6 services and failed. How do you find all its log lines with one search?

**What it is:** Observability means answering "what broke and why" from outside, using three signals: **logs** (detailed events), **metrics** (numbers over time — rate, errors, latency) and **traces** (one request's path across services, as timed spans).\
**Why we need it:** In a monolith one stack trace tells the story. Here one click crosses 6 services; without a shared trace ID you search 6 log streams by time.\
**Picture it:** Swiggy order tracking — one order ID on every step (accepted, picked up, delivered) with times. A trace ID is that order ID for a request.
```mermaid
flowchart LR
  U["Client"] -->|"traceparent header"| G["Gateway: span 1"]
  G --> O["Order: span 2"]
  O --> P["Payment: span 3"]
  O -->|"trace context in message headers"| Q["Consumer: span 4"]
  P -.-> C["OTel Collector"]
  Q -.-> C
  C -.-> D["Datadog: traces, metrics, logs by trace_id"]
```
**How it works:**
- W3C Trace Context header: `traceparent: 00-<32-hex trace id>-<16-hex parent span id>-<flags>`. The OpenTelemetry (OTel) Node SDK auto-instruments Express, http, pg, Redis and amqplib and propagates it, including through message headers.
- Logs: structured JSON with `trace_id`, `span_id`, `tenant_id`, no PII. A correlation ID is the older, simpler idea; the W3C trace ID now does that job.
- Metrics: RED for services (Rate, Errors, Duration at p95/p99, not average), USE for resources (Utilisation, Saturation, Errors). Alert on SLO burn, not every spike. Sampling: keep all error and slow traces (tail sampling at the collector), sample a percentage of normal ones to control cost.

**Real use case:** Checkout p99 jumps from 400 ms to 3 s. The trace shows the time in one inventory query — found in minutes, fixed with an index.\
**Example:** Start OTel before the app with `node --import ./tracing.js server.js`, where `tracing.js` creates `new NodeSDK({ serviceName: 'order-service', instrumentations: [getNodeAutoInstrumentations()] }).start()`.\
**From my projects:** Datadog and OpenTelemetry are on your stack, and ADEPT automates log analysis and root-cause triage — which only works when every log carries trace IDs and consistent fields.
> **Fun fact:** Google's Dapper paper (2010) described its in-house tracing system; open-source tracers like Zipkin (from Twitter) and Jaeger (from Uber) were inspired by it.

> **Quick check:**
> 1. What does RED stand for?
> 2. True or false: alert on average latency — why?
> 3. Cut tracing cost without losing the bad requests. How?

> **Answers:** 1. Rate, Errors, Duration. 2. False — use p95/p99; averages hide the slow tail. 3. Tail sampling: keep all error and slow traces, sample the normal ones.

## C14. Deployments and zero-downtime DB changes
> **Think first:** Rename `customer.mobile` to `phone` in a live banking app with zero downtime. One release or several?

**What it is:** Safe release styles: **rolling** (replace pods a few at a time), **blue-green** (two full environments, switch all traffic), **canary** (small % to the new version, grow if healthy) and **feature flags** (ship code dark, turn on per user or tenant). Plus **expand/contract** for schema changes.\
**Why we need it:** Releases cause most incidents; each style limits blast radius and speeds rollback. During a rollout old and new code share one DB, so schema changes must suit both.\
**Picture it:** Canary is a new dish served to 5 regulars first. Blue-green is a second kitchen fully ready — move all orders there, and back in seconds if needed.
```mermaid
flowchart TD
  E1["1. Expand: add new column, nullable"] --> E2["2. Deploy code writing old and new"]
  E2 --> E3["3. Backfill old rows in batches"]
  E3 --> E4["4. Switch reads to new column"]
  E4 --> E5["5. Stop writing old column"]
  E5 --> E6["6. Contract: drop old column, later release"]
```
**How it works:**
- **Rolling** (K8s default, cheap; two versions live together for minutes), **blue-green** (instant switch and rollback, double capacity; the shared DB still needs expand/contract) and **canary** (1% → 5% → 25% → 100% with automatic checks on error rate and p99 via Argo Rollouts, Flagger or mesh weights) — K8s mechanics in [Docker & Kubernetes C10](../../aws/02-kubernetes-eks-ephemeral-envs.md#C10).
- **CI/CD:** path-filtered pipeline per service, contract tests before merge, build once and promote the same signed image dev → staging → canary → prod, automatic rollback on SLO burn. **Feature flags:** separate deploy from release, give a kill switch, but old flags are tech debt — remove them. OpenFeature is the vendor-neutral flag API.
- Never rename or drop a column in the same release as the code change. Never add a NOT NULL column without a default to a big table in one step.

**Real use case:** Renaming `customer.mobile` to `phone` in a live banking app without downtime.\
**Example:** Release 1 = steps 1–2, Release 2 = steps 3–4, Release 3 = steps 5–6. Rollback is safe at every release because both columns exist until the end.\
**From my projects:** You cut Cvent cloud deployment cost by 15% — link release style to cost: blue-green doubles capacity during a release, rolling and canary don't. Name only levers you used.

> **Quick check:**
> 1. Which release style doubles capacity during the release?
> 2. True or false: drop the old column in the same release as the code change — why?
> 3. In what order do expand, backfill, switch reads and contract happen?

> **Answers:** 1. Blue-green. 2. False — old pods still use it during rollout; drop it in a later release. 3. Expand + dual-write, backfill, switch reads, stop old writes, then contract.

## C15. Strangler fig migration
`★★★ Must-know`
> **Think first:** A bank wants its 15-year-old core monolith moved to microservices. Rewrite it all in one go?

**What it is:** Move from a monolith to services gradually: put a routing layer in front, rebuild one capability at a time as a new service, send its traffic there, delete the old code — until the monolith is gone or small.\
**Why we need it:** Big-bang rewrites usually fail: the old system keeps changing, the new one never catches up, and cut-over day is one huge risk.\
**Picture it:** Delhi Metro opened line by line while buses kept running — nobody shut the city for ten years. The strangler fig plant does the same, growing around an old tree until it replaces it.
```mermaid
flowchart LR
  U["Clients"] --> R["Gateway: routing rules"]
  R -->|"/payments - new"| N["New payment service"]
  R -->|"everything else"| M["Legacy monolith"]
  N --> ND[("Payment DB")]
  M --> MD[("Monolith DB")]
  MD -.->|"CDC sync during transition"| ND
```
**How it works:**
1. Put a gateway or proxy in front of the monolith first — no behaviour change.
2. Pick the first slice: high change rate or scaling pain, low coupling (notifications, reports, auth are common first picks).
3. Build the service; sync data with CDC during transition; add an anti-corruption layer for legacy models.
4. Shadow traffic (copy requests, compare responses), then canary 1% → 100%, with a one-switch route back.
5. Move data ownership last: the new service becomes the writer, the monolith reads via API; then delete old code and tables.

**Real use case:** A bank modernisation RFP: extract notifications, then statements, then payments, behind one gateway, showing value every quarter.\
**Example:** Week 1 shadow `/payments` and compare responses; week 2 send 1% live; week 4 100%; week 6 stop monolith writes to payment tables.\
**From my projects:** You led Cvent's first production migration to React.js — the same route-by-route, never-big-bang thinking applies to backends.
> **Fun fact:** Martin Fowler named this pattern in 2004 after seeing strangler fig vines in an Australian rainforest — they grow around a host tree and slowly replace it.

> **Quick check:**
> 1. What is the very first step of a strangler migration?
> 2. True or false: move data ownership first, then traffic — why?
> 3. How do you test the new `/payments` service with zero user risk?

> **Answers:** 1. Put a gateway in front of the monolith, no behaviour change. 2. False — data ownership moves last. 3. Shadow traffic: copy requests and compare responses.

## C16. Twelve-factor apps and testing microservices
> **Think first:** The Order team renamed a field and the Mobile BFF broke in production. Which test should have caught it?

**What it is:** **Twelve-factor** is a checklist for cloud-ready services (config in env vars, stateless processes, logs to stdout…). **Testing microservices** adds **contract tests** between fast unit tests and slow end-to-end (E2E) tests.\
**Why we need it:** A service with state on local disk or config baked into the image can't scale or move between environments. E2E tests across 20 services are slow and flaky; contract tests catch most breaks early.\
**Picture it:** A car factory tests every part, then parts fitting together, and only a few full road tests.
```mermaid
flowchart LR
  E["Few E2E tests: money-critical journeys"] --> CT["Contract tests: consumer and provider agree"]
  CT --> I["Integration tests: real Postgres, Redis in containers"]
  I --> U["Many unit tests: fast, pure logic"]
```
**How it works:**
- The 12 factors: one codebase; declared dependencies; config in env; backing services as attached resources; separate build, release, run; stateless processes; port binding; scale by processes; disposability (fast start, graceful stop); dev/prod parity; logs as streams; admin tasks as one-off processes.
- Most asked: config and secrets (env vars + a secrets manager, never in the image), statelessness (sessions in Redis), disposability (SIGTERM — [Node.js C7](../../nodejs/01-nodejs-internals-eventloop-streams.md#C7)), logs to stdout.
- Consumer-driven contracts (Pact): the consumer records what it expects; the provider's CI verifies it on every build. A breaking change fails the provider's build, not production. Integration tests use real dependencies in containers (Testcontainers), not Postgres mocks. Keep E2E to a handful of critical journeys.

**Real use case:** A 15-team GCC gates every deploy on Pact's `can-i-deploy` check.\
**Example:** The Mobile BFF expects `order.status`. The Order team renames it to `state` → Order's CI fails the BFF's contract → caught before merge.\
**From my projects:** Jest is on your stack — describe your real unit vs integration split on the TELUS Node REST platform.

> **Quick check:**
> 1. Where does config live in a twelve-factor app?
> 2. True or false: integration tests should mock Postgres — why?
> 3. What does Pact's `can-i-deploy` check?

> **Answers:** 1. Env vars (secrets via a secrets manager), never in the image. 2. False — use real dependencies in containers (Testcontainers). 3. That this version meets every consumer's contract.

## C17. SOLID and design patterns
`★★★ Must-know`
> **Think first:** Each new PSP means editing one big `if/else` in PaymentService. Which SOLID rule is that breaking?

**What it is:** **SOLID** is five rules for code that is easy to change. **Design patterns** are named, reusable solutions to common design problems (from the "Gang of Four" book).\
**Why we need it:** Service-company rounds (TCS, Infosys, Wipro, LTIMindtree) almost always ask "explain SOLID with an example" and "which patterns have you used" — name a pattern and show where it fits.\
**Picture it:** A good kitchen: each cook has one job (S), new dishes come as new recipes, not menu rewrites (O), any trained cook can replace another (L), cooks get only the tools they need (I), and the head chef orders "a burner", not one brand (D).
```mermaid
flowchart TD
  P["Design patterns"] --> CR["Creational: Singleton, Factory, Builder"]
  P --> ST["Structural: Adapter, Decorator"]
  P --> BH["Behavioural: Strategy, Observer"]
  CR --> E1["DB pool, payment client creation"]
  ST --> E2["Wrap legacy SMS API, add logging or retry"]
  BH --> E3["Discount rules, domain events"]
```
**How it works:**
- **S** Single responsibility — one reason to change (OrderService doesn't send emails). **O** Open/closed — add behaviour by adding code (a new strategy), not editing old code.
- **L** Liskov substitution — a subtype works wherever the parent works (no "not supported" overrides). **I** Interface segregation — small, focused interfaces. **D** Dependency inversion — depend on abstractions and inject dependencies; this is what makes unit testing easy.

**Real use case:** A payment integration: Strategy per PSP, Adapter around each PSP SDK, Factory picks one from config, Decorator adds retries and metrics.\
**Example:**
```js
export const pool = new pg.Pool({ max: 10 }); // Singleton: module cache = one/process
const providers = { upi: () => new UpiPay(), card: () => new CardPay() };
const makePay = (type) => providers[type](); // Factory
const rules = { festive: (amt) => amt * 0.9, none: (amt) => amt }; // Strategy
const price = (amt, rule) => rules[rule](amt);
const bus = new EventEmitter(); // Observer (from 'node:events')
bus.on('OrderPlaced', (o) => sendSms(o));
const sms = { send: (to, text) => legacySms.sendMessage({ mobile: to, body: text }) };
const withTiming = (fn) => async (...args) => { // Decorator: adds timing, same API
  const t = Date.now();
  try { return await fn(...args); } finally { log(fn.name, Date.now() - t); }
};
const loan = new LoanBuilder().customer(id).amount(500000).months(36).build(); // Builder
```
(`sms` is the Adapter — the legacy API now looks like our `send(to, text)`.)\
**From my projects:** TELUS Zendesk and Helpshift plugins are a natural Adapter story — two CRM APIs behind one interface; describe the real code shape.
> **Real interview moment:** Service-company panels often say "explain SOLID" and then open a shared editor: "show me Open/closed in code". Keep the discount-strategy example ready; the next ask is usually "which of these did you use in your project?"

> **Quick check:**
> 1. What does the D in SOLID ask you to do?
> 2. True or false: a subclass that throws "not supported" for a parent method follows Liskov — why?
> 3. Wrap the legacy SMS API so it looks like `send(to, text)`. Which pattern?

> **Answers:** 1. Depend on abstractions and inject dependencies. 2. False — a subtype must work wherever the parent works. 3. Adapter.

> **Draw from memory:** One request through a microservices system. Must show: clients, API gateway, BFF, order and payment services each with its own DB, outbox + relay, broker, idempotent consumer, traces. Check against the big-picture diagram at the top of this chapter.

---

# Part B — Interview questions

## Q1. What are microservices? Pros and cons?
`★★★ Must-know` · `Asked ~85/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`\
**Concept:** C1 · **In one line:** Small services, each owning one business capability and its data, deployed independently — faster teams and scaling, paid for with distributed complexity.
> **Say it in the interview:** "Microservices means splitting a system by business capability — order, payment, catalog — where each service owns its data and deploys on its own. The gains are independent releases, independent scaling and clear team ownership. The costs are network failures, eventual consistency, and much more ops: tracing, CI/CD per service, on-call. So I treat it as a tradeoff, not a default."

**Follow-up traps:** *"How small is micro?"* → Small enough for one team to own end to end; size by capability, not lines of code. · *"Can services share a DB?"* → Not tables they write; that recreates the monolith (Q9).

## Q2. How do microservices communicate? Sync vs async?
`★★★ Must-know` · `Asked ~80/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`\
**Concept:** C3 · **In one line:** Sync (REST, gRPC) when the user needs the answer now; async events through a broker for side effects and decoupling.
> **Say it in the interview:** "Sync calls are simple but chain availability — four services at 99.9% give about 99.6%. So I keep sync for what the user is waiting on, like payment approval, and push side effects like SMS and loyalty points to RabbitMQ as events. Async calls need idempotent consumers and a DLQ."

**Follow-up traps:** *"Event vs command?"* → Event = something happened, many listeners; command = do this, one receiver.

## Q3. What is a saga? Why not 2PC?
`★★★ Must-know` · `Asked ~80/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`\
**Concept:** C6 · **In one line:** A chain of local transactions with compensations; choreography = services react to events, orchestration = a central state machine directs steps.
> **Say it in the interview:** "A saga replaces one big transaction with local transactions, each with a compensating action like refund or release stock. With choreography, services react to each other's events — fine for two or three steps. With orchestration, a persisted state machine drives the steps — easier to see, change and monitor, so I prefer it for money flows — Temporal or Step Functions, or a table-driven state machine in Node. I avoid two-phase commit because it holds locks across services, blocks if the coordinator dies, and RabbitMQ, Kafka or a PSP API can't join it."

**Follow-up traps:** *"Can compensation fail?"* → Retry it (it's idempotent); after N tries, park it for manual handling with an alert.

## Q4. When would you NOT use microservices?
`★★★ Must-know` · `Asked ~65/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU · US`\
**Concept:** C1 · **In one line:** Small team, unclear domain, or no CI/CD and observability yet — start with a modular monolith.
> **Say it in the interview:** "If it's one or two teams, or the domain is still moving, I start with a modular monolith with strict module boundaries. I split only when a module has a different scaling need, release speed, owner or compliance boundary. Otherwise you get a distributed monolith — services that must deploy together."

**Follow-up traps:** *"What is a distributed monolith?"* → Services coupled by shared DB or chatty sync calls, so they release together.

## Q5. How do you decide service boundaries?
`★★★ Must-know` · `Asked ~65/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`\
**Concept:** C2 · **In one line:** By business capability and DDD bounded contexts, found through event storming; each service owns its data and language.
> **Say it in the interview:** "I run event storming with domain experts, group events into bounded contexts — areas where a word like 'customer' has one meaning — and make each context a service owned by one team. Between them I share IDs and events, never tables. My check: if two services always change together, the boundary is wrong."

**Follow-up traps:** *"Split by layer — UI service, DB service?"* → No; technical layers create chatty coupling. Split by capability.

## Q6. What is an API gateway? Gateway vs BFF?
`★★★ Must-know` · `Asked ~75/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`\
**Concept:** C4 · **In one line:** Gateway = one front door for cross-cutting concerns (TLS, auth, limits, routing); BFF = per-client API that shapes data.
> **Say it in the interview:** "The gateway handles what every request needs — TLS, token check, rate limits, routing — and stays free of business logic. A BFF sits behind it, one per client type, aggregating calls so a mobile screen is one round trip. The frontend team owns the BFF."

**Follow-up traps:** *"Isn't the gateway a single point of failure?"* → Run it as multiple instances across AZs behind a load balancer; keep it stateless.

## Q7. What is a circuit breaker?
`★★★ Must-know` · `Asked ~78/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`\
**Concept:** C5 · **In one line:** After repeated failures it stops calling a dependency (open), fails fast, then tests with a few calls (half-open) before closing.
> **Say it in the interview:** "A circuit breaker has three states. Closed — calls flow. After failures cross a threshold it opens and fails fast, which stops threads piling up on a dead service. After a cool-off it goes half-open and lets a few trial calls through. I pair it with a fallback, like a cached answer, and an alert. In Node I'd use `opossum` or the mesh."

**Follow-up traps:** *"Breaker vs retry?"* → Retry handles brief blips; the breaker stops retrying something that is clearly down.

## Q8. How do you stop cascading failures? What is a bulkhead?
`★★★ Must-know` · `Asked ~65/100 (est.)` · `India: GCC · Service · Mid-product` · `Also: Dubai · EU · US`\
**Concept:** C5 · **In one line:** Timeouts everywhere, bounded retries, circuit breakers, bulkheads, fallbacks and rate limits.
> **Say it in the interview:** "Cascades start with a slow dependency, not a dead one. So: every call has a timeout inside the caller's budget; retries are bounded with jitter; a breaker fails fast; bulkheads give each dependency its own pool so a slow PSP can't starve the catalog; fallbacks serve cached data; rate limits protect us from callers. Then I test it with fault injection."

**Follow-up traps:** *"Where does rate limit state live?"* → In Redis with atomic Lua — [Databases C10](../03-month2-lld-react-python-db/05-db-mongo-postgres-coding-drills.md#C10).

## Q9. Why database per service? How do you query across services?
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`\
**Concept:** C6, C8 · **In one line:** Owning data keeps services independent; cross-service reads use API composition or an event-fed read model.
> **Say it in the interview:** "If two services write the same tables, a schema change breaks both and they must release together. So each service owns its data. For a screen needing order plus delivery data, I either compose in a BFF or build a read model from events — CQRS. For reporting, CDC into a warehouse."

**Follow-up traps:** *"Same Postgres server allowed?"* → Yes, separate schemas or users per service is fine; the rule is ownership, not hardware.

## Q10. Design a transaction across order, payment and inventory.
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: GCC · Mid-product · Service` · `Also: Dubai · EU · US`\
**Concept:** C6, C7 · **In one line:** Orchestrated saga: order PENDING → reserve stock → charge payment → confirm; compensate in reverse; outbox plus idempotent consumers.
> **Say it in the interview:** "Order service writes the order as PENDING plus an outbox event in one transaction. The orchestrator reserves stock first — cheap to undo — with a TTL on the reservation, then charges payment with an idempotency key. On success it confirms the order and stock. If payment fails, it releases stock and cancels. Every step is idempotent, saga state is persisted so a crash resumes, and a nightly reconciliation catches anything stuck in PENDING."

**Follow-up traps:** *"Why reserve before charging?"* → Refunding a charge is slower and costlier than releasing a reservation. · *"Payment times out — charged or not?"* → Unknown; query the PSP with the same idempotency key before deciding.

## Q11. How do you make an API idempotent?
`★★★ Must-know` · `Asked ~75/100 (est.)` · `India: GCC · Service · Mid-product · AI-consult` · `Also: Dubai · EU · US`\
**Concept:** C7 · **In one line:** Client sends an `Idempotency-Key`; server stores key, request hash and response, and replays the stored response on retry.
> **Say it in the interview:** "For `POST /payments` the client sends an Idempotency-Key. I insert (client, key, request hash, IN_PROGRESS) with a unique constraint. A retry with the same key and body gets the saved response. Same key, different body is a 422. Still in progress gives 409. This stops the classic UPI double debit when the network drops after the bank has debited."

**Follow-up traps:** *"Redis or Postgres for keys?"* → Postgres for the record of truth (same transaction as the payment); Redis only as a fast cache.

## Q12. Kafka vs RabbitMQ vs SQS?
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`\
**Concept:** C9 · **In one line:** RabbitMQ = smart routing and task queues; Kafka = replayable log at high volume; SQS = managed queue on AWS.
> **Say it in the interview:** "I've used RabbitMQ in production — exchanges for routing, prefetch, ack after commit, DLX for failures. It's great for task queues. I'd pick Kafka when I need replay, many independent consumer groups, ordering per key, or very high event volume. On AWS, if we just need a reliable queue without running a broker, SQS with a redrive policy is the cheapest to operate."

**Follow-up traps:** *"Have you run Kafka?"* → Say honestly no — then explain partitions, consumer groups and offsets correctly. · *"How do you guarantee ordering?"* → Per key only: Kafka partition key, SQS FIFO message group, one consumer per RabbitMQ queue; plus a version check to drop stale events.

## Q13. REST API best practices — verbs, status codes, PUT vs PATCH?
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`\
**Concept:** C10 · **In one line:** Plural noun resources, correct verbs and codes, PUT replaces (idempotent), PATCH partially updates, one error format, OpenAPI contract.
> **Say it in the interview:** "Resources are plural nouns, verbs carry the action, and status codes mean what they say — 201 with Location, 409 for conflicts, 422 for rule violations, 429 for limits. PUT replaces the whole resource and is idempotent; PATCH changes some fields. Errors follow RFC 9457 Problem Details with a trace ID. I write the OpenAPI first and validate with Zod."

**Follow-up traps:** *"401 vs 403?"* → 401 = who are you (no or bad token); 403 = I know you, but no.

## Q14. OAuth2 vs OIDC vs JWT — which flow when?
`★★★ Must-know` · `Asked ~75/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`\
**Concept:** C11 · **In one line:** OAuth2 = authorization (access tokens); OIDC = authentication (ID token); JWT = token format. Auth Code + PKCE for users, client credentials for machines.
> **Say it in the interview:** "OAuth2 answers 'what may this app do' with an access token. OIDC adds 'who is this user' with an ID token. JWT is just the signed format both often use. For web, SPA and mobile I use Authorization Code with PKCE; for service-to-service, client credentials. Services verify the JWT signature with JWKS and check issuer, audience, expiry and scope."

**Follow-up traps:** *"Store tokens in localStorage?"* → No; XSS can read it. Use HttpOnly cookies or a BFF that holds tokens server-side.

## Q15. How do you trace a request and debug latency across services?
`★★★ Must-know` · `Asked ~65/100 (est.)` · `India: GCC · Service · Mid-product · AI-consult` · `Also: Dubai · EU · US`\
**Concept:** C13 · **In one line:** OpenTelemetry with W3C `traceparent` across HTTP and message hops, trace IDs in every log, RED metrics, tail sampling.
> **Say it in the interview:** "I instrument every Node service with the OTel SDK so `traceparent` flows through HTTP and RabbitMQ headers. Logs are JSON with the trace ID, so in Datadog I jump from a slow trace to its logs. To debug latency I start from p99 on RED dashboards, open a slow trace, and find the span taking the time — usually a query or a retry loop."

## Q16. How do you migrate a monolith to microservices with zero downtime?
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`\
**Concept:** C15, C14 · **In one line:** Strangler fig: gateway in front, extract one capability at a time, shadow then canary, move data ownership last.
> **Say it in the interview:** "Never a big-bang rewrite. First a gateway in front of the monolith, no behaviour change. Then pick a low-coupling, high-change slice like notifications. Build it, sync data via CDC, shadow traffic and compare, canary from 1% to 100% with a one-switch route back. Data ownership moves last, then the old code is deleted. Each step ships value, which is what clients in an RFP want to hear."

**Follow-up traps:** *"Which service first?"* → Low coupling, high change or scaling pain; not the core ledger.

## Q17. Explain SOLID with examples.
`★★★ Must-know` · `Asked ~75/100 (est.)` · `India: Service · Mid-product · GCC` · `Also: Dubai`\
**Concept:** C17 · **In one line:** Single responsibility, Open/closed, Liskov substitution, Interface segregation, Dependency inversion — code that is easy to change and test.
> **Say it in the interview:** "S — OrderService places orders, a separate notifier sends SMS. O — a new discount type is a new strategy, not an edited if-else. L — any PaymentProvider subtype works where the base is expected. I — small interfaces, so a reader doesn't depend on write methods. D — services take their repository and clients through the constructor, which is why I can unit-test them with fakes."

## Q18. Which design patterns have you used?
`★★★ Must-know` · `Asked ~75/100 (est.)` · `India: Service · Mid-product · GCC` · `Also: Dubai · EU`\
**Concept:** C17 · **In one line:** Name 3–4 you really used with where: Singleton pool, Factory/Strategy for providers, Adapter for third-party APIs, Observer for events, Decorator for cross-cutting.
> **Say it in the interview:** "In Node, the DB pool is effectively a Singleton through the module cache. For multiple providers I use Strategy plus a Factory picking one from config. Third-party APIs sit behind Adapters so their models don't leak in. Domain events use Observer — EventEmitter in-process, RabbitMQ across services. Retries and timing are Decorators around functions."

**Follow-up traps:** *"Is Singleton an anti-pattern?"* → It hides dependencies and hurts testing if overused; inject it instead of importing it everywhere.

## Q19. REST vs gRPC vs GraphQL — when each?
`★★☆ Should-know` · `Asked ~55/100 (est.)` · `India: Service · Mid-product · GCC` · `Also: EU · US`\
**Concept:** C3, C4 · **In one line:** REST for public/partner APIs, gRPC for fast typed internal calls, GraphQL at the edge for flexible client queries.
> **Say it in the interview:** "REST with OpenAPI is my default — every client and tool understands it and it caches well. gRPC fits chatty internal calls that need Protobuf contracts and streaming. GraphQL belongs in a BFF when many screens need different data shapes — with persisted queries, depth and complexity limits, and DataLoader to avoid N+1 calls. REST also wins for webhooks and HTTP caching."

## Q20. What is service discovery? Client-side vs server-side?
`★★☆ Should-know` · `Asked ~50/100 (est.)` · `India: Service · GCC` · `Also: EU`\
**Concept:** C4 · **In one line:** Finding live instances of a service; server-side via a load balancer/K8s Service, client-side via a registry like Consul or Eureka.
> **Say it in the interview:** "On Kubernetes I use server-side discovery — call `payment-svc`, CoreDNS resolves it and kube-proxy picks a ready pod. Client-side discovery, like Eureka in Spring stacks, lets the client choose instances itself but needs a library in every language."

## Q21. How do you retry safely?
`★★☆ Should-know` · `Asked ~60/100 (est.)` · `India: GCC · Mid-product · Service` · `Also: EU · US`\
**Concept:** C5 · **In one line:** Retry only idempotent calls, 2–3 times, with exponential backoff, jitter and a total time budget — at one layer only.
> **Say it in the interview:** "I retry only timeouts, 5xx and 429, never 4xx, and only on idempotent calls or with an idempotency key. Backoff doubles each time with random jitter so clients don't retry in sync. And only one layer retries — otherwise 3 layers × 3 retries is 27 calls during an outage."

## Q22. What is the transactional outbox pattern?
`★★☆ Should-know` · `Asked ~60/100 (est.)` · `India: GCC · Mid-product` · `Also: EU · US`\
**Concept:** C7 · **In one line:** Write the business row and the event in one DB transaction; a relay publishes the event — this fixes the dual-write problem.
> **Say it in the interview:** "'Save then publish' loses events if the process dies in between. So I insert the event into an outbox table in the same transaction. A relay — a `SKIP LOCKED` poller or Debezium CDC — publishes to RabbitMQ. Delivery is at-least-once, so consumers dedupe on event ID."

## Q23. Is exactly-once delivery possible?
`★★☆ Should-know` · `Asked ~55/100 (est.)` · `India: GCC · Mid-product` · `Also: EU · US`\
**Concept:** C7 · **In one line:** Not across a network; use at-least-once delivery plus idempotent consumers for effectively-once processing.
> **Say it in the interview:** "Any broker can redeliver after a lost ack. So I make consumers idempotent: insert the message ID into a processed-messages table in the same transaction as the change, skip on conflict, and ack only after commit. Kafka's exactly-once only covers read-process-write inside Kafka itself."

## Q24. CQRS and event sourcing — what and when?
`★★☆ Should-know` · `Asked ~50/100 (est.)` · `India: GCC · Mid-product` · `Also: EU · US`\
**Concept:** C8 · **In one line:** CQRS splits write and read models; event sourcing stores state as immutable events — worth it for ledgers and audit-heavy domains only.
> **Say it in the interview:** "CQRS lets reads use flattened views while writes keep strict rules. Event sourcing stores every change as an event and replays to get state — great for a ledger's audit trail, but schema evolution and replays add real complexity. For normal CRUD I avoid both."

## Q25. Kafka or RabbitMQ for payment events?
`★★☆ Should-know` · `Asked ~45/100 (est.)` · `India: GCC · Mid-product` · `Also: EU · US`\
**Concept:** C9, C7 · **In one line:** Commands to process payments → RabbitMQ or SQS; a payment event stream for many consumers with replay → Kafka. Both need outbox and idempotency.
> **Say it in the interview:** "It depends on the job. 'Send this webhook' or 'generate this receipt' is a task — RabbitMQ with retries and a DLQ fits. 'PaymentCaptured' consumed by ledger, fraud, analytics and notifications, with replay to rebuild a read model, is a stream — Kafka keyed by payment ID for ordering. Either way, outbox on the producer and idempotent consumers. I'd also check what the client already runs; ops skill matters."

## Q26. How do you handle poison messages and DLQs?
`★★☆ Should-know` · `Asked ~55/100 (est.)` · `India: GCC · Service · Mid-product` · `Also: EU`\
**Concept:** C9 · **In one line:** Bounded retries with delay, then a DLQ with an alert and a replay tool; never requeue forever.
> **Say it in the interview:** "A poison message will never succeed — say, a bad schema. Requeuing it forever burns CPU and, in Kafka, blocks the partition. I retry a few times with delay, then dead-letter it with the error and attempt count, alert in Datadog, and give ops a replay tool once the bug is fixed."

## Q27. How do you version APIs without breaking clients?
`★★☆ Should-know` · `Asked ~55/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU · US`\
**Concept:** C10, C16 · **In one line:** Prefer additive changes; URL versions for breaking ones; announce deprecation; prove compatibility with contract tests.
> **Say it in the interview:** "Most changes should be additive — new optional fields — so no new version is needed. For a breaking change I publish `/v2`, run both, send `Deprecation` and `Sunset` headers, and track who still calls v1 before removing it. Contract tests stop accidental breaks."

## Q28. How do you secure service-to-service calls?
`★★☆ Should-know` · `Asked ~60/100 (est.)` · `India: GCC · Service` · `Also: Dubai · EU · US`\
**Concept:** C11, C12 · **In one line:** mTLS for identity and encryption, plus client-credentials tokens with narrow scopes; zero trust — every service validates.
> **Say it in the interview:** "Inside the cluster I don't trust the network. mTLS — usually from the mesh — proves which service is calling. On top, the caller gets a client-credentials token scoped to what it needs, like `ledger:write`, and the callee checks it. For user context I use token exchange instead of passing the user's token through every hop."

## Q29. How do you revoke a JWT on logout across 10 services?
`★★☆ Should-know` · `Asked ~55/100 (est.)` · `India: Service · GCC` · `Also: Dubai · EU`\
**Concept:** C11 · **In one line:** Short-lived access tokens, rotating refresh tokens in Redis, and a short-TTL `jti` blocklist.
> **Say it in the interview:** "JWTs are stateless, so I keep access tokens to 5–15 minutes. The refresh token lives in an HttpOnly cookie, backed by a Redis token family and rotated on every use; reusing an old one revokes the whole family. On logout I delete the family and add the access token's `jti` to a Redis blocklist that expires when the token would anyway."

## Q30. Blue-green vs canary vs rolling? Feature flags?
`★★☆ Should-know` · `Asked ~60/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`\
**Concept:** C14 (K8s side: [Docker & Kubernetes C10](../../aws/02-kubernetes-eks-ephemeral-envs.md#C10)) · **In one line:** Rolling is cheap, blue-green switches instantly at double cost, canary grows by % with health checks; flags separate deploy from release.
> **Say it in the interview:** "Rolling is the K8s default and fine for most changes. Blue-green gives an instant switch and rollback but needs double capacity. Canary sends 1–5% first with automatic checks on error rate and p99 — my pick for risky changes. Feature flags let me deploy dark and turn features on per tenant, with a kill switch."

**Follow-up traps:** *"How do you change the DB schema with zero downtime?"* → Expand/contract over several releases: add new column, dual-write, backfill, switch reads, stop old writes, drop old (C14).

## Q31. How do you test microservices? What is contract testing?
`★★☆ Should-know` · `Asked ~50/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU · US`\
**Concept:** C16 · **In one line:** Many unit tests, integration tests with real containers, consumer-driven contract tests (Pact), very few E2E.
> **Say it in the interview:** "Unit tests in Jest for logic, integration tests against real Postgres and Redis in Testcontainers, and Pact contracts between consumer and provider so a breaking change fails the provider's CI. E2E only for a few money-critical journeys, because across many services they're slow and flaky."

## Q32. What is a service mesh? Do you need one?
`★☆☆ Good-to-know` · `Asked ~40/100 (est.)` · `India: GCC · Mid-product` · `Also: EU · US`\
**Concept:** C12 · **In one line:** Sidecar proxies plus a control plane for mTLS, retries, traffic splits and telemetry — worth it at many services or strict compliance.
> **Say it in the interview:** "A mesh like Istio or Linkerd moves mTLS, retries and traffic splitting out of code into proxies. It's worth it with many services, many languages or a rule that all internal traffic must be mTLS. For a handful of Node services, a gateway, a good client library and OTel are enough."

## Q33. What is a twelve-factor app?
`★☆☆ Good-to-know` · `Asked ~35/100 (est.)` · `India: Service` · `Also: EU`\
**Concept:** C16 · **In one line:** Twelve rules for cloud-ready services — config in env, stateless processes, logs to stdout, disposability, dev/prod parity, and more.
> **Say it in the interview:** "The ones I care about most: config and secrets from env and a secrets manager, never baked into the image; stateless processes with sessions in Redis; fast start and graceful SIGTERM shutdown; logs to stdout for the platform to collect."

## Quick revision (must-know)

| Question | One-line answer | ★ | Asked (est.) |
|---|---|---|---|
| Q1 Microservices pros/cons | Independent deploy and scale vs distributed complexity | ★★★ | ~85 |
| Q2 Communication | Sync for answers now, async events for side effects | ★★★ | ~80 |
| Q3 Saga | Local transactions + compensations; prefer orchestration | ★★★ | ~80 |
| Q4 When not to | Small team, unclear domain → modular monolith | ★★★ | ~65 |
| Q5 Boundaries | Business capability + DDD bounded contexts | ★★★ | ~65 |
| Q6 Gateway vs BFF | Front door for cross-cutting vs per-client shaping | ★★★ | ~75 |
| Q7 Circuit breaker | Closed → open → half-open; fail fast | ★★★ | ~78 |
| Q8 Cascading failures | Timeouts, bounded retries, breaker, bulkhead, fallback | ★★★ | ~65 |
| Q9 DB per service | Own data; compose or build read models | ★★★ | ~70 |
| Q10 Order-payment-inventory | Reserve, charge, confirm; compensate in reverse | ★★★ | ~70 |
| Q11 Idempotent API | Key + request hash + stored response; 422 / 409 | ★★★ | ~75 |
| Q12 Kafka vs RabbitMQ vs SQS | Log + replay vs smart queues vs managed queue | ★★★ | ~70 |
| Q13 REST practices | Nouns, verbs, codes, Problem Details, OpenAPI | ★★★ | ~70 |
| Q14 OAuth2 vs OIDC | Access vs identity; PKCE for users, client creds for machines | ★★★ | ~75 |
| Q15 Tracing | OTel + traceparent + trace IDs in logs | ★★★ | ~65 |
| Q16 Monolith migration | Strangler fig: route, extract, shadow, canary | ★★★ | ~70 |
| Q17 SOLID | Five rules for changeable, testable code | ★★★ | ~75 |
| Q18 Patterns | Singleton, Factory, Strategy, Adapter, Observer, Decorator | ★★★ | ~75 |

# Grill drill

How a senior panel drills down. Answer each in one breath, then stop.

### Grill: Order, payment and inventory saga
1. *Why not one DB transaction?* → Each service owns its DB; 2PC locks across services and PSPs can't join it.
2. *Choreography or orchestration?* → Orchestration for money: one persisted state machine I can see and retry.
3. *Payment API timed out — charged or not?* → Unknown; query the PSP with the same idempotency key before deciding.
4. *The refund (compensation) fails?* → Retry with backoff (it's idempotent), then park for manual action with an alert.
5. *At 10x Diwali traffic?* → Orchestrator is stateless over a DB; partition saga tables by date; scale workers by queue depth.
6. *How do you prove it works?* → Count sagas stuck in PENDING over N minutes, nightly reconciliation with PSP files, chaos tests.

### Grill: Idempotency and messaging
1. *Why do duplicates happen at all?* → Lost acks and client retries; every broker is at-least-once.
2. *Where do you store idempotency keys?* → Postgres, unique (client, key), same transaction as the payment; Redis only as cache.
3. *Same key, different amount?* → Compare request hash; mismatch → 422.
4. *Consumer crashes after DB commit, before ack?* → Redelivered; inbox insert conflicts; ack and skip.
5. *One bad message blocks the queue?* → Bounded retries with delay, then DLQ, alert, replay tool.
6. *When would you move from RabbitMQ to Kafka?* → Need replay, many consumer groups, ordering per key, very high volume.

### Grill: Resilience on sale day
1. *Payment service is slow — what breaks first?* → Callers' threads and sockets fill up; it cascades.
2. *Your timeout value?* → From the caller's budget: API promises 2 s, PSP call gets ~1.5 s, one retry max.
3. *Retries made it worse?* → Retry storm; one layer only, exponential backoff with jitter, breaker opens.
4. *One merchant's dead webhook endpoint delays everyone?* → Per-endpoint breaker, per-tenant queues or concurrency caps (fair share).
5. *How do you know the breaker is tuned right?* → Breaker state metrics, error rate and p99 in Datadog, fault-injection drills.

### Grill: Monolith to microservices
1. *Where do you start?* → Gateway in front, no behaviour change; then the lowest-coupling, highest-change module.
2. *Shared database problem?* → CDC sync during transition; new service becomes the only writer; monolith reads via API.
3. *How do you avoid breaking users?* → Shadow traffic, compare responses, canary 1% → 100%, one-switch route back.
4. *Schema changes during rollout?* → Expand/contract across releases; old and new code both work.
5. *How do you show the client it's working?* → Per-slice SLOs, lead time and incident counts before vs after; value every quarter.

