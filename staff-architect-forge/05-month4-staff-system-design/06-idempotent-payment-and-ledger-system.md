# System Design 06 — Idempotent Payment & Double-Entry Ledger

> **Tracking:** `Version: v2.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`

`★★★ Must-know` · `Asked ~84/100 (est.)` · `India: GCC (BFSI) · Mid-product · Service · AI-consult` · `Also: Dubai · EU · US`

**The prompt (as asked):** *"Design a payment system. A customer pays a merchant; the
network can fail at any point. Nobody is charged twice; money is never lost."*

> **Real interview moment:** BFSI GCC and fintech panels often open with "UPI says failed
> but money got debited — what does your system do?" The usual push after that: "Same
> Idempotency-Key, but a different amount — now what?" (Answer: 422, see Deep dive 1.)

**Theory lives elsewhere:** outbox and saga → [Microservices](../04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md); locks → [Databases and Caching](../03-month2-lld-react-python-db/05-db-mongo-postgres-coding-drills.md).

## Picture it

You pay ₹1,500 on UPI. Money is debited, but the app says "Payment failed". We have all
seen this — the bank said yes, but the reply got lost. The app retries 2 seconds later;
without idempotency, you pay ₹3,000. Two rules keep this safe. **Idempotency:** if the app retries, the system must say
"already done" instead of charging again. **Double-entry:** like a kirana shop's khata,
every rupee leaving one account must land in another — the books always balance.

> **Fun fact:** Double-entry bookkeeping was first printed by Luca Pacioli in Venice in
> 1494. Your `ledger` table follows a 500-year-old idea.

## Requirements

**Functional:**

- Charge via a PSP (payment service provider — Razorpay, Stripe, bank), notify merchant.
- Safe retries: the same request sent twice charges **once**.
- Refunds (full, partial), balance and statement per account, daily reconciliation.

**Non-functional:**

- **Correctness first**: zero lost or duplicate payments; append-only audit trail.
- p95 < 300 ms for our part (PSP time excluded), 99.95% availability.
- Compliance: no raw card numbers (PSP tokens, small PCI-DSS scope); RBI data stays in India.

## Back-of-envelope (interview assumptions)

| Item | Assumption | Result |
| --- | --- | --- |
| Payments | 5M per day, normal peak 10x | ~60 TPS avg, ~600 TPS peak |
| Sale-day burst | Big festive sale | Design for 5,000 TPS |
| Ledger rows | ~4 rows per payment (charge, fee, payout) | 20M rows/day |
| Row size | ~150 bytes + indexes | ~3 GB/day, ~1 TB/year |
| Idempotency keys | Keep 7 days | ~35M rows, easy for Postgres |

600 TPS is fine for one Postgres primary; for 5,000 TPS, shard by merchant id. Either
way, the hard part is **correctness**, not scale.

## Architecture

```mermaid
flowchart TD
  subgraph VPC["Our VPC - India region for RBI data rules"]
    GW["API gateway: auth, rate limit"] --> PAY["Payment service: idem key, state"]
    PAY --> PG[("Postgres: payments, ledger, idem keys, outbox")]
    PG --> RELAY["Outbox relay: poller or Debezium CDC"] --> MQ["RabbitMQ"]
    MQ --> PSPC["PSP connector: our payment id as reference"]
    MQ --> NOTIFY["Merchant webhook worker plus DLQ"]
    HOOK["PSP webhook receiver"] --> PAY
    RECON["Nightly reconciliation job"] --> PG
  end
  App["Customer app"] --> GW
  PSPC --> PSP["PSP or bank: UPI, cards"] --> HOOK
```

## Request flow

```mermaid
sequenceDiagram
  participant A as App
  participant P as Payment Service
  participant D as Postgres
  participant Q as RabbitMQ
  participant S as PSP
  A->>P: POST /payments, Idempotency-Key k1, 150000 paise
  P->>D: Insert idem key k1 (unique), payment CREATED, outbox row
  P-->>A: 202 Accepted, payment id, status PROCESSING
  D->>Q: Relay publishes charge event
  Q->>S: Connector calls PSP with our payment id as reference
  S-->>P: Webhook or status poll says SUCCESS
  P->>D: One txn - status SUCCEEDED, ledger debit and credit, outbox
  A->>P: Retry POST with same key k1
  P-->>A: Same stored response, no new charge
```

## Deep dive 1 — Idempotency keys

The idea is simple: the client makes one UUID per payment intent, sends it on every retry,
and the server remembers the key plus the response it gave.

```sql
CREATE TABLE idempotency_keys (
  merchant_id  BIGINT, key TEXT, request_hash TEXT,
  status       TEXT,          -- IN_PROGRESS | DONE
  response     JSONB, created_at TIMESTAMPTZ DEFAULT now(),
  PRIMARY KEY (merchant_id, key)
);
INSERT INTO idempotency_keys (merchant_id, key, request_hash, status)
VALUES ($1, $2, $3, 'IN_PROGRESS') ON CONFLICT DO NOTHING;
```

```mermaid
flowchart TD
  A["Request with Idempotency-Key"] --> B{"Key insert succeeded?"}
  B -->|"yes, new key"| C["Process payment, save response"]
  B -->|"no, key exists"| D{"Same request hash?"}
  D -->|"no"| E["422 - key reused with another body"]
  D -->|"yes"| F{"Status DONE?"}
  F -->|"yes"| G["Return stored response"]
  F -->|"no, IN_PROGRESS"| H["409 - retry later"]
```

`request_hash` = SHA-256 of amount, currency and destination. Insert the key **in the
same transaction** as the payment. Redis may pre-check; Postgres
`UNIQUE` is the real guard.

## Deep dive 2 — Double-entry ledger

Every money movement writes **two or more rows that sum to zero**, in one transaction.

₹1,500 card payment, 2% fee (amounts in paise, debit = minus):

| Account | Entry | Amount |
| --- | --- | --- |
| customer_clearing | debit | -150000 |
| merchant_payable | credit | +147000 |
| platform_fee_revenue | credit | +3000 |

- Store money as **integer paise in `BIGINT`**. JS floats break: `0.1 + 0.2 !== 0.3`.
- A refund is **new reversing rows**, never an `UPDATE` or `DELETE`.
- Check: `SELECT SUM(amount) FROM ledger WHERE txn_id = $1` must be 0 — run it in tests and nightly.
- Cached balance on `accounts`: lock with `SELECT … FOR UPDATE` (or an optimistic
  `version` column); lock both accounts in **sorted id order** to avoid deadlocks.

## Deep dive 3 — Timeouts and the "unknown" state

So what goes wrong? We call the PSP, it times out. Did the money move? **We do not know.**

- Never mark it `FAILED` on timeout. Mark `UNKNOWN` (shown as "processing" to the user).
- Resolve by **webhook** from PSP, or **poll** the PSP status API using our payment id.
- Send our payment id as the PSP reference, so our own retry cannot double-charge there.
- Still unknown after N minutes? Reconciliation settles it; auto-reverse if money was debited.

## Deep dive 4 — Outbox: DB and queue stay in sync

Writing to Postgres and then publishing to RabbitMQ is two systems — one can fail after
the other. Fix: write the event into an `outbox` table **in the same transaction** as
the payment. A relay reads the outbox and publishes (at-least-once). Consumers dedupe on
`event_id`. See [Microservices](../04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md) → outbox and saga. **RabbitMQ or Kafka?** RabbitMQ is fine
at 600 TPS; pick Kafka for a replayable log read by many consumers (fraud, analytics).

## Deep dive 5 — Reconciliation

The PSP and bank send settlement files (T+1). A nightly job matches them to our ledger by
payment id and amount, and flags three buckets: **missing at our side**, **missing at
PSP side**, **amount mismatch** — each an ops ticket or auto-fix. It is the final safety net.

## Failure modes and fixes

| What breaks | Effect | Fix |
| --- | --- | --- |
| Client retries after timeout | Double charge risk | Idempotency key + `UNIQUE` |
| PSP times out | Money state unknown | `UNKNOWN` state, poll, webhook, recon |
| Crash after DB commit, before publish | Event lost | Transactional outbox |
| Two refunds at once | Over-refund | Row lock on payment, refund total check |
| Ledger bug | Books do not balance | Sum-to-zero check, alerts, nightly recon |

## Say it in 2 minutes

> "I'd design for correctness first. The client sends an Idempotency-Key; I store it with
> a request hash under a unique constraint, in the same Postgres transaction as the payment.
> A retry with the same key gets the stored response; a different body gets a 422.
>
> Money is recorded in a double-entry ledger: integer paise, append-only rows, every
> transaction sums to zero. Refunds are reversing entries, never updates.
>
> For the PSP call I use a transactional outbox to RabbitMQ. If the PSP times out, I don't
> mark it failed — it goes to UNKNOWN, resolved by webhook, polling or nightly recon.
> Consumers dedupe on event id. That is the design I'd propose for any bank or fintech:
> never lose a rupee, never count it twice."

## Follow-up traps (the grill, easy to hard)

- **Basic:** *"Who generates the idempotency key?"* → The client, once per user intent; a
  new key per retry defeats the purpose. Keep keys longer than the retry window (24 h–7 d).
- **Basic:** *"Why integer paise, not float or DECIMAL?"* → In JS, `0.1 + 0.2` is
  `0.30000000000000004`. `BIGINT` paise is exact across millions of rows.
- **Why:** *"Why not one transaction across our DB and the PSP?"* → The PSP is external;
  use outbox + idempotent calls + reconciliation (a saga), not 2PC.
- **Scale:** *"5,000 TPS on sale day — what breaks first?"* → Hot merchant balance rows.
  Split them into sub-accounts, shard by merchant, keep the ledger insert-only.
- **Failure:** *"PSP sends the same success webhook twice?"* → Dedupe on PSP event id, and
  the state change `PROCESSING → SUCCEEDED` happens only once.
- **Measure:** *"How do you prove the books are right?"* → Sum-to-zero check per txn,
  daily recon mismatch count, and alerts on payments stuck in `UNKNOWN`.
