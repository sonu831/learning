# System Design 02 — Multi-Agent Production Log Triage System (ADEPT Style) `★★★` `2024–26 · Asked ~78/100 loops`

> **Tracking:** `Version: v1.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`
> **Recency & Weightage:** `Last 2–3 Years Only (2024–2026)` | `★★★` Core (`~70–92/100 loops`) · `★★☆` Frequent (`~40–65/100 loops`) · `★☆☆` Specialist (`~15–35/100 loops`)

> **Interview Framing (45 min):** "Design an automated multi-agent diagnostic platform that investigates production alerts/incidents, correlates logs, metrics, deployments, and runbooks, and produces a verified root-cause triage report—without hallucinating or mutating production."

---

## 1. Requirements & Scale Math

### Functional Requirements
- Triggered by PagerDuty/Datadog webhooks or engineer query (`service`, `env`, `time_window`, `trace_id`).
- Correlate: (1) Error logs & stack traces, (2) Metric anomalies (CPU, p99 latency, 5xx), (3) Recent deployments/PR diffs, (4) Historical incidents & runbooks via RAG.
- Output structured root-cause hypotheses with **verifiable citations** (exact `log_id`, `commit_sha`, `runbook_url`) and confidence scores.

### Non-Functional Targets & Scale Math
- **Scale:** 2,000 alerts/day (~1.4/min avg, bursts of 50/min during regional outage).
- **Latency SLO:** Complete triage brief in **< 45–60s p95**.
- **Safety & Budget:** Hard cap **$0.25/incident** (~30K–50K tokens max), **zero autonomous prod mutations** (read-only by default; HITL approval for any remediation).

---

## 2. High-Level Architecture

```mermaid
flowchart TD
  Alert["Datadog / PagerDuty Webhook"] --> Ingress["Webhook Receiver (Idempotent + Sig Verify)"]
  Ingress --> Queue["Redis / BullMQ Queue (Per-Service Dedup)"]
  Queue --> SM["Supervisor State Machine (LangGraph / TS DAG)"]
  SM --> Scrub["PII & Secret Redaction Layer"]
  Scrub --> P1["Log Agent (Datadog/Splunk Read-Only)"]
  Scrub --> P2["Deploy & Git Diff Agent"]
  Scrub --> P3["Runbook & Past-Incident RAG Agent"]
  P1 & P2 & P3 --> Corr["Correlator & Hypothesis Synthesizer"]
  Corr --> Ver["Citation Verifier + Zod Schema Validator"]
  Ver -->|Pass| Out["Slack / Jira Triage Card + OTel Trace"]
  Ver -->|Fail / Low Conf| Fallback["Escalate Raw Evidence Links to On-Call"]
```

---

## 3. Staff-Level Deep Dives & Tradeoffs

### A. Why Bounded State Machine > Free-Form "Chatting Agents"
Free-form agent loops burn tokens, get stuck retrying bad queries, and produce non-deterministic paths.
- **Deterministic DAG + Bounded Loops:**
  - `max_steps = 8`, `max_wall_clock_ms = 45000`, `max_tokens = 40000`.
  - **Loop Detection:** Hash `(agent_name, tool_name, normalized_args)`. If called twice with identical params, trip circuit breaker and pass a synthetic error telling the agent to pivot or stop.
  - **Typed Contracts:** Every inter-agent handoff validates against strict **Zod / JSON Schema** (e.g., `HypothesisSchema` with required `evidence_ids[]`).

### B. Handling Alert Storms & Cost Control
- **Deduplication:** During a DB outage, 40 downstream services fire alerts simultaneously. Collapse alerts within a 5-min window by `(cluster, root_service)` or incident group before invoking LLMs.
- **Pre-Aggregation Before LLM:** Never dump 10,000 raw log lines into context. Have deterministic pre-processing tools cluster logs by stack-trace signature/error template (Drain3 / regex normalization) and send top 10 error clusters + counts + 2 sample traces.

### C. Security, PII & Prompt Injection in Logs
Production logs contain user emails, tokens, and potentially malicious HTTP payloads (log injection!).
- **Scrubbing:** Run streaming regex + NER redaction (`Authorization`, SSN, PAN, JWTs, emails) *before* logs enter any LLM prompt.
- **Prompt Injection Defense:** Wrap raw log snippets in strict XML/delimiter tags (`<untrusted_log_data>`) with explicit instructions treating content as inert data, and keep all diagnostic tools strictly **read-only** (`GET` / read replicas / scoped API tokens).
- **HITL Write Gate:** If remediation suggestions exist (e.g., rollback or scale pod), emit an interactive Slack button requiring human engineer approval + RBAC check.

### D. Citation Verification (Zero Hallucinated Root Causes)
- Every claim in the final summary must reference a `citation_id` returned by an actual tool call in the current trace.
- The **Verifier step** deterministically checks that every cited `log_id` / `commit_sha` exists in the tool-output registry for that trace—stripping ungrounded claims before posting.

---

## 4. Evals & Observability
- **Offline Replay Benchmark:** Replay 50–100 historical real P1/P2 postmortems; grade **Root Cause Top-1/Top-3 Accuracy**, **Citation Validity (must be 100%)**, **Latency**, and **Cost per triage**.
- **Observability:** OpenTelemetry span per state transition and tool call (`trace_id`, `tokens_in/out`, `tool_latency_ms`, `termination_reason`).

---

## 5. Bar-Raiser Follow-Up Traps
1. *"What if the Datadog log query returns empty because the service crashed before flushing logs?"*
   - **Fix:** Multi-signal parallel agents—Deploy/K8s Events agent checks `OOMKilled` / `CrashLoopBackOff` / `ImagePullBackOff` and recent ArgoCD/Git commits even when app logs are empty.
2. *"An LLM suggests running `kubectl delete pod` to fix a stuck state—how do you prevent rogue execution?"*
   - **Fix:** Diagnostic agents have zero write credentials at IAM/K8s RBAC level; any suggested action is emitted as a typed proposal requiring explicit human confirmation and separate change-management authorization.
