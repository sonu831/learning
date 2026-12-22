# Architecture Styles & Design Patterns — How They Work and When to Use Them

> **Tracking:** `Version: v3.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`

[Root README](../README.md) | [System Design: The 45-Minute Framework](README.md) | [Microservices chapter](../staff-architect-forge/04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md)

**Why this chapter matters:** Every lead or architect loop asks "which architecture would you pick, and why?". Service companies and GCCs (Global Capability Centres) also ask SOLID and design patterns in almost every round.

**In this chapter you will learn:**
- The main architecture styles: layered, monolith, modular monolith, microservices, event-driven, serverless, hexagonal.
- How each style works at runtime, step by step, with Node.js code.
- When to pick each style, using team size, scale, domain and time-to-market.
- SOLID principles and the 12 design patterns most asked in Indian interviews.
- How to answer "choose the architecture" scenario questions with a clear decision.

**Linked, not repeated:** saga, outbox, CQRS details, resilience, broker choice and strangler fig steps live in the [Microservices chapter](../staff-architect-forge/04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md). Lambda limits and AWS messaging live in [AWS C3](../aws/01-aws-saa-and-microservices-qna.md#C3) and [AWS C7](../aws/01-aws-saa-and-microservices-qna.md#C7). Micro-frontends live in [Next.js C5](../react/02-nextjs-rsc-and-microfrontends.md#C5).

**Read first (must-know):** C1, C3, C4, C5, C9, C10 · Q1, Q2, Q3 (TOP), then Q4–Q9 · **Skip if short on time:** C8, C11, Q15, Q16

**If you have 30 minutes, read:** C1, C3, C9, Q1, Q2, Q3.

**Chapter map — how the ideas connect.** Each box is one concept in Part A.

```mermaid
flowchart TD
  A["Pick a style - C1"] --> B["Inside one app: layered and MVC - C2"]
  A --> C["How many deployables: monolith to microservices - C3, C4"]
  A --> D["How parts talk: event-driven - C5"]
  A --> E["Who runs the servers: serverless - C6"]
  B --> F["Keep business rules clean: hexagonal - C7"]
  C --> G["Special styles: CQRS, SOA, MFE, cells - C8"]
  F --> H["Rules for code: SOLID - C9"]
  H --> I["Recipes for code: design patterns - C10"]
  C --> J["Distributed patterns table - C11"]
  D --> J
```

*What to notice:* styles answer four different questions. You combine them. One system can be a modular monolith, hexagonal inside, with events, on serverless.

---

# Part A — Concepts

## C1. The architecture styles map — how to pick a style
`★★★ Must-know`

> **Think first:** A 5-person startup, a bank GCC with 40 teams, and an AI consultancy proof-of-concept all ask "which architecture?". Would you give all three the same answer?

> **30-second version:** An architecture style is the overall shape of a system. It decides how code is split, how it is deployed, and how parts talk. Pick it from four inputs: team size, scale, domain complexity, and time-to-market. Start with the simplest style that fits today's numbers. Keep a clear path to the next style.

**What it is:** An architecture style (a known, repeatable shape for a whole system) answers four questions.

1. **How is code organised inside one app?** Layered, MVC (Model-View-Controller), or hexagonal.
2. **How many deployables are there?** A deployable is one unit you build and release alone. One (monolith) or many (microservices).
3. **How do the parts talk?** Sync calls (caller waits for the answer) or events (caller sends a message and moves on).
4. **Who runs the servers?** Your team runs containers, or the cloud runs your functions (serverless).

In simple words: a style is a set of answers to these four questions.

**Why it exists:** If nobody picks a style on purpose, the system drifts. Code gets tangled, and every change touches every file. A wrong pick is also costly. Microservices for 5 people make every feature slow. One monolith for 40 teams makes every release wait in one long queue.

**Picture it:** Think of homes in an Indian city.

| Home | Architecture style |
|---|---|
| One family house, one kitchen | Monolith: one app, one database |
| Joint-family house with separate floors, one main gate | Modular monolith: strict modules inside one app |
| Gated society: separate flats, one security gate | Microservices behind an API gateway |
| Society notice board that everyone reads | Event-driven: publish once, many react |
| Hotel room paid per night, no maintenance | Serverless: pay per request, cloud manages servers |

How to read this table: the left column is the home, the right column is the style. Bigger homes give more freedom to each family. They also need more rules, more staff and more money. The same is true for software.

```mermaid
flowchart LR
  subgraph Inside["Inside one deployable"]
    LY["Layered or MVC"]
    HX["Hexagonal or clean"]
  end
  subgraph Deploy["How many deployables"]
    MO["Monolith"]
    MM["Modular monolith"]
    MS["Microservices"]
  end
  subgraph Talk["How parts talk"]
    SY["Sync calls: REST, gRPC"]
    EV["Events through a broker"]
  end
  subgraph Run["Who runs servers"]
    CT["Containers you run"]
    SV["Serverless functions"]
  end
  LY --> MO
  HX --> MM
  MM --> MS
  MS --> EV
  EV --> SV
```

*What to notice:* the four groups are independent choices. Arrows show a common growth path, not a rule.

**The decision flow.** Use this in an interview. Say each question out loud.

```mermaid
flowchart TD
  S["New system or big rewrite"] --> T{"More than 3 teams that must deploy separately?"}
  T -->|"no"| L{"Spiky, event-triggered work and a small codebase?"}
  L -->|"yes"| SL["Serverless functions plus managed services"]
  L -->|"no"| TT{"Must launch in under 3 months?"}
  TT -->|"yes"| FAST["Layered monolith on a managed DB"]
  TT -->|"no"| MM["Modular monolith, hexagonal for complex rules"]
  T -->|"yes"| D{"Parts scale or release differently, and CI/CD plus tracing ready?"}
  D -->|"no"| MM
  D -->|"yes"| MS["Microservices, one per bounded context"]
  MS --> E{"Many side effects and many listeners?"}
  E -->|"yes"| ED["Add event-driven: broker plus outbox"]
```

Steps of the flow:
1. **Teams first.** Ask how many teams must release on their own. One or two teams can share one deployable easily.
2. **Shape of the load.** Spiky or event-triggered work (file uploads, nightly jobs) fits serverless. You pay only when it runs.
3. **Time-to-market.** A layered monolith on a managed database is the fastest way to launch.
4. **Domain complexity.** Many business rules (lending, insurance) need clean boundaries. Use a modular monolith with hexagonal modules.
5. **Readiness.** Microservices only when parts really scale or release differently. You also need CI/CD (automatic build, test and deploy) and tracing ready.
6. **Side effects.** If one action triggers many reactions, add events on top of any style.

In simple words: start small and simple. Move to a bigger style only when a real number forces you.

**The full comparison:**

| Style | How it works | Best for | Main cost |
|---|---|---|---|
| Layered / MVC | Code split by job: controller, service, repository | Most CRUD apps, fast launch | Rules leak into DB code |
| Modular monolith | One deployable, strict modules, own tables | 1–3 teams, changing domain | Needs discipline at module edges |
| Microservices | Many services, each owns its data, deploys alone | Many teams, parts scale differently | Network failures, ops cost |
| Event-driven | Parts publish facts, others react | Many side effects, loose coupling | Hard to trace, eventual consistency |
| Serverless | Cloud runs functions per event, scales to zero | Spiky or low traffic, glue code | Cold starts, limits, cost at high steady load |
| Hexagonal / clean | Rules in the centre, tech plugged in at edges | Complex domains, long-life systems | More files, mapping code |
| SOA | Shared enterprise services through a central bus | Old large enterprises | Central bus becomes a bottleneck |
| Cell-based | Full copies of the stack, each for a slice of users | Very large SaaS, small blast radius | Many copies to run |

How to read this table: read one row at a time and ask "do I have the problem in column 3?". If not, you do not need that style. The last column is what you pay every day after you pick it. The key takeaway is that every style buys one benefit with one real cost.

**Watch it move — one product over five years:**

| Year | Team | Style | Why it changed |
|---|---|---|---|
| 0 | 5 devs | Layered monolith | Launch fast, one deploy |
| 1 | 15 devs | Modular monolith | Code tangled, teams stepping on each other |
| 3 | 40 devs, 6 teams | Monolith + 4 extracted services | Payments and search scale differently |
| 5 | 90 devs | ~20 services + events | Each team deploys daily on its own |

In simple words: the style grows with the team and the load. It is not chosen once forever.

**Worked example — three clients, three answers:**

| Input | Lending startup | Bank GCC | AI consultancy POC |
|---|---|---|---|
| Team | 6 engineers | 45 engineers, 6 teams | 3 engineers |
| Load | 2,000 loans/day | 3M transactions/day | 500 documents/day, bursty |
| Domain | Medium rules | Many rules, strict audit | Simple pipeline |
| Deadline | 10 weeks | Releases blocked today | 4 weeks |
| Pick | Layered modular monolith | Microservices for 4 hot areas | Serverless pipeline |

How to read it:
1. **Startup:** 2,000 loans/day is about 0.02 requests per second. One server handles this easily. Speed of delivery matters most.
2. **Bank GCC:** 6 teams wait for one quarterly release. Independent deploys pay for the extra ops cost.
3. **AI POC:** 500 documents/day arrive in bursts. Serverless costs almost nothing when idle.

**Real use cases:**
1. A lending fintech launches on a Node.js monolith on one managed Postgres. It splits KYC (Know Your Customer checks) into its own service only after a vendor change and a new team.
2. A large bank GCC keeps its core ledger in the old system. It builds new digital channels as microservices around it.

**Product & business lens:**
- **Product feature:** a UPI-style payments app needs a very fast payment path and many slow side effects (SMS, rewards). That shape asks for sync calls plus events.
- **Business result:** the right style moves lead time (idea to production). A team that deploys daily ships offers before a festival sale.
- **Cost of getting it wrong:** microservices too early can double cloud and people cost. A monolith too long blocks 40 engineers behind one release.

**Where it breaks:**
1. **Copying big tech.** The team picks microservices because a famous company uses them. *Detect:* every feature needs 4 services changed. *Fix:* merge back into a modular monolith.
2. **No decision record.** Nobody remembers why a style was picked. *Detect:* the same debate repeats every quarter. *Fix:* write an ADR (Architecture Decision Record, a one-page note of the decision and the reason).
3. **Style chosen once, never revisited.** *Detect:* release queues grow and deploys take hours. *Fix:* review the style every 6–12 months against team and load numbers.

> **Quick check:**
> 1. Name the four inputs that decide an architecture style.
> 2. True or false: a 6-person team with 2,000 orders/day should start with microservices — why?
> 3. A document pipeline gets 500 files/day in bursts. Which style fits first?

> **Answers:** 1. Team size, scale, domain complexity and time-to-market — these change cost and speed the most. 2. False — the load is tiny and one team gains nothing from separate deploys, so a modular monolith is cheaper and faster. 3. Serverless — it scales up for bursts and costs almost nothing when idle.

> **Explain it back:** I pick an architecture from team ____, scale, domain ____ and time-to-market, and I start with the ____ style that fits today's numbers.

> **Answers:** size; complexity; simplest.

## C2. Layered (n-tier) architecture and MVC
`★★★ Must-know`

> **Think first:** Your Express route handler is 300 lines. It reads the body, checks loan rules, runs SQL and sends an email. A bug in the email part breaks loan creation. What would you split?

> **30-second version:** Layered architecture splits code by technical job into stacked layers. Each layer calls only the layer below it. In an Express or NestJS app this means controller (HTTP), service (business rules), repository (database). MVC (Model-View-Controller) is the same idea for user interfaces. Remember: business rules never touch `req`, `res` or SQL.

**What it is:** Code is split into layers (folders with one job each).
1. **Presentation layer:** controllers and routes. They read the HTTP request and send the HTTP response.
2. **Business layer:** services. They hold the rules, like "a customer can have at most 2 active loans".
3. **Data access layer:** repositories. They run SQL or MongoDB queries.
4. **Database:** PostgreSQL, MongoDB.

**Layer vs tier.** A tier is a separate machine or process. Browser, API server and database server are a 3-tier system. A layer is a folder inside one process. People mix these words, so say which one you mean.

**MVC:** Model (data and rules), View (what the user sees), Controller (takes user input, calls the model, picks the view). In a JSON API the "view" is the JSON response. In React, components are the view.

In simple words: each layer does one job and talks only to the layer below.

**Why it exists:** Without layers, everything sits in the route handler.
1. You cannot unit test a loan rule without starting HTTP and a database.
2. You cannot reuse the rule from a queue consumer or a cron job.
3. Two developers change the same file and break each other.

**Picture it:** A restaurant.

| Restaurant | Layered app |
|---|---|
| Waiter takes the order and serves the plate | Controller: reads request, sends response |
| Chef cooks by recipe rules | Service: business rules |
| Store-room keeper fetches ingredients | Repository: database queries |
| Cold store | Database |
| Waiter never goes into the store room | Controller never runs SQL |

How to read this table: each person has one job. If the waiter also cooks, the kitchen becomes chaos. Code is the same.

```mermaid
flowchart TD
  C["Client: React app or mobile"] --> M["Middleware: auth, logging, errors"]
  M --> R["Controller: read request, validate, send response"]
  R --> S["Service: business rules, transactions"]
  S --> P["Repository: SQL or Mongo queries"]
  P --> DB[("PostgreSQL")]
  S --> X["API clients: SMS, KYC vendor"]
```

*What to notice:* arrows only go down. The service never knows HTTP exists.

```mermaid
sequenceDiagram
  participant U as App
  participant C as LoanController
  participant S as LoanService
  participant R as LoanRepo
  participant D as Postgres
  U->>C: 1. POST /loans amount 500000
  C->>S: 2. createLoan with customerId and amount
  S->>R: 3. countActive for customer
  R->>D: 4. SELECT count of active loans
  D-->>R: 5. count is 1
  S->>R: 6. insert new loan
  R-->>S: 7. loan id 42
  S-->>C: 8. loan object
  C-->>U: 9. 201 Created with JSON
```

Steps:
1. The app sends `POST /loans`. Middleware already checked the login token.
2. The controller reads `req.user.id` and `req.body.amount`. It calls the service with plain values.
3. The service asks the repository how many active loans exist.
4. The repository runs one SQL query.
5. Postgres returns 1. The rule says max 2, so the loan is allowed.
6. The service asks the repository to save the loan.
7. The repository returns the new id, 42.
8. The service returns a plain loan object.
9. The controller turns it into HTTP 201 with JSON.

**Worked example — time budget for this request:**

| Step | Layer | Time |
|---|---|---|
| Auth middleware (JWT check) | Presentation | ~1 ms |
| Validation | Presentation | ~0.5 ms |
| Rule checks | Business | ~0.2 ms |
| 2 SQL queries | Data access | ~2 × 3 ms = 6 ms |
| Total | All | ~8 ms |

How to read it: the layers themselves add almost no time. The database queries are the real cost. So layering is nearly free at runtime. Its cost is only more files.

**Code walkthrough — Express with three layers:**

```js
class RuleError extends Error {}
const COUNT = 'SELECT count(*)::int AS n FROM loans WHERE customer_id=$1 AND status=$2';
const INSERT = 'INSERT INTO loans(customer_id, amount) VALUES($1, $2) RETURNING id';
// repository: only talks to the database
export const makeLoanRepo = (db) => ({
  async countActive(customerId) {
    const { rows } = await db.query(COUNT, [customerId, 'ACTIVE']);
    return rows[0].n;
  },
  async insert({ customerId, amount }) {
    const { rows } = await db.query(INSERT, [customerId, amount]);
    return rows[0].id;
  },
});
// service: business rules only - no req/res, no SQL
export const makeLoanService = (repo) => ({
  async createLoan({ customerId, amount }) {
    if (amount > 1_000_000) throw new RuleError('Amount above product limit');
    const active = await repo.countActive(customerId);
    if (active >= 2) throw new RuleError('Max 2 active loans');
    const id = await repo.insert({ customerId, amount });
    return { id, customerId, amount };
  },
});
// controller: HTTP in, HTTP out
export const makeLoanController = (service) => async (req, res, next) => {
  try {
    const input = { customerId: req.user.id, amount: req.body.amount };
    const loan = await service.createLoan(input);
    res.status(201).json(loan);
  } catch (err) { next(err); } // error middleware maps RuleError to 422
};
// wiring: app.post('/loans', makeLoanController(makeLoanService(makeLoanRepo(pool))));
```

**What this code does, line by line:**
1. `RuleError` is a custom error. Error middleware can turn it into HTTP 422 (rule failed), not 500.
2. The two SQL strings sit at the top. Only the repository uses them.
3. `makeLoanRepo(db)` gets the database pool from outside. So tests can pass a fake `db`.
4. `countActive` runs one query with `$1, $2` placeholders. Placeholders stop SQL injection (attack by putting SQL in user input).
5. `insert` saves the loan and returns the new id with `RETURNING id`. The table's `status` column has the default value `'ACTIVE'`.
6. `makeLoanService(repo)` gets the repository from outside. It holds the two rules: amount limit and max 2 loans.
7. The service returns a plain object. It does not know about HTTP status codes.
8. `makeLoanController(service)` returns an Express handler. It only maps request → service call → response.
9. `next(err)` sends any error to one central error handler. See [Node.js C5](../nodejs/01-nodejs-internals-eventloop-streams.md#C5).
10. The last comment shows wiring. The outer layer builds the inner ones and passes them in.

**NestJS note:** Nest gives you the same three layers out of the box. `@Controller()` classes are controllers. `@Injectable()` services hold rules. Repositories come from TypeORM or Prisma. Nest's DI container (dependency injection, it creates objects and passes them in) does the wiring.

**MVC in two kinds of apps:**

| MVC part | Express + server-rendered pages | React SPA + JSON API |
|---|---|---|
| Model | Service + repository | Service + repository on the server |
| View | EJS or Pug template | React components in the browser |
| Controller | Express route handler | Express controller returning JSON |

How to read it: MVC moved. In old apps the server built the HTML view. In React apps the view lives in the browser. The server only returns JSON.

**Real use cases:**
1. Most bank internal tools (loan back-office, branch portals) are layered Express, Spring or .NET apps. They are easy to staff and easy to read.
2. A SaaS admin API in NestJS uses controllers, services and Prisma repositories. Every new engineer knows where to put code on day one.

**From my projects:** TELUS translation platform was a Next.js + Node.js REST platform. Explain where your route, rule and data code lived. Use the real folder shape.

**Product & business lens:**
- **Product feature:** a loan back-office screen with 20 CRUD (create, read, update, delete) forms. Layered is the fastest way to build it.
- **Business result:** faster onboarding of new developers and fewer regressions (old features breaking).
- **Cost of getting it wrong:** with fat controllers, every small change needs full manual testing. Releases slow down.

**Where it breaks:**
1. **Fat controller.** Rules creep into route handlers. *Detect:* handlers over ~50 lines with `if` rules. *Fix:* move rules into services.
2. **Layer skipping.** A controller calls the repository directly "just this once". *Detect:* a lint rule on imports. *Fix:* route all calls through the service.
3. **Database-centred rules.** Services pass ORM (Object-Relational Mapper) objects everywhere. Rules now depend on the database shape. *Detect:* a schema change breaks business tests. *Fix:* move to hexagonal style for that module (C7).

> **Quick check:**
> 1. In a layered app, which layer owns "max 2 active loans per customer"?
> 2. True or false: a layer and a tier mean the same thing — why?
> 3. Your controller runs SQL directly. Which rule did it break, and what is the fix?

> **Answers:** 1. The service (business) layer — rules must not depend on HTTP or SQL. 2. False — a tier is a separate process or machine, a layer is a code folder inside one process. 3. Layer skipping — move the query into a repository and call it from the service.

> **Explain it back:** The controller handles ____, the service holds business ____, and the repository talks to the ____. Each layer calls only the layer ____ it.

> **Answers:** HTTP; rules; database; below.

## C3. Monolith vs modular monolith vs microservices
`★★★ Must-know`

> **Think first:** Your 12-engineer team ships one Node.js monolith. Deploys take 40 minutes. Two teams keep breaking each other's code. Do you jump to microservices, or try something cheaper first?

> **30-second version:** A monolith is one deployable with one database. A modular monolith is still one deployable, but split inside into strict modules with their own tables. Microservices are many deployables, and each owns its own data. Move to the next step only when a number forces you. Each step adds cost: more network calls, more pipelines, more on-call.

**What it is — how each one works at runtime:**
1. **Monolith:** all code runs in one process. A call from orders to payments is a normal function call. It takes microseconds and cannot fail on the network. All modules read and write the same tables.
2. **Modular monolith:** still one process and one deploy. But code is split into modules (`loan`, `kyc`, `notify`). Each module owns its tables. Other modules call it only through its public functions. A lint rule blocks deep imports.
3. **Microservices:** each module becomes its own service. It runs in its own process, often its own container. It owns its own database. A call between services goes over the network. It takes milliseconds and can time out or fail.

In simple words: the code boundary is the same idea in all three. Only the wall gets thicker: none, a lint rule, then a network.

**Why it exists:** Teams and load grow. One shared codebase becomes slow to change. But splitting too early adds network failures and split data. So the choice must match the team and the load.

**Picture it:** An Indian wedding.

| Wedding | Software |
|---|---|
| One caterer does food, decoration and music | Monolith |
| One caterer, separate counters with own staff and stock | Modular monolith |
| Separate vendors: caterer, decorator, DJ, photographer | Microservices |
| Wedding planner who coordinates all vendors | API gateway, orchestration, platform team |
| Vendors call each other on the phone | Network calls between services |

How to read it: separate vendors give each one freedom. But now you need a planner, contracts and phone calls. Small weddings do not need that.

```mermaid
flowchart LR
  subgraph MONO["Monolith"]
    A1["One app: all code mixed"] --> A2[("One DB, shared tables")]
  end
  subgraph MOD["Modular monolith"]
    B1["One app: loan, KYC, notify modules"] --> B2[("One DB, tables owned per module")]
  end
  subgraph MICRO["Microservices"]
    C1["Loan service"] --> C2[("Loan DB")]
    C3["KYC service"] --> C4[("KYC DB")]
    C1 -->|"HTTP or event"| C3
  end
```

*What to notice:* the modular monolith already has the same boundaries as microservices. Only deploy and data are still shared.

```mermaid
sequenceDiagram
  participant L as Loan module
  participant K as KYC module
  participant LS as Loan service
  participant KS as KYC service
  L->>K: 1. in-process call, about 0.01 ms, cannot fail alone
  K-->>L: 2. VERIFIED
  LS->>KS: 3. HTTP call, 2 to 5 ms, timeout 800 ms
  KS-->>LS: 4. VERIFIED, or 503 if KYC is down
```

Steps:
1. Inside a monolith, the loan module calls KYC like any function.
2. The answer comes back in microseconds. If the app is up, KYC is up.
3. With microservices, the same call goes over HTTP. You must add a timeout and retries.
4. The answer may be an error. The loan service must decide what to do: wait, retry, or fail.

In simple words: microservices turn function calls into network calls. Network calls are slower and can fail.

**Watch it move — the migration path:**

| Stage | Trigger to move on | Team | Deployables |
|---|---|---|---|
| Monolith | Code tangled, slow reviews | 1 team | 1 |
| Modular monolith | One module needs own scaling, release speed or team | 2–3 teams | 1 |
| Extract 1–3 services | Teams blocked by shared release | 3–6 teams | 2–4 |
| Microservices | Most teams need independent deploys | 6+ teams | 10+ |

To extract services from a running monolith, use the strangler fig pattern. You put a gateway in front and move one route at a time. Full steps are in [Microservices C15](../staff-architect-forge/04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#C15).

**Worked example — cost and team numbers** *(assumed prices, as of Dec 2026)*. Assume one container with 1 vCPU and 2 GB costs about $36/month. Assume a small managed Postgres costs about $100/month and a tiny one about $50.

| Item | Monolith | Modular monolith | 8 microservices |
|---|---|---|---|
| Deployables / CI pipelines | 1 | 1 | 8 |
| Containers (2 each for HA) | 3 | 3 | 16 (smaller, ~$18 each) |
| Databases | 1 small | 1 small | 8 tiny |
| Broker, tracing tools | Not needed | Not needed | ~$150+ |
| Infra per month | ~$208 | ~$208 | ~$288 + $400 + $150 ≈ $840 |
| On-call rotations | 1 | 1 | 3–8 |

How to read it:
1. The modular monolith costs the same as the monolith. You get clean boundaries for free.
2. Eight services cost about 4× more in infrastructure here (≈ ₹74,000 vs ₹18,000 at an assumed ₹88/$).
3. People cost is bigger than cloud cost. You need a platform engineer, tracing, contract tests and more on-call.
4. **Team rule of thumb:** one service should be owned by one team of about 5–9 people. Below about 3 teams, a modular monolith usually wins.

**Code walkthrough — a module boundary in a Node.js modular monolith:**

```js
// modules/kyc/index.js - the ONLY file other modules may import
import { makeKycRepo } from './kyc.repo.js';
import { makeKycService } from './kyc.service.js';

export const createKycModule = ({ db, events }) => {
  const service = makeKycService(makeKycRepo(db), events);
  return { getStatus: service.status, verify: service.verify }; // public API
};

// modules/loan/loan.service.js
export const makeLoanService = ({ repo, kyc }) => ({
  async apply(customerId, amount) {
    const status = await kyc.getStatus(customerId); // public API, never KYC tables
    if (status !== 'VERIFIED') throw new Error('KYC pending');
    return repo.insert({ customerId, amount });
  },
});

// app.js - composition root: wires modules together in one place
const kyc = createKycModule({ db: pool, events: bus });
const loans = makeLoanService({ repo: makeLoanRepo(pool), kyc });

// later: KYC becomes a service. Only this line changes:
// const kyc = makeKycHttpClient('http://kyc-svc'); // same getStatus() shape
// lint rule (dependency-cruiser or no-restricted-imports):
// files in loan/ may import kyc/index.js only
```

**What this code does, line by line:**
1. `modules/kyc/index.js` is the front door of the KYC module. Everything else inside is private.
2. `createKycModule` builds the module's repository and service. It returns only two functions.
3. `getStatus` and `verify` are the public API. Other modules cannot touch KYC tables.
4. `makeLoanService` gets `kyc` from outside. It does not import KYC internals.
5. `apply` calls `kyc.getStatus`. It never runs SQL on KYC tables. This keeps data ownership clear.
6. `app.js` is the composition root (the one place where objects are created and wired).
7. The comment shows the payoff. When KYC moves out, you swap in an HTTP client with the same `getStatus`. Loan code does not change.
8. A lint rule enforces the wall. Without it, someone will import `kyc/kyc.repo.js` on a busy day.

**Real use cases:**
1. Shopify publicly wrote about keeping a large modular monolith. They used a tool (Packwerk) to enforce module boundaries instead of splitting into many services.
2. A Swiggy-style app splits catalog, order and payment into services. Catalog reads are far higher than orders, and payments need a separate audit.

**From my projects:** Alkami SDK Dockerization and K8s ephemeral environments are used daily by 3,000+ financial institution customers. Use it to explain the ops cost: every deployable needs a cheap way to run and test alone.

**Product & business lens:**
- **Product feature:** a lending MVP (Minimum Viable Product, the first small version) must launch before a festival season.
- **Business result:** a modular monolith gives the fastest launch and the cheapest infra. It still keeps a path to services.
- **Cost of getting it wrong:** a distributed monolith (services that must deploy together) gives the cost of microservices and the speed of a monolith.

**Where it breaks:**
1. **Big ball of mud (monolith).** *Detect:* any change touches 10+ files across features. *Fix:* draw module boundaries and add import rules.
2. **Shared tables (modular monolith).** *Detect:* a `JOIN` across two modules' tables. *Fix:* call the other module's public API, or keep a read copy fed by events.
3. **Distributed monolith (microservices).** *Detect:* services always deploy together, or one request makes 10 sync hops. *Fix:* merge services, or redraw boundaries using bounded contexts ([Microservices C2](../staff-architect-forge/04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#C2)).

> **Real interview moment:** Candidates often praise microservices in the first minute. The panel then asks, "When would you NOT use them?". Have the team-size and cost numbers ready.

> **Quick check:**
> 1. What is the one difference between a modular monolith and microservices at runtime?
> 2. True or false: a modular monolith may JOIN another module's tables for speed — why?
> 3. A team of 12 has slow deploys and code clashes. What is the cheaper first step?

> **Answers:** 1. Modules call each other in-process; services call over the network and own separate databases and deploys. 2. False — that breaks data ownership and makes later extraction very hard. 3. A modular monolith with strict boundaries and import rules — it fixes clashes without network cost.

> **Explain it back:** A modular monolith has one ____ but strict ____ inside. Microservices turn function calls into ____ calls, so I add timeouts and ____.

> **Answers:** deployable; modules; network; retries.

## C4. Microservices reference architecture — the full picture
`★★★ Must-know`

> **Think first:** A user taps "Place order" in a Swiggy-style app. Name every box the request touches before the "Order placed" screen appears.

> **30-second version:** A microservices system has the same boxes almost everywhere. Client → CDN → API gateway → BFF → services, each with its own database → message broker for events → observability on every hop. Before you split into services, you must already have CI/CD, tracing and clear team ownership. Without them, microservices fail.

**What it is:** A reference architecture (a standard picture you start from and then adjust). Each box has one job:
1. **CDN (Content Delivery Network)** and **WAF (Web Application Firewall):** serve static files from near the user and block attacks and bots.
2. **API gateway:** the single front door. It does TLS (encryption), login checks, rate limits and routing.
3. **BFF (Backend for Frontend):** a thin API per client type. It turns one screen into one call.
4. **Services:** each owns one business capability (orders, payments, catalog) and its own database.
5. **Message broker:** Kafka, RabbitMQ or SQS. Services publish events here. Other services react later.
6. **Observability:** logs, metrics and traces (the path of one request across services).
7. **Platform:** CI/CD, Kubernetes or ECS, secrets, service-to-service security.

In simple words: the gateway lets requests in, services do the work, the broker carries news, and observability watches everything.

**Why it exists:** Without this picture, teams build their own front doors, logins and logging. Nothing matches. Debugging one failed order across 8 services becomes impossible.

**Picture it:** A big shopping mall.

| Mall | Microservices |
|---|---|
| Entry gate security and bag check | CDN + WAF |
| Information desk that sends you to the right floor | API gateway |
| Personal shopper for a family or a business buyer | BFF per client type |
| Separate shops, each with its own stockroom | Services, each with its own DB |
| Public announcement system | Message broker |
| CCTV control room | Observability |
| Mall maintenance team | Platform team: CI/CD, Kubernetes |

How to read it: each shop runs itself. But the mall still needs shared gates, announcements and CCTV. Those shared parts are the platform.

```mermaid
flowchart TD
  CL["Web, mobile, partner apps"] --> CDN["CDN plus WAF: static files, bot block"]
  CDN --> GW["API gateway: TLS, auth, rate limit"]
  GW --> BFF["Mobile BFF: one call per screen"]
  BFF --> OS["Order service"]
  BFF --> CS["Catalog service"]
  OS --> ODB[("Order DB plus outbox table")]
  CS --> CDB[("Catalog DB")]
  ODB -->|"relay publishes events"| MQ["Broker: Kafka or RabbitMQ"]
  MQ --> PS["Payment and notification consumers"]
  OBS["Observability: traces, logs, metrics"] -.-> OS
  PL["Platform: CI/CD, K8s, secrets"] -.-> OS
```

*What to notice:* no service reads another service's database. Data moves only through APIs and events.

```mermaid
sequenceDiagram
  participant U as App
  participant G as Gateway
  participant B as BFF
  participant O as Order service
  participant P as Payment service
  participant K as Broker
  U->>G: 1. POST /orders with JWT
  G->>B: 2. forward after auth and rate limit
  B->>O: 3. createOrder
  O->>P: 4. authorise payment, timeout 800 ms
  P-->>O: 5. approved
  O->>O: 6. save order and outbox row in one transaction
  O-->>B: 7. 201 with order id
  B-->>U: 8. Order placed screen
  O->>K: 9. relay publishes OrderPlaced
```

Steps:
1. The app sends the order with a JWT (JSON Web Token, a signed login token).
2. The gateway checks the token and the rate limit. Then it forwards to the BFF.
3. The BFF calls the order service.
4. Payment must be sync. The user needs to know now. A timeout of 800 ms stops a slow payment service from blocking everything.
5. Payment returns "approved".
6. The order service saves the order and an "outbox" row in one database transaction. The outbox row is the event to publish later.
7. The order service returns 201.
8. The user sees "Order placed" in about 400 ms.
9. A relay reads the outbox and publishes `OrderPlaced`. SMS, rewards and restaurant apps react later. The outbox pattern is explained in [Microservices C7](../staff-architect-forge/04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#C7).

In simple words: the user waits only for what they must see now. Everything else happens later through events.

**Watch it move — one order, with time:**

| Time | Box | What happens |
|---|---|---|
| 0 ms | App | User taps "Place order" |
| ~20 ms | CDN, gateway | Token and rate limit checked |
| ~30 ms | BFF | Calls order service |
| ~60 ms | Order | Validates cart, prices |
| ~360 ms | Payment | Bank or PSP authorises (~300 ms) |
| ~390 ms | Order DB | Order + outbox row committed |
| ~400 ms | App | "Order placed" screen |
| ~1–2 s | Broker, consumers | SMS sent, restaurant notified, rewards added |

How to read it: the slowest sync step is payment. Everything after 400 ms is async, so it does not slow the user.

**What you must have BEFORE going microservices:**

| Must-have | Why | How to check you have it |
|---|---|---|
| CI/CD per service | Each service must deploy alone, many times a day | A service goes to production in under 30 minutes, no manual steps |
| Observability with trace IDs | One request crosses many services | You can find one failed order's full path in under 5 minutes |
| Clear ownership | Someone must fix each service at 2 AM | Each service has one owning team and an on-call rota |
| Infra as code | You will create many similar environments | New service setup is a template, not a ticket |
| Contract tests | Services change their APIs independently | A breaking API change fails the provider's build |
| Service-to-service security | Internal calls must also be checked | mTLS or signed tokens between services |

How to read it: if you cannot tick most rows, fix them first in the monolith. Microservices without these turn small bugs into long outages. The key takeaway is that microservices are an operations investment before they are a code change.

**Worked example — why the BFF calls in parallel:** A mobile home screen needs profile (40 ms), last orders (60 ms) and offers (90 ms).
1. **Sequential calls from the phone over 4G:** each call also pays ~150 ms of mobile network time. Total ≈ (150+40) + (150+60) + (150+90) = 640 ms.
2. **One call to the BFF, which calls all three in parallel inside the data centre:** 150 ms + max(40, 60, 90) = 240 ms.
3. **Tail latency:** suppose each service is slower than 1 s in 1% of calls. A screen that calls 5 services is slow when any one is slow. The chance is 1 − 0.99⁵ ≈ 4.9%. So more services make the slow tail (p99) worse.

In simple words: fewer trips over the mobile network, and parallel calls inside the data centre.

**Code walkthrough — a BFF in Node.js with timeouts and fallbacks:**

```js
// mobile BFF: one screen = one call; fan out in parallel inside the VPC
import express from 'express';
const app = express();

const get = (url, ms) =>
  fetch(url, { signal: AbortSignal.timeout(ms) }).then((r) => {
    if (!r.ok) throw new Error(`${url} -> ${r.status}`);
    return r.json();
  });

app.get('/home', async (req, res) => {
  const id = req.user.id; // set by auth middleware, token checked at the gateway
  const [profile, orders, offers] = await Promise.allSettled([
    get(`http://profile-svc/users/${id}`, 300),
    get(`http://order-svc/users/${id}/orders?limit=5`, 500),
    get(`http://offer-svc/offers?user=${id}`, 200),
  ]);
  if (profile.status === 'rejected') {
    return res.status(503).json({ error: 'Please try again' }); // profile is required
  }
  res.json({
    name: profile.value.name,
    recentOrders: orders.status === 'fulfilled' ? orders.value : [],
    offers: offers.status === 'fulfilled' ? offers.value : [], // optional: degrade
  });
});
```

**What this code does, line by line:**
1. `get(url, ms)` calls a service with Node's built-in `fetch`. `AbortSignal.timeout(ms)` cancels the call if it is too slow.
2. A non-2xx status becomes an error. So a 500 from a service is treated as a failure.
3. `req.user.id` comes from auth middleware. The gateway already checked the token.
4. `Promise.allSettled` runs all three calls at the same time. It waits for all, even if some fail.
5. Each call has its own timeout. Offers are least important, so they get only 200 ms.
6. Profile is required. If it fails, the BFF returns 503 (service unavailable).
7. Orders and offers are optional. If they fail, the screen shows an empty list. This is graceful degradation (show less, but do not fail).
8. In production, OpenTelemetry auto-instrumentation adds a `traceparent` header to each `fetch`. So one trace shows all three calls.

**Deep dives live elsewhere:** sync vs async ([Microservices C3](../staff-architect-forge/04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#C3)), gateway and BFF ([C4](../staff-architect-forge/04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#C4)), resilience ([C5](../staff-architect-forge/04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#C5)), saga ([C6](../staff-architect-forge/04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#C6)), CQRS ([C8](../staff-architect-forge/04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#C8)), broker choice ([C9](../staff-architect-forge/04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#C9)), observability ([C13](../staff-architect-forge/04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#C13)).

**Real use cases:**
1. A bank's mobile app: gateway enforces OAuth tokens and per-customer limits. A mobile BFF builds the home screen (balance, last 5 transactions, offers) in one call.
2. An e-commerce sale: catalog runs 20 pods, orders run 6 pods. Each scales on its own load during the sale.

**From my projects:** Cvent Passkey/Pago AWS APIs, where deployment cost was cut by 15%. Explain how those APIs were exposed and deployed. Tie the cost cut to "only scale what needs scaling".

**Product & business lens:**
- **Product feature:** Flipkart-style Big Billion Days. Catalog and cart get 10× traffic. Account settings do not.
- **Business result:** scale only the hot services, so the sale stays up and cloud cost stays controlled.
- **Cost of getting it wrong:** no tracing means a failed payment takes hours to debug. Customers are charged but get no order.

**Where it breaks:**
1. **Chatty services.** One request makes 10+ sync hops. *Detect:* traces show long chains. *Fix:* BFF aggregation, events, or merge the services.
2. **Shared database.** Two services write the same table. *Detect:* schema change needs two teams. *Fix:* one owner per table, others use the API or events.
3. **No platform.** Each team builds its own pipeline and logging. *Detect:* new service setup takes weeks. *Fix:* a golden-path template (standard repo, pipeline and dashboards).

> **Quick check:**
> 1. Name the box that turns one mobile screen into one network call.
> 2. True or false: you can add tracing after you split into microservices — why?
> 3. The offers service is slow. What should the home screen do?

> **Answers:** 1. The BFF (Backend for Frontend) — it fans out calls inside the data centre. 2. False — without tracing from day one you cannot debug cross-service failures, so it is a must-have before the split. 3. Show the screen without offers (graceful degradation) — offers are optional, so a short timeout and an empty list are fine.

> **Explain it back:** The ____ is the front door, the ____ shapes data per screen, each service owns its own ____, and the ____ carries events to other services.

> **Answers:** API gateway; BFF; database; broker.

## C5. Event-driven architecture
`★★★ Must-know`

> **Think first:** After a loan is approved, six things must happen: SMS, email, CRM update, credit bureau report, analytics and an agent dashboard update. Should the loan service call all six?

> **30-second version:** In event-driven architecture, a service publishes an event (a fact in past tense, like `LoanApproved`). It does not know who listens. Other services subscribe and react in their own time. This removes waiting and coupling. You pay with eventual consistency (data becomes correct a little later) and harder debugging.

**What it is:** Parts of the system talk by sending events through a broker.

**Three kinds of event style:**
1. **Event notification:** a thin event, like `{ type: 'LoanApproved', loanId: 42 }`. Consumers call back to get details if they need them.
2. **Event-carried state transfer:** a fat event that includes the data consumers need, like customer mobile and amount. Consumers do not call back.
3. **Event sourcing:** the list of events IS the source of truth. Current state is calculated by replaying events.

**Pub/sub vs queue:**
1. **Pub/sub (publish/subscribe):** every subscriber gets its own copy. Examples: Kafka consumer groups, SNS, a RabbitMQ topic exchange.
2. **Queue:** each message goes to only one worker among many. This is called competing consumers. Examples: SQS, a RabbitMQ queue, BullMQ.

**Choreography vs orchestration:**
1. **Choreography:** each service reacts to events and publishes its own. Nobody is in charge.
2. **Orchestration:** one orchestrator (a coordinator service or workflow) tells each service what to do, step by step.

In simple words: an event says "this happened". Pub/sub gives everyone a copy. A queue gives each job to one worker.

**Why it exists:** If the loan service calls six services in a chain, it waits for all six. If any one is down, the loan approval fails. Every new listener means changing the loan service. Events remove all three problems.

**Picture it:** School life.

| School | Event-driven |
|---|---|
| Principal pins a notice on the board | Service publishes an event |
| Every class reads the notice | Pub/sub: every subscriber gets a copy |
| Bank token counter: next free clerk takes the token | Queue: one worker per message |
| Wedding guests react on their own when the baraat arrives | Choreography |
| Wedding planner calls each vendor in order | Orchestration |

How to read it: the notice board does not care who reads. The token counter makes sure each job is done once.

```mermaid
flowchart LR
  LS["Loan service: publishes LoanApproved"] --> T["Topic: loan-events"]
  T --> N["Notification service"]
  T --> CRM["CRM sync"]
  T --> BUR["Bureau reporting"]
  T --> AN["Analytics"]
  N --> Q["Queue: sms-jobs"]
  Q --> W1["SMS worker 1"]
  Q --> W2["SMS worker 2"]
```

*What to notice:* the topic gives every subscriber a copy (pub/sub). The SMS queue gives each job to one worker (competing consumers).

```mermaid
sequenceDiagram
  participant L as Loan service
  participant D as Loan DB
  participant R as Outbox relay
  participant B as Broker
  participant S as SMS service
  participant C as CRM sync
  L->>D: 1. commit loan and outbox row together
  R->>D: 2. read new outbox rows
  R->>B: 3. publish LoanApproved
  B->>S: 4. deliver copy to SMS queue
  B->>C: 5. deliver copy to CRM queue
  S-->>B: 6. ack after sending SMS
  C-->>B: 7. ack after upsert by event id
```

Steps:
1. The loan and the event row are saved in one transaction. So the event is never lost.
2. A relay process reads new outbox rows.
3. It publishes them to the broker.
4. The SMS service gets its own copy.
5. The CRM service gets its own copy too.
6. SMS acks (confirms) after it has done the work. If it crashes before ack, the broker sends the event again.
7. CRM uses the event id to skip duplicates. This makes the consumer idempotent (doing it twice gives the same result as once).

**Choreography vs orchestration — picture:**

```mermaid
flowchart LR
  subgraph CH["Choreography"]
    O1["Order"] -->|"OrderPlaced"| P1["Payment"]
    P1 -->|"PaymentDone"| I1["Inventory"]
    I1 -->|"StockReserved"| S1["Shipping"]
  end
  subgraph OR["Orchestration"]
    SA["Order saga orchestrator"] -->|"charge"| P2["Payment"]
    SA -->|"reserve"| I2["Inventory"]
    SA -->|"ship"| S2["Shipping"]
  end
```

How to read it: choreography is simple for 2–3 steps. Orchestration is better when you need one place to see the whole flow and to undo steps. Saga details live in [Microservices C6](../staff-architect-forge/04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#C6).

**The three event styles compared:**

| Style | Payload | Source of truth | Use when |
|---|---|---|---|
| Event notification | Only id and type | Publisher's DB | Consumers rarely need details |
| Event-carried state | Data consumers need | Publisher's DB, copies elsewhere | Consumers must work if publisher is down |
| Event sourcing | Every change as an event | The event log | Full audit and replay needed (ledgers) |

How to read it: move down the table only when you need more. Event sourcing is powerful but hard. Most teams need only the first two.

**Watch it move — event sourcing for a wallet:**

| # | Event | Balance after replay |
|---|---|---|
| 1 | WalletOpened | ₹0 |
| 2 | MoneyAdded ₹10,000 | ₹10,000 |
| 3 | MoneySpent ₹2,500 | ₹7,500 |
| 4 | MoneyAdded ₹1,000 | ₹8,500 |
| snapshot | Balance at event 4 = ₹8,500 | Later replays start here |

How to read it: the balance is never stored as the truth. It is calculated from events. A snapshot saves time, so you do not replay millions of events.

In simple words: event sourcing keeps the full history, and the current value is just a sum.

**Worked example — sync chain vs events:**
1. **Sync chain:** six calls of ~100 ms each = ~600 ms. Each service is 99.9% available. All six must work: 0.999⁶ ≈ 99.4%.
2. **Event-driven:** the loan service commits in ~30 ms and returns. Consumers finish within ~0.2–2 s.
3. **Burst handling:** approvals peak at 20 per second. The SMS provider allows only 10 per second. During a 5-minute spike, the backlog grows by 10 per second: 10 × 300 = 3,000 messages. The queue holds them. It drains in about 5 minutes after the spike. No approval fails.

In simple words: the queue is a shock absorber between a fast producer and a slow consumer.

**Code walkthrough — publish and an idempotent consumer with RabbitMQ (`amqplib`):**

```js
import amqp from 'amqplib';
import { randomUUID } from 'node:crypto';
const conn = await amqp.connect(process.env.AMQP_URL);
const ch = await conn.createChannel();
await ch.assertExchange('loan-events', 'topic', { durable: true });

// publisher - in production the outbox relay calls this
export const publish = (type, data) => {
  const event = { id: randomUUID(), type, time: new Date().toISOString(), data };
  const body = Buffer.from(JSON.stringify(event));
  ch.publish('loan-events', type, body, { persistent: true });
};

// consumer - SMS service has its own queue bound to the topic
await ch.assertQueue('sms.loan-approved', { durable: true });
await ch.bindQueue('sms.loan-approved', 'loan-events', 'loan.approved');
await ch.prefetch(10);
ch.consume('sms.loan-approved', async (msg) => {
  const event = JSON.parse(msg.content.toString());
  try {
    const seen = await db.query('SELECT 1 FROM processed_events WHERE id=$1', [event.id]);
    if (seen.rowCount === 0) {
      await sms.send(event.data.mobile, 'Your loan is approved');
      await db.query('INSERT INTO processed_events(id) VALUES($1)', [event.id]);
    }
    ch.ack(msg);
  } catch (err) {
    ch.nack(msg, false, false); // goes to the dead-letter queue set on this queue
  }
});
```

**What this code does, line by line:**
1. Connect to RabbitMQ and open a channel.
2. `assertExchange('loan-events', 'topic')` creates a topic exchange. It routes by event type, like `loan.approved`.
3. `publish` wraps data in an envelope: unique `id`, `type`, `time`. The id is used for duplicate checks.
4. `persistent: true` asks RabbitMQ to save the message to disk.
5. The SMS service creates its own durable queue. It binds only to `loan.approved`. Other services bind their own queues, so each gets a copy.
6. `prefetch(10)` means at most 10 unacked messages per consumer. This is backpressure (slowing input so a worker is not flooded).
7. The consumer checks `processed_events`. If it already saw this id, it skips the SMS.
8. It sends the SMS, then records the id. A crash between these two lines can still send twice. Delivery is at-least-once, so the business must accept rare duplicates or use a stronger key. See [Microservices C7](../staff-architect-forge/04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#C7).
9. `ack` tells the broker the job is done.
10. `nack(msg, false, false)` rejects without requeue. The queue's dead-letter setting moves it to a DLQ (dead-letter queue, a parking place for failed messages).

**Real use cases:**
1. UPI-style payments: the debit result is sync. SMS, rewards, statements and fraud analytics are events.
2. E-commerce: `OrderPlaced` feeds the warehouse, invoice, email, recommendations and analytics. Each team adds a consumer without touching the order service.

**From my projects:** RabbitMQ and BullMQ are on your profile. ADEPT does automated log analysis and root-cause triage. Explain where work was queued and processed async, using the real flow.

**Product & business lens:**
- **Product feature:** "Loan approved" SMS within seconds, plus CRM and bureau updates in the background.
- **Business result:** approval latency stays low. New features (a WhatsApp alert) ship without touching the core loan service.
- **Cost of getting it wrong:** lost events mean a customer is approved but never told. Duplicate events mean two SMS, or worse, two credits.

**Where it breaks:**
1. **Lost events (dual write).** The service saves to DB, then crashes before publishing. *Detect:* DB rows with no matching event. *Fix:* transactional outbox.
2. **Duplicates and wrong order.** *Detect:* double SMS, status going back from "approved" to "applied". *Fix:* idempotent consumers, a partition key per loan for ordering, version numbers on events.
3. **Event spaghetti.** Nobody knows which service reacts to what. *Detect:* a new engineer cannot draw the flow. *Fix:* an event catalog (AsyncAPI docs), tracing across the broker, orchestration for long flows.

> **Quick check:**
> 1. What is the difference between pub/sub and a queue?
> 2. True or false: with event-driven architecture, all services always see the same data at the same moment — why?
> 3. A flow has 7 steps and needs undo on failure. Choreography or orchestration?

> **Answers:** 1. Pub/sub gives every subscriber a copy; a queue gives each message to one worker among many. 2. False — it is eventually consistent, so consumers update a little later. 3. Orchestration — one place sees the whole flow and runs the undo steps.

> **Explain it back:** An event is a ____ in past tense. Pub/sub gives every subscriber a ____. A queue gives each message to ____ worker. Consumers must be ____ because brokers can deliver twice.

> **Answers:** fact; copy; one; idempotent.

## C6. Serverless architecture
`★★★ Must-know`

> **Think first:** Your KYC document upload gets 50 uploads at night and 5,000 between 10 and 11 AM. Would you keep 4 containers running all day?

> **30-second version:** In serverless, you write functions. The cloud runs them when an event arrives. It scales from zero to thousands and bills per request and per millisecond. On AWS: API Gateway in front, Lambda for code, SQS or EventBridge for events. It is cheap for spiky or low traffic. It gets costly at high, steady traffic, and it has cold starts and time limits.

**What it is:** "Serverless" does not mean no servers. It means you do not manage them.
1. **AWS Lambda:** runs your function per event. Max run time is 15 minutes.
2. **API Gateway:** turns HTTP requests into Lambda calls. It adds auth and throttling (limiting request rate).
3. **SQS (Simple Queue Service):** a queue that buffers work for Lambda.
4. **EventBridge:** an event bus. Rules send each event to the right target.
5. **S3, DynamoDB, Step Functions:** managed storage, database and workflow pieces.

**How Lambda works, step by step:**
1. An event arrives (HTTP call, S3 upload, SQS message).
2. If no warm execution environment (a small micro-VM with your code loaded) is free, Lambda creates one. This is a **cold start**. It downloads code, starts Node.js and runs your top-level init code.
3. Lambda runs your `handler` function with the event.
4. The environment stays warm for some minutes. The next event skips step 2. This is a **warm start**.
5. One environment handles one request at a time. So concurrency (number of environments running) = requests per second × average duration in seconds.

In simple words: the cloud starts a small box for your function on demand, and keeps it for a while in case more work comes.

**Why it exists:** Many workloads are idle most of the day. Paying for always-on servers wastes money. Serverless also removes patching, scaling and capacity planning work.

**Picture it:** Getting around in a city.

| Transport | Compute |
|---|---|
| Owning a car: pay even when parked | Always-on containers or VMs |
| Booking an Ola or Uber per ride | Serverless: pay per request |
| Waiting a few minutes for the cab to arrive | Cold start |
| Cab already nearby, comes instantly | Warm start |
| Daily long commute: owning is cheaper | High steady traffic: containers are cheaper |

How to read it: per-ride is great for rare trips. For a daily long commute, owning wins. Compute works the same way.

```mermaid
flowchart LR
  U["Mobile app"] --> AG["API Gateway HTTP API: auth, throttling"]
  AG --> F1["Lambda: create presigned upload URL"]
  U -->|"PUT file directly"| S3["S3 bucket: KYC documents"]
  S3 -->|"Object Created event"| EB["EventBridge: route by rule"]
  EB --> Q["SQS queue with DLQ"]
  Q --> F2["Lambda: OCR and KYC checks"]
  F2 --> DB[("DynamoDB: KYC status")]
  F2 -->|"KycChecked event"| EB
  EB --> F3["Lambda: notify customer"]
```

*What to notice:* the file never passes through your function. S3 takes the upload directly. SQS protects the OCR function from bursts.

```mermaid
sequenceDiagram
  participant C as Client
  participant G as API Gateway
  participant L as Lambda service
  participant E as Execution env
  C->>G: 1. GET /upload-url
  G->>L: 2. invoke
  L->>E: 3. cold start, load code, run init
  E-->>G: 4. 200 with URL after about 300 to 1000 ms
  C->>G: 5. second request 2 s later
  G->>L: 6. invoke
  L->>E: 7. warm start, run handler only
  E-->>G: 8. 200 with URL in about 20 ms
```

Steps:
1. The client asks for an upload URL.
2. API Gateway invokes Lambda.
3. No warm environment exists. Lambda creates one and runs init code.
4. The first response is slow, roughly 300 ms to over 1 s for Node.js. It depends on bundle size and init work.
5. A second request comes soon after.
6. API Gateway invokes Lambda again.
7. The environment is warm. Only the handler runs.
8. The response takes about 20 ms.

**Watch it move — concurrency through a morning (200 ms per request):**

| Time | Requests/s | Concurrent environments | What happens |
|---|---|---|---|
| 09:00 | 5 | 5 × 0.2 = 1 | One warm environment |
| 10:00 | 100 | 100 × 0.2 = 20 | 19 cold starts as it scales |
| 10:30 | 300 | 60 | 40 more cold starts |
| 13:00 | 10 | 2 | Idle environments are removed later |

How to read it: cold starts happen when traffic rises. If p99 latency matters, use provisioned concurrency (environments kept warm for a fee).

**Limits to know** *(as of Dec 2026, check AWS quotas)*:

| Limit | Value | What it means |
|---|---|---|
| Max run time | 15 minutes | Longer jobs go to Step Functions or Fargate |
| Memory | 128 MB to 10,240 MB | CPU grows with memory |
| Sync request/response payload | 6 MB | Big files go through S3, not the function |
| Default concurrency | 1,000 per region (can be raised) | One noisy function can starve others |
| API Gateway timeout | About 29–30 s | Long APIs must become async jobs |

How to read it: most serverless designs are shaped by these limits. Big files go to S3, long work goes to queues or workflows.

**Worked example — cost at 1M vs 100M requests per month** *(assumed us-east-1 list prices, as of Dec 2026, free tier ignored)*. Lambda: $0.20 per 1M requests, $0.0000166667 per GB-second. API Gateway HTTP API: $1.00 per 1M requests. Function: 512 MB (0.5 GB), 200 ms average.

**At 1M requests/month:**
1. Requests: 1 × $0.20 = $0.20.
2. Compute: 1M × 0.2 s × 0.5 GB = 100,000 GB-s × $0.0000166667 = $1.67.
3. API Gateway: $1.00.
4. Total ≈ **$2.87/month** (≈ ₹250 at an assumed ₹88/$).
5. Containers instead: 2 Fargate tasks (0.5 vCPU, 1 GB) for high availability ≈ 2 × $18 = $36, plus a load balancer ≈ $20. Total ≈ **$56** (≈ ₹4,900). Serverless is about 20× cheaper.

**At 100M requests/month:**
1. Requests: 100 × $0.20 = $20.
2. Compute: 10,000,000 GB-s × $0.0000166667 = $166.67.
3. API Gateway: 100 × $1.00 = $100.
4. Total ≈ **$287/month** (≈ ₹25,000).
5. Average load is 100M ÷ 2.63M seconds ≈ 38 requests/s. Concurrency ≈ 38 × 0.2 ≈ 8.
6. Containers instead: 4 Fargate tasks (1 vCPU, 2 GB) ≈ 4 × $36 = $144, plus a load balancer ≈ $30. Total ≈ **$175**. Now containers are cheaper.
7. With the older REST API type (~$3.50 per 1M), API Gateway alone would be $350.

In simple words: serverless wins when traffic is low or spiky. Containers win when traffic is high and steady. Do this maths in the interview.

**Code walkthrough — a Lambda that processes an SQS batch safely:**

```js
// handler.mjs - SQS trigger, batch size 10, "report batch item failures" turned on
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand } from '@aws-sdk/lib-dynamodb';
import { runKycChecks } from './kyc.mjs';

// init code: runs once per cold start, reused while the environment is warm
const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const TABLE = process.env.KYC_TABLE;

export const handler = async (event) => {
  const batchItemFailures = [];
  for (const record of event.Records) {
    try {
      const { detail } = JSON.parse(record.body); // EventBridge envelope from S3
      const key = detail.object.key; // e.g. kyc/CUST42/pan.jpg
      const customerId = key.split('/')[1];
      const result = await runKycChecks(key); // OCR + name match
      await ddb.send(new PutCommand({
        TableName: TABLE,
        Item: { customerId, status: result.status, checkedAt: Date.now() },
      }));
    } catch (err) {
      console.error({ msgId: record.messageId, err: err.message });
      batchItemFailures.push({ itemIdentifier: record.messageId }); // retry only this one
    }
  }
  return { batchItemFailures };
};
```

**What this code does, line by line:**
1. The function is triggered by SQS. It gets up to 10 messages per call.
2. The DynamoDB client is created outside the handler. It is built once per cold start and reused on warm starts. This saves time and connections.
3. `handler` loops over each SQS record.
4. The SQS body holds an EventBridge event. S3 put the file key in `detail.object.key`.
5. The customer id is read from the key path.
6. `runKycChecks` does the OCR and checks. Keep it well under the queue's visibility timeout.
7. The result is saved in DynamoDB with a timestamp. Writing the same item again gives the same result, so retries are safe.
8. If one record fails, only its id goes into `batchItemFailures`. SQS retries only that message, not the whole batch.
9. After a set number of retries, SQS moves the message to the DLQ.

**When to use and when not:**

| Use serverless when | Avoid serverless when |
|---|---|
| Traffic is spiky or mostly idle | Traffic is high and steady all day |
| Work is event-triggered: uploads, webhooks, cron | Jobs run longer than 15 minutes |
| Small team, no ops staff | You need p99 under ~50 ms with no warm-up cost |
| Glue between managed services | Heavy long-lived connections: WebSockets at scale, big DB pools |

How to read it: the left column describes the "Ola per ride" case. The right column describes the "daily commute" case. Many real systems mix both: containers for the core API, Lambda for events around it.

**Real use cases:**
1. Bank onboarding: S3 upload → EventBridge → SQS → Lambda for OCR and checks. The core onboarding API runs on containers.
2. A RAG (Retrieval-Augmented Generation) ingestion pipeline: each uploaded document triggers chunking and embedding in Lambda. It costs almost nothing on quiet days.

**From my projects:** Cvent Passkey/Pago AWS APIs and the 15% deployment cost cut. Explain which parts ran always-on and which could be event-driven. Compare with the cost maths above.

**Product & business lens:**
- **Product feature:** instant KYC document checks during a salary-day campaign, with 100× more uploads for two hours.
- **Business result:** no idle cost on quiet days. No failed uploads during the spike.
- **Cost of getting it wrong:** a recursive trigger (a function writes to the same bucket that triggers it) can run up a huge bill in hours.

**Where it breaks:**
1. **Cold starts on user-facing APIs.** *Detect:* p99 latency spikes after quiet periods. *Fix:* smaller bundles, less init work, provisioned concurrency for key paths.
2. **Database connection storms.** 500 environments each open a Postgres connection. *Detect:* "too many connections" errors. *Fix:* RDS Proxy, or DynamoDB, or lower concurrency limits.
3. **Runaway cost or loops.** *Detect:* AWS Budgets alarm, sudden invocation spike. *Fix:* separate input and output buckets or prefixes, reserved concurrency caps, billing alerts.

More AWS detail: [AWS C3 compute choice](../aws/01-aws-saa-and-microservices-qna.md#C3), [AWS C7 messaging](../aws/01-aws-saa-and-microservices-qna.md#C7), [AWS Q8 Lambda limits](../aws/01-aws-saa-and-microservices-qna.md#Q8).

> **Quick check:**
> 1. What is a cold start?
> 2. True or false: serverless is always cheaper than containers — why?
> 3. A job takes 40 minutes. Can it run in one Lambda call? What do you use?

> **Answers:** 1. Creating a new execution environment, loading code and running init before the handler — it adds hundreds of ms. 2. False — at 100M steady requests/month our maths showed ~$287 for serverless vs ~$175 for containers. 3. No, Lambda stops at 15 minutes — use Step Functions to split it, or run it on Fargate.

> **Explain it back:** Serverless bills per ____ and per millisecond. Concurrency equals requests per second times ____. It wins for ____ traffic and loses for high ____ traffic.

> **Answers:** request; duration; spiky (or low); steady.

## C7. Hexagonal (ports and adapters) and clean architecture
`★★★ Must-know`

> **Think first:** Your loan rules must work from a REST API today, a Kafka consumer next month and an AI agent tool call next quarter. Later you may move from Postgres to DynamoDB. Where must the loan rules live so none of these changes touch them?

> **30-second version:** Put business rules in the centre. The outside world (HTTP, database, queues, SMS, LLM vendors) plugs in at the edges. The core defines **ports** (interfaces it needs). **Adapters** are the code that implements those ports for one technology. The dependency rule: code imports point inward only. The core never imports Express, `pg` or the AWS SDK.

**What it is:**
1. **Hexagonal architecture**, also called **ports and adapters**, was named by Alistair Cockburn in 2005.
2. **Core:** domain rules (EMI maths, loan limits) and use cases (one business action, like "apply for loan").
3. **Port:** a small interface owned by the core. Example: `LoanRepo` with `countActive()` and `save()`.
4. **Driving adapters** (also called primary) call into the core. Examples: REST controller, queue consumer, CLI, MCP tool for an AI agent.
5. **Driven adapters** (also called secondary) are called by the core through a port. Examples: Postgres repository, SMS client, LLM client.
6. **Clean architecture** (Robert C. Martin, 2012) draws the same idea as circles. Entities in the middle, then use cases, then interface adapters, then frameworks and drivers. **Onion architecture** is the same idea too.

In simple words: the business rules sit in the middle and know nothing about technology. Technology plugs into them.

**Why it exists:** In a layered app, the service layer imports the repository, which imports the ORM. So business rules depend on the database. Changing the database, or testing rules without it, becomes hard. Hexagonal flips that dependency. This is dependency inversion (the "D" in SOLID, C9).

**Picture it:** A phone and chargers.

| Phone and charger | Hexagonal |
|---|---|
| The phone | Core: business rules |
| USB-C socket on the phone | Port: interface the core defines |
| Charger from any brand | Adapter: Postgres, DynamoDB, fake for tests |
| The phone does not change for a new charger | Core does not change for a new database |
| Travel adapter plug abroad | Anti-corruption layer for a legacy system |

How to read it: the phone decides the socket shape. Chargers must fit it. In code, the core decides the port shape. Adapters must fit it.

```mermaid
flowchart LR
  subgraph Driving["Driving adapters - call in"]
    REST["REST controller"]
    MQC["Queue consumer"]
    MCP["MCP tool for an AI agent"]
  end
  subgraph Core["Core - no framework imports"]
    UC["Use case: ApplyForLoan"]
    DOM["Domain: loan rules, EMI maths"]
  end
  subgraph Driven["Driven adapters - called by the core"]
    PG["Postgres loan repo"]
    SMS["SMS client"]
    FAKE["In-memory repo for tests"]
  end
  REST --> UC
  MQC --> UC
  MCP --> UC
  UC --> DOM
  UC -->|"LoanRepo port"| PG
  UC -->|"Notifier port"| SMS
  UC -.->|"same port in tests"| FAKE
```

*What to notice:* three different entry points call the same use case. Two real adapters and one fake fit the same ports.

```mermaid
flowchart LR
  F["Frameworks: Express, pg, AWS SDK"] -->|"imports"| A["Adapters: controllers, repos"]
  A -->|"imports"| U["Use cases"]
  U -->|"imports"| E["Entities: domain rules"]
```

*What to notice:* this is the dependency rule. Arrows show who imports whom. Nothing in the centre imports anything outside.

Steps of one request:
1. Express receives `POST /loans`. The REST adapter turns the request into plain values.
2. The adapter calls the `applyForLoan` use case.
3. The use case calls `loanRepo.countActive()` through the port. It does not know it is Postgres.
4. The Postgres adapter runs SQL and returns a number.
5. The use case applies the rules and calls `loanRepo.save()` and `notifier.notify()`.
6. It returns a plain result. The REST adapter maps it to HTTP 201 or 422.

**Node.js folder structure:**

```text
src/
  domain/          loan.js              pure rules: EMI, limits (no imports from outside)
  application/     applyForLoan.js      use case; ports described with JSDoc
  adapters/
    in/http/       loanController.js    Express -> use case
    in/queue/      loanConsumer.js      RabbitMQ message -> same use case
    in/mcp/        loanTool.js          MCP tool -> same use case
    out/postgres/  pgLoanRepo.js        implements LoanRepo port
    out/sms/       smsNotifier.js       implements Notifier port
  main.js          composition root: builds adapters, injects them into use cases
```

**Code walkthrough — a use case, its ports and a test with fakes:**

```js
// application/applyForLoan.js - no Express, no pg, no AWS imports here
/** Driven port. @typedef {{ countActive: (id: string) => Promise<number>,
 *  save: (loan: object) => Promise<string> }} LoanRepo */
/** @typedef {{notify:(customerId:string, text:string)=>Promise<void>}} Notifier */

export const emiFor = (principal, yearlyRate, months) => {
  const r = yearlyRate / 12;
  return (principal * r * (1 + r) ** months) / ((1 + r) ** months - 1);
};

export const makeApplyForLoan = ({ loanRepo, notifier, maxActive = 2 }) =>
  async ({ customerId, amount, months }) => {
    if ((await loanRepo.countActive(customerId)) >= maxActive) {
      return { ok: false, reason: 'MAX_ACTIVE_LOANS' };
    }
    const emi = Math.round(emiFor(amount, 0.12, months));
    const loan = { customerId, amount, months, emi, status: 'APPLIED' };
    const id = await loanRepo.save(loan);
    await notifier.notify(customerId, `Loan ${id} applied. EMI Rs ${emi}`);
    return { ok: true, id, emi };
  };

// test/applyForLoan.test.js - fakes instead of real adapters: no DB, no network
import test from 'node:test';
import assert from 'node:assert/strict';
test('blocks a third active loan', async () => {
  const loanRepo = { countActive: async () => 2, save: async () => 'L1' };
  const apply = makeApplyForLoan({ loanRepo, notifier: { notify: async () => {} } });
  const result = await apply({ customerId: 'C1', amount: 500000, months: 36 });
  assert.deepEqual(result, { ok: false, reason: 'MAX_ACTIVE_LOANS' });
});
```

**What this code does, line by line:**
1. The file has no imports from Express, `pg` or AWS. This is the dependency rule in practice.
2. The two JSDoc typedefs describe the ports. JavaScript has no interfaces, so the port is "the shape the core needs".
3. `emiFor` is a pure domain rule. Same input always gives the same output. It is easy to test.
4. `makeApplyForLoan` receives its adapters from outside. This is dependency injection.
5. The first rule checks active loans through the `LoanRepo` port.
6. The EMI is calculated by the domain rule. Then the loan is saved through the port.
7. The customer is told through the `Notifier` port. The core does not know if it is SMS, email or WhatsApp.
8. The result is a plain object, not an HTTP response. Each driving adapter maps it its own way.
9. The test passes small fake objects. It runs in milliseconds, with no database.
10. In `main.js`, you pass the real Postgres and SMS adapters instead. The use case code is the same.

**Worked example — numbers:**
1. ₹5,00,000 at 12% a year for 36 months. Monthly rate r = 0.01. (1.01)³⁶ ≈ 1.4308.
2. EMI = 5,00,000 × 0.01 × 1.4308 ÷ 0.4308 ≈ **₹16,607**.
3. The same use case runs from REST, from a RabbitMQ message and from an MCP tool. All three give ₹16,607. There are three adapters but only one rule.
4. Moving Postgres → DynamoDB: write one new adapter (`ddbLoanRepo.js`) with the same two functions. Change one line in `main.js`. Zero lines in the use case and zero unit tests change.

**Layered vs hexagonal — the key difference:**

| Point | Layered | Hexagonal |
|---|---|---|
| Who depends on whom | Service imports repository | Repository adapter implements a port the core owns |
| Where rules sit | Middle layer, aware of ORM objects | Centre, pure JS |
| Test rules without DB | Hard, needs mocks of ORM | Easy, pass a fake adapter |
| New entry point (queue, agent) | Often copies controller logic | Add one driving adapter |
| Cost | Fewer files | More files and mapping code |

How to read it: hexagonal costs more files. It pays back when rules are complex and the system lives many years. For simple CRUD, layered is enough.

In simple words: layered points arrows down to the database. Hexagonal points all arrows into the business rules.

**Real use cases:**
1. A lending platform keeps credit rules in a pure core. The same rules serve the web app, the partner API and a batch job.
2. An AI assistant at a bank calls "check loan eligibility" as a tool. The tool is just one more driving adapter over the same use case. No rule is copied into prompts.

**From my projects:** ADEPT is a multi-agent log triage system with Spec-Driven Development. Explain how agent tools call existing business logic through clear interfaces, using the real structure.

**Product & business lens:**
- **Product feature:** a bank adds WhatsApp, an AI assistant and a partner API on top of the same loan rules.
- **Business result:** each new channel is weeks of adapter work, not a rewrite. Rules stay the same across channels, which auditors like.
- **Cost of getting it wrong:** rules copied into each channel drift apart. One channel approves a loan another rejects.

**Where it breaks:**
1. **Over-engineering CRUD.** Six files for a simple "update address". *Detect:* most use cases only pass data through. *Fix:* use hexagonal for complex modules, layered for simple ones.
2. **Leaky ports.** The port returns `pg` rows or ORM entities. *Detect:* the core imports database types. *Fix:* ports return plain domain objects.
3. **Mapping overhead.** Copying data between DTOs and domain objects everywhere. *Detect:* many near-identical classes. *Fix:* map only at the edges, keep shapes simple.

> **Fun fact:** Cockburn has said the hexagon shape has no special meaning. He just wanted a shape with room to draw many ports and adapters around it.

> **Quick check:**
> 1. What is the dependency rule?
> 2. True or false: in hexagonal architecture, the use case imports the Postgres repository — why?
> 3. You must add an AI agent tool that applies for a loan. What do you add?

> **Answers:** 1. Source code imports point inward only — the core never imports frameworks or drivers. 2. False — the use case depends on a port it owns; the Postgres adapter implements that port and is injected. 3. One driving adapter (an MCP tool) that calls the existing use case — no rule changes.

> **Explain it back:** The ____ holds business rules. A ____ is an interface the core owns. An ____ implements it for one technology. Imports point ____ only.

> **Answers:** core; port; adapter; inward.

## C8. Other styles: CQRS and event sourcing, SOA, micro-frontends, cell-based
`★★☆ Should-know`

> **Think first:** A bank's statement screen runs 12 joins. At month-end it slows down the payment writes. Would you add a separate read model, split into SOA services, or something else?

> **30-second version:** These four styles each fix one specific pain. CQRS splits reads from writes. Event sourcing stores every change as an event. SOA (Service-Oriented Architecture) shares big enterprise services over a central bus. Micro-frontends split the UI by team. Cell-based architecture runs full copies of the stack, each for a slice of users. Use them only when you have that exact pain.

**What it is and why each exists:**
1. **CQRS (Command Query Responsibility Segregation):** writes (commands) go to a write model tuned for rules. Reads (queries) go to a separate read model tuned for screens. It exists because one model cannot be fast for both.
2. **Event sourcing:** store changes as events, not the latest value (see the wallet table in C5). It exists for full audit and replay.
3. **SOA:** large shared services (customer, product) connected by an ESB (Enterprise Service Bus, a central smart message router). It came before microservices, in the 2000s.
4. **Micro-frontends (MFE):** the UI is split into parts owned by different teams. A shell app loads them at runtime.
5. **Cell-based architecture:** the whole stack is copied into cells. Each cell serves a fixed group of customers. A bad deploy or overload hits only one cell.

In simple words: each style is a tool for one problem. Do not use it without the problem.

**Picture it:**

| Everyday picture | Style |
|---|---|
| Bank: cashier counter for deposits, separate printer for passbook updates | CQRS |
| Passbook: every entry kept, balance is the running total | Event sourcing |
| Old government office: every file goes through one central dispatch room | SOA with an ESB |
| Mall: each shop designs its own front, same building | Micro-frontends |
| Metro trains split into separate coaches; a fault in one coach stays there | Cell-based architecture |

How to read it: CQRS and event sourcing are about data. SOA is about enterprise integration. MFE is about UI teams. Cells are about blast radius (how many users one failure hurts).

```mermaid
flowchart LR
  U["User action"] -->|"command"| W["Write model: rules, Postgres"]
  W -->|"events"| B["Broker"]
  B --> PR["Projector: builds read rows"]
  PR --> RM[("Read model: statement view")]
  S["Statement screen"] -->|"query"| RM
```

*What to notice:* writes and reads use different stores. The read model is updated a little later through events.

### CQRS and event sourcing as styles

Use CQRS when reads and writes differ a lot in shape or volume. Example: 1 write per payment but 50 statement views. The read model is a ready-made table for the screen, so there are no joins at read time. The cost is eventual consistency: a new payment may show in the statement after ~1 second. Event sourcing adds full history. It suits ledgers and audits. But schema changes and replays are hard. Full detail and when-not-to: [Microservices C8](../staff-architect-forge/04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#C8).

**Code walkthrough — a CQRS projector (builds the read model from events):**

```js
// projector: keeps statement_view ready for the screen; runs as a consumer
export const makeStatementProjector = (db) => async (event) => {
  if (event.type !== 'PaymentCompleted') return;
  const { accountId, amount, payee, at } = event.data;
  await db.query(
    `INSERT INTO statement_view(event_id, account_id, amount, payee, at)
     VALUES($1, $2, $3, $4, $5) ON CONFLICT (event_id) DO NOTHING`,
    [event.id, accountId, amount, payee, at],
  );
  await db.query(
    `UPDATE account_summary SET balance = balance - $2, txn_count = txn_count + 1
     WHERE account_id = $1`,
    [accountId, amount],
  );
};
// query side: one indexed read, no joins
// SELECT * FROM statement_view WHERE account_id=$1 ORDER BY at DESC LIMIT 50
```

**What this code does, line by line:**
1. The projector is a consumer. It gets each event from the broker.
2. It ignores events it does not care about.
3. It inserts one ready-to-show row into `statement_view`. `ON CONFLICT DO NOTHING` skips duplicates, so replays are safe for this row.
4. It updates a summary row with the new balance and count. In production, run both writes in one transaction and guard the update with the same event id check.
5. The query side reads 50 rows with one index. No joins, so it stays fast at month-end.

### SOA vs microservices

| Point | SOA | Microservices |
|---|---|---|
| Service size | Large, enterprise-wide (Customer, Product) | Small, one bounded context |
| Communication | ESB: smart pipes, central routing and transforms | Smart endpoints, dumb pipes: REST, gRPC, events |
| Data | Often a shared enterprise database | Database per service |
| Contracts | SOAP, WSDL, XML | JSON, Protobuf, AsyncAPI |
| Governance | Central architecture board | Each team owns its service |

How to read it: both split a system into services. SOA puts the intelligence in the central bus. Microservices put it in the services. In SOA the ESB often becomes the bottleneck, because every change goes through one team.

```mermaid
flowchart LR
  subgraph SOAside["SOA"]
    A1["Core banking"] --> ESB["ESB: routing, transforms"]
    A2["CRM"] --> ESB
    ESB --> A3["Shared customer DB"]
  end
  subgraph MSside["Microservices"]
    M1["Loan service plus own DB"] -->|"events"| BR["Simple broker"]
    BR --> M2["Notify service plus own DB"]
  end
```

### Micro-frontends

A shell app loads remote UI parts at runtime, usually with Webpack or Rspack Module Federation. Each team ships its part on its own. Use it only when many frontend teams block each other in one repo. Full detail, shared singletons and the distributed-monolith risk: [Next.js C5](../react/02-nextjs-rsc-and-microfrontends.md#C5) and [Next.js C6](../react/02-nextjs-rsc-and-microfrontends.md#C6).

### Cell-based architecture
`★☆☆ Good-to-know`

A cell is a full copy of the stack: gateway, services and databases. A thin cell router sends each customer to its cell, often by tenant id. AWS publishes guidance on this style to reduce blast radius.

```mermaid
sequenceDiagram
  participant C as Client
  participant R as Cell router
  participant M as Cell map
  participant C3 as Cell 3
  C->>R: 1. request for tenant FI-1042
  R->>M: 2. which cell owns FI-1042
  M-->>R: 3. cell 3
  R->>C3: 4. forward request
  C3-->>C: 5. response
```

Steps:
1. A request arrives with a tenant id.
2. The router looks up the tenant in a small, cached cell map.
3. The map says cell 3.
4. The router forwards the request. Cell 3 has its own services and databases.
5. Cell 3 answers. Other cells never see this tenant's data.

**Worked example — blast radius:** 3,000 tenants spread over 10 cells means about 300 tenants per cell. A bad deploy goes to cell 1 first. If it fails, only ~10% of tenants are hurt, not 100%. You fix it before rolling to the other 9 cells.

In simple words: cells turn one big failure into one small failure.

**Real use cases:**
1. A bank statement screen moves to a CQRS read model. Month-end statement load no longer slows payment writes.
2. A large multi-tenant SaaS for financial institutions puts tenants into cells. A noisy tenant or bad release affects one cell only.

**From my projects:** Micro-frontends with Module Federation are on your profile. Fuel-ix had a shared UI design system across teams. Explain how teams shared components without blocking each other.

**Product & business lens:**
- **Product feature:** a passbook-style statement that loads in under 1 second even on salary day.
- **Business result:** fewer support calls and app-store complaints on peak days. Cells also protect enterprise SLAs (Service Level Agreements).
- **Cost of getting it wrong:** CQRS without need doubles the data paths and adds "why is my payment not showing" tickets.

**Where it breaks:**
1. **CQRS lag surprises users.** *Detect:* "payment not in statement" tickets. *Fix:* show the just-made payment from the write side, or show "updating…".
2. **ESB as a bottleneck.** *Detect:* every change waits for the integration team. *Fix:* move logic out of the bus into services, step by step.
3. **Cell imbalance.** One huge tenant fills a cell. *Detect:* uneven cell metrics. *Fix:* move tenants between cells, give the largest tenants their own cell.

> **Quick check:**
> 1. What problem does CQRS solve?
> 2. True or false: SOA and microservices are the same thing with new names — why?
> 3. 3,000 tenants in 10 cells. A bad deploy hits one cell. How many tenants are hurt?

> **Answers:** 1. Reads and writes need different shapes and loads, so it uses separate models for each. 2. False — SOA puts logic in a central ESB and often shares a database; microservices keep logic in services and own their data. 3. About 300, roughly 10% — that is the blast-radius benefit.

> **Explain it back:** CQRS separates ____ from writes. SOA routes through a central ____. Cells limit the ____ radius of a failure.

> **Answers:** reads; ESB (bus); blast.

## C9. SOLID principles with Node.js examples
`★★★ Must-know`

> **Think first:** Each new payment provider means editing one big `if/else` in `PaymentService`, then retesting all old providers. Which SOLID rule is broken?

> **30-second version:** SOLID is five rules that make code easy to change. **S**ingle responsibility, **O**pen/closed, **L**iskov substitution, **I**nterface segregation, **D**ependency inversion. In JavaScript, "interface" means "the shape of the object a caller needs". The goal is simple: add new features by adding code, not by editing old, tested code.

**What it is:**
1. **S — Single responsibility:** a module has one reason to change. One job, one owner.
2. **O — Open/closed:** open for extension, closed for modification. Add a new behaviour by adding code.
3. **L — Liskov substitution:** a subtype must work everywhere its parent works. No surprises.
4. **I — Interface segregation:** give callers small, focused interfaces. Do not force them to depend on methods they do not use.
5. **D — Dependency inversion:** high-level rules depend on abstractions, not on concrete tools. Pass dependencies in from outside.

In simple words: small pieces, each with one job, plugged together from outside.

**Why it exists:** Code that breaks these rules becomes scary to change. Every change touches old code. Every change needs full retesting. Service-company panels ask "explain SOLID with an example" in most rounds.

**Picture it:** A restaurant kitchen.

| Kitchen | SOLID rule |
|---|---|
| Each cook has one station | S: one reason to change |
| New dish = new recipe card, menu book not rewritten | O: extend by adding |
| Any trained cook can cover another's station | L: subtypes are safe replacements |
| A tea maker gets a kettle, not the whole kitchen toolbox | I: small interfaces |
| Head chef asks for "a burner", not one brand | D: depend on abstractions |

How to read it: each row is one rule. If you remember the kitchen, you can rebuild all five in an interview.

```mermaid
flowchart TD
  OS["OrderService: rules only - S"] --> PG["PaymentGateway shape: pay, refund - I, D"]
  PG --> RZ["RazorpayAdapter"]
  PG --> PU["PayUAdapter"]
  PG --> NEW["New provider: add a file only - O"]
  OS --> NT["Notifier shape: notify - I, D"]
  NT --> SMS["SmsNotifier"]
  NT --> MAIL["EmailNotifier"]
  RZ -.->|"any one can replace another - L"| PU
```

*What to notice:* the service depends on two small shapes. Concrete providers plug in under them.

```mermaid
flowchart LR
  A["Need: add Cashfree"] --> B{"Code follows O and D?"}
  B -->|"no"| C["Edit big if-else in PaymentService"]
  C --> D["Retest all 4 providers"]
  B -->|"yes"| E["Add cashfree.adapter.js plus one registry line"]
  E --> F["Old code and tests untouched"]
```

Steps:
1. A new payment provider must be added.
2. Check if the code follows open/closed and dependency inversion.
3. If not, you edit old code inside a big `if/else`.
4. You must retest every old provider, because you touched shared code.
5. If yes, you add one new adapter file and one registry line.
6. Old code is not touched, so old tests still prove it works.

**Worked example — cost of adding a 5th payment provider:**

| Measure | Without SOLID | With SOLID |
|---|---|---|
| Files edited | 1 big file, 4 places | 0 old files |
| Files added | 0 | 1 adapter + 1 test |
| Old tests to rerun by hand | All 4 providers | None needed |
| Risk to live providers | High | Very low |

How to read it: SOLID moves the risk away from working code. That is why the release is safer.

**S — Single responsibility. Bad → good:**

```js
// BAD: one class saves the order, builds a PDF and sends email - 3 reasons to change
class OrderService {
  async place(order) {
    await db.query('INSERT INTO orders ...', [order.id]);
    const pdf = buildInvoicePdf(order); // invoice format change -> edit this class
    await smtp.send(order.email, 'Your invoice', pdf); // email vendor change -> edit
  }
}
// GOOD: each job in its own unit; OrderService only coordinates
class OrderService {
  constructor({ repo, invoices, mailer }) {
    Object.assign(this, { repo, invoices, mailer });
  }
  async place(order) {
    await this.repo.save(order);
    await this.mailer.send(order.email, 'Your invoice', this.invoices.render(order));
  }
}
```

**What this code does, line by line:**
1. The bad class mixes three jobs: database, PDF and email. A change in any of them edits this class.
2. The good class gets three helpers from outside: repository, invoice renderer, mailer.
3. `place` only decides the order of steps. Each helper can change without touching it.

**O — Open/closed. Bad → good:**

```js
// BAD: every new offer type edits this function
function discount(type, amount) {
  if (type === 'festive') return amount * 0.9;
  if (type === 'firstOrder') return amount - 100;
  return amount;
}
// GOOD: a registry of strategies; new offer = add one entry, nothing else changes
const offers = new Map([
  ['festive', (amt) => amt * 0.9],
  ['firstOrder', (amt) => Math.max(0, amt - 100)],
]);
export const registerOffer = (name, fn) => offers.set(name, fn);
export const discount = (type, amount) => (offers.get(type) ?? ((a) => a))(amount);
// registerOffer('ipl', (amt) => amt * 0.85); // added in a new file
```

**What this code does, line by line:**
1. The bad version grows one `if` per offer. Each new offer edits tested code.
2. The good version keeps offers in a `Map` (key → function).
3. `registerOffer` lets a new file add an offer. The `discount` function never changes.
4. `?? ((a) => a)` means "no offer found, return the amount unchanged".

**L — Liskov substitution. Bad → good:**

```js
// BAD: a subtype that breaks the parent's promise
class PaymentMethod { async refund(txnId, amt) { /* return money */ } }
class CashOnDelivery extends PaymentMethod {
  async refund() { throw new Error('Not supported'); } // callers crash on COD orders
}
// GOOD: only methods that support refunds promise refund()
class PaymentMethod { async collect(order) { /* take money */ } }
class RefundableMethod extends PaymentMethod { async refund(txnId, amt) { /* ... */ } }
class CashOnDelivery extends PaymentMethod {} // never promises refund
const canRefund = (m) => m instanceof RefundableMethod;
```

**What this code does, line by line:**
1. In the bad version, code that calls `refund()` on any `PaymentMethod` crashes for COD.
2. The good version promises `refund()` only on `RefundableMethod`.
3. COD extends only the base. It never promises what it cannot do.
4. Callers check `canRefund` first, so there are no surprise crashes.

**I — Interface segregation. Bad → good:**

```js
// BAD: one fat provider shape; a simple SMS provider must fake 4 methods
const fatProvider = { sendSms, sendEmail, sendPush, sendWhatsApp, getDeliveryReport };
// GOOD: callers ask only for what they use
/** @typedef {{ sendSms(to: string, text: string): Promise<void> }} SmsSender */
export const makeOtpService = (/** @type {SmsSender} */ sms) => ({
  sendOtp: (mobile, otp) => sms.sendSms(mobile, `Your OTP is ${otp}`),
});
```

**What this code does, line by line:**
1. The fat shape forces every provider to support five channels.
2. The OTP service needs only `sendSms`. Its JSDoc type says exactly that.
3. Any object with `sendSms` works, including a fake in tests.

**D — Dependency inversion. Bad → good:**

```js
// BAD: the rule creates its own concrete tools - hard to test, hard to swap
import { PgOrderRepo } from './pg-order-repo.js';
class CheckoutService { constructor() { this.repo = new PgOrderRepo(); } }
// GOOD: tools are passed in; the service depends only on the shape it uses
class CheckoutService { constructor({ orderRepo }) { this.orderRepo = orderRepo; } }
// main.js:  new CheckoutService({ orderRepo: new PgOrderRepo(pool) })
// test:     new CheckoutService({ orderRepo: { save: async () => 'O1' } })
```

**What this code does, line by line:**
1. In the bad version, `CheckoutService` imports Postgres code. A unit test now needs a database.
2. In the good version, the repository is passed in.
3. `main.js` passes the real one. The test passes a fake. The service code is the same.

**Real use cases:**
1. A payments team in a GCC adds a new PSP (Payment Service Provider) in one sprint. They add an adapter and a registry entry. No other code changes.
2. A notification service supports SMS, email and WhatsApp. Each channel is its own small sender, chosen by user preference.

**From my projects:** TELUS Zendesk and Helpshift plugins are a natural example. Two CRM integrations sit behind one shape. Describe the real code shape.

**Product & business lens:**
- **Product feature:** "Add UPI AutoPay" or "add a new card network" without a code freeze.
- **Business result:** new payment options ship in days, which can lift checkout conversion.
- **Cost of getting it wrong:** one change in a shared `if/else` breaks a live provider during a sale.

**Where it breaks:**
1. **Over-applying SOLID.** An interface and a factory for something that has one implementation forever. *Detect:* many files that only forward calls. *Fix:* YAGNI (You Aren't Gonna Need It) — add the abstraction when the second case arrives.
2. **Class-only thinking in JS.** Forcing Java-style interfaces and classes. *Detect:* empty base classes. *Fix:* use plain functions and object shapes, documented with JSDoc or TypeScript types.
3. **Hidden dependencies.** Modules import singletons deep inside. *Detect:* tests need `jest.mock` everywhere. *Fix:* pass dependencies in at the composition root.

> **Quick check:**
> 1. Which SOLID rule says "add a new behaviour without editing old code"?
> 2. True or false: a subclass that throws "Not supported" for a parent method follows Liskov — why?
> 3. Your service does `new PgOrderRepo()` inside its constructor. Which rule is broken, and what is the fix?

> **Answers:** 1. Open/closed — open for extension, closed for modification. 2. False — callers of the parent would crash, so the subtype is not a safe replacement. 3. Dependency inversion — pass the repository in from outside so tests can use a fake.

> **Explain it back:** S means one ____ to change. O means extend by ____ code. L means a subtype is a safe ____. I means small ____. D means pass dependencies in from ____.

> **Answers:** reason; adding; replacement; interfaces; outside.

## C10. Design patterns most asked in Indian interviews
`★★★ Must-know`

> **Think first:** You need one database pool per process, a clean way to pick a payment provider, and logging on every request. Which three patterns are these?

> **30-second version:** A design pattern is a named, reusable solution to a common design problem. The "Gang of Four" book grouped them into three families. Creational patterns create objects. Structural patterns connect objects. Behavioural patterns decide how objects talk. In Node.js and React you already use many: module cache (Singleton), Express middleware (Chain of Responsibility), EventEmitter (Observer), HOCs (Decorator).

**What it is:** a shared vocabulary. Saying "use a Strategy here" tells the team the full shape in two words.

**Why it exists:** the same problems appear in every codebase. Named solutions save time and make design talks short. Interviewers ask "which patterns have you used?" to see if you can connect names to real code.

**Picture it:**

| Everyday picture | Pattern family |
|---|---|
| A factory makes cars to order | Creational: how objects are made |
| A travel plug adapter, a phone cover, a reception desk | Structural: how objects are wrapped and joined |
| A WhatsApp group, a cricket captain choosing a bowler | Behavioural: how objects talk and decide |

How to read it: first decide the family from the problem. Then pick the pattern inside it.

```mermaid
flowchart TD
  P["Design patterns"] --> CR["Creational: Singleton, Factory, Builder"]
  P --> ST["Structural: Adapter, Decorator, Facade, Proxy"]
  P --> BH["Behavioural: Observer, Strategy, Command, Chain, Iterator"]
  CR --> N1["Node: module cache, http.createServer"]
  ST --> N2["Node and React: HOCs, wrappers, http-proxy"]
  BH --> N3["Node: EventEmitter, middleware, for await"]
```

*What to notice:* each family has a real home in Node.js or React. Use those homes as interview examples.

```mermaid
flowchart TD
  Q["What is the problem?"] --> A{"Creating objects is complex or must be controlled?"}
  A -->|"yes"| CRE["Singleton, Factory or Builder"]
  A -->|"no"| B{"Two parts do not fit, or need extra behaviour?"}
  B -->|"yes"| STR["Adapter, Decorator, Facade or Proxy"]
  B -->|"no"| C{"Choosing behaviour, reacting to events, or passing work along?"}
  C -->|"yes"| BEH["Strategy, Observer, Command, Chain or Iterator"]
  C -->|"no"| NONE["No pattern needed - keep it simple"]
```

Steps:
1. Name the problem in one sentence first.
2. If it is about making objects, look at creational patterns.
3. If parts do not fit or need extra behaviour, look at structural patterns.
4. If it is about choosing or passing behaviour, look at behavioural patterns.
5. If none fits, use no pattern. Plain code is fine.

**Worked example — one payment flow uses five patterns:**
1. **Factory** reads `provider: 'razorpay'` from config and builds the right client.
2. **Adapter** wraps each provider's SDK into one `pay(order)` shape.
3. **Strategy** picks the discount rule for "festive" vs "firstOrder".
4. **Decorator** wraps `pay` with retry and timing metrics.
5. **Observer** emits `PaymentCompleted`. SMS and rewards listen.

In simple words: real code uses patterns together. You rarely see one alone.

### Creational patterns

#### P1. Singleton — exactly one instance

**Problem:** some objects must exist once per process. Examples: a database pool, a Redis client, a config object. Many pools would exhaust database connections.

```mermaid
flowchart LR
  A["routes/orders.js"] -->|"import"| M["db.js: one pg.Pool"]
  B["routes/users.js"] -->|"import"| M
  C["jobs/report.js"] -->|"import"| M
```

```js
// db.js - Node caches a module after the first import, so this runs once per process
import pg from 'pg';
export const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 10 });

// lazy async version: store the PROMISE, so two early callers share one pool
let poolPromise;
export const getPool = () => (poolPromise ??= createPoolAndCheck());
async function createPoolAndCheck() {
  const p = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 10 });
  await p.query('SELECT 1'); // fail fast if the DB is unreachable
  return p;
}
```

**What this code does, line by line:**
1. Node runs `db.js` once and caches the result. Every `import` gets the same `pool`. This is the simplest Singleton in Node.
2. `max: 10` caps connections per process. 8 pods × 10 = 80 connections, so size the database for that.
3. `poolPromise ??=` saves the promise on the first call. A second call during startup gets the same promise, not a second pool.
4. `SELECT 1` checks the connection once at startup.

**Where you see it:** module cache, a Prisma client created once, the Redux store (one per app).

**When NOT to use:** for things that hold per-request or per-tenant state. A Singleton is shared global state. It makes tests leak into each other. It is "one per process", not one per cluster — 8 pods have 8 Singletons.

#### P2. Factory — create the right object without `new` everywhere

**Problem:** the caller should not know which concrete class to build. Example: choose a payment client from config.

```mermaid
flowchart LR
  C["Checkout code"] -->|"createGateway type"| F["Factory"]
  F --> R["RazorpayGateway"]
  F --> P["PayUGateway"]
  F --> M["MockGateway for tests"]
```

```js
import { RazorpayGateway } from './razorpay.js';
import { PayUGateway } from './payu.js';
import { MockGateway } from './mock.js';

const builders = {
  razorpay: (cfg) => new RazorpayGateway(cfg.keyId, cfg.secret),
  payu: (cfg) => new PayUGateway(cfg.merchantKey),
  mock: () => new MockGateway(),
};
export function createGateway(type, cfg = {}) {
  const build = builders[type];
  if (!build) throw new Error(`Unknown gateway: ${type}`);
  return build(cfg);
}
// const gw = createGateway(process.env.PAY_PROVIDER, secrets);
```

**What this code does, line by line:**
1. `builders` maps a name to a function that builds the object. Each knows its own constructor arguments.
2. `createGateway` looks up the builder. Unknown names fail loudly.
3. The caller gets an object with the same `pay()` shape, whatever the provider.
4. The last line chooses the provider from an environment variable. Tests pass `'mock'`.

**Where you see it:** `http.createServer()`, `express()`, `React.createElement()`, `crypto.createHash()`.

**When NOT to use:** when there is only one class and no choice. A plain `new` is clearer.

#### P3. Builder — build a complex object step by step

**Problem:** an object has many optional parts and validation rules. A constructor with 12 arguments is unreadable.

```mermaid
flowchart LR
  A["new LoanApplicationBuilder"] --> B["customer"]
  B --> C["amount"]
  C --> D["tenure"]
  D --> E["build: validate, freeze"]
```

```js
export class LoanApplicationBuilder {
  #data = { coApplicants: [] };
  customer(id) { this.#data.customerId = id; return this; }
  amount(rupees) { this.#data.amount = rupees; return this; }
  tenure(months) { this.#data.months = months; return this; }
  coApplicant(id) { this.#data.coApplicants.push(id); return this; }
  build() {
    const d = this.#data;
    if (!d.customerId || !d.amount) throw new Error('customer and amount are required');
    if (d.months < 6 || d.months > 84) throw new Error('tenure must be 6-84 months');
    return Object.freeze({ ...d, coApplicants: [...d.coApplicants] });
  }
}
// new LoanApplicationBuilder().customer('C1').amount(500000).tenure(36).build();
```

**What this code does, line by line:**
1. `#data` is a private field. Outside code cannot change it directly.
2. Each setter saves one value and returns `this`. That allows chaining.
3. `build()` checks the rules in one place.
4. `Object.freeze` returns a finished, read-only object.

**Where you see it:** Knex and Prisma query builders, Mongoose query chains, Zod schemas (`z.string().min(3)`).

**When NOT to use:** for objects with 2–3 fields. An object literal is enough.

### Structural patterns

#### P4. Adapter — make an old or foreign API fit your shape

**Problem:** a legacy SOAP KYC vendor has a different method and field names. Your code wants `verifyPan(pan)`.

```mermaid
flowchart LR
  A["KYC use case"] -->|"verifyPan"| AD["PanAdapter"]
  AD -->|"VerifyPANRequest XML"| V["Legacy SOAP vendor"]
```

```js
// our code wants: verifyPan(pan) -> { valid, name }
export const makePanAdapter = (soapClient) => ({
  async verifyPan(pan) {
    const [res] = await soapClient.VerifyPANRequestAsync({ PAN_NO: pan, REQ_TYPE: 'V' });
    return {
      valid: res.STATUS_CODE === '00',
      name: res.NAME_ON_CARD?.trim() ?? null,
    };
  },
});
```

**What this code does, line by line:**
1. The adapter takes the vendor's client from outside.
2. `verifyPan` is our shape. It calls the vendor's odd method name and field names.
3. It translates the vendor's codes (`'00'`) into our simple `valid` flag.
4. Our code never sees SOAP or vendor field names. Changing vendors means writing a new adapter only.

**Where you see it:** AWS SDK wrappers, a `fetch` wrapper around Axios-style code, TELUS-style CRM plugins behind one interface.

**When NOT to use:** when you control both sides. Just change the API.

#### P5. Decorator — add behaviour without changing the original

**Problem:** add retry, timing or auth around a function or component, without editing it.

```mermaid
flowchart LR
  C["Caller"] --> R["withRetry"]
  R --> T["withTiming"]
  T --> F["pay: original function"]
```

```js
export const withTiming = (name, fn) => async (...args) => {
  const start = performance.now();
  try { return await fn(...args); }
  finally { console.log(`${name} took ${Math.round(performance.now() - start)} ms`); }
};
export const withRetry = (fn, tries = 3) => async (...args) => {
  for (let i = 1; ; i++) {
    try { return await fn(...args); }
    catch (err) {
      if (i >= tries) throw err;
      await new Promise((r) => setTimeout(r, 100 * 2 ** i)); // 200 ms, then 400 ms
    }
  }
};
// const safePay = withRetry(withTiming('pay', gateway.pay));
// React HOC, same idea for UI:
// const withAuth = (Page) => (props) => (useUser() ? <Page {...props} /> : <Login />);
```

**What this code does, line by line:**
1. `withTiming` returns a new function with the same arguments. It measures time around the original.
2. `finally` logs even if the call fails.
3. `withRetry` retries up to 3 times. It waits 200 ms, then 400 ms (exponential backoff). Retry only idempotent calls, or pass an idempotency key.
4. Decorators stack. `safePay` gets retry and timing. `gateway.pay` is unchanged.
5. The React HOC (Higher-Order Component) is the same idea for UI. It wraps a page with an auth check.

**Where you see it:** Express `asyncHandler(fn)`, React HOCs and `React.memo`, NestJS decorators like `@UseGuards`.

**When NOT to use:** when stacking makes stack traces unreadable. Five wrappers deep is hard to debug.

#### P6. Facade — one simple door to a complex subsystem

**Problem:** sending one customer alert needs preferences, templates, SMS, email and audit. Callers should not learn all five.

```mermaid
flowchart LR
  C["Loan service"] -->|"notifyCustomer"| F["NotificationFacade"]
  F --> P["Preference service"]
  F --> T["Template engine"]
  F --> S["SMS and email senders"]
  F --> A["Audit log"]
```

```js
export const makeNotificationFacade = ({ prefs, templates, senders, audit }) => ({
  async notifyCustomer(customerId, templateId, data) {
    const channel = await prefs.preferredChannel(customerId); // 'sms' | 'email'
    const text = templates.render(templateId, data);
    await senders[channel].send(customerId, text);
    await audit.record({ customerId, templateId, channel, at: Date.now() });
  },
});
// loanService: await notify.notifyCustomer('C1', 'LOAN_APPROVED', { amount: 500000 });
```

**What this code does, line by line:**
1. The facade receives four subsystems.
2. `notifyCustomer` is the one simple method callers use.
3. Inside, it picks the channel, renders text, sends and records an audit row.
4. The loan service makes one call and knows none of the details.

**Where you see it:** jQuery `$.ajax` over XMLHttpRequest, an SDK's simple `client.send()`, a BFF over many services.

**When NOT to use:** when the facade becomes a "god object" with 50 methods. Split it by use.

#### P7. Proxy — a stand-in that controls access

**Problem:** add caching, access checks or lazy loading in front of a real object, with the same interface.

```mermaid
flowchart LR
  C["Caller"] -->|"getRate"| P["Caching proxy"]
  P -->|"cache miss only"| R["Real FX rate API"]
  P --> M["In-memory cache, 60 s"]
```

```js
export const cachingProxy = (target, ttlMs = 60_000) => {
  const cache = new Map();
  return new Proxy(target, {
    get(obj, prop) {
      const original = obj[prop];
      if (typeof original !== 'function') return original;
      return async (...args) => {
        const key = `${String(prop)}:${JSON.stringify(args)}`;
        const hit = cache.get(key);
        if (hit && hit.exp > Date.now()) return hit.value;
        const value = await original.apply(obj, args);
        cache.set(key, { value, exp: Date.now() + ttlMs });
        return value;
      };
    },
  });
};
// const fx = cachingProxy(fxClient); await fx.getRate('USD', 'INR');
```

**What this code does, line by line:**
1. JavaScript's built-in `Proxy` wraps any object.
2. The `get` trap runs whenever someone reads a property, like `fx.getRate`.
3. Non-function properties pass through unchanged.
4. For functions, it builds a cache key from the method name and arguments.
5. A fresh hit returns the cached value. A miss calls the real API and saves the result for 60 s.

**Proxy vs Decorator:** both wrap with the same interface. A proxy controls access to the object (cache, lazy load, permission). A decorator adds new behaviour (logging, retry).

**Where you see it:** Vue 3 reactivity uses JS `Proxy`, `http-proxy-middleware`, an API gateway (a network proxy).

**When NOT to use:** for hot paths where the extra trap call matters, or when hidden caching would confuse readers.

### Behavioural patterns

#### P8. Observer and pub/sub — tell many listeners when something happens

**Problem:** when a payment completes, SMS, rewards and analytics must react. The payment code should not know them.

```mermaid
flowchart LR
  S["Payment service: subject"] -->|"emit paid"| L1["SMS listener"]
  S -->|"emit paid"| L2["Rewards listener"]
  S -->|"emit paid"| L3["Analytics listener"]
```

```js
import { EventEmitter } from 'node:events';
export const bus = new EventEmitter();

bus.on('payment.completed', async (p) => {
  try { await sms.send(p.mobile, `Paid Rs ${p.amount}`); }
  catch (err) { log.error(err); } // never let one listener crash the process
});
bus.on('payment.completed', (p) => {
  rewards.addPoints(p.customerId, Math.floor(p.amount / 100)); // 1 point per Rs 100
});

export async function completePayment(p) {
  await repo.markPaid(p.id);
  bus.emit('payment.completed', p); // listeners run synchronously, in order
}
```

**What this code does, line by line:**
1. `EventEmitter` is Node's built-in Observer. The emitter is the subject. Each `on` adds an observer.
2. The SMS listener is async. Its errors are caught inside, because `emit` does not wait for promises.
3. The rewards listener adds 1 point per ₹100.
4. `emit` calls listeners one by one, synchronously, in the order they were added.

**Observer vs pub/sub:** in Observer, listeners register directly on the subject, in the same process. In pub/sub, a broker sits in the middle. Publisher and subscribers do not know each other and can be in different services. Observer is in-memory and lost on crash. Pub/sub via a broker can be durable.

**Where you see it:** `EventEmitter`, Node streams events, DOM `addEventListener`, RxJS, Redux `store.subscribe`.

**When NOT to use:** for work that must not be lost. In-process events vanish on a crash. Use an outbox and a broker instead (C5).

#### P9. Strategy — swap an algorithm at runtime

**Problem:** pick one of many rules (discounts, retry policies, auth methods) without a growing `if/else`.

```mermaid
flowchart LR
  C["Pricing context"] -->|"uses one"| S{"Strategy"}
  S --> A["festive: 10 percent off"]
  S --> B["firstOrder: minus Rs 100"]
  S --> D["none"]
```

```js
const strategies = {
  festive: (amt) => Math.round(amt * 0.9),
  firstOrder: (amt) => Math.max(0, amt - 100),
  none: (amt) => amt,
};
export const priceFor = (cart, offer = 'none') => {
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const apply = strategies[offer] ?? strategies.none;
  return { subtotal, total: apply(subtotal) };
};
// priceFor([{ price: 499, qty: 2 }], 'festive') -> { subtotal: 998, total: 898 }
```

**What this code does, line by line:**
1. Each strategy is a small function with the same input and output.
2. `priceFor` computes the subtotal: 499 × 2 = 998.
3. It picks the strategy by name. Unknown names fall back to `none`.
4. Festive gives 998 × 0.9 = 898.2, rounded to 898.

**Where you see it:** Passport.js (it literally calls them "strategies"), `Array.prototype.sort(compareFn)`, retry and backoff policies.

**When NOT to use:** for 2 stable branches that never grow. A simple `if` is easier to read.

#### P10. Command — turn a request into an object

**Problem:** you want to queue, log, retry or undo an action. A plain function call cannot be stored.

```mermaid
flowchart LR
  API["API: refund request"] -->|"command object"| Q["Queue: BullMQ"]
  Q --> W["Worker: executes command"]
  W --> L["Command log: audit and undo"]
```

```js
// a command is plain data: what to do + the inputs + an id for idempotency
const refundCommand = (orderId, amount) => ({
  id: `refund:${orderId}`, type: 'RefundPayment', payload: { orderId, amount },
});
const handlers = {
  RefundPayment: {
    execute: ({ orderId, amount }) => payments.refund(orderId, amount),
    undo: ({ orderId, amount }) => payments.charge(orderId, amount),
  },
};
export const run = (cmd) => handlers[cmd.type].execute(cmd.payload);
export const undo = (cmd) => handlers[cmd.type].undo(cmd.payload);
// await queue.add(cmd.type, cmd, { jobId: cmd.id }); // BullMQ job = stored command
```

**What this code does, line by line:**
1. `refundCommand` returns plain data. It can be saved, sent on a queue or logged.
2. The `id` is stable per order, so the same refund is not queued twice (`jobId` dedup).
3. Each command type has `execute` and `undo`. Undo is the compensating action used in sagas.
4. `run` and `undo` look up the handler by type.

**Where you see it:** BullMQ jobs, Redux actions (`{ type, payload }`), editor undo/redo, saga steps.

**When NOT to use:** for simple direct calls you never queue, log or undo.

#### P11. Chain of Responsibility — pass a request along a chain

**Problem:** each request needs several checks: logging, auth, rate limit, validation. Each check can stop the chain or pass it on.

```mermaid
flowchart LR
  R["Request"] --> L["logger"]
  L --> A["auth"]
  A --> RL["rate limit"]
  RL --> V["validate"]
  V --> H["route handler"]
```

```js
import express from 'express';
const app = express();
app.use((req, res, next) => { req.start = Date.now(); next(); }); // logger: pass on
app.use((req, res, next) => {                                      // auth: may stop
  if (!req.headers.authorization) return res.status(401).json({ error: 'login needed' });
  next();
});
app.post('/loans', validate(loanSchema), createLoan); // validate, then handler
app.use((err, req, res, next) => {                                 // error handler
  res.status(err.status ?? 500).json({ error: err.message });
});
```

**What this code does, line by line:**
1. Each `app.use` adds one link to the chain.
2. The logger does its work and calls `next()` to pass on.
3. Auth may stop the chain by sending 401. Then later links never run.
4. Route-level middleware (`validate`) runs only for that route.
5. The 4-argument function is the error handler. Any `next(err)` jumps straight to it. See [Node.js C5](../nodejs/01-nodejs-internals-eventloop-streams.md#C5).

**Where you see it:** Express and Koa middleware, Axios interceptors, Redux middleware, LangChain callback handlers.

**When NOT to use:** when the order of links is fragile and nobody documents it. Wrong order (auth after the handler) is a security bug.

#### P12. Iterator — walk through items one by one, without knowing the source

**Problem:** read 2 million transactions from a paginated API or a DB cursor without loading all into memory.

```mermaid
flowchart LR
  C["for await loop"] -->|"next"| G["Async generator"]
  G -->|"fetch page with cursor"| API["Bank statement API"]
  G -->|"yield one txn"| C
```

```js
export async function* allTransactions(client, accountId) {
  let cursor = null;
  do {
    const page = await client.getTransactions({ accountId, cursor, limit: 500 });
    for (const txn of page.items) yield txn; // hand out one item at a time
    cursor = page.nextCursor;
  } while (cursor);
}
// usage: memory holds one page (500 rows), not 2 million
// for await (const txn of allTransactions(client, 'AC-77')) total += txn.amount;
```

**What this code does, line by line:**
1. `async function*` creates an async generator. It is an iterator over async data.
2. It fetches one page of 500 rows with a cursor.
3. `yield` hands out one transaction and pauses until the caller asks for the next.
4. When the page is used up, it fetches the next page. It stops when there is no cursor.
5. The caller uses `for await`. It never sees pages or cursors. Memory stays at one page.

**Where you see it:** Node streams (readable streams are async iterable), `for...of` on arrays and Maps, MongoDB cursors.

**When NOT to use:** when the data is small and already in memory. A plain array is simpler.

> **Predict the output:** what prints, in which order?

```js
import { EventEmitter } from 'node:events';
const bus = new EventEmitter();
bus.on('paid', () => console.log('A: SMS'));
bus.once('paid', () => console.log('B: receipt'));
console.log('1: before');
bus.emit('paid');
bus.emit('paid');
console.log('2: after');
```

> **Answers:** `1: before`, `A: SMS`, `B: receipt`, `A: SMS`, `2: after` — `emit` runs listeners synchronously in order, and the `once` listener is removed after the first emit.

> **Spot the bug:** two requests call `getPool()` at the same moment at startup. What goes wrong?

```js
let pool;
export async function getPool() {
  if (!pool) pool = await createPoolAsync(); // takes ~50 ms to connect
  return pool;
}
// at startup, two requests call getPool() at the same moment
```

> **Answers:** Both calls see `pool` as empty before the first `await` finishes, so two pools are created. Store the promise instead: `pool ??= createPoolAsync(); return pool;` — the second caller then awaits the same promise.

> **Fun fact:** The "Gang of Four" book, *Design Patterns* (1994), listed 23 patterns. Its four authors were Gamma, Helm, Johnson and Vlissides.

> **Real interview moment:** Service-company panels often say "write a Singleton in JavaScript". The next question is usually "is it still one instance with 4 pods?". The answer is no: it is one per process.

> **Quick check:**
> 1. Express middleware is an example of which pattern?
> 2. True or false: a Node module Singleton gives one instance across all pods — why?
> 3. A legacy SOAP vendor must look like `verifyPan(pan)`. Which pattern?

> **Answers:** 1. Chain of Responsibility — each link handles the request or passes it on with `next()`. 2. False — the module cache is per process, so 4 pods have 4 instances. 3. Adapter — it translates the vendor's API into the shape your code expects.

> **Explain it back:** Creational patterns ____ objects, structural patterns ____ objects, and behavioural patterns decide how objects ____. EventEmitter is ____, and Express middleware is Chain of ____.

> **Answers:** create; connect (or wrap); talk; Observer; Responsibility.

## C11. Cloud and distributed patterns — the cheat table
`★★☆ Should-know`

> **Think first:** At a sale, the payment provider slows down. Soon checkout and login also fail. Which three patterns would have stopped this?

> **30-second version:** Distributed patterns are named fixes for problems that appear only when parts talk over a network. Know each in one row: the problem, how it works, when to use it. Then know where it is taught in depth. Interviewers often test 3–4 of these inside a design question.

**What it is:** a quick map of patterns used between services, not inside one class. Most are taught fully in other chapters. This table connects them.

**Why it exists:** in a design round you must name the right pattern quickly. "We add a circuit breaker on the PSP call" is much stronger than "we handle failures".

**Picture it:**

| Everyday picture | Pattern |
|---|---|
| Electric fuse that trips to save the house | Circuit breaker |
| Calling again after 1, 2, then 4 minutes | Retry with exponential backoff |
| Ship split into watertight compartments | Bulkhead |
| A personal assistant who handles your calls | Sidecar / ambassador |
| Delhi Metro opening line by line while buses run | Strangler fig |

How to read it: each picture is the core idea of the pattern. Use the picture to explain it quickly in an interview.

**The cheat table:**

| Pattern | Problem | How it works | Use when / taught in |
|---|---|---|---|
| Circuit breaker | Slow dependency holds all threads | After N failures, fail fast for a cool-down, then test with one call | Any remote call · [MS C5](../staff-architect-forge/04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#C5) |
| Retry with backoff + jitter | Short network blips | Retry after 100, 200, 400 ms plus random jitter, with a cap | Idempotent calls only · [MS C5](../staff-architect-forge/04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#C5) |
| Bulkhead | One slow dependency eats all connections | Separate pools or limits per dependency | Mixed critical and non-critical calls · [MS C5](../staff-architect-forge/04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#C5) |
| Sidecar | Every service re-does TLS, metrics, logs | A helper container next to each service in the same pod | Service mesh, log agents · [MS C12](../staff-architect-forge/04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#C12) |
| Ambassador | Calling a remote service needs retries, auth, routing | A sidecar that is an outgoing proxy for remote calls | Legacy apps you cannot change · [MS C12](../staff-architect-forge/04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#C12) |
| Strangler fig | Big-bang rewrite is too risky | Route one path at a time to new code behind a gateway | Monolith migration · [MS C15](../staff-architect-forge/04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#C15) |
| BFF | One generic API fits no screen well | One thin API per client type | Web, mobile, partner differ · [MS C4](../staff-architect-forge/04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#C4) |
| API gateway | Every service re-does auth and limits | One front door: TLS, auth, rate limit, routing | Any public API · [Rate limiter design](../staff-architect-forge/05-month4-staff-system-design/05-distributed-rate-limiter-and-api-gateway.md) |
| Saga | No ACID transaction across services | Local steps plus compensating steps on failure | Order, payment, inventory · [MS C6](../staff-architect-forge/04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#C6) |
| Outbox | DB save and event publish can split | Save event in same DB transaction, relay publishes | Any event after a DB write · [MS C7](../staff-architect-forge/04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#C7) |
| CQRS | One model is slow for both reads and writes | Separate write model and read model fed by events | Heavy reporting screens · [MS C8](../staff-architect-forge/04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#C8) |
| Leader election | A job must run on only one pod | Pods compete for a lock; the holder is leader | Cron jobs, schedulers · code below |
| Sharding | One DB cannot hold all data or writes | Split rows across DBs by a shard key | Very large tables · [Payments ledger design](../staff-architect-forge/05-month4-staff-system-design/06-idempotent-payment-and-ledger-system.md) |

How to read it: read the "Problem" column first. In an interview, say the problem, then the pattern name, then how it works. The last column tells you where to revise the depth. The key takeaway: every pattern here fixes a problem that only exists because of the network.

```mermaid
flowchart LR
  C["Client"] --> GW["API gateway"]
  GW --> BFF["BFF"]
  BFF --> OS["Order service: breaker, retry, bulkhead"]
  OS --> SC["Sidecar: mTLS, metrics"]
  SC --> PS["Payment service"]
  OS --> DB[("Order DB plus outbox")]
  DB --> MQ["Broker"]
  MQ --> SG["Saga orchestrator"]
```

*What to notice:* patterns sit at different points on one request path. Gateway and BFF at the edge. Breaker and retry on calls. Outbox and saga on data.

```mermaid
flowchart LR
  A["Closed: calls pass"] -->|"5 failures in 10 s"| B["Open: fail fast for 30 s"]
  B -->|"after 30 s"| C["Half-open: allow 1 test call"]
  C -->|"success"| A
  C -->|"failure"| B
```

Steps of a circuit breaker:
1. **Closed:** calls go through normally. The breaker counts failures.
2. **Open:** after 5 failures in 10 s, the breaker opens. Calls fail at once with a fallback. No threads wait on a dead service.
3. **Half-open:** after 30 s, one test call is allowed.
4. If the test works, the breaker closes. If it fails, it opens again.

In simple words: stop calling a sick service for a while, then check if it is better.

**Worked example — why breakers and bulkheads matter:** checkout runs 200 requests/s. The PSP normally answers in 300 ms. It slows to 10 s.
1. By Little's law, in-flight calls = rate × time. 200 × 0.3 = 60 normally. 200 × 10 = 2,000 when slow.
2. A Node service with an HTTP agent limit of 500 sockets is full. Login and catalog calls, which share the same agent, now wait too.
3. With a bulkhead (separate agent of 100 sockets for the PSP), only payments wait.
4. With a breaker, after 5 failures it fails fast. In-flight PSP calls drop to near zero.

**Code walkthrough — leader election with a Postgres advisory lock:**

```js
// only one pod runs the nightly interest job; others skip
const JOB_LOCK_ID = 424242; // any fixed number shared by all pods

export async function runIfLeader(pool, job) {
  const client = await pool.connect(); // the lock belongs to this one connection
  let isLeader = false;
  try {
    const sql = 'SELECT pg_try_advisory_lock($1) AS ok';
    const { rows } = await client.query(sql, [JOB_LOCK_ID]);
    isLeader = rows[0].ok;
    if (!isLeader) return 'skipped: another pod is the leader';
    await job();
    return 'done';
  } finally {
    if (isLeader) await client.query('SELECT pg_advisory_unlock($1)', [JOB_LOCK_ID]);
    client.release();
  }
}
```

**What this code does, line by line:**
1. All pods use the same lock number.
2. The lock is tied to one database connection. So the code takes a dedicated client.
3. `pg_try_advisory_lock` returns true for only one pod. It does not wait.
4. Other pods skip the job.
5. The leader runs the job, then unlocks in `finally`.
6. If the leader pod crashes, its connection closes. Postgres releases the lock automatically. The next run can elect a new leader.

**Real use cases:**
1. A payments service wraps each PSP call with timeout, retry, breaker and a separate socket pool. A slow PSP no longer takes down login.
2. Eight pods run a nightly loan-interest job. Leader election makes sure interest is added once, not eight times.

**From my projects:** Alkami SDK K8s ephemeral environments run many pods. Explain how you would make a cleanup job run once across pods.

**Product & business lens:**
- **Product feature:** checkout stays up during a Diwali sale even if one payment provider is slow.
- **Business result:** fewer lost orders, because traffic moves to a backup provider when the breaker opens.
- **Cost of getting it wrong:** interest added eight times, or retries that double-charge customers.

**Where it breaks:**
1. **Retry storms.** Every layer retries 3 times. 3 × 3 × 3 = 27 calls for one request. *Detect:* traffic spikes on a sick service. *Fix:* retry at one layer only, with jitter and a budget.
2. **Breaker never opens.** Thresholds are too high. *Detect:* long timeouts in traces during incidents. *Fix:* tune thresholds from real p99 data.
3. **Split-brain leaders.** Two pods think they lead after a network split. *Detect:* duplicate job runs. *Fix:* locks tied to a session or lease, plus idempotent jobs.

> **Quick check:**
> 1. What are the three states of a circuit breaker?
> 2. True or false: retry every failed call 3 times at every layer — why?
> 3. A nightly job must run once across 8 pods. Which pattern?

> **Answers:** 1. Closed, open, half-open — it fails fast while open and tests with one call when half-open. 2. False — retries multiply across layers (27 calls) and can kill a sick service; retry at one layer with backoff and jitter. 3. Leader election — for example a Postgres advisory lock or a Kubernetes lease.

> **Explain it back:** A circuit ____ fails fast. A ____ keeps one slow dependency from using all connections. The ____ saves the event in the same transaction as the data.

> **Answers:** breaker; bulkhead; outbox.

> **Draw from memory:** The microservices reference architecture from C4. It must show: clients, CDN + WAF, API gateway, a BFF, two services each with its own database, the outbox and broker, and observability. Then add where the circuit breaker and saga sit (C11). Check against the C4 and C11 diagrams.

---

# Part B — Interview questions

## Q1. Monolith vs microservices — when would you NOT use microservices?
`★★★ Must-know` · `Asked ~85/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**What the interviewer is testing:** Can you judge trade-offs, or do you follow trends? Do you know the real cost of microservices in money, people and failures?

**Detailed explanation:**
1. **Start with definitions.** A monolith is one deployable with one database. A modular monolith is one deployable with strict modules inside. Microservices are many deployables, each with its own data (C3).
2. **What microservices buy.** Independent deploys per team. Independent scaling per part. Fault isolation. Freedom to use a different tech per service.
3. **What they cost.** Function calls become network calls that can fail. Data is split, so you need sagas and eventual consistency. You need CI/CD per service, tracing, contract tests and more on-call rotations.
4. **When NOT to use them:**
   - The team is small: one or two teams, fewer than ~20 engineers.
   - The domain is new and changing. Boundaries are not clear yet. Wrong boundaries are very costly to fix across services.
   - You have no CI/CD, no tracing and no platform team yet.
   - Most features change many parts together. That gives a distributed monolith.
   - The load is small and even. One app scales fine.
   - Strong consistency is needed across most data, like a core ledger.
5. **What to do instead.** Build a modular monolith. Keep module boundaries strict. Extract a service only when a number forces it: different scaling, different release speed, a separate team, or a compliance boundary.

In simple words: microservices solve team and scale problems. If you do not have those problems, you only get the costs.

```mermaid
flowchart LR
  A["Team under 20 or domain unclear"] --> M["Modular monolith"]
  B["No CI/CD, no tracing"] --> M
  C["Many teams, parts scale differently, platform ready"] --> S["Microservices"]
  M -->|"a number forces a split"| S
```

**Worked example:** A lending startup has 6 engineers and 2,000 loans/day. Eight services would cost about $840/month in infra versus ~$208 for a modular monolith (C3 table). They would also need 3+ on-call rotations for 6 people. A modular monolith launches in 10 weeks. In year two, KYC gets a vendor change and its own team. Only KYC is extracted.

**Common wrong answers / traps:**
- *"Microservices are always better for scale."* Wrong, because a monolith scales horizontally too: run more copies behind a load balancer. Microservices help when parts need *different* scaling, not more scaling.
- *"We will split by technical layer: UI service, logic service, DB service."* Wrong, because every feature then changes all three. Split by business capability instead.
- *"Shared database is fine to start."* Wrong, because shared tables tie services together. A schema change then needs every team. Use one owner per table.

> **Say it in the interview (60–90 sec):** "Microservices buy independent deploys and scaling, but they cost network failures, split data and much more ops. I would not use them for a small team, a domain that is still changing, or when CI/CD and tracing are not ready. In those cases I build a modular monolith with strict module boundaries, so each module can become a service later. I extract a service only when a number forces it — different scaling, release speed, team ownership or compliance. In my project, the Alkami SDK Dockerization and K8s ephemeral environments, used daily by 3,000+ financial institution customers, taught me how much platform work each deployable needs."

## Q2. Explain SOLID principles with examples.
`★★★ Must-know` · `Asked ~82/100 (est.)` · `India: Service · Mid-product · GCC` · `Also: Dubai`

**What the interviewer is testing:** Do you understand why each rule exists? Can you show it in real code, not just recite five words?

**Detailed explanation:**
1. **S — Single responsibility.** A module has one reason to change. Example: `OrderService` saves orders. It does not build PDFs or send emails. Those are separate units. A change in the invoice format then touches only the invoice renderer.
2. **O — Open/closed.** Add behaviour by adding code, not editing tested code. Example: discounts live in a registry of strategy functions. A new "IPL offer" is a new entry. `discount()` never changes.
3. **L — Liskov substitution.** A subtype must work wherever the parent works. Example: Cash on Delivery should not extend a class that promises `refund()`, then throw "Not supported". Model refundable methods separately.
4. **I — Interface segregation.** Callers depend only on what they use. Example: the OTP service needs `sendSms(to, text)` only. It should not depend on a fat provider with email, push and WhatsApp.
5. **D — Dependency inversion.** Business rules depend on abstractions. Concrete tools are passed in. Example: `CheckoutService` receives `orderRepo`. Production passes Postgres. Tests pass a fake.
6. **In JavaScript:** there are no Java-style interfaces. An "interface" is the object shape the caller needs. Document it with JSDoc or TypeScript types.

In simple words: one job per unit, add instead of edit, safe replacements, small shapes, and dependencies passed in.

**Worked example:** Adding a 5th payment provider. Without SOLID you edit one big `if/else` in 4 places and retest all 4 providers. With Open/closed and Dependency inversion, you add `cashfree.adapter.js`, one registry line and one test. Old code and tests are untouched (C9 table).

```js
const offers = new Map([['festive', (a) => a * 0.9]]);
export const registerOffer = (name, fn) => offers.set(name, fn); // O: extend by adding
export const discount = (type, amt) => (offers.get(type) ?? ((a) => a))(amt);
```

What this code does, line by line: (1) offers are stored as name → function; (2) a new offer is registered from a new file; (3) `discount` never changes, so it never needs retesting for new offers.

**Common wrong answers / traps:**
- *"SOLID means every class needs an interface."* Wrong, because one implementation forever does not need an abstraction. Add it when the second case arrives (YAGNI).
- *"Single responsibility means one function per class."* Wrong, because the rule is about one reason to change, not one method. A repository with 5 query methods still has one job.
- *"Liskov is about inheritance syntax."* Wrong, because it is about behaviour. A subtype that breaks the parent's promise fails Liskov even if the code compiles.

> **Say it in the interview (60–90 sec):** "SOLID is five rules for code that is safe to change. Single responsibility — one reason to change, so my order service does not send emails. Open/closed — I add a new discount as a new strategy, not a new if-branch. Liskov — a subtype must not break the parent's promise, so cash-on-delivery never promises refunds. Interface segregation — my OTP service depends only on sendSms. Dependency inversion — services receive repositories and clients from a composition root, so tests pass fakes. I apply them where change is likely, not everywhere. In my project at TELUS, we built Zendesk and Helpshift plugins on one translation platform — exactly the place where one shared shape per integration keeps new channels from touching old code."

## Q3. Which design patterns have you used in Node.js and React?
`★★★ Must-know` · `Asked ~80/100 (est.)` · `India: Service · Mid-product · GCC` · `Also: Dubai · EU`

**What the interviewer is testing:** Can you link pattern names to real code you wrote? Do you know when a pattern is overkill?

**Detailed explanation:** Give 4–6 patterns, each with a real place you saw or used it. Use this structure for each: problem → pattern → where in code.
1. **Singleton** — one Postgres pool or Redis client per process. Node's module cache does it. Watch out: it is one per process, so 8 pods = 8 pools.
2. **Factory** — `createGateway(type)` builds the right payment client from config. Node's own `http.createServer()` is a factory.
3. **Adapter** — wrap a legacy or vendor API so your code sees one clean shape. Example: a SOAP KYC vendor behind `verifyPan(pan)`.
4. **Decorator** — wrap a function with retry, timing or auth without editing it. React HOCs like `withAuth(Page)` are decorators.
5. **Observer** — Node's `EventEmitter`, DOM events, Redux `subscribe`.
6. **Strategy** — discount rules, retry policies, Passport.js login strategies.
7. **Chain of Responsibility** — Express middleware: logger → auth → rate limit → validate → handler.
8. **Iterator** — async generators with `for await` over paginated APIs or streams.

In simple words: name the pattern, show where it lives in your code, and say when you would not use it.

**Worked example — one payment flow, five patterns:** config `provider: 'razorpay'` → Factory builds the client → Adapter gives a common `pay()` → Decorator adds retry and timing → Strategy prices the cart → Observer emits `payment.completed` for SMS and rewards (C10).

```js
const safePay = withRetry(withTiming('pay', createGateway(cfg.provider, secrets).pay));
bus.emit('payment.completed', await safePay(order)); // Observer after Factory+Decorators
```

What this code does, line by line: (1) the Factory builds the gateway, two Decorators wrap its `pay`; (2) after payment, the Observer notifies every listener.

**Common wrong answers / traps:**
- *Listing 10 pattern names with no code.* This is weak, because the interviewer wants proof of use. Three patterns with real examples beat ten names.
- *"Singleton is always good for shared things."* Wrong, because it is global state. It makes tests leak and hides dependencies. Prefer passing the instance in.
- *"MVC is a GoF design pattern."* Not quite, because MVC is an architecture pattern. Interviewers notice when families are mixed up.

> **Say it in the interview (60–90 sec):** "I use patterns where they remove real pain. In Node I keep the Postgres pool as a module Singleton, created once per process. A Factory picks the payment provider from config, and each provider sits behind an Adapter with the same pay method. I add retries and timing with Decorators, so the provider code stays clean. Express middleware is Chain of Responsibility, and domain events use Observer through EventEmitter, or a broker when the event must survive a crash. In React, HOCs and custom hooks give the same decorator-style reuse. In my project at TELUS, we built Zendesk and Helpshift plugins for the translation platform — two different CRM APIs, which is exactly where an Adapter per CRM fits."

## Q4. How do you decide service boundaries?
`★★★ Must-know` · `Asked ~72/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**What the interviewer is testing:** Do you split by business capability and data ownership, or by technical layers? Can you check if a boundary is wrong?

**Detailed explanation:**
1. **Start from the business, not the tech.** List what the business does: onboarding, lending, payments, notifications. These are business capabilities.
2. **Find bounded contexts.** A bounded context (from DDD, Domain-Driven Design) is an area where a word has one clear meaning. "Customer" is a KYC record in onboarding, a borrower in loans and a cardholder in cards. Each meaning is a candidate service.
3. **Run event storming.** Put domain events in time order with business experts: `ApplicationSubmitted`, `KycVerified`, `LoanSanctioned`, `EmiPaid`. Clusters of events become contexts.
4. **Check data ownership.** Each service must own its tables. If two candidates write the same table, the line is wrong.
5. **Check coupling.** If two services must always change and deploy together, merge them. If one request needs 5 sync hops, the line is wrong.
6. **Check teams.** One team should own one service end to end (Conway's law: systems copy the shape of the teams that build them).
7. **Start bigger, split later.** Coarse services are cheaper to split later than to merge.

In simple words: split where the business language changes, where data ownership is clear, and where one team can own it.

Deep dive: [Microservices C2](../staff-architect-forge/04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#C2).

**Worked example:** A lending platform: Onboarding (application, KYC), Credit (scoring, sanction), Loan servicing (EMIs, statements), Payments (collections), Notifications. Test: "Change EMI due date logic" touches only Loan servicing. "Add a new KYC vendor" touches only Onboarding. Both pass the "one change, one service" check.

**Common wrong answers / traps:**
- *"One service per database table."* Wrong, because this creates tiny, chatty services. Each feature then needs many calls.
- *"Split by layer: frontend service, business service, data service."* Wrong, because every feature changes all layers. That is a distributed monolith.
- *"Make services as small as possible."* Wrong, because size is not the goal. Clear ownership and low coupling are.

> **Say it in the interview (60–90 sec):** "I start from business capabilities and DDD bounded contexts, not tables or layers. I run event storming with domain experts and group events into contexts. Then I check three things: each service owns its data, a typical change touches one service, and one team can own it end to end. If two services always deploy together or call each other on every request, I merge them. I prefer coarser services first, because splitting later is cheaper than merging. In my project on the TELUS translation platform, the clear line was between the core translation APIs and the channel integrations like the Chrome extension and CRM plugins."

## Q5. Explain event-driven architecture with an example.
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: GCC · Mid-product · Service · AI-consult` · `Also: Dubai · EU · US`

**What the interviewer is testing:** Do you know event types, pub/sub vs queues, choreography vs orchestration, and the failure modes (lost events, duplicates, ordering)?

**Detailed explanation:**
1. **Core idea.** A service publishes an event (a past-tense fact, like `LoanApproved`). It does not know who listens. Subscribers react in their own time.
2. **Three event styles.** Notification (thin, just ids). Event-carried state transfer (fat, includes needed data). Event sourcing (events are the source of truth).
3. **Delivery models.** Pub/sub gives every subscriber a copy. A queue gives each message to one worker among many.
4. **Coordination.** Choreography: services react to each other's events. Orchestration: one coordinator tells each service what to do. Use orchestration for long flows with undo steps.
5. **Must-have safety.** Transactional outbox, so events are not lost. Idempotent consumers, so duplicates are harmless. A partition key, so events for one entity stay in order. A DLQ for poison messages.
6. **Trade-off.** Loose coupling and resilience, paid for with eventual consistency and harder debugging. Add tracing across the broker.

In simple words: publish a fact once, and let every interested service react on its own.

```mermaid
flowchart LR
  L["Loan service"] -->|"LoanApproved via outbox"| T["Topic"]
  T --> S["SMS"]
  T --> C["CRM"]
  T --> B["Bureau report"]
  T --> A["Analytics"]
```

**Worked example:** After loan approval, six actions must happen. A sync chain takes ~600 ms and has 0.999⁶ ≈ 99.4% availability. With events, the loan service commits in ~30 ms and returns. SMS peaks at 20/s, but the provider allows 10/s. The queue absorbs 3,000 messages during a 5-minute spike and drains after (C5).

**Common wrong answers / traps:**
- *"Events guarantee exactly-once delivery."* Wrong, because most brokers give at-least-once. Consumers must be idempotent.
- *"Publish after the DB commit, in the same code."* Risky, because a crash between the two loses the event. Use the outbox.
- *"Events make everything simpler."* Not true, because the flow is spread across services. Without an event catalog and tracing, nobody can see the full flow.

> **Say it in the interview (60–90 sec):** "In event-driven architecture, a service publishes a fact like LoanApproved and does not know who listens. SMS, CRM, bureau reporting and analytics each subscribe with their own queue, so each gets a copy and can be down without blocking approval. I save the event in an outbox in the same transaction as the loan, so nothing is lost. Consumers are idempotent by event id, because delivery is at-least-once. For long flows with undo steps I use an orchestrated saga instead of pure choreography. The trade-off is eventual consistency and harder tracing, so I add trace ids across the broker. RabbitMQ and BullMQ are the queue tools I work with, and in ADEPT, automated log analysis and root-cause triage is the kind of work I would run asynchronously like this."

## Q6. How do you migrate a monolith to microservices?
`★★★ Must-know` · `Asked ~66/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**What the interviewer is testing:** Do you migrate step by step with low risk and visible value? Do you know data migration is the hardest part?

**Detailed explanation:**
1. **Decide why.** Name the pain: slow releases, one hot module, a compliance boundary. No pain, no migration.
2. **First, modularise inside.** Turn the monolith into a modular monolith. Draw boundaries, add import rules, give each module its own tables.
3. **Put a gateway in front.** No behaviour change yet. This is the routing point for the strangler fig pattern.
4. **Pick the first slice.** High change rate or scaling pain, low coupling. Notifications, reports or auth are common first picks.
5. **Build the new service.** Add an anti-corruption layer (a translator so the legacy model does not leak in). Sync data with CDC (Change Data Capture, streaming DB changes) during the transition.
6. **Move traffic safely.** Shadow traffic first (copy requests and compare answers). Then canary 1% → 10% → 100%, with a one-switch rollback.
7. **Move data ownership last.** The new service becomes the writer. Then delete old code and tables.
8. **Repeat** for the next slice. Show value every quarter.

In simple words: wrap, extract one piece, test it in the shadow, move traffic slowly, move data last.

Full steps and timeline: [Microservices C15](../staff-architect-forge/04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#C15).

**Worked example:** Week 1: shadow `/notifications` and compare results. Week 2: 1% live. Week 4: 100%. Week 6: stop monolith writes to notification tables. Week 8: delete the old module. Then start `/statements`.

**Common wrong answers / traps:**
- *"Rewrite everything, then switch over in one night."* Wrong, because big-bang rewrites chase a moving target and fail on cut-over day.
- *"Split the database first."* Wrong, because moving data first creates the most risk with no user value. Move data ownership last.
- *"Start with the core ledger, it is the most important."* Wrong, because the riskiest, most coupled part should go last, after the team has learned on easier slices.

> **Say it in the interview (60–90 sec):** "I never do a big-bang rewrite. First I modularise the monolith so the boundaries are clear. Then I put a gateway in front with no behaviour change. I pick a low-coupling, high-value slice like notifications, build it as a service with an anti-corruption layer, and sync data with CDC. I shadow traffic, then canary from 1% to 100% with a one-switch rollback. Data ownership moves last, and then I delete the old code. Each quarter shows real value. In my project at Cvent, I led the first production migration to React.js — the same route-by-route, never-big-bang approach."

## Q7. How does a Singleton work in Node.js, and what are its problems?
`★★★ Must-know` · `Asked ~62/100 (est.)` · `India: Service · Mid-product` · `Also: Dubai`

**What the interviewer is testing:** Do you know Node's module caching? Do you know the limits: per process, async races, testability?

**Detailed explanation:**
1. **How module caching works.** The first `import` or `require` of a file runs it and caches the exports. Later imports return the same cached object. So `export const pool = new Pool()` creates one pool per process.
2. **Cache key is the resolved file path.** Two copies of the same package in `node_modules` give two instances. Also, CommonJS and ESM versions of one package can load twice.
3. **One per process, not per app.** With 4 cluster workers or 8 pods, you get 4 or 8 instances. Size DB pools for that: 8 pods × 10 = 80 connections.
4. **Async creation race.** If creation is async and you store the result after `await`, two early callers can create two instances. Store the promise instead.
5. **Testing problems.** A Singleton is global state. Tests share it and leak into each other. Mocking needs module-mocking tricks.
6. **Better practice.** Create the instance once in a composition root (`main.js`) and pass it in. You still get one instance, but dependencies are visible.

In simple words: Node gives you a free Singleton per process through module caching. Use it for pools and clients, but pass it in instead of importing it everywhere.

**Worked example:**

```js
let poolPromise;
export const getPool = () => (poolPromise ??= connectPool()); // one promise per process
// 8 pods x max 10 connections = 80 DB connections: check DB max_connections
```

What this code does, line by line: (1) a module-level variable holds the promise; (2) `??=` sets it only on the first call, so concurrent callers share one promise; (3) the comment reminds you that "one" is per pod.

**Common wrong answers / traps:**
- *"Singleton means one instance in the whole system."* Wrong, because it is per process. Cluster workers and pods each have their own.
- *"Node is single-threaded, so there are no races."* Wrong, because async code interleaves at every `await`. Two callers can both see "not created yet".
- *"Use a Singleton for request data like the current user."* Wrong, because all requests share it. Data leaks between users. Use `AsyncLocalStorage` or pass it in.

> **Say it in the interview (60–90 sec):** "In Node, a Singleton is free: the module cache runs a file once per process and returns the same exports after that. I use it for the Postgres pool or Redis client. But it is one per process, so with eight pods I have eight pools and I size max connections for that. If creation is async, I cache the promise, not the result, to avoid two instances at startup. Because a Singleton is global state, I create it once in the composition root and pass it into services, so tests can pass a fake. On the Alkami SDK Kubernetes ephemeral environments I think the same way: anything 'single' in code is really one per pod, so I size shared resources per pod count."

## Q8. Serverless — pros, cons and when would you use it?
`★★★ Must-know` · `Asked ~60/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**What the interviewer is testing:** Do you know how Lambda runs, its limits, and the cost crossover? Can you pick serverless for the right parts only?

**Detailed explanation:**
1. **What it is.** You deploy functions. The cloud runs them per event, scales to zero and bills per request and per millisecond.
2. **Pros.** No servers to patch. Automatic scaling for spikes. Pay nothing when idle. Native triggers from S3, SQS, EventBridge and API Gateway.
3. **Cons.** Cold starts add hundreds of ms. Max run time is 15 minutes. Sync payloads are limited to 6 MB. Many functions can flood a relational DB with connections. Vendor lock-in. Debugging is harder across many small functions.
4. **Cost shape.** Cheap at low or spiky traffic. At high steady traffic, containers become cheaper.
5. **When to use it.** Event-driven glue, file processing, webhooks, scheduled jobs, low-traffic APIs, AI ingestion pipelines.
6. **When to avoid it.** Steady high-traffic core APIs, long jobs, very low-latency paths, long-lived connections.

In simple words: use serverless around the edges and for spiky work. Keep the steady, heavy core on containers.

**Worked example** *(assumed list prices, as of Dec 2026)*: 512 MB, 200 ms per call. At 1M requests/month, serverless ≈ $2.87 vs ≈ $56 for 2 always-on containers. At 100M requests/month, serverless ≈ $287 vs ≈ $175 for 4 containers. The crossover is somewhere in between, so I do this maths per workload (C6).

**Common wrong answers / traps:**
- *"Serverless is always cheaper."* Wrong, because per-request pricing grows linearly. At high steady load, always-on containers cost less.
- *"Lambda can connect to RDS like any app."* Risky, because hundreds of concurrent functions open hundreds of connections. Use RDS Proxy or a serverless-friendly database.
- *"Cold starts do not matter."* They matter for user-facing p99 latency. Use small bundles and provisioned concurrency on key paths.

> **Say it in the interview (60–90 sec):** "Serverless means the cloud runs my functions per event and bills per request and duration. It is great for spiky or idle workloads: S3 uploads, webhooks, scheduled jobs and ingestion pipelines. The costs are cold starts, a 15-minute limit, payload limits and database connection storms. I do the cost maths: at 1M requests a month serverless is a few dollars, but at 100M steady requests containers were cheaper in my estimate. So I usually mix: containers for the steady core API, Lambda with SQS for events around it. In my project at Cvent, working on the Passkey/Pago AWS APIs, I cut cloud deployment cost by 15%, so I always tie this choice to real numbers."

## Q9. How do you choose an architecture for a new system?
`★★★ Must-know` · `Asked ~58/100 (est.)` · `India: Service · GCC · AI-consult · Mid-product` · `Also: Dubai · EU · US`

**What the interviewer is testing:** Do you have a clear method? Do you ask about team, load and constraints before naming a style? Do you give a decision with trade-offs, not a list?

**Detailed explanation:** Use the same six steps every time.
1. **Clarify the business goal.** What must the system do, and by when? Example: "launch loan onboarding in 4 months".
2. **Get the numbers.** Users, requests per second, peak factor, data size, growth in 2 years.
3. **Know the team.** How many engineers and teams? Do they have Kubernetes, CI/CD and tracing skills?
4. **List constraints.** Regulation (RBI, DPDP), data residency, budget, existing systems that must stay.
5. **Compare 2–3 options in a table.** For each: how it fits, cost, risk, time-to-market.
6. **Decide and give the path.** Name the choice, the main trade-off, and what would make you change it later.

Then use the decision flow in C1. In most real cases the answer is a mix. Example: a modular monolith core, events for side effects, and serverless for spiky file processing.

In simple words: ask first, do the maths, compare options, decide, and say what would change your mind.

**Worked example:** "An insurance GCC wants a claims portal. 5 engineers, 3,000 claims/day, document uploads spike on Mondays, go-live in 5 months." Options: microservices (too costly for 5 people), layered monolith (fast but hard to extend), modular monolith + serverless document pipeline. Decision: the third. Trigger to change: a second team or 10× growth in claims.

**Common wrong answers / traps:**
- *Naming a style in the first sentence.* Weak, because you have not heard the constraints. Ask 3–4 questions first.
- *"We will use microservices, Kafka and Kubernetes."* Weak, because tools are not an architecture. Explain why each fits the numbers.
- *No path for change.* Weak, because systems grow. Always say what number would make you move to the next style.

> **Say it in the interview (60–90 sec):** "I start by asking about the business goal and deadline, the load numbers, the team's size and skills, and constraints like RBI rules or data residency. Then I compare two or three options in a small table: fit, cost, risk and time-to-market. I usually land on the simplest style that fits today, often a modular monolith with events for side effects and serverless for spiky work. I say the trade-off out loud and the number that would make me split into services later. In my project leading an 8-developer team on Fuel-ix, I learned that the team's size and skills matter as much as the traffic numbers."

## Q10. Observer vs pub/sub — what is the difference?
`★★☆ Should-know` · `Asked ~55/100 (est.)` · `India: Service · Mid-product` · `Also: Dubai`

**What the interviewer is testing:** Can you tell an in-process pattern from a distributed messaging style? Do you know when each is enough?

**Detailed explanation:**
1. **Observer:** listeners register directly on the subject. In Node: `emitter.on('paid', fn)`. The subject holds the list and calls each listener.
2. **Pub/sub:** a broker sits in the middle. Publishers send to a topic. Subscribers listen to the topic. They do not know each other.
3. **Where they run:** Observer is in one process. Pub/sub can cross services and machines.
4. **Durability:** Observer events vanish if the process crashes. A broker can store messages and redeliver.
5. **Timing:** `EventEmitter.emit` is synchronous: listeners run before `emit` returns. Pub/sub is async: subscribers run later.

In simple words: Observer is a direct, in-memory subscription. Pub/sub is a broker-based subscription across services.

**Worked example:** Inside one service, `bus.emit('order.placed')` updates an in-memory cache. That is fine with Observer. But "send the order SMS" must survive a crash. So it goes through an outbox to RabbitMQ (pub/sub).

**Common wrong answers / traps:**
- *"They are the same thing."* Wrong, because the broker changes coupling, durability and timing.
- *"EventEmitter is async."* Wrong, because `emit` calls listeners synchronously. Async listeners start, but `emit` does not wait for their promises.
- *"Use EventEmitter between microservices."* Wrong, because it only works inside one process.

> **Say it in the interview (60–90 sec):** "Observer means listeners register directly on the subject — like Node's EventEmitter — in the same process, and emit runs them synchronously. Pub/sub puts a broker between publisher and subscribers, so they do not know each other, can live in different services, and messages can be stored and retried. I use Observer for in-process reactions like cache updates, and pub/sub through an outbox and a broker for anything that must not be lost, like customer notifications. RabbitMQ is the broker I have worked with for this kind of cross-service event."

## Q11. Strategy pattern vs if-else — why bother?
`★★☆ Should-know` · `Asked ~50/100 (est.)` · `India: Service · Mid-product` · `Also: Dubai`

**What the interviewer is testing:** Do you understand open/closed in practice? Do you know when if-else is actually better?

**Detailed explanation:**
1. **If-else:** all rules live in one function. Each new rule edits that function.
2. **Strategy:** each rule is a separate function or object with the same shape. A map picks one at runtime.
3. **Why Strategy helps:** new rules are added, not edited in. Each rule is tested alone. Rules can be loaded from config or feature flags.
4. **When if-else is better:** two or three stable branches that will not grow. A map adds indirection with no gain.
5. **Rule of thumb:** when the third or fourth branch arrives, or when branches change often, move to Strategy.

In simple words: Strategy turns a growing if-else into a list of plug-in rules.

**Worked example:**

```js
const pricing = { festive: (a) => a * 0.9, firstOrder: (a) => Math.max(0, a - 100) };
const total = (pricing[offer] ?? ((a) => a))(998); // festive -> 898.2
```

What this code does, line by line: (1) each offer is a function with the same input and output; (2) the caller picks one by name and falls back to "no discount".

**Common wrong answers / traps:**
- *"Strategy is always better."* Wrong, because two fixed branches are clearer as `if`.
- *"Strategy needs classes and interfaces."* Wrong, because in JavaScript a plain function in a map is a full Strategy.
- *Forgetting the default.* An unknown key must fall back safely. Otherwise a typo crashes checkout.

> **Say it in the interview (60–90 sec):** "Strategy puts each variant of an algorithm behind the same shape and picks one at runtime. Compared with a growing if-else, new rules are added as new entries, so tested code is not touched and each rule has its own tests — that is open/closed. In JavaScript it is just a map of functions with a safe default. For two stable branches I keep a plain if, because the extra layer adds nothing. Passport.js is a well-known example, as its login methods are literally called strategies. In my projects I reach for it when rules change often, like offers or provider-specific logic."

## Q12. Factory vs constructor — when do you use a factory?
`★★☆ Should-know` · `Asked ~45/100 (est.)` · `India: Service · Mid-product` · `Also: Dubai`

**What the interviewer is testing:** Do you know what a factory hides, and when plain `new` is fine?

**Detailed explanation:**
1. **Constructor (`new X()`):** the caller names the exact class. It always creates a new object of that class.
2. **Factory function:** the caller asks for "a payment gateway of type razorpay". The factory decides the class and its arguments.
3. **Why use a factory:** hide which class is chosen; read config or env to choose; return a cached instance; return a fake in tests; validate inputs in one place.
4. **In JavaScript:** a factory can return plain objects with closures, no class at all. Private state stays in the closure.
5. **When `new` is enough:** one class, no choice, no setup logic.

In simple words: use a factory when the caller should not decide or know which concrete object it gets.

**Worked example:**

```js
const builders = {
  razorpay: (cfg) => new RazorpayGateway(cfg),
  mock: () => new MockGateway(),
};
export const createGateway = (type, cfg) => {
  if (!builders[type]) throw new Error(`Unknown gateway ${type}`);
  return builders[type](cfg);
};
```

What this code does, line by line: (1–4) a map links each type name to a builder function; (5–6) an unknown type throws a clear error instead of returning `undefined`; (7) the right builder creates the object with its config.

**Common wrong answers / traps:**
- *"A factory is the same as a Singleton."* Wrong, because a factory decides what to create. A Singleton limits how many exist. A factory can return a singleton, but they are different ideas.
- *"Factories need an abstract factory class."* Wrong in JS, because a function with a map is enough.
- *Using a factory for every object.* Overkill, because one class with no choice is clearer with `new`.

> **Say it in the interview (60–90 sec):** "A constructor makes the caller choose the exact class. A factory lets the caller ask for what it needs, and the factory picks the class, reads config, and can return a fake in tests. I use a factory when the concrete type depends on config or environment — for example choosing a payment provider or a storage backend. Node itself uses factories everywhere, like http.createServer and crypto.createHash. For a single class with no choice, I just use new. In my projects, factories sit next to adapters, so switching a vendor is a config change."

## Q13. Adapter vs Facade vs Decorator — what is the difference?
`★★☆ Should-know` · `Asked ~48/100 (est.)` · `India: Service · Mid-product · GCC` · `Also: Dubai`

**What the interviewer is testing:** Can you separate three wrapping patterns by intent, not by code shape?

**Detailed explanation:** All three wrap something. The intent is different.
1. **Adapter:** changes the interface of one object so it fits what the caller expects. Same job, different shape. Example: SOAP KYC vendor → `verifyPan(pan)`.
2. **Facade:** gives one simple interface over many objects. It hides a whole subsystem. Example: `notifyCustomer()` over preferences, templates, senders and audit.
3. **Decorator:** keeps the same interface and adds behaviour. Example: `withRetry(pay)` still looks like `pay`.

| Pattern | Wraps | Interface | Intent |
|---|---|---|---|
| Adapter | One object | Changes it to the expected one | Make it fit |
| Facade | Many objects | New, simpler one | Make it easy |
| Decorator | One object or function | Same as the original | Add behaviour |

How to read it: ask "how many things are wrapped?" and "does the interface change?". Those two answers tell you the pattern.

In simple words: Adapter makes it fit, Facade makes it simple, Decorator adds extras.

**Worked example:** Payments flow: each PSP SDK has an **Adapter** to `pay(order)`. `withRetry` is a **Decorator** on `pay`. `CheckoutFacade.placeOrder()` hides cart, pricing, payment and inventory behind one call.

**Common wrong answers / traps:**
- *"A Decorator is any wrapper."* Wrong, because a wrapper that changes the interface is an Adapter.
- *"A Facade must hide everything."* Wrong, because callers can still use the subsystem directly when they need more control.
- *Confusing Proxy with Decorator.* Both keep the interface. A Proxy controls access (cache, permission, lazy load). A Decorator adds new behaviour.

> **Say it in the interview (60–90 sec):** "All three are wrappers, but the intent differs. An Adapter changes one object's interface to fit what my code expects — like a SOAP KYC vendor wrapped as verifyPan. A Facade puts one simple method over a whole subsystem — like notifyCustomer over preferences, templates, senders and audit. A Decorator keeps the same interface and adds behaviour — like withRetry around pay, or a React HOC. I ask two questions: how many things are wrapped, and does the interface change? In my project at TELUS, the CRM plugins for Zendesk and Helpshift are the kind of integration where Adapters fit naturally."

## Q14. Hexagonal or clean architecture — what is it and why use it?
`★★☆ Should-know` · `Asked ~45/100 (est.)` · `India: GCC · Mid-product · AI-consult` · `Also: EU · US`

**What the interviewer is testing:** Do you understand the dependency rule and why it helps testing and change? Do you know when it is overkill?

**Detailed explanation:**
1. **Idea:** business rules sit in the centre. Technology sits at the edges.
2. **Ports:** interfaces the core owns, like `LoanRepo` or `Notifier`.
3. **Adapters:** code that implements ports for one technology. Driving adapters call in (REST, queue consumer, MCP tool). Driven adapters are called by the core (Postgres, SMS, LLM client).
4. **Dependency rule:** imports point inward only. The core never imports Express, `pg` or the AWS SDK.
5. **Why:** fast unit tests with fakes; swap a database or vendor by writing one adapter; add new channels (queue, AI agent) without copying rules.
6. **Clean architecture** draws the same idea as circles: entities, use cases, interface adapters, frameworks.
7. **When not to use:** simple CRUD with few rules. The extra files cost more than they save.

In simple words: the rules are the centre, and every technology is a plug-in.

**Worked example:** An `applyForLoan` use case computes a ₹16,607 EMI for ₹5,00,000 at 12% over 36 months. It runs from REST, RabbitMQ and an MCP tool with the same code. Moving Postgres → DynamoDB means one new adapter and one line in `main.js`. No use case or unit test changes (C7).

**Common wrong answers / traps:**
- *"Hexagonal means six layers."* Wrong, because the hexagon is just a drawing. The number six means nothing.
- *"The core can return ORM entities."* Wrong, because then the core depends on the database library. Ports return plain domain objects.
- *"Use it for every microservice."* Overkill for simple CRUD. Use it where rules are complex and long-lived.

> **Say it in the interview (60–90 sec):** "Hexagonal architecture puts business rules in the centre and plugs technology in through ports and adapters. The core owns small interfaces like LoanRepo and Notifier; Postgres, SMS or an LLM client implement them; REST controllers, queue consumers or MCP tools call in. The dependency rule says imports point inward, so the core never imports Express or the database driver. That gives fast unit tests with fakes and lets me swap vendors or add channels by writing one adapter. For simple CRUD I stay layered. In my project ADEPT, a multi-agent log triage system, clear interfaces between agent tools and core logic are the same idea."

## Q15. Layered vs hexagonal architecture — which and when?
`★★☆ Should-know` · `Asked ~40/100 (est.)` · `India: GCC · Mid-product` · `Also: EU · US`

**What the interviewer is testing:** Can you compare two styles by dependency direction and cost, and pick one per module?

**Detailed explanation:**
1. **Layered:** controller → service → repository → database. Dependencies point down to the data layer. The service imports the repository.
2. **Hexagonal:** adapters → core. The repository adapter implements a port that the core owns. Dependencies point into the rules.
3. **Testing:** in layered, unit-testing a service often means mocking the ORM. In hexagonal, you pass a plain fake object.
4. **New entry points:** in layered, a queue consumer often copies controller logic. In hexagonal, it is one more driving adapter.
5. **Cost:** layered has fewer files and is faster to start. Hexagonal has more files and mapping code.
6. **Choice per module:** you can mix. Use layered for simple CRUD modules (settings, master data). Use hexagonal for rule-heavy modules (credit decisions, pricing).

In simple words: layered is simpler, hexagonal protects rules better. Pick per module based on how complex the rules are.

```mermaid
flowchart LR
  subgraph L["Layered"]
    C1["Controller"] --> S1["Service"] --> R1["Repository"]
  end
  subgraph H["Hexagonal"]
    C2["Controller adapter"] --> U2["Use case"]
    R2["Postgres adapter"] -->|"implements port"| U2
  end
```

**Worked example:** A lending app has 30 modules. 25 are simple CRUD: branches, products, users. They stay layered. Five are rule-heavy: credit scoring, sanction, EMI schedule, collections, pricing. These use hexagonal, so rules are tested in milliseconds with fakes.

**Common wrong answers / traps:**
- *"Hexagonal replaces layers completely."* Not quite, because inside the core you can still have layers (domain, use cases).
- *"Layered is old and wrong."* Wrong, because for simple modules it is the cheapest correct choice.
- *"One style must apply to the whole codebase."* Wrong, because mixing per module is normal and practical.

> **Say it in the interview (60–90 sec):** "The main difference is dependency direction. In layered, the service depends on the repository, so rules lean on the database. In hexagonal, the repository is an adapter that implements a port owned by the core, so everything depends on the rules. Hexagonal makes testing and swapping technology easier but costs more files. I choose per module: layered for simple CRUD like master data, hexagonal for rule-heavy parts like credit decisions or pricing. In my projects I explain this with a real module split, so the interviewer sees the decision, not just the theory."

## Q16. SOA vs microservices — what is the difference?
`★★☆ Should-know` · `Asked ~40/100 (est.)` · `India: Service · GCC` · `Also: Dubai`

**What the interviewer is testing:** Do you know the history and the real differences: bus vs endpoints, shared vs owned data, central vs team governance?

**Detailed explanation:**
1. **Common ground:** both split a system into services that talk over a network.
2. **Size and scope:** SOA services are large and enterprise-wide, like "Customer Service" used by every app. Microservices are small and own one bounded context.
3. **Communication:** SOA uses an ESB (Enterprise Service Bus) that routes, transforms and orchestrates. Logic lives in the bus ("smart pipes"). Microservices use simple transports like REST, gRPC or a plain broker. Logic lives in the services ("smart endpoints, dumb pipes").
4. **Data:** SOA often shares an enterprise database. Microservices own their data.
5. **Contracts:** SOA usually uses SOAP and WSDL with XML. Microservices use JSON, Protobuf and AsyncAPI.
6. **Governance:** SOA is managed by a central architecture team. Microservices are owned by product teams.
7. **Why it matters today:** many banks and insurers still run an ESB. Modernisation projects in service companies often start by moving logic out of the ESB.

In simple words: SOA shares big services through a smart central bus. Microservices own small services with simple pipes.

**Worked example:** A bank's ESB has 400 routes. Every new mobile feature waits 3 weeks for the integration team. Modernisation: new features are built as microservices that call the ESB through an anti-corruption layer. Over time, routes are moved out of the ESB one by one, like a strangler fig.

**Common wrong answers / traps:**
- *"Microservices are just SOA done right."* Partly true, but you must say what changed: no central smart bus, data per service, team ownership.
- *"SOA is dead, ignore it."* Wrong, because many Indian bank and insurer clients still run ESBs. You will integrate with them.
- *"An API gateway is an ESB."* Wrong, because a gateway does edge concerns (auth, limits, routing). It should not hold business transforms.

> **Say it in the interview (60–90 sec):** "Both split a system into services, but SOA puts the intelligence in a central Enterprise Service Bus, uses large shared services and often a shared database, with SOAP contracts and central governance. Microservices keep logic inside small services that own their data, use simple pipes like REST or a broker, and are owned by product teams. Many Indian bank clients still run an ESB, so in modernisation I wrap it with an anti-corruption layer and move routes out step by step. In my project work with financial institution customers at Alkami, integration with existing bank systems is always part of the picture."

---

# Part C — "Choose the architecture" scenario questions

Use the same order for each: requirements → numbers → options table → decision → architecture diagram → request flow → risks → product lens → say it in 2 minutes.

## Q17. Choose the architecture: a bank's digital customer onboarding (KYC) platform.
`★★★ Must-know` · `Asked ~55/100 (est.)` · `India: GCC · Service · AI-consult` · `Also: Dubai · EU`

**What the interviewer is testing:** Can you balance speed, regulation and vendor integrations? Can you pick a style per part, not one style for everything?

**Requirements:**

| Type | Requirement |
|---|---|
| Flows | Apply online, upload PAN and address proof, eKYC via a licensed provider, video KYC, account opening in core banking |
| Scale | 30,000 applications/day normal, 5× on campaign days |
| Team | 4 teams, about 25 engineers |
| Rules | Full audit trail, data stored in India (RBI, DPDP), human review for risky cases |
| Deadline | First release in 6 months |

**Numbers:**
1. 30,000/day ÷ 100,000 s ≈ 0.3 applications/s average. Campaign peak 5× ≈ 1.5/s. Each application has ~20 API calls, so ~30 API requests/s at peak. This is small.
2. Documents: 3 files × 1 MB × 30,000 = ~90 GB/day. They go straight to S3, never through the API.
3. Vendor calls are the slow part: eKYC and PAN checks take 1–5 s and sometimes fail.

**Options:**

| Option | Fit | Cost / risk | Time-to-market |
|---|---|---|---|
| A. Microservices for every step | Clear team split | High ops cost; 4 teams for ~10 services | Slow |
| B. Layered monolith | Fast to start | Vendor failures and audit logic tangled in | Fast |
| C. Modular monolith (hexagonal) + vendor gateway service + serverless document pipeline + events | Rules clean, vendors isolated, spikes absorbed | Medium | Fast enough |

How to read it: the load is small, so scale does not force microservices. The real risks are vendors, audit and change. Option C isolates exactly those.

**Decision: Option C.**
1. **Onboarding core:** a modular monolith with hexagonal modules (application, KYC decision, review, account opening). Rules are pure and fully audited.
2. **Vendor gateway service:** a separate small service for eKYC, PAN and video KYC vendors. It has its own retries, circuit breakers and secrets. Vendors change often, so it releases on its own.
3. **Document pipeline:** S3 upload → EventBridge → SQS → Lambda for OCR and checks. It absorbs campaign spikes.
4. **Orchestration:** an orchestrated saga (a state machine in the core) tracks each application step. Every step change is an event for the audit log.
5. **Events out:** `AccountOpened` goes through an outbox to the broker. CRM, welcome SMS and analytics subscribe.

```mermaid
flowchart TD
  APP["Mobile and web app"] --> GW["API gateway: auth, rate limit"]
  GW --> CORE["Onboarding core: modular monolith, hexagonal"]
  CORE --> DB[("Postgres: applications, audit, outbox")]
  APP -->|"presigned upload"| S3["S3: KYC documents, India region"]
  S3 --> PIPE["EventBridge, SQS, Lambda: OCR and checks"]
  PIPE --> CORE
  CORE --> VG["Vendor gateway service: eKYC, PAN, video KYC"]
  CORE --> RQ["Review queue: human checker"]
  DB -->|"outbox relay"| MQ["Broker"]
  MQ --> CBS["Core banking adapter: open account"]
  MQ --> CRM["CRM and SMS consumers"]
```

```mermaid
sequenceDiagram
  participant A as App
  participant C as Onboarding core
  participant V as Vendor gateway
  participant P as Doc pipeline
  participant B as Broker
  A->>C: 1. submit application
  A->>P: 2. upload PAN to S3 with presigned URL
  P-->>C: 3. OCR result, name and PAN number
  C->>V: 4. verify PAN, timeout 5 s, retry twice
  V-->>C: 5. PAN valid, name match 92 percent
  C->>C: 6. rules pass, state KYC_DONE, audit row
  C->>B: 7. outbox publishes KycCompleted
  B-->>A: 8. push notification, account opening started
```

Steps:
1. The app submits the form to the core.
2. The app uploads documents directly to S3 with a short-lived URL.
3. The pipeline runs OCR and sends results to the core.
4. The core calls the vendor gateway with a timeout and limited retries.
5. The vendor answers with a match score.
6. Rules decide. Low scores go to the human review queue. Every step writes an audit row.
7. The outbox publishes the event.
8. Downstream services open the account and notify the customer.

**Risks:**

| Risk | Impact | Mitigation |
|---|---|---|
| Vendor outage | Applications stuck | Circuit breaker, fallback vendor, resume from saved state |
| Duplicate account opening | Two accounts for one customer | Idempotency key per application, outbox |
| Data leaves India | Regulatory breach | India region only, no PII in logs, masked fields |
| Campaign spike | Slow uploads | S3 direct upload, SQS buffer, Lambda concurrency limits |
| Review backlog | Slow approvals | Queue metrics, SLA alerts, auto-approve low-risk cases |

How to read it: most risks are about vendors and regulation, not scale. That is why the design spends its complexity there.

**Product & business lens:**
- **Product feature:** account opening in minutes instead of days.
- **Business result:** higher completion rate (fewer drop-offs), lower cost per account, clean audits.
- **Cost of getting it wrong:** stuck applications during a campaign, duplicate accounts, or a regulatory finding.

> **Say it in 2 minutes:** "The load is small — about 1.5 applications a second at peak — so scale does not force microservices. The real risks are flaky vendors, audit and frequent rule changes. I build the onboarding core as a modular monolith with hexagonal modules, so rules are pure and every state change is audited. Vendors sit behind a separate vendor gateway service with its own breakers, retries and secrets, because they change and fail often. Documents go straight to S3 in the India region, and an EventBridge-SQS-Lambda pipeline does OCR and absorbs campaign spikes. An orchestrated saga tracks each application, and an outbox publishes events to core banking, CRM and SMS. Main risks are vendor outages and duplicate accounts, handled with breakers, saved state and idempotency keys. If a team later needs separate releases, the module boundaries let me extract a service quickly. This matches the BFSI work I know from Alkami's financial institution customers."

## Q18. Choose the architecture: a food delivery startup in two cities.
`★★★ Must-know` · `Asked ~50/100 (est.)` · `India: Mid-product · Service` · `Also: Dubai`

**What the interviewer is testing:** Do you resist over-engineering for a startup, but still plan for the hot parts (live tracking, payments) and growth?

**Requirements:**

| Type | Requirement |
|---|---|
| Flows | Browse restaurants, order, pay, assign rider, live tracking, ratings |
| Scale | 5,000 orders/day now; 100,000/day in 18 months; dinner peak 4× |
| Team | 8 engineers, 1 team |
| Deadline | Launch in 4 months |
| Special | Rider app sends GPS every 5 s |

**Numbers:**
1. Orders now: 5,000/day, dinner peak ≈ 4× average. Average 0.06/s, peak ~0.25/s. Tiny.
2. Orders later: 100,000/day → peak ~5/s. Still small for one database.
3. Rider GPS: 500 active riders × 1 update / 5 s = 100 writes/s now. Later 5,000 riders → 1,000 writes/s. This is the hot path.
4. Tracking viewers: each active order has one customer watching. WebSocket or SSE connections ≈ active orders.

**Options:**

| Option | Fit | Cost / risk | Time-to-market |
|---|---|---|---|
| A. Microservices from day one | Ready for scale | 8 people run 8+ services, slow | Too slow |
| B. One layered monolith for everything | Fastest | GPS writes and WebSockets load the main app and DB | Fast |
| C. Modular monolith + separate small tracking service + serverless jobs | Core simple, hot path isolated | Low | Fast |

How to read it: only the GPS and tracking path has a different load shape. So only that part is separated.

**Decision: Option C.**
1. **Core modular monolith (Node.js, Postgres):** catalog, cart, order, payment, rider assignment as modules. Order has a state machine: placed → accepted → picked → delivered.
2. **Tracking service:** separate, because it scales by connections and GPS writes. Rider GPS goes to Redis GEO. Customers get updates over WebSocket or SSE.
3. **Events:** `OrderPlaced`, `OrderPicked` go through an outbox to a queue (BullMQ on Redis at first). SMS and push notifications are consumers.
4. **Serverless:** image resizing for menus and nightly payout reports on Lambda.
5. **Growth path:** at ~3 teams, extract payment and order services first, using the existing module boundaries.

```mermaid
flowchart TD
  CA["Customer app"] --> GW["API gateway"]
  RA["Rider app"] --> TR["Tracking service: GPS in, live updates out"]
  GW --> CORE["Core modular monolith: catalog, order, payment, assignment"]
  CORE --> PG[("Postgres plus outbox")]
  TR --> RG[("Redis GEO: latest rider positions")]
  CORE -->|"nearest free riders"| RG
  PG -->|"outbox relay"| Q["BullMQ queue"]
  Q --> NT["Notification workers: SMS, push"]
  CA -->|"WebSocket or SSE"| TR
  S3["S3 menu images"] --> LM["Lambda: resize images"]
```

```mermaid
sequenceDiagram
  participant C as Customer app
  participant O as Core order module
  participant T as Tracking service
  participant R as Rider app
  C->>O: 1. place order and pay
  O->>T: 2. find nearest free riders from Redis GEO
  O-->>R: 3. offer order to rider
  R->>T: 4. GPS every 5 s
  T-->>C: 5. live position over WebSocket
  R->>O: 6. mark delivered
  O-->>C: 7. delivered, rate your order
```

Steps:
1. The customer orders and pays through the core.
2. The core asks Redis GEO for the nearest free riders.
3. The best rider gets the offer.
4. The rider app sends GPS every 5 seconds to the tracking service only.
5. The tracking service pushes positions to the customer. The core is not touched.
6. The rider marks the order delivered in the core.
7. The customer gets the final update.

**Risks:**

| Risk | Impact | Mitigation |
|---|---|---|
| Dinner spike | Slow ordering | Autoscale core pods, cache menus at CDN |
| Tracking service down | No live map | Core still works; show last known status |
| Double payment on retry | Refund cost, angry users | Idempotency key per order |
| Monolith grows tangled | Slower releases | Module import rules from day one |

**Product & business lens:**
- **Product feature:** live rider tracking and accurate delivery times.
- **Business result:** launch in 4 months with low burn. Live tracking cuts "where is my order" support calls.
- **Cost of getting it wrong:** microservices on day one delay launch. A shared monolith for GPS makes ordering slow at dinner time.

> **Say it in 2 minutes:** "With 8 engineers and about 5,000 orders a day, ordering load is tiny, so I start with a modular monolith in Node.js and Postgres: catalog, order, payment and assignment as strict modules, with an order state machine. The one part with a different load shape is rider GPS — 100 writes a second now and about 1,000 later — plus live tracking connections. So I put that in a small tracking service with Redis GEO and WebSockets. Side effects like SMS and push go through an outbox into BullMQ workers, and image resizing runs on Lambda. Payments use idempotency keys. When we reach about three teams, I extract order and payment services along the existing module lines. This keeps launch fast and still gives a clear path to scale."

## Q19. Choose the architecture: a GCC modernising a legacy .NET or Java monolith.
`★★★ Must-know` · `Asked ~52/100 (est.)` · `India: GCC · Service` · `Also: Dubai · EU · US`

**What the interviewer is testing:** Can you plan a low-risk, phased migration with clear value each quarter? Do you handle data, legacy integration and people, not just boxes?

**Requirements:**

| Type | Requirement |
|---|---|
| Today | 15-year-old Java EE (or .NET) monolith, Oracle database, quarterly releases |
| Team | 60 engineers in 8 teams |
| Goal | Weekly releases per team, move to cloud, add digital channels and AI features |
| Constraint | No big-bang cut-over; the core ledger must stay stable |
| Timeline | 18–24 months, value every quarter |

**Numbers:**
1. 8 teams on one quarterly release means each team ships about 4 times a year. Goal: about 50 times a year each.
2. The database has ~2,000 tables. Moving all at once is not realistic. Move per bounded context.
3. Typical extraction pace: one bounded context every 1–2 quarters per team pair. This is a planning assumption, not a promise.

**Options:**

| Option | Fit | Cost / risk | Value timing |
|---|---|---|---|
| A. Big-bang rewrite | Clean new system | Very high risk, moving target | Value only at the end |
| B. Lift-and-shift to cloud only | Quick cloud move | Same quarterly releases | Little real change |
| C. Strangler fig to microservices on Kubernetes, with events | Phased, measurable | Medium, needs platform first | Value each quarter |

How to read it: only option C changes the release speed and keeps risk low. Option B can be step 0 of option C.

**Decision: Option C, in phases.**
1. **Phase 0 — platform:** EKS (or AKS), CI/CD templates, observability, an API gateway in front of the monolith with no behaviour change.
2. **Phase 1 — easy, high-value slices:** notifications and customer profile. Each gets an anti-corruption layer to the legacy model.
3. **Data:** CDC (Change Data Capture) from Oracle with a tool like Debezium streams changes into Kafka. New services build their own data from these events during the transition.
4. **Phase 2 — channels and AI:** new mobile features and AI assistants call new services through a BFF, not the monolith.
5. **Phase 3 — harder domains:** payments, then lending. The core ledger stays in the monolith longest, behind a clean API.
6. **People:** each team owns one extracted context end to end. A small platform team owns the golden path.

```mermaid
flowchart TD
  CH["Web, mobile, AI assistant"] --> GW["API gateway: route by path"]
  GW -->|"new paths"| BFF["BFF"]
  BFF --> NS["Notification service"]
  BFF --> PS["Profile service"]
  GW -->|"old paths"| MONO["Legacy Java or .NET monolith"]
  MONO --> ORA[("Oracle DB")]
  ORA -->|"CDC with Debezium"| K["Kafka"]
  K --> NS
  K --> PS
  ACL["Anti-corruption layer"] -.-> MONO
  PLAT["Platform: EKS, CI/CD, tracing"] -.-> NS
```

```mermaid
sequenceDiagram
  participant U as Mobile app
  participant G as Gateway
  participant P as Profile service
  participant M as Monolith
  participant K as Kafka
  M->>K: 1. CDC streams customer row changes
  K->>P: 2. profile service updates its own copy
  U->>G: 3. GET /profile
  G->>P: 4. new path routed to profile service
  P-->>U: 5. profile from its own DB
  U->>G: 6. GET /ledger/statement
  G->>M: 7. old path still goes to the monolith
```

Steps:
1. Changes in Oracle stream out through CDC. The monolith code does not change.
2. The new profile service keeps its own copy of the data.
3. The app asks for the profile.
4. The gateway routes this path to the new service.
5. The answer comes from the new service's own database.
6. The app asks for a ledger statement.
7. That path still goes to the monolith. Both live side by side.

**Risks:**

| Risk | Impact | Mitigation |
|---|---|---|
| Dual writes during transition | Data mismatch | One writer per table at a time; reconcile jobs |
| Distributed monolith | Slow releases again | Boundaries by bounded context, contract tests |
| Platform not ready | Every team builds its own | Phase 0 before any extraction |
| Skills gap | Slow progress | Pair legacy experts with cloud engineers |
| Stakeholders lose patience | Program cut | Visible value every quarter: faster releases, new channel features |

**Product & business lens:**
- **Product feature:** new digital and AI features every few weeks instead of every quarter.
- **Business result:** faster time-to-market and lower risk per release. Cloud cost and licence savings over time.
- **Cost of getting it wrong:** a two-year rewrite that never goes live, or a distributed monolith that is slower than before.

> **Say it in 2 minutes:** "A big-bang rewrite of a 15-year-old system is too risky, so I use the strangler fig pattern in phases. Phase zero is the platform: Kubernetes, CI/CD templates, tracing, and an API gateway in front of the monolith with no behaviour change. Then I extract low-risk, high-value contexts first — notifications and customer profile — each with an anti-corruption layer. Data flows out of Oracle with CDC into Kafka, so new services build their own copies without changing legacy code. New mobile and AI features call new services through a BFF. Payments and lending come later, and the core ledger stays in the monolith longest behind a clean API. Each team owns one context end to end, and every quarter shows a measurable win, like more releases per team. In my project at Cvent I led the first production migration to React.js, and I would run this backend migration with the same step-by-step approach."

---

# Grill drills

### Grill: Monolith or microservices for a new client

1. **Q:** "The client wants microservices. Do you agree?" **A:** Not before I see the team size and load. With one or two teams and moderate load, a modular monolith is cheaper and faster. I would show the cost table — about $208 vs $840 a month in my estimate — and the extra on-call load.
2. **Q:** "How do you keep the option to split later?" **A:** Strict modules with their own tables and public APIs, enforced by an import lint rule. Each module is already a future service. When one module needs separate scaling or a separate team, I swap its in-process API for an HTTP client with the same shape.
3. **Q:** "What exact signal tells you to extract the first service?" **A:** A measured pain, such as one module needing 10× more pods, or a team blocked by the shared release every week. A compliance boundary, like card data under PCI DSS, is also a clear signal. I write the reason in an ADR so the decision is traceable.

### Grill: Design patterns in your Node.js code

1. **Q:** "Show me a Singleton in Node." **A:** A module that exports `new pg.Pool()` is a Singleton, because Node caches modules after the first import. For async creation I cache the promise with `??=`, so two early callers share one instance. It is one per process, so 8 pods have 8 pools.
2. **Q:** "Why not use the Singleton everywhere?" **A:** It is global state. Tests share it and leak into each other, and dependencies are hidden. I create it once in the composition root and pass it in, so tests can pass a fake.
3. **Q:** "Adapter or Decorator for adding retries to a vendor SDK?" **A:** A Decorator, because the interface stays the same and I only add behaviour. The Adapter is the separate wrapper that turns the vendor's odd API into my `pay(order)` shape. In practice I use both: Adapter first, then `withRetry` on top.

### Grill: Event-driven and serverless under load

1. **Q:** "Your SMS provider allows 10 per second but approvals peak at 20 per second. What happens?" **A:** The queue absorbs the gap. In a 5-minute spike the backlog grows by about 3,000 messages and drains in about 5 minutes afterwards. No approval fails, and SMS is only a little late.
2. **Q:** "The consumer gets the same event twice. Now what?" **A:** Delivery is at-least-once, so the consumer must be idempotent. I record each event id in a processed table, or use a unique constraint, so the second copy does nothing. For money, the idempotency key lives in the same transaction as the change.
3. **Q:** "Would you run this consumer on Lambda at 100M events a month?" **A:** I would do the maths first. At steady 100M per month my estimate was about $287 for Lambda vs about $175 for containers, so containers may be cheaper. For spiky or low traffic, Lambda with SQS and partial batch failures is simpler and cheaper.

---

## Cheat sheet

```mermaid
flowchart LR
  T{"Many teams and different scaling?"} -->|"no"| MM["Modular monolith"]
  T -->|"yes"| MS["Microservices"]
  MM --> EV["Add events for side effects"]
  MS --> EV
  EV --> SL["Serverless for spiky edges"]
```

**10 facts to remember:**
1. Style = answers to four questions: inside one app, how many deployables, how parts talk, who runs servers ([C1](#C1)).
2. Layered: controller → service → repository; rules never touch `req`, `res` or SQL ([C2](#C2)).
3. Modular monolith = microservice boundaries without network cost; costs about the same as a monolith ([C3](#C3)).
4. Before microservices: CI/CD, tracing, clear ownership, contract tests ([C4](#C4)).
5. Pub/sub = every subscriber gets a copy; queue = one worker per message ([C5](#C5)).
6. Lambda concurrency = requests/s × duration; 15-minute limit; cheap when spiky, costly when steady ([C6](#C6)).
7. Hexagonal dependency rule: imports point inward; core owns ports, adapters implement them ([C7](#C7)).
8. CQRS splits reads and writes; cells limit blast radius to one slice of users ([C8](#C8)).
9. SOLID: one reason to change, extend by adding, safe subtypes, small shapes, pass dependencies in ([C9](#C9)).
10. Node homes of patterns: module cache = Singleton, middleware = Chain, EventEmitter = Observer, HOC = Decorator ([C10](#C10)).

**Top 5 questions:** [Q1](#Q1) monolith vs microservices · [Q2](#Q2) SOLID · [Q3](#Q3) patterns you used · [Q4](#Q4) service boundaries · [Q5](#Q5) event-driven.

## Revision ladder

| Day | Read again | Practise aloud |
|---|---|---|
| Day 1 | C1, C3, C4, C9 | Q1, Q2, Q3 |
| Day 3 | C5, C6, C7, C10 | Q4, Q5, Q6, Q7, Q8 |
| Day 7 | C2, C8, C11, Draw from memory | Q9, Q17, Q18, Q19 and the three grill drills |

How to use it: on each day, first answer the questions aloud without looking. Then read the concepts to fix the gaps.
