# System Design 03 — Ephemeral K8s Developer Sandboxes for 3,000+ Customers (Alkami SDK Style) `★★★` `2024–26 · Asked ~72/100 loops`

> **Tracking:** `Version: v1.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`
> **Recency & Weightage:** `Last 2–3 Years Only (2024–2026)` | `★★★` Core (`~70–92/100 loops`) · `★★☆` Frequent (`~40–65/100 loops`) · `★☆☆` Specialist (`~15–35/100 loops`)

> **Interview Framing (45 min):** "Design a self-service developer sandbox platform on Kubernetes & AWS where 3,000+ financial institution customers and external developers can spin up isolated environments from a containerized SDK to build, test, and preview extensions daily."

---

## 1. Requirements & Back-of-the-Envelope Math

### Functional Requirements
- Self-service CLI / CI / Portal trigger -> provisions an isolated sandbox running core banking mock/platform services + developer's extension.
- Wildcard HTTPS preview URL (`https://<env-id>.sandbox.platform.com`), live logs, hot-reload/rebuild support.
- Strict tenant/customer isolation (fintech compliance), fast startup, automatic cleanup.

### Non-Functional Targets & Scale Math
- **Scale:** 3,000+ FI customers; assume 1,000–1,500 daily active sandboxes, **~300–500 concurrent active sandboxes** at peak US banking hours.
- **Resource Envelope per Sandbox:** ~1.5 vCPU, ~3 GB RAM (shared control plane + light stubbed dependencies).
  - 400 concurrent $\times$ 1.5 vCPU = 600 vCPUs, 1.2 TB RAM -> ~18–20 `c7g.8xlarge` / `m7g.8xlarge` Graviton Spot/On-Demand nodes.
- **Latency SLO:** Cold spin-up **< 45–60s**; warm pool claim **< 5–10s**.

---

## 2. High-Level Architecture

```mermaid
flowchart TB
  Dev["Client Developer / CI / Alkami SDK CLI"] --> Portal["Sandbox Control Plane API (Node.js/TS)"]
  Portal --> Auth["OIDC / Tenant RBAC + Quota Check"]
  Portal --> Operator["K8s Operator / ArgoCD / Helm"]
  Operator --> Pool["Warm Namespace Pool (Pre-Pulled Images)"]
  Operator --> NS["Per-Sandbox Namespace (NetworkPolicy + ResourceQuota)"]
  Ingress["Wildcard Ingress / Envoy Gateway (*.sandbox.dev)"] --> NS
  Reaper["TTL & Idle Reaper Cron/Controller"] --> NS
  Karpenter["Karpenter Autoscaler (Graviton + Spot)"] --> Nodes["EKS Worker Nodes"]
```

---

## 3. Staff-Level Deep Dives & Tradeoffs

### A. Isolation Model (Fintech Security Bar)
- **Namespace-per-Sandbox + Hardening:**
  - `NetworkPolicy`: Default **deny all ingress & egress** cross-namespace; allow only ingress from Gateway and egress to approved shared mock APIs / npm/registry proxy (never production DBs or metadata IP `169.254.169.254`!).
  - `ResourceQuota` + `LimitRange`: Cap CPU, memory, PVC count, and pod count per namespace so one runaway infinite loop in client SDK code cannot noisy-neighbor the cluster.
  - Pod Security Standards (`restricted`): Non-root containers, drop `ALL` capabilities, read-only root FS where possible.
  - **When to upgrade to `vCluster` or Firecracker/Kata?** If untrusted external code needs cluster-scoped CRDs or stronger kernel isolation.

### B. Fast Spin-Up (< 10s Warm / < 45s Cold)
- **Multi-stage Docker SDK images:** Strip dev build bloat, run `node:alpine`/distroless runtime, share cached npm/layer mirrors in ECR/Harbor inside the same VPC.
- **Warm Pool Pattern:** Keep N (e.g., 25–50) pre-provisioned namespaces running base platform services in a `standby` pool; on developer request, label/claim one immediately and mount/deploy only the customer's thin extension container.
- **EBS / PVC avoidance:** Use ephemeral storage or copy-on-write seeded SQLite/Postgres schemas rather than slow EBS volume provisioning per sandbox.

### C. Cost Control at 3,000+ Customer Scale
1. **TTL & Idle Auto-Sleep:** Track ingress HTTP + CLI WebSocket heartbeats; scale deployments to `0` (`KEDA` / custom controller) after 30 min idle (wake-on-HTTP in ~8s), hard-delete after 24h TTL.
2. **Compute Optimization:** Run ephemeral workloads on **AWS Graviton (ARM64) Spot instances** managed by **Karpenter** (fast bin-packing & consolidation when sandboxes terminate).
3. **VPC Endpoints:** Use S3/ECR VPC Gateway/Interface Endpoints so pulling container images across 400 sandboxes doesn't rack up massive NAT Gateway data-processing charges.

### D. Zero-Downtime & Probe Discipline
- **Startup Probe** gives heavy banking extension pods 60s to boot without liveness killing them prematurely.
- **Readiness Probe** gates wildcard ingress routing until the SDK container binds and passes healthcheck.
- **SIGTERM Handler** cleanly closes active debugger/WebSocket connections during node consolidation.

---

## 4. Failure Modes & Observability
- **Spot Interruption:** Karpenter handles 2-min EC2 Spot termination notice, drains pod gracefully, and reschedules on fallback On-Demand capacity.
- **Runaway Provisioning (Quota Exhaustion):** Enforce max concurrent sandboxes per customer org (e.g., 5/org) + global cluster budget alerts in Datadog.
- **Metrics:** Provisioning p95 duration, image pull failures, idle-reaper savings ($/day), active sandboxes per tenant.

---

## 5. Bar-Raiser Follow-Up Traps
1. *"What stops a developer's custom SDK extension from SSRF-ing AWS EC2 instance metadata (`169.254.169.254`) to steal IAM node credentials?"*
   - **Fix:** Enforce **IMDSv2** (`HttpPutResponseHopLimit: 1`, `HttpTokens: required`) on all nodes + `NetworkPolicy` blocking `169.254.169.254/32` egress + IRSA (IAM Roles for Service Accounts) so sandbox pods have zero AWS IAM permissions.
2. *"Why did your team containerize the Alkami SDK with Docker if developers already had local Node.js?"*
   - **Fix:** Node/OS/banking-dependency version drift across 3,000 external FI developers caused massive support overhead; Docker + K8s ephemeral sandboxes guaranteed parity between local SDK dev, CI, and cloud preview.
