# Design 03 — Alkami SDK: Ephemeral Kubernetes Environments

> **Tracking:** `Version: v3.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`

`★★☆ Should-know` · `Asked ~45/100 (est.) as a design; almost always as a project deep-dive if on your resume` · `India: GCC · Mid-product · Service` · `Also: Dubai · EU · US`

> **Honest framing:** At Alkami I worked on Dockerizing the Alkami SDK and building Kubernetes ephemeral environments — used daily by 3,000+ financial institution customers; it won the Seek the Answer Award (2026) and Fan Favorite at the Hackathon (2026). Every scale number below is an **assumption for the interview**, not a real Alkami metric. The design is how I would present it — swap in the real implementation choices where they differ.

**Interview prompt:** *"Design a self-service platform where any developer gets an isolated, production-like environment for their branch on Kubernetes in about a minute, with a preview URL and automatic cleanup — for a banking platform serving thousands of financial institutions."*

> **Real interview moment:** in GCC and product loops this mostly comes as a project deep-dive: "You mentioned ephemeral environments — walk me through what happens when I run the create command." The usual follow-up: "How do you stop one customer's code from reaching another customer's environment?"

**Theory lives elsewhere:** probes, Dockerfiles, NetworkPolicy basics → [Docker and Kubernetes](../../aws/02-kubernetes-eks-ephemeral-envs.md). Microservices patterns → [Microservices](../04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md). This page is only the design.

## Picture it

Think of a big hotel near a railway station. Some rooms are always made up and ready (warm pool), so check-in takes two minutes. Your key card opens only your room (isolation), each room has a fixed power limit (quota), and housekeeping clears the room after checkout time (TTL cleanup).

That is an ephemeral environment platform: ready rooms, one key per guest, fixed limits, and nobody pays for an empty room.

> **Fun fact:** Kubernetes is Greek for "helmsman" — the person who steers a ship — and "K8s" simply replaces the 8 letters between K and s. The 7 spokes in its logo are a nod to its original Google codename, Project Seven.

## Requirements

**Functional:**

- Create an environment from the CLI, CI or a portal: branch or image tag + SDK version.
- Get an HTTPS preview URL like `env-42.sandbox.example.com`, live logs, and redeploy on push.
- Seeded test data (synthetic banking data — never real customer data).
- Extend, sleep, wake and destroy; list my environments; automatic cleanup.

**Non-functional:** ready in **< 10 s from the warm pool, < 60 s cold**; one environment can never see or slow down another; control plane ~99.5% (it is dev tooling); costs must track usage, not peak.

**Compliance (banking):** no production data or network path in sandboxes; separate AWS account from production; secrets from a secrets manager, never baked into images; signed and scanned images; audit of who created what and when (SOC 2 style).

## Numbers (assumptions for the interview)

| Item | Assumption | Result |
|---|---|---|
| Creates per day | 1,200 environments | ~120/hour over a 10-hour workday |
| Concurrency | 120/hour × ~3 h average life | ~360, plan for **400** |
| Per environment | 1 vCPU, 2 GiB requested | 400 vCPU, 800 GiB |
| Nodes | 32 vCPU / 128 GiB nodes, ~70% packing | ~18 nodes at peak, far fewer at night |
| Image pulls | 1,200 × ~300 MB | ~360 GB/day — keep it off the NAT gateway |

Little's law does the work here: **concurrency = arrival rate × time in system**. That is why TTL and idle sleep matter more than anything else for cost.

## Architecture

```mermaid
flowchart TD
  subgraph DevSide["Developer side"]
    DV["SDK CLI or CI pipeline"]
  end
  subgraph Control["Control plane"]
    API["Sandbox API (Node.js)"]
    DB["Postgres: env records, quotas"]
    JQ["BullMQ provisioning jobs"]
    PV["Provisioner: Helm, reconcile loop"]
    RP["TTL and idle reaper"]
  end
  subgraph EKS["EKS cluster - sandbox AWS account"]
    IN["Wildcard ingress plus TLS"]
    WP["Warm pool: pre-started namespaces"]
    NS["Sandbox namespace: quota, NetworkPolicy"]
    KP["Karpenter: Graviton, Spot"]
  end
  ECR["ECR images via VPC endpoint"]
  DV --> API --> DB
  API --> JQ --> PV
  PV --> WP --> NS
  RP --> NS
  IN --> NS
  NS --> ECR
  KP -.-> NS
```

## Request flow

```mermaid
sequenceDiagram
  participant DV as Developer CLI
  participant API as Sandbox API
  participant DB as Postgres
  participant PV as Provisioner
  participant K8S as EKS cluster
  participant RP as Reaper
  DV->>API: POST /sandboxes (branch, image tag, idempotency key)
  API->>DB: check org quota, insert env as Requested
  API-->>DV: 202 Accepted, env id
  API->>PV: enqueue provision job
  PV->>K8S: claim a warm namespace (label patch)
  PV->>K8S: helm upgrade with SDK image and seed data
  K8S-->>PV: readiness probe passes
  PV->>DB: state Ready, URL saved
  DV->>API: poll or stream status
  API-->>DV: preview URL env-42.sandbox.example.com
  RP->>K8S: idle 30 min - scale to zero, TTL 24 h - delete
```

## Deep dive 1 — Isolation: namespace per environment

The idea is simple: one namespace per environment, locked down from all sides.

```mermaid
flowchart LR
  GW["Wildcard ingress"] -->|"allowed"| P["Sandbox pod: non-root, quota"]
  P -->|"allowed"| MK["Shared mock services"]
  P -->|"allowed"| NP["Package proxy"]
  P -.->|"blocked"| MD["EC2 metadata 169.254.169.254"]
  P -.->|"blocked"| OT["Other sandboxes"]
  P -.->|"blocked"| PR["Production network"]
```

- **NetworkPolicy:** default deny in and out. Allow ingress only from the gateway; egress only to shared mock services and the package proxy. Block `169.254.169.254` (the EC2 metadata address).
- **ResourceQuota + LimitRange:** cap CPU, memory and pod count, so one infinite loop cannot starve the node.
- **Pod Security "restricted":** non-root, no privilege escalation, drop all Linux capabilities.
- **No cloud permissions:** sandbox pods get no IAM role; nodes enforce IMDSv2 with hop limit 1.

| Option | Isolation | Speed and cost | Use when |
|---|---|---|---|
| Namespace per env | Good (shared kernel) | Fastest, cheapest | Our own or partner developers |
| vCluster per env | Better (own API server) | Medium | Devs need CRDs or cluster-admin feel |
| Cluster per customer | Strong | Slow, costly | Contract demands it |
| MicroVM (Kata, Firecracker) | Strongest (own kernel) | Slower start | Truly untrusted code |

## Deep dive 2 — Fast start: Dockerize once, warm pool always

So what makes environments slow? Big images, running migrations on every start, and waiting for new nodes. We fix each one:

- **Dockerize the SDK properly:** multi-stage builds, slim runtime, shared base layers. Build multi-arch images (`docker buildx`) so Graviton (ARM) nodes work.
- **Warm pool:** keep ~25–50 namespaces running base services; a request just claims one and deploys the thin extension on top.
- **Seed data fast:** clone a template database (Postgres `CREATE DATABASE ... TEMPLATE`) instead of running migrations each time.
- **Pre-pull images** on nodes and pull through ECR inside the VPC.
- **Startup probe** gives slow boots time; **readiness** gates traffic until the app is truly up.

## Deep dive 3 — Why this design, not shared staging

This is the "why did you build it" question — answer it as a story.

| Option | Problem |
|---|---|
| One shared staging | Queues of teams, "who broke staging?", config drift |
| Local machine only | "Works on my machine" — Node, OS and dependency versions drift |
| **Ephemeral env per branch** | Parallel testing, same image locally, in CI and in the cloud |

**Why a custom API and not only the ArgoCD ApplicationSet pull-request generator?** ApplicationSet is great for "one env per PR". But we also need on-demand envs from the CLI, per-org quotas, a warm pool and sleep/wake — so a small API owns the lifecycle, and Helm (or GitOps) does the deploy.

## Deep dive 4 — Lifecycle, cleanup and cost

Every environment is a small state machine stored in Postgres: **Requested → Provisioning → Ready → Sleeping → Deleting → Deleted** (or **Failed**). A reconcile loop compares Postgres with the cluster every minute and fixes drift — like a Kubernetes controller.

```mermaid
stateDiagram-v2
  [*] --> Requested
  Requested --> Provisioning
  Provisioning --> Ready
  Provisioning --> Failed
  Ready --> Sleeping: idle 30 min
  Sleeping --> Ready: new request
  Ready --> Deleting: TTL 24 h or user
  Sleeping --> Deleting: TTL 24 h
  Deleting --> [*]
```

- **Idle sleep:** no HTTP requests or CLI heartbeat for 30 min → scale to zero; wake on the next request (KEDA HTTP add-on or our own proxy).
- **TTL:** hard delete after 24 h unless extended. Delete external things first (DNS, database), then the namespace.
- **Karpenter:** packs pods tightly, removes empty nodes, prefers Spot with On-Demand fallback.
- **VPC endpoints** for ECR and S3, so 360 GB/day of pulls skip NAT gateway charges.

## Failure modes and fixes

| Failure | What you see | Fix |
|---|---|---|
| Spot node reclaimed | Env restarts | Karpenter drains on the 2-min notice; On-Demand fallback |
| Namespace stuck "Terminating" | Leaked resources | Reaper deletes external resources, then removes finalizers |
| Registry pull limits or slow pulls | `ImagePullBackOff` | ECR pull-through cache, pre-pulled base images |
| One org spins up 200 envs | Cluster full | Per-org and per-user caps in the API |
| TLS certificate per env | Let's Encrypt rate limit hit | One wildcard cert via cert-manager DNS-01 |
| Liveness checks the database | Mass restarts on a DB blip | Liveness checks only the process; deps go in readiness |

## Evaluation and observability

- **Platform SLOs:** provision time p50/p95 (split by stage: claim, deploy, ready), success rate, warm-pool hit rate.
- **Cost:** cost per environment-hour (Kubecost or AWS split cost allocation), idle %, reaper savings per day.
- **Health:** active envs per org, image pull time, pending pods (a signal that Karpenter is short of capacity).
- **Developer feedback:** time from push to preview URL — the number developers actually feel.

## Cost

Assumed ~$1.3/hour for a 32 vCPU / 128 GiB Graviton node on-demand *(rough, as of Dec 2026 — check the AWS pricing page)*. 18 nodes all day = 18 × $1.3 × 24 ≈ **$560/day**.

| Lever | Effect (rough) |
|---|---|
| Scale nodes down outside working hours | ~halves node hours |
| Spot instances for sandboxes | Often 50–70% cheaper than On-Demand |
| Idle sleep plus TTL | Pay for used environments, not forgotten ones |
| Graviton (ARM) nodes | Lower price per vCPU than x86 |
| VPC endpoints | No NAT data-processing charge on image pulls |

## Say it in 2 minutes

> "At Alkami I worked on Dockerizing our SDK and building Kubernetes ephemeral environments. It's used daily by 3,000+ financial institution customers, and it won two 2026 awards: Seek the Answer and Hackathon Fan Favorite.
>
> The problem it solves is the classic one: shared staging queues and 'works on my machine' drift. Dockerizing the SDK gave one image for local, CI and cloud. The design I'd present on top: a small Node.js API lets a developer create an environment from the CLI or CI. It checks quotas, records the environment in Postgres, and a BullMQ job claims a warm namespace and deploys the branch with Helm. A wildcard ingress gives a preview URL.
>
> Isolation is namespace per environment: default-deny NetworkPolicy, ResourceQuota, restricted pod security and no cloud permissions — all in a separate AWS account with synthetic data only. Cost is controlled by idle sleep after 30 minutes, a 24-hour TTL, and Karpenter on Graviton Spot nodes. The numbers I'd watch are provision time, warm-pool hit rate and cost per environment-hour."

## Follow-up traps (the grill, easy to hard)

- *"Why Docker if developers already have Node.js?"* → Version drift across many external developers; one image gives the same runtime locally, in CI and in the cloud.
- *"Why namespace isolation, not a cluster per customer?"* → Shared-kernel risk is acceptable for known developers with no prod data; a cluster each is slow and costly. Untrusted code → microVMs.
- *"Should the liveness probe check Postgres?"* → Never. A 3-second DB blip would restart every pod; dependencies belong in readiness.
- *"Can SDK code steal node credentials via the metadata IP?"* → No: NetworkPolicy blocks `169.254.169.254`, IMDSv2 hop limit is 1, and pods have no IAM role.
- *"How do you stop real customer data getting in?"* → Separate AWS account, egress deny to production, synthetic seed data only.
- *"Spot interruption during a demo?"* → Mark demo envs On-Demand only via a node selector; everything else stays on Spot.
