# 05 — System Design Blueprints

[Root README](../../README.md) | [Forge Hub](../README.md) | [System Design Framework](../../system-design/README.md)

## Table of Contents
| # | File | Category | Focus |
|---|---|---|---|
| 1 | [01-fuelix-multi-tenant-rag-platform.md](./01-fuelix-multi-tenant-rag-platform.md) | Resume Anchor | Multi-Tenant RAG, ACL Isolation, Prompt Versioning & Usage Analytics |
| 2 | [02-adept-multi-agent-log-triage.md](./02-adept-multi-agent-log-triage.md) | Resume Anchor | Bounded Multi-Agent Log Triage, Loop Detection & Verifiable Citations |
| 3 | [03-alkami-k8s-ephemeral-sandboxes.md](./03-alkami-k8s-ephemeral-sandboxes.md) | Resume Anchor | Ephemeral K8s Developer Sandboxes for 3,000+ Customers, Warm Pools & Karpenter |
| 4 | [04-telus-realtime-text-voice-translation.md](./04-telus-realtime-text-voice-translation.md) | Resume Anchor | 70+ Language Text & Voice Streaming (`AudioWorklet`, MV3 Shadow DOM) |
| 5 | [05-distributed-rate-limiter-and-api-gateway.md](./05-distributed-rate-limiter-and-api-gateway.md) | Classic HLD | Redis Lua Token Bucket, LLM Token Budgets & Fallback |
| 6 | [06-idempotent-payment-and-ledger-system.md](./06-idempotent-payment-and-ledger-system.md) | Fintech HLD | Double-Entry Ledger, `Idempotency-Key`, Outbox + CDC & Reconciliation |
| 7 | [07-url-shortener-and-analytics-pipeline.md](./07-url-shortener-and-analytics-pipeline.md) | Scale HLD | KGS Base62, Bloom Filter, Sharding & ClickHouse Analytics |
| 8 | [08-realtime-notifications-and-activity-feed.md](./08-realtime-notifications-and-activity-feed.md) | Scale HLD | Bulkhead Priority Queues, SSE Gateway & Fanout-on-Write/Read |
| 9 | [09-distributed-webhook-and-job-scheduler.md](./09-distributed-webhook-and-job-scheduler.md) | Fintech / n8n | Fair-Share Queues, Redis ZSET Delay Wheel, Per-Endpoint Circuit Breaker & SSRF |
| 10 | [10-scalable-autocomplete-and-hybrid-search.md](./10-scalable-autocomplete-and-hybrid-search.md) | AI Search HLD | Precomputed Top-K Trie Shards + BM25/Vector RRF Hybrid Search |
| 11 | [11-agentic-loan-kyc-automation-bfsi.md](./11-agentic-loan-kyc-automation-bfsi.md) | Agentic AI / BFSI | Agentic loan onboarding: KYC, document AI, underwriting assist, HITL, audit |

## Source Tree
```text
05-month4-staff-system-design/
├── README.md
├── 01-fuelix-multi-tenant-rag-platform.md
├── 02-adept-multi-agent-log-triage.md
├── 03-alkami-k8s-ephemeral-sandboxes.md
├── 04-telus-realtime-text-voice-translation.md
├── 05-distributed-rate-limiter-and-api-gateway.md
├── 06-idempotent-payment-and-ledger-system.md
├── 07-url-shortener-and-analytics-pipeline.md
├── 08-realtime-notifications-and-activity-feed.md
├── 09-distributed-webhook-and-job-scheduler.md
├── 10-scalable-autocomplete-and-hybrid-search.md
└── 11-agentic-loan-kyc-automation-bfsi.md
```
