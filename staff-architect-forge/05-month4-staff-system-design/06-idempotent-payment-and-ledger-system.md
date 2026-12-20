# System Design 06 — Idempotent Payment & Double-Entry Ledger System

> **Tracking:** `Version: v2027.1.0 | Year: 2027 (#Year-2027) | Last-Read: Unread | Status: [ ] Unread`
> **Tags:** `#2027-Plan` `#M4-Apr2027` `#R2-R3-HLD` `#Fintech` `#Razorpay` `#Alkami` `#PostgreSQL` | **Status:** `[ ] Whiteboard-Ready`

> **Asked at:** Razorpay, Zeta, PhonePe, Stripe, and Fintech Staff interviews (directly relevant to Alkami!).

---

## 1. Requirements & Scale Math
- **Functional:** Process payment intents, prevent double-charging on retries, record immutable double-entry ledger (`debit` + `credit` always sum to 0), support webhooks & refunds.
- **Scale:** 5,000 TPS peak; **zero lost transactions**, strict ACID consistency for ledger writes.

---

## 2. Architecture

```mermaid
flowchart LR
  Client --> APIGW["Payment API (Idempotency-Key)"]
  APIGW --> PaySvc["Payment Orchestrator (Node/Go/Java)"]
  PaySvc --> PG[("Postgres Ledger + Outbox Table (ACID)")]
  PG --> Relay["Debezium CDC / Outbox Poller"]
  Relay --> RMQ["RabbitMQ / Kafka"]
  RMQ --> PSP["PSP Connector (Stripe/NPCI/ACH)"]
  RMQ --> Webhook["Merchant Webhook Worker + DLQ"]
```

---

## 3. Core Design Choices & Solutions
1. **Idempotency (`Idempotency-Key`):**
   - Store `(merchant_id, idempotency_key)` as `UNIQUE` in Postgres + Redis cache.
   - Hash request payload (`amount`, `currency`, `destination`). If same key arrives with *different* payload -> return `422 Unprocessable Entity`. If still `IN_PROGRESS` -> return `409 Conflict` / lock-wait.
2. **Money Math & Double-Entry Ledger:**
   - Always store amounts in **smallest integer unit (paise / cents)** as `BIGINT`, never `FLOAT`/`DECIMAL` rounding mistakes.
   - Every movement inserts two immutable rows (`DEBIT account_a`, `CREDIT account_b`) in one DB transaction (`SUM(amount) = 0` invariant). Never `UPDATE` historical ledger rows—issue compensating refund entries.
3. **Transactional Outbox + Saga:**
   - Write `payments` status + `ledger_entries` + `outbox_events` in the **same local ACID transaction**. A relay publishes outbox events to RabbitMQ/Kafka with **at-least-once** delivery; downstream consumers deduplicate on `event_id`.
4. **Concurrency Control:**
   - Use `SELECT ... FOR UPDATE` (pessimistic lock) or optimistic `version` column on wallet/account balance rows; order locks consistently (`min(acctA, acctB)`) to prevent deadlocks.
5. **Reconciliation:**
   - Nightly batch job compares internal ledger against PSP settlement files to flag stuck `PENDING` payments.
