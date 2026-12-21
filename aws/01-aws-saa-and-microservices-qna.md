# AWS Architecture for Lead/Architect Interviews

> **Tracking:** `Version: v2.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`

**Why this chapter matters:** Indian service firms (TCS, Infosys, Wipro), GCCs and AI consultancies expect a lead or architect to draw a secure AWS setup from memory, pick services with reasons, and talk cost. Dubai, EU and US loops ask the same, plus DR and compliance.

**Read first (must-know):** C1–C10 · all ★★★ questions · **Skip if short on time:** Q22–Q25 · Microservices patterns: [Microservices](../staff-architect-forge/04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md) · Databases: [Databases & Caching](../staff-architect-forge/03-month2-lld-react-python-db/05-db-mongo-postgres-coding-drills.md) · Pods, probes, scaling: [Docker & Kubernetes](02-kubernetes-eks-ephemeral-envs.md)

AWS prices and limits change often. Numbers here are *(as of Dec 2026)* — say "roughly" in the interview.

---

# Part A — Concepts in plain English

## C1. 3-tier VPC: subnets, NAT, endpoints, security groups `★★★ Must-know`

> **Think first:** a bank wants Postgres unreachable from the internet, yet app pods must call a partner KYC API. How do you wire the network?

- **What it is:** a **VPC** (Virtual Private Cloud) is your own private network inside AWS. You split it into **public subnets** (can reach the internet directly) and **private subnets** (cannot), spread over 2–3 **AZs** (Availability Zones — separate data centres).
- **Why we need it:** your API servers and database should never be open to the internet. Only the load balancer should face the public.
- **Picture it:** a bank branch. The public hall has the enquiry counter (load balancer). Cashiers sit behind glass (app subnet). The locker room (DB subnet) has no door to the street at all.

```mermaid
flowchart TD
  U["Browser or mobile app"] --> CF["CloudFront + WAF, S3 React bundles via OAC"]
  CF --> ALB["Public subnets, 3 AZs: ALB and NAT Gateway"]
  subgraph VPC["VPC"]
    ALB --> APP["Private app subnets: Node.js on EKS or ECS + AI gateway"]
    APP --> EP["VPC endpoints: S3, ECR, Bedrock, Secrets Manager"]
    APP --> DB["Isolated DB subnets: RDS Postgres, PgBouncer, Redis"]
  end
```

- **NAT Gateway:** lets private servers call out (a partner API) but nobody can call in. Keep one per AZ, or one AZ failure breaks outbound calls for all.
- **VPC endpoints:** keep AWS-service traffic off the NAT. **Gateway endpoints** (S3, DynamoDB) are free. **Interface endpoints** (PrivateLink — ECR, Secrets Manager, Bedrock…) cost per hour and per GB.
- **Security group (SG):** stateful — allow inbound 443 and the response goes out automatically; sits on each server's network card; allow rules only; can say "allow 5432 from app-SG". **NACL:** stateless, subnet level, allow **and** deny, rules checked in number order — handy to block abusive IP ranges at the subnet edge.
- **Example:** lending app — ALB-SG allows 443 from internet; app-SG allows 3000 only from ALB-SG; DB-SG allows 5432 only from app-SG. Three rules, no IP lists. **From my projects:** this is the first diagram I draw in AWS rounds — straight from my AWS SAA-C03 preparation.

> **Real interview moment:** service-company and GCC architect rounds often say "draw a secure 3-tier on AWS" on a whiteboard. The usual next question: "Where is the NAT, why one per AZ, and how do private pods pull images without NAT cost?"

> **Quick check:**
> 1. Which two things sit in the public subnets of a 3-tier VPC?
> 2. True or false: a security group can deny one abusive IP — why?
> 3. Private pods pull 500 MB images from ECR through NAT every day. Cheaper path?

> **Answers:** 1. The ALB and the NAT Gateways. 2. False — SGs are allow-only; use a NACL or WAF. 3. VPC endpoints: interface for ECR, free gateway endpoint for S3 (image layers).

## C2. IAM: users, roles, policies, STS `★★★ Must-know`

> **Think first:** your GitHub Actions pipeline deploys into the bank's AWS account. Where should the AWS keys live?

- **What it is:** **IAM** (Identity and Access Management) decides who can do what. A **policy** is JSON listing allowed or denied actions. A **role** has policies but no password — a trusted caller "assumes" it and gets temporary keys from **STS** (Security Token Service).
- **Why we need it:** long-lived access keys leak (GitHub, laptops). Role keys expire on their own.
- **Picture it:** a hotel key card. Reception (STS) checks who you are and gives a card that opens only your floor and stops working at checkout.

```mermaid
flowchart TD
  P["Pod, Lambda, EC2 or CI job"] --> A["sts:AssumeRole"]
  A --> T{"Trust policy: caller allowed?"}
  T -->|yes| C["Temporary keys, 1 hour default"]
  C --> E{"Any explicit deny? Any allow?"}
  E --> R["Only s3:GetObject on tenant-a prefix"]
```

- **Rule order:** explicit **deny** wins → then you need an **allow** → else denied. **SCPs** (Service Control Policies, org level) and **permission boundaries** cap what any policy can give.
- **Least privilege:** start from zero; exact actions on exact ARNs; conditions (tags, `aws:SourceVpce`); IAM Access Analyzer to find unused rights.
- **Cross-account:** account B's role trusts account A; A calls `AssumeRole`. For vendors, add an **external ID** (stops the "confused deputy" problem).
- **Real use case:** GitHub Actions deploys through OIDC federation into a deploy role — no AWS keys stored in GitHub.

> **Spot the bug:** this policy is attached to the RAG ingestion pod's role. What is wrong?
```json
{
  "Effect": "Allow",
  "Action": "s3:*",
  "Resource": "*"
}
```
> **Answers:** far too wide — every S3 action (including delete) on every bucket in the account. Fix: exact actions (`s3:GetObject`) on the exact ARN (`arn:aws:s3:::rag-docs/tenant-a/*`), plus conditions; Access Analyzer finds unused rights.

> **Quick check:**
> 1. What does STS give a caller that assumes a role?
> 2. True or false: an explicit Allow beats an explicit Deny — why?
> 3. A vendor's AWS account must read one bucket in yours. What two things do you set up?

> **Answers:** 1. Temporary keys (1 hour by default). 2. False — explicit deny always wins. 3. A role in your account that trusts the vendor's account, plus an external ID (stops confused deputy).

## C3. Compute: EC2 vs ECS/Fargate vs EKS vs Lambda `★★★ Must-know`

> **Think first:** a KYC upload triggers a 2-minute parse job a few hundred times a day. Lambda, Fargate or EKS?

- **What it is:** four ways to run code — from "you manage the server" to "you only give a function".
- **Why we need it:** a wrong pick wastes money (idle servers) or team time (running Kubernetes for three services).
- **Picture it:** own car (EC2), car with a driver (Fargate), your own taxi fleet (EKS), Ola per ride (Lambda).

```mermaid
flowchart TD
  S{"Short, spiky, event-driven, under 15 min?"} -->|yes| L["Lambda"]
  S -->|no| K{"Many services, K8s skills, namespace isolation?"}
  K -->|yes| E["EKS"]
  K -->|no| F["ECS on Fargate"]
  F -.-> X["EC2 only for GPUs, licences, legacy"]
```

| Option | Pick when | Watch out |
|---|---|---|
| EC2 | Full OS control, GPUs, legacy | You patch and scale (Auto Scaling Group) |
| ECS + Fargate | Standard container Node APIs | Less flexible for operators, tenant namespaces |
| EKS | Multi-tenant isolation, operators, ephemeral envs | Ops effort; needs Karpenter, NetworkPolicy discipline |
| Lambda | Bursty events: S3 upload → SQS → chunk/embed | 15 min max, cold starts, Postgres connections |

- **Real use case:** bank onboarding — Lambda for S3-upload triggers, Fargate for the core API, EKS once a platform team runs 40+ services. **From my projects:** this is exactly what you built — Alkami SDK K8s ephemeral environments, used daily by 3,000+ FI customers. Per-customer environments need namespace-level isolation, which is the "pick EKS" branch.

> **Quick check:**
> 1. What is Lambda's maximum run time?
> 2. True or false: a team with three Node APIs should start on EKS — why?
> 3. You need isolated per-customer environments for 3,000+ FIs. Which option?

> **Answers:** 1. 15 minutes. 2. False — ECS on Fargate is simpler; EKS pays off with many services, K8s skills and namespace isolation. 3. EKS — namespace-level isolation per environment.

## C4. ALB vs NLB vs API Gateway vs CloudFront `★★★ Must-know`

> **Think first:** a partner bank wants one fixed IP to whitelist and a private connection to your API. Which front door?

- **What it is:** four "front doors". **ALB** = Layer 7 (HTTP) load balancer. **NLB** = Layer 4 (TCP/UDP) load balancer. **API Gateway** = managed API front with auth, throttling, keys. **CloudFront** = CDN (Content Delivery Network) caching near users.
- **Why we need it:** each solves a different job — routing, raw speed, API management, global speed.
- **Picture it:** CloudFront is the kirana stock near your house; API Gateway is the society gate with a register; ALB is the receptionist sending you to the right department; NLB is a FASTag lane.

```mermaid
flowchart TD
  U["Users"] --> CF["CloudFront: edge cache + WAF"]
  CF --> S3["S3: React bundle via OAC"]
  CF --> AG["API Gateway: keys, JWT, throttling"] --> LM["Lambda"]
  CF --> ALB["ALB: host and path routing"] --> SV["Services on ECS or EKS"]
  P["Partner bank via PrivateLink"] --> NLB["NLB: TCP, static IP"] --> SV
```

| Front door | Best for | Watch out |
|---|---|---|
| ALB | Wildcard host (`*.sandbox.example.com`), path, WebSocket, gRPC, SSE | No static IP |
| NLB | Low-latency TCP/UDP, static IPs, PrivateLink for banks | No HTTP routing |
| API Gateway | API keys, per-tenant usage plans, JWT/Cognito authorizers | Costly at sustained high RPS, ~29 s timeout |
| CloudFront | Global caching, static sites, WAF at edge | Cache keys, invalidation |

- **Real use case:** React/MFE bundles in a private S3 bucket behind CloudFront with **OAC** (Origin Access Control — only CloudFront can read the bucket), so Node pods never serve static files; `/api/*` goes to the ALB.

> **Fun fact:** Amazon SQS was AWS's first public infrastructure service (beta in Nov 2004) — older than both S3 and EC2, which launched in 2006.

> **Quick check:**
> 1. Which front door works at Layer 4 and which at Layer 7?
> 2. True or false: API Gateway is the cheapest choice at sustained high RPS — why?
> 3. React bundles must load fast worldwide while the S3 bucket stays private. How?

> **Answers:** 1. NLB is Layer 4; ALB is Layer 7. 2. False — it gets costly at sustained high RPS (and has a ~29 s timeout). 3. CloudFront in front of S3 with OAC.

## C5. RDS vs Aurora vs DynamoDB `★★★ Must-know`

> **Think first:** the core ledger needs joins and transactions; sessions need millions of fast key lookups. One database for both?

- **What it is:** **RDS** = managed Postgres/MySQL. **Aurora** = AWS's Postgres/MySQL-compatible engine on shared, distributed storage. **DynamoDB** = serverless key-value NoSQL database.
- **Why we need it:** relational for transactions and joins (ledger); key-value for huge scale on known lookups (sessions, carts).
- **Picture it:** RDS is your ledger book; Aurora is the same ledger auto-copied 6 times across 3 branches; DynamoDB is a giant locker room — instant if you know the locker number, painful if you search by colour.

```mermaid
flowchart TD
  Q{"Need SQL joins and transactions?"} -->|yes| R{"Need fast failover, global reads?"}
  R -->|yes| AU["Aurora"]
  R -->|no| RDS["RDS Postgres Multi-AZ"]
  Q -->|no, key lookups at huge scale| DY["DynamoDB"]
```

| | RDS | Aurora | DynamoDB |
|---|---|---|---|
| Model | SQL | SQL compatible | Key-value, document |
| HA | Sync standby in 2nd AZ | 6 copies in 3 AZs | Multi-AZ built in, global tables |
| Read scale | Async read replicas | Up to 15 replicas, shared storage | Partition key spreads load |

- **Multi-AZ** = high availability (sync standby, auto failover; not for reads). **Read replica** = read scaling (async, can lag).
- **Real use case:** core ledger on Aurora Postgres behind PgBouncer; idempotency keys and sessions in DynamoDB with TTL. Deeper DB design → [Databases & Caching](../staff-architect-forge/03-month2-lld-react-python-db/05-db-mongo-postgres-coding-drills.md).

> **Quick check:**
> 1. Multi-AZ vs read replica — which is for HA and which for reads?
> 2. True or false: DynamoDB is great for searching by any field — why?
> 3. Payments need SQL, fast failover and global reads. Which one?

> **Answers:** 1. Multi-AZ = HA (sync standby, not for reads); read replica = read scaling (async). 2. False — fast only on known keys; other searches are painful. 3. Aurora (Global Database for other regions).

## C6. S3: presigned URLs, multipart, storage classes `★★★ Must-know`

> **Think first:** users upload 2 GB loan documents for a Fuel-ix-style RAG pipeline. Should the file pass through your Node API?

- **What it is:** **S3** stores files (objects) by key in buckets — 11 nines durability, strongly consistent reads. A **presigned URL** is a short-lived link that lets the browser upload or download one object directly.
- **Why we need it:** pushing a 2 GB file through Node wastes pod memory and bandwidth and blocks scaling. Let the browser talk to S3.
- **Picture it:** instead of carrying the parcel through your office, you give the courier a gate pass valid for 15 minutes.

```mermaid
flowchart TD
  B["React app"] -->|"1. POST presign"| API["Node API: JWT, quota, size, MIME"]
  API -->|"2. presigned part URLs, 15 min"| B
  B -->|"3. PUT 10 MB parts in parallel, resume on drop"| S3["S3 bucket"]
  S3 -->|"4. ObjectCreated"| Q["SQS"] --> W["Worker: parse, PII-scrub, chunk, embed"]
```

- **Multipart:** use above ~100 MB, required above 5 GB; parts 5 MiB–5 GiB, max 10,000 parts; a failed part retries alone, so uploads resume. Add a lifecycle rule to abort incomplete uploads.
- **Storage classes:** Standard → Intelligent-Tiering (unknown access) → Standard-IA (monthly) → Glacier Instant / Flexible / Deep Archive (archives, old logs). Lifecycle rules move objects automatically.
- **Security:** Block Public Access on, SSE-KMS encryption, bucket policy limited to roles or a VPC endpoint.
- **Real use case:** a RAG knowledge-base upload (Fuel-ix style) or KYC document upload — presigned PUT → event → scan → parse → chunk and embed; archive to Glacier later.

> **Spot the bug:** the bucket policy of a KYC-documents bucket. What is wrong?
```json
{
  "Effect": "Allow",
  "Principal": "*",
  "Action": ["s3:GetObject", "s3:PutObject"],
  "Resource": "arn:aws:s3:::kyc-docs/*"
}
```
> **Answers:** `"Principal": "*"` lets anyone on the internet read and write KYC files (only Block Public Access would save you). Fix: principal = the app role ARN, or a `aws:SourceVpce` condition; keep Block Public Access on.

> **Quick check:**
> 1. When is multipart upload required, and when should you start using it?
> 2. True or false: a presigned URL makes the bucket public — why?
> 3. KYC documents are read once a year but kept for 7 years. What do you set?

> **Answers:** 1. Required above 5 GB; use it above ~100 MB. 2. False — it is a short-lived link for one object; the bucket stays private. 3. A lifecycle rule moving them to Glacier (Flexible or Deep Archive).

## C7. SQS vs SNS vs EventBridge vs Kinesis `★★★ Must-know`

> **Think first:** an order must reach billing, inventory and email — and email being down must not stop billing. Which AWS pieces?

- **What it is:** **SQS** = queue; workers pull jobs. **SNS** = pub/sub; pushes one message to many. **EventBridge** = event bus with routing rules. **Kinesis Data Streams** = ordered, replayable stream (Kafka-like).
- **Why we need it:** so a slow or down consumer doesn't break the producer.
- **Picture it:** SQS is the token queue at a bank counter; SNS is a WhatsApp group broadcast; EventBridge is the post office sorting by address; Kinesis is CCTV footage you can rewind.

```mermaid
flowchart TD
  O["Order service"] --> SNS["SNS topic: OrderPlaced"]
  SNS --> Q1["SQS: billing"] --> B["Billing worker"]
  SNS --> Q2["SQS: notifications"] --> N["Notification worker"]
  Q1 -->|"after 5 failed tries"| DLQ["Dead-letter queue + alarm"]
```

| Service | Model | Order and replay | Use for |
|---|---|---|---|
| SQS | Pull queue | FIFO option; no replay | Background jobs, buffering |
| SNS | Push fan-out | FIFO option; no replay | Notify many queues |
| EventBridge | Rule-based bus | Archive and replay | Cross-team events, SaaS, schedules |
| Kinesis | Sharded stream | Order per shard; replay | Clickstream, logs |

- **SQS basics:** **visibility timeout** (default 30 s) hides a message while one worker handles it — set it above max processing time. Standard SQS is at-least-once, so consumers must be **idempotent**. DLQ via redrive policy.
- **Real use case:** SNS → SQS fan-out so billing and notifications scale and fail separately.

> **Real interview moment:** a common GCC prompt is "orders must go to billing, inventory and email — which AWS services?" Next comes: "a message is processed twice — what happens to billing?" Answer: idempotent consumer ([Microservices C7](../staff-architect-forge/04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#C7)).

> **Quick check:**
> 1. What does the SQS visibility timeout do, and what is its default?
> 2. True or false: Standard SQS delivers each message exactly once — why?
> 3. You must replay last week's clickstream in order. Which service?

> **Answers:** 1. Hides a message while one worker handles it; 30 s default — set it above max processing time. 2. False — at-least-once, so consumers must be idempotent. 3. Kinesis Data Streams.

## C8. High availability vs disaster recovery `★★★ Must-know`

> **Think first:** the regulator says payments may lose no data and be down at most 15 minutes after a region outage. What do you build?

- **What it is:** **HA** (High Availability) = survive a server or AZ failure with little or no downtime. **DR** (Disaster Recovery) = come back after a region outage or data loss. **RPO** (Recovery Point Objective) = how much data you can lose. **RTO** (Recovery Time Objective) = how long you can be down.
- **Why we need it:** the business (and the regulator, for banks) gives you RPO and RTO; your design and cost follow from those two numbers.
- **Picture it:** HA is the spare tyre in your car; DR is a second car parked in another city.

```mermaid
flowchart LR
  BR["Backup and restore: hours, cheapest"] --> PL["Pilot light: data copied, apps off"]
  PL --> WS["Warm standby: small copy running, RTO minutes"]
  WS --> AA["Active-active: RPO and RTO near zero, costliest"]
```

- **HA:** Multi-AZ everything — ALB across AZs, nodes in 3 AZs, RDS/Aurora Multi-AZ, NAT per AZ.
- **DR tools:** AWS Backup cross-region copies, S3 Cross-Region Replication, Aurora Global Database, DynamoDB global tables, Route 53 health-check failover, infra as code to rebuild.
- **Example:** payments: RPO ≈ 0, RTO 15 min → Aurora Global Database + warm standby. Internal HR tool → backup and restore.
- An untested DR plan is only a wish — run game days and restore drills.

> **Fun fact:** the big S3 outage in us-east-1 on 28 Feb 2017 started with a mistyped command during routine debugging that removed more servers than intended. It is why "what depends on one region?" is a standard DR question.

> **Quick check:**
> 1. Define RPO and RTO in one line each.
> 2. True or false: Multi-AZ RDS protects you from a region outage — why?
> 3. An internal HR tool can be down for a day. Which DR strategy?

> **Answers:** 1. RPO = how much data you can lose; RTO = how long you can be down. 2. False — Multi-AZ is HA inside one region; DR needs cross-region copies. 3. Backup and restore (cheapest).

## C9. Security: KMS, Secrets Manager, WAF, IMDSv2, IRSA `★★★ Must-know`

> **Think first:** a customer's sandbox code has an SSRF bug and calls `169.254.169.254`. What stops it stealing the node's AWS keys?

- **What it is:** **KMS** (Key Management Service) holds encryption keys. **Secrets Manager** stores and rotates secrets. **WAF** (Web Application Firewall) blocks bad HTTP traffic. **IMDSv2** protects the EC2 metadata endpoint. **IRSA** (IAM Roles for Service Accounts) gives each Kubernetes pod its own IAM role.
- **Why we need it:** BFSI clients ask "where are the keys, who reads secrets, what stops SSRF?" in every review — this is mandatory in fintech.
- **Picture it:** KMS is the bank's master key vault; Secrets Manager is a locker that changes its own combination; WAF is the guard at the gate.

```mermaid
flowchart TD
  ATK["Attacker"] --> WAF["WAF: SQLi, bots, rate rules"] --> APP["Sandbox or webhook pod"]
  APP -->|"SSRF to 169.254.169.254"| IMDS["IMDSv2: needs token, hop limit 1"]
  APP --> IRSA["IRSA or EKS Pod Identity: pod-only role"]
  IRSA --> SM["Secrets Manager: DB password, rotation"]
  SM --> KMS["KMS key encrypts secrets, S3, RDS"]
```

- **Envelope encryption:** KMS encrypts a small data key; the data key encrypts the data. Key policies control use; CloudTrail logs every use.
- **Secrets Manager vs Parameter Store:** Secrets Manager has rotation and cross-account sharing; Parameter Store SecureString is cheaper for plain config.
- **IMDSv2** (`HttpTokens: required`, hop limit 1) blocks an SSRF bug in a customer sandbox or webhook worker from curling `169.254.169.254` to steal the node's IAM keys. **IRSA / EKS Pod Identity** gives each pod its own small role (e.g. S3 read-only on `tenant-A/*`) instead of the node's broad role.
- **From my projects:** in multi-tenant K8s environments like Alkami's, customer code must never reach node credentials — details in [Docker & Kubernetes C9](02-kubernetes-eks-ephemeral-envs.md#C9).

> **Quick check:**
> 1. What is envelope encryption?
> 2. True or false: all pods on a node should share the node's IAM role — why?
> 3. A DB password must rotate automatically. Secrets Manager or Parameter Store?

> **Answers:** 1. KMS encrypts a small data key; the data key encrypts the data. 2. False — IRSA / Pod Identity gives each pod its own small role. 3. Secrets Manager — it has rotation.

## C10. Cost optimisation `★★★ Must-know`

> **Think first:** your NAT Gateway bill doubled overnight after a new RAG ingestion job went live. Where is the money going?

- **What it is:** pay only for what you use — right size, right pricing model, right network path.
- **Why we need it:** "how did you reduce cost?" comes up in almost every lead round, and service-firm clients buy on cost. Bills explode quietly — e.g. private pods pulling 500 MB images through NAT.
- **Picture it:** your electricity bill — switch off unused fans (idle), move to a cheaper tariff (Savings Plans), fix the leaking geyser (NAT data charges).

```mermaid
flowchart TD
  POD["Private pod"] -->|"0.045 USD per GB"| NAT["NAT Gateway"] --> S3A["S3 or ECR"]
  POD2["Private pod"] -->|"AWS backbone"| VPCE["VPC endpoint"] --> S3B["S3, ECR"]
```

- **NAT:** about $0.045 per GB processed plus an hourly charge in us-east-1 *(as of Dec 2026)*. Image pulls and S3/RAG-document traffic via NAT add up fast → endpoints.
- **Compute:** right-size from real P95 CPU/memory (Datadog/CloudWatch). **Graviton (ARM64, e.g. c7g/m7g):** AWS claims up to ~40% better price-performance; Node runs fine on ARM. **Spot** (via Karpenter on EKS): up to ~90% off but reclaimed with 2-minute notice — stateless and ephemeral work only. **Savings Plans:** up to ~72% off for 1–3 year commitment.
- **Images and storage:** multi-stage images (~1.1 GB → ~120 MB for Node, [Docker & Kubernetes C2](02-kubernetes-eks-ephemeral-envs.md#C2)); ECR lifecycle rules; S3 Intelligent-Tiering and lifecycle to IA/Glacier; gp3 over gp2; log retention limits.
- **Traffic:** CloudFront for static bundles; Redis/CloudFront cache for hot reads. **Idle:** stop non-prod at night; TTL for ephemeral environments. Tag cost per team or tenant.
- **From my projects:** this is exactly what you did at Cvent — the Passkey/Pago AWS API work cut cloud deployment costs by 15%. Frame it as "measure → biggest bucket → fix → re-measure".

> **Real interview moment:** almost every lead loop asks "tell me about a cost saving you drove". The follow-up is always "how did you measure it, and what did you not cut?" — have the 15% Cvent story ready with method, not just the number.

> **Quick check:**
> 1. Name three compute discount levers with their rough savings.
> 2. True or false: Spot instances are fine for the payments API — why?
> 3. Non-prod environments run 24×7 but are used only 10 hours a day. Fix?

> **Answers:** 1. Spot up to ~90%, Savings Plans up to ~72%, Graviton up to ~40% better price-performance. 2. False — Spot is reclaimed with 2-minute notice; only interruption-safe work. 3. Stop non-prod at night; TTL for ephemeral environments.

## C11. Well-Architected pillars and serverless patterns `★★☆ Should-know`

- **What it is:** the **Well-Architected Framework** is AWS's review checklist with **6 pillars**: Operational Excellence, Security, Reliability, Performance Efficiency, Cost Optimization, Sustainability. **Serverless** = build from managed parts (Lambda, API Gateway, SQS, DynamoDB, Step Functions), no servers to run.
- **Why we need it:** service-firm architects use the pillars to structure design reviews and RFP answers.
- **Picture it:** the six pillars are the checklist of a car's yearly service.

```mermaid
flowchart TD
  API["API Gateway"] --> L1["Lambda: validate and write"] --> D["DynamoDB"]
  S3["S3 upload"] --> Q["SQS buffer"] --> L2["Lambda worker, batches"]
  SF["Step Functions: loan workflow"] --> L1
  EB["EventBridge Scheduler: nightly job"] --> L2
```

- **Patterns:** API Gateway → Lambda → DynamoDB (CRUD); S3 → SQS → Lambda (buffered work); Step Functions for long flows with retries and human approval; SNS → SQS fan-out; RDS Proxy when Lambda uses Postgres.
- **Real use case:** loan application — Step Functions runs KYC, credit check and an approval wait, each step a Lambda.

> **Fun fact:** Sustainability became the sixth Well-Architected pillar only in Dec 2021; for years there were five.

**Pointer — AI on AWS:** Amazon **Bedrock** (managed foundation models, including Claude), **Knowledge Bases** (managed RAG), **Guardrails**, and **AgentCore** (agent runtime, memory, identity) *(as of Dec 2026)*. Keep traffic private with a Bedrock VPC interface endpoint. How to answer AI-on-cloud questions: [Agentic AI in BFSI](../staff-architect-forge/04-month3-theory-and-applied-ai/07-agentic-ai-bfsi-and-leadership.md).

> **Draw from memory:** the secure 3-tier VPC. Must show: CloudFront + WAF, ALB and NAT in public subnets across 3 AZs, private app subnets, isolated DB subnets, VPC endpoints. Check against the diagram in C1.

---

# Part B — Interview questions

## Q1. Design a secure 3-tier architecture on AWS.
`★★★ Must-know` · `Asked ~84/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**Concept:** C1 · **In one line:** CloudFront + WAF → ALB in public subnets → app in private subnets → DB in isolated subnets, 3 AZs, SGs chained.
> **Say it:** "I start with a VPC across three AZs. Public subnets hold only the ALB and NAT gateways. App containers on ECS or EKS sit in private subnets, and their security group accepts traffic only from the ALB's SG. RDS and ElastiCache sit in DB subnets with no internet route. S3, ECR and Bedrock traffic uses VPC endpoints, secrets come from Secrets Manager, and CloudFront with WAF sits in front."

**Traps:** *"DB in a public subnet with a strict SG?"* → no; defence in depth — one SG mistake would expose it. · *"Bastion host?"* → prefer SSM Session Manager; no open port 22.

## Q2. How did you reduce AWS cost? What are the top levers?
`★★★ Must-know` · `Asked ~80/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**Concept:** C10 · **In one line:** find the top line items, then right-size, Graviton/Spot, Savings Plans, endpoints instead of NAT, image and storage lifecycle, kill idle.
> **Say it:** "At Cvent, our Passkey/Pago AWS API work cut cloud deployment costs by 15%. My method: open Cost Explorer, take the top five line items, fix the biggest first, re-measure. Usual wins: right-size from real P95 usage, Graviton and Spot for stateless work, Savings Plans for the steady base, VPC endpoints so S3 and ECR skip NAT, smaller multi-stage images, S3 lifecycle, and auto-stop for non-prod and ephemeral environments."

**Traps:** *"NAT bill doubled overnight?"* → image pulls or S3 traffic via NAT; add endpoints, check VPC Flow Logs. · *"Spot for payments?"* → no; only interruption-safe work.

## Q3. Security group vs NACL?
`★★★ Must-know` · `Asked ~62/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU`

**Concept:** C1 · **In one line:** SG = stateful, per network card, allow only; NACL = stateless, per subnet, allow and deny, ordered.
> **Say it:** "Security groups attach to network interfaces, are stateful so return traffic is automatic, and only have allow rules — and I can reference other SGs. NACLs work per subnet, are stateless so I must open return ports, and support deny rules checked by number. Day to day I use SGs; NACLs to block abusive CIDRs at the subnet edge."

**Traps:** *"Can an SG deny one IP?"* → no; use NACL or WAF.

## Q4. How does a server in a private subnet reach the internet?
`★★★ Must-know` · `Asked ~65/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU`

**Concept:** C1 · **In one line:** route `0.0.0.0/0` to a NAT Gateway in a public subnet, which goes out via the Internet Gateway; inbound stays blocked.
> **Say it:** "The private subnet's route table sends internet traffic to a NAT gateway in a public subnet. The NAT has an Elastic IP and goes out through the Internet Gateway. Connections can go out but never come in. I keep one NAT per AZ for availability and use VPC endpoints so AWS-service traffic skips NAT."

**Traps:** *"One NAT for 3 AZs?"* → cheaper, but single point of failure plus cross-AZ data charges.

## Q5. What are VPC endpoints? Gateway vs interface?
`★★★ Must-know` · `Asked ~60/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU · US`

**Concept:** C1, C10 · **In one line:** private paths to AWS services — gateway (S3, DynamoDB) is a free route entry; interface is a paid PrivateLink network card.
> **Say it:** "Endpoints let private resources reach AWS services without internet or NAT. Gateway endpoints exist only for S3 and DynamoDB, are free, and work through the route table. Interface endpoints put network interfaces in my subnets for services like ECR, Secrets Manager or Bedrock, billed per hour and per GB. They cut NAT cost and meet the 'no internet path' rule in banks."

**Traps:** *"Lock a bucket to the VPC?"* → bucket policy with an `aws:SourceVpce` condition.

## Q6. IAM user vs role vs policy — how do you apply least privilege?
`★★★ Must-know` · `Asked ~72/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**Concept:** C2 · **In one line:** users are long-lived, roles give temporary keys, policies define permissions — grant exact actions on exact resources.
> **Say it:** "People log in through SSO; services use roles — no long-lived access keys. Policies list exact actions on exact ARNs, with conditions like tags or VPC endpoint. Explicit deny always wins. I use SCPs as organisation guardrails and IAM Access Analyzer to remove unused permissions."

**Traps:** *"`s3:*` on `*` to move fast?"* → one leaked key then exposes every bucket.

## Q7. EC2 vs ECS/Fargate vs EKS vs Lambda — how do you choose?
`★★★ Must-know` · `Asked ~78/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**Concept:** C3 · **In one line:** Lambda for short events, Fargate for simple containers, EKS for big platforms or K8s needs, EC2 for special hardware.
> **Say it:** "I ask: how long does a task run, how spiky is traffic, does the team know Kubernetes, and do we need namespace isolation or operators? Short and spiky → Lambda. A few container APIs → ECS on Fargate. A big platform or per-customer environments → EKS — like the Alkami SDK ephemeral environments I worked on. EC2 only for GPUs or licensed software."

**Traps:** *"Scaling EC2?"* → Auto Scaling Group with target tracking (e.g. CPU 60%) across AZs, ALB health checks.

## Q8. Lambda limits, cold starts, and Lambda with RDS?
`★★★ Must-know` · `Asked ~65/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Concept:** C3, C11 · **In one line:** 15-min max, cold start on new environments; many Lambdas exhaust Postgres connections — use RDS Proxy or PgBouncer.
> **Say it:** "Lambda runs up to 15 minutes and scales per request; a new execution environment means a cold start, which small bundles and provisioned concurrency reduce. The classic trap: a spike creates hundreds of Lambdas, each opens a DB connection, and Postgres hits max_connections. RDS Proxy or PgBouncer pools them. I also create clients outside the handler so warm calls reuse them."

**Traps:** *"Lambda in a VPC is slow to start?"* → not since shared Hyperplane network interfaces (2019).

## Q9. ALB vs NLB vs API Gateway?
`★★★ Must-know` · `Asked ~66/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**Concept:** C4 · **In one line:** ALB for HTTP routing, NLB for TCP speed and static IPs, API Gateway for managed API features.
> **Say it:** "ALB is Layer 7 — wildcard host routing like star-dot-sandbox, path routing, WebSockets, gRPC and SSE streaming, and far cheaper than API Gateway at high traffic. NLB is Layer 4 — TCP or UDP, static IPs, and PrivateLink to expose a service to an enterprise bank. API Gateway gives API keys, per-tenant usage plans, JWT or Cognito authorizers and throttling out of the box, but gets expensive at sustained high RPS."

**Traps:** *"Partner wants to whitelist your IP?"* → NLB with Elastic IPs, or Global Accelerator.

## Q10. What is CloudFront, and how do you keep the S3 origin private?
`★★★ Must-know` · `Asked ~58/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Concept:** C4 · **In one line:** a global CDN; the bucket stays private and only CloudFront reads it via Origin Access Control.
> **Say it:** "CloudFront caches content at edge locations near users. For a React app the bucket has Block Public Access on and a bucket policy that allows only my distribution through OAC. Hashed asset files get long cache times, index.html a short one. WAF attaches at CloudFront, and /api routes to the ALB."

**Traps:** *"Users see the old UI after deploy?"* → hashed file names; invalidate only `index.html`.

## Q11. How do you upload a 2 GB file from the browser?
`★★★ Must-know` · `Asked ~76/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**Concept:** C6 · **In one line:** never through Node — presigned multipart URLs, browser uploads parts straight to S3, an event starts processing.
> **Say it:** "The browser calls POST /api/uploads/presign. My API checks JWT, tenant quota, size and MIME type, starts a multipart upload and returns presigned URLs per part, valid about 15 minutes. The browser uploads 10 MB parts in parallel and resumes after a network drop. On completion S3 sends an event to SQS, and an ingestion worker parses, PII-scrubs, chunks and embeds the document."

**Traps:** *"Malware?"* → upload to a quarantine prefix, scan, then move. · *"Half-finished uploads?"* → lifecycle rule aborts them.

## Q12. SQS vs SNS vs EventBridge vs Kinesis?
`★★★ Must-know` · `Asked ~72/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**Concept:** C7 · **In one line:** SQS for jobs, SNS for fan-out, EventBridge for rule-based routing, Kinesis for ordered replayable streams.
> **Say it:** "SQS when one group of workers processes jobs with buffering and retries. SNS to push one event to many subscribers, usually SQS queues. EventBridge when events cross teams or come from SaaS apps — content rules, archive and replay. Kinesis for high-volume ordered streams like clickstream where consumers need replay. If the team wants Kafka APIs, there's MSK."

**Traps:** *"Kinesis vs Kafka?"* → Kinesis is fully managed shards; MSK gives Kafka's API and ecosystem.

## Q13. SQS: visibility timeout, DLQ, FIFO vs standard?
`★★★ Must-know` · `Asked ~62/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU · US`

**Concept:** C7 · **In one line:** visibility hides in-flight messages; DLQ catches poison messages; FIFO gives order and dedup at lower throughput.
> **Say it:** "When a worker receives a message it becomes invisible for the visibility timeout — 30 seconds by default. If it isn't deleted in time, it comes back. I set the timeout above max processing time. After N failed receives, the redrive policy moves it to a DLQ with an alarm. Standard is at-least-once with best-effort order, so consumers are idempotent. FIFO gives order per message group and dedup."

**Traps:** *"Exactly-once with standard SQS?"* → no; idempotent consumer with a processed-messages table.

## Q14. RDS vs Aurora vs DynamoDB — and Multi-AZ vs read replica?
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**Concept:** C5 · **In one line:** SQL needs → RDS or Aurora; key lookups at scale → DynamoDB. Multi-AZ = failover, replica = read scaling.
> **Say it:** "For SQL, joins and transactions — a ledger — I pick Postgres on RDS, or Aurora when I need faster failover, more replicas or a global database. DynamoDB for known key lookups at huge scale like sessions. Multi-AZ is a sync standby for failover, not for reads. Read replicas are async, for scaling reads, and can lag."

**Traps:** *"Read your own write from a replica?"* → may be stale; read from primary right after a write.

## Q15. HA vs DR — explain RPO, RTO and the four DR strategies.
`★★★ Must-know` · `Asked ~68/100 (est.)` · `India: Service · GCC · AI-consult` · `Also: Dubai · EU · US`

**Concept:** C8 · **In one line:** HA survives an AZ failure; DR recovers from region loss — pick backup-restore, pilot light, warm standby or active-active by RPO/RTO and budget.
> **Say it:** "HA is Multi-AZ inside a region. DR starts from two business numbers: RPO, how much data we can lose, and RTO, how long we can be down. Backup and restore is cheapest with hours of RTO; pilot light keeps data copied with servers off; warm standby runs a small copy; active-active gives near-zero RPO and RTO at the highest cost. For payments I'd propose Aurora Global Database with warm standby, tested with game days."

**Traps:** *"Writes in two regions at once?"* → needs conflict handling; often each customer has one home region.

## Q16. How do you manage secrets and encryption keys on AWS?
`★★★ Must-know` · `Asked ~62/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**Concept:** C9 · **In one line:** secrets in Secrets Manager with rotation, keys in KMS with envelope encryption, access via roles, every use in CloudTrail.
> **Say it:** "DB passwords and API keys live in Secrets Manager with automatic rotation. Pods read them through their own IAM role — never from the image or Git. KMS customer-managed keys encrypt RDS, S3 and secrets with envelope encryption: KMS protects a data key, the data key encrypts data. Key policies limit who can decrypt, and CloudTrail logs every use — auditors like that."

**Traps:** *"Parameter Store instead?"* → fine and cheaper for config; Secrets Manager for rotation and cross-account.

## Q17. What are IMDSv2 and IRSA, and why do they matter?
`★★★ Must-know` · `Asked ~68/100 (est.)` · `India: GCC · Mid-product · AI-consult` · `Also: EU · US`

**Concept:** C9 · **In one line:** IMDSv2 stops SSRF from stealing node credentials; IRSA / Pod Identity gives each pod its own narrow role.
> **Say it:** "With IMDSv1, an SSRF bug in a sandbox or webhook worker can call 169.254.169.254 and steal the EC2 role's keys. IMDSv2 needs a PUT for a session token, and hop limit 1 stops containers reaching it. Pods should never use the node role anyway — IRSA or EKS Pod Identity maps a service account to an IAM role, so a pod that reads tenant A's prefix can touch nothing else."

**Traps:** *"IRSA vs Pod Identity?"* → both give pod-level roles; Pod Identity is simpler (no per-cluster OIDC trust edits).

## Q18. How does cross-account access work with STS AssumeRole?
`★★☆ Should-know` · `Asked ~50/100 (est.)` · `India: Service · GCC · AI-consult` · `Also: EU · US`

**Concept:** C2 · **In one line:** target role's trust policy names the caller; caller gets temporary keys limited to the role's permissions.
> **Say it:** "In account B I create a role whose trust policy allows a principal from account A and whose permissions are minimal. Code in A calls AssumeRole and gets keys valid for one hour by default. Vendors must pass an external ID. CI pipelines use OIDC federation the same way — no stored keys."

**Traps:** *"Trust vs permissions policy?"* → trust = who can assume; permissions = what they can do.

## Q19. Explain S3 storage classes and lifecycle rules.
`★★☆ Should-know` · `Asked ~55/100 (est.)` · `India: Service · GCC` · `Also: Dubai · EU`

**Concept:** C6 · **In one line:** Standard for hot, IA for monthly, Glacier tiers for archive; lifecycle rules move and delete automatically.
> **Say it:** "Standard for hot data, Intelligent-Tiering when access is unpredictable, Standard-IA for monthly access, and Glacier Instant, Flexible and Deep Archive for archives with slower retrieval. A lifecycle rule moves logs to IA after 30 days, Glacier after 90, and deletes after the retention period the bank's policy requires."

**Traps:** *"IA for millions of tiny files?"* → minimum object size and duration charges make it costlier.

## Q20. How do you design a DynamoDB partition key?
`★★☆ Should-know` · `Asked ~45/100 (est.)` · `India: GCC · Mid-product` · `Also: EU · US`

**Concept:** C5 · **In one line:** high-cardinality key that spreads traffic and matches the main access pattern; GSIs for other patterns.
> **Say it:** "I list access patterns first. The partition key must spread load — userId or tenantId, not a status or today's date that every write hits. The sort key gives range queries like orders by date. Other patterns go to global secondary indexes. For one huge tenant I add a random suffix to shard writes."

**Traps:** *"Hot partition?"* → one key takes most traffic; shard the key or cache reads.

## Q21. How do you protect an API from DDoS and web attacks?
`★★☆ Should-know` · `Asked ~50/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Concept:** C9, C4 · **In one line:** CloudFront + Shield Standard at the edge, WAF managed and rate-based rules, throttling per tenant.
> **Say it:** "Shield Standard is on by default for network-level DDoS. CloudFront in front absorbs traffic, WAF adds AWS managed rules for SQL injection and bad bots plus rate-based rules per IP, and API Gateway or my Redis limiter throttles per tenant. Shield Advanced only if the business needs DDoS cost protection and a response team."

**Traps:** *"WAF replaces input validation?"* → no; still validate with Zod in code.

## Q22. What are the Well-Architected pillars?
`★★☆ Should-know` · `Asked ~50/100 (est.)` · `India: Service · GCC` · `Also: Dubai · EU`

**Concept:** C11 · **In one line:** Operational Excellence, Security, Reliability, Performance Efficiency, Cost Optimization, Sustainability.
> **Say it:** "Six pillars. I use them as the agenda for design reviews and RFP answers: how we deploy and observe, how we secure, how we survive failure, how we scale, what it costs, and the carbon footprint. The Well-Architected Tool records the review and risks."

**Traps:** *"Which pillar first?"* → in BFSI, security and reliability are non-negotiable; cost is traded against them.

## Q23. Design an event-driven serverless pipeline.
`★★☆ Should-know` · `Asked ~52/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: EU · US`

**Concept:** C11, C7 · **In one line:** S3 or API → SQS → Lambda → DynamoDB; Step Functions for multi-step flows; DLQs and idempotency everywhere.
> **Say it:** "Uploads land in S3, an event goes to SQS so spikes are buffered, Lambda reads in batches with partial-batch failure reporting, writes to DynamoDB, and failures go to a DLQ with alarms. For a multi-step flow like loan approval with a human wait, Step Functions runs the steps. Every consumer is idempotent."

**Traps:** *"Why SQS between S3 and Lambda?"* → buffering, retries, DLQ and concurrency control.

## Q24. CloudWatch vs CloudTrail vs X-Ray?
`★★☆ Should-know` · `Asked ~48/100 (est.)` · `India: Service · GCC` · `Also: Dubai · EU`

**Concept:** C9, C11 · **In one line:** CloudWatch = metrics, logs, alarms; CloudTrail = who called which AWS API; X-Ray = request traces.
> **Say it:** "CloudWatch holds metrics, logs and alarms. CloudTrail is the audit log of every AWS API call — who deleted that bucket. X-Ray traces one request across services; today I'd instrument with OpenTelemetry and export to X-Ray or Datadog."

**Traps:** *"Detect leaked credentials?"* → GuardDuty plus CloudTrail anomalies.

## Q25. How would you run a RAG or agent workload securely on AWS?
`★★☆ Should-know` · `Asked ~45/100 (est.)` · `India: GCC · AI-consult` · `Also: Dubai · EU · US` · `Trend: rising → HOT 2027`

**Concept:** C1, C9, AI pointer · **In one line:** Bedrock via VPC endpoint, data stays in your account, one IAM role per tool, Guardrails, full audit.
> **Say it:** "I call Bedrock through a VPC interface endpoint so prompts never cross the public internet, keep documents and vectors in my account — S3 plus pgvector on Aurora, or a Knowledge Base — give each agent tool its own least-privilege role, add Guardrails for PII and blocked topics, and log every call."

**Full answer:** [Agentic AI in BFSI](../staff-architect-forge/04-month3-theory-and-applied-ai/07-agentic-ai-bfsi-and-leadership.md).

**Traps:** *"Does Bedrock train on our prompts?"* → AWS states it doesn't use them to train base models *(as of Dec 2026)*; confirm in the contract.

---

# Grill drill — how interviewers go deep

### Grill: VPC and network cost
1. **Q:** Draw a secure 3-tier VPC. → **A:** ALB in public subnets, app in private, DB isolated, 3 AZs, SGs chained.
2. **Q:** How do private pods pull images from ECR? → **A:** NAT works, but better: ECR interface endpoints plus the S3 gateway endpoint (ECR layers live in S3).
3. **Q:** The NAT line is now the top item on the bill — why? → **A:** per-GB processing on image pulls and S3 traffic; add endpoints, confirm with VPC Flow Logs.
4. **Q:** One AZ goes down — what breaks? → **A:** with a single NAT in that AZ, every AZ loses outbound; so NAT, ALB and nodes per AZ.
5. **Q:** Prove the DB has no internet path. → **A:** no IGW/NAT route in DB route tables, SG allows only app-SG; check with VPC Reachability Analyzer.

### Grill: Upload pipeline
1. **Q:** Upload a 2 GB file. → **A:** presigned multipart URLs, browser to S3 directly.
2. **Q:** Why not through Node? → **A:** pod memory, bandwidth and timeouts; scaling pods for bytes is waste.
3. **Q:** 10,000 users upload at 9 AM? → **A:** S3 scales per prefix (roughly 3,500 writes/s per prefix); SQS buffers; scale workers on queue depth.
4. **Q:** Worker crashes mid-file? → **A:** message reappears after visibility timeout; processing is idempotent by object key + ETag; DLQ after N tries.
5. **Q:** How do you know it's healthy? → **A:** upload success rate, p95 time-to-processed, DLQ depth, cost per GB.

### Grill: Disaster recovery
1. **Q:** RPO vs RTO? → **A:** data you can lose vs time you can be down.
2. **Q:** Payments needs RPO near 0, RTO 15 min — design? → **A:** Aurora Global Database + warm standby + Route 53 failover.
3. **Q:** Is RPO really zero? → **A:** no — cross-region replication is async (typically about a second); idempotency keys and reconciliation cover the gap.
4. **Q:** Region fails mid-transfer? → **A:** client retries with the same idempotency key on the new region; reconcile against the bank ledger.
5. **Q:** How do you prove the plan works? → **A:** scheduled game days, measured actual RTO/RPO, runbook updated after each drill.

---

## Quick revision (must-know)

| Question | One-line answer | ★ | Asked (est.) |
|---|---|---|---|
| Q1 3-tier VPC | ALB public, app private, DB isolated, 3 AZs | ★★★ | ~84 |
| Q2 Cost levers | top items; Graviton, Spot, SP, endpoints | ★★★ | ~80 |
| Q3 SG vs NACL | stateful allow vs stateless subnet deny | ★★★ | ~62 |
| Q4 Private egress | NAT per AZ, outbound only | ★★★ | ~65 |
| Q5 VPC endpoints | gateway free (S3, DynamoDB), interface paid | ★★★ | ~60 |
| Q6 IAM | roles not keys; exact actions on ARNs | ★★★ | ~72 |
| Q7 Compute | Lambda, Fargate, EKS, EC2 by need | ★★★ | ~78 |
| Q8 Lambda + RDS | 15 min, cold start, RDS Proxy | ★★★ | ~65 |
| Q9 ALB/NLB/APIGW | L7 routing, L4 static IP, managed API | ★★★ | ~66 |
| Q10 CloudFront | CDN; private bucket via OAC | ★★★ | ~58 |
| Q11 2 GB upload | presigned multipart, direct to S3 | ★★★ | ~76 |
| Q12 Messaging | queue, fan-out, bus, stream | ★★★ | ~72 |
| Q13 SQS details | visibility, DLQ, FIFO, idempotent | ★★★ | ~62 |
| Q14 Databases | RDS/Aurora SQL; DynamoDB key-value | ★★★ | ~70 |
| Q15 HA vs DR | RPO/RTO; 4 strategies by cost | ★★★ | ~68 |
| Q16 Secrets/keys | Secrets Manager + KMS envelope | ★★★ | ~62 |
| Q17 IMDSv2/IRSA | block SSRF; pod-level IAM role | ★★★ | ~68 |
