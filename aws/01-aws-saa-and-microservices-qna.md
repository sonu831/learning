# AWS Solutions Architect (SAA-C03) & Cloud Cost Optimization Q&As

> **Tracking:** `Version: v1.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`
> **Recency & Weightage:** `Last 2–3 Years Only (2024–2026)` | `★★★` Core (`~70–92/100 loops`) · `★★☆` Frequent (`~40–65/100 loops`) · `★☆☆` Specialist (`~15–35/100 loops`)

---

### 1. Cutting AWS NAT Gateway & Compute Costs (Cvent -15% & Alkami K8s Pattern) `★★★` `2024–26 · Asked ~78/100 loops`
**Why cloud bills explode unexpectedly:** Private EKS/ECS pods pulling 500 MB Docker images from ECR or reading/writing RAG documents in S3 by default route through the **NAT Gateway**, which charges **$0.045/GB processed** + hourly fees!

```mermaid
flowchart LR
  Pod["Private Subnet EKS / ECS Pod"] -->|Expensive: $0.045/GB| NAT["NAT Gateway"] -->|Internet| S3Bad["S3 / ECR"]
  Pod2["Private Subnet EKS / ECS Pod"] -->|FREE / Private Backbone| VPCE["VPC Gateway / Interface Endpoint"] --> S3Good["S3 / DynamoDB / ECR"]
```

- **Top 4 Production Cost Levers (Explain with Numbers):**
  1. **VPC Gateway Endpoints (S3 & DynamoDB = Free!):** Keeps 100% of S3/DynamoDB traffic on the private AWS backbone, wiping out NAT data-processing charges.
  2. **Graviton (ARM64) + Spot via Karpenter:** Switching Node.js containers from x86 On-Demand to `c7g`/`m7g` Graviton + Spot for stateless/ephemeral workloads cuts compute bills by **30–60%**.
  3. **Multi-Stage Alpine/Distroless Docker Images:** Shrinking a Node image from 1.1 GB -> 120 MB cuts ECR storage, CI build time, and cold-start pod pull latency across 3,000 customer sandboxes.
  4. **S3 Lifecycle + CloudFront OAC:** Serve React/MFE static bundles via CloudFront + S3 Origin Access Control (OAC) instead of hitting origin Node pods, and move old logs to S3 IA / Glacier.

---

### 2. ECS Fargate vs. EKS (Kubernetes) vs. AWS Lambda `★★★` `2024–26 · Asked ~74/100 loops`
| Compute | Pick When... | Real Example from Profile | Watch-Out |
|---|---|---|---|
| **Lambda** | Bursty event triggers (< 15 min) | S3 upload -> SQS -> chunk/embed trigger | Cold starts + exhausting Postgres `max_connections` -> put **RDS Proxy / PgBouncer** in front! |
| **ECS Fargate** | Standard containerized Node APIs | Microservices migration at Cvent / TELUS | Less flexible for custom K8s Operators or multi-tenant sandbox namespaces |
| **EKS** | Multi-tenant isolation, custom Operators, ephemeral envs | **Alkami SDK 3,000+ Customer Sandboxes** | Control-plane/ops complexity; requires Karpenter & `NetworkPolicy` discipline |

---

### 3. ALB vs. NLB vs. API Gateway `★★☆` `2024–26 · Asked ~66/100 loops`
- **API Gateway:** Best when you want managed API keys, per-tenant usage plans, JWT/Cognito authorizers, and throttling out-of-the-box—but expensive at sustained high RPS.
- **ALB (Layer 7):** Wildcard host routing (`*.sandbox.platform.com`), WebSockets, gRPC, SSE streaming, path routing—far cheaper than API Gateway at high traffic.
- **NLB (Layer 4):** Ultra-low-latency TCP passthrough, static IP addresses, and AWS PrivateLink service exposure for enterprise banks.

---

### 4. Resumable Large File Uploads (Browser -> Node -> S3 Presigned Multipart) `★★★` `2024–26 · Asked ~76/100 loops`
**What Question Can Be Asked Like That:** *"A user wants to upload a 2 GB PDF knowledge base from React to S3. Should it go through your Express/Node server?"*
- **Answer:** **Never!** Proxying 2 GB through Node wastes pod RAM, bandwidth, and blocks scaling. Instead:
  1. React calls `POST /api/uploads/presign` (Node verifies JWT, tenant quota, file size/MIME).
  2. Node returns **S3 Presigned Multipart URLs** (valid 15 min).
  3. React uploads 10 MB chunks directly to S3 in parallel (with resume on network drop!).
  4. S3 `ObjectCreated` event triggers SQS -> ingestion worker parses, PII-scrubs, chunks, and embeds.

---

### 5. AWS Container Security: IMDSv2 & IRSA (Fintech Mandatory) `★★★` `2024–26 · Asked ~68/100 loops`
- **IMDSv2 (`HttpTokens: required`, hop limit `1`):** Blocks SSRF bugs inside a customer sandbox or webhook worker from curling `http://169.254.169.254/latest/meta-data/` to steal EC2 node IAM credentials!
- **IRSA (IAM Roles for Service Accounts):** Gives each pod its *own* minimal IAM role (e.g., S3 read-only on `tenant-A/*`) rather than letting all pods share the EC2 worker node's broad IAM role.
