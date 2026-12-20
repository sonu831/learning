# Kubernetes (EKS) & Docker Production Deep Dive (Alkami SDK Track)

> **Tracking:** `Version: v2027.1.1 | Year: 2027 (#Year-2027) | Last-Read: Unread | Status: [ ] Unread`
> **Tags:** `#2027-Plan` `#M3-Mar2027` `#Kubernetes` `#Docker` `#Alkami` | **Status:** `[ ] Mastered`

---

### 1. Ephemeral Sandbox Isolation Checklist
- **Namespace per Sandbox / PR**
- **`NetworkPolicy`:** Default deny all cross-namespace ingress/egress; block EC2 metadata `169.254.169.254/32`; allow only ingress from Envoy/Ingress Controller and egress to approved registry/mock APIs.
- **`ResourceQuota` + `LimitRange`:** Cap total namespace CPU, RAM, ephemeral storage, and pod count so one customer SDK infinite loop cannot starve cluster nodes.
- **Pod Security Standards (`restricted`):** `runAsNonRoot: true`, `allowPrivilegeEscalation: false`, drop `ALL` Linux capabilities.

### 2. Startup vs. Readiness vs. Liveness Probes (Zero-Downtime Rule)
- **Startup Probe:** Shields slow-starting apps from premature liveness kills during boot.
- **Readiness Probe:** Removes pod from Service endpoints if unhealthy (e.g., during `SIGTERM` drain or local DB pool init).
- **Liveness Probe:** Restarts genuinely deadlocked process. **Never** check downstream DB/Redis in liveness—if Redis blips, Kubernetes will restart every healthy pod in a cascading outage!

### 3. Production Multi-Stage Dockerfile (Node.js)
```dockerfile
# Stage 1: Build
FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build && npm prune --omit=dev

# Stage 2: Minimal Non-Root Runtime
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

### 4. Scaling & Idle Reaper Strategy
- **HPA + KEDA:** Scale API pods on CPU/RPS/SQS queue depth; use KEDA HTTP add-on or custom idle controller to scale idle ephemeral sandboxes to `0` replicas after 30 min inactivity, and delete after 24h TTL.
