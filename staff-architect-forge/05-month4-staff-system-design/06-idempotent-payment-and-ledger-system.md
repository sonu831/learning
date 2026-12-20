# System Design 06 — Idempotent Payment & Double-Entry Ledger System `★★★` `2024–26 · Asked ~84/100 loops`

> **Tracking:** `Version: v1.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`
> **Recency & Weightage:** `Last 2–3 Years Only (2024–2026)` | `★★★` Core (`~70–92/100 loops`) · `★★☆` Frequent (`~40–65/100 loops`) · `★☆☆` Specialist (`~15–35/100 loops`)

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

---

## 4. Real-World Indian Fintech Example & Follow-Up Questions Asked Like That
**Simple Example (UPI / Razorpay Timeout):** Imagine a customer pays ₹1,500 on Flipkart via UPI. The bank debits ₹1,500, but 3G/4G drops before the app receives `200 OK`. The app automatically retries `POST /pay` 2 seconds later with the **same `Idempotency-Key`**. Without idempotency, the customer gets charged ₹3,000! With our `(merchant_id, idempotency_key)` check, the second request sees `COMPLETED` (or waits on `IN_PROGRESS`) and returns the exact same ₹1,500 receipt.

- **Question 1:** *"What if the client sends the SAME `Idempotency-Key`, but changes the amount from ₹1,500 to ₹2,000?"*
  - **Answer:** We store a SHA-256 hash of `(amount, currency, destination)` alongside the key. On mismatch, immediately reject with `422 Unprocessable Entity` so bugs or tampering never slip through.
- **Question 2:** *"Why do we store money as integer paise (`150000`) instead of `DECIMAL` or JS `Number` floats?"*
  - **Answer:** In JS IEEE-754 floating point, `0.1 + 0.2 === 0.30000000000000004`. Integer paise/cents (`BIGINT` in Postgres) guarantees exact arithmetic with zero rounding drift across millions of ledger rows.
