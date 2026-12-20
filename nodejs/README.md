# Node.js Internals, Streams & Backend (`nodejs/`)

[Root README](../README.md) | Run: `npm run test:node-core`

## Table of Contents
| # | File | Focus | Tags |
|---|---|---|---|
| 1 | [01-nodejs-internals-eventloop-streams.md](./01-nodejs-internals-eventloop-streams.md) | `libuv` 6 phases, `nextTick` vs `Promise` vs `setImmediate`, `UV_THREADPOOL_SIZE`, `worker_threads` vs `cluster`, `pipeline`, `SIGTERM` | `#NodeJS` `#R1-Screen` |
| 2 | [02-nodejs-coding-and-output-traps.js](./02-nodejs-coding-and-output-traps.js) | 4 runnable suites: I/O Event Loop trap, NDJSON Backpressure `pipeline`, Express `asyncHandler`, `GracefulShutdownManager` | `#NodeJS` `#Backend` |
| 3 | [03-backend-nodejs-aws-k8s.md](../staff-architect-forge/04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md) | 15 Backend, Idempotency, Redis Stampede, Postgres, Outbox/Saga, K8s & AWS Q&As | `#M3-Mar2027` `#Backend` |
| 4 | [05-db-mongo-postgres-coding-drills.md](../staff-architect-forge/03-month2-lld-react-python-db/05-db-mongo-postgres-coding-drills.md) | MongoDB ESR, Shard Keys, OCC `__v`, Postgres Keyset Pagination & `SKIP LOCKED` | `#MongoDB` `#PostgreSQL` |

## Source Tree
```text
nodejs/
├── README.md
├── 01-nodejs-internals-eventloop-streams.md
├── 02-nodejs-coding-and-output-traps.js
├── complete-node-bootcamp/
└── myFirstNode/
```
