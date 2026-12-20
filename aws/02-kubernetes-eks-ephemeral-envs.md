# Kubernetes (EKS) & Docker Production Deep Dive (Alkami SDK Track)

> **Tracking:** `Version: v1.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`
> **Recency & Weightage:** `Last 2–3 Years Only (2024–2026)` | `★★★` Core (`~70–92/100 loops`) · `★★☆` Frequent (`~40–65/100 loops`) · `★☆☆` Specialist (`~15–35/100 loops`)

---

### 1. How Ephemeral Developer Sandboxes Isolate 3,000+ Customers (With Diagram) `★★★` `2024–26 · Asked ~68/100 loops`
**Why this matters:** When external client developers run custom banking SDK code inside your shared EKS cluster, one infinite loop or malicious script must **never** peek at another bank's sandbox or crash cluster nodes.

```mermaid
flowchart TB
  Dev["External Client Developer / CI"] -->|HTTPS *.sandbox.dev| Envoy["Ingress / Envoy Gateway"]
  subgraph Cluster["EKS Cluster (Karpenter Graviton Spot Nodes)"]
    subgraph NS1["Namespace: bank-a-pr42 (ResourceQuota: 2 CPU / 4GB)"]
      PodA["SDK Pod (Non-Root, ReadOnlyFS)"]
    end
    subgraph NS2["Namespace: bank-b-pr19 (ResourceQuota: 2 CPU / 4GB)"]
      PodB["SDK Pod (Non-Root, ReadOnlyFS)"]
    end
    NP["NetworkPolicy: Default Deny Cross-NS + Block 169.254.169.254"] -.-> NS1 & NS2
  end
  Envoy --> PodA & PodB
```

- **4 Mandatory Isolation Controls:**
  1. **Namespace per Sandbox + `NetworkPolicy`:** Default deny *all* cross-namespace traffic and explicitly block `169.254.169.254/32` (EC2 metadata IP).
  2. **`ResourceQuota` + `LimitRange`:** Hard cap CPU, memory, PVCs, and pod count per namespace so one buggy developer build cannot noisy-neighbor other banks.
  3. **Pod Security (`restricted`):** `runAsNonRoot: true`, `allowPrivilegeEscalation: false`, drop `ALL` Linux capabilities.
  4. **Warm Pool + TTL Reaper:** Keep 25–50 pre-warmed base namespaces ready (< 10s claim), auto-sleep idle sandboxes to `0` replicas after 30 min via KEDA, and hard-delete after 24h TTL.

---

### 2. Startup vs. Readiness vs. Liveness Probes (The Cascading Restart Trap!) `★★★` `2024–26 · Asked ~82/100 loops`
- **Startup Probe:** Gives slow-booting Java/Node containers up to e.g. 60s before liveness/readiness start checking.
- **Readiness Probe:** Answers *"Can this pod receive user traffic right now?"* Fails during boot or `SIGTERM` drain—removes pod cleanly from Service endpoints.
- **Liveness Probe:** Answers *"Is this Node process deadlocked/frozen?"* Restarts the container.
- **What Question Can Be Asked Like That (Huge Production Trap!):** *"Should your `/livez` Liveness probe check if PostgreSQL or Redis is reachable?"* -> **NEVER!** If Redis blips for 3 seconds, failing liveness tells Kubernetes to kill and restart *every healthy API pod simultaneously*, turning a tiny 3-second blip into a full 10-minute outage! Check external dependencies in `/readyz` (or handle gracefully with circuit breakers), never in `/livez`.

---

### 3. Production Multi-Stage Non-Root Dockerfile (Node.js) `★★☆` `2024–26 · Asked ~68/100 loops`
```dockerfile
# Stage 1: Build (has devDependencies, TypeScript compiler)
FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build && npm prune --omit=dev

# Stage 2: Minimal Non-Root Runtime (~120 MB instead of ~1.1 GB)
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
- **Why multi-stage + `USER node`:** Build compilers and `.env` secrets never ship in the final runtime image, and running as non-root (`USER node`) limits blast radius if an npm dependency has an RCE vulnerability.
