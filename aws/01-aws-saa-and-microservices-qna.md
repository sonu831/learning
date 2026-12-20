# AWS Solutions Architect (SAA-C03) & Cloud Cost Optimization Q&As

> **Tracking:** `Version: v2027.1.1 | Year: 2027 (#Year-2027) | Last-Read: Unread | Status: [ ] Unread`
> **Tags:** `#2027-Plan` `#M3-Mar2027` `#AWS` `#SAA-C03` `#SolutionsArchitect` | **Status:** `[ ] Mastered`

---

### 1. ECS Fargate vs. EKS (Kubernetes) vs. AWS Lambda — How Do You Choose?
- **Lambda:** Event-driven bursts, webhook processors, S3 ingestion triggers (< 15 min max execution, watch cold starts & DB connection storms -> use RDS Proxy / PgBouncer).
- **ECS Fargate:** Best default for containerized Node.js microservices when you want AWS-managed orchestration without Kubernetes control-plane/CRD overhead.
- **EKS:** Justified when you need multi-tenant namespace isolation (`NetworkPolicy`, `ResourceQuota`), custom Operators, **ephemeral developer sandboxes** (Alkami SDK), or portable cloud-agnostic K8s workloads.

### 2. How Did You Cut AWS Deployment / Runtime Costs? (Cvent -15% & Alkami K8s)
1. **Eliminate NAT Gateway hairpinning:** Route S3, ECR, and DynamoDB traffic over **VPC Gateway/Interface Endpoints** instead of paying NAT Gateway per-GB data processing fees.
2. **Graviton (ARM64) + Spot via Karpenter:** Stateless Node.js/Docker services and ephemeral sandboxes run ~20–40% cheaper on `c7g`/`m7g` Graviton + Spot with automatic consolidation.
3. **S3 Lifecycle + CloudFront OAC:** Cache static React/MFE assets at CloudFront edge; transition raw ingestion/logs to S3 Infrequent Access / Glacier.
4. **Right-size + Multi-stage Docker:** Trim Node images from ~1 GB to ~120 MB Alpine/distroless -> faster ECR pulls, lower storage, faster autoscaling.

### 3. ALB vs. NLB vs. API Gateway
- **API Gateway (HTTP/REST):** Built-in JWT/Cognito authorizers, per-client usage plans/API keys, throttling, and Lambda integration.
- **ALB (Layer 7):** Path/host-based routing (`*.sandbox.platform.com`), WebSocket/gRPC/SSE support, sticky sessions, much cheaper than API Gateway at high sustained RPS!
- **NLB (Layer 4):** Ultra-low-latency TCP/UDP passthrough, static IP / AWS PrivateLink endpoints.

### 4. S3 Presigned URLs & Multipart Resumable Uploads (EPAM / Enterprise Pattern)
- Never proxy 500 MB file uploads *through* Node.js API pods (wastes memory/bandwidth).
- **Pattern:** Client calls `POST /uploads/init` -> Node validates auth/tenant/MIME and returns **S3 Presigned PUT/Multipart URLs** -> Browser uploads chunks directly to S3 -> S3 event (`ObjectCreated`) triggers SQS -> worker parses, PII-scrubs, chunks, and embeds into RAG store.

### 5. Security Essentials: IMDSv2, IRSA, Secrets Manager & KMS
- **IMDSv2 (`HttpTokens: required`, hop limit 1):** Prevents SSRF attacks inside containers from stealing EC2 node IAM credentials at `169.254.169.254`.
- **IRSA (IAM Roles for Service Accounts):** Bind least-privilege IAM roles per K8s pod ServiceAccount rather than broad node-level roles.
- **Secrets:** Never bake `.env` into Docker images; inject via AWS Secrets Manager / External Secrets Operator with rotation.
