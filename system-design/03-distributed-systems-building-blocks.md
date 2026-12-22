> **Tracking:** `Version: v3.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`

# Distributed Systems Building Blocks — The Pieces Every Design Uses

**Why this chapter matters:** every HLD (high-level design) round reaches a moment where the interviewer says "OK, but how do you split the cache across 5 nodes?" or "how does only one pod run the cron?". These small building blocks decide if your design survives that follow-up. Indian service companies, GCCs and mid-size product firms ask them as direct questions too; Dubai, EU and US loops ask them inside the design round.

**In this chapter you will learn:**
- How **consistent hashing** spreads keys over servers so that adding one server moves only about 20% of keys, not 80%.
- How to make **unique IDs** in many services at once: UUID v4, UUID v7, Snowflake, DB sequences and ticket servers.
- How **leader election** makes sure only one pod does a job, and how **fencing tokens** stop a "zombie" old leader.
- How services **find each other** and how **load balancers** pick a server: round robin, least connections, consistent hash, L4 vs L7.
- What **consistency models** mean in plain words, how **quorum** (N, R, W) works, how **SLOs and error budgets** drive release decisions, and where **Bloom filters** and **HyperLogLog** save memory.

```mermaid
mindmap
  root((Building blocks))
    Spread data
      Consistent hashing
      Virtual nodes
    Name things
      UUID v4 and v7
      Snowflake
      Ticket server
    Coordinate
      Leader election
      Lease and fencing
      Heartbeats and gossip
    Route traffic
      Service discovery
      Load balancing
      L4 and L7
    Agree on data
      Consistency models
      Quorum
    Measure promises
      SLI SLO SLA
      Error budget
    Save memory
      Bloom filter
      HyperLogLog
```

**If you have 30 minutes, read:** C1, C3, C5, C6 · Q1, Q2, Q3, Q6.

**How this chapter fits the design round:** use the [45-minute framework](README.md) to run the round. This chapter gives you the parts you pull out during the "deep dive" minutes. It does not repeat what other chapters own:
- CAP and PACELC, replicas and replica lag, sharding, Redis locks → [Databases & Caching](../staff-architect-forge/03-month2-lld-react-python-db/05-db-mongo-postgres-coding-drills.md) (C7, C8, C12, C13).
- API gateway, retries, circuit breaker, observability → [Microservices](../staff-architect-forge/04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md) (C4, C5, C13).
- K8s Services, probes, CronJob → [Docker & Kubernetes](../aws/02-kubernetes-eks-ephemeral-envs.md) (C4, C5, C6).

**The big picture — where each building block sits in a normal design.** Every box is a concept below.

```mermaid
flowchart TD
  U["Users"] --> LB["Load balancer: picks a healthy server - C4"]
  LB --> API["Node.js API pods found by discovery - C4"]
  API --> ID["ID generator: Snowflake or UUID v7 - C2"]
  API --> CH["Cache cluster: keys placed by consistent hashing - C1"]
  API --> DB["Database replicas: quorum and consistency - C5"]
  API --> BF["Bloom filter: fast not-present check - C7"]
  L["Leader pod: runs cron once - C3"] --> DB
  M["SLO dashboard: error budget - C6"] -.-> API
```

*What to notice:* none of these boxes is a full system. Each one is a small, reusable answer you plug into a bigger design.

---

# Part A — Concepts

## C1. Consistent hashing
`★★★ Must-know`

> **Think first:** your Redis cache has 4 nodes and uses `hash(key) % 4`. On Big Billion Day you add a 5th node. How many cached keys suddenly point to the wrong node?

> **30-second version:** consistent hashing puts servers and keys on one circle (a "ring"). A key goes to the first server you meet when you walk clockwise. When you add or remove a server, only the keys next to it move — about 1/N of all keys — instead of almost all keys.

**What it is.** Consistent hashing is a way to decide "which server owns this key". Both servers and keys are hashed to numbers on a circle from 0 to 2³²−1. Each key belongs to the next server point clockwise.

**Why it exists.** The simple way is `server = hash(key) % N`. It works well until N changes. When N goes from 4 to 5, the remainder changes for about 80% of keys. In a cache, that means 80% misses at once. All those misses hit the database together, and the database can fall over. This is called a **cache stampede** (many requests hit the slow store at the same time). Consistent hashing keeps most keys where they were.

**In simple words:** modulo hashing reshuffles almost everything; consistent hashing moves only the keys of one server's neighbour.

**Picture it:** a circular food court with counters around it.

| Analogy part | Real part |
|---|---|
| The round food court | The hash ring (0 to 2³²−1) |
| Each counter's spot on the circle | A server's hash point |
| A customer walking clockwise to the first open counter | A key going to the next server point |
| A new counter opens between two others | A new server added to the ring |
| Only customers just before the new counter change counters | Only about 1/N of keys move |
| One owner running 3 small counters at different spots | Virtual nodes for one server |

Read the table top to bottom. The key idea is the last two rows: a new counter only takes customers from its neighbour. And one owner with many small counters gets a fair share of customers.

### The ring (architecture)

```mermaid
flowchart LR
  K1["key user 42 hashes to 1.1 billion"] -->|"walk clockwise"| A["Node A at 1.5 billion"]
  K2["key cart 9 hashes to 2.0 billion"] -->|"walk clockwise"| B["Node B at 2.6 billion"]
  K3["key order 7 hashes to 3.0 billion"] -->|"walk clockwise"| C["Node C at 3.4 billion"]
  K4["key otp 5 hashes to 4.1 billion"] -->|"wraps past the top"| D["Node D at 0.4 billion"]
```

*What to notice:* a key never asks "how many servers are there?". It only asks "who is next on the circle?". That is why changing N does not reshuffle everything.

### Adding a node (flow)

```mermaid
sequenceDiagram
  participant Ops as Ops engineer
  participant Ring as Hash ring in each client
  participant E as New node E
  participant B as Node B
  Ops->>Ring: 1. Add node E with 200 virtual points
  Ring->>Ring: 2. Insert E points and keep the ring sorted
  Ring->>E: 3. Keys just before each E point now map to E
  Ring->>B: 4. B and other neighbours lose only those keys
  E-->>Ring: 5. E warms up from DB on first misses
```

1. The ops engineer (or autoscaler) adds node E to the list of servers.
2. Each client re-builds its sorted ring. Node E gets many points, not one.
3. Keys that fall just before an E point now belong to E.
4. Only the neighbour nodes lose keys. All other keys stay put.
5. E has an empty cache, so its first reads miss and go to the database. Only about 20% of keys do this, so the database survives.

### Virtual nodes

With one point per server, the ring is uneven. One server may own a big arc and another a tiny one. **Virtual nodes** (vnodes — many points on the ring for one real server) fix this. Server A is placed at `A#0`, `A#1` … `A#199`. Now each server owns many small arcs, and the total evens out.

Virtual nodes give two more wins:
1. **Weighting:** a bigger machine gets more vnodes, so it gets more keys.
2. **Smooth removal:** when a node dies, its many small arcs go to many different neighbours. One neighbour does not take all the load.

**Watch it move:** 1,000,000 keys (`user:0` … `user:999999`), MD5-based ring, measured with the code below.

| Step | Setup | Keys that moved | Load per node after 5 nodes |
|---|---|---|---|
| 1 | `hash % 4` → `hash % 5` | 800,000 (80.0%) | even, but 80% cache misses at once |
| 2 | Ring, 1 point per node, 4 → 5 | 254,000 (25.4%) | very uneven: 8.6% to 32.4% |
| 3 | Ring, 100 vnodes per node, 4 → 5 | 221,000 (22.1%) | 16.4% to 22.1% |
| 4 | Ring, 200 vnodes per node, 4 → 5 | 195,000 (19.5%) | 19.1% to 20.7% |

How to read it: row 1 is the disaster. Rows 2 to 4 show that the ring moves close to the ideal 1/5 = 20%. More vnodes make the load even. In simple words: **ring + vnodes = few keys move and every node gets a fair share.**

**Worked example — why modulo moves 80%.** A key stays on the same node only if `h % 4 === h % 5`. Look at `h` from 0 to 19 (the pattern repeats every 20). Only `h = 0, 1, 2, 3` give the same answer for both. That is 4 out of 20 = 20% that stay. So 80% move. With 10 lakh cached keys, that is 8 lakh misses hitting Postgres in the same minute.

### Code walkthrough

```js
import { createHash } from 'node:crypto';

const hash32 = (s) => createHash('md5').update(s).digest().readUInt32BE(0);

export class HashRing {
  constructor(nodes = [], vnodes = 200) {
    this.vnodes = vnodes;
    this.ring = []; // sorted list of { point, node }
    nodes.forEach((n) => this.add(n));
  }
  add(node) {
    for (let i = 0; i < this.vnodes; i++) {
      this.ring.push({ point: hash32(`${node}#${i}`), node });
    }
    this.ring.sort((a, b) => a.point - b.point);
  }
  remove(node) {
    this.ring = this.ring.filter((v) => v.node !== node);
  }
  get(key) {
    const h = hash32(key);
    let lo = 0, hi = this.ring.length; // find first point >= h
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (this.ring[mid].point < h) lo = mid + 1; else hi = mid;
    }
    return this.ring[lo % this.ring.length].node; // past the top? wrap to 0
  }
}
```

**What this code does, line by line:**
1. `hash32` turns any string into a number from 0 to 2³²−1. MD5 is fine here because we need spread, not security.
2. The constructor stores how many vnodes each server gets and an empty ring.
3. `add` puts 200 points for one server on the ring, named `node#0` to `node#199`. Different names give different hash points.
4. After adding, we sort the ring by point. A sorted ring lets us search fast.
5. `remove` drops every point of that server. Its keys now fall to the next points clockwise.
6. `get` hashes the key, then does a **binary search** (cut the list in half each time) for the first point that is ≥ the key's hash. With 5 nodes × 200 = 1,000 points, that is about 10 steps.
7. If the key's hash is bigger than every point, `lo` equals the ring length. `% length` wraps it to index 0. That is the "circle" part.

Usage: `const ring = new HashRing(['redis-a', 'redis-b', 'redis-c', 'redis-d']); ring.get('cart:9')`.

**Real use cases:**
1. **Distributed caches:** Memcached clients (the "ketama" scheme) and many Redis client-side sharding libraries place keys with a ring. Adding a cache node on a sale day does not wipe the whole cache.
2. **Databases:** Amazon's Dynamo paper (2007) and Apache Cassandra place data on a token ring with virtual nodes. Cassandra's `num_tokens` setting is the number of vnodes per node (default 256 in old versions, 16 since 4.0).

Note: **Redis Cluster is different.** It uses 16,384 fixed **hash slots** (`CRC16(key) % 16384`). Slots are moved between nodes when you add one. The goal is the same: move only a slice of keys.

**Product & business lens:**
- **Feature:** a Flipkart-style sale needs extra cache nodes at 11:55 PM. With a ring, you add them without a cold cache for every user.
- **Metric it moves:** cache hit rate stays above ~90% during scale-out, so p95 latency and DB cost stay flat.
- **Cost of getting it wrong:** modulo hashing turns "add one node" into a self-made outage — 80% misses, DB overload, failed checkouts during the highest-revenue hour.

**Where it breaks:**
1. **Hot key** (one key gets huge traffic, like a live IPL score). Hashing cannot split one key. *Detect:* per-key request metrics, Redis `--hotkeys`. *Fix:* local in-process cache for that key, or copy it under `score#1` … `score#10` and read a random copy.
2. **Clients disagree on the ring.** One pod has 4 nodes in its list, another has 5. The same key goes to two places. *Detect:* hit rate drops on some pods only. *Fix:* load the node list from one source (config service, K8s EndpointSlice) and roll it out together.
3. **Too few vnodes.** Load is uneven, as row 2 shows. *Fix:* use 100–256 vnodes per node.

> **Quick check:**
> 1. With `hash % N`, going from 4 to 5 nodes moves what share of keys?
> 2. True or false: virtual nodes reduce how many keys move — why?
> 3. One product page key gets 50,000 reads per second. Does consistent hashing help?

> **Answers:** 1. About 80% — only keys where `h % 4` equals `h % 5` stay, which is 4 out of every 20. 2. Mostly false — the ring already moves about 1/N; vnodes mainly make the load even and spread a dead node's keys over many neighbours. 3. No — one key always maps to one node; use a local cache or split the hot key into copies.

> **Explain it back:** Consistent hashing puts servers and keys on a ______. A key goes to the next server ______. Adding a node moves about ______ of the keys. ______ nodes make the load even.

> **Answers:** ring (circle); clockwise; 1/N (20% when going to 5 nodes); Virtual.

---

## C2. Distributed unique IDs — UUID v4, UUID v7, Snowflake, sequences
`★★★ Must-know`

> **Think first:** 12 order-service pods all create orders at the same time. No pod talks to another. How does each order still get a unique ID that also sorts by time?

> **30-second version:** you need IDs that never clash, without one central counter becoming a bottleneck. UUID v4 is fully random (safe, but bad for index order). UUID v7 and Snowflake put the time first, so new IDs sort at the end of the index. Snowflake fits in 64 bits; UUIDs need 128.

**What it is.** A distributed ID is a unique number or string made by many machines at once. No machine has to ask another machine first.

**Why it exists.** In a single database, `SERIAL` or `IDENTITY` (an auto-increment counter) is enough. But with many services, many databases or shards, one counter becomes:
1. A **single point of failure** — if it is down, no one can create orders.
2. A **bottleneck** — every insert waits for it.
3. A **leak** — order 1005 tells a competitor you had 1,004 orders.

Without distributed IDs, two shards would both create order `1005`, and merging data would break.

**Picture it:** railway PNR numbers.

| Analogy part | Real part |
|---|---|
| Every booking counter prints its own PNR | Every pod makes its own ID |
| PNR starts with the zone code | Machine ID bits in Snowflake |
| Date and time printed on the ticket | Timestamp bits at the front |
| Ticket number for that counter that day | Sequence bits |
| No counter calls Delhi HQ before printing | No central coordination per ID |

The table shows the trick: if each part of the ID comes from a different source (time, machine, counter), two machines can never print the same ID.

### The options (architecture)

```mermaid
flowchart TD
  NEED["Need a unique ID"] --> Q1{"Need it sorted by time?"}
  Q1 -->|"no"| V4["UUID v4: 122 random bits"]
  Q1 -->|"yes"| Q2{"Must fit in 64 bits?"}
  Q2 -->|"no"| V7["UUID v7: time plus random, 128 bits"]
  Q2 -->|"yes"| Q3{"One DB is enough?"}
  Q3 -->|"yes"| SEQ["DB sequence or IDENTITY"]
  Q3 -->|"no"| SF["Snowflake: time plus machine plus sequence"]
  SEQ -.->|"many DBs"| TK["Ticket server or sequence blocks"]
```

*What to notice:* the two real questions are "must it sort by time?" and "must it fit in 64 bits?". Answer those and the choice is almost made.

| Option | Size | Sorted by time? | Needs coordination? | Main risk |
|---|---|---|---|---|
| DB sequence / IDENTITY | 64 bit | Yes | Yes, one DB | Bottleneck, leaks volume |
| Ticket server | 64 bit | Yes | Yes, a small DB | One more service to run |
| UUID v4 | 128 bit | No | No | Random index inserts, page splits |
| UUID v7 | 128 bit | Yes (to the ms) | No | Shows create time |
| Snowflake | 64 bit | Yes (to the ms) | Machine ID only | Clock going backwards |

How to read it: move down the table and coordination goes away. The price is size (UUID) or care with clocks and machine IDs (Snowflake). The takeaway: **for a new Postgres table, UUID v7 is the easy default; Snowflake when you need 64-bit IDs at very high rates.**

### Snowflake bit layout

Twitter shared Snowflake in 2010. One ID is a signed 64-bit number:

| Part | Bits | Range | Meaning |
|---|---|---|---|
| Sign | 1 | always 0 | Keeps the number positive |
| Timestamp | 41 | 2⁴¹ ms ≈ 69.7 years | Milliseconds since a custom epoch |
| Machine ID | 10 | 0–1,023 | Which pod or worker made it |
| Sequence | 12 | 0–4,095 | Counter inside the same millisecond |

How to read it: time is in the high bits, so a later ID is always a bigger number. Each machine can make 4,096 IDs per millisecond — about 41 lakh per second per machine. Two machines never clash because their machine bits differ.

### UUID v4 vs v7

- **UUID v4:** 122 random bits plus version bits. Clash chance is tiny. But new rows land at random places in a B-tree index. The index pages split and fill the cache with cold pages. Inserts slow down as the table grows.
- **UUID v7** (RFC 9562, May 2024): the first 48 bits are Unix time in milliseconds, the rest is mostly random. New rows go to the right end of the index, like a sequence. PostgreSQL 18 has a built-in `uuidv7()` function *(as of Dec 2026)*; in Node, the `uuid` npm package has `v7()`.

**In simple words:** v4 = random, so the index gets messy; v7 = time first, so the index stays tidy.

### How one Snowflake ID is made (flow)

```mermaid
sequenceDiagram
  participant H as Order handler
  participant G as Snowflake generator in the pod
  participant C as System clock
  participant DB as Postgres
  H->>G: 1. nextId
  G->>C: 2. Read current ms
  G->>G: 3. Same ms as last time? add 1 to sequence
  G->>G: 4. Sequence full? wait for next ms
  G-->>H: 5. time bits, machine bits, sequence bits
  H->>DB: 6. INSERT order with bigint id
```

1. The handler asks the generator inside its own pod. No network call.
2. The generator reads the clock in milliseconds.
3. If it is the same millisecond as the last ID, the sequence goes up by 1. If it is a new millisecond, the sequence resets to 0.
4. If 4,096 IDs were already used this millisecond, it waits for the next one.
5. It shifts the three parts into place and joins them.
6. The ID is stored as a `bigint`.

**Watch it move:** machine ID 37, epoch 2025-01-01 UTC.

| Call | Clock ms (since epoch) | Last ms | Sequence | Result |
|---|---|---|---|---|
| 1 | 62,244,000,000 | none | 0 | new ms → seq 0 |
| 2 | 62,244,000,000 | 62,244,000,000 | 1 | same ms → seq 1 |
| 3 | 62,244,000,000 | 62,244,000,000 | 5 (after 3 more) | same ms → seq 5 |
| 4 | 62,244,000,001 | 62,244,000,000 | 0 | new ms → reset |
| 5 | 62,243,999,990 | 62,244,000,001 | — | clock went back → refuse |

**Worked example.** Time: 2026-12-22 10:00:00 UTC. Custom epoch: 2025-01-01 00:00:00 UTC (`1735689600000`).
1. Time part = `1797933600000 − 1735689600000 = 62,244,000,000` ms.
2. Shift left by 22 bits (10 machine + 12 sequence): `62,244,000,000 × 4,194,304`.
3. Add machine 37 shifted by 12 bits (`37 × 4,096 = 151,552`) and sequence 5.
4. Result: **`261070258176151557`** — an 18-digit number.
5. Decode it back: `id >> 22n` gives the time, `(id >> 12n) & 1023n` gives 37, `id & 4095n` gives 5.

**The JavaScript trap:** `Number(261070258176151557n)` gives `261070258176151550`. The last digits are lost. JS numbers are exact only up to 2⁵³−1 (`9007199254740991`, 16 digits). So keep Snowflake IDs as `BigInt` in Node and send them as **strings** in JSON. Twitter's API added `id_str` for exactly this reason.

### Code walkthrough

```js
const EPOCH = 1735689600000n; // 2025-01-01T00:00:00Z, our custom epoch

export function snowflake(machineId) {
  if (machineId < 0 || machineId > 1023) throw new Error('machineId 0..1023');
  const machine = BigInt(machineId) << 12n;
  let lastMs = -1n;
  let seq = 0n;
  return function nextId() {
    let now = BigInt(Date.now());
    if (now < lastMs) throw new Error('clock moved backwards');
    if (now === lastMs) {
      seq = (seq + 1n) & 4095n;           // keep 12 bits
      if (seq === 0n) {                    // 4,096 IDs used in this ms
        while (now <= lastMs) now = BigInt(Date.now()); // wait for next ms
      }
    } else {
      seq = 0n;
    }
    lastMs = now;
    return ((now - EPOCH) << 22n) | machine | seq;
  };
}
// const nextId = snowflake(Number(process.env.MACHINE_ID));
// res.json({ id: nextId().toString() }); // string, never Number
```

**What this code does, line by line:**
1. `EPOCH` is our own start date. A recent epoch keeps the numbers smaller and gives about 69 years of IDs from 2025.
2. The machine ID must fit in 10 bits, so we reject anything outside 0–1,023.
3. We pre-shift the machine ID by 12 bits once, so each call does less work.
4. `lastMs` and `seq` live in the closure. Each pod has its own copy, which is fine because machine IDs differ.
5. We read the clock as a `BigInt`, because the final value is bigger than 2⁵³.
6. If the clock went backwards (an NTP (Network Time Protocol) correction), we refuse. Making an ID now could repeat an old one.
7. Same millisecond: add 1 to the sequence. `& 4095n` wraps 4,096 back to 0.
8. If it wrapped to 0, we used all 4,096 numbers. We spin until the next millisecond.
9. New millisecond: reset the sequence to 0.
10. Join: time in the high bits, then machine, then sequence, using shift and OR.
11. The comments show usage: the machine ID comes from config, and the API sends the ID as a string.

**Where the machine ID comes from:** a K8s StatefulSet gives stable pod names (`id-gen-0`, `id-gen-1`), so the number at the end can be the machine ID. For a normal Deployment, a pod can claim a free number from Redis or a DB table at startup and keep it with a lease (see C3).

**Ticket server and sequence blocks.** Flickr's "ticket server" (2010) was a tiny MySQL table that only hands out auto-increment numbers. Two servers gave odd and even numbers, so one could fail. A modern version: each service grabs a **block** of 1,000 numbers at once (`UPDATE id_blocks SET next = next + 1000 RETURNING next`) and hands them out from memory. One DB call per 1,000 IDs.

**Real use cases:**
1. **Social and chat apps:** Twitter, Discord and Instagram use Snowflake-style 64-bit IDs. Messages sort by ID, so "load older messages" is just `WHERE id < :lastId`.
2. **Payments and banking:** a UPI-style payment service uses UUID v7 or Snowflake for `payment_id`, so IDs are made in any region without a call to a central counter, and recent payments sit together in the index.

**Product & business lens:**
- **Feature:** an order ID the customer can quote on a support call, made in any region, even when one region is cut off.
- **Metric it moves:** insert throughput and p95 write latency stay flat as tables grow (no random index pages, no central counter).
- **Cost of getting it wrong:** duplicate IDs after a clock jump mean two orders share one ID — wrong refunds, broken reconciliation, audit findings in a bank.

**Where it breaks:**
1. **Clock goes backwards** (NTP fix, VM pause). *Detect:* the "clock moved backwards" error count. *Fix:* refuse or wait until the clock passes `lastMs`; use a slew-only NTP setting so the clock slows down instead of jumping.
2. **Two pods with the same machine ID** (copy-pasted config). *Detect:* unique-key violations on insert. *Fix:* assign IDs from a StatefulSet ordinal or a leased registry, never by hand.
3. **IDs sent as JSON numbers.** *Detect:* the frontend shows IDs ending in `…550` that do not exist. *Fix:* always serialise as strings.

> **Quick check:**
> 1. In Snowflake, how many bits are the timestamp, machine and sequence?
> 2. True or false: UUID v4 is a good primary key for a busy Postgres table — why?
> 3. Your Node API returns a Snowflake ID as a JSON number. What does the browser see?

> **Answers:** 1. 41 bits time, 10 bits machine, 12 bits sequence (plus 1 sign bit) — 64 bits in total. 2. Mostly false — it is unique, but random values spread inserts all over the B-tree index, which causes page splits and slow inserts; UUID v7 fixes this. 3. A wrong number — JS loses digits beyond 2⁵³, so the last digits change; send it as a string.

> **Explain it back:** UUID v7 puts the ______ first, so new rows go to the ______ of the index. Snowflake is ______ bits: time, ______ ID and sequence. In Node, keep it as a ______ and send it as a ______.

> **Answers:** timestamp; right end (end); 64; machine; BigInt; string.

> **Fun fact:** Discord's message IDs are Snowflakes with their own epoch (the first second of 2015). That is why any Discord message ID tells you exactly when the message was sent.

---

## C3. Leader election, leases and fencing tokens
`★★★ Must-know`

> **Think first:** your Node.js settlement service runs as 5 pods on Kubernetes. A `node-cron` job inside the app fires at 2 AM. How many settlement runs happen, and how do you make it exactly one?

> **30-second version:** some work must be done by exactly one process: a cron, a scheduler, a partition owner. Leader election picks one pod as leader. The leader holds a **lease** (a lock with an expiry) and keeps renewing it. If it dies, the lease expires and another pod takes over. A **fencing token** stops an old leader that "wakes up" late from doing damage.

**What it is.** Leader election is a way for many copies of a service to agree that one of them is "in charge" right now. The others stand by. If the leader stops, a new one is chosen.

**Why it exists.** We run many pods for high availability. But some jobs break if many pods do them:
1. A nightly settlement or interest calculation would run 5 times.
2. A scheduler would send each reminder SMS 5 times.
3. Two writers to one Kafka partition or one file would mix up data.

Without leader election, you either run one pod (no high availability) or you get duplicate work.

**Picture it:** the class monitor.

| Analogy part | Real part |
|---|---|
| Class monitor | The leader pod |
| Monitor badge valid for one period only | Lease with a TTL (time to live) |
| Monitor shows the badge to the teacher every period | Heartbeat / lease renewal |
| Monitor is absent → next student takes the badge | Lease expires → another pod becomes leader |
| Badge number goes up each time it changes hands | Fencing token |
| Office rejects a note with an old badge number | Storage rejects writes with an old token |

The last two rows are the important part. A badge alone is not enough. If the old monitor comes back late with an old note, the office must check the number and say "no".

### Who holds the lease (architecture)

```mermaid
flowchart LR
  P1["Pod 1: leader, renews every 5 s"] -->|"renew lease"| S["Lease store: Redis, etcd, ZooKeeper or K8s Lease"]
  P2["Pod 2: follower"] -.->|"try to acquire"| S
  P3["Pod 3: follower"] -.->|"try to acquire"| S
  P1 -->|"write with token 42"| DB["Database checks token"]
  S -->|"token 42"| P1
```

*What to notice:* the lease store decides who is leader. The database is the last guard: it checks the token on every write.

### Leader dies and a new one takes over (flow)

```mermaid
sequenceDiagram
  participant A as Pod A old leader
  participant L as Lease store
  participant B as Pod B
  participant DB as Database
  A->>L: 1. Acquire lease 15 s, get token 41
  A->>DB: 2. Write with token 41 - ok
  A->>A: 3. Long GC pause 20 s, no renew
  B->>L: 4. Lease expired, acquire, get token 42
  B->>DB: 5. Write with token 42 - ok, DB saves 42
  A->>DB: 6. Wakes up, writes with token 41
  DB-->>A: 7. Rejected, 41 is older than 42
```

1. Pod A gets the lease for 15 seconds and fencing token 41.
2. A writes normally. The database remembers the highest token it has seen: 41.
3. A freezes (a long garbage-collection pause, a CPU throttle, or a network cut). It cannot renew.
4. The lease expires. Pod B gets it with token 42.
5. B writes. The database now remembers 42.
6. A wakes up. It still *thinks* it is leader and tries to write.
7. The database sees 41 < 42 and rejects it. No damage.

**In simple words:** the lease picks one leader most of the time; the fencing token makes the database safe even when two pods both think they lead.

### Split brain

**Split brain** means two nodes both believe they are the leader at the same time. It happens when:
- the network splits the cluster into two groups, and each group picks its own leader, or
- an old leader pauses and comes back after its lease expired (the flow above).

Two fixes work together:
1. **Majority (quorum) rule.** Use an odd number of coordination nodes (3 or 5). A leader needs votes from a majority. With 5 nodes, a side needs 3. Only one side of a split can have 3, so only one side can elect a leader. This is how etcd (Raft) and ZooKeeper (ZAB) work.
2. **Fencing tokens.** Even with quorum, a paused process can act late. The resource itself must reject old tokens. Good token sources: an etcd revision number, a ZooKeeper `zxid`, a Redis `INCR`, or a Postgres sequence.

The basic Redis lock (`SET NX PX`) and why Redlock alone is not enough for money is covered in [Databases & Caching C12](../staff-architect-forge/03-month2-lld-react-python-db/05-db-mongo-postgres-coding-drills.md#C12). This concept adds the **renewing leader** and the token check.

### Heartbeats and timing

A **heartbeat** is a small "I am alive" message sent on a fixed timer. The lease renewal *is* the heartbeat. Three timings matter:

| Setting | Typical value | What it controls |
|---|---|---|
| Lease duration | 15 s | How long a dead leader blocks others |
| Renew every | 5 s (about 1/3 of lease) | How many missed renews are allowed |
| Retry every (followers) | 2 s | How fast a follower notices a free lease |

How to read it: a dead leader is replaced in at most "lease duration + retry" (about 15–17 s). A shorter lease gives faster failover but more false failovers during small hiccups. Kubernetes' own controller-manager uses 15 s lease, 10 s renew deadline and 2 s retry by default.

### Kubernetes Lease

Kubernetes has a built-in object for this: `Lease` (API group `coordination.k8s.io`). The scheduler and controller-manager use it to pick one active copy. It stores:
- `holderIdentity` — which pod is leader,
- `leaseDurationSeconds` — how long it is valid,
- `renewTime` — when the leader last renewed,
- `leaseTransitions` — how many times leadership changed (a natural fencing counter).

Go services use `client-go`'s `leaderelection` package. In Node.js, the `@kubernetes/client-node` library can read and update Lease objects, or you can use Redis as below. *(Library APIs change; check the version you use.)*

**Watch it move:** lease 15 s, renew every 5 s, 3 pods.

| Time | Pod A | Pod B | Lease holder | Token |
|---|---|---|---|---|
| 0 s | acquires | tries, fails | A, expires at 15 s | 41 |
| 5 s | renews | tries, fails | A, expires at 20 s | 41 |
| 8 s | freezes (GC pause) | tries, fails | A, expires at 20 s | 41 |
| 20 s | still frozen | lease free | none | 41 |
| 21 s | still frozen | acquires | B, expires at 36 s | 42 |
| 28 s | wakes, writes with 41 | renews | B | DB rejects 41 |

### Code walkthrough — Redis lease with a fencing token

```js
import { randomUUID } from 'node:crypto';

const ME = randomUUID();
const KEY = 'leader:settlement';
const TTL = 15000; // lease 15 s
const RENEW = `if redis.call('get', KEYS[1]) == ARGV[1]
  then return redis.call('pexpire', KEYS[1], ARGV[2]) else return 0 end`;
let isLeader = false;
let fence = 0;

async function tick(redis) {
  if (isLeader) {
    isLeader = (await redis.eval(RENEW, 1, KEY, ME, TTL)) === 1;
  } else if (await redis.set(KEY, ME, 'PX', TTL, 'NX')) {
    isLeader = true;
    fence = await redis.incr('fence:settlement'); // grows with every new leader
  }
}

export function startLeaderLoop(redis, job) {
  setInterval(() => tick(redis).catch(() => { isLeader = false; }), 5000);
  setInterval(() => { if (isLeader) job(fence).catch(console.error); }, 60000);
}

// Inside job(fence) — the DB is the final guard:
// UPDATE settlement_run SET status = 'running', fence = $1
//   WHERE run_date = $2 AND fence <= $1; -- 0 rows: an old leader
```

**What this code does, line by line:**
1. `ME` is a random ID for this pod. It is the value we store in the lock, so we can prove it is ours.
2. `KEY` is the lease name and `TTL` is the lease time, 15 seconds.
3. `RENEW` is a small Lua script. It extends the expiry **only if** the stored value is still ours. Redis runs a Lua script in one step, so no other pod can sneak in between the check and the extend.
4. `isLeader` and `fence` hold this pod's current state.
5. In `tick`, a leader tries to renew. If renew returns 0, someone else owns the key now, so we step down.
6. A follower tries `SET key ME PX 15000 NX`. `NX` means "only if the key does not exist". Only one pod can win.
7. The winner calls `INCR` on a separate counter. Every new leader gets a bigger number — the fencing token.
8. `startLeaderLoop` runs `tick` every 5 seconds (one third of the lease). Any Redis error makes us step down, which is the safe choice.
9. Every minute, only the leader runs the job and passes the token along.
10. The SQL comment shows the real safety check: the update only works if the stored token is not bigger than ours. An old leader updates 0 rows and stops.

**Real use cases:**
1. **Cron on one pod:** a bank's nightly interest posting or a loan EMI reminder job runs inside a Node service with 5 replicas. Only the leader runs it. (Other options — K8s CronJob, BullMQ job schedulers — are compared in Q1.)
2. **Kafka and databases:** Kafka picks one leader per partition (with KRaft in new versions); Postgres high-availability tools like Patroni use etcd or Consul leases to pick the one primary. If two primaries took writes, bank balances would split.

**Product & business lens:**
- **Feature:** "your EMI is due tomorrow" SMS sent once per customer, on time, even when a pod dies at 1:59 AM.
- **Metric it moves:** duplicate-job rate goes to zero; failover time is a known number (about 15–20 s).
- **Cost of getting it wrong:** a split brain in settlement posts interest twice; the bank must reverse lakhs of entries, answer customer complaints and explain it to the regulator.

**Where it breaks:**
1. **Lease too short for GC pauses or slow networks.** Leaders flip all the time. *Detect:* a "leader changed" metric (`leaseTransitions` keeps rising). *Fix:* lease about 3× the renew interval, and fix the pause (heap size, CPU limits).
2. **No fencing on the resource.** Two leaders both write. *Detect:* duplicate rows, double emails. *Fix:* fencing token check, or a unique constraint like `(job_name, run_date)`.
3. **Leader does too much.** One pod becomes a hotspot and a single point of slowness. *Fix:* let the leader only *assign* work; followers *do* the work through a queue.

> **Quick check:**
> 1. What is a lease, and why must the leader renew it?
> 2. True or false: with a 5-node etcd cluster, both sides of a 2–3 network split can elect a leader — why?
> 3. An old leader wakes up after its lease expired and writes to the DB. What stops it?

> **Answers:** 1. A lease is a lock with an expiry; the leader renews it as a heartbeat so that if it dies, the lease runs out and another pod can take over. 2. False — a leader needs a majority (3 of 5), and only the 3-node side has it. 3. A fencing token: the DB has already seen a bigger token from the new leader and rejects the older one.

> **Explain it back:** The leader holds a ______ and renews it on a timer called a ______. If it stops, another pod takes over after the ______ expires. To stop a paused old leader, the ______ checks a ______ token that only goes up.

> **Answers:** lease; heartbeat; lease (TTL); database (storage / resource); fencing.

> **Real interview moment:** in GCC and product rounds, candidates often report "your scheduler runs on 3 pods — how do you stop duplicate runs?" right after a design question. The follow-up is almost always "and what if the lock expires while the job is still running?" — that is where fencing tokens win the point.

---

## C4. Service discovery and load balancing
`★★★ Must-know`

> **Think first:** your `payment-svc` runs 6 pods. Pods die and come back with new IP addresses all day. How does `order-svc` always reach a healthy one — and which one should it pick?

> **30-second version:** **service discovery** answers "where are the live copies of this service right now?". **Load balancing** answers "which copy should get this request?". On Kubernetes you call a stable name (`payment-svc`); DNS and kube-proxy do both jobs. Know the algorithms (round robin, least connections, consistent hash) and the layers (L4 vs L7).

**What it is.**
- **Service discovery** keeps a live list of addresses for each service. Instances register when they start and are removed when they die or fail a health check.
- **Load balancing** spreads requests over that list using an algorithm.
- **Health checks** are small regular probes ("are you OK?") that remove bad instances from the list.

**Why it exists.** In the cloud, servers are not fixed. Autoscaling adds pods, deploys replace them, and crashes remove them. Hard-coded IPs break within hours. Without balancing, one pod gets all traffic while five sit idle.

The basic gateway/BFF/discovery picture is in [Microservices C4](../staff-architect-forge/04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#C4), and K8s Service types are in [Docker & Kubernetes C4](../aws/02-kubernetes-eks-ephemeral-envs.md#C4). Here we go deeper into **how the choice is made** and **where it breaks**.

**Picture it:** a big hospital reception.

| Analogy part | Real part |
|---|---|
| Reception's list of doctors on duty today | Service registry / EndpointSlice |
| Doctor signs in and signs out | Register and deregister |
| Nurse checks each doctor is in the cabin | Health check / readiness probe |
| Patient asks for "cardiology", not a doctor's name | Calling a service name, not an IP |
| Reception sends you to the doctor with the shortest queue | Least-connections load balancing |
| Your regular doctor sees you every time | Sticky sessions / consistent hash |

So the receptionist does two jobs: keep the list correct, and pick the best doctor for each patient. Discovery is the list; balancing is the pick.

### Two styles of discovery (architecture)

```mermaid
flowchart TD
  subgraph SS["Server-side discovery"]
    C1["order-svc"] --> LB["Load balancer or K8s Service"]
    LB --> P1["payment pod 1"]
    LB --> P2["payment pod 2"]
  end
  subgraph CS["Client-side discovery"]
    C2["order-svc with registry client"] -->|"1. get list"| REG["Registry: Consul or Eureka"]
    C2 -->|"2. call chosen pod"| P3["payment pod 3"]
    P3 -.->|"register and heartbeat"| REG
  end
```

*What to notice:* in server-side discovery the caller knows one name and a middle box picks. In client-side discovery the caller gets the full list and picks by itself.

| Style | Who picks the instance | Example | Good | Bad |
|---|---|---|---|---|
| Server-side | A load balancer | K8s Service, AWS ALB/NLB | Simple clients, any language | One more hop |
| Client-side | The calling service | Consul, Eureka, gRPC client LB | No extra hop, smarter picks | Library needed in each language |
| DNS-based | DNS returns IPs | CoreDNS, Route 53 | Works everywhere | Caching makes changes slow |
| Service mesh | A sidecar proxy | Istio, Linkerd (Envoy) | Per-request L7 balancing, retries | More moving parts |

How to read it: the further down, the more control you get and the more parts you run. For most Node.js teams on EKS, **server-side through a K8s Service is the default**; add a mesh or client-side balancing only when you hit the gRPC problem below.

### How a request reaches a pod on Kubernetes (flow)

```mermaid
sequenceDiagram
  participant O as order-svc pod
  participant D as CoreDNS
  participant K as kube-proxy rules on the node
  participant P as payment pod 2
  O->>D: 1. Resolve payment-svc.prod.svc.cluster.local
  D-->>O: 2. ClusterIP 10.96.12.7
  O->>K: 3. TCP connect to 10.96.12.7 port 80
  K->>K: 4. Pick one ready pod from EndpointSlice
  K->>P: 5. Forward to pod IP 10.0.3.21 port 3000
  P-->>O: 6. Response on the same connection
```

1. The Node app calls `http://payment-svc`. The pod's DNS settings expand it to the full name.
2. CoreDNS returns the Service's **ClusterIP**, a virtual IP that never changes.
3. The app opens a TCP connection to that IP.
4. kube-proxy has written iptables or IPVS rules on the node. They pick one **ready** pod from the EndpointSlice (the live list of pod IPs). Only pods that pass the readiness probe are in it ([Docker & Kubernetes C6](../aws/02-kubernetes-eks-ephemeral-envs.md#C6)).
5. Packets go to that pod's real IP.
6. The reply comes back. **All later requests on this same connection go to the same pod.**

**In simple words:** K8s balances **connections**, not requests. Remember this for the gRPC trap below.

### Load-balancing algorithms

| Algorithm | How it picks | Best for | Weak spot |
|---|---|---|---|
| Round robin | Next server in turn | Same-size servers, short requests | Ignores slow servers |
| Weighted round robin | More turns for bigger servers | Mixed machine sizes | Weights set by hand |
| Least connections | Server with fewest open requests | Mixed request lengths (LLM streams) | Needs live counts |
| Power of two choices | Pick 2 at random, send to the less busy | Large fleets, many balancers | Slightly random |
| Consistent hash / sticky | Same key → same server | Caches, WebSocket, sessions | Hot keys, uneven load |

How to read it: start with round robin. Move to least connections when request times vary a lot. For example, an LLM chat stream may take 8 s while a balance check takes 20 ms. Use a hash only when the same user must land on the same server. Power of two choices is what Envoy's `LEAST_REQUEST` does by default, and it works well without a global view.

### L4 vs L7

- **L4 (transport layer)** balancers see only IP and port. They forward TCP or UDP connections. They are very fast and cheap. Examples: AWS NLB, K8s ClusterIP (kube-proxy).
- **L7 (application layer)** balancers read HTTP: path, headers, cookies. They can route `/payments` to one service and `/kyc` to another, retry, add auth, and balance **each request**. Examples: AWS ALB, NGINX, Envoy, API gateways.

| Need | Pick |
|---|---|
| Raw TCP, millions of connections, static IP | L4 (NLB) |
| Path routing, TLS termination, WAF, header rules | L7 (ALB, NGINX, Envoy) |
| gRPC or HTTP/2 between services | L7 (or client-side), because L4 pins one connection |

**Watch it move:** least connections with 3 Node pods serving a chat API. Each number is the count of open requests on that pod.

| Event | Pod 1 | Pod 2 | Pod 3 | New request goes to |
|---|---|---|---|---|
| Start | 0 | 0 | 0 | — |
| 3 LLM streams arrive | 1 | 1 | 1 | Pod 1, Pod 2, Pod 3 |
| Stream on Pod 2 ends | 1 | 0 | 1 | — |
| New request arrives | 1 | 1 | 1 | Pod 2 (it had 0) |
| Pod 3 fails readiness | 1 | 1 | removed | — |
| Two new requests | 2 | 2 | removed | Pod 1, then Pod 2 |

How to read it: each row is one moment in time. Round robin would have sent the request in row 4 to Pod 1, even though Pod 2 was free. When Pod 3 fails its readiness check, it leaves the list and gets nothing.

### Code walkthrough — a tiny client-side balancer

```js
export class Balancer {
  constructor(urls) {
    this.pods = urls.map((url) => ({ url, active: 0, healthy: true }));
    this.next = 0;
  }
  live() { return this.pods.filter((p) => p.healthy); }
  roundRobin() {
    const live = this.live();
    return live[this.next++ % live.length];
  }
  leastConnections() {
    return this.live().reduce((a, b) => (b.active < a.active ? b : a));
  }
  async call(path, pick = () => this.leastConnections()) {
    const pod = pick();
    pod.active++;
    try {
      return await fetch(pod.url + path, { signal: AbortSignal.timeout(2000) });
    } finally {
      pod.active--;
    }
  }
  async healthCheck() {
    await Promise.all(this.pods.map(async (p) => {
      const res = await fetch(p.url + '/healthz').catch(() => null);
      p.healthy = res?.ok === true;
    }));
  }
}
```

**What this code does, line by line:**
1. The constructor keeps one record per pod: its URL, how many requests are open right now, and whether it is healthy.
2. `live()` returns only healthy pods. Every pick uses it, so a dead pod gets no traffic.
3. `roundRobin()` walks through live pods in turn using a counter and `%`.
4. `leastConnections()` scans live pods and keeps the one with the fewest open requests.
5. `call()` picks a pod (least connections by default) and adds 1 to its open count.
6. It calls the pod with a 2-second timeout, so a stuck pod cannot hold the request forever.
7. `finally` subtracts 1 whether the call worked or failed. Without this, counts would only grow.
8. `healthCheck()` calls `/healthz` on every pod in parallel. A failed or non-200 answer marks the pod unhealthy. You run it every few seconds with `setInterval`.

In real life on K8s you rarely write this, because the Service does it. But this is exactly what Consul clients, gRPC client-side balancing and Envoy do inside. Interviewers like it when you can show the idea in 30 lines.

**Real use cases:**
1. **gRPC on Kubernetes:** a fintech's `risk-svc` calls `score-svc` over gRPC (HTTP/2, one long connection). All calls stick to one pod while 4 others sit idle. The fix is a headless Service plus gRPC client-side round robin, or a mesh like Linkerd that balances per request.
2. **Banking web traffic:** an AWS ALB (L7) routes `/api/payments` and `/api/kyc` to different target groups, checks `/healthz` every 10 seconds, and uses least outstanding requests because KYC document uploads take much longer than balance checks.

**Product & business lens:**
- **Feature:** zero-downtime deploys — new pods get traffic only after readiness passes; old pods drain before they stop.
- **Metric it moves:** p95/p99 latency and error rate during deploys and scale-up; better use of pods means fewer pods and lower AWS cost.
- **Cost of getting it wrong:** one overloaded pod times out while others idle; during an IPL-final or Tatkal spike, customers see errors even though you are paying for spare capacity.

**Where it breaks:**
1. **Long-lived connections (gRPC, HTTP keep-alive, WebSocket) with L4 balancing.** New pods get no traffic after scale-up. *Detect:* uneven CPU across pods of the same Deployment. *Fix:* L7 or client-side balancing, or a max connection age so clients reconnect.
2. **Stale DNS cache.** A client keeps an old IP after the target moved. *Detect:* connection errors to IPs that no longer exist. *Fix:* short DNS TTLs, re-resolve on connection errors; inside K8s, call the Service name (its ClusterIP does not change).
3. **Health check that lies.** `/healthz` returns 200 while the DB pool is broken, or it checks the DB so a DB blip kills every pod. *Fix:* readiness checks real ability to serve; liveness checks only the process itself.

> **Quick check:**
> 1. What is the difference between client-side and server-side discovery?
> 2. True or false: a K8s ClusterIP Service balances every gRPC request across pods — why?
> 3. Requests take 20 ms to 8 s. Which algorithm, and why?

> **Answers:** 1. Client-side: the caller gets the instance list from a registry and picks itself; server-side: the caller uses one name and a load balancer picks. 2. False — kube-proxy balances connections (L4), and gRPC keeps one long HTTP/2 connection, so all requests hit one pod. 3. Least connections (or power of two choices), because round robin ignores that some pods are busy with long requests.

> **Explain it back:** Discovery keeps the list of ______ instances. ______ checks remove bad ones. K8s balances ______, not requests, so gRPC needs ______ balancing. For mixed request times, use least ______.

> **Answers:** live (healthy); Health; connections; L7 (or client-side); connections.

---

## C5. Consistency models and quorum (N, R, W)
`★★★ Must-know`

> **Think first:** a customer changes their delivery address in a banking app, taps Save, and the next screen still shows the old address. Nothing is "broken" in the logs. What happened, and which promise did the system not keep?

> **30-second version:** when data has copies on many machines, a read may see an old copy. A **consistency model** is the promise about what a read can see. Strong = always the latest. Eventual = latest "soon". In between: read-your-writes and monotonic reads. **Quorum** (R + W > N) is one way to make reads see the latest write.

**What it is.** A consistency model is a contract between the database and your code. It says: "after a write, what can a later read return?". The stronger the promise, the more machines must agree before answering, so the slower and less available the system is.

**Why it exists.** We copy data to many machines (replicas) for speed and safety. Copying takes time — usually milliseconds, sometimes seconds. This delay is **replication lag**. Without a clear model, developers assume "I just wrote it, so I will read it", and users see ghost bugs like the old address above.

CAP and PACELC (the big trade-off during and outside network splits) are explained in [Databases & Caching C13](../staff-architect-forge/03-month2-lld-react-python-db/05-db-mongo-postgres-coding-drills.md#C13). Postgres replicas and lag fixes are in [C7 of the same chapter](../staff-architect-forge/03-month2-lld-react-python-db/05-db-mongo-postgres-coding-drills.md#C7). This concept gives you the **vocabulary of models** and the **quorum maths**.

**Picture it:** a family WhatsApp group sharing a wedding date.

| Analogy part | Real part |
|---|---|
| Papa posts "wedding on 12 Feb" | A write to the primary |
| Some phones are offline for a while | Replicas with lag |
| Everyone sees the same date before anyone can act | Strong consistency |
| Everyone sees it after some time | Eventual consistency |
| Papa always sees his own message | Read-your-writes |
| Once you saw "12 Feb", you never go back to "old date" | Monotonic reads |

The point of this table: each row is a different promise. Pick the weakest promise the feature can live with, because weaker promises are faster and cheaper.

### The models, strongest to weakest

| Model | Promise in plain words | Example need |
|---|---|---|
| Strong (linearizable) | Every read sees the latest write, like one copy | Bank balance, seat booking, stock |
| Causal | If B was caused by A, everyone sees A before B | Comment and its reply |
| Read-your-writes | You always see your own writes | Profile edit, settings |
| Monotonic reads | You never see data go back in time | Order status, feed scroll |
| Eventual | All copies agree if writes stop for a while | Like counts, view counts, search index |

How to read it: going down, the promise gets weaker and the system gets faster and more available. Read-your-writes and monotonic reads are **session** promises: they are about one user, not everyone. They are cheap to add on top of an eventual system and fix most "ghost" bugs users notice.

**In simple words:** money needs strong; "my own data" needs read-your-writes; counters can be eventual.

### Replicas and quorum (architecture)

```mermaid
flowchart LR
  C["Node.js service"] --> CO["Coordinator node"]
  CO -->|"write v2"| A["Replica A: v2"]
  CO -->|"write v2"| B["Replica B: v2"]
  CO -.->|"write v2, slow"| R3["Replica C: still v1"]
  CO -->|"read"| B
  CO -->|"read"| R3
```

*What to notice:* the write reached A and B (W = 2). The read asked B and C (R = 2). Because 2 + 2 > 3, the read set and write set **must share at least one replica** — here B — so the read finds v2.

### Quorum write and read (flow)

```mermaid
sequenceDiagram
  participant App as Node.js app
  participant Co as Coordinator
  participant A as Replica A
  participant B as Replica B
  participant C as Replica C
  App->>Co: 1. Write balance 500, version 2, W=2
  Co->>A: 2. Store v2 - ack
  Co->>B: 3. Store v2 - ack
  Co-->>App: 4. Success after 2 acks
  App->>Co: 5. Read balance, R=2
  Co->>B: 6. Ask B - gets v2
  Co->>C: 7. Ask C - gets v1
  Co-->>App: 8. Return newest v2, repair C in background
```

1. The app writes with W = 2: "tell me OK when 2 copies have it".
2–3. A and B store version 2 and acknowledge. C is slow.
4. Two acks are enough, so the app gets success. C will catch up later.
5. The read uses R = 2: "ask 2 copies".
6–7. B returns v2; C still returns v1.
8. The coordinator returns the **highest version** (v2) and quietly updates C. This fix-up is called **read repair**.

### Worked example — N, R, W

N = number of copies, W = copies that must confirm a write, R = copies asked on a read.

| N | W | R | R + W > N? | What you get |
|---|---|---|---|---|
| 3 | 2 | 2 | 4 > 3 yes | Balanced: reads see latest, survives 1 node down |
| 3 | 3 | 1 | 4 > 3 yes | Fast reads; a write fails if any 1 node is down |
| 3 | 1 | 3 | 4 > 3 yes | Fast writes; a read fails if any 1 node is down |
| 3 | 1 | 1 | 2 > 3 no | Fastest, but reads can be stale — eventual |
| 5 | 3 | 3 | 6 > 5 yes | Survives 2 nodes down for both reads and writes |

How to read it: the R + W > N column tells you if a read is **guaranteed to overlap** the last write. The last column shows the price. With N = 3, W = 2, R = 2, there are only 3 copies and you touch 2 for each action. Two groups of 2 out of 3 must share one. That shared copy has the newest value.

**Real numbers:** say each replica answers in 2 ms, but the slowest is 40 ms. With W = 1 you wait about 2 ms. With W = 2 you wait for the second-fastest, still about 2–5 ms. With W = 3 you wait for the 40 ms one every time. This is why W = N hurts tail latency.

### Watch it move — the replication lag story

A customer updates their address. Postgres primary plus one async replica, 800 ms lag during a busy hour.

| Time | Action | Primary | Replica | What the user sees |
|---|---|---|---|---|
| 0 ms | Save new address | new | old | "Saved" |
| 120 ms | Redirect to profile, read from replica | new | old | **Old address** (bug) |
| 800 ms | Replica catches up | new | new | — |
| 1,500 ms | User refreshes | new | new | New address |
| Fix | Reads within 5 s of own write go to primary | new | old | New address at 120 ms |

How to read it: nothing failed, but the user lost trust. The fix in the last row gives read-your-writes for this one user, without making every read hit the primary.

### Code walkthrough — read-your-writes and monotonic reads in Node

```js
import pg from 'pg';
import { createHash } from 'node:crypto';

const primary = new pg.Pool({ connectionString: process.env.PRIMARY_URL });
const replicas = [process.env.REPLICA_1, process.env.REPLICA_2]
  .map((url) => new pg.Pool({ connectionString: url }));
const STICKY_MS = 5000;

const bucket = (id, n) => createHash('md5').update(String(id)).digest()[0] % n;

export async function write(session, sql, args) {
  const res = await primary.query(sql, args);
  session.lastWriteAt = Date.now(); // stored in the user's session or Redis
  return res;
}

export async function read(session, sql, args) {
  const recent = Date.now() - (session.lastWriteAt ?? 0) < STICKY_MS;
  if (recent) return primary.query(sql, args);            // read-your-writes
  const pool = replicas[bucket(session.userId, replicas.length)];
  return pool.query(sql, args);                           // monotonic reads
}
```

**What this code does, line by line:**
1. We create one pool for the primary and one pool per replica.
2. `STICKY_MS` is the window after a write when this user must read from the primary. 5 seconds is far above normal lag.
3. `bucket` turns a user ID into a stable number, so the same user always maps to the same replica.
4. `write` always goes to the primary, then saves the time of the write in the user's session. With many pods, the session lives in Redis or a signed cookie, so every pod sees it.
5. `read` checks: did this user write in the last 5 seconds? If yes, read from the primary. This gives **read-your-writes**.
6. Otherwise, read from **the same replica every time** for this user. A user never jumps from a fresh replica to a staler one, so time never goes backwards for them. This gives **monotonic reads**.

**Where real databases let you choose:**
- **DynamoDB:** reads are eventually consistent by default; `ConsistentRead: true` gives strong reads and uses twice the read capacity.
- **Cassandra:** set the level per query — `ONE`, `QUORUM`, `ALL`.
- **MongoDB:** `writeConcern: { w: 'majority' }` and `readConcern: 'majority'`; causal-consistency sessions give read-your-writes across replicas.

**Real use cases:**
1. **E-commerce:** Flipkart-style cart and stock. Stock decrement must be strong (no overselling). The "people viewing this" counter is eventual.
2. **Banking:** the ledger write is strong (primary, transaction). The "last 10 transactions" screen reads a replica but uses read-your-writes so a just-made UPI payment shows up at once.

**Product & business lens:**
- **Feature:** "I just paid — show it in my passbook now" (read-your-writes) while analytics dashboards run on cheap replicas (eventual).
- **Metric it moves:** primary DB load and cost go down (most reads on replicas) while support tickets like "my update is missing" go to near zero.
- **Cost of getting it wrong:** a user who sees an old balance pays twice or calls support; a seat-booking system with eventual stock sells the same seat to two people.

**Where it breaks:**
1. **Quorum is not a full guarantee.** With "sloppy quorum" (writes go to stand-in nodes during a failure) or two writes at the same time, R + W > N can still return surprising values. *Detect:* conflicting versions in audits. *Fix:* use a database with real consensus (Raft-based, like etcd, CockroachDB, or a single Postgres primary) for money.
2. **Clock-based "last write wins".** Two writers with skewed clocks; the older value wins. *Fix:* version numbers or vector clocks, or a single writer per key.
3. **Session pinning breaks on failover.** The pinned replica dies; the user moves to a staler one. *Fix:* compare the replica's replay position with the write's position (see DB chapter C7) instead of time alone.

> **Quick check:**
> 1. N = 3, W = 2, R = 2. Why is a read guaranteed to see the last successful write?
> 2. True or false: read-your-writes means every user sees every write at once — why?
> 3. A "likes" counter and a wallet balance. Which model for each?

> **Answers:** 1. Any 2 of 3 replicas must share at least one replica with the 2 that took the write, and that shared copy has the newest version. 2. False — it only promises that *you* see *your own* writes; other users may still see old data for a while. 3. Likes: eventual, because a few seconds of delay hurts no one; wallet: strong, because a stale balance causes double spending.

> **Explain it back:** Copies fall behind because of ______ lag. If R + W > ______, every read overlaps the last write. ______ consistency means all copies agree after writes stop. Read-your-______ means you see your own changes.

> **Answers:** replication; N; Eventual; writes.

---

## C6. SLI, SLO, SLA and error budgets
`★★★ Must-know`

> **Think first:** your product head wants to ship a big feature on Friday. Last week had two outages. Who should decide if the release goes ahead — and using which number?

> **30-second version:** an **SLI** is a measured number (share of good requests). An **SLO** is your internal target for it (99.9% over 30 days). An **SLA** is the promise in the contract, with money at stake, set looser than the SLO. The gap 100% − SLO is the **error budget**. While budget is left, ship. When it is spent, fix reliability first.

**What it is.**
- **SLI (Service Level Indicator):** a ratio you measure. "Good events ÷ total events". Example: requests that returned non-5xx in under 300 ms ÷ all requests.
- **SLO (Service Level Objective):** the target for the SLI over a time window. Example: 99.9% over a rolling 30 days.
- **SLA (Service Level Agreement):** a legal promise to a customer, with a penalty (often service credits). Example: 99.5% monthly, else 10% credit.
- **Error budget:** 100% − SLO. With 99.9%, you may "spend" 0.1% of requests or minutes on failures.

**Why it exists.** "Make it reliable" is not a number, so product and engineering fight forever. 100% is impossible and very costly. The error budget turns the fight into a simple rule both sides agree on. Without it, either teams ship risky changes with no brake, or ops blocks every release "to be safe".

**In simple words:** SLI = what happened, SLO = what we aim for, SLA = what we pay for if we miss, error budget = how much failure we can still afford.

**Picture it:** a monthly mobile data pack.

| Analogy part | Real part |
|---|---|
| Data used today | SLI (what you measured) |
| "I will stay under 1.5 GB a day" | SLO (your own target) |
| Telecom's contract: extra charges after the limit | SLA (promise with money) |
| Data left in the pack this month | Error budget left |
| Using data 10× faster than normal | High burn rate |
| Stop streaming videos for the rest of the month | Release freeze when the budget is gone |

The idea: you do not try to use zero data. You plan how to spend it. Same with failures — spend the budget on shipping features, but stop when it runs low.

### How the numbers flow (architecture)

```mermaid
flowchart LR
  REQ["Requests: status and latency"] --> M["Metrics: Prometheus or Datadog"]
  M --> SLI["SLI: good over total, 30 days"]
  SLI --> SLO["SLO 99.9 percent: budget left?"]
  SLO --> AL["Burn-rate alerts: page or ticket"]
  SLO --> GATE["Release gate: ship or freeze"]
  SLA["SLA 99.5 percent in contract"] -.->|"looser than SLO"| SLO
```

*What to notice:* the SLA sits outside and is looser. You alert and act on the SLO, so you fix things long before you owe a customer money.

### Error budget maths

An average month is 30.44 days = 43,830 minutes. (With an exact 30-day window it is 43,200 minutes, so 99.9% gives 43.2 minutes. Both are fine in an interview if you say which one you used.)

| SLO | Error budget | Downtime per month | Downtime per year |
|---|---|---|---|
| 99% | 1% | 7.3 hours | 3.65 days |
| 99.5% | 0.5% | 3.65 hours | 1.83 days |
| 99.9% ("three nines") | 0.1% | 43.8 minutes | 8.77 hours |
| 99.95% | 0.05% | 21.9 minutes | 4.38 hours |
| 99.99% ("four nines") | 0.01% | 4.38 minutes | 52.6 minutes |

How to read it: each extra nine cuts the budget by 10×. Four nines leaves 4.4 minutes a month — less than one slow deploy rollback. That is why four nines needs multi-region, automated failover and very careful releases, and costs much more.

**Worked example — request-based budget.** A loan-status API gets 1 million requests a day.
1. In 30 days: 30,000,000 requests.
2. SLO 99.9% → budget = 0.1% × 30,000,000 = **30,000 failed requests** this month.
3. A bad deploy on day 10 fails 2% of requests for 45 minutes. 45 minutes ≈ 31,250 requests. 2% of that = **625 failed requests** → about 2% of the monthly budget.
4. A dependency outage on day 18 fails 100% for 20 minutes ≈ 13,900 requests → **46% of the budget**.
5. Total used ≈ 48%. Half the budget is left, so normal releases continue, but the team adds a fallback for that dependency.

### Burn rate

**Burn rate** = how fast you use the budget compared to "evenly over the window".
- Burn rate 1 = you will use exactly 100% of the budget in 30 days.
- Burn rate 14.4 = you will use it all in 30 ÷ 14.4 ≈ 2 days.
- Formula: burn rate = current error rate ÷ (1 − SLO). With SLO 99.9%, an error rate of 1.44% gives 1.44 ÷ 0.1 = **14.4**.

Google's SRE Workbook suggests **multi-window** alerts, so you page only for real, ongoing problems:

| Severity | Burn rate | Long window | Short window | Budget used if it lasts |
|---|---|---|---|---|
| Page now | 14.4 | 1 hour | 5 min | 2% in 1 hour |
| Page | 6 | 6 hours | 30 min | 5% in 6 hours |
| Ticket | 1 | 3 days | 6 hours | 10% in 3 days |

How to read it: both windows must be over the limit. The long window proves it is not a 10-second blip. The short window proves it is still happening now, so the alert clears quickly after a fix. Check the maths: 14.4 × 1 hour ÷ 720 hours = 2%.

### From burn alert to release decision (flow)

```mermaid
sequenceDiagram
  participant Dev as Team
  participant CD as CI/CD pipeline
  participant Mon as Monitoring
  participant On as On-call engineer
  Dev->>CD: 1. Deploy v42 as a 10 percent canary
  CD->>Mon: 2. Compare canary SLI with stable
  Mon-->>On: 3. Burn rate 14.4 for 1 h and 5 min - page
  On->>CD: 4. Roll back to v41
  On->>Dev: 5. Budget at 15 percent - freeze features
  Dev->>Dev: 6. Next sprint - reliability fixes only
```

1. The team ships a new version to 10% of traffic first.
2. The pipeline watches the canary's SLI next to the stable version.
3. Errors rise; the fast burn alert fires and pages on-call.
4. On-call rolls back. Most of the damage is stopped within minutes.
5. The remaining budget is low, so the agreed **error budget policy** kicks in: no new features until it recovers.
6. The team spends the next sprint on the root cause and tests. This is the "budget drives releases" loop.

**Watch it move — budget across one month** (SLO 99.9%, 30,000 failed requests allowed):

| Day | Event | Failed requests | Budget left | Decision |
|---|---|---|---|---|
| 1 | Normal | 200 | 99% | Ship freely |
| 10 | Bad deploy, rolled back | 625 | 97% | Ship, add canary check |
| 18 | Payment gateway outage | 13,900 | 51% | Ship with care, add fallback |
| 24 | Another bad deploy | 9,000 | 21% | Freeze features |
| 30 | Window rolls forward | — | recovering | Reliability sprint, then resume |

### Code walkthrough — SLI, budget left and burn rate

```js
const SLO = 0.999;
const BUDGET = 1 - SLO; // 0.001

// counts come from your metrics store, e.g. Prometheus or Datadog queries
export function sloReport({ good30d, total30d, bad1h, total1h, bad5m, total5m }) {
  const sli = good30d / total30d;
  const allowedBad = BUDGET * total30d;
  const usedBad = total30d - good30d;
  const budgetLeft = 1 - usedBad / allowedBad;
  const burn1h = bad1h / total1h / BUDGET;
  const burn5m = bad5m / total5m / BUDGET;
  return {
    sli: (sli * 100).toFixed(3) + '%',
    budgetLeft: Math.max(0, budgetLeft),
    page: burn1h >= 14.4 && burn5m >= 14.4,
    freeze: budgetLeft < 0.25,
  };
}

// sloReport({ good30d: 29_985_600, total30d: 30_000_000,
//   bad1h: 600, total1h: 41_000, bad5m: 60, total5m: 3_400 })
// → sli '99.952%', budgetLeft 0.52, page true, freeze false
```

**What this code does, line by line:**
1. `SLO` is the target; `BUDGET` is the allowed failure share, 0.1%.
2. The function takes counts of good and total requests for three windows: 30 days, 1 hour and 5 minutes.
3. `sli` is the measured good share over 30 days.
4. `allowedBad` is how many failures the budget allows (30,000 here).
5. `usedBad` is how many failures happened. `budgetLeft` is the share still unused.
6. `burn1h` and `burn5m` divide each window's error rate by the budget rate. 600 ÷ 41,000 = 1.46%, ÷ 0.1% ≈ 14.6.
7. `page` is true only if **both** windows burn at 14.4 or more — the multi-window rule.
8. `freeze` is true when less than 25% of the budget is left. The threshold comes from your team's written error budget policy.
9. The comment shows a sample: 14,400 failures used (48%), 52% left, and a fast burn right now, so page but do not freeze.

**Real use cases:**
1. **Payments platform:** a GCC team sets the UPI-payment API SLO at 99.95% for success and p99 < 1 s. A burn alert during an NPCI-side slowdown triggers a "degraded" banner instead of silent failures.
2. **SaaS / AI platform:** an internal LLM gateway sets an SLO on "answers in under 10 s". When a model provider's latency eats the budget, traffic is routed to a fallback model.

**Product & business lens:**
- **Feature:** release trains that keep moving when things are stable and slow down automatically when they are not.
- **Metric it moves:** fewer customer-visible incidents, fewer SLA credits paid, and faster delivery in good weeks (no "approval meetings" when budget is healthy).
- **Cost of getting it wrong:** an SLA of 99.99% with an infra that does 99.9% means paying credits every month; no SLO means the team learns about outages from Twitter.

**Where it breaks:**
1. **SLO on the wrong SLI.** CPU or pod uptime looks green while users get errors. *Fix:* measure at the edge (load balancer or gateway) what users feel: success and latency.
2. **SLA equal to SLO.** Any miss costs money at once, with no time to react. *Fix:* SLA looser than SLO (for example 99.5% vs 99.9%).
3. **Budget with no policy.** The budget is spent and nothing changes. *Fix:* a written error budget policy signed by product and engineering heads, saying exactly what happens below 25% and at 0%.

Observability signals (RED, traces) that feed these numbers are in [Microservices C13](../staff-architect-forge/04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md#C13).

> **Quick check:**
> 1. How many minutes of downtime per month does a 99.9% SLO allow?
> 2. True or false: the SLA should be the same number as the SLO — why?
> 3. SLO 99.9%. The error rate right now is 0.6%. What is the burn rate, and should you page?

> **Answers:** 1. About 43.8 minutes in an average month (43.2 with a 30-day window), because 0.1% × 43,830 minutes ≈ 43.8. 2. False — the SLA should be looser, so you get alerts and time to fix before you owe money. 3. 0.6 ÷ 0.1 = 6; that matches the 6-hour page rule, so page if it stays at that level over the 6-hour and 30-minute windows.

> **Explain it back:** SLI is what we ______. SLO is our internal ______. SLA is the ______ promise with a penalty. Error budget = 100% minus the ______. Burn rate 14.4 means the monthly budget is gone in about ______ days.

> **Answers:** measure; target; contract (legal); SLO; 2.

> **Real interview moment:** GCC and product interviewers often ask "what does 99.9% availability mean in minutes?" right after you write it in your NFRs. Candidates who answer "about 43 minutes a month" and then explain the error budget usually get the follow-up "so who decides to freeze a release?" — answer with the budget policy.

---

## C7. Bloom filters, HyperLogLog, heartbeats and gossip
`★★☆ Should-know`

> **Think first:** a sign-up page checks "is this username taken?" for 50 crore users on every key press. Do you hit the database each time?

> **30-second version:** probabilistic structures trade a small, known error for huge memory savings. A **Bloom filter** answers "definitely not present" or "maybe present" — no false "not present". **HyperLogLog** counts unique items (like visitors) in 12 KB with about 0.81% error. **Gossip** spreads "who is alive" between nodes without a central server.

**What it is.**
- **Bloom filter:** a bit array of size m plus k hash functions. To add an item, set k bits. To check, look at the same k bits. If any is 0, the item was never added.
- **HyperLogLog (HLL):** a tiny sketch (summary) that estimates how many **distinct** items you have seen. It never stores the items themselves.
- **Heartbeats and gossip:** each node sends "I am alive" counters; with gossip, each node tells a few random peers what it knows, and the news spreads to all.

**Why it exists.** Exact answers need memory that grows with the data. A JS `Set` of 10 crore user IDs needs gigabytes. A Bloom filter for 10 lakh items at 1% error needs about 1.2 MB. An HLL needs 12 KB whether you count 1 thousand or 1 billion visitors. Without these, a "username taken?" check or a "unique visitors today" dashboard costs a database round trip or huge RAM.

**Picture it:** the society security guard.

| Analogy part | Real part |
|---|---|
| Guard remembers some features of every resident (car colour, floor) | Bloom filter bits |
| A stranger with a new car colour → "never seen you" | Any bit is 0 → definitely not present |
| A stranger who matches all features → "maybe a resident, check the register" | All bits are 1 → maybe present, check the DB |
| Guard counting "how many different people came today" from a few clues | HyperLogLog estimate |
| Guards on each gate telling each other who is on duty | Gossip |

The guard is never wrong when he says "never seen you". He can be wrong when he says "maybe". That is exactly the Bloom filter promise.

### Where a Bloom filter sits (architecture)

```mermaid
flowchart LR
  REQ["Check username ravi99"] --> BF["Bloom filter in memory or Redis"]
  BF -->|"any bit is 0: definitely free"| OK["Show available - no DB call"]
  BF -->|"all bits are 1: maybe taken"| DB["Check Postgres unique index"]
  DB --> ANS["Taken or free - exact answer"]
```

*What to notice:* the filter only removes database calls; the database still gives the final "yes". So a false positive costs one extra DB call, never a wrong answer.

### Add and check (flow)

```mermaid
sequenceDiagram
  participant App as Node.js API
  participant BF as Bloom filter 10 bits, k=2
  App->>BF: 1. add ravi - set bits 1 and 4
  App->>BF: 2. add priya - set bits 4 and 7
  App->>BF: 3. check amit - bits 2 and 4
  BF-->>App: 4. bit 2 is 0 - definitely not present
  App->>BF: 5. check neha - bits 1 and 7
  BF-->>App: 6. both are 1 - maybe present, false positive
```

**Watch it move** (10-bit array, 2 hash functions; positions are example hash results):

| Step | Action | Bits set to 1 | Answer |
|---|---|---|---|
| 1 | add `ravi` → 1, 4 | 1, 4 | — |
| 2 | add `priya` → 4, 7 | 1, 4, 7 | — |
| 3 | check `amit` → 2, 4 | 1, 4, 7 | bit 2 is 0 → **definitely not** |
| 4 | check `ravi` → 1, 4 | 1, 4, 7 | both 1 → maybe (true) |
| 5 | check `neha` → 1, 7 | 1, 4, 7 | both 1 → maybe (**false positive**) |

How to read it: `neha` was never added, but `ravi` and `priya` together set her bits. That is a false positive. You can never get a false negative, because adding only turns bits on.

**Worked example — real size.** False-positive rate p ≈ (1 − e^(−k·n/m))^k.
1. n = 10,00,000 usernames, m = 1,00,00,000 bits (1.25 MB), k = 7.
2. k·n/m = 7 × 1,000,000 ÷ 10,000,000 = 0.7.
3. e^(−0.7) ≈ 0.497, so 1 − 0.497 = 0.503.
4. 0.503⁷ ≈ **0.0082 → about 0.8%** false positives.
5. Rule of thumb: about **9.6 bits per item and k = 7** give 1%. The best k is (m/n) × ln 2 ≈ 10 × 0.693 ≈ 7.

So for 1.25 MB of RAM, 99.2% of "free username" checks never touch the database.

### Code walkthrough — Bloom filter in Node

```js
import { createHash } from 'node:crypto';

export class BloomFilter {
  constructor(bits = 10_000_000, k = 7) {
    this.m = bits;
    this.k = k;
    this.bits = new Uint8Array(Math.ceil(bits / 8)); // 1.25 MB for 10M bits
  }
  #positions(item) {
    const d = createHash('sha256').update(item).digest();
    const h1 = d.readUInt32BE(0);
    const h2 = (d.readUInt32BE(4) | 1) >>> 0; // odd, unsigned
    const out = [];
    for (let i = 0; i < this.k; i++) out.push((h1 + i * h2) % this.m);
    return out;
  }
  add(item) {
    for (const p of this.#positions(item)) this.bits[p >> 3] |= 1 << (p & 7);
  }
  mightHave(item) {
    return this.#positions(item).every(
      (p) => (this.bits[p >> 3] & (1 << (p & 7))) !== 0,
    );
  }
}
```

**What this code does, line by line:**
1. The constructor stores m (number of bits) and k (number of hash functions), and makes a byte array. 8 bits fit in each byte, so 10 million bits = 1.25 MB.
2. `#positions` is a private method. It hashes the item once with SHA-256.
3. It reads two 32-bit numbers from the hash: `h1` and `h2`. `| 1` makes `h2` odd and `>>> 0` keeps it positive.
4. It makes k positions with `h1 + i × h2`. This "double hashing" trick gives k good hash functions from one real hash.
5. `add` sets each bit: `p >> 3` finds the byte, `p & 7` finds the bit inside it, and `|=` turns it on.
6. `mightHave` checks every position. If **any** bit is 0, it returns false — definitely not present. If all are 1, it returns true — maybe present.

**Bloom filter limits:** you cannot delete (clearing a bit may remove other items too); a **counting Bloom filter** or a **cuckoo filter** supports delete. You must size it for the final item count, or the error rate climbs. Redis has Bloom commands (`BF.ADD`, `BF.EXISTS`) in Redis Stack, and built into Redis 8 *(as of Dec 2026)*.

### HyperLogLog — counting unique visitors

How it works, in four steps:
1. Hash each visitor ID to a random-looking bit string.
2. Use the first 14 bits to pick one of 16,384 **registers** (small counters).
3. In the rest of the bits, count the leading zeros. A long run of zeros is rare, so seeing one means you have probably seen many different items. Each register keeps the longest run it has seen.
4. Combine all registers with a special average to estimate the count.

In Redis:
- `PFADD visitors:2026-12-22 user:42` — add a visitor (duplicates change nothing).
- `PFCOUNT visitors:2026-12-22` — estimate unique visitors today.
- `PFMERGE visitors:week visitors:2026-12-16 … visitors:2026-12-22` — combine days into a week, still 12 KB.

Each HLL key uses at most **12 KB** and has a standard error of about **0.81%**. For 1 crore daily visitors, the answer is within about ±81,000 most of the time — fine for a dashboard, not for billing.

**In simple words:** HLL gives you "about how many different people" for almost no memory, and you can add days together.

### Heartbeats and gossip

- A **heartbeat** is a small "I am alive" message sent every second or so. Miss several in a row and you are marked "suspect", then "dead".
- With **gossip**, every second each node picks a few random peers and swaps its table of heartbeat counters. Like a rumour in a college hostel, news reaches all N nodes in about log₂(N) rounds — around 10 rounds for 1,000 nodes.
- Used by Cassandra (node membership), Consul and HashiCorp Serf (the SWIM protocol), and Redis Cluster's bus. It avoids one central "who is alive" server that could itself fail.

**Real use cases:**
1. **Bloom filter:** Cassandra and other LSM-tree databases keep a Bloom filter per data file, so a read skips files that surely do not hold the key. A URL shortener checks "is this short code used?" before the DB ([URL shortener blueprint](../staff-architect-forge/05-month4-staff-system-design/07-url-shortener-and-analytics-pipeline.md)).
2. **HyperLogLog:** daily and monthly active users on an analytics dashboard, unique viewers per video, unique users per tenant on an AI usage dashboard.

**Product & business lens:**
- **Feature:** instant "username available" while typing; a "1.2 crore unique visitors this week" tile on the dashboard.
- **Metric it moves:** fewer DB reads (lower RDS cost) and lower latency on hot checks; analytics with constant memory.
- **Cost of getting it wrong:** using exact sets for counts → Redis memory runs out on sale day; using a Bloom filter as the final answer → a real user is told a free name is taken (false positive treated as truth).

**Where it breaks:**
1. **Bloom filter overfilled.** Error rate climbs from 1% to 30% as items grow past the planned n. *Detect:* track the share of "maybe" answers that the DB says are free. *Fix:* rebuild a bigger filter, or use scalable Bloom filters.
2. **HLL for money or exact limits.** A ±0.81% error is wrong for invoices or quotas. *Fix:* exact counts in the database for anything billed.
3. **Gossip with too-short timeouts.** A slow network marks healthy nodes dead, and data starts moving for no reason. *Fix:* use a suspicion step before "dead", or a phi-accrual failure detector (it adapts to normal network delay, as Cassandra does).

> **Quick check:**
> 1. A Bloom filter says "not present". Can that be wrong?
> 2. True or false: HyperLogLog stores every visitor ID — why?
> 3. You need daily and weekly unique users for 200 tenants. What do you use in Redis?

> **Answers:** 1. No — "not present" means at least one bit is 0, and adding only turns bits on, so the item was never added. 2. False — it only keeps 16,384 small registers (max 12 KB), so it can estimate but not list visitors. 3. One HLL key per tenant per day with `PFADD`, and `PFMERGE` the 7 days for the week; 200 × 12 KB is only about 2.4 MB per day.

> **Explain it back:** A Bloom filter can give false ______ but never false ______. HyperLogLog counts ______ items in about ______ KB. Gossip spreads news to N nodes in about log ______ rounds.

> **Answers:** positives; negatives; unique (distinct); 12; N (log₂ N).

> **Fun fact:** Burton Bloom described the Bloom filter in 1970 — a time when saving memory mattered so much that a "maybe" answer was a fair price. The same idea now runs inside Cassandra, Chrome's old Safe Browsing check, and many CDNs.

---

> **Draw from memory:** close the book and draw the **big-picture diagram** at the top of this chapter. It must have: (1) a load balancer picking a healthy pod, (2) Node.js API pods found by discovery, (3) an ID generator (Snowflake or UUID v7), (4) a cache cluster placed by consistent hashing, (5) database replicas with a quorum note (R + W > N), (6) a leader pod running the cron with a fencing token, and (7) an SLO dashboard watching the API. Check against "The big picture" diagram and the C3 lease diagram.

# Part B — Interview questions

## Q1. How do you make a cron job run only once when the service has many pods?
`★★★ Must-know` · `Asked ~72/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**What the interviewer is testing:** do you know that a timer inside the app fires on every replica? Can you list more than one fix, and do you know that "run once" really needs the job itself to be safe to run twice?

**Detailed explanation:**
1. **The problem.** A Node service uses `node-cron` to post interest at 2 AM. It runs as a Deployment with 5 replicas. Each replica has its own timer, so the job runs 5 times. Scaling to 10 pods makes it 10 times.
2. **Fix A — move the schedule out of the app: K8s CronJob.** Kubernetes starts a separate Job pod on the schedule. Set `concurrencyPolicy: Forbid` so a new run does not start while the old one is still running. Kubernetes says a CronJob runs "about once" per schedule — in rare cases it can start twice or skip — so the job must still be idempotent (running it twice gives the same result as running it once). Details: [Docker & Kubernetes C5](../aws/02-kubernetes-eks-ephemeral-envs.md#C5).
3. **Fix B — a queue scheduler: BullMQ.** A repeatable job (job scheduler) is stored once in Redis with a fixed key. Many workers listen, but Redis hands each run to exactly one worker. This fits well if you already use BullMQ.
4. **Fix C — leader election in the app.** All pods try to take a lease (Redis `SET NX PX`, or a K8s Lease). Only the leader runs the timer. If it dies, another pod takes over after the lease expires (C3).
5. **The last guard — make the job idempotent.** Add a unique row such as `(job_name, run_date)` in Postgres, or a fencing token. If a second run slips through, it fails on insert and does nothing.

**In simple words:** pick one scheduler (CronJob, BullMQ or a leader), and always add a database guard so a double run is harmless.

```mermaid
flowchart LR
  T["2 AM schedule"] --> S{"Who fires it?"}
  S -->|"K8s CronJob"| J["One Job pod"]
  S -->|"BullMQ scheduler"| W["One worker gets the run"]
  S -->|"Leader election"| L["Only the leader pod"]
  J --> G["DB guard: unique job_name and run_date"]
  W --> G
  L --> G
```

**Worked example:** nightly EMI reminder for 2 lakh loans.
1. Without a fix: 5 pods × 2 lakh = 10 lakh SMS. At an assumed ₹0.20 per SMS, that is ₹2 lakh spent instead of ₹40,000, plus angry customers.
2. With BullMQ: `queue.upsertJobScheduler('emi-reminder', { pattern: '0 2 * * *' }, { name: 'run' })`. One worker gets each run.
3. Guard: the job first runs `INSERT INTO job_runs (job_name, run_date) VALUES ('emi-reminder', CURRENT_DATE)`. A duplicate run hits the unique key and exits.
4. Per-loan safety: each SMS is recorded with `(loan_id, due_date)` unique, so a retry after a crash halfway does not send twice.

**Common wrong answers / traps:**
- *"Use `setInterval` and only deploy 1 replica."* This removes high availability. If that pod is down at 2 AM, the job never runs. Keep replicas and pick one runner instead.
- *"A Redis lock is enough."* A lock can expire while a slow job is still running, and then a second pod starts. Add a fencing token or a DB unique key so the second run cannot commit.
- *"K8s CronJob guarantees exactly once."* It does not; the docs say jobs should be idempotent. Use `concurrencyPolicy: Forbid` and an idempotent job.

> **Say it in the interview (60–90 sec):** "A timer inside the app fires on every replica, so with 5 pods the job runs 5 times. I'd first move the schedule out of the app — a Kubernetes CronJob with concurrencyPolicy Forbid, or a BullMQ job scheduler if we already use BullMQ, because Redis gives each run to exactly one worker. If the job must live inside the service, I use leader election with a lease and a fencing token. Whatever I pick, I make the job idempotent: a unique row per job and date, and a unique key per item, so a rare double run does nothing. I use BullMQ and n8n queue mode in my own work, and duplicate scheduled runs are exactly the bug I guard against first."

## Q2. How do you generate unique IDs across many services?
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**What the interviewer is testing:** can you compare the options (auto-increment, UUID v4, UUID v7, Snowflake, ticket server) on uniqueness, ordering, size and coordination? Do you know the index and JavaScript traps?

**Detailed explanation:**
1. **Why auto-increment fails here.** One DB sequence works for one database. With many services or shards, it becomes a single point of failure and a bottleneck, and two shards can make the same number. It also tells outsiders your volume.
2. **UUID v4.** 122 random bits, made anywhere with `crypto.randomUUID()`. Clashes are practically impossible. But values are random, so inserts land all over the B-tree index. Pages split, the cache fills with cold pages, and writes slow down on big tables. 128 bits also makes every index bigger.
3. **UUID v7.** Time (48 bits of Unix ms) first, random after. Still made anywhere, still 128 bits, but new rows go to the end of the index. It is the easy modern default for Postgres (PostgreSQL 18 has `uuidv7()`).
4. **Snowflake.** 64 bits: 41 time, 10 machine, 12 sequence. Sorted by time, compact, 4,096 IDs per ms per machine. You must hand out unique machine IDs and handle the clock going backwards.
5. **Ticket server / sequence blocks.** A small DB hands out numbers or blocks of 1,000. Simple and dense, but it is one more service to keep up.
6. **Choose by asking:** must it sort by time? Must it fit in 64 bits? Must it hide volume? Can we run a coordinator?

The bit layout, code and a full trace are in C2.

**Worked example:** an order service on 12 pods, 3,000 orders/second at peak.
- Snowflake: 12 pods × 4,096 per ms = 49 million IDs per second possible — far above need. Machine IDs 0–11 come from StatefulSet ordinals.
- UUID v7: no setup at all; 16 bytes per ID. For 100 crore orders, the primary key alone is ~16 GB vs ~8 GB for a `bigint`, before index overhead.
- Decision: UUID v7 if the team values zero setup; Snowflake if IDs are shown to users or must fit in a `bigint`.

**Common wrong answers / traps:**
- *"UUID v4 everywhere, it's unique."* Unique, yes, but random inserts hurt big B-tree indexes. Say UUID v7 for time order.
- *"Use `Date.now()` plus a random number."* Two pods in the same ms can clash, and there is no machine part. Snowflake adds machine and sequence bits for this reason.
- *"Return the Snowflake as a JSON number."* JavaScript loses digits above 2⁵³, so the browser sees a different ID. Send it as a string.

> **Say it in the interview (60–90 sec):** "I start from two questions: must IDs sort by time, and must they fit in 64 bits? A single-DB sequence is fine for one database, but across services it's a bottleneck and leaks volume. UUID v4 is easy but random, which fragments B-tree indexes. So my default today is UUID v7 — time-ordered, made in any pod, no coordination. If I need a 64-bit, compact ID, I use Snowflake: 41 bits of time, 10 bits of machine, 12 bits of sequence, with machine IDs from StatefulSet ordinals and a guard against the clock going backwards. In Node I keep Snowflakes as BigInt and send them as strings in JSON."

## Q3. What is eventual consistency? Give a real example.
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**What the interviewer is testing:** can you explain it without jargon, give an example where it is fine and one where it is not, and name the session promises (read-your-writes, monotonic reads) that fix user-visible glitches?

**Detailed explanation:**
1. **Definition.** Eventual consistency means: if no new writes happen, all copies of the data will become the same after some time. Until then, different readers can see different values.
2. **Why we accept it.** Waiting for every copy before answering is slow and fails when any copy is unreachable. Answering from the nearest copy is fast and stays up during network trouble. This is the A side of CAP and the L side of PACELC ([Databases & Caching C13](../staff-architect-forge/03-month2-lld-react-python-db/05-db-mongo-postgres-coding-drills.md#C13)).
3. **Where it shows up.** Async database replicas, caches, search indexes fed by events, read models in CQRS, DNS, CDN edges.
4. **How long is "eventually"?** Usually milliseconds to a few seconds. You must **measure** it (replica lag metric, event consumer lag) and alert when it grows.
5. **Making it user-friendly.** Add session promises: **read-your-writes** (you see your own change at once) and **monotonic reads** (your view never goes backwards). These fix most complaints without making everything strong.
6. **Where it is not OK.** Money, stock, seats, and anything where two people acting on old data causes harm. Use strong consistency (a single primary with transactions, or a consensus database) there.

**Worked example:** an e-commerce order.
- The order is written to Postgres (strong). An `OrderPlaced` event goes through the outbox to Kafka.
- The search index and the "my orders" read model update 300 ms later (eventual).
- The customer is redirected to "My orders" at 120 ms. Without help, the list misses the new order. With read-your-writes — the API reads the user's latest order from the primary for 5 seconds — it shows at once.
- The "1,200 people bought this today" counter is eventual too. Being 2 seconds behind harms no one.

**Common wrong answers / traps:**
- *"Eventual means data may be lost."* No — it is about *when* readers see a write, not whether it is saved. A write confirmed by the primary is durable.
- *"Eventual is fine for the wallet balance, it catches up."* Two payments made against a stale balance can overspend. Balances need strong reads and checks.
- *"Just read everything from the primary."* That throws away replica capacity and can overload the primary. Use read-your-writes only for the user and window that need it.

> **Say it in the interview (60–90 sec):** "Eventual consistency means all copies agree if writes stop for a while, but for a short time readers can see old data. I accept it where staleness is harmless — like counts, search indexes, recommendation feeds — because it gives speed and availability. I never accept it for balances, stock or seats; those go to a single primary with transactions. To stop user-visible glitches I add read-your-writes, so a user's reads go to the primary for a few seconds after their own write, and monotonic reads, so a user sticks to one replica. And I always measure replica lag and consumer lag, because 'eventually' must have a number."

## Q4. Which load-balancing algorithms do you know? L4 vs L7?
`★★★ Must-know` · `Asked ~68/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**What the interviewer is testing:** can you pick an algorithm based on request shape, not habit? Do you know what L4 and L7 balancers can and cannot see, and the long-lived connection trap?

**Detailed explanation:**
1. **Round robin.** Send each new request to the next server in order. Simple and fair when all servers are the same and requests are short.
2. **Weighted round robin.** A server with weight 3 gets three turns for every one of a weight-1 server. Use it when machines differ in size, or to send 10% of traffic to a canary.
3. **Least connections / least outstanding requests.** Send to the server with the fewest requests in progress. Best when request times vary a lot, such as LLM streams (seconds) mixed with quick reads (milliseconds).
4. **Power of two choices.** Pick two servers at random and use the less busy one. Almost as good as least connections, and it works even when there are many balancers with no shared view. Envoy's least-request policy works this way.
5. **Hash-based (IP hash, consistent hash, sticky cookie).** The same key always goes to the same server. Use it for local caches, WebSocket sessions, or sharded state. Weak spot: one hot key overloads one server.
6. **L4 vs L7.** L4 sees only IP and port and forwards whole TCP connections — very fast (AWS NLB, K8s ClusterIP). L7 reads HTTP — path, headers, cookies — so it can route by URL, terminate TLS, retry, and balance **each request** (AWS ALB, NGINX, Envoy).
7. **The trap.** HTTP/2 and gRPC keep one long connection. An L4 balancer pins all its requests to one pod. Use L7 or client-side balancing.

The algorithm table, a least-connections trace and a 30-line balancer are in C4.

**Worked example:** an AI chat API on 4 pods. 90% of requests are 50 ms reads; 10% are 8-second LLM streams. With round robin, one pod can get 3 streams in a row and its event loop slows every quick read on it. With least outstanding requests, new requests go to the pods with fewer open streams, and p99 drops. Path routing (`/chat` vs `/history`) needs L7, so the front door is an ALB; internal gRPC between services uses a mesh or client-side round robin.

**Common wrong answers / traps:**
- *"Round robin is always fine."* It ignores how busy each server is, so long requests pile up on unlucky servers. Use least connections for mixed request times.
- *"Sticky sessions are the way to keep login state."* They make scaling and deploys uneven and lose users when a pod dies. Keep sessions in Redis or a token, and keep pods stateless.
- *"An NLB balances each HTTP request."* It balances connections; it never reads HTTP. Path routing and per-request balancing need L7.

> **Say it in the interview (60–90 sec):** "I start with round robin for short, uniform requests. When request times vary — like our LLM streams next to quick reads — I switch to least outstanding requests or power of two choices, so busy pods get fewer new requests. I use hashing only when the same key must hit the same server, like a WebSocket session or a local cache, and I watch for hot keys. On layers: L4, like an NLB or a K8s ClusterIP, forwards connections and is very fast; L7, like an ALB or Envoy, reads HTTP, so it can route by path, terminate TLS and balance per request. The trap is gRPC over L4 — one long HTTP/2 connection pins to one pod — so there I use client-side balancing or a mesh."

## Q5. What is consistent hashing, and why not just hash mod N?
`★★★ Must-know` · `Asked ~65/100 (est.)` · `India: Mid-product · GCC · Service` · `Also: Dubai · EU · US`

**What the interviewer is testing:** do you understand *why* modulo fails when N changes, can you explain the ring and virtual nodes with numbers, and do you know its limits (hot keys) and real users (Dynamo, Cassandra, cache clients, Redis Cluster slots)?

**Detailed explanation:**
1. **Modulo first.** `node = hash(key) % N` spreads keys evenly. But the answer depends on N. Change N from 4 to 5 and most remainders change.
2. **How bad?** A key stays only if `h % 4 === h % 5`. Across every 20 values of h, that is true for just 4 of them (0, 1, 2, 3). So **80% of keys move**. For a cache, that is 80% misses at once — a stampede on the database.
3. **The ring.** Hash servers and keys onto the same circle (0 to 2³²−1). A key belongs to the first server point clockwise. Adding a server only takes keys from the arc just before it. About **1/N of keys move** (20% when going to 5 nodes).
4. **Virtual nodes.** With one point per server, arcs are uneven — in a test, loads ranged from 8.6% to 32.4%. Give each server 100–256 points and the load evens out (19.1% to 20.7% with 200 vnodes). Vnodes also spread a dead server's keys across many neighbours, and let big machines take more keys.
5. **Lookup.** Keep the points in a sorted array and binary-search the first point ≥ hash(key); wrap to index 0 at the end. With 1,000 points this is about 10 steps.
6. **Limits.** It cannot split one hot key. All clients must have the same server list.

Ring diagram, add-node sequence, measured table and the JS class are in C1.

**Worked example:** 10 lakh cached product pages on 4 Redis nodes; add a 5th for a sale.
- Modulo: 8 lakh keys now point to the wrong node → 8 lakh DB reads within minutes.
- Ring with 200 vnodes: about 1.95 lakh keys move (19.5%), all to the new node; the other 8 lakh still hit.
- If the DB handles 5,000 reads/second, 8 lakh misses take ~160 s of full load; 1.95 lakh take ~40 s, spread out as users arrive.

**Common wrong answers / traps:**
- *"Consistent hashing moves zero keys."* Keys owned by the new node must move — about 1/N. The win is that *only* those move.
- *"Redis Cluster uses a hash ring."* It uses 16,384 fixed hash slots (`CRC16(key) % 16384`), and moves slots between nodes. Same goal, different method.
- *"Consistent hashing fixes hot keys."* One key maps to one node no matter what. Use a local cache or key splitting for hot keys.

> **Say it in the interview (60–90 sec):** "With hash mod N, the node depends on N, so going from 4 to 5 nodes moves about 80% of keys — only keys where h mod 4 equals h mod 5 stay. For a cache that's a self-made stampede. Consistent hashing puts nodes and keys on a ring; a key goes to the next node clockwise, so adding a node only takes keys from its neighbours — about 1 over N, so 20% here. I add 100 to 200 virtual nodes per server so the load is even and a dead node's keys spread out. Lookup is a binary search on a sorted array of points. Dynamo and Cassandra use this; Redis Cluster uses fixed hash slots for the same goal. It doesn't fix hot keys — for those I add a local cache or split the key."

## Q6. SLO vs SLA vs SLI — what is an error budget?
`★★★ Must-know` · `Asked ~62/100 (est.)` · `India: GCC · Mid-product · Service` · `Also: Dubai · EU · US`

**What the interviewer is testing:** can you define the three terms clearly, do the downtime maths on the spot, and explain how an error budget changes release decisions — not just monitoring?

**Detailed explanation:**
1. **SLI (Service Level Indicator)** is a measured ratio: good events ÷ total events. Example: requests that returned non-5xx within 300 ms ÷ all requests, measured at the load balancer.
2. **SLO (Service Level Objective)** is the internal target for that SLI over a window. Example: 99.9% over a rolling 30 days.
3. **SLA (Service Level Agreement)** is the external contract, with a penalty like service credits. It is set **looser** than the SLO (for example 99.5%), so the team gets warned and can fix things before money is owed.
4. **Error budget** = 100% − SLO. At 99.9%: 0.1%, which is about 43.8 minutes per average month, or 30,000 failed requests out of 3 crore.
5. **Burn rate** = current error rate ÷ budget rate. Burn 1 uses the budget exactly over the month; 14.4 uses it in about 2 days. Page on fast burn (14.4 over 1 hour and 5 minutes), ticket on slow burn (1 over 3 days).
6. **Error budget policy.** A written agreement between product and engineering: while budget remains, ship normally; below 25%, ship only with extra care; at 0%, freeze features and fix reliability. This turns "is it safe to ship?" from an argument into a rule.

The maths table, burn-rate alert table, budget-over-a-month trace and a JS calculator are in C6.

**Worked example:** a loan-status API, 1 million requests/day, SLO 99.9%.
- Budget: 0.1% × 3 crore = 30,000 failed requests per 30 days.
- A gateway outage fails 100% for 20 minutes ≈ 13,900 requests → 46% of the budget in one incident.
- Error rate now 1.5% → burn = 1.5 ÷ 0.1 = 15 → above 14.4 on both windows → page.
- After rollback, 51% of the budget is left: keep shipping, but add a fallback for the gateway first.

**Common wrong answers / traps:**
- *"SLA and SLO are the same thing."* The SLA is a contract with penalties; the SLO is the internal, stricter target. Equal numbers leave no time to react.
- *"Our SLO is 100%."* Nothing is 100%, and chasing it freezes releases and costs a lot. Pick the level users actually notice.
- *"Alert when the error rate crosses 1%."* A fixed threshold pages on blips and misses slow leaks. Burn-rate alerts tie paging to the budget.

> **Say it in the interview (60–90 sec):** "The SLI is what I measure — say, the share of requests that succeed within 300 milliseconds at the load balancer. The SLO is our internal target, like 99.9% over 30 days. The SLA is what we promise customers in the contract, with credits, and I keep it looser — 99.5% — so we have room to react. The error budget is the 0.1% we're allowed to fail, about 43.8 minutes a month. I alert on burn rate: 14.4 over an hour pages someone, because the whole month's budget would be gone in two days. The real value is the policy — healthy budget means ship, an empty budget means freeze features and fix reliability. With Datadog and OpenTelemetry on my stack, these SLIs come straight from request metrics."

## Q7. How does service discovery work in Kubernetes?
`★★★ Must-know` · `Asked ~60/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU · US`

**What the interviewer is testing:** can you trace one call from `order-svc` to a `payment-svc` pod — DNS, ClusterIP, EndpointSlice, kube-proxy, readiness — and do you know client-side vs server-side discovery and the gRPC trap?

**Detailed explanation:**
1. **The problem.** Pods are created and destroyed all the time and get new IPs. Callers need a name that never changes.
2. **Service.** A K8s Service selects pods by label (`app: payment`) and gets a stable virtual IP, the **ClusterIP**, plus a DNS name: `payment-svc.prod.svc.cluster.local`.
3. **CoreDNS** answers that name with the ClusterIP. Inside the same namespace, just `payment-svc` works.
4. **EndpointSlices** hold the live list of pod IPs behind the Service. Only pods that pass the **readiness probe** are listed, so a starting or overloaded pod gets no traffic.
5. **kube-proxy** on every node turns the ClusterIP into rules (iptables or IPVS). When a pod opens a connection to the ClusterIP, the rules pick one ready pod.
6. **This is server-side discovery** at L4. It balances **connections**, not requests.
7. **Other kinds:** a **headless Service** (`clusterIP: None`) returns every pod IP from DNS, used by StatefulSets and client-side balancing. A **service mesh** (Istio, Linkerd) adds per-request L7 balancing, retries and mTLS. Outside K8s, Consul or Eureka do **client-side** discovery: the caller asks a registry and picks an instance itself.

The full request sequence is in C4; Service types are in [Docker & Kubernetes C4](../aws/02-kubernetes-eks-ephemeral-envs.md#C4), probes in [C6](../aws/02-kubernetes-eks-ephemeral-envs.md#C6).

**Worked example:** `payment-svc` has 3 ready pods. A deploy adds pod 4.
1. Pod 4 starts; its readiness probe fails for the first 8 seconds while it warms the DB pool. It is not in the EndpointSlice yet.
2. At 8 s it turns ready and is added. kube-proxy updates rules on every node within about a second.
3. New connections now spread over 4 pods. But `order-svc` uses gRPC with one long HTTP/2 connection opened before pod 4 existed — it still sends everything to its old pod.
4. Fix: gRPC client-side round robin over a headless Service, or a mesh, or a max connection age so clients reconnect.

**Common wrong answers / traps:**
- *"Use the pod IP from `kubectl get pods`."* Pod IPs change on every restart. Always call the Service name.
- *"kube-proxy is a proxy that every request flows through."* In iptables/IPVS mode it only writes kernel rules; packets go straight to the pod. It is not an L7 proxy.
- *"A Service balances each gRPC call."* It balances connections only. Long HTTP/2 connections need L7 or client-side balancing.

> **Say it in the interview (60–90 sec):** "On Kubernetes I call the Service name, like payment-svc. CoreDNS resolves it to a stable ClusterIP. The Service's EndpointSlice lists only pods that pass readiness, and kube-proxy writes iptables or IPVS rules so each new connection goes to one ready pod. So it's server-side discovery at layer 4 — it balances connections, not requests. That's fine for HTTP/1.1 with short connections, but gRPC keeps one long HTTP/2 connection, so for gRPC I use a headless Service with client-side round robin or a mesh like Linkerd. On the Alkami K8s ephemeral environments, pods are created and destroyed all day, so stable Service names and honest readiness probes are what keep calls working."

## Q8. Snowflake ID vs UUID — which would you pick for a primary key?
`★★☆ Should-know` · `Asked ~50/100 (est.)` · `India: Mid-product · GCC` · `Also: EU · US`

**What the interviewer is testing:** do you know the trade-offs in size, ordering, coordination and index health — and can you make a clear choice for a given case?

**Detailed explanation:**
1. **Size.** Snowflake is 64 bits (a Postgres `bigint`, 8 bytes). A UUID is 128 bits (16 bytes). Every secondary index stores the primary key too, so the size difference repeats in every index.
2. **Ordering.** Snowflake and UUID v7 both start with time, so new rows go to the end of the B-tree. UUID v4 is random, so inserts scatter and pages split.
3. **Coordination.** UUIDs need none. Snowflake needs a unique machine ID per generator (0–1,023), so you need a way to hand those out.
4. **Clock risk.** Snowflake must refuse or wait if the clock goes backwards. UUID v7 has random bits after the time, so a small clock step back is unlikely to clash, though ordering may break briefly.
5. **Exposure.** Both time-ordered formats reveal creation time. Sequences reveal volume. If IDs are public and must hide everything, use a random public ID next to the internal key.
6. **JavaScript.** Snowflakes exceed 2⁵³, so in Node keep them as `BigInt` and send them as strings. UUIDs are strings already.

**Worked example:** 50 crore payment rows with 4 secondary indexes.
- Key storage in the PK plus 4 indexes = 5 copies. Snowflake: 5 × 8 B × 50 crore = 20 GB. UUID: 5 × 16 B × 50 crore = 40 GB. That is ~20 GB more RAM needed to keep indexes hot.
- Decision for a payment ledger: Snowflake (or a DB sequence if one primary is enough). For a multi-service SaaS where teams want zero setup: UUID v7.

**Common wrong answers / traps:**
- *"UUID v4 and v7 are the same for databases."* v4 is random and fragments the index; v7 is time-ordered and inserts at the end. The version matters a lot.
- *"Snowflake needs a central server per ID."* No — each generator works alone; only the machine ID is assigned once at startup.
- *"Size doesn't matter."* It is multiplied by row count and by every index. At crores of rows it decides whether indexes fit in RAM.

> **Say it in the interview (60–90 sec):** "Both can work; I decide on size, setup and exposure. Snowflake is 64 bits — half the size of a UUID in the primary key and in every secondary index — and it's time-ordered, but I must assign machine IDs and guard against clock jumps, and in Node I keep it as a BigInt and send it as a string. UUID v7 is also time-ordered and needs zero setup, at 16 bytes. I avoid UUID v4 as a primary key on large tables because random inserts fragment the B-tree. So for a high-volume ledger I'd pick Snowflake; for a typical multi-service SaaS, UUID v7."

## Q9. How does leader election work, and how do you prevent split brain?
`★★☆ Should-know` · `Asked ~45/100 (est.)` · `India: GCC · Mid-product` · `Also: EU · US`

**What the interviewer is testing:** do you understand leases, heartbeats, majority quorum and fencing tokens — and why a lease alone is not safe when processes pause?

**Detailed explanation:**
1. **Goal.** Among N copies of a service, exactly one does the special work (scheduler, partition owner, primary database).
2. **Lease-based election.** Every candidate tries to create a lease in a shared store — Redis `SET NX PX`, an etcd key with a lease, a ZooKeeper ephemeral node, or a K8s `Lease` object. Only one succeeds. The winner renews it on a timer (the heartbeat), about every third of the lease time.
3. **Failover.** If the leader dies, it stops renewing. The lease expires (for example after 15 s) and a follower takes it.
4. **Split brain** is two leaders at once. Two causes: a network split where both sides elect, or an old leader that froze (GC pause) and wakes up after its lease expired.
5. **Fix 1 — majority quorum.** The coordination store itself runs on 3 or 5 nodes using Raft (etcd) or ZAB (ZooKeeper). A side needs a majority to elect, and only one side can have a majority.
6. **Fix 2 — fencing tokens.** Each new leader gets a bigger number (etcd revision, ZooKeeper zxid, Redis `INCR`). Every write carries the token, and the database rejects tokens older than the highest it has seen. This stops the frozen old leader.

```mermaid
flowchart LR
  subgraph Side1["Side with 3 of 5 nodes"]
    E1["Can elect a leader - majority"]
  end
  subgraph Side2["Side with 2 of 5 nodes"]
    E2["Cannot elect - no majority"]
  end
  E1 -->|"writes with token 42"| DB["Database keeps highest token"]
  E2 -.->|"old leader writes with token 41 - rejected"| DB
```

**Worked example:** 5-node etcd, lease 15 s. A network split leaves 3 nodes on one side and 2 on the other. The 3-node side elects a new leader with token 42 within about 17 s. The old leader on the 2-node side cannot renew (no majority), so it must step down. If it was paused and writes late with token 41, the database sees 41 < 42 and rejects it. Full timing table and Node code are in C3.

**Common wrong answers / traps:**
- *"Use 2 or 4 coordination nodes for redundancy."* An even number can split 2–2, and then no side has a majority. Use 3 or 5.
- *"The lease TTL prevents two leaders."* A paused process does not know its lease expired. Only a token check at the resource stops its late writes.
- *"Elect the node with the lowest IP."* Without a shared store and majority, each side of a split picks its own lowest IP — that is split brain by design.

> **Say it in the interview (60–90 sec):** "Every candidate tries to take a lease in a shared store — etcd, ZooKeeper, a Kubernetes Lease, or Redis for simpler cases. The winner renews it as a heartbeat; if it dies, the lease expires and someone else wins. Split brain happens on a network split or when an old leader pauses and wakes up late. Two defences: the store runs on 3 or 5 nodes with Raft, so only a majority side can elect; and every new leader gets a bigger fencing token that it sends with each write, so the database rejects a late write from the old leader. I tune the lease to about three times the renew interval so normal GC pauses don't cause flapping."

## Q10. Explain quorum: why R + W > N?
`★★☆ Should-know` · `Asked ~40/100 (est.)` · `India: Mid-product · GCC` · `Also: EU · US`

**What the interviewer is testing:** can you explain the overlap idea with numbers, show the trade-offs of different R and W values, and admit the limits of quorum?

**Detailed explanation:**
1. **N** is how many copies each item has. **W** is how many copies must confirm a write before we say "success". **R** is how many copies we ask on a read.
2. **The overlap rule.** If R + W > N, any group of R copies and any group of W copies must share at least one copy. That shared copy has the latest write. The reader takes the value with the highest version.
3. **Example N = 3.** W = 2, R = 2 → 4 > 3. The write reached {A, B}. Any 2 you read — {A, C}, {B, C}, {A, B} — includes A or B.
4. **Tuning.** W = N makes reads cheap (R = 1) but any one node down blocks writes. R = N does the reverse. W = R = 2 out of 3 is balanced and survives one node down for both.
5. **Read repair.** When the coordinator sees an old copy during a read, it updates it in the background, so copies converge.
6. **Limits.** Sloppy quorum (writing to stand-in nodes during failures), concurrent writes, and clock-based "last write wins" can still return surprising results. For money, use a consensus database or a single primary.

**Worked example:** N = 5, W = 3, R = 3 → 6 > 5. Two nodes can be down and both reads and writes still work. Latency: with replica times 2, 3, 4, 30 and 45 ms, W = 3 waits for the third-fastest = 4 ms. W = 5 would wait 45 ms on every write. Cassandra `QUORUM` with replication factor 3 means 2 nodes for both reads and writes.

**Common wrong answers / traps:**
- *"R + W > N gives full strong consistency."* It gives overlap, but concurrent writes and sloppy quorum can still break linearizability. Say "reads see the latest acknowledged write in the normal case".
- *"Higher W is always safer."* W = N means one slow or down node blocks all writes. Safety must be balanced with availability.
- *"R and W are fixed by the database."* In Cassandra and DynamoDB-style stores you choose per request.

> **Say it in the interview (60–90 sec):** "N is the number of copies, W is how many must confirm a write, R is how many I read. If R plus W is greater than N, the read set and write set must overlap in at least one copy, so I see the latest acknowledged value and pick it by version. With N equals 3, W and R equal 2 is my default — it survives one node down for both. I can trade: W equals N for very cheap reads but fragile writes, or W equals 1 for fast writes but stale reads. Read repair fixes old copies as I read. I also say the limit: sloppy quorum and concurrent writes can still surprise you, so for money I prefer a single primary or a Raft-based database."

## Q11. Where would you use a Bloom filter?
`★★☆ Should-know` · `Asked ~40/100 (est.)` · `India: Mid-product · GCC` · `Also: EU · US`

**What the interviewer is testing:** do you know the one-sided error (false positives only), can you size it, and can you place it correctly in front of a slower exact store?

**Detailed explanation:**
1. **What it answers.** "Is X definitely not in the set?" It can say "definitely not" (always right) or "maybe" (sometimes wrong).
2. **How.** A bit array of m bits and k hash functions. Add = set k bits. Check = if any of the k bits is 0, the item was never added.
3. **Why false positives happen.** Other items may have set all k bits for an item that was never added.
4. **Why there are no false negatives.** Adding only turns bits on, so an added item's bits stay 1.
5. **Sizing.** About 9.6 bits per item and k = 7 give ~1% false positives. 10 lakh items ≈ 1.2 MB.
6. **Where it fits.** In front of a slow or costly exact lookup, to skip most "not present" cases: username taken, URL short-code used, "have we already crawled this URL?", "has this user seen this offer?", LSM-tree databases skipping data files (Cassandra, RocksDB).
7. **Limits.** No delete (use counting Bloom or cuckoo filters). Must size for the final count. Never the final answer for a "yes".

The trace table, maths and Node class are in C7.

**Worked example:** a sign-up page gets 2,000 availability checks per second; 95% are free names. Without a filter: 2,000 DB queries per second. With a 1% filter: free names answered in memory (95% × 99% ≈ 94% of checks), only ~6% go to Postgres — about 120 queries per second. That is a 16× cut in DB load for ~1.2 MB of RAM per million names.

**Common wrong answers / traps:**
- *"If the filter says yes, the item exists."* "Yes" only means maybe. Always confirm with the exact store.
- *"Remove an item by clearing its bits."* Those bits may belong to other items too, so you create false negatives. Use a counting Bloom filter or rebuild.
- *"A Bloom filter replaces the database index."* It is only a fast pre-check. The unique index still enforces correctness.

> **Say it in the interview (60–90 sec):** "A Bloom filter is a bit array with k hash functions that tells me 'definitely not present' or 'maybe present'. It never gives a false 'not present', because adding only sets bits. I size it at about 10 bits per item with 7 hashes for around 1% false positives, so a million items is about 1.2 MB. I put it in front of an expensive exact check — like 'is this username taken' — so most free names never touch Postgres, and any 'maybe' still goes to the unique index for the real answer. I don't use it where I need deletes, unless I switch to a counting or cuckoo filter."

## Q12. How do you count unique visitors when you have crores of users?
`★★☆ Should-know` · `Asked ~42/100 (est.)` · `India: Mid-product · GCC · Service` · `Also: EU · US`

**What the interviewer is testing:** do you see that exact distinct counts need memory that grows with users, and can you offer an approximate method (HyperLogLog) with its error, plus an exact path when billing needs it?

**Detailed explanation:**
1. **Exact way.** Keep a set of user IDs per day (`SADD` in Redis or `COUNT(DISTINCT user_id)` in SQL). Correct, but memory grows with users. 1 crore IDs of ~20 bytes is 200 MB+ per day per metric, before overhead. Weekly or monthly counts need big unions.
2. **Approximate way — HyperLogLog.** Hash each visitor ID; use 14 bits to choose one of 16,384 registers; each register keeps the longest run of leading zeros it saw. Long runs are rare, so they reveal how many distinct items passed. Combine registers to estimate the count.
3. **Cost and error.** Redis HLL uses at most **12 KB per key** and has about **0.81% standard error**, whether you count 1,000 or 1 billion visitors.
4. **Combine periods.** `PFMERGE` unions daily HLLs into a week or month without double-counting a visitor who came on many days. That is very hard with plain counters.
5. **In analytics stores.** ClickHouse `uniq()` and BigQuery `APPROX_COUNT_DISTINCT` use similar sketches.
6. **When to stay exact.** Billing ("charged per monthly active user"), quotas and legal reports need exact counts. Keep those in the database, computed in batch.

**Worked example:** a news app with 1 crore daily visitors across 30 sections.
- One HLL per section per day: 30 × 12 KB = 360 KB a day; a full year ≈ 130 MB.
- Exact sets: 30 × 200 MB = 6 GB a day.
- Error: ±0.81% of 1 crore ≈ ±81,000 — fine for an editor's dashboard.
- Code: `await redis.pfadd('uv:' + section + ':' + day, userId)` on each page view; `await redis.pfcount('uv:sports:' + day)` for the tile; `pfmerge` for weekly numbers.

**Common wrong answers / traps:**
- *"Use `INCR` on every page view."* That counts views, not unique visitors. The same user counted 20 times is a wrong metric.
- *"HLL can tell me which users visited."* It stores no IDs, only registers. Use sets or event logs for that.
- *"Approximate is fine for billing too."* A 0.81% error on an invoice is a dispute. Bill from exact counts.

> **Say it in the interview (60–90 sec):** "Exact distinct counts need memory that grows with users, so at crores of visitors I use HyperLogLog. In Redis, PFADD adds a visitor to a key per day, PFCOUNT gives the estimate, and PFMERGE combines days into a week without double counting. Each key is at most 12 KB with about 0.81% error, so 30 sections for a year fit in about 130 MB. For dashboards that error is fine; for billing or quotas I compute exact counts in the database in batch. Fuel-ix had AI usage analytics, and 'unique users per tenant per month' is exactly the kind of dashboard number where an HLL per tenant per day fits well."

---

# Grill drills

### Grill: one cron, many pods
1. **Q:** "Your 2 AM job runs on 5 pods. Fix it." → **A:** Move the schedule out of the app with a K8s CronJob (`concurrencyPolicy: Forbid`) or a BullMQ job scheduler, so one runner gets each run. If it must stay in the app, use leader election with a lease. Either way, the job writes a unique `(job_name, run_date)` row first, so a double start does nothing.
2. **Q:** "The leader's lease expires while the job is still running. Now what?" → **A:** A second pod becomes leader and may start the same work. The fencing token saves us: the new leader has token 42, the old one 41, and every write checks `fence <= token`, so the old leader's writes fail. Also renew the lease from a timer that runs during the job, not only at the start.
3. **Q:** "The job processes 2 lakh loans and crashes at 1 lakh. What happens on restart?" → **A:** Each item is recorded with a unique key such as `(loan_id, due_date)`, so the restart skips the first 1 lakh and continues. Without per-item idempotency, the first 1 lakh customers would get a second SMS. This is why "run once" really means "safe to run twice".
4. **Q:** "How do you know it ran?" → **A:** Emit a metric and a log line with run date, items done and duration, and alert if no success row exists by 3 AM. A missing run is as bad as a double run, and it is silent unless you check for it.

### Grill: scaling the cache for a sale
1. **Q:** "You add a 5th Redis node before the sale. What happens to the cache?" → **A:** With `hash % N`, about 80% of keys move, causing a burst of DB reads. With consistent hashing and 200 virtual nodes, only ~20% move, all to the new node. That difference is 8 lakh vs 2 lakh misses for 10 lakh keys.
2. **Q:** "The home-page banner key gets 50,000 reads a second. Which node handles it?" → **A:** One node, because one key maps to one place on the ring. Fix it with a short in-process cache in each Node pod (1–5 s TTL), or by copying the key as `banner#1` … `banner#10` and reading a random copy. Hashing alone can never split one key.
3. **Q:** "Some pods see a lower hit rate than others. Why?" → **A:** They probably have a different node list, so the same key maps to different nodes on different pods. Load the node list from one source and roll it out to all pods together. Track hit rate per pod to catch this.
4. **Q:** "How do you prove the sale went fine?" → **A:** Compare the SLI (good requests ÷ total) and cache hit rate before and during the sale against the SLO. If error budget burn stayed under 1 and the hit rate stayed above ~90%, the scale-out worked. These are numbers you can show to the product head.

---

## Cheat sheet

```mermaid
flowchart LR
  LB["LB: least conn, L7 - C4"] --> API["Pods via Service name - C4"]
  API --> CH["Cache ring plus vnodes - C1"]
  API --> ID["UUID v7 or Snowflake - C2"]
  API --> DB["Replicas: R plus W over N - C5"]
  LD["Leader: lease plus fencing - C3"] --> DB
  SLO["SLO 99.9 - 43.8 min a month - C6"] -.-> API
  BF["Bloom and HLL - C7"] -.-> API
```

**10 facts to remember:**
1. `hash % N` from 4 → 5 nodes moves 80% of keys; a ring moves about 1/N (20%) — C1, Q5.
2. Use 100–256 virtual nodes per server for even load — C1.
3. Snowflake = 1 + 41 time + 10 machine + 12 sequence bits; 4,096 IDs per ms per machine — C2.
4. UUID v7 = time first, so index-friendly; UUID v4 = random, so index-hostile — C2, Q8.
5. In JS, Snowflakes are `BigInt` and go out as strings (2⁵³ limit) — C2.
6. Lease ≈ 3 × renew interval; fencing token stops a paused old leader — C3, Q9.
7. K8s Services balance connections (L4); gRPC needs L7 or client-side balancing — C4, Q7.
8. R + W > N means reads overlap the last write; N=3, W=2, R=2 is the default — C5, Q10.
9. 99.9% = 43.8 min/month; burn 14.4 = budget gone in ~2 days — C6, Q6.
10. Bloom: no false negatives, ~9.6 bits/item for 1%; HLL: 12 KB, 0.81% error — C7, Q11, Q12.

**Top 5 questions:** Q1 (cron once across pods) · Q2 (unique IDs) · Q3 (eventual consistency) · Q4 (load balancing, L4 vs L7) · Q5 (consistent hashing).

## Revision ladder

- **Day 1:** read C1, C2, C3; answer Q1, Q2, Q5 aloud; draw the big-picture diagram once.
- **Day 3:** read C4, C5, C6; answer Q3, Q4, Q6, Q7 aloud; redo the C6 error-budget maths on paper (99.9% → minutes, burn rate 14.4 → days).
- **Day 7:** read C7; answer Q8–Q12; run both grill drills without looking; do the "Draw from memory" prompt and check it against the big-picture diagram.
