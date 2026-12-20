# 03 — TCS, Wipro, Infosys, Mid-Size & GCC Interview Playbook (2025–2027)

> **Tracking:** `Version: v2027.1.8 | Year: 2027 (#Year-2027) | Last-Read: Unread | Status: [ ] Unread`
> **Tags:** `#2027-Plan` `#TCS` `#Wipro` `#Infosys` `#Nagarro` `#Persistent` `#LTIMindtree` `#GCC` `#SolutionsArchitect` | **Status:** `[ ] Mastered`

Google-verified 2025–2026 interview patterns for **10–14 YOE Technical Architect / Lead Full Stack & AI** roles across:
- **Large IT Services:** TCS, Wipro, Infosys, Cognizant, Accenture, Deloitte
- **Mid-Size Digital Engineering:** Nagarro, Persistent Systems, LTIMindtree, Coforge
- **India GCCs:** JPMorgan Chase, Visa, Walmart Global Tech, Target, American Express, Optum

---

## 1. How These 3 Loops Differ from Product Startups

| Track | What Decides Offer vs Reject | Must-Know Differentiator |
|---|---|---|
| **TCS / Wipro / Infosys (Tech Architect)** | **RFP Solutioning + AWS FinOps + Migration + Client Governance** | Pitching realistic phased roadmaps (Strangler Fig), 3-tier AWS VPC security, OAuth2 token rotation, Bedrock/RAG PII privacy |
| **Mid-Size (Nagarro / Persistent / LTIMindtree / Coforge)** | **Deep JS/React/Node Core + Hands-on Polyfills + Pragmatic GenAI** | Custom Redux/Zustand store, `promisePool`, `debounce`/`throttle`, `stream.pipeline` 5 GB CSV, Heap Leak debugging, RAG Hybrid + RBAC |
| **GCCs (JPMorgan / Visa / Walmart / Target)** | **High-Throughput Resilience + Security + Staff+ Cross-Team Leadership** | Idempotent payments, flash-sale inventory locks, XSS/CSRF/Prototype Pollution, OpenTelemetry, CAP (`CP` ledger vs `AP` catalog) |

---

## 2. AWS 3-Tier Secure VPC Architecture (`★★★` TCS / Wipro / Infosys / GCC)
**Why this is asked:** Architects at service firms and banking GCCs must draw secure subnet boundaries from memory—never putting Node APIs or Postgres in public subnets!

```mermaid
flowchart TB
  User["Browser / Mobile App"] --> CF["CloudFront + WAF + S3 (React MFE Bundles via OAC)"]
  CF --> ALB["Public Subnets (Multi-AZ): ALB + NAT Gateway"]
  ALB --> App["Private App Subnets: EKS / ECS Node.js + AI Gateway (Security Group: Only ALB)"]
  App --> VPCE["VPC Endpoints (S3, ECR, Bedrock — Free Private Backbone)"]
  App --> DB["Isolated DB Subnets (No Internet Route): RDS Postgres + PgBouncer + ElastiCache Redis"]
```

- **Security Groups vs NACLs (`★★☆`):** Security Groups are **stateful** (allow inbound `443`, outbound response automatically allowed) at instance/ENI level; NACLs are **stateless** subnet-level allow/deny rules (useful for blocking abusive IP CIDRs at subnet edge).

---

## 3. OAuth2 / OIDC + JWT Rotation & Revocation (`★★★` TCS / Infosys / Banking GCC)
**What Question Can Be Asked Like That:** *"JWTs are stateless, so if a user logs out or their laptop is stolen, how do you immediately invalidate their token across 10 Node.js microservices?"*

```mermaid
flowchart LR
  Login["Login (OIDC)"] --> Issue["Issue Short-Lived Access JWT (10m) + Rotating Refresh Token (HttpOnly Cookie)"]
  API["API Request"] --> Verify["Verify JWT Signature + Check Redis Revocation Set (Only for Revoked jti)"]
  Refresh["POST /auth/refresh"] --> Rotate["Rotate Refresh Token in Redis (Reuse Detection -> Revoke Family!)"]
```

- **Answer:** Keep Access JWTs very short-lived (**5–15 min**). Store the Refresh Token in an **`HttpOnly; Secure; SameSite=Strict`** cookie backed by Redis (`session_id` / token family). On logout or suspicious reuse, delete the refresh family in Redis and add the access token's `jti` to a short-TTL Redis blocklist (expiring in 15 min!).

---

## 4. Real-World TCS / Wipro / Infosys Client RFP & Delivery Scenarios

### Scenario A: Client Wants Real-Time React Updates, Legacy Backend Only Supports Batch (`★★★`)
**Prompt:** *"You are pitching a modernization proposal. The bank's mainframe/legacy backend only runs hourly batch jobs, but the client demands real-time dashboard updates in React. How do you pitch an architecture?"*
- **Staff Architect Answer (2-Phase Roadmap):**
  1. **Phase 1 (Immediate — Zero Mainframe Rewrite):** Introduce a **CDC (Change Data Capture) / Debezium** or scheduled delta poller writing changes into Postgres/Redis -> Node.js gateway pushes updates to React via **SSE (Server-Sent Events)**, while marking UI timestamps honestly (`"Synced 30s ago"`).
  2. **Phase 2 (Strangler Fig):** Front high-priority customer flows with an API Gateway + new event-driven Node.js microservices publishing to RabbitMQ/Kafka, retiring legacy batch endpoints module by module.

### Scenario B: Prototype Pollution & Browser Security (`★★★` GCCs: Visa / JPMorgan / Walmart)
**What Question Can Be Asked Like That:** *"How can a malicious JSON payload `{ "__proto__": { "isAdmin": true } }` compromise a Node.js `deepMerge`, and how do you stop it?"*
- **Answer:** Merging untrusted JSON keys blindly mutates `Object.prototype.isAdmin = true` for **all objects in the Node process**!
  - **Fix:** Explicitly block `__proto__`, `constructor`, and `prototype` in merge utilities (`Object.prototype.hasOwnProperty`), validate all inputs with **Zod** (`z.object(...)` strips unknown keys), and use `Map` or `Object.create(null)` for dynamic dictionaries.
  - Also enforce **Clickjacking protection** (`CSP: frame-ancestors 'none'` / `X-Frame-Options: DENY`), strict **CSP** (no `unsafe-inline`), and **`HttpOnly` cookies** against XSS token theft.

### Scenario C: Node.js Memory Leak & Horizontal Session Sharing (`★★★` Nagarro / Persistent / LTIMindtree)
- **Horizontal Scaling:** Never store user sessions in local Express `memory-store` behind a load balancer—use stateless JWTs or a shared **Redis session store** (`connect-redis`) so any pod can serve any request without sticky-session bottlenecks.
- **Heap Diagnostics:** Capture heap snapshots (`node --heapsnapshot-signal=SIGUSR2` or Chrome DevTools Inspector / `clinic.js`), compare retained sizes over 3 traffic bursts, and watch for growing `Map`/`Array` caches without TTL/LRU bounds or unremoved `EventEmitter` listeners.

### Scenario D: Technical Debt vs Client Velocity & Offshore-Onsite Governance (`★★★`)
- **How to answer like a Principal Architect:**
  - Never argue for refactoring in abstract *"clean code"* terms to a VP/client. Tie technical debt directly to **business cost & risk** (*"Unbounded DB connections caused 2 P1 outages last quarter; a 3-day PgBouncer + index sprint cuts incident risk 80% and speeds up new feature QA by 25%"*).
  - Enforce governance across distributed teams via **1-page RFCs**, automated CI gates (`ESLint`, `tsc`, `Jest`, `Trivy`), `CLAUDE.md`/Copilot spec standards, and **expand-and-contract** backward-compatible DB migrations.
