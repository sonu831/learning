# Docker & Kubernetes (EKS) for Interviews

> **Tracking:** `Version: v3.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`

**Why this chapter matters:** every lead/architect loop in India (service, GCC, mid-product) has a Docker + Kubernetes block — probes, limits, scaling, rollouts and "how do you debug CrashLoopBackOff". For you it is also a headline story: Alkami SDK Dockerization and K8s ephemeral environments used daily by 3,000+ financial institution customers.

**Read first (must-know):** C1–C9, C11, C12 · all ★★★ questions · **Skip if short on time:** Q21, Q23 · AWS side (IAM, VPC, cost): [AWS](01-aws-saa-and-microservices-qna.md) · Full system design of the sandboxes: [Ephemeral K8s sandboxes (Alkami)](../staff-architect-forge/05-month4-staff-system-design/03-alkami-k8s-ephemeral-sandboxes.md)

K8s versions and AWS add-ons move fast — facts here are *(as of Dec 2026)*.

**The big picture — from code to a running, scaled pod.** Each box is a concept below.

```mermaid
flowchart TD
  CODE["Code + Dockerfile"] --> CI["CI: multi-stage build, scan - C1, C2"]
  CI --> ECR["ECR: image by digest"]
  ECR --> ARGO["ArgoCD + Helm: Git is truth - C10"]
  ARGO --> API["EKS control plane: API server, etcd - C3"]
  API --> NS["Namespace: RBAC, NetworkPolicy, quota - C9"]
  NS --> DEP["Deployment: pods with probes and limits - C4, C6, C7"]
  ING["ALB + Ingress - C4"] --> DEP
  HPA["HPA or KEDA: more pods - C8"] -.-> DEP
  KAR["Karpenter: more nodes - C8"] -.-> DEP
```

---

# Part A — Concepts in plain English

## C1. Containers vs VMs, and image layers `★★★ Must-know`

> **Think first:** a bank developer says "works on my laptop, fails in CI". How does a container image end that argument?

- **What it is:** a **VM** (virtual machine) runs a full guest OS on virtual hardware. A **container** is just a process on the host's Linux kernel, isolated with namespaces (what it can see) and cgroups (how much CPU/RAM it can use). An **image** is the read-only template — a stack of **layers**, one per `COPY`/`RUN` step.
- **Why we need it:** "works on my machine" disappears — the same image runs on a laptop, in CI and in production. Containers start in seconds and pack densely.
- **Picture it:** a VM is a separate house with its own kitchen. A container is a room in a PG — private room, shared building plumbing (kernel).

```mermaid
flowchart TD
  subgraph VMBOX["VM stack"]
    HW1["Hardware"] --> HV["Hypervisor"] --> GOS["Guest OS per VM"] --> A1["App"]
  end
  subgraph CBOX["Container stack"]
    HW2["Hardware"] --> OS["Shared host kernel"] --> RT["containerd"] --> A2["App + libs"]
  end
```

- Layers are cached: if `package.json` didn't change, `npm ci` is reused. So copy `package*.json` **before** the source code.
- Containers share the kernel, so isolation is weaker than VMs — this matters for untrusted code (see C12).
- **Real use case:** a bank's Node API image built once in CI, promoted unchanged dev → staging → prod. **From my projects:** this is exactly what you built — Alkami SDK Dockerization. The point of an SDK image is that developers at 3,000+ FI customers get one identical environment for local work, CI and cloud previews.

> **Quick check:**
> 1. Which two Linux features isolate a container?
> 2. True or false: containers are as isolated as VMs — why?
> 3. Every small code change re-runs a 3-minute `npm ci`. What do you fix in the Dockerfile?

> **Answers:** 1. Namespaces (what it sees) and cgroups (how much CPU/RAM). 2. False — they share the host kernel; untrusted code needs micro-VMs (C12). 3. `COPY package*.json` and `npm ci` before `COPY . .`, so the layer is cached.

## C2. Production Dockerfile: multi-stage, non-root, scanned `★★★ Must-know`

> **Think first:** your Node image is 1.1 GB and pulls slowly for every new ephemeral environment. How do you shrink it?

- **What it is:** a **multi-stage** build uses one stage with compilers and dev dependencies to build, and copies only the output into a small runtime stage.
- **Why we need it:** smaller images pull faster and have fewer CVEs (known vulnerabilities). Build tools and secrets never ship. Non-root limits damage if a dependency has an RCE (remote code execution) bug.
- **Picture it:** a sweet shop's kitchen vs the display counter. Customers only see the finished boxes, not the gas stove and raw sugar sacks.

```mermaid
flowchart LR
  SRC["Source + package.json"] --> B["Stage 1 builder: npm ci, tsc, prune dev deps"]
  B -->|"copy dist and prod deps only"| R["Stage 2 runtime: node alpine, USER node"]
  R --> SCAN["CI: Trivy or Snyk, fail on critical"] --> ECR["Push to ECR, pin digest"]
```

```dockerfile
# Stage 1: build (devDependencies, TypeScript compiler)
FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build && npm prune --omit=dev

# Stage 2: minimal non-root runtime (~120 MB instead of ~1.1 GB)
FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder --chown=node:node /app/dist ./dist
COPY --from=builder --chown=node:node /app/node_modules ./node_modules
COPY --from=builder --chown=node:node /app/package.json ./
USER node
EXPOSE 3000
CMD ["node", "dist/server.js"]
```

- **Also:** `.dockerignore` (exclude `node_modules`, `.env`, `.git`); never bake `.env` secrets into layers; pin base image by digest; read-only root filesystem in the pod; distroless runtime for even fewer packages.
- Exec-form `CMD` makes Node PID 1 so it receives SIGTERM ([Node.js C7](../nodejs/01-nodejs-internals-eventloop-streams.md#C7)).
- **Real use case:** smaller images cut ECR storage, CI build time and pod pull time — this adds up when many environments pull images every day.

> **Fun fact:** Docker was first shown publicly in a 5-minute lightning talk at PyCon in March 2013. And Kubernetes removed "dockershim" in v1.24 (2022) — yet Docker-built images still run fine, because they follow the OCI (Open Container Initiative) image standard.

> **Quick check:**
> 1. What goes in the builder stage, and what reaches the runtime stage?
> 2. True or false: baking `.env` into the image is fine if the registry is private — why?
> 3. Node never receives SIGTERM in the pod. Which Dockerfile line do you check?

> **Answers:** 1. Builder: dev deps, `tsc`, build, prune; runtime: only `dist`, prod `node_modules`, `package.json`, `USER node`. 2. False — secrets stay in layers; anyone who pulls can read them. 3. `CMD` — use exec form `["node", "dist/server.js"]`.

## C3. Kubernetes architecture in one picture `★★★ Must-know`

> **Think first:** a node dies at 2 AM with 3 payments pods on it. Who brings them back, and how?

- **What it is:** Kubernetes (K8s) keeps your **desired state** (e.g. "3 copies of payments-api v2") true. The **control plane** decides; **worker nodes** run pods.
- **Why we need it:** at 50 services × 3 environments, humans can't restart crashed containers, place them on machines and roll out versions by hand.
- **Picture it:** a railway control room (control plane) and stations (nodes). The control room keeps the timetable (etcd), assigns platforms (scheduler) and fixes delays (controllers); station masters (kubelets) run the trains.

```mermaid
flowchart TD
  U["kubectl, ArgoCD, CI"] --> API["kube-apiserver"]
  subgraph CP["Control plane, managed by EKS"]
    API --> ETCD["etcd: cluster state"]
    API --> SCH["Scheduler: picks a node"]
    API --> CM["Controller manager: desired vs actual"]
  end
  API --> KL["kubelet on each node"] --> CR["containerd runs pods"]
  KP["kube-proxy or CNI: Service routing"] --> CR
```

- Everything talks through the **API server**; state lives only in **etcd**. Controllers run a loop: "see actual → compare with desired → fix".
- On **EKS**, AWS runs the control plane across AZs; you run (or let AWS manage) the nodes. Pods get VPC IPs via the AWS VPC CNI.
- **Real use case:** a node dies at 2 AM; the ReplicaSet controller sees 2 of 3 pods, the scheduler places a new one elsewhere — nobody is paged.

> **Quick check:**
> 1. Where does all cluster state live?
> 2. True or false: the scheduler starts the containers on a node — why?
> 3. On EKS, who runs the control plane?

> **Answers:** 1. In etcd, reached only via the API server. 2. False — the scheduler only picks a node; the kubelet runs the pod via containerd. 3. AWS, across AZs; you run (or let AWS manage) the nodes.

## C4. Pod, Deployment, Service, Ingress, ConfigMap, Secret `★★★ Must-know`

> **Think first:** pods die and get new IPs all day. How does the checkout service always find payments?

- **What it is:** **Pod** = smallest unit, one or more containers sharing network and volumes. **ReplicaSet** keeps N pods alive. **Deployment** manages ReplicaSets for rolling updates. **Service** = stable virtual IP + DNS name in front of changing pods. **Ingress** = HTTP routing from outside to Services. **ConfigMap/Secret** = config and sensitive values injected as env vars or files.
- **Why we need it:** pods die and get new IPs all the time; Services and Ingress give clients something stable to call.
- **Picture it:** pods are delivery riders who change daily; the Service is the restaurant's fixed phone number; Ingress is the mall's main gate directing you to the right shop.

```mermaid
flowchart TD
  C["Client"] --> ALB["ALB from AWS Load Balancer Controller"]
  ALB --> ING["Ingress rule: api.bank.com/payments"]
  ING --> SVC["Service payments: ClusterIP + DNS"]
  SVC --> P1["Pod v2"]
  SVC --> P2["Pod v2"]
  DEP["Deployment"] --> RS["ReplicaSet v2: keep 2 pods"] --> P1
  CMS["ConfigMap and Secret"] -.-> P1
```

- **Service types:** `ClusterIP` (internal, default) · `NodePort` (port 30000–32767 on every node) · `LoadBalancer` (cloud LB, e.g. NLB) · headless (`clusterIP: None`, direct pod DNS for StatefulSets). CoreDNS gives names like `payments.prod.svc.cluster.local`.
- **Secrets** are only base64-encoded by default. Turn on KMS envelope encryption for etcd on EKS, or sync from AWS Secrets Manager (External Secrets Operator / Secrets Store CSI driver).
- **Gateway API** is the newer, more expressive successor to Ingress *(as of Dec 2026)*.
- **Real use case:** wildcard Ingress `*.sandbox.example.com` routes each preview URL to its own namespace's Service.

> **Quick check:**
> 1. Which object keeps N pods alive, and which one manages it for rolling updates?
> 2. True or false: Kubernetes Secrets are encrypted by default — why?
> 3. Each PR preview needs its own URL. What routes `*.sandbox.example.com`?

> **Answers:** 1. ReplicaSet; Deployment. 2. False — only base64; turn on KMS envelope encryption or sync from Secrets Manager. 3. A wildcard Ingress rule to each namespace's Service.

## C5. StatefulSet, DaemonSet, Job, CronJob `★★☆ Should-know`

- **What it is:** different controllers for different workload shapes.
- **Why we need it:** a database replica, a log agent and a nightly report each need different guarantees.
- **Picture it:** Deployment = interchangeable delivery riders; StatefulSet = numbered bank lockers (locker 0 always has its own contents); DaemonSet = one guard per building; Job = a one-time painter; CronJob = the daily newspaper.

```mermaid
flowchart TD
  W{"Workload shape?"} -->|"stateless API"| D["Deployment"]
  W -->|"stable name + own disk"| S["StatefulSet: pod-0, pod-1, own PVC"]
  W -->|"one per node"| DS["DaemonSet: log or metrics agent"]
  W -->|"run to completion"| J["Job, or CronJob on schedule"]
```

| Kind | Identity and storage | Typical use |
|---|---|---|
| Deployment | Random names, shared or none | Node.js APIs, workers |
| StatefulSet | `name-0`, `name-1`; own PVC each; ordered start | Kafka, RabbitMQ, self-run Postgres |
| DaemonSet | One pod per node | Fluent Bit, Datadog agent, CNI |
| Job / CronJob | Runs until success; retries | Migrations, nightly reports, TTL reaper |

- **Real use case:** in an ephemeral-environment platform, a CronJob (or controller) is the "TTL reaper" that deletes expired environments.

## C6. Probes: startup, readiness, liveness `★★★ Must-know`

> **Think first:** Redis restarts for 3 seconds, and all 50 API pods restart with it. What was in the probe?

- **What it is:** health checks the kubelet runs. **Startup** — "has the app finished booting?" (other probes wait). **Readiness** — "can this pod take traffic now?" (fail = removed from Service endpoints). **Liveness** — "is the process stuck?" (fail = container restarted).
- **Why we need it:** without them K8s sends traffic to pods still booting, and never restarts a deadlocked process.
- **Picture it:** readiness is the shop's "open/closed" board; liveness is checking the shopkeeper is conscious. If the supplier's truck is late, you flip the board — you don't call an ambulance for the shopkeeper.

```mermaid
flowchart TD
  ST["Startup probe passes, up to 60 s for slow boot"] --> RD{"Readiness: DB pool ready?"}
  RD -->|pass| EP["In Service endpoints, gets traffic"]
  RD -->|fail| OUT["Removed from endpoints, not restarted"]
  ST --> LV{"Liveness: event loop alive?"}
  LV -->|fail 3 times| RS["Container restarted"]
```

- **The cascading-restart trap:** never check Postgres or Redis in **liveness**. If Redis blips for 3 seconds, every healthy pod fails liveness and restarts at once — a 3-second blip becomes a 10-minute outage with cold caches. Check dependencies in readiness (or handle with circuit breakers).
- Liveness should hit a cheap in-process endpoint; keep timeouts lenient so a busy event loop isn't killed.
- During SIGTERM, fail readiness first, then drain ([Node.js C7](../nodejs/01-nodejs-internals-eventloop-streams.md#C7)).
- **From my projects:** for ephemeral environments like Alkami's, readiness is what should gate a preview URL until the SDK container is really up, and a startup probe protects slow first boots.

> **Real interview moment:** "Should your liveness probe check the database?" is one of the most reported K8s questions in Indian GCC and product loops. The follow-up: "So what happens to 50 pods when Redis restarts?" — walk through the cascade.

> **Spot the bug:** this probe setup made the Redis blip a 10-minute outage.
```yaml
livenessProbe:
  httpGet: { path: /health/deps, port: 3000 }   # pings Postgres + Redis
  periodSeconds: 5
  failureThreshold: 3
readinessProbe:
  httpGet: { path: /livez, port: 3000 }
```
> **Answers:** dependencies are checked in **liveness**, so a Redis blip restarts every pod at once. Swap them: liveness → cheap in-process `/livez`; readiness → `/health/deps` (or handle with circuit breakers).

> **Quick check:**
> 1. Which probe protects a slow first boot?
> 2. True or false: when readiness fails, Kubernetes restarts the container — why?
> 3. The SDK container needs 90 s on first boot and keeps getting killed. What do you add?

> **Answers:** 1. The startup probe. 2. False — the pod is only removed from Service endpoints; liveness failure restarts. 3. A startup probe whose `failureThreshold × periodSeconds` covers 90 s.

## C7. Requests, limits, OOMKilled and QoS `★★★ Must-know`

> **Think first:** a payments pod shows 14 restarts and exit code 137. What happened?

- **What it is:** **request** = what the scheduler reserves for the pod. **Limit** = the hard ceiling. Go over the **memory** limit → container is **OOMKilled** (exit code 137). Go over the **CPU** limit → **throttled**, not killed.
- **Why we need it:** without requests the scheduler overpacks nodes; without memory limits one leaky pod can starve the node.
- **Picture it:** request is your reserved seat in a train; limit is the maximum luggage allowed — extra luggage (memory) gets you thrown off, a slower walk (CPU) just delays you.

```mermaid
flowchart TD
  P["Pod spec: requests and limits"] --> Q{"QoS class"}
  Q -->|"requests equal limits"| G["Guaranteed: evicted last"]
  Q -->|"requests below limits"| B["Burstable"]
  Q -->|"nothing set"| BE["BestEffort: evicted first"]
  B --> M["Memory above limit: OOMKilled 137"]
  B --> C["CPU above limit: throttled, latency rises"]
```

- Set Node's `--max-old-space-size` to ~75% of the memory limit so GC runs before the kernel kills the pod.
- CPU limits cause throttling in 100 ms windows; many teams set CPU requests but no CPU limit for latency-sensitive APIs, and always set memory limits.
- **LimitRange** gives default requests/limits per namespace; **ResourceQuota** caps the namespace total.
- **Example:** limit 512 Mi, heap grows to 600 Mi → `OOMKilled`, restart count climbs → raise limit only after checking for a leak ([Node.js C6](../nodejs/01-nodejs-internals-eventloop-streams.md#C6)).

> **Spot the bug:** this payments pod is evicted first and sometimes starves its node.
```yaml
containers:
  - name: payments-api
    image: payments-api@sha256:ab12
    ports: [{ containerPort: 3000 }]
    # no resources block
```
> **Answers:** no requests or limits → BestEffort QoS (evicted first), the scheduler overpacks, a leak can eat the node. Fix: `requests: {cpu: 250m, memory: 512Mi}`, `limits: {memory: 512Mi}`, heap ≈ 75%; LimitRange gives defaults.

> **Quick check:**
> 1. What happens above the memory limit, and above the CPU limit?
> 2. True or false: requests equal to limits gives BestEffort QoS — why?
> 3. The memory limit is 512 Mi. What `--max-old-space-size` do you set?

> **Answers:** 1. Memory: OOMKilled (137); CPU: throttled, not killed. 2. False — that is Guaranteed; BestEffort means nothing set. 3. About 384 (≈75% of the limit).

## C8. Autoscaling: HPA, KEDA, Cluster Autoscaler, Karpenter `★★★ Must-know`

> **Think first:** Diwali sale: HPA asks for 40 more pods, but they stay Pending. What is missing?

- **What it is:** **HPA** (Horizontal Pod Autoscaler) adds/removes pods on CPU, memory or custom metrics. **KEDA** (Kubernetes Event-Driven Autoscaling) scales on event sources like queue length and can scale to **zero**. **Cluster Autoscaler** and **Karpenter** add/remove **nodes** when pods can't fit.
- **Why we need it:** pods scale in seconds, but only if there are nodes to place them on — you need both layers.
- **Picture it:** HPA opens more billing counters; Karpenter rents more floor space when counters don't fit; KEDA opens counters only when the token queue grows, and shuts all of them at night.

```mermaid
flowchart TD
  M["Metrics: CPU, RPS, SQS or RabbitMQ depth"] --> H["HPA or KEDA: more pod replicas"]
  H --> PEND{"Pods Pending, no room?"}
  PEND -->|yes| K["Karpenter: launch right-sized node, Spot or On-Demand"]
  K --> RUN["Pods scheduled"]
  IDLE["Low usage"] --> CON["Karpenter consolidation: remove nodes"]
```

- **Cluster Autoscaler** resizes pre-defined node groups; **Karpenter** picks instance types per pending pod, mixes Spot/On-Demand and Graviton, and consolidates — usually faster and cheaper on EKS.
- **VPA** (Vertical Pod Autoscaler) recommends right-sized requests; don't let VPA and HPA fight on the same CPU metric.
- **Real use case:** queue workers scale on RabbitMQ/SQS depth with KEDA; idle preview environments scale to zero after 30 minutes.

> **Quick check:**
> 1. HPA vs Karpenter — what does each add?
> 2. True or false: plain HPA scales a queue worker to zero at night — why?
> 3. A queue worker should scale on RabbitMQ depth. Which tool?

> **Answers:** 1. HPA adds pods; Karpenter adds nodes. 2. False — KEDA scales to zero on event sources like queue length. 3. KEDA.

## C9. Namespaces, RBAC, NetworkPolicy, quotas, pod identity `★★★ Must-know`

> **Think first:** Bank A's and Bank B's sandbox pods share one EKS cluster. What stops A's code from calling B's pod?

- **What it is:** the multi-tenancy toolbox. **Namespace** = a folder for resources. **RBAC** (Role-Based Access Control) = who can do what via the API. **NetworkPolicy** = pod-level firewall. **ResourceQuota/LimitRange** = resource caps. **Pod Security Standards** (`restricted`) = no root, no privilege escalation. **IRSA / EKS Pod Identity** = AWS permissions per pod.
- **Why we need it:** in a shared cluster, one team's or customer's mistake must not affect another — a must for fintech.
- **Picture it:** an apartment society — flats (namespaces), keys per resident (RBAC), walls between flats (NetworkPolicy), water quota per flat (ResourceQuota), society rules (Pod Security).

```mermaid
flowchart TD
  DEV["External developer or CI"] -->|"HTTPS star.sandbox"| GW["Ingress or Envoy Gateway"]
  subgraph CL["EKS cluster"]
    subgraph NS1["Namespace bank-a-pr42, quota 2 CPU 4 GB"]
      PA["SDK pod: non-root, read-only FS"]
    end
    subgraph NS2["Namespace bank-b-pr19, quota 2 CPU 4 GB"]
      PB["SDK pod: non-root, read-only FS"]
    end
    NP["NetworkPolicy: deny cross-namespace, block 169.254.169.254"] -.-> NS1
  end
  GW --> PA
  GW --> PB
```

- **NetworkPolicy:** default deny all ingress and egress; allow only from the gateway and to approved shared services; block `169.254.169.254/32` (EC2 metadata). Needs a CNI that enforces it (VPC CNI network policy, Calico, Cilium).
- **Pod Security:** `runAsNonRoot: true`, `allowPrivilegeEscalation: false`, drop `ALL` capabilities, read-only root FS.
- **IRSA / Pod Identity:** service account → IAM role; sandbox pods get zero AWS permissions ([AWS C9](01-aws-saa-and-microservices-qna.md#C9)).
- **From my projects:** this is the isolation model to explain for Alkami-style ephemeral environments — namespace per environment with policy, quota and hardened pods (design in [Ephemeral K8s sandboxes](../staff-architect-forge/05-month4-staff-system-design/03-alkami-k8s-ephemeral-sandboxes.md)).

> **Quick check:**
> 1. Which tool is the pod-level firewall, and which caps a namespace's total CPU and RAM?
> 2. True or false: a NetworkPolicy works on any CNI — why?
> 3. Sandbox code must never reach node credentials. Which egress IP do you block?

> **Answers:** 1. NetworkPolicy; ResourceQuota. 2. False — the CNI must enforce it (VPC CNI network policy, Calico, Cilium). 3. `169.254.169.254/32` (EC2 metadata).

## C10. Rollouts, Helm and GitOps `★★★ Must-know`

> **Think first:** someone ran `kubectl edit` on prod and nobody knows what changed. How would GitOps prevent that?

- **What it is:** **Rolling update** replaces pods gradually. **Blue-green** runs old and new side by side and switches traffic at once. **Canary** sends a small % to the new version first. **Helm** packages K8s YAML as a versioned, templated chart. **GitOps (ArgoCD)** = Git is the source of truth; ArgoCD keeps the cluster in sync with it.
- **Why we need it:** safe releases with fast rollback, and no "who ran kubectl on prod?" mysteries.
- **Picture it:** canary is tasting one spoon before serving the whole biryani; GitOps is the restaurant's written recipe — any cook's change must go through the recipe book.

```mermaid
flowchart TD
  PR["PR merged: image tag bumped in Git"] --> ARGO["ArgoCD detects change"]
  ARGO --> HELM["Render Helm chart with env values"]
  HELM --> CAN["Canary 10 percent via Argo Rollouts"]
  CAN --> CHK{"Error rate and p99 OK?"}
  CHK -->|yes| FULL["Promote to 100 percent"]
  CHK -->|no| RB["Auto rollback"]
```

| Strategy | How | Trade-off |
|---|---|---|
| Rolling (default) | `maxSurge`/`maxUnavailable` 25% | Simple; two versions live briefly |
| Blue-green | Full new stack, switch Service | Instant rollback; double capacity |
| Canary | 1% → 10% → 100% with metrics | Safest; needs good metrics |

- **Helm vs Kustomize:** Helm = templates + values + releases (good for reusable charts); Kustomize = plain YAML overlays per environment.
- **PodDisruptionBudget** keeps a minimum number of pods up during node drains and upgrades.
- **From my projects:** ephemeral environments are a natural fit for templated charts — same chart, different values per customer or PR.

> **Fun fact:** "Kubernetes" is Greek for helmsman or pilot, and "K8s" simply counts the 8 letters between K and s. It grew out of Google's internal Borg system and was open-sourced in 2014.

> **Quick check:**
> 1. Rolling vs blue-green vs canary — one line each.
> 2. True or false: blue-green needs no extra capacity — why?
> 3. A node drain during an upgrade took down all 3 pods of a service. What object prevents it?

> **Answers:** 1. Rolling: replace pods gradually; blue-green: switch all traffic to a full new stack; canary: small % first, then grow. 2. False — double capacity while both run. 3. A PodDisruptionBudget.

## C11. Troubleshooting: CrashLoopBackOff, ImagePullBackOff, Pending `★★★ Must-know`

> **Think first:** a pod is in CrashLoopBackOff during a live screen-share round. What are your first three commands?

- **What it is:** the three pod states you will be asked to debug live.
- **Why we need it:** "your pod is in CrashLoopBackOff — walk me through it" tests real hands-on experience, not theory.
- **Picture it:** a doctor's order — symptoms (`get pods`), history (`describe` events), tests (`logs --previous`), then treatment.

```mermaid
flowchart TD
  S["kubectl get pods"] --> CLB{"CrashLoopBackOff?"}
  CLB -->|yes| L["logs --previous, exit code: 137 OOM, 1 app error, 143 SIGTERM"]
  S --> IPB{"ImagePullBackOff?"}
  IPB -->|yes| I["Wrong tag, no ECR pull rights, wrong CPU arch"]
  S --> PD{"Pending?"}
  PD -->|yes| R["describe pod: no CPU or memory, taints, quota, PVC unbound"]
```

- **CrashLoopBackOff:** the container starts and exits; restart delay doubles up to 5 minutes. Causes: missing env/secret, bad config, failing migration, liveness too aggressive, OOM.
- **ImagePullBackOff:** typo in tag, private registry without pull permission, Docker Hub rate limit, amd64-only image on Graviton (arm64) nodes — build multi-arch images.
- **Pending:** requests bigger than any node, node selector/taint mismatch, namespace quota hit, PVC not bound. Karpenter logs show why no node was added.
- **Toolkit:** `kubectl describe`, `get events --sort-by=.lastTimestamp`, `logs -p`, `top pod`, `exec`, ephemeral debug containers (`kubectl debug`).

> **Quick check:**
> 1. What do exit codes 137 and 143 mean?
> 2. True or false: ImagePullBackOff always means a wrong tag — why?
> 3. A pod is Pending and `describe` says "Insufficient memory". What do you look at?

> **Answers:** 1. 137 = OOMKilled; 143 = SIGTERM. 2. False — also no ECR pull rights, Docker Hub rate limit, or an amd64 image on Graviton (arm64). 3. Requests vs node sizes, quota, and why Karpenter added no node.

## C12. Ephemeral environments per customer or PR `★★★ Must-know`

> **Think first:** 3,000+ FI developers each want a private preview of their SDK extension. How do you keep it fast, isolated and cheap?

- **What it is:** short-lived, isolated copies of an app (or SDK + mocked platform) created per pull request or per customer developer, with a preview URL, and deleted automatically.
- **Why we need it:** developers test real integrations without sharing a fragile "staging", and nothing lives forever to burn money.
- **Picture it:** a wedding hall booked per function — decorated for you, cleaned and handed to the next party after the event.

```mermaid
flowchart TD
  T["CLI, CI or portal request"] --> CTL["Control plane API: auth, tenant quota"]
  CTL --> POOL{"Warm namespace in pool?"}
  POOL -->|yes| CLAIM["Claim it, deploy thin extension, seconds"]
  POOL -->|no| NEW["Create namespace from Helm chart, policies, quota"]
  CLAIM --> URL["Wildcard Ingress preview URL"]
  NEW --> URL
  URL --> IDLE["Idle 30 min: scale to zero via KEDA"]
  IDLE --> TTL["TTL reaper deletes after 24 h"]
```

- **Four controls:** (1) namespace per environment + default-deny NetworkPolicy, metadata IP blocked; (2) ResourceQuota + LimitRange so one runaway build can't hurt others; (3) Pod Security `restricted`; (4) warm pool + idle scale-to-zero + TTL reaper.
- **Speed:** small multi-stage images, images pre-pulled on nodes, registry in the same region, avoid per-environment EBS volumes.
- **Cost:** Karpenter with Graviton/Spot for this interruption-tolerant work; per-org concurrency caps; budget alerts.
- **Stronger isolation** for untrusted code: vCluster (own API server per tenant) or Kata/Firecracker micro-VMs (own kernel).
- The numbers above (warm pool, 30 min idle, 24 h TTL) are design targets from [Ephemeral K8s sandboxes](../staff-architect-forge/05-month4-staff-system-design/03-alkami-k8s-ephemeral-sandboxes.md), not measured results.
- **From my projects:** this is exactly what you built at Alkami — SDK Dockerization and K8s ephemeral environments used daily by 3,000+ financial institution customers (Seek the Answer Award and Fan Favorite Hackathon, 2026).

> **Real interview moment:** when your resume says "ephemeral environments", expect "design it for thousands of customers" in the system design round. Next comes "how do you stop one customer's code from reaching another's — or AWS credentials?" Lead with namespaces + NetworkPolicy + IMDSv2 + pod-level roles.

> **Quick check:**
> 1. Name the four controls of an ephemeral-environment platform.
> 2. True or false: namespaces are strong enough isolation for untrusted customer code — why?
> 3. Environments are left running over a weekend. What cleans them up?

> **Answers:** 1. Namespace + default-deny NetworkPolicy; ResourceQuota + LimitRange; Pod Security `restricted`; warm pool + scale-to-zero + TTL reaper. 2. False — shared kernel; use vCluster or Kata/Firecracker micro-VMs. 3. Idle scale-to-zero (KEDA) and the 24 h TTL reaper.

> **Draw from memory:** code to a running, scaled pod. Must show: multi-stage build + scan, ECR, ArgoCD + Helm, control plane, namespace with RBAC/NetworkPolicy/quota, Deployment with probes and limits, HPA + Karpenter. Check against the big-picture diagram at the top (C1–C10).

---

# Part B — Interview questions

## Q1. Liveness vs readiness vs startup — should liveness check the DB?
`★★★ Must-know` · `Asked ~82/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**Concept:** C6 · **In one line:** startup protects boot, readiness controls traffic, liveness restarts stuck processes — never put dependencies in liveness.
> **Say it:** "Startup gives slow boots time before other probes start. Readiness decides whether the pod is in Service endpoints — I fail it during boot, when the DB pool isn't ready, and during SIGTERM drain. Liveness only asks 'is my process stuck?'. If liveness checks Redis and Redis blips for 3 seconds, every pod restarts together and a blip becomes a 10-minute outage."

**Traps:** *"Readiness fails on all pods at once?"* → Service has zero endpoints → full outage too; degrade gracefully instead of failing readiness for a non-critical dependency.

## Q2. A pod is in CrashLoopBackOff — how do you debug?
`★★★ Must-know` · `Asked ~80/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**Concept:** C11 · **In one line:** describe for events and exit code, logs `--previous`, then fix config, secret, OOM or probe.
> **Say it:** "First kubectl describe pod — events and last state with exit code. 137 means OOMKilled or killed, 1 means app error, 143 means it got SIGTERM. Then logs with --previous to see the crashed container's output. Usual causes: missing env var or secret, failed DB migration, wrong command, OOM, or a liveness probe killing a slow start. If needed, kubectl debug with an ephemeral container."

**Traps:** *"Logs are empty?"* → it crashed before logging; check command/entrypoint, image arch, mounted config.

## Q3. Containers vs virtual machines?
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Concept:** C1 · **In one line:** VMs virtualise hardware with a full OS each; containers are isolated processes sharing the host kernel — lighter, faster, weaker isolation.
> **Say it:** "A VM carries its own OS on a hypervisor, so it's heavy but strongly isolated. A container is a process isolated by Linux namespaces and limited by cgroups, sharing the host kernel — it starts in seconds and many fit on one node. For untrusted code I'd add stronger isolation like micro-VMs."

**Traps:** *"Can a Linux container run on a Windows kernel?"* → not natively; Docker Desktop uses a Linux VM underneath.

## Q4. How do Docker image layers work, and how do you make images small?
`★★★ Must-know` · `Asked ~62/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU · US`

**Concept:** C1, C2 · **In one line:** each instruction adds a cached layer; order for cache hits, multi-stage builds, slim base, prune dev dependencies.
> **Say it:** "Each COPY or RUN creates a layer, cached until its inputs change. I copy package files and run npm ci before copying source, so code changes don't reinstall dependencies. Multi-stage builds ship only dist and production node_modules on an alpine or distroless base — a Node image can go from about 1.1 GB to about 120 MB."

**Traps:** *"Delete a file in a later layer — is the image smaller?"* → no; it's still in the earlier layer.

## Q5. Write a production Dockerfile for a Node.js service.
`★★★ Must-know` · `Asked ~68/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Concept:** C2 (Dockerfile) · **In one line:** builder stage with `npm ci` and build, runtime stage on slim base with only prod files, `USER node`, exec-form `CMD`.
> **Say it:** "Stage one installs all dependencies, builds TypeScript and prunes dev dependencies. Stage two starts from node alpine, copies only dist, production node_modules and package.json with node ownership, sets NODE_ENV production, switches to USER node, and runs node directly in exec form so SIGTERM reaches it. This is the standard I hold Node images to, including SDK images like Alkami's."

**Traps:** *"Why not `npm install`?"* → `npm ci` uses the lockfile exactly — reproducible builds.

## Q6. How do you secure container images?
`★★★ Must-know` · `Asked ~60/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: EU · US`

**Concept:** C2, C9 · **In one line:** minimal base, non-root, no secrets in layers, pinned digests, CI scanning, read-only root FS, signed images.
> **Say it:** "Minimal base like alpine or distroless, non-root user, .dockerignore so .env never enters a layer, base images pinned by digest, Trivy or Snyk scans that fail the build on critical CVEs, ECR scanning on push, and at runtime a read-only root filesystem with all capabilities dropped."

**Traps:** *"Secret passed as build ARG?"* → it stays in image history; use BuildKit secret mounts.

## Q7. Explain Kubernetes architecture.
`★★★ Must-know` · `Asked ~75/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Concept:** C3 · **In one line:** API server, etcd, scheduler and controllers in the control plane; kubelet, container runtime and kube-proxy/CNI on nodes.
> **Say it:** "Everything goes through the API server, which stores state in etcd. The scheduler picks a node for new pods, and controllers keep actual state equal to desired state. On each node, the kubelet starts containers through containerd, and kube-proxy or the CNI handles Service routing. On EKS, AWS runs the control plane across AZs."

**Traps:** *"etcd lost?"* → cluster state is lost; managed on EKS, but keep manifests in Git (GitOps) to rebuild.

## Q8. Pod vs ReplicaSet vs Deployment?
`★★★ Must-know` · `Asked ~72/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU`

**Concept:** C4 · **In one line:** pod runs containers; ReplicaSet keeps N pods; Deployment manages ReplicaSets for rolling updates and rollback.
> **Say it:** "A pod is one or more containers sharing network and storage — I rarely create it directly. A ReplicaSet keeps a fixed number of identical pods. A Deployment owns ReplicaSets: on a new version it creates a new ReplicaSet and shifts pods over gradually, and rollback just scales the old one back."

**Traps:** *"Two containers in one pod?"* → only for tightly coupled helpers (sidecar like a log shipper or proxy).

## Q9. Service types — and how does a request reach a pod?
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Concept:** C4 · **In one line:** ClusterIP (internal), NodePort, LoadBalancer, headless; external traffic → ALB → Ingress → Service → ready pod.
> **Say it:** "ClusterIP is a stable internal IP and DNS name, NodePort opens a port on every node, LoadBalancer provisions a cloud load balancer, and headless gives direct pod DNS for StatefulSets. On EKS, the AWS Load Balancer Controller turns an Ingress into an ALB, which forwards to the Service's ready pods. CoreDNS resolves names like payments.prod.svc.cluster.local."

**Traps:** *"Service has no endpoints?"* → label selector mismatch or readiness failing.

## Q10. ConfigMap vs Secret — are Kubernetes Secrets secure?
`★★★ Must-know` · `Asked ~60/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: EU · US`

**Concept:** C4 · **In one line:** both inject config; Secrets are only base64 by default — enable KMS encryption and source them from Secrets Manager.
> **Say it:** "ConfigMaps hold plain config, Secrets hold sensitive values, both mounted as env vars or files. A Secret is base64, not encryption, so I enable KMS envelope encryption on EKS, restrict RBAC on secrets, and sync real values from AWS Secrets Manager with External Secrets Operator so rotation happens in one place."

**Traps:** *"Config changed — does the pod see it?"* → env vars no (restart needed); mounted files update after a delay.

## Q11. Requests vs limits — what is OOMKilled and what are QoS classes?
`★★★ Must-know` · `Asked ~72/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Concept:** C7 · **In one line:** requests reserve, limits cap; memory over limit = OOMKilled (137), CPU over limit = throttled; QoS decides eviction order.
> **Say it:** "The scheduler places pods by requests. Limits are ceilings: memory over limit gets the container OOMKilled with exit 137; CPU over limit is throttled. If requests equal limits the pod is Guaranteed, lower requests make it Burstable, and none makes it BestEffort, evicted first under node pressure. For Node.js I set heap to about 75% of the memory limit."

**Traps:** *"CPU at 40% but p99 is bad?"* → CFS throttling in short bursts; raise or remove the CPU limit.

## Q12. HPA vs KEDA vs Cluster Autoscaler vs Karpenter?
`★★★ Must-know` · `Asked ~65/100 (est.)` · `India: GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**Concept:** C8 · **In one line:** HPA/KEDA scale pods (KEDA on events, to zero); Cluster Autoscaler/Karpenter scale nodes.
> **Say it:** "HPA adds pods on CPU, memory or custom metrics. KEDA scales on event sources like SQS or RabbitMQ depth and can go to zero — great for workers and idle preview environments. When pods are Pending, Cluster Autoscaler grows node groups, while Karpenter launches right-sized instances directly, mixes Spot and Graviton, and consolidates nodes when load drops."

**Traps:** *"HPA on CPU for a queue worker?"* → wrong signal; scale on queue depth or lag.

## Q13. How do you isolate teams or tenants in one cluster?
`★★★ Must-know` · `Asked ~62/100 (est.)` · `India: GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**Concept:** C9 · **In one line:** namespace per tenant + RBAC + default-deny NetworkPolicy + ResourceQuota/LimitRange + Pod Security restricted + pod-level IAM.
> **Say it:** "Each tenant gets a namespace. RBAC limits who can touch it, a default-deny NetworkPolicy blocks cross-namespace traffic and the metadata IP, ResourceQuota and LimitRange cap CPU, memory and pod count, Pod Security restricted blocks root and privilege escalation, and IRSA or Pod Identity gives AWS access per service account. That's the model I'd explain for Alkami-style per-customer environments."

**Traps:** *"Is a namespace a security boundary?"* → only with all these controls; for hostile code use vCluster or micro-VMs.

## Q14. How does a pod get AWS permissions on EKS?
`★★★ Must-know` · `Asked ~55/100 (est.)` · `India: GCC · Mid-product · AI-consult` · `Also: EU · US`

**Concept:** C9 (AWS side: [AWS C9](01-aws-saa-and-microservices-qna.md#C9)) · **In one line:** IRSA or EKS Pod Identity map a Kubernetes service account to an IAM role; never use the node's role.
> **Say it:** "With IRSA, the service account is annotated with an IAM role and the pod gets temporary credentials through OIDC federation. EKS Pod Identity does the same with a simpler setup through an EKS association. Either way, each workload gets least privilege — like read-only on one tenant prefix — and IMDSv2 with hop limit 1 stops pods from borrowing the node role."

**Traps:** *"Why not attach S3 access to the node role?"* → every pod on the node inherits it.

## Q15. Rolling vs blue-green vs canary?
`★★★ Must-know` · `Asked ~68/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**Concept:** C10 · **In one line:** rolling replaces gradually; blue-green switches at once with instant rollback; canary tests on a small slice with metrics.
> **Say it:** "Rolling is the Deployment default — maxSurge and maxUnavailable 25%. Blue-green runs a full new stack and flips the Service, so rollback is instant but capacity doubles. Canary sends 1 then 10 percent, checks error rate and p99, then promotes — Argo Rollouts automates the analysis. For payments I prefer canary with auto-rollback."

**Traps:** *"DB schema change with canary?"* → expand-and-contract migrations so both versions work.

## Q16. Pod stuck in Pending or ImagePullBackOff — why?
`★★★ Must-know` · `Asked ~65/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Concept:** C11 · **In one line:** Pending = can't be scheduled (resources, taints, quota, PVC); ImagePullBackOff = can't fetch image (tag, auth, arch, rate limit).
> **Say it:** "For Pending, describe pod shows the scheduler's reason: not enough CPU or memory, node selector or taint mismatch, namespace quota, or an unbound PVC — and I check whether Karpenter is adding a node. For ImagePullBackOff: wrong tag, no ECR pull permission, Docker Hub rate limit, or an amd64-only image on Graviton nodes."

**Traps:** *"Works on x86 nodes, fails on Graviton?"* → build multi-arch images with buildx.

## Q17. How do you get zero-downtime deployments on Kubernetes?
`★★★ Must-know` · `Asked ~66/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Concept:** C6, C10 · **In one line:** readiness probes, graceful SIGTERM drain, preStop sleep, maxUnavailable 0, PodDisruptionBudget, backward-compatible migrations.
> **Say it:** "Rolling update with maxUnavailable zero so capacity never drops. New pods get traffic only after readiness passes. Old pods get SIGTERM, fail readiness, sleep a few seconds in preStop for endpoint removal, drain in-flight requests and close pools inside terminationGracePeriodSeconds. A PodDisruptionBudget protects us during node drains, and DB changes are expand-and-contract."

**Traps:** *"502s only during deploys?"* → app exits before the load balancer removes it; add preStop delay and handle SIGTERM.

## Q18. Design ephemeral environments for thousands of customers or PRs.
`★★★ Must-know` · `Asked ~62/100 (est.)` · `India: GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**Concept:** C12, C9, C8 · **In one line:** namespace per environment from a Helm chart, hardened isolation, warm pool, wildcard ingress, scale-to-zero and TTL reaper on Spot/Graviton.
> **Say it:** "At Alkami I worked on SDK Dockerization and K8s ephemeral environments used daily by 3,000+ FI customers. The design I walk through: a control-plane API checks auth and quota, claims a warm namespace or creates one from a chart, with default-deny NetworkPolicy, ResourceQuota, restricted pods and no AWS credentials. A wildcard ingress gives each a preview URL. Idle ones scale to zero, a TTL reaper deletes old ones, and Karpenter runs them on cheap Spot or Graviton nodes."

**Traps:** *"Why not one shared staging?"* → collisions between customers, drift, and no isolation for customer code.

## Q19. How do you control Kubernetes cost?
`★★★ Must-know` · `Asked ~60/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**Concept:** C7, C8, C12 (AWS levers: [AWS C10](01-aws-saa-and-microservices-qna.md#C10)) · **In one line:** right-size requests, Karpenter consolidation, Spot/Graviton for tolerant work, scale-to-zero, TTL cleanup, cost per namespace.
> **Say it:** "Most waste is over-requested CPU and memory, so I right-size from real usage, using VPA recommendations. Karpenter bin-packs and consolidates nodes, uses Spot and Graviton for stateless and ephemeral workloads, and KEDA scales idle things to zero. TTL reapers delete forgotten environments, VPC endpoints keep image pulls off NAT, and cost is tagged per namespace or tenant."

**Traps:** *"Spot node reclaimed?"* → 2-minute notice; Karpenter drains and reschedules — only for interruption-tolerant pods.

## Q20. StatefulSet vs Deployment? When DaemonSet, Job, CronJob?
`★★☆ Should-know` · `Asked ~58/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU · US`

**Concept:** C5 · **In one line:** StatefulSet for stable identity and own disk; DaemonSet one per node; Job runs to completion; CronJob on schedule.
> **Say it:** "Deployments are for interchangeable stateless pods. StatefulSets give stable names like kafka-0, ordered startup and a persistent volume per pod — for brokers or self-managed databases, though on AWS I'd usually pick managed RDS or MSK. DaemonSets run agents like Fluent Bit on every node. Jobs and CronJobs run migrations, reports and cleanup."

**Traps:** *"Postgres on K8s in prod?"* → possible with an operator, but managed RDS/Aurora is usually less risk.

## Q21. What is Helm? Helm vs Kustomize?
`★★☆ Should-know` · `Asked ~55/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU`

**Concept:** C10 · **In one line:** Helm = templated, versioned packages of K8s YAML with values per environment; Kustomize = plain YAML overlays.
> **Say it:** "Helm charts template the YAML and take a values file per environment, with versioned releases and rollback. Kustomize patches plain YAML with overlays, no templating. I use Helm for reusable charts like one environment template for many customers, and Kustomize for small per-environment tweaks."

**Traps:** *"Secrets in values.yaml?"* → no; reference External Secrets or sealed secrets.

## Q22. What is GitOps? How does ArgoCD work?
`★★☆ Should-know` · `Asked ~52/100 (est.)` · `India: GCC · Mid-product · AI-consult` · `Also: EU · US`

**Concept:** C10 · **In one line:** Git holds the desired state; ArgoCD pulls and syncs the cluster to it and flags drift.
> **Say it:** "CI builds and pushes the image, then bumps the tag in a Git repo. ArgoCD watches that repo, renders Helm or Kustomize, applies it and keeps reconciling — manual kubectl changes show as drift. Rollback is a git revert, and Git history is the audit trail, which bank auditors like."

**Traps:** *"Push vs pull deploys?"* → pull (ArgoCD inside cluster) means CI needs no cluster credentials.

## Q23. How do you run untrusted customer code safely in a shared cluster?
`★★☆ Should-know` · `Asked ~40/100 (est.)` · `India: GCC · AI-consult` · `Also: EU · US`

**Concept:** C12, C9 · **In one line:** layered: hardened pods + NetworkPolicy + no credentials, then stronger isolation — vCluster for API, Kata/Firecracker for kernel.
> **Say it:** "First the basics: restricted pods, default-deny egress, metadata IP blocked, IMDSv2, zero IAM permissions, quotas. If tenants need cluster-scoped resources, vCluster gives each its own API server. If the code is truly hostile, I'd add kernel-level isolation with Kata Containers or Firecracker micro-VMs, or gVisor."

**Traps:** *"Same applies to AI agents running code?"* → yes; agent code-execution tools need the same sandbox ([AI Agents](../staff-architect-forge/04-month3-theory-and-applied-ai/05-ai-agents-fundamentals-and-design.md)).

---

# Grill drill — how interviewers go deep

### Grill: From `kubectl apply` to a running pod
1. **Q:** What happens on `kubectl apply`? → **A:** API server authenticates, authorises, runs admission checks, stores the object in etcd.
2. **Q:** Who creates the pods? → **A:** Deployment controller → ReplicaSet → pods; scheduler picks nodes; kubelet starts them via containerd.
3. **Q:** Pods stay Pending? → **A:** requests don't fit, taint or selector mismatch, quota, PVC; check Karpenter adds a node.
4. **Q:** Pods Running but no traffic? → **A:** readiness failing or Service selector mismatch — check endpoints.
5. **Q:** How do you prove the rollout is healthy? → **A:** error rate and p99 per version; Argo Rollouts analysis auto-rolls back.

### Grill: Probes and restarts
1. **Q:** Liveness vs readiness? → **A:** liveness restarts stuck processes; readiness removes a pod from traffic.
2. **Q:** Should liveness check Redis? → **A:** no — dependencies belong in readiness or circuit breakers.
3. **Q:** What happens to 50 pods if it does and Redis blips? → **A:** all restart together, caches go cold, DB gets stampeded — outage.
4. **Q:** Slow-booting pods keep getting killed? → **A:** add a startup probe; relax liveness thresholds.
5. **Q:** How do you watch for this? → **A:** restart count alerts, readiness flaps, p99 during deploys.

### Grill: Ephemeral environments at scale
1. **Q:** How do you isolate one customer's environment? → **A:** namespace + default-deny NetworkPolicy + quota + restricted pods + no credentials.
2. **Q:** Spin-up is too slow — fix? → **A:** warm pool, pre-pulled small images, no per-environment EBS.
3. **Q:** 1,000 idle environments are burning money? → **A:** scale to zero on idle, TTL reaper, Spot/Graviton via Karpenter.
4. **Q:** A Spot node vanishes during a customer demo? → **A:** 2-minute notice, Karpenter drains and reschedules; keep demos on On-Demand.
5. **Q:** Customer code tries `169.254.169.254`? → **A:** NetworkPolicy blocks it, IMDSv2 hop limit 1, pod has no IAM role anyway.
6. **Q:** What do you measure? → **A:** p95 provision time, active environments per tenant, cost per environment-hour, cleanup lag.

---

## Quick revision (must-know)

| Question | One-line answer | ★ | Asked (est.) |
|---|---|---|---|
| Q1 Probes | no dependencies in liveness | ★★★ | ~82 |
| Q2 CrashLoop | describe, exit code, logs --previous | ★★★ | ~80 |
| Q3 Containers vs VMs | shared kernel process vs full OS | ★★★ | ~70 |
| Q4 Image layers | cached per step; multi-stage, slim | ★★★ | ~62 |
| Q5 Dockerfile | builder + runtime, USER node, exec CMD | ★★★ | ~68 |
| Q6 Image security | distroless, non-root, scan, pin digest | ★★★ | ~60 |
| Q7 Architecture | API server, etcd, scheduler, kubelet | ★★★ | ~75 |
| Q8 Pod/RS/Deploy | pod; keep N; rolling updates | ★★★ | ~72 |
| Q9 Services | ClusterIP, NodePort, LB, headless | ★★★ | ~70 |
| Q10 Secrets | base64 only; KMS + Secrets Manager | ★★★ | ~60 |
| Q11 Limits/QoS | OOMKilled 137; CPU throttled | ★★★ | ~72 |
| Q12 Autoscaling | HPA/KEDA pods; Karpenter nodes | ★★★ | ~65 |
| Q13 Multi-tenancy | namespace, RBAC, NetPol, quota, PSS | ★★★ | ~62 |
| Q14 Pod IAM | IRSA or Pod Identity per SA | ★★★ | ~55 |
| Q15 Rollouts | rolling, blue-green, canary | ★★★ | ~68 |
| Q16 Pending/Pull | scheduling vs image fetch | ★★★ | ~65 |
| Q17 Zero downtime | readiness, preStop, drain, PDB | ★★★ | ~66 |
| Q18 Ephemeral envs | namespace per env, warm pool, TTL | ★★★ | ~62 |
| Q19 K8s cost | right-size, Karpenter, Spot, to zero | ★★★ | ~60 |
