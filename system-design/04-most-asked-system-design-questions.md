# The Most-Asked System Design Questions — How to Tackle Each One

> **Tracking:** `Version: v3.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`

[45-minute framework](README.md) | [Blueprints folder](../staff-architect-forge/05-month4-staff-system-design/README.md)

**Why this chapter matters:** every Lead or Architect loop has at least one design round. The same 20–25 questions come again and again, in India (service, GCC, mid-product, AI-consult) and in Dubai, EU and US loops. If you know the "shape" of each question, you stop panicking and start designing.

**In this chapter you will learn:**
- How a 45–60 minute design round really runs, minute by minute, and what the interviewer writes on the scorecard at Lead / Architect level.
- The **8 question families** (read-heavy, write-heavy, real-time, booking, money, media, search, AI) and the one building block each family always needs.
- One **reusable answer pattern** for curveballs like "10x traffic", "a region goes down" and "cut cost by 50%".
- A **"How to tackle it" card** for each of the 21 most-asked HLD (high-level design) questions: clarifying questions, numbers, diagram, hard parts, follow-ups, mistakes and a 2-minute script.
- The 4 most-asked **LLD** (low-level design, class-level) questions: parking lot, BookMyShow, Splitwise and elevator — with classes in JavaScript.

```mermaid
mindmap
  root((Most asked design questions))
    Read heavy
      URL shortener
      News feed
      Distributed cache
    Write heavy
      Logging and metrics
      Job scheduler
    Real time
      Chat
      Ride hailing
      Food delivery
      Collaborative editor
    Booking and money
      Seat booking
      Flash sale
      Payments and UPI
    Media and search
      File storage
      Video streaming
      Autocomplete
    AI
      LLM gateway
      RAG chatbot
      Multi agent
    LLD
      Parking lot
      Splitwise
```

**If you have 30 minutes, read:** C2 (the 8 families) and C3 (curveball pattern) · Q10 Chat · Q14 Seat booking · Q16 Flash sale · Q11 LLM gateway · then the cheat sheet.

**How this chapter fits with the others:** the minute-by-minute framework, the numbers cheat sheet and the default building blocks live in the [45-minute framework](README.md). This chapter does not repeat them. Patterns like CQRS, saga and outbox are explained in [Architecture styles and design patterns](02-architecture-styles-and-design-patterns.md). Consistent hashing, replication, quorum and caching basics are in [Distributed systems building blocks](03-distributed-systems-building-blocks.md). Eleven questions already have a full blueprint in the [blueprints folder](../staff-architect-forge/05-month4-staff-system-design/README.md). For those, this chapter gives only the short "how to tackle" card and a link.

**The big picture — every design question is one of 8 families.** Find the family first. Then you already know the main building block and the hardest part.

```mermaid
flowchart TD
  Q["Interview question"] --> F{"Which family?"}
  F --> R["Read heavy - cache and CDN"]
  F --> W["Write heavy - log and queue"]
  F --> RT["Real time - WebSocket and pub sub"]
  F --> B["Booking - atomic hold with expiry"]
  F --> M["Money - ledger and idempotency"]
  F --> MD["Media - object store, chunks, CDN"]
  F --> S["Search - index and ranking"]
  F --> AI["AI - gateway, retrieval, evals"]
```

*What to notice:* the question changes, but there are only 8 kinds of "hard part". If you can name the family in the first 2 minutes, you can steer the whole round.

---

# Part A — Concepts

## C1. How a design round runs — and what the interviewer scores
`★★★ Must-know`

> **Think first:** You have 45 minutes. The interviewer says "Design Swiggy." You start drawing boxes in minute 2. Why might you fail even with a perfect diagram?

> **30-second version:** A design round is a scored conversation, not a drawing test. The interviewer has a scorecard with about six signals. At Lead / Architect level, two extra signals matter most: trade-offs said out loud, and cost, risk and rollout thinking.

**What it is:** a 45–60 minute round where you design a real system on a whiteboard (usually Excalidraw or draw.io on a screen share). The interviewer gives a vague problem on purpose. They watch how you turn it into a clear, working design.

**Why it exists:** coding rounds test if you can build a function. Design rounds test if you can be trusted with a whole system and a team. Without this round, a company cannot tell a senior coder from an architect. The difference is judgement: what to build first, what to skip, and what will break.

**Picture it:** think of an architect showing a house plan to a family in Pune. The family says "we want a 3BHK". A good architect first asks: how many people, any elders (lift needed?), what budget? Then draws the plan, then explains why the kitchen is near the dining room, and what happens in the monsoon.

| Analogy part | Real part |
|---|---|
| Family says "3BHK" | Vague problem: "Design Swiggy" |
| Asking about elders and budget | Clarifying questions and NFRs (non-functional requirements like speed, uptime, cost) |
| Floor plan | Block diagram |
| "Kitchen near dining because…" | Trade-offs said out loud |
| "In the monsoon, water drains here" | Failure handling |
| Budget and construction phases | Cost and rollout plan |

How to read this table: every part of a good house-plan meeting has a matching part in a good design round. The takeaway is simple. The family judges the architect on questions and reasons, not only on the drawing.

**The round from the interviewer's side.** The [45-minute framework](README.md) tells you what *you* do each minute. The picture below shows what the *interviewer* is checking in each phase.

```mermaid
flowchart LR
  A["0-5 min - Do you ask before you draw"] --> B["5-10 min - Can you size it"]
  B --> C["10-15 min - Clean APIs and data"]
  C --> D["15-25 min - Does one request work end to end"]
  D --> E["25-40 min - Depth and trade-offs"]
  E --> F["40-45 min - Failure, cost, summary"]
```

*What to notice:* the first 15 minutes are about *thinking*, not boxes. Most rejected candidates lose the round there, not in the deep dive.

**What goes on the scorecard.** Most companies use a sheet with these signals. The words change; the ideas do not.

```mermaid
flowchart TD
  S["Design round scorecard"] --> R1["Requirements - asked the right questions"]
  S --> R2["Estimation - numbers drive choices"]
  S --> R3["High-level design - works end to end"]
  S --> R4["Deep dive - knows the hard part well"]
  S --> R5["Trade-offs - says what is given up"]
  S --> R6["Operations - failures, monitoring, security"]
  S --> L1["Lead extra - cost, rollout, team, product"]
```

How it works, step by step:
1. **Requirements (0–5 min).** The interviewer checks if you ask about users, top flows and scale. A candidate who draws at once gets a low score here, even if the drawing is right.
2. **Estimation (5–10 min).** They do not care about exact numbers. They check if a number changes your design. "40K messages per second, so one Postgres will not hold the writes" is the signal they want.
3. **High-level design (10–25 min).** They want one request traced from the phone to the database and back. Boxes without a flow look like memorised pictures.
4. **Deep dive (25–40 min).** They pick the hardest part, or ask you to pick. Here they test real depth: locking, ordering, fan-out, hot keys.
5. **Trade-offs (all through).** Every choice should come with "I chose X over Y because Z, and I give up W." This is the biggest gap between a senior and a lead answer.
6. **Operations (40–45 min).** What breaks, how you will know (metrics and alerts), how the system degrades, and how data stays safe.
7. **Lead / Architect extras.** Cost per month or per request, phased rollout, team split, and the product reason behind a choice. Service companies and GCCs weigh these heavily because they sell to clients.

In simple words: the interviewer scores your *thinking process*. The diagram is just the proof.

**Watch it move — "Design Swiggy" from the interviewer's chair:**

| Minute | What you do | What the interviewer writes | Red flag they watch for |
|---|---|---|---|
| 0–5 | Ask: which flows, how many orders, which cities | "Scopes well, confirms MVP" | Starts with "I will use Kafka" |
| 5–10 | 2M orders/day, peak hour 20%, ~110 orders/s | "Uses numbers to pick DB" | Numbers that are never used again |
| 10–15 | APIs: place order, assign rider, track | "Clean contracts, idempotency key" | No API, only boxes |
| 15–25 | Draws 8 boxes, traces one order | "End-to-end flow works" | 20 boxes, no flow |
| 25–40 | Deep dive: rider assignment and GPS load | "Strong on geo-indexing" | Goes deep on a part nobody asked |
| 40–45 | Rider app offline, payment fails, cost | "Thinks like an owner" | Runs out of time, no summary |

How to read this table: read each row left to right. Your action leads to a note on the scorecard. The last column is what loses points. The key takeaway: in every row, the red flag is "acting before thinking".

**Worked example — the first 5 minutes of "Design Swiggy":**
1. "Before I draw, can I confirm the top flows? I think they are: browse restaurants, place and pay for an order, assign a delivery partner, and live tracking. Ratings and offers are out of scope. Is that okay?"
2. "Scale: is this one city or all India? I will assume 2 million orders a day across India."
3. "Peak: food has lunch and dinner peaks. I will assume 20% of orders come in the busiest hour. That is 400K orders in one hour, about 110 orders per second."
4. "NFRs: order placement must never double-charge, so strong consistency there. Tracking can be a few seconds stale. Target 99.9% uptime for ordering."
5. "So the hardest parts are rider assignment at peak and the GPS write load. I will go deep there."

In 5 minutes you have scoped the problem, shown numbers, and told the interviewer where the depth will be. That is a strong start.

**Real use cases:**
- **Service company client round:** at TCS or Infosys architect panels, the "design" round is often a client case: "A bank wants to move loan processing to the cloud." The scorecard is the same. They add heavy weight on migration plan, cost and risk.
- **GCC round:** BFSI GCCs often ask "design a payment notification system". They mark you down if you never mention idempotency, audit logs or data staying in India.

**Product & business lens:**
- **Product feature:** the round mirrors real work. A Lead at Swiggy or a bank GCC turns a product ask ("live tracking") into a design every week.
- **Business result:** a clear design saves months. Choosing the right building block early avoids a rewrite when traffic grows.
- **Cost of getting it wrong:** a design that ignores peak load fails on the first IPL night or sale day. That is lost orders and angry users.

**Where it breaks:**
- **You run out of time.** *Detect:* at minute 30 you still have no full request flow. *Fix:* keep a watch visible; move on after 5 minutes of clarifying even if not perfect.
- **You go deep on the wrong part.** *Detect:* the interviewer keeps asking about something else. *Fix:* ask "Which part should I go deep on — assignment or payments?"
- **You stay silent while drawing.** *Detect:* long pauses. *Fix:* narrate: "I am adding a queue here because order creation must not wait for the SMS."

> **Real interview moment:** candidates at mid-size product companies often report that the interviewer interrupts at minute 20 with "okay, now traffic is 10x". This is planned. They want to see if your design bends or breaks. C3 gives you the answer pattern.

> **Quick check:**
> 1. Name three signals on a design scorecard.
> 2. True or false: a perfect diagram drawn in minute 2 gets full marks — why?
> 3. You are at minute 28 and have no request flow yet. What do you do?

> **Answers:** 1. Any three of: requirements, estimation, high-level design, deep dive, trade-offs, operations, cost and rollout — these are what interviewers write notes on. 2. False — drawing before asking loses the requirements signal, and the interviewer cannot see your reasoning. 3. Stop adding boxes and trace one request end to end now, because a design without a working flow fails the high-level design signal.

> **Explain it back:** A design round scores my ______ process; at Lead level the two extra signals are ______ said out loud and cost, risk and ______ thinking.

> **Answers:** thinking; trade-offs; rollout.

## C2. The 8 question families and the building block each one needs
`★★★ Must-know`

> **Think first:** "Design BookMyShow" and "Design a Flipkart flash sale" sound different. What is the one hard problem they share?

> **30-second version:** Almost every design question falls into one of 8 families. Each family has one "must-have" building block and one hard part. Name the family in minute 2, and half the design is already clear.

**What it is:** a way to sort design questions by their *hardest problem*, not by their product name. Chat, ride tracking and Google Docs look different. But all three are "real-time" problems. They need open connections and fast message routing.

**Why it exists:** there are hundreds of possible questions. You cannot memorise all of them. Without families, every new question feels new, and you panic. With families, a new question ("design a cricket score app") maps to a known shape ("real-time plus read-heavy").

**Picture it:** a doctor does not memorise every patient. She sorts symptoms into families: infection, injury, allergy. Each family has a standard first test and a standard first medicine.

| Analogy part | Real part |
|---|---|
| Patient with symptoms | The interview question |
| Disease family | Question family (read-heavy, booking, money…) |
| Standard first test | Clarifying questions for that family |
| Standard medicine | The must-have building block |
| Side effects | The trade-off you must say out loud |

How to read this table: the doctor's method is the same as yours. Sort first, then apply the standard tools. The takeaway: sorting the question saves the first 10 minutes of thinking.

**The 8 families:**

| Family | Typical questions | Must-have building block | The hard part |
|---|---|---|---|
| 1. Read-heavy | URL shortener, news feed, cache, product page | Cache (Redis) + CDN + read replicas | Cache invalidation, hot keys, stampede |
| 2. Write-heavy | Logging, metrics, click analytics, IoT | Append-only log (Kafka) + batch writes | Back-pressure, storage cost, cardinality |
| 3. Real-time | Chat, ride tracking, live score, Docs | WebSocket gateways + pub/sub + presence | Routing a message to the right server, ordering |
| 4. Booking / contention | Seat booking, flash sale, inventory | Atomic hold with expiry (Redis `SET NX EX` or row lock) | No double booking, no overselling |
| 5. Money | UPI, wallet, payments, ledger | Double-entry ledger + idempotency key + outbox | Exactly-once effect, reconciliation |
| 6. Media | File storage, video streaming, image upload | Object store (S3) + chunking + pre-signed URLs + CDN | Big uploads, transcoding, bandwidth cost |
| 7. Search | Autocomplete, product search, log search | Inverted index / prefix index + ranking | Speed per keystroke, relevance, freshness |
| 8. AI | LLM gateway, RAG chatbot, agents | LLM gateway + retrieval + evals + budgets | Cost, latency, hallucination, safety |

How to read this table: go left to right. The family tells you the building block. The building block tells you the hard part you will be asked about. The key takeaway is the last column. That is where the deep dive will go, so prepare it first.

Many questions mix two families. Food delivery is real-time (tracking) plus booking (order state) plus money (payment). Pick the *main* family and say the others: "This is mainly a real-time and booking problem. Payment I will treat as a standard money flow."

```mermaid
flowchart LR
  Q["Question"] --> A["Name the main family"]
  A --> B["Add the must-have block"]
  B --> C["Name the hard part early"]
  C --> D["Add second family blocks"]
  D --> E["Deep dive on the hard part"]
```

How it works, step by step:
1. **Name the main family.** Ask: "What makes this system hard? Many readers? Many writers? Live updates? A limited thing many people want? Money?" The answer is the family.
2. **Add the must-have block.** Put it in your first diagram. For booking, draw the "seat hold" box with a TTL (time to live — it expires on its own).
3. **Name the hard part early.** Say it before the interviewer asks: "The hardest part here is no double booking under the 10 a.m. rush." This shows you know the problem.
4. **Add second-family blocks.** If the question mixes families, add their blocks, but keep them simple.
5. **Deep dive on the hard part.** Spend most of minutes 25–40 here.

In simple words: sort the question, bring the standard tool, and talk about the hard part before you are asked.

**Worked example — "Design a cricket live-score app for an IPL final":**
1. *Main family?* 20 million people read the same score. Few writes (one scorer per match). So **read-heavy** first, with a **real-time** need.
2. *Must-have block:* CDN + cache. The score is the same for everyone, so cache it at the edge for 1–2 seconds.
3. *Numbers:* 20M users polling every 5 s = 4M requests/s. No origin server can take that. A CDN with a 1-second cache sends only about 1 request per second per edge location to the origin.
4. *Second family:* real-time push for ball-by-ball. Use server-sent events (SSE, a one-way push stream from server to browser) from edge servers, or keep polling with a short CDN cache.
5. *Hard part:* thundering herd (all clients asking at the same second) when the cache expires. Fix: request coalescing at the CDN, so only one request goes to origin.

Without the family idea, you would design a "cricket system". With it, you design a CDN-and-cache system in 2 minutes.

**Real use cases:**
- **E-commerce (flash sale):** Flipkart Big Billion Days style sales are a booking / contention problem. The atomic stock counter in Redis is the heart of the design. Everything else (catalogue, CDN) is standard.
- **Fintech (UPI app):** a UPI payment app is a money problem first. The ledger and idempotency key are the heart. The notification after payment is a separate, simpler family.

**Product & business lens:**
- **Product feature:** knowing the family tells a product team what is expensive. Live tracking (real-time) costs far more than a daily summary (batch).
- **Business result:** the right building block avoids failures on the busiest days, which are also the highest-revenue days (sale day, Tatkal hour, IPL final).
- **Cost of getting it wrong:** using a normal database update for a flash sale means overselling. That means cancelled orders, refunds and social media anger.

**Where it breaks:**
- **Wrong family.** *Detect:* the interviewer keeps steering you back ("but what about two users booking the same seat?"). *Fix:* re-sort out loud: "You are right, the core problem is contention, not reads."
- **Only one family when there are two.** *Detect:* your design has no answer for tracking in food delivery. *Fix:* list all families in minute 5 and say which you will go deep on.
- **Over-building every family.** *Detect:* Kafka, Cassandra and Elasticsearch in a 1,000-users-a-day app. *Fix:* use the numbers. Small scale gets Postgres + Redis.

> **Quick check:**
> 1. Which family is "Design IRCTC Tatkal booking", and what is its must-have block?
> 2. True or false: a news feed is mainly a write-heavy problem — why?
> 3. Food delivery mixes which three families?

> **Answers:** 1. Booking / contention — an atomic seat hold with expiry, because thousands of users want the same few seats. 2. False — users read the feed far more often than they post, so it is mainly read-heavy (with a fan-out write problem as the hard part). 3. Real-time (rider tracking), booking (order state and rider assignment) and money (payment and refund).

> **Explain it back:** I first sort the question into one of ______ families; the family tells me the must-have ______ and the ______ part I should talk about before I am asked.

> **Answers:** 8; building block; hard.

## C3. Follow-ups and curveballs — one reusable answer pattern
`★★★ Must-know`

> **Think first:** Your design is done. The interviewer says "Now traffic is 10x." What is the worst thing you can say?

> **30-second version:** Curveballs test if you understand *why* your design works. Use one pattern every time: find the part that breaks, say the number, pick the lever, say the trade-off, say how you will check it. Never answer with "add more servers" alone.

**What it is:** a follow-up is a "what if" question after your design is on the board. Common ones: "10x traffic", "a region goes down", "cut cost by 50%", "one celebrity has 50 million followers", "the database is down", "this must work in Dubai too".

**Why it exists:** anyone can memorise a diagram from YouTube. A curveball breaks the memorised path. It shows if you can reason from first principles. At Lead level, this is often 30–40% of the score.

**Picture it:** a cricket captain sets a field for a batsman. Then the batsman changes stance and starts sweeping. A good captain does not move all 11 fielders. He moves one fielder to the exact spot where the danger is, and says why.

| Analogy part | Real part |
|---|---|
| Batsman changes stance | Curveball: "10x traffic" |
| Finding where the ball will go | Finding the component that breaks first |
| Moving one fielder | Pulling one lever (shard, cache, queue) |
| Leaving a gap somewhere else | The trade-off you accept |
| Watching the next over | Monitoring to check the fix worked |

How to read this table: the captain does not panic or rebuild. He finds the one weak spot and fixes it, knowing the cost. That is exactly the behaviour interviewers score.

**The 5-step curveball pattern (say it in this order):**

```mermaid
flowchart TD
  A["1 Find - which box breaks first"] --> B["2 Number - show the maths"]
  B --> C["3 Lever - pick one fix"]
  C --> D["4 Trade-off - what you give up"]
  D --> E["5 Verify - metric and alert"]
```

How it works, step by step:
1. **Find.** Walk your diagram and name the first box that will fail. "At 10x, the gateway and services scale out easily. The first thing to break is the Postgres primary for writes."
2. **Number.** Show the maths. "Today it is 2K writes per second. At 10x it is 20K. One Postgres primary on our instance handles about 5–10K simple writes per second. So we are over the limit."
3. **Lever.** Pick one fix from the standard levers: cache, read replicas, queue to smooth spikes, shard / partition, batch, async, CDN, degrade gracefully, rate limit.
4. **Trade-off.** Say what you lose. "Sharding by orderId makes cross-order reports harder. I will move reports to a separate analytics store."
5. **Verify.** Say how you will know it worked. "I will watch p99 write latency, replica lag and queue depth, and load-test at 12x before the sale."

In simple words: find the weak spot, prove it with a number, fix one thing, admit the cost, and say how you will check.

**The most common curveballs and the first lever to reach for:**

| Curveball | First box that usually breaks | First lever | Trade-off to say |
|---|---|---|---|
| "10x traffic" | DB primary (writes) or one hot key | Queue + shard, cache hot reads | More moving parts, eventual consistency |
| "A region goes down" | Everything in that region | Multi-AZ first; then active-passive region with replicated data | Cost ~2x, some data loss window (RPO) |
| "Cut cost by 50%" | Biggest bill line (compute, LLM tokens, egress) | Right-size, cache, Spot, cheaper model tier, CDN | Slightly higher latency or lower quality |
| "One celebrity / hot key" | One Redis shard or partition | Split the key, local cache, fan-out on read | More complex reads |
| "Database is down" | All writes | Failover to replica; queue writes; read from cache | Short write outage, stale reads |
| "Make it work in Dubai / EU" | Data residency rules | Region per market, data pinned per tenant | Duplicate infra, harder global reports |

How to read this table: find your curveball in column 1. Column 2 tells you where to look on your diagram. Column 3 is the first fix to say. Column 4 is the sentence that earns the Lead-level point. The key takeaway: always end with the trade-off.

Two words appear often in the "region down" answer. **RPO** (recovery point objective) is how much data you can lose, measured in time. **RTO** (recovery time objective) is how long you can be down. Say both as numbers: "RPO 1 minute, RTO 15 minutes."

**Worked example — "10x traffic" on a URL shortener:**
1. *Find:* today 4K redirects/s and 40 new links/s. Redirects are reads, served from Redis. At 10x we have 40K redirects/s. Redis handles about 100K simple ops/s per node, so reads are fine. New links go to 400/s. Postgres is fine too. The first thing to break is the **analytics write path** (one click event per redirect = 40K events/s into the database).
2. *Number:* 40K inserts per second into Postgres will push it hard, and it also slows redirects that share the database.
3. *Lever:* send click events to Kafka; a consumer batch-writes 10K rows at a time into ClickHouse (a column database built for counting).
4. *Trade-off:* click counts are now 5–30 seconds behind. That is fine for analytics.
5. *Verify:* Kafka consumer lag, redirect p99 latency, and a dashboard that compares counted clicks with gateway logs.

The interviewer heard: you know where the real load is, you used a number, and you accepted a clear cost.

**Worked example — "cut cost by 50%" on a RAG chatbot:**
1. *Find:* the biggest bill line is LLM tokens, not servers.
2. *Number:* 1M requests/day × ~$0.0165 each (3K input + 500 output tokens at an assumed $3 / $15 per million) ≈ $16.5K/day.
3. *Lever:* route easy questions (about 60%) to a small model and cache repeated answers.
4. *Trade-off:* a small quality drop on routed questions; you must run evals to prove it is acceptable.
5. *Verify:* cost per request dashboard, eval score per route, and user thumbs-down rate. Full maths is in Q11.

**Real use cases:**
- **Indian streaming apps on IPL final night:** the "10x" curveball is real. Teams pre-scale and turn off heavy features (like personalised rows) to keep the video playing. That is the "degrade gracefully" lever.
- **Bank GCCs:** "a region goes down" is a regulator question. Banks must show a tested disaster recovery plan with RPO and RTO numbers.

**Product & business lens:**
- **Product feature:** "graceful degradation" is a product decision. Which features can switch off during a spike? The PM must agree before sale day.
- **Business result:** a design that bends under 10x keeps revenue on the biggest days. One failed sale day can cost more than a year of extra servers.
- **Cost of getting it wrong:** answering "add more servers" to everything shows you do not know where the bottleneck is. In real life, that means paying for servers that do not fix the problem.

**Where it breaks:**
- **Fixing everything at once.** *Detect:* you list 8 changes for one curveball. *Fix:* one lever first; say "if that is not enough, next I would…".
- **No trade-off.** *Detect:* your answer sounds free. *Fix:* every lever has a cost (money, latency, consistency, complexity). Say it.
- **Changing the whole design.** *Detect:* you erase the board. *Fix:* good designs bend. Add a box or split a box; do not restart.

> **Quick check:**
> 1. Say the 5 steps of the curveball pattern in order.
> 2. True or false: "add more servers" is a complete answer to "10x traffic" — why?
> 3. What do RPO and RTO mean?

> **Answers:** 1. Find, number, lever, trade-off, verify — this order shows reasoning before solutions. 2. False — stateless servers scale easily; the real break is usually a database, a hot key or a third party, so you must name that box. 3. RPO is how much data you can lose (in time), RTO is how long you can be down — both should be said as numbers.

> **Explain it back:** For any curveball I find the box that ______ first, show the ______, pick one ______, say the trade-off, and say how I will ______ it.

> **Answers:** breaks; number (maths); lever; verify (measure).

> **Draw from memory:** Draw the "8 families" picture from the top of this chapter. It must have: the question box, the "which family?" choice, and all 8 families with their must-have block (cache and CDN, log and queue, WebSocket and pub sub, atomic hold, ledger and idempotency, object store and CDN, index and ranking, gateway and evals). Check it against the big-picture diagram under "How this chapter fits".

---

# Part B — Most-asked HLD questions

**How to use Part B.** Each question is a "How to tackle it" card. Questions with a full blueprint in this book get a short card and a link. Questions without a blueprint get a full card with write and read sequence diagrams. Questions are ordered by how often they are asked (most-asked first). Before reading a card, try the first 5 minutes yourself out loud.

## Q1. Design a distributed rate limiter for our API gateway.
`★★★ Must-know` · `Asked ~86/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**Full design:** [Rate limiter and API gateway blueprint](../staff-architect-forge/05-month4-staff-system-design/05-distributed-rate-limiter-and-api-gateway.md). Read it for the algorithms, Lua script and failure table. This card is only the "how to tackle" summary.

**What the interviewer is testing:** can you pick a limiting algorithm and explain why? Can you keep the count correct when 20 gateway pods share it? Do you know what happens when Redis is down? Senior interviewers often use this as a warm-up and then push on Redis failure and multi-region.

**Ask these 5 questions first:**
1. Limit by what: user, API key, tenant, IP, or endpoint?
2. What are the limits? For example 100 requests per minute per user, and higher for paid tenants.
3. Is a small burst okay, or must the rate be smooth?
4. One region or many? Must the limit be global or per region?
5. If the limiter itself fails, do we allow traffic (fail open) or block it (fail closed)?

**Numbers (say the maths):** 10M users, 50K requests/s at the gateway at peak. Each request makes one Redis call, so 50K Redis ops/s. One Redis node handles roughly 100K simple ops/s, so 1–2 shards are enough. Memory: a token bucket is about 100 bytes per key. 10M keys × 100 B = 1 GB. Small.

```mermaid
flowchart LR
  C["Client"] --> G["Gateway pods"]
  G --> L["Limiter check - Lua script"]
  L --> R["Redis - token buckets"]
  G --> S["Backend services"]
  G --> X["429 with Retry-After"]
```

*What to notice:* the check is one atomic Redis call from the gateway. The backend never sees blocked traffic.

**The hard parts and the standard answers:**
1. **Correct count across many gateway pods.** Two pods can read "1 token left" at the same moment. Standard answer: do read-and-decrement in one Lua script inside Redis, so it is atomic. In simple words: Redis does the check and the update as one step.
2. **Which algorithm.** Token bucket allows short bursts and is cheap (2 numbers per key). Sliding window counter is smoother and also cheap. Sliding window log is exact but stores every timestamp, so it costs memory. Default answer: token bucket for APIs.
3. **Redis down.** For normal APIs, fail open with a small in-memory local limit per pod, and alert. For login or OTP endpoints, fail closed, because abuse there costs money and security.

**Data model in brief:** key `rl:{tenant}:{user}:{route}` → hash `{tokens, lastRefillMs}` with a TTL slightly longer than the refill time.

**Follow-ups they will likely ask next:**
- *"Why not keep counters in each gateway pod's memory?"* Each pod sees only part of the traffic. With 20 pods, a user could get 20 times the limit. Local counters are only a fallback when Redis is down.
- *"How do you do a global limit across Mumbai and Singapore?"* Cross-region Redis calls add 50–70 ms to every request, which is too slow. Split the budget: give each region a share, and rebalance every few seconds from usage.
- *"How does the client know it was limited?"* Return HTTP 429 with `Retry-After` and `X-RateLimit-Remaining` headers. Good clients back off with jitter (random extra wait) so they do not retry together.
- *"How would you limit LLM usage?"* Count tokens, not requests, because one request can cost 100 times another. Take an estimate before the call and correct with real usage after.
- *"What about clock differences between pods?"* Use Redis server time inside the Lua script. Then all pods share one clock.
- *"Hot key — one tenant sends 30K requests/s?"* That tenant's key lives on one Redis shard. Give big tenants a local pre-check per pod that blocks clear overuse before Redis, or split their key into a few sub-keys.

**Common mistakes:**
- *Using GET then SET from Node.* Two pods can both pass the check between the GET and the SET. Use one atomic Lua script or `INCR` with expiry.
- *One limit for everything.* An OTP endpoint and a product list need very different limits. Limit per route and per plan.
- *No answer for Redis failure.* The interviewer will ask. Decide fail-open or fail-closed per endpoint and say why.

> **Say it in 2 minutes:** "I'll put the rate limiter inside the API gateway, so blocked traffic never reaches services. I'll use a token bucket per user, per route and per plan, stored in Redis, because it allows small bursts and needs only two numbers per key. The check and decrement run in one Lua script, so 20 gateway pods can't over-count. At 50K requests per second that's 50K Redis ops — one or two shards — and about 1 GB of memory for 10M users. Blocked calls get 429 with Retry-After. If Redis fails, normal APIs fail open with a local per-pod limit and an alert, while OTP and login fail closed. For multi-region I split the budget per region instead of calling across regions. For LLM endpoints I limit by tokens, not requests."

## Q2. Design a payment system or wallet like UPI / Paytm.
`★★★ Must-know` · `Asked ~84/100 (est.)` · `India: GCC · Mid-product · Service` · `Also: Dubai · EU · US`

**Full design:** [Idempotent payments and ledger blueprint](../staff-architect-forge/05-month4-staff-system-design/06-idempotent-payment-and-ledger-system.md). It covers the state machine, ledger tables, outbox and reconciliation in full.

**What the interviewer is testing:** do you know that money must never be lost, duplicated or "in between"? They want to hear three words early: **idempotency** (doing a request twice has the same effect as doing it once), **double-entry ledger**, and **reconciliation** (matching your records with the bank's records).

**Ask these 5 questions first:**
1. Wallet-to-wallet, or bank-to-bank through a PSP (payment service provider) like a UPI bank?
2. Peak transactions per second? Any sale-day spikes?
3. Do we need refunds, reversals and partial refunds?
4. Which country rules apply? (In India, RBI wants payment data stored in India.)
5. What latency does the user expect to see "success"?

**Numbers (say the maths):** 10M transactions/day ÷ 10⁵ s ≈ 100 TPS average. Sale-day peak 10x ≈ 1,000–1,200 TPS. Each transaction writes 1 payment row + 2 ledger rows ≈ 1 KB, so about 10 GB/day, about 3.6 TB/year, kept for years for audit.

```mermaid
flowchart LR
  A["App"] --> P["Payment service - idempotency key"]
  P --> DB["Postgres - payments and ledger"]
  P --> PSP["PSP or bank"]
  PSP --> CB["Callback handler"]
  CB --> DB
  RC["Daily reconciliation job"] --> DB
```

*What to notice:* the payment row is saved *before* calling the bank, and the callback and reconciliation both close the loop.

**The hard parts and the standard answers:**
1. **Double charge on retry.** The app times out and retries. Standard answer: the client sends an idempotency key. A unique constraint on that key means the second request returns the first result. In simple words: same key, same answer, no second payment.
2. **Unknown state.** The bank call times out. Did the money move? Never guess. Mark the payment `PENDING`, poll the bank's status API, and let the daily reconciliation file settle anything still unclear.
3. **Correct balances.** Use a double-entry ledger: every transfer writes a debit and a credit that sum to zero. Rows are append-only. A balance is the sum of entries (cached on the account row with a version check).

**Data model in brief:** `payments(id, idem_key UNIQUE, status, amount_paise, payer, payee)` · `ledger_entries(id, txn_id, account_id, amount_paise ±, created_at)` · `accounts(id, balance_paise, version)`.

**Follow-ups they will likely ask next:**
- *"How do you stop a negative balance when two payments run at once?"* Use a conditional update: `UPDATE accounts SET balance = balance - x WHERE id = $1 AND balance >= x`. If zero rows change, the payment fails. This is atomic in Postgres, so no lock dance is needed.
- *"Why store money as integers?"* Floats cannot store 0.1 exactly, so sums drift by tiny amounts. Store paise as integers (or `BIGINT`), and convert only for display.
- *"How do other services learn a payment succeeded?"* Use the outbox pattern. The payment update and an `outbox` row are written in the same transaction, and a relay publishes the event. This avoids "DB updated but event lost".
- *"The callback from the bank comes twice."* Callbacks are also handled idempotently. The handler checks the current state and ignores a move from `SUCCESS` to `SUCCESS`.
- *"How do you handle a merchant receiving 5,000 payments per second?"* One account row becomes a hot row with lock waits. Split it into sub-accounts (buckets) and sum them, or credit in small batches.
- *"How do refunds work?"* A refund is a new transaction with reverse ledger entries. You never edit or delete the original rows, because the audit trail must stay complete.

**Common mistakes:**
- *Calling the bank first, then saving.* If the service crashes after the bank call, you have money moved and no record. Save `PENDING` first.
- *Updating a balance column only.* Without ledger entries you cannot explain or audit a balance. Regulators and finance teams will ask "why is it this number?"
- *Saying "exactly-once delivery".* Networks only give at-least-once. You get an exactly-once *effect* with idempotency.

> **Say it in 2 minutes:** "Money flows need three things: idempotency, a double-entry ledger and reconciliation. The app sends an idempotency key; a unique constraint makes retries return the first result. I save the payment as PENDING before calling the PSP, so a crash never loses a record. Success writes a debit and a credit that sum to zero, plus an outbox row, in one Postgres transaction; a relay publishes the event. If the PSP times out, the payment stays PENDING, I poll the status API, and a daily reconciliation against the bank's file fixes anything left. Amounts are stored as paise integers. At 1,000 TPS peak one well-tuned Postgres primary is fine; hot merchant accounts get sub-accounts. Data stays in India for RBI."

## Q3. Design a notification system (push, SMS, email, in-app).
`★★★ Must-know` · `Asked ~80/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Full design:** [Real-time notifications and activity feed blueprint](../staff-architect-forge/05-month4-staff-system-design/08-realtime-notifications-and-activity-feed.md).

**What the interviewer is testing:** can you separate urgent messages (OTP) from bulk ones (marketing)? Do you handle user preferences, retries, duplicates and a failing SMS vendor? This is a "write-heavy fan-out" problem with priorities.

**Ask these 5 questions first:**
1. Which channels: push, SMS, email, WhatsApp, in-app?
2. Which types: transactional (OTP, payment alert) or marketing campaigns?
3. Volume per day, and the biggest single campaign?
4. Do users set preferences and quiet hours?
5. Do we need delivery and open tracking?

**Numbers (say the maths):** 50M notifications/day ≈ 500/s average. A campaign to 10M users sent in 10 minutes ≈ 17K/s. OTP must arrive in under 5 seconds, even during a campaign.

```mermaid
flowchart LR
  P["Producer services"] --> N["Notification API"]
  N --> H["High priority queue - OTP"]
  N --> L["Low priority queue - bulk"]
  H --> W["Channel workers"]
  L --> W
  W --> V["Vendors - FCM, SMS, email"]
```

*What to notice:* two separate queues. A 10M-user campaign can never delay an OTP.

**The hard parts and the standard answers:**
1. **Priority.** Separate queues and separate worker pools per priority. In simple words: OTP has its own fast lane.
2. **No duplicates.** Each notification has an idempotency key (`eventId + userId + channel`). Workers check a Redis "sent" key before sending.
3. **Vendor failure.** Wrap each vendor in a circuit breaker (stop calling a failing service for a while). Fail over to a second SMS vendor. Retry with exponential backoff, then send to a DLQ (dead-letter queue) for later review.

**Data model in brief:** `templates(id, channel, locale, body)` · `preferences(user_id, channel, type, enabled, quiet_hours)` · `notification_log(id, user_id, channel, status, vendor_id)`.

**Follow-ups they will likely ask next:**
- *"How do you send a campaign to 10M users?"* A campaign job reads users in pages of 10K and puts batches on the low-priority queue. Rate-limit per vendor, because SMS vendors have throughput limits.
- *"How do you respect user preferences?"* Check preferences in the worker, right before sending. Preferences can change between queueing and sending.
- *"How do you track delivery?"* Vendors send delivery webhooks. Store status changes (sent, delivered, opened, failed) in the log and stream them to analytics.
- *"What India-specific rule applies to SMS?"* Commercial SMS in India needs sender and template registration on the telecom DLT (distributed ledger) platform under TRAI rules. Unregistered templates are blocked by operators.
- *"How do you support Hindi and Tamil?"* Templates are stored per locale with variables. The worker picks the user's language and falls back to English.
- *"User gets 15 notifications in a minute?"* Add a per-user rate limit and a digest. Group low-priority items into one message.

**Common mistakes:**
- *One queue for everything.* Marketing floods delay OTPs and logins fail. Separate by priority.
- *Sending from the producer service directly.* Every service then reinvents retries and preferences. Centralise in one notification service.
- *No dedupe.* Retries after a timeout can send the same OTP or payment alert twice, which confuses users.

> **Say it in 2 minutes:** "Services call one notification API with an event, a user and a type. The API looks up templates and preferences and puts the job on a priority queue — OTP and payment alerts on a high-priority queue, campaigns on a low one — with separate workers, so a 10M campaign never delays an OTP. Workers render the template in the user's language, check an idempotency key in Redis, and call the vendor through a circuit breaker with a fallback vendor. Retries use backoff and end in a DLQ. Delivery webhooks update the status log. At 50M a day that's about 500 per second, with campaign peaks around 17K per second, rate-limited per vendor. In India, SMS templates are DLT-registered."

## Q4. Design a RAG chatbot over company documents.
`★★★ Must-know` · `Asked ~80/100 (est.)` · `India: AI-consult · GCC · Service · Mid-product` · `Also: Dubai · EU · US` · `Trend: rising → HOT 2027`

**Full design:** [Multi-tenant RAG platform blueprint (Fuel-ix)](../staff-architect-forge/05-month4-staff-system-design/01-fuelix-multi-tenant-rag-platform.md). The concepts behind it are in [Applied AI: RAG and multi-agent](../staff-architect-forge/04-month3-theory-and-applied-ai/01-applied-ai-rag-multi-agent.md).

**What the interviewer is testing:** RAG (retrieval-augmented generation: find relevant text first, then let the LLM answer from it) end to end. They check ingestion, chunking, hybrid search, permissions, evaluation and cost. AI consultancies push hardest on "how do you know the answer is right?"

**Ask these 5 questions first:**
1. What documents, how many, and how often do they change?
2. Do different users see different documents (permissions)?
3. Must answers show citations (links to the source)?
4. Expected queries per day and latency target (time to first token)?
5. Any data rules: PII, data residency, which LLM providers are allowed?

**Numbers (say the maths):** 1M documents × ~10 chunks = 10M chunks. One 1536-dimension embedding = 1536 × 4 bytes ≈ 6 KB, so 10M × 6 KB ≈ 60 GB raw, about 1.5–2x with an HNSW index (a graph index for fast vector search). 200K queries/day at ~$0.02 each (assumed prices) ≈ $4K/day.

```mermaid
flowchart LR
  D["Docs"] --> I["Ingest - parse, chunk, embed"]
  I --> V["Hybrid index - BM25 plus vectors"]
  U["User question"] --> R["Retriever with ACL filter"]
  V --> R
  R --> L["LLM via gateway"]
  L --> A["Answer with citations"]
```

*What to notice:* the permission (ACL) filter sits inside retrieval. The LLM never sees a chunk the user cannot open.

**The hard parts and the standard answers:**
1. **Retrieval quality.** Use hybrid search: BM25 (keyword) plus vectors, merged with RRF (reciprocal rank fusion), then a reranker on the top 50. Keywords catch exact terms like product codes; vectors catch meaning.
2. **Permissions.** Store the ACL with each chunk and filter at query time. In simple words: search only what this user may read.
3. **Wrong answers (hallucination).** Ask the model to answer only from the given chunks and cite them. Say "I don't know" when retrieval is weak. Prove quality with an eval set of real questions, run in CI.

**Data model in brief:** `chunks(id, doc_id, tenant_id, acl[], text, embedding vector(1536), updated_at)` in Postgres with pgvector, plus a BM25 index.

**Follow-ups they will likely ask next:**
- *"How do you evaluate it?"* Keep a golden set of 200–500 real questions with expected sources. Measure retrieval recall@k, answer faithfulness and answer relevance, and run them on every prompt or model change.
- *"What chunk size?"* Start around 300–800 tokens with some overlap, split on headings. Then tune with the eval set, because the right size depends on the documents.
- *"A document was updated. How fast is the answer updated?"* Ingestion listens for change events and re-embeds only changed chunks. Each chunk carries a version, so old chunks are deleted in the same job.
- *"How do you stop prompt injection inside documents?"* Treat retrieved text as data, not instructions. Use a system prompt that says so, strip suspicious patterns, and never give this chatbot write tools.
- *"How do you reduce cost?"* Cache answers for repeated questions, send simple questions to a smaller model, and keep the context short with a reranker.
- *"Latency is 6 seconds."* Stream the answer token by token, run retrieval in parallel, and cut the context size. Users feel time to first token, not total time.

**Common mistakes:**
- *Vector search only.* It misses exact IDs and rare words. Use hybrid.
- *Filtering permissions after generation.* By then the LLM has already seen secret text. Filter during retrieval.
- *No evals.* "It looked good in the demo" is not proof. Interviewers want a measured quality number.

> **Say it in 2 minutes:** "I split it into ingestion and query. Ingestion parses documents, splits them into roughly 500-token chunks on headings, embeds them and stores text, vector, tenant and ACL in Postgres with pgvector plus a BM25 index. At query time I run keyword and vector search in parallel with an ACL filter, merge with RRF, rerank the top 50 and send the best 5–8 chunks to the LLM through our gateway. The prompt says answer only from these chunks and cite them, otherwise say I don't know. I stream the answer. Quality is proven by an eval set in CI — retrieval recall and faithfulness. In Fuel-ix I built RAG prompt management and usage analytics on a platform like this, so cost per tenant was always visible."

## Q5. Design search autocomplete (type-ahead).
`★★★ Must-know` · `Asked ~78/100 (est.)` · `India: Mid-product · AI-consult · GCC` · `Also: EU · US`

**Full design:** [Autocomplete and hybrid search blueprint](../staff-architect-forge/05-month4-staff-system-design/10-scalable-autocomplete-and-hybrid-search.md).

**What the interviewer is testing:** can you answer in under ~100 ms on every keystroke? Do you know that suggestions are *pre-computed*, not searched live? Can you keep them fresh and safe?

**Ask these 5 questions first:**
1. What are we completing: product names, search queries, or places?
2. How many suggestions, and ranked by what (popularity, personal history)?
3. Latency target per keystroke?
4. How fresh must trends be (minutes or a day)?
5. Languages: English only, or Hindi and Hinglish too?

**Numbers (say the maths):** 10M daily users × 5 searches × ~6 calls per search (after a 150 ms client debounce) = 300M calls/day ≈ 3.5K/s average, ~15K/s peak. If we keep the top 10 suggestions for 50M prefixes at ~500 bytes each, that is about 25 GB — fits in a Redis cluster.

```mermaid
flowchart LR
  C["Client with debounce"] --> CDN["CDN cache for short prefixes"]
  CDN --> S["Suggest service"]
  S --> R["Redis - prefix to top 10"]
  LOG["Search logs"] --> AGG["Hourly aggregation job"]
  AGG --> R
```

*What to notice:* the read path is one key lookup. All ranking work happens offline in the aggregation job.

**The hard parts and the standard answers:**
1. **Speed.** Store a ready "prefix → top 10" list. A read is one Redis GET. Short prefixes like "ip" are the same for everyone, so a CDN can cache them for a minute.
2. **Ranking and freshness.** An hourly batch job counts queries from logs with time decay. A small streaming job adds trending terms (for example, a new phone launch) within minutes.
3. **Safety.** Filter offensive or blocked terms in the aggregation job, before they reach the prefix store.

**Data model in brief:** Redis key `ac:{lang}:{prefix}` → JSON list of up to 10 `{term, score}`. Source counts live in ClickHouse.

**Follow-ups they will likely ask next:**
- *"Trie or Redis?"* A trie (prefix tree) in memory is fast but hard to share and rebuild across many servers. Pre-computed prefix keys in Redis are simpler to operate, and a rebuild is just a bulk write.
- *"How do you personalise?"* Merge the global top 10 with the user's own recent searches in the service. Keep personal history small and in a separate key.
- *"How do you handle typos?"* Autocomplete usually matches prefixes only. For typos, fall back to fuzzy search on the full search service after the user presses enter.
- *"Hinglish like 'chawal' vs 'rice'?"* Add synonym and transliteration entries during aggregation, so both prefixes point to the same products.
- *"How do you stop too many calls?"* Debounce in the client (wait ~150 ms after the last key), cancel old requests, and cache in the browser.

**Common mistakes:**
- *Running `LIKE 'pre%'` on the main database per keystroke.* It is slow and hurts the main database. Pre-compute.
- *Ranking live per request.* Counting at read time is too slow. Rank offline, read a ready list.

> **Say it in 2 minutes:** "Autocomplete is a read-heavy problem with a 100 ms budget, so I pre-compute. An hourly job reads search logs, counts queries with time decay, removes blocked terms and writes prefix-to-top-10 lists into Redis. A small streaming job adds trending terms within minutes. The client debounces at 150 ms, short prefixes are cached at the CDN, and the suggest service does one Redis GET and merges in the user's recent searches. That's about 15K calls per second at peak and around 25 GB of prefix data. Typos and deep relevance go to the full hybrid search after the user presses enter."

## Q6. Design a distributed job scheduler and webhook delivery system.
`★★★ Must-know` · `Asked ~76/100 (est.)` · `India: GCC · Mid-product` · `Also: EU · US`

**Full design:** [Webhook delivery and job scheduler blueprint](../staff-architect-forge/05-month4-staff-system-design/09-distributed-webhook-and-job-scheduler.md).

**What the interviewer is testing:** can jobs run on time, at least once, and never twice at the same moment? Do you handle worker crashes, retries, slow customer endpoints and huge spikes at midnight?

**Ask these 5 questions first:**
1. One-time jobs, repeating (cron) jobs, or both?
2. How precise must the run time be: to the second or within a minute?
3. How many jobs per day, and how many at the same minute (like 00:00)?
4. Can job handlers be made idempotent?
5. For webhooks: what if a customer's endpoint is down for a day?

**Numbers (say the maths):** 10M jobs/day ≈ 115/s average. But many cron jobs fire at 00:00, so plan for a 1M-job spike in one minute ≈ 17K/s. Webhook payloads ~2 KB × 10M = 20 GB/day of delivery logs.

```mermaid
flowchart LR
  API["Schedule API"] --> DB["Jobs table - run_at index"]
  P["Poller with lease"] --> DB
  P --> Q["Ready queue"]
  Q --> W["Workers - idempotent"]
  W --> E["Customer endpoint"]
  W --> DLQ["Dead letter queue"]
```

*What to notice:* the poller only moves due jobs into a queue. Workers do the real work and can scale on their own.

**The hard parts and the standard answers:**
1. **No double run.** A job is claimed with a lease (`SELECT … FOR UPDATE SKIP LOCKED` and a `locked_until` time). If the worker dies, the lease expires and another worker takes it. Handlers are idempotent, because a job may still run twice in rare cases.
2. **Midnight spike.** Spread jobs by adding small random jitter to non-critical cron jobs, and partition the jobs table by time bucket.
3. **Slow or dead customer endpoints.** One queue per customer endpoint (or fair scheduling), exponential backoff (1 min, 5 min, 30 min…), a circuit breaker per endpoint, and HMAC (hash-based signature) signing so customers can verify the sender.

**Data model in brief:** `jobs(id, tenant_id, run_at, status, attempts, locked_until, payload)` with an index on `(status, run_at)`.

**Follow-ups they will likely ask next:**
- *"Worker crashes in the middle of a job?"* The lease expires and the job goes back to ready. The handler must be idempotent, for example by checking "already done for this job id" before acting.
- *"Can you give exactly-once?"* Not across a network. We give at-least-once delivery plus idempotent handlers, which gives an exactly-once effect.
- *"Customer endpoint down for 24 hours?"* Retry with backoff up to a limit (for example, 24–72 hours), then move to the DLQ. Give customers a dashboard to replay failed events.
- *"How do you handle time zones for cron?"* Store the schedule with its time zone and compute the next `run_at` in UTC. Daylight-saving changes are handled by the time zone library, not by hand.
- *"One tenant schedules 1M jobs and starves others?"* Use per-tenant quotas and fair scheduling across tenants in the poller.

**Common mistakes:**
- *Using `setTimeout` in a Node process for long delays.* A restart loses every timer. Store jobs in a durable table.
- *Many pollers without locks.* Two pollers pick the same job. Use `SKIP LOCKED` or a single leader.

> **Say it in 2 minutes:** "Jobs are stored durably in Postgres with run_at and status, indexed on status and run_at. Pollers claim due jobs with SELECT FOR UPDATE SKIP LOCKED and a lease, and push them to a ready queue. Workers run idempotent handlers, so at-least-once delivery gives an exactly-once effect. If a worker dies, the lease expires and the job is picked again. Retries use exponential backoff and end in a DLQ with a replay button. For webhooks I sign payloads with HMAC, keep a queue and circuit breaker per endpoint so one slow customer can't block others, and log every attempt. The midnight spike — about 17K jobs per second — is smoothed with jitter and time-bucketed partitions."

## Q7. Design a multi-agent system for support or operations triage.
`★★★ Must-know` · `Asked ~75/100 (est.)` · `India: AI-consult · GCC · Mid-product` · `Also: Dubai · EU · US` · `Trend: rising → HOT 2027`

**Full design:** [ADEPT multi-agent log triage blueprint](../staff-architect-forge/05-month4-staff-system-design/02-adept-multi-agent-log-triage.md). Concepts: [Multi-agent systems, MCP and A2A](../staff-architect-forge/04-month3-theory-and-applied-ai/08-multi-agent-systems-mcp-a2a-frameworks.md).

**What the interviewer is testing:** do you know when *not* to use many agents? Can you keep agents under control (budgets, loops, permissions)? Can you prove they work (evals, traces)? AI consultancies and BFSI GCCs make this the main round in 2026–27.

**Ask these 5 questions first:**
1. What is the task, and what does "done" look like (a summary, a ticket, an action)?
2. Can agents only read, or also act (restart a service, refund a customer)?
3. Which systems must they reach (logs, tickets, runbooks, CRM)?
4. Time and cost budget per task?
5. Who approves risky actions?

**Numbers (say the maths):** 2,000 incidents/day. Each run ≈ 8 LLM calls × 4K tokens in + 500 out. At an assumed $3 / $15 per 1M tokens, one call ≈ $0.012 + $0.0075 ≈ $0.02, so one run ≈ $0.16 and 2,000 runs ≈ $320/day. Time budget: under 2 minutes per triage.

```mermaid
flowchart TD
  T["Incident trigger"] --> S["Supervisor agent - plans and routes"]
  S --> A1["Log search agent"]
  S --> A2["Runbook RAG agent"]
  S --> A3["Ticket agent"]
  A1 --> S
  A2 --> S
  S --> H["Human approval for actions"]
  S --> O["Traces, budgets, evals"]
```

*What to notice:* only the supervisor talks to the human gate. Specialist agents have narrow tools.

**The hard parts and the standard answers:**
1. **Control.** Set step, token, time and money budgets per run. Detect loops (same tool, same arguments, three times) and stop. In simple words: every agent has a fuel tank.
2. **Correctness.** Tool inputs and outputs use `zod` schemas, so bad calls fail fast with a clear error. Evaluate whole trajectories (the steps taken), not only the final text.
3. **Safety.** Least-privilege tools per agent. Read tools are free; write tools need human approval (HITL — human in the loop). Log text from production is treated as untrusted input, because it can contain prompt injection.

**Data model in brief:** a run state object (LangGraph.js state) with `messages`, `findings[]`, `budget`, `step`, saved by a checkpointer after each node so a run can resume.

**Follow-ups they will likely ask next:**
- *"Why not one agent with all tools?"* One agent with 30 tools picks the wrong tool more often and its prompt grows huge. Split only when tasks need different tools or skills; otherwise one agent is simpler and cheaper.
- *"An agent is stuck in a loop."* The step budget and loop detector stop it, save the state, and hand the case to a human with the trace so far.
- *"How do you evaluate it?"* Keep a set of past incidents with known root causes. Measure root-cause accuracy, tool-call accuracy, steps, cost and time per run, and run it on every prompt change.
- *"How do agents get tools?"* Expose tools through MCP (Model Context Protocol) servers, so the same tool works for many agents with its own auth. Cross-team agents can talk through A2A (agent-to-agent protocol).
- *"What if the LLM provider is down?"* The LLM gateway fails over to a second model. If both fail, the system falls back to a plain alert with links, so on-call is never blocked.

**Common mistakes:**
- *Many agents for a simple task.* More agents means more cost, latency and failure points. Start with one; split for a reason.
- *Giving agents write access by default.* One bad step could restart production. Write actions need approval and an audit log.

> **Say it in 2 minutes:** "An incident triggers a supervisor agent built as a LangGraph.js state graph. It routes to narrow specialists — a log search agent, a runbook RAG agent, a ticket agent — each with least-privilege tools exposed through MCP and zod-validated inputs. Every run has step, token, time and money budgets plus loop detection, and state is checkpointed after each node so it can resume. Read actions are automatic; any write action goes to a human approval gate. Logs are treated as untrusted text. I prove it works with an eval set of past incidents — root-cause accuracy, tool accuracy, cost per run — and OpenTelemetry traces per step. At 2,000 incidents a day that's about $320 a day in tokens. This is close to what I built in ADEPT at Alkami."

## Q8. Design a URL shortener like bit.ly.
`★★★ Must-know` · `Asked ~55/100 (est.)` · `India: Service · Mid-product · GCC` · `Also: Dubai · EU · US`

**Full design:** [URL shortener and analytics blueprint](../staff-architect-forge/05-month4-staff-system-design/07-url-shortener-and-analytics-pipeline.md).

**What the interviewer is testing:** it looks easy, so it is used as a warm-up. Senior interviewers then push on three things: code collisions, analytics at scale, and cache eviction. Your depth there is the real test.

**Ask these 5 questions first:**
1. How many new links per month, and how many clicks?
2. Custom aliases allowed? Expiry?
3. Do we need click analytics (country, device, time)?
4. Can a link be edited or deleted after creation?
5. Any abuse rules (malware, phishing links)?

**Numbers (say the maths):** 100M new links/month ÷ (30 × 10⁵ s) ≈ 40 writes/s. Read:write ≈ 100:1, so ≈ 4K redirects/s average, ~20K peak. Storage: 1.2B links/year × 500 B ≈ 600 GB/year, ≈ 3 TB in 5 years. Code length: 62⁷ ≈ 3.5 trillion codes with 7 Base62 characters (a–z, A–Z, 0–9). That is more than enough.

```mermaid
flowchart LR
  U["User click"] --> G["Redirect service"]
  G --> R["Redis - hot codes"]
  G --> DB["DB - code to URL"]
  G --> K["Kafka - click events"]
  K --> CH["ClickHouse - analytics"]
```

*What to notice:* the click is counted asynchronously. The redirect never waits for analytics.

**The hard parts and the standard answers:**
1. **Unique codes without collisions.** Hashing the URL (MD5 then cut to 7 chars) can collide, so you must check and retry. The standard answer: a counter-based ID. Each server takes a range of 1,000 IDs from a central counter and Base62-encodes them. No collision, no DB check. Add a shuffle if codes must not be guessable.
2. **Fast redirects.** Cache hot codes in Redis with LRU (least recently used) eviction. A small share of links gets most clicks, so a cache of the top 20% serves most traffic.
3. **Analytics at scale.** Each redirect sends an event to Kafka. A consumer batch-writes to ClickHouse. Never run `UPDATE links SET clicks = clicks + 1` per click.

**Data model in brief:** `links(code PK, long_url, owner_id, created_at, expires_at)`. Analytics: `clicks(code, ts, country, device)` in ClickHouse.

**Follow-ups they will likely ask next:**
- *"301 or 302?"* A 301 (permanent) lets browsers cache the redirect, so you lose click counts and cannot change the target. Use 302 (temporary) when analytics or editing matter.
- *"Two users shorten the same URL — same code?"* Usually no. Each user gets their own code, because each owner wants their own analytics. Dedupe only if the product asks.
- *"Custom alias is taken?"* The unique constraint on `code` fails, and we return 409 Conflict with suggestions.
- *"Which cache eviction policy?"* LRU is a good default. LFU (least frequently used) is better when a few links stay popular for a long time. Redis supports both.
- *"How do you stop malware links?"* Check new URLs against a safe-browsing list on creation and re-scan popular links later. Rate-limit link creation per user.
- *"How do expired links get removed?"* Check `expires_at` on redirect and return 410 Gone. A background job deletes expired rows in batches.

**Common mistakes:**
- *Random codes with no collision plan.* At billions of links, collisions are certain. Have a plan.
- *Counting clicks in the main table.* One hot link creates a hot row and slows every redirect.

> **Say it in 2 minutes:** "It's read-heavy — about 40 writes and 4K redirects per second, 100 to 1. For codes I use a counter: each app server leases a range of IDs and Base62-encodes them to 7 characters, which gives 3.5 trillion codes with zero collisions and no database check. Links live in a key-value table; hot codes sit in Redis with LRU. I use 302 so I can count clicks and change targets. Each redirect publishes a click event to Kafka; a consumer batch-writes into ClickHouse, so analytics never slows a redirect. Custom aliases rely on the unique key and return 409 if taken. Expiry returns 410, and new URLs are checked against a malware list."

## Q9. Design an agentic loan or KYC onboarding system for a bank.
`★★★ Must-know` · `Asked ~55/100 (est.)` · `India: AI-consult · GCC (BFSI) · Service` · `Also: Dubai · EU` · `Trend: rising → HOT 2027`

**Full design:** [Agentic loan and KYC automation blueprint](../staff-architect-forge/05-month4-staff-system-design/11-agentic-loan-kyc-automation-bfsi.md). Regulation and leadership angle: [Agentic AI in BFSI](../staff-architect-forge/04-month3-theory-and-applied-ai/07-agentic-ai-bfsi-and-leadership.md).

**What the interviewer is testing:** can you use AI in a regulated flow without giving it the final say? They look for decision rights, human review, audit trail, PII (personal data) protection and explainability.

**Ask these 5 questions first:**
1. Which loan type and which steps: document check, KYC, income check, credit decision?
2. Who makes the final credit decision: a rule engine, a credit officer, or the model?
3. Which documents (PAN, Aadhaar via approved APIs, salary slips, bank statements)?
4. Volume per day, and the turnaround time the business wants?
5. Which regulations apply (RBI guidelines, DPDP Act, and for Dubai the UAE PDPL)?

**Numbers (say the maths):** 20K applications/day ≈ 0.25/s — low QPS. The cost is per application: maybe 5 documents × 1 extraction call + 3 reasoning calls ≈ 8 LLM calls. At ~$0.02 each that is ~$0.16 per application, ~$3.2K/day. Compare that with the manual cost per application; that is the business case.

```mermaid
flowchart LR
  A["Applicant uploads"] --> X["Extraction agent - OCR and fields"]
  X --> V["Verification tools - KYC APIs"]
  V --> R["Rules engine - policy checks"]
  R --> H["Credit officer review"]
  H --> D["Decision and audit log"]
```

*What to notice:* the agent prepares and checks. The rules engine and a human decide.

**The hard parts and the standard answers:**
1. **Decision rights.** The agent extracts, cross-checks and writes a summary with evidence. Approval comes from the policy rules engine plus a human for edge cases. In simple words: AI prepares the file, people and rules decide.
2. **PII and residency.** Mask PII before it goes to the LLM where possible, use a model hosted in an allowed region, and keep raw documents encrypted in-country.
3. **Audit and explainability.** Store every input, tool call, model version and output per application. A regulator or customer can ask "why was I rejected?" and you must answer.

**Data model in brief:** `applications(id, status, applicant_ref)` · `evidence(app_id, field, value, source_doc, confidence)` · `audit_events(app_id, actor, action, model_version, ts)`.

**Follow-ups they will likely ask next:**
- *"The agent read the wrong income from a salary slip."* Each extracted field has a confidence score and a source. Low confidence or mismatch with the bank statement sends the case to a human.
- *"How do you prove the system is fair?"* Track approval rates by segment, run bias checks on the rules and model outputs, and review them with risk and compliance every month.
- *"The model provider changes the model version."* Pin model versions, run the eval set before any upgrade, and record the version in the audit log.
- *"How do you detect forged documents?"* Use tamper checks and metadata checks, verify with source APIs (for example, a KYC registry), and flag mismatches for manual review.
- *"LLM is down?"* Applications queue and fall back to the manual process. The loan journey must never depend on one AI provider.

**Common mistakes:**
- *Letting the LLM approve loans.* Regulators expect explainable, accountable decisions. Keep the credit decision in rules and human hands.
- *Sending raw Aadhaar or PAN data to an external LLM.* That breaks data rules. Mask, tokenise, or use an in-region model.

> **Say it in 2 minutes:** "I treat the agent as a smart assistant, not the decision-maker. An extraction agent reads uploaded documents and pulls fields with confidence scores. Verification tools call approved KYC and bank-statement APIs, and the agent cross-checks the values. A policy rules engine applies credit rules, and a credit officer reviews edge cases and low-confidence fields. Every step — input, tool call, model version and output — goes into an audit log, so we can explain any decision. PII is masked before LLM calls and data stays in-region under RBI and DPDP rules. At 20K applications a day, QPS is tiny; the real metric is cost and turnaround per application, which is the business case."

## Q10. Design a chat app like WhatsApp.
`★★★ Must-know` · `Asked ~50/100 (est.)` · `India: Mid-product · GCC · Service` · `Also: Dubai · EU · US`

**What the interviewer is testing:** this is the classic **real-time** question. They check four things. Can you keep millions of open connections? Can you route a message to the right server? Can you keep messages in order with no loss and no duplicates? Can you deliver to users who are offline? Group chat and "online / last seen" are the usual deep dives.

**Step 1 — Ask these 5 questions first:**
1. One-to-one only, or groups too? What is the biggest group size?
2. Which features: sent / delivered / read ticks, online status, media, voice notes?
3. Is end-to-end encryption needed? (It changes what the server can see and search.)
4. Do users have many devices (phone plus web) that must stay in sync?
5. How long do we keep messages on the server: until delivered, or forever?

**Step 2 — Numbers (say the maths out loud):**
- **Messages:** 100M daily users × 40 messages each = 4B messages/day. 4B ÷ 10⁵ s ≈ **40K messages/s** average, about **120K/s** at the evening peak.
- **Storage:** about 200 bytes per text message with metadata. 4B × 200 B = 800 GB/day ≈ 290 TB/year, ≈ 900 TB with 3 copies. So we need a database built for huge write volume, not one Postgres.
- **Connections:** say 30M users are online at the peak. If one Node.js gateway pod holds about 50K WebSocket connections, we need about 600 gateway pods.
- **Media:** photos and videos do not go through chat servers. They go to object storage, and only a link travels in the message.

In simple words: the hard numbers are open connections and write volume, not reads.

**Step 3 — Core architecture:**

```mermaid
flowchart TD
  C["Mobile and web clients"] --> LB["Load balancer - sticky by connection"]
  LB --> G["WebSocket gateways - hold connections"]
  G --> CS["Chat service - sequence and save"]
  CS --> DB["Message store - Cassandra or ScyllaDB"]
  G --> REG["Session registry - Redis, user to gateway"]
  CS --> BUS["Pub sub bus between gateways"]
  BUS --> G
  CS --> PUSH["Push service - FCM and APNs"]
  C --> MEDIA["Media upload - S3 and CDN"]
  CS --> GRP["Group service - members"]
```

*What to notice:* gateways only hold connections. The chat service owns ordering and storage. The registry tells us which gateway each online user is on.

**Write path — sending a message:**

```mermaid
sequenceDiagram
  participant A as Sender phone
  participant G1 as Gateway 1
  participant CS as Chat service
  participant DB as Message store
  participant REG as Registry
  participant G2 as Gateway 2
  participant B as Receiver phone
  A->>G1: 1 send text with clientMsgId
  G1->>CS: 2 forward
  CS->>DB: 3 assign seq 1041 and save
  CS-->>A: 4 ack sent - one tick
  CS->>REG: 5 where is B
  CS->>G2: 6 route via pub sub
  G2->>B: 7 deliver
  B-->>CS: 8 ack received
  CS-->>A: 9 delivered - two ticks
```

1. The phone sends the text with a `clientMsgId` (a random ID made on the phone). If it retries, the server sees the same ID and does not save twice.
2. Gateway 1 forwards the message to the chat service.
3. The chat service gives the message the next sequence number for this chat (1041) and saves it. Saving happens **before** any ack.
4. The sender gets the "sent" tick. The message is now safe even if every gateway restarts.
5. The chat service asks the registry which gateway B is connected to.
6. It publishes the message on the bus for Gateway 2.
7. Gateway 2 pushes it to B over the open WebSocket.
8. B's phone acks.
9. The sender sees two ticks. Read receipts work the same way when B opens the chat.

**Read path — user comes back online:**

```mermaid
sequenceDiagram
  participant B as Receiver phone
  participant PUSH as Push service
  participant G2 as Gateway
  participant CS as Chat service
  participant DB as Message store
  PUSH->>B: 1 push notification while offline
  B->>G2: 2 open WebSocket with last seq per chat
  G2->>CS: 3 sync request
  CS->>DB: 4 read messages after seq 1040
  DB-->>CS: 5 messages 1041 to 1055
  CS-->>B: 6 deliver in order
  B-->>CS: 7 ack up to 1055
```

1. While B is offline, the push service sends a notification through FCM (Android) or APNs (Apple).
2. B's app opens a WebSocket and sends the last sequence number it has for each chat.
3. The gateway passes the sync request to the chat service.
4. The chat service reads messages after that number.
5. The store returns them in sequence order.
6. The phone receives them in order and shows them.
7. The phone acks the highest sequence. The server moves B's cursor forward.

**Step 4 — The hard parts and the standard answers:**
1. **Routing between gateways.** User A is on gateway 1 and user B is on gateway 600. Standard answer: a session registry in Redis (`userId → gatewayId`, with a TTL refreshed by heartbeats) plus a pub/sub bus. Each gateway subscribes to its own channel. *In simple words:* look up B's address, then post the message to that gateway's letterbox.
2. **Order, no loss, no duplicates.** Clocks on phones are wrong, so never sort by the phone's time. The chat service gives a per-chat sequence number. The client's `clientMsgId` makes retries safe. Ack only after the message is saved. *In simple words:* the server numbers the messages; the phone's ID stops double saving.
3. **Offline and many devices.** Store a cursor per device per chat (`last delivered seq`). On reconnect, each device syncs from its own cursor. Push notifications only wake the app; the real data comes from sync.
4. **Group fan-out.** For a group of 50, the chat service sends the message to each online member's gateway (fan-out on write). For very large groups or channels (10K+), members' gateways subscribe to the group channel, and offline members pull on sync (fan-out on read). This stops one message from becoming 100K writes.

**Data model in brief:**

| Table | Partition key | Main columns | Why this shape |
|---|---|---|---|
| `messages` | `(chat_id, month_bucket)` | `seq`, `sender_id`, `body_or_cipher`, `media_url`, `client_msg_id` | All messages of a chat sit together, sorted by `seq` |
| `chat_members` | `chat_id` | `user_id`, `role`, `joined_seq` | Who gets the message |
| `user_chats` | `user_id` | `chat_id`, `last_seq`, `unread` | Chat list screen |
| `device_cursor` | `(user_id, device_id)` | `chat_id`, `delivered_seq`, `read_seq` | Sync for each device |

How to read this table: the partition key decides where data lives. Putting `chat_id` first keeps a chat's messages on one node, already sorted by sequence, so "give me messages after 1040" is one fast range read. The month bucket stops a very old, busy group from growing one giant partition. The key takeaway: design tables around the two queries you need (send and sync).

**Follow-up questions they will likely ask next:**
- *"How do you show online and last seen?"* Each connected client sends a heartbeat every ~30 s, which refreshes a Redis key with a TTL. If the key expires, the user is offline and `last_seen` is saved. We only send presence to people who have the chat open, not to all contacts, because presence updates would otherwise be more traffic than messages.
- *"A gateway pod crashes. Are messages lost?"* No. Messages are saved before the "sent" ack. The 50K clients on that pod reconnect (with random backoff, so they do not all hit at once) to other pods and sync from their last sequence.
- *"How does end-to-end encryption change the design?"* The phones encrypt with keys the server never sees (WhatsApp uses the Signal protocol). The server stores and routes only ciphertext. So server-side search and content moderation are not possible; search happens on the phone.
- *"How are photos sent?"* The phone uploads the photo to object storage using a pre-signed URL (a short-lived upload link). The message carries only the media link, a small thumbnail and the encryption key. The CDN serves downloads.
- *"Read receipts in a group of 200?"* Each member's read sequence is stored in their cursor. The sender sees "read by all" when every member's `read_seq` passes the message. We compute it on request, not on every read.
- *"Delete for everyone?"* We send a special "delete" event with the message ID. Clients hide the message, and the server replaces the body with a tombstone (a marker that says "deleted").
- *"Why WebSocket and not HTTP polling?"* Polling every 2 s from 30M users is 15M requests/s, mostly empty. WebSocket keeps one open connection and pushes only when there is a message. Long polling is a fallback for networks that block WebSockets.

**Common mistakes:**
- *Sorting by the phone's timestamp.* Phone clocks drift and users change them. Messages appear out of order. Use a server sequence per chat.
- *Acking before saving.* If the server crashes after the ack, the message is lost but the sender sees a tick. Always save first.
- *One Postgres table for all messages.* At 40K writes/s and 290 TB/year, one primary cannot keep up. Use a wide-column store partitioned by chat.
- *Sending photos through the chat servers.* That wastes gateway bandwidth and memory. Upload media directly to object storage.

**Product & business lens:**
- **Product feature:** the ticks (sent, delivered, read) are a trust feature. Users in India use WhatsApp for business, payments and family, so "delivered" must mean delivered.
- **Business result:** reliable delivery drives daily active users and retention. Fast sync after reconnect matters on patchy mobile networks.
- **Cost of getting it wrong:** a lost or duplicated message, especially an order or payment message, breaks trust instantly. Presence done badly can cost more servers than messaging itself.

> **Say it in 2 minutes:** "Chat is a real-time problem, so clients keep a WebSocket to a gateway layer. At 30M online users and about 50K connections per pod, that's around 600 gateway pods. A Redis registry maps each user to their gateway, and gateways talk through pub/sub. When A sends a message with a client message ID, the chat service gives it the next per-chat sequence number, saves it in Cassandra partitioned by chat, and only then acks — that's one tick. It looks up B's gateway and delivers; B's ack gives two ticks. If B is offline, a push notification wakes the app, and the app syncs from its last sequence per chat, per device. Small groups fan out on write, very large groups fan out on read. Media goes straight to S3 with a pre-signed URL; only the link travels. At 40K messages a second average and about 900 TB a year with replicas, a wide-column store is the right fit."

## Q11. Design an LLM gateway for all teams in the company.
`★★★ Must-know` · `Asked ~45/100 (est.)` · `India: AI-consult · GCC · Mid-product` · `Also: Dubai · EU · US` · `Trend: rising → HOT 2027`

**What the interviewer is testing:** an LLM gateway is one API that sits between every team's app and many model providers (Anthropic, OpenAI, AWS Bedrock, Azure OpenAI and others). The interviewer checks if you can handle routing, fallback, **token-based** budgets, PII protection, streaming and per-team cost. It is the AI version of the API gateway question.

**Step 1 — Ask these 5 questions first:**
1. Which providers and models must we support, and which are approved for which data?
2. Who are the users: internal teams, or external tenants who pay?
3. Do we need budgets per team, per user or per API key? What happens at 100%: block or downgrade?
4. Must responses stream token by token?
5. Data rules: can prompts with customer PII leave the country? Do we need audit logs?

**Step 2 — Numbers (say the maths out loud):**
- **Traffic:** 1M LLM calls/day ÷ 10⁵ ≈ **10 calls/s** average, about **50/s** at peak. This is low QPS. Servers are not the problem.
- **Open streams (Little's law):** 50 calls/s × ~6 s per streamed answer ≈ **300 open streams**. A few Node.js pods handle this easily.
- **Cost per call** (assumed $3 input / $15 output per 1M tokens, *as of Dec 2026*): 3,000 input tokens × $3/1M = $0.009, plus 500 output × $15/1M = $0.0075. Total ≈ **$0.0165**. 1M calls/day ≈ **$16.5K/day**, about ₹14.5 lakh/day at an assumed ₹88/$.
- **Saving with routing:** send 60% of calls (easy ones) to a small model at an assumed $0.25 / $1.25 per 1M tokens. That call costs $0.00075 + $0.000625 ≈ $0.0014. Blended cost = 0.4 × 0.0165 + 0.6 × 0.0014 ≈ **$0.0074**, about 55% less.
- **Metering data:** 1M usage events × ~500 bytes ≈ 500 MB/day. Small.

In simple words: the gateway's real job is controlling money and risk, not handling huge traffic.

**Step 3 — Core architecture:**

```mermaid
flowchart TD
  APP["Team apps and agents"] --> API["Gateway API - one schema, API keys"]
  API --> POL["Policy and router - model per task and tenant"]
  POL --> BUD["Budget check - Redis token buckets"]
  POL --> PII["PII redaction and guardrails"]
  PII --> CACHE["Response cache"]
  PII --> AD["Provider adapters with circuit breakers"]
  AD --> P1["Anthropic"]
  AD --> P2["OpenAI or Azure"]
  AD --> P3["AWS Bedrock"]
  AD --> MET["Usage events - Kafka"]
  MET --> CH["ClickHouse - cost dashboards"]
```

*What to notice:* every call passes budget and PII checks before it leaves the company. Every call also leaves a usage event, so cost is always visible per team.

**Write path — one LLM call with fallback:**

```mermaid
sequenceDiagram
  participant App as Team app
  participant GW as Gateway
  participant R as Redis budgets
  participant P1 as Primary provider
  participant P2 as Fallback provider
  participant K as Kafka usage
  App->>GW: 1 chat request with API key and task tier
  GW->>R: 2 reserve estimated 3500 tokens
  GW->>P1: 3 call primary model
  P1-->>GW: 4 error 529 overloaded
  GW->>P2: 5 retry on fallback before any token sent
  P2-->>App: 6 stream tokens through gateway
  GW->>R: 7 settle real token count
  GW->>K: 8 usage event with cost and latency
```

1. The app sends one standard request with its API key and a task tier (for example "simple" or "reasoning").
2. The gateway reserves the *estimated* tokens from the team's budget in Redis. If the budget is empty, it blocks or downgrades here.
3. The router calls the primary model for that tier.
4. The primary returns an overload error.
5. Because no token has reached the app yet, the gateway safely retries on the fallback provider. The circuit breaker counts the failure.
6. Tokens stream back to the app through the gateway as server-sent events.
7. When the stream ends, the gateway corrects the budget with the real token count.
8. It sends a usage event (team, model, tokens, cost, latency) to Kafka, asynchronously.

**Read path — cost dashboard and budget alerts:**

```mermaid
sequenceDiagram
  participant K as Kafka usage
  participant C as Metering consumer
  participant CH as ClickHouse
  participant D as Cost dashboard
  participant AL as Alert service
  K->>C: 1 usage events in batches
  C->>CH: 2 batch insert 10K rows
  D->>CH: 3 cost per team this month
  CH-->>D: 4 totals by team and model
  C->>AL: 5 team crossed 80 percent of budget
```

1. A consumer reads usage events in batches.
2. It inserts them into ClickHouse in big batches (fast and cheap).
3. The finance or platform dashboard asks for cost per team, per model, per day.
4. ClickHouse returns totals in milliseconds, even over months of data.
5. When a team crosses 80% of its monthly budget, an alert goes to the team owner.

**Step 4 — The hard parts and the standard answers:**
1. **Reliability and fallback.** Wrap each provider in a circuit breaker. Retry on 429 / 5xx with jitter, but **only before the first token is sent** — you cannot switch model in the middle of a stream without the user seeing two different answers. *In simple words:* fail over early, never mid-sentence.
2. **Budgets by tokens, not requests.** One call can cost 100 times another. Reserve an estimate before the call, then settle the real usage after. Use one Redis Lua script per check so many gateway pods stay correct.
3. **PII and data rules.** Redact or tokenise PII (names, phone numbers, PAN, account numbers) before calls to external providers. Tag each tenant with a data class and allow only approved providers and regions for that class. Log prompts in a masked form only.
4. **Different models, different behaviour.** Keep prompts per model family, return one response shape to apps, and run the same eval set on primary and fallback in CI.

**Data model in brief:**

| Store | Key | What it holds | Why |
|---|---|---|---|
| Postgres `api_keys` | `key_hash` | team, tenant, data class, allowed tiers | Who is calling and what they may use |
| Postgres `routes` | `(tier, data_class)` | primary model, fallback model, max tokens | Routing rules, changed without deploys |
| Redis | `budget:{team}:{month}` | remaining tokens or money | Fast atomic checks |
| ClickHouse `usage` | `(team, day)` | model, tokens in/out, cost, latency, status | Cost dashboards and chargeback |

How to read this table: Postgres holds slow-changing rules, Redis holds fast-changing counters, ClickHouse holds history for analysis. The key takeaway: each store does one job it is good at.

**Follow-up questions they will likely ask next:**
- *"Why not let each team call providers directly?"* Then every team rebuilds keys, retries, PII masking and cost tracking, and nobody sees the total bill. A gateway gives one place for security, budgets and provider changes. Teams also get fallback for free.
- *"Should you cache LLM responses?"* An exact-match cache (same prompt, same model, same parameters) is safe and useful for repeated questions. A semantic cache (similar question) can return a wrong answer for a slightly different question, so use it only for FAQ-style apps, with a high similarity threshold, and never across tenants.
- *"How much latency does the gateway add?"* Aim for under 10–30 ms of overhead. Keep budget checks in Redis, routing rules in memory, and usage logging async. Compared with 1–2 s time to first token, this is small.
- *"How do you stream through the gateway?"* Pass the provider's stream straight through as server-sent events, using Node.js streams with back-pressure. Count tokens as they pass, so you can stop a call that goes over its max tokens.
- *"Build or buy?"* Open-source and commercial gateways exist (for example LiteLLM, Portkey, Kong's AI gateway, and cloud provider gateways) *(as of Dec 2026)*. I would start with one and add the company's own policy and PII layer, because those rules are specific to the business.
- *"How do you handle Dubai or EU tenants?"* Run a gateway in each region, with routes that allow only in-region model endpoints for those tenants' data class. Usage data stays in-region too.
- *"How do you roll out a new model?"* Add it as a route for a small percentage of traffic (canary), compare eval scores, cost and latency, then shift traffic step by step.

**Common mistakes:**
- *Rate limiting by request count.* A 100K-token request and a 100-token request are not equal. Limit by tokens or money.
- *Retrying after streaming started.* The user sees half an answer and then a different full answer. Retry only before the first token.
- *Logging full prompts with PII.* Logs become a data leak. Mask before logging and set short retention.
- *No per-team cost view.* The monthly bill arrives and nobody knows who spent it. Tag every call with team and feature.

**Product & business lens:**
- **Product feature:** every AI feature in the company (support bot, RAG search, agents) runs through it, so it is a platform product with internal customers.
- **Business result:** model routing and caching can cut LLM spend by around half in the worked numbers above, and per-team chargeback makes teams careful.
- **Cost of getting it wrong:** one runaway agent loop without a budget can burn a month's money in a night. A PII leak to an unapproved provider is a regulatory problem.

> **Say it in 2 minutes:** "The LLM gateway gives every team one API and one schema in front of all providers. Each call carries an API key and a task tier. The router picks a model from rules per tier and data class, the budget check reserves estimated tokens in Redis with a Lua script, and PII is masked before anything leaves the company. Provider adapters have circuit breakers; on 429 or 5xx we fail over to a second provider, but only before the first token is streamed. Tokens stream back as SSE, the budget is settled with real usage, and a usage event goes to Kafka and ClickHouse for per-team cost. Traffic is small — 50 calls a second, about 300 open streams — but cost is big: about $16.5K a day at 1M calls, and routing 60% of easy calls to a small model cuts that by about half. Quality is protected by running the same eval set on every model route."

## Q12. Design a distributed cache like Redis or Memcached.
`★★★ Must-know` · `Asked ~45/100 (est.)` · `India: Mid-product · GCC · Service` · `Also: EU · US`

**What the interviewer is testing:** they want to see that you understand caching from the inside: how keys are spread over nodes, what happens when a node is added or dies, how memory is freed (eviction), and how the cache stays correct when the database changes. This is a common warm-up that turns into a deep dive on **cache eviction** and **hot keys**. Many interviewers also ask you to code an LRU cache.

**Step 1 — Ask these 5 questions first:**
1. Are we designing the cache *system* itself, or adding a cache in front of our database?
2. How much data and how many reads per second?
3. How stale can data be: 1 second, 1 minute?
4. Is it okay to lose cached data on a crash, or do we need persistence?
5. One region or many?

**Step 2 — Numbers (say the maths out loud):**
- **Data:** 100M keys × 1 KB average value = 100 GB. With memory overhead (pointers, fragmentation) say ~1.5x = **150 GB**.
- **Shards:** if each node has 32 GB usable for data, we need 150 ÷ 32 ≈ 5, so take **6 primary shards** for headroom.
- **Reads:** 1M reads/s. One node serves roughly 100K simple ops/s. With 6 primaries + 6 replicas serving reads, that is 12 nodes ≈ 83K ops/s each. Tight, so add a few more shards before a big sale.
- **Network:** 1M reads/s × 1 KB = 1 GB/s across the cluster. Spread over 12 nodes it is fine, but one hot key can push one node's network card to its limit.

**Step 3 — Core architecture:**

```mermaid
flowchart TD
  APP["App servers with cache client"] --> RING["Client hashing - key to shard"]
  RING --> S1["Shard 1 primary"]
  RING --> S2["Shard 2 primary"]
  RING --> S3["Shard N primary"]
  S1 --> R1["Shard 1 replica"]
  S2 --> R2["Shard 2 replica"]
  CFG["Cluster config - who owns which slots"] --> RING
  APP --> DB["Database - source of truth"]
```

*What to notice:* the client decides which shard holds a key. Each shard has a replica that can take over. The database is still the source of truth.

**Write path — data changes (cache-aside with delete):**

```mermaid
sequenceDiagram
  participant App as App server
  participant DB as Database
  participant CL as Cache client
  participant P as Shard primary
  participant R as Shard replica
  App->>DB: 1 update product 42 price
  DB-->>App: 2 committed
  App->>CL: 3 delete key product 42
  CL->>P: 4 DEL on owning shard
  P->>R: 5 replicate delete async
```

1. The app updates the database first. The database is the truth.
2. The update is committed.
3. The app asks the cache client to delete the key (not to update it).
4. The client hashes the key and sends `DEL` to the owning shard.
5. The primary copies the delete to its replica in the background.

Why delete and not update? If two updates race, "update cache" can leave the older value in the cache. A delete makes the next read load the fresh value.

**Read path — hit or miss:**

```mermaid
sequenceDiagram
  participant App as App server
  participant CL as Cache client
  participant S as Owning shard
  participant DB as Database
  App->>CL: 1 get product 42
  CL->>S: 2 GET on shard 3
  S-->>CL: 3 miss
  CL->>DB: 4 load from database
  DB-->>CL: 5 row
  CL->>S: 6 SET with TTL 300 s
  CL-->>App: 7 return value
```

1. The app asks for product 42.
2. The client hashes the key to shard 3 and sends `GET`.
3. It is a miss (not in cache).
4. The client (or app) loads it from the database.
5. The database returns the row.
6. The value is saved with a TTL of 300 seconds, so even a missed delete heals itself in 5 minutes.
7. The app gets the value. The next 1,000 reads are hits.

**Step 4 — The hard parts and the standard answers:**
1. **Spreading keys over nodes.** `hash(key) % N` moves almost every key when N changes, so the whole cache goes cold. Standard answer: **consistent hashing** — place nodes on a ring (with many virtual nodes each), and a key belongs to the next node clockwise. Adding a node moves only about 1/N of keys. Redis Cluster uses a similar idea with 16,384 fixed hash slots. *In simple words:* adding a node should disturb only a small slice of keys.
2. **Eviction (freeing memory).** When memory is full, something must go. **LRU** (least recently used) removes what nobody touched for the longest time — a good default. **LFU** (least frequently used) keeps long-term popular keys — better for catalogues. TTL removes data after a fixed time. Redis implements approximate LRU/LFU by sampling a few keys, which saves memory.
3. **Hot keys and stampede.** One key (the iPhone sale page) can get 200K reads/s and melt one shard. Answers: a small in-process cache (1–5 s) on each app server, or copies of the key (`key#1`…`key#8`) on different shards. A **stampede** is when a hot key expires and 10K requests hit the database at once. Answers: single-flight (only one request reloads, others wait), a short lock on miss, or refreshing early before expiry.
4. **Correctness.** Cache-aside with delete-on-write plus a TTL is the standard. For stricter cases, version the key (`product:42:v7`) so old values are never read.

**Code walkthrough — the LRU cache interviewers ask you to code:**

```js
// LRU cache: O(1) get and put using Map's insertion order
class LRUCache {
  constructor(capacity) {
    this.capacity = capacity;
    this.map = new Map(); // oldest entry first, newest last
  }

  get(key) {
    if (!this.map.has(key)) return -1;
    const value = this.map.get(key);
    this.map.delete(key); // move to the newest position
    this.map.set(key, value);
    return value;
  }

  put(key, value) {
    if (this.map.has(key)) this.map.delete(key);
    this.map.set(key, value);
    if (this.map.size > this.capacity) {
      const oldestKey = this.map.keys().next().value;
      this.map.delete(oldestKey); // evict least recently used
    }
  }
}
```

**What this code does, line by line:**
1. A JavaScript `Map` remembers the order in which keys were inserted. We use that order as "oldest to newest".
2. `constructor` stores the capacity and an empty map.
3. `get` returns -1 if the key is missing (the common interview signature).
4. If found, we delete and re-insert the key. That moves it to the "newest" end, because it was just used.
5. `put` first removes the key if it exists, so the new insert goes to the newest end.
6. After inserting, if the map is over capacity, `this.map.keys().next().value` gives the first (oldest) key.
7. We delete that oldest key. That is the LRU eviction.
8. Every operation is O(1). In Java or C++ you would build the same thing with a hash map plus a doubly linked list.

**Data model in brief:**

| Part | What it stores | Why |
|---|---|---|
| Hash table per shard | key → value, TTL, last access, frequency | O(1) lookups |
| Eviction data | LRU clock or LFU counter per key | Pick what to remove |
| Slot map | slot (0–16383) → shard | Client knows where to send each key |
| Replication log | recent writes | Replica catches up after a short break |

How to read this table: the first two rows live inside each node; the slot map is shared cluster knowledge; the log keeps replicas close to the primary. The takeaway: a cache node is just a very fast hash table plus a rule for what to forget.

**Follow-up questions they will likely ask next:**
- *"A cache node dies. What happens?"* Its replica is promoted to primary within seconds. Writes made in the last moment before the crash may be lost, because replication is async. That is acceptable because the database still has the truth.
- *"Cache-aside vs write-through vs write-back?"* Cache-aside: the app loads on miss and deletes on write — simple and the most common. Write-through: every write goes to cache and DB together — always warm, but slower writes. Write-back: write to cache, flush to DB later — fastest, but you can lose data on a crash, so avoid it for money.
- *"Redis or Memcached?"* Memcached is a simple, multi-threaded key-value cache. Redis adds data structures (sorted sets, hashes, streams), Lua scripts, persistence and replication. For most designs Redis is the default because one tool covers cache, counters and locks.
- *"The whole cache restarts cold during a sale."* The database gets all the traffic and may fall over. Warm the cache before opening traffic (load the top 10K keys), and use rate limiting so traffic ramps up slowly.
- *"How do you know the cache is healthy?"* Watch hit ratio (aim above ~90% for hot data), p99 latency, evictions per second, memory use and the busiest keys per shard.
- *"Multi-region?"* Keep a separate cache per region and invalidate through events (each region deletes its own key when it sees the change). Do not make cross-region cache calls; they are slower than the local database.

**Common mistakes:**
- *Modulo hashing.* Adding one node reshuffles almost all keys and the database is flooded. Use consistent hashing or hash slots.
- *No TTL.* A missed delete stays wrong forever. Always set a TTL as a safety net.
- *Treating the cache as the database.* Caches evict and crash. Anything you cannot lose must be in the database.
- *Ignoring hot keys.* Average load looks fine while one shard is at 100%. Monitor per-key and per-shard load.

**Product & business lens:**
- **Product feature:** product pages, prices, user sessions and feeds are all served from cache in Indian e-commerce and fintech apps.
- **Business result:** a cache cuts p95 latency from tens of milliseconds to about 1 ms and lets a much smaller database handle peak traffic. That is real money saved on sale days.
- **Cost of getting it wrong:** stale prices on a sale page cause wrong orders and refunds. A cold cache on sale day can take the database down.

> **Say it in 2 minutes:** "For 100 GB of hot data and 1M reads per second, I'd run about 6 primary shards with a replica each — roughly 150 GB with overhead and around 80K ops per second per node. Keys map to shards with consistent hashing or Redis Cluster's 16,384 slots, so adding a node moves only a small slice. Apps use cache-aside: read the cache, on a miss load from the database and set with a TTL; on a write, update the database and delete the key. Eviction is LRU by default, LFU for long-lived popular data. For hot keys I add a 1–5 second in-process cache or copy the key across shards, and for stampedes I use single-flight so one request reloads. If a node dies, its replica takes over; we might lose a few cached writes, which is fine because the database is the truth. I watch hit ratio, p99, evictions and per-shard hot keys."

## Q13. Design a news feed like Instagram, LinkedIn or Twitter.
`★★★ Must-know` · `Asked ~45/100 (est.)` · `India: Mid-product · GCC` · `Also: Dubai · EU · US`

**What the interviewer is testing:** the **fan-out** problem. When someone posts, do you push it to every follower's feed now (fan-out on write), or build the feed when a follower opens the app (fan-out on read)? And what about a celebrity with 50M followers? Ranking, pagination and deleted posts are the usual follow-ups.

**Step 1 — Ask these 5 questions first:**
1. Follow model: two-way friends (LinkedIn connections) or one-way followers (Instagram)?
2. Ranked feed, or newest first?
3. What content: text, images, video? Ads in the feed?
4. How fast must a new post appear in followers' feeds?
5. What is the biggest account size (celebrities)?

**Step 2 — Numbers (say the maths out loud):**
- **Reads:** 50M daily users × 10 feed opens = 500M feed reads/day ≈ **5K/s** average, ~**25K/s** at peak.
- **Posts:** 5M posts/day ≈ **50 posts/s**. Reads are about 100 times writes.
- **Fan-out on write:** average 200 followers. 5M × 200 = 1B feed inserts/day ≈ **10K inserts/s**. That is fine for Redis.
- **Feed storage:** keep the latest 500 post IDs per user × 8 bytes ≈ 4 KB. 50M users × 4 KB ≈ **200 GB** in Redis.
- **Celebrity:** one post × 50M followers = 50M inserts for one post. That is why we need a hybrid.

**Step 3 — Core architecture:**

```mermaid
flowchart TD
  C["App"] --> GW["API gateway"]
  GW --> PS["Post service"]
  PS --> PDB["Posts DB"]
  PS --> K["Kafka - new post events"]
  K --> FW["Fan-out workers"]
  FW --> SG["Social graph service"]
  FW --> FC["Feed cache - Redis list per user"]
  GW --> FS["Feed service - merge and rank"]
  FS --> FC
  FS --> PC["Post cache - hydrate IDs"]
  FS --> RK["Ranking model"]
```

*What to notice:* feeds store only post IDs. The full post is loaded ("hydrated") at read time, so edits and deletes show up at once.

**Write path — a user posts:**

```mermaid
sequenceDiagram
  participant U as Author
  participant PS as Post service
  participant DB as Posts DB
  participant K as Kafka
  participant FW as Fan-out worker
  participant SG as Social graph
  participant FC as Feed cache
  U->>PS: 1 create post
  PS->>DB: 2 save post id 9001
  PS-->>U: 3 posted
  PS->>K: 4 publish new post event
  K->>FW: 5 consume
  FW->>SG: 6 get active followers in pages
  FW->>FC: 7 push 9001 into each follower feed
```

1. The author creates a post.
2. The post is saved with a time-sortable ID (like a Snowflake ID).
3. The author sees "posted" at once. Fan-out happens in the background.
4. A "new post" event goes to Kafka.
5. A fan-out worker picks it up.
6. It reads followers in pages of 1,000 and skips users inactive for 30+ days.
7. It pushes the post ID to the front of each follower's feed list and trims the list to 500. If the author is a celebrity (say 10K+ followers), this step is skipped.

**Read path — a user opens the feed:**

```mermaid
sequenceDiagram
  participant U as Reader
  participant FS as Feed service
  participant FC as Feed cache
  participant CEL as Celebrity posts
  participant PC as Post cache
  participant RK as Ranker
  U->>FS: 1 get feed with cursor
  FS->>FC: 2 read pushed post ids
  FS->>CEL: 3 pull recent posts of followed celebrities
  FS->>PC: 4 hydrate ids into full posts
  FS->>RK: 5 score candidates
  FS-->>U: 6 page of 20 and next cursor
```

1. The reader asks for the feed with a cursor (where the last page ended).
2. The feed service reads pre-built post IDs from the cache.
3. It pulls recent posts from the few celebrities this user follows (fan-out on read for them only).
4. It loads full posts from the post cache. Deleted posts are dropped here.
5. A ranker scores the merged list (recency, closeness to the author, likes).
6. It returns 20 posts and a cursor for the next page.

**Step 4 — The hard parts and the standard answers:**
1. **Fan-out choice.** Fan-out on write makes reads fast but celebrity posts too costly. Fan-out on read makes posting cheap but feed reads slow. The standard answer is **hybrid**: push for normal authors, pull for celebrities at read time. *In simple words:* deliver to most homes, but make everyone pick up the celebrity's newspaper themselves.
2. **Ranking.** Start simple: score = recency + affinity (how often you interact with the author) + engagement. Later, a two-step ML system: pick ~500 candidates, then rank them with a model. Say this clearly but do not go deep unless asked.
3. **Pagination.** Use a cursor (last seen score or post ID), not page numbers. With page numbers, new posts shift everything and users see duplicates.
4. **Inactive users.** Do not fan out to users who have not opened the app for 30 days. When they come back, rebuild their feed on login by pulling. This saves a lot of writes.

**Data model in brief:**

| Store | Key | Holds | Why |
|---|---|---|---|
| Posts DB (Postgres or Cassandra) | `post_id` | author, text, media URL, created_at | Source of truth |
| Graph store | `(follower_id)` and `(followee_id)` | follow edges both ways | "Who do I follow" and "who follows me" |
| Redis feed | `feed:{userId}` | sorted set of post IDs by score, max 500 | Fast feed reads |
| Counters | `post:{id}:likes` | sharded counters | Likes without a hot row |

How to read this table: the posts DB is the truth, the feed cache is a fast index of "what this user should see", and the graph is stored in both directions because both questions are asked. The key takeaway: feeds hold IDs, not copies of posts.

**Follow-up questions they will likely ask next:**
- *"A celebrity with 50M followers posts. What happens?"* Nothing is pushed. When each follower opens the feed, the feed service pulls the celebrity's latest posts and merges them. One celebrity post costs one write, not 50M.
- *"How do you count likes on a viral post?"* One counter row would get thousands of updates per second. Use sharded counters (10 sub-counters summed on read) or send like events to a stream and aggregate every few seconds. Show approximate counts like "1.2M".
- *"How do you show 'new posts' while the user is scrolling?"* Poll a cheap "anything newer than my top ID?" endpoint every 30–60 s, or push a small signal over an existing WebSocket. Show a "New posts" button instead of moving the list under the user's finger.
- *"How do you insert ads?"* The feed service asks an ad service for slots after ranking and inserts them at fixed positions (for example every 5th item). Ads are tracked separately for billing.
- *"A new user follows nobody. What is in the feed?"* Cold start: show popular posts in their region and language, and suggest accounts to follow. Personal ranking starts once they interact.
- *"The user blocks someone or a post is deleted."* Because feeds store only IDs and posts are hydrated at read time, a deleted post disappears at once. Block lists are checked at read time too.

**Common mistakes:**
- *Only fan-out on write.* It breaks on the first celebrity post. Always mention the hybrid.
- *Storing full posts in every feed.* Edits and deletes become impossible, and memory grows hugely. Store IDs.
- *Offset pagination.* Users see duplicates and gaps as new posts arrive. Use cursors.

**Product & business lens:**
- **Product feature:** the feed is the home screen of social, news and even fintech apps (offers, market updates in a trading app).
- **Business result:** feed quality drives time spent and daily active users, and the feed carries most ad revenue.
- **Cost of getting it wrong:** slow feeds increase app closes; a celebrity post that freezes fan-out delays everyone's posts.

> **Say it in 2 minutes:** "A feed is read-heavy — 25K reads a second against 50 posts a second — so I pre-build feeds. A new post is saved, the author gets an instant OK, and a Kafka event triggers fan-out workers that push the post ID into each active follower's Redis feed, capped at 500 IDs. That's about 10K inserts a second and 200 GB of Redis. Celebrities are the exception: their posts are not pushed; followers pull them at read time, so it's a hybrid. Reading a feed merges pushed IDs with celebrity posts, hydrates them from the post cache, ranks by recency, affinity and engagement, and returns 20 items with a cursor. Feeds hold only IDs, so edits and deletes show instantly. Likes use sharded counters. Inactive users are skipped and rebuilt on login."

## Q14. Design a seat booking system like BookMyShow or IRCTC Tatkal.
`★★☆ Should-know` · `Asked ~45/100 (est.)` · `India: Mid-product · Service · GCC` · `Also: Dubai · EU`

**What the interviewer is testing:** this is the main **booking / contention** question in Indian loops. Many people want the same few seats at the same second. They check: no double booking ever, what happens to a seat while the user is paying, and how you survive the 10 a.m. Tatkal rush. BookMyShow adds seat-map selection; IRCTC adds quotas, waitlist and bots.

**Step 1 — Ask these 5 questions first:**
1. Does the user pick an exact seat (BookMyShow), or do we allocate one from a quota (IRCTC)?
2. How long can a seat be held while the user pays? (Say 10 minutes.)
3. What is the peak — a normal Friday, or a "10 a.m. sharp" rush like Tatkal or a big film's first-day booking?
4. Can a user book many seats at once? Must they be all-or-nothing?
5. Do we need a waitlist and auto-refund on cancellation?

**Step 2 — Numbers (say the maths out loud):**
- **Normal day (BookMyShow-like):** 10K shows × 200 seats = 2M seats/day. If half sell, 1M seats ≈ 12 seat writes/s average. Easy.
- **Rush (Tatkal-like):** assume 1M users arrive in the first 2 minutes and each makes ~5 calls (search, seat check, hold, pay, confirm). 5M calls ÷ 120 s ≈ **40K calls/s**.
- **The real limit:** the number of seats is tiny compared with the users. Maybe only a few hundred Tatkal berths on a popular train. So most users must get a fast, honest "not available", not a timeout.

In simple words: normal traffic is small; the rush is the whole problem.

**Step 3 — Core architecture:**

```mermaid
flowchart TD
  U["User app"] --> CDN["CDN - static pages and seat map shell"]
  U --> WR["Waiting room - issues entry tokens"]
  WR --> GW["Gateway - rate limit and bot checks"]
  GW --> BS["Booking service"]
  BS --> H["Redis - seat holds with TTL"]
  BS --> DB["Postgres - seats and bookings"]
  BS --> PAY["Payment service"]
  PAY --> PSP["PSP or bank"]
  EXP["Expiry and refund worker"] --> DB
  BS --> N["Ticket and SMS service"]
```

*What to notice:* the waiting room in front controls how many users reach the booking service. The hold store and the database together make sure one seat has one owner.

**Write path — hold, pay, confirm:**

```mermaid
sequenceDiagram
  participant U as User
  participant BS as Booking service
  participant H as Redis holds
  participant DB as Postgres
  participant PAY as Payment
  U->>BS: 1 hold seats A5 and A6 with idempotency key
  BS->>H: 2 Lua - hold all or none for 600 s
  H-->>BS: 3 held with holdId
  BS->>DB: 4 booking row PENDING with holdId
  BS-->>U: 5 pay within 10 minutes
  U->>PAY: 6 pay
  PAY-->>BS: 7 payment success callback
  BS->>DB: 8 mark seats BOOKED where still free
  BS->>H: 9 delete holds
```

1. The user selects seats. The request carries an idempotency key, so a double-click does not create two holds.
2. A Lua script in Redis holds **all** seats or **none** for 600 seconds.
3. Redis returns a `holdId`.
4. A `PENDING` booking row is saved with that `holdId`.
5. The user sees a 10-minute payment timer.
6. The user pays.
7. The payment service calls back with success.
8. In one Postgres transaction, the seats are marked `BOOKED` only if they are still free (a conditional update). The database is the final judge.
9. The holds are deleted. The ticket and SMS go out.

**Read path — show the seat map:**

```mermaid
sequenceDiagram
  participant U as User
  participant CDN as CDN
  participant SM as Seat map service
  participant C as Redis seat bitmap
  U->>CDN: 1 load page and layout
  U->>SM: 2 get seat status for show 77
  SM->>C: 3 read bitmap - 1 means taken
  C-->>SM: 4 200 bits
  SM-->>U: 5 grey out taken and held seats
```

1. The page and the hall layout come from the CDN. They never change during the day.
2. The app asks only for seat *status* for this show.
3. The service reads a bitmap in Redis (one bit per seat).
4. 200 seats = 200 bits — tiny and fast.
5. The app greys out taken seats. This view may be a few seconds stale. That is fine, because the real check happens at hold time.

**Step 4 — The hard parts and the standard answers:**
1. **No double booking.** Two layers. Redis `SET NX EX` (set only if not exists, with expiry) gives a fast hold. Postgres gives the final guarantee with a conditional update and a unique rule on `(show_id, seat_id)` for booked seats. *In simple words:* Redis says "who is trying", Postgres says "who owns it".
2. **Hold expiry vs payment.** If payment succeeds after the hold expired and someone else took the seat, we auto-refund at once and tell the user. To make this rare, the hold is extended while payment is in progress (the payment page refreshes it).
3. **The 10 a.m. rush.** A virtual waiting room lets users in at a rate the booking service can handle (for example 2K per second) and shows the rest their position. Add login before 10 a.m., CAPTCHA, per-user limits and bot detection. Cache everything that is not seat status.
4. **IRCTC-style quotas.** No seat picking: atomically decrement the quota counter for the train, class and date. A worker then allocates a specific berth. When the quota hits zero, new bookings go to a waitlist (an ordered queue). Cancellations move the waitlist forward.

**Code walkthrough — all-or-nothing hold in Redis:**

```lua
-- KEYS = seat keys like seat:{show77}:A5 ; ARGV[1] = holdId ; ARGV[2] = ttl seconds
for i, key in ipairs(KEYS) do
  if redis.call('EXISTS', key) == 1 then
    return 0 -- one seat is already held or booked: hold nothing
  end
end
for i, key in ipairs(KEYS) do
  redis.call('SET', key, ARGV[1], 'EX', tonumber(ARGV[2]))
end
return 1 -- all seats held for this holdId
```

**What this code does, line by line:**
1. The comment shows the inputs. All keys use the same `{show77}` hash tag, so in Redis Cluster they live on one shard. A Lua script can only touch keys on one shard.
2. The first loop checks every seat before changing anything.
3. If any seat already exists as a key, someone holds it.
4. We return 0 and hold nothing. This is the "all or none" rule — no half bookings.
5. The second loop runs only if every seat is free.
6. Each seat key is set to the `holdId` with an expiry (600 s). If the user leaves, Redis frees the seat by itself.
7. Return 1 means success. Redis runs the whole script as one step, so no other request can sneak in between the check and the set.
8. From Node.js you call it with `redis.eval(script, keys.length, ...keys, holdId, 600)`.

**Data model in brief:**

| Table | Key | Main columns | Why |
|---|---|---|---|
| `shows` | `show_id` | movie or train, venue, start time | What is being sold |
| `show_seats` | `(show_id, seat_id)` | status, booking_id, version | One row per seat — the truth |
| `bookings` | `booking_id` | user, show, seats, status, amount, idem_key UNIQUE | One purchase |
| `waitlist` (IRCTC) | `(train, date, class, position)` | booking_id | Fair order for cancellations |

How to read this table: `show_seats` is where double booking is finally stopped, because each seat is one row with one status. The `idem_key` unique column stops duplicate bookings from retries. The key takeaway: Redis is the fast gate, but this table is the truth.

**Follow-up questions they will likely ask next:**
- *"Why not use only database locks?"* `SELECT … FOR UPDATE SKIP LOCKED` on seat rows works well at normal scale and is simpler. During a 40K calls/s rush, lock waits pile up and the database slows for everyone. Redis absorbs the rush; the database confirms.
- *"Payment succeeded but the hold expired and the seat was sold. Now what?"* The conditional update fails, so the booking moves to `REFUND_PENDING` and the refund starts at once. The user sees an apology and their money back. We track how often this happens and tune the hold time.
- *"How do you stop bots and agents during Tatkal?"* Require login and OTP before the window, add CAPTCHA at booking, limit bookings per user and per device, and detect scripted patterns at the gateway. Fairness is a product promise here.
- *"How do other users see seats turn grey quickly?"* Poll the seat bitmap every few seconds, or push changes on a WebSocket for the open show. Either way, the hold step re-checks, so a stale map never causes a double booking.
- *"How does the waitlist move when someone cancels?"* The cancellation frees a seat in a transaction and emits an event. A worker gives that seat to the first waitlisted booking and notifies the user.
- *"What if Redis goes down in the middle of the rush?"* Fall back to database row locks with a much lower waiting-room rate. Bookings get slower but stay correct, because the database was always the final judge.

**Common mistakes:**
- *Checking "is seat free?" and then booking in two separate steps.* Two users pass the check together. Use one atomic step.
- *Holding seats forever.* Without a TTL, abandoned carts lock seats until someone cleans them. Always expire holds.
- *Letting all 1M users hit the booking service.* It falls over and nobody books. Admit users at a safe rate.
- *Assuming the user picks seats in IRCTC.* Ask first; quota allocation is a different design.

**Product & business lens:**
- **Product feature:** the 10-minute timer and the honest "sold out" message are product decisions, as important as the backend.
- **Business result:** every failed booking during a rush is lost revenue and a lost customer. A fair, fast queue builds trust.
- **Cost of getting it wrong:** double booking means two people at one seat — refunds, angry social media posts and possible regulator attention for railways.

> **Real interview moment:** candidates in Indian loops often report the "IRCTC Tatkal at 10 a.m." twist added to a booking question. The follow-up is usually "how do you stop bots?" — so have the waiting room, login-before-window and per-user limit answer ready.

> **Say it in 2 minutes:** "It's a contention problem: many users, few seats. Static pages and the hall layout come from the CDN, and a virtual waiting room admits users at a rate we can handle — the Tatkal rush is around 40K calls a second, but the booking service may take 2K users per second. When a user selects seats, a Lua script in Redis holds all of them or none, with a 10-minute TTL, and we save a PENDING booking with an idempotency key. After payment, one Postgres transaction marks the seats BOOKED only if they are still free — the database is the final judge. If payment arrives after the hold was lost, we auto-refund. Seat maps are read from a Redis bitmap and can be slightly stale, because the hold re-checks. For IRCTC there's no seat picking: we decrement a quota atomically, allocate berths in a worker, and push the rest to a waitlist."

## Q15. Design a food delivery app like Swiggy or Zomato.
`★★☆ Should-know` · `Asked ~45/100 (est.)` · `India: Mid-product · Service` · `Also: Dubai · EU`

**What the interviewer is testing:** this question mixes three families: booking (order state), real-time (rider tracking) and money (payment and refund). They check if you can model the order lifecycle, assign riders well at the dinner peak, handle the GPS write load, and recover when a restaurant or rider drops out.

**Step 1 — Ask these 5 questions first:**
1. Which flows are in scope: browse, order and pay, rider assignment, live tracking? Ratings and offers out?
2. How many orders a day, how many cities, and what is the peak hour?
3. Do we own the riders (fleet) or use partners?
4. Payment types: online only, or cash on delivery too?
5. What is the promise to the user: a delivery time shown before ordering?

**Step 2 — Numbers (say the maths out loud):**
- **Orders:** 2M orders/day. The peak hour has ~20% = 400K orders ≈ **110 orders/s**.
- **Browsing:** users browse many restaurants before ordering. Say 50 reads per order → ~5.5K reads/s at peak. Menus are read-heavy, so cache them.
- **Rider GPS:** 300K riders online at peak, one location every 5 s ≈ **60K location writes/s**. This is the biggest write load.
- **Tracking:** 400K active orders, each watched by a customer getting an update every 5 s ≈ 80K pushes/s.

In simple words: orders are small; locations are big.

**Step 3 — Core architecture:**

```mermaid
flowchart TD
  CA["Customer app"] --> GW["API gateway"]
  GW --> MENU["Restaurant and menu service - cached"]
  GW --> ORD["Order service - state machine"]
  ORD --> ODB["Postgres orders"]
  ORD --> PAY["Payment service"]
  ORD --> K["Kafka - order events"]
  K --> DIS["Dispatch service - assign rider"]
  RA["Rider app"] --> LOC["Location service - Redis GEO"]
  DIS --> LOC
  LOC --> TRK["Tracking service - WebSocket"]
  TRK --> CA
  K --> REST["Restaurant app and notifications"]
```

*What to notice:* the order service owns the order state. Dispatch and tracking react to events. Rider locations never go into the orders database.

**Write path — place an order and assign a rider:**

```mermaid
sequenceDiagram
  participant C as Customer
  participant O as Order service
  participant P as Payment
  participant R as Restaurant app
  participant D as Dispatch
  participant L as Location service
  participant RD as Rider
  C->>O: 1 place order with idempotency key
  O->>P: 2 charge 450 rupees
  P-->>O: 3 paid
  O->>R: 4 new order - accept within 2 min
  R-->>O: 5 accepted, prep 15 min
  O->>D: 6 order ACCEPTED event
  D->>L: 7 free riders within 3 km of restaurant
  D->>RD: 8 offer with 30 s timeout
  RD-->>D: 9 accept - order ASSIGNED
```

1. The customer places the order. The idempotency key stops double orders on retry.
2. The order service charges the payment first.
3. Payment succeeds. The order is `PLACED`.
4. The restaurant app gets the order with a 2-minute accept timer.
5. The restaurant accepts and says food will be ready in 15 minutes.
6. An `ACCEPTED` event goes out.
7. Dispatch asks the location service for free riders near the restaurant.
8. It offers the order to the best rider with a 30-second timeout. The rider is locked so no other order is offered at the same time.
9. The rider accepts. The order becomes `ASSIGNED`.

**Read path — live tracking:**

```mermaid
sequenceDiagram
  participant RD as Rider app
  participant L as Location service
  participant T as Tracking service
  participant C as Customer app
  RD->>L: 1 GPS ping every 5 s
  L->>L: 2 update latest position in Redis
  L->>T: 3 publish position for order 881
  T->>C: 4 push over WebSocket
  T-->>C: 5 ETA refreshed every 30 s
```

1. The rider app sends GPS every 5 seconds.
2. The location service keeps only the latest point per rider in Redis. History goes to Kafka and then cheap storage.
3. It publishes the point on the channel for that order.
4. The tracking service pushes it to the customer's open WebSocket.
5. The ETA is recalculated less often (every ~30 s), because it is more costly than a point update.

**Step 4 — The hard parts and the standard answers:**
1. **Rider assignment.** Find candidates with a geo index (geohash or H3 cells — the map split into small tiles). Score each rider by distance to the restaurant, time until food is ready, and current load. Offer to one rider with a timeout; lock the rider with `SET NX` so two orders never grab the same rider. At peak, batch orders every few seconds and assign as a group for better overall matches. *In simple words:* pick the best nearby rider, and make sure only one order gets them.
2. **GPS write load.** 60K writes/s must not go into Postgres. Keep the latest point in Redis (GEO commands), shard by city, and stream history to Kafka for analytics.
3. **Order state machine and failures.** States: `PLACED → ACCEPTED → ASSIGNED → PICKED_UP → DELIVERED`, plus `CANCELLED` and `REFUNDED`. Every change is a conditional update on a version number. Failures are a saga (a chain of steps with undo steps): restaurant rejects → refund; no rider in 10 minutes → offer a wider radius or cancel and refund.
4. **Peak hour.** Show an honest ETA, add a surge fee per area, and slow down new orders for overloaded restaurants. Do not take orders you cannot deliver.

**Data model in brief:**

| Store | Key | Holds | Why |
|---|---|---|---|
| Postgres `orders` | `order_id` | user, restaurant, items, amount, status, version, idem_key | Source of truth for money and state |
| Postgres `order_events` | `(order_id, ts)` | old status, new status, actor | Audit and support |
| Redis GEO | `riders:{city}` | rider ID with lat and lng | Nearby search in milliseconds |
| Redis | `rider:{id}:lock` | order ID, TTL 30 s | One offer at a time |
| Search index | `restaurant_id` | name, cuisine, area, rating, open now | Browse and search |

How to read this table: money and state live in Postgres, fast-moving location lives in Redis, and browsing uses a search index. The key takeaway: put each kind of data where its speed and safety needs match.

**Follow-up questions they will likely ask next:**
- *"The restaurant does not accept in 2 minutes."* A timer worker moves the order to `CANCELLED` and starts the refund. The customer is told at once and shown similar restaurants.
- *"The rider cancels after pickup or the phone dies."* Rider heartbeats stop; after a short timeout, support is alerted and the customer sees a delay. A new rider is assigned only if the food can be handed over, which is a business process, not just code.
- *"How is the ETA calculated?"* ETA = food prep time left + rider travel to restaurant + travel to customer, from a maps routing API, corrected by a model trained on past orders for that area and time.
- *"Friday 8 p.m. and it is raining."* Demand jumps and riders slow down. Raise the surge fee, widen the search radius, show longer ETAs, and pause ordering from restaurants with long queues.
- *"An item goes out of stock after the order."* The restaurant marks it unavailable; the customer approves a replacement or gets a partial refund. Menus have an "in stock" flag cached for a short time.
- *"Payment fails after the restaurant accepted?"* That is why we charge first and only then send the order to the restaurant. For cash on delivery, we skip the charge but limit COD per user to reduce fake orders.

**Common mistakes:**
- *Writing every GPS ping to the orders database.* 60K writes/s will drown it. Latest point in Redis, history in a stream.
- *No rider lock.* Two orders get offered to the same rider, and one customer waits for nothing.
- *No timeouts in the state machine.* Orders get stuck in `PLACED` forever. Every waiting state needs a timer and a next step.

**Product & business lens:**
- **Product feature:** the ETA shown before ordering is the main promise; live tracking reduces "where is my order" support calls.
- **Business result:** better assignment means more deliveries per rider per hour, which lowers cost per order — the key unit economics for Swiggy and Zomato.
- **Cost of getting it wrong:** late or cancelled orders mean refunds, coupons and lost customers; wrong ETAs hurt trust more than slow ones.

> **Say it in 2 minutes:** "It's a mix of booking, real-time and money. The order service owns a state machine — placed, accepted, assigned, picked up, delivered — in Postgres with idempotency keys and version checks. We charge first, then send the order to the restaurant with a 2-minute accept timer; failures run as a saga with refunds. On ACCEPTED, dispatch looks up free riders near the restaurant in Redis GEO, scores them by distance, food-ready time and load, locks one with SET NX and offers with a 30-second timeout. Peak is about 110 orders a second, but rider GPS is 60K writes a second, so only the latest point goes to Redis, sharded by city, and history goes to Kafka. Tracking pushes points over WebSocket, and ETA updates every 30 seconds. At peak we batch assignments, add surge fees and show honest ETAs."

## Q16. Design a flash sale checkout like Flipkart Big Billion Days.
`★★☆ Should-know` · `Asked ~40/100 (est.)` · `India: Mid-product · GCC · Service` · `Also: Dubai · US`

**What the interviewer is testing:** 1,000 phones, 1M people, 12:00:00. Can you avoid overselling? Can you protect the database from a wall of traffic? Do you see that one stock counter becomes a **hot key**? Unpaid reservations and bots are the usual follow-ups.

**Step 1 — Ask these 5 questions first:**
1. How many units and how many users do we expect at the start?
2. Is there a per-user limit (one phone per user)?
3. How long does a winner have to pay?
4. Is pre-registration allowed (users sign up for the sale in advance)?
5. Must "X left" be shown live, or is "selling fast / sold out" enough?

**Step 2 — Numbers (say the maths out loud):**
- **Burst:** 1M users clicking "Buy" in the first 10 seconds ≈ **100K requests/s**.
- **Winners:** only 1,000 units. So 99.9% of requests must get a fast "sold out", not a slow failure.
- **Hot key:** one Redis key doing 100K ops/s sits on one shard. That is near one node's limit. So split the stock into 10 buckets of 100 units each, on different shards — ~10K ops/s each.
- **Orders:** 1,000 orders in a few seconds. Tiny for the database, if we stop the other 999K requests before they reach it.

**Step 3 — Core architecture:**

```mermaid
flowchart TD
  U["Users"] --> CDN["CDN - product page and countdown"]
  U --> WR["Waiting room and bot check"]
  WR --> GW["Gateway - per-user rate limit"]
  GW --> SS["Sale service"]
  SS --> RS["Redis - stock buckets and buyers"]
  SS --> Q["Kafka - reservation events"]
  Q --> OW["Order workers"]
  OW --> DB["Postgres - orders and inventory"]
  OW --> PAY["Payment"]
  EXP["Expiry worker - release unpaid"] --> RS
```

*What to notice:* only Redis sees the full burst. The database sees only the 1,000 winners, smoothed by a queue.

**Write path — click "Buy":**

```mermaid
sequenceDiagram
  participant U as User
  participant GW as Gateway
  participant SS as Sale service
  participant R as Redis bucket
  participant K as Kafka
  participant OW as Order worker
  participant DB as Postgres
  U->>GW: 1 buy with sale token
  GW->>SS: 2 passes rate limit and bot check
  SS->>R: 3 Lua - not bought yet and stock above 0
  R-->>SS: 4 reserved, 99 left in bucket 3
  SS->>K: 5 reservation event
  SS-->>U: 6 you got it - pay in 10 min
  K->>OW: 7 consume
  OW->>DB: 8 create order PENDING_PAYMENT
```

1. The user clicks "Buy" with a sale token from the waiting room.
2. The gateway checks the per-user rate limit and bot signals.
3. The sale service runs one Lua script: has this user bought already, and is stock above zero?
4. If yes, it decrements and records the buyer. One step, no race.
5. A reservation event goes to Kafka.
6. The user sees "You got it — pay in 10 minutes" at once.
7. An order worker reads the event at its own pace.
8. It creates the order as `PENDING_PAYMENT` in Postgres, which also decrements the real inventory with a conditional update.

**Read path — product page and stock status:**

```mermaid
sequenceDiagram
  participant U as User
  participant CDN as CDN edge
  participant ST as Stock status API
  participant R as Redis
  U->>CDN: 1 product page and countdown
  U->>ST: 2 stock status every few seconds
  ST->>R: 3 sum buckets or read sold-out flag
  R-->>ST: 4 selling fast
  ST-->>U: 5 status cached 1 s at CDN
```

1. The product page and countdown are static and come from the CDN.
2. The page asks for stock status every few seconds.
3. The status API reads a sold-out flag (or sums the buckets).
4. Redis returns a coarse status like "selling fast".
5. The answer is cached at the CDN for 1 second, so 1M users cause only a handful of origin calls.

**Step 4 — The hard parts and the standard answers:**
1. **No overselling.** The check and the decrement happen in one atomic Lua script in Redis. Postgres repeats the check with `UPDATE inventory SET left = left - 1 WHERE sku = $1 AND left > 0`. *In simple words:* Redis is the fast gate, the database is the final truth.
2. **Hot key.** Split stock into N bucket keys on different shards. Each user is mapped to one bucket by a hash of their user ID; if that bucket is empty, try the next one. When all buckets are empty, set a global sold-out flag so later requests stop at the edge.
3. **Unpaid reservations.** A reservation lasts 10 minutes. The expiry worker finds unpaid ones, cancels the order and puts the unit back into a bucket. Those units go to the next users.
4. **Bots and fairness.** Pre-registration, a waiting room that admits users at a fixed rate, CAPTCHA at entry, one unit per user and per device.

**Code walkthrough — reserve one unit (Node.js + Redis Lua):**

```js
// Reserve one unit: per-user check + stock check + decrement, all in one step
const RESERVE = `
  if redis.call('SISMEMBER', KEYS[2], ARGV[1]) == 1 then return -1 end
  local left = tonumber(redis.call('GET', KEYS[1]) or '0')
  if left <= 0 then return 0 end
  redis.call('DECR', KEYS[1])
  redis.call('SADD', KEYS[2], ARGV[1])
  return 1`;

const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 0);

async function reserve(redis, saleId, userId, buckets = 10) {
  const b = hash(userId) % buckets; // same user always maps to the same bucket
  const stockKey = `sale:{${saleId}-${b}}:stock`;
  const buyersKey = `sale:{${saleId}-${b}}:buyers`;
  return redis.eval(RESERVE, 2, stockKey, buyersKey, userId); // 1 ok, 0 empty, -1 dup
}
```

**What this code does, line by line:**
1. `RESERVE` is a Lua script that Redis runs as one atomic step.
2. `SISMEMBER` checks if this user already bought in this bucket. If yes, return -1 (duplicate).
3. `GET` reads the units left in this bucket (0 if the key is missing).
4. If nothing is left, return 0 (this bucket is empty).
5. `DECR` takes one unit.
6. `SADD` records the user as a buyer, so a second click returns -1.
7. Return 1 means the user won a unit.
8. `hash` is a small string hash. Mapping a user to one fixed bucket makes the per-user check correct without a global key.
9. The keys use a `{…}` hash tag, so the stock key and the buyers key of a bucket sit on the same Redis shard (a Lua script needs that).
10. `redis.eval` runs the script. The caller tries the next bucket on 0, and sets the sold-out flag when all buckets return 0.

**Data model in brief:**

| Store | Key | Holds | Why |
|---|---|---|---|
| Redis | `sale:{id-b}:stock` | units left in bucket b | Fast atomic gate |
| Redis | `sale:{id-b}:buyers` | set of user IDs | One per user |
| Postgres `inventory` | `sku` | units left (truth) | Final oversell guard |
| Postgres `orders` | `order_id` | user, sku, status, reservation_id UNIQUE, expires_at | Payment and expiry |

How to read this table: the Redis rows absorb the burst, the Postgres rows are the record. `reservation_id UNIQUE` stops one reservation from making two orders if the event is processed twice. The key takeaway: two layers, each with one job.

**Follow-up questions they will likely ask next:**
- *"Redis and Postgres disagree on stock."* Redis is the gate, Postgres is the truth. A reconciliation job after the sale compares them and fixes Redis. If Postgres refuses an order (no stock left), the user gets an apology and no charge.
- *"Redis crashes during the sale."* Use a replica with automatic failover. A few last decrements may be lost, which could allow a few extra reservations, but the Postgres conditional update stops real overselling.
- *"Why not just use Postgres row locks?"* 100K requests/s fighting for one row lock would make the database slow for the whole site. Redis takes the burst; Postgres sees only the winners.
- *"How do you show 'X left' live?"* Show coarse states ("selling fast", "few left", "sold out") from a 1-second CDN cache. Exact live counts cost a lot and add little.
- *"How do you test this before sale day?"* Run a load test at about 1.5x the expected peak on a production-like setup, including the waiting room and payment sandbox. Also rehearse failures, like killing a Redis primary during the test.

**Common mistakes:**
- *Read stock, then write stock in two calls.* Two requests read "1 left" and both win. Use one atomic script.
- *One stock key.* It becomes a hot key at 100K ops/s. Bucket it.
- *Sending every request to the order database.* 99.9% of them will fail anyway; stop them at Redis or the edge.
- *Forgetting unpaid reservations.* Units stay locked and the sale ends with phones unsold.

**Product & business lens:**
- **Product feature:** pre-registration, waiting room and "pay in 10 minutes" are product choices that make the sale feel fair.
- **Business result:** sale days are among the highest-revenue days of the year. A smooth sale also brings marketing value.
- **Cost of getting it wrong:** overselling means cancelling paid orders — refunds, angry users on social media and brand damage. A crashed site means zero sales at the busiest minute.

> **Say it in 2 minutes:** "1,000 units, 1M users, about 100K requests a second at 12:00. Product pages come from the CDN, a waiting room with bot checks admits users at a fixed rate, and the gateway rate-limits per user. The sale service runs one Lua script in Redis: if the user hasn't bought and stock is above zero, decrement and record the buyer — atomic, no race. To avoid one hot key, stock is split into 10 buckets on different shards and each user maps to one bucket. Winners get 'pay in 10 minutes' instantly, and a reservation event goes to Kafka, so order workers create orders in Postgres at their own pace, with a conditional update as the final oversell guard. An expiry worker returns unpaid units to stock. Status is shown as 'selling fast' from a 1-second CDN cache. Redis is the gate, Postgres is the truth."

## Q17. Design a ride-hailing app like Uber or Ola.
`★★☆ Should-know` · `Asked ~40/100 (est.)` · `India: Mid-product · GCC` · `Also: Dubai · EU · US`

**What the interviewer is testing:** **geo-indexing** (finding nearby drivers fast), **matching** without assigning one driver to two riders, handling a very high location write rate, and the trip lifecycle with payments. Surge pricing is a common follow-up.

**Step 1 — Ask these 5 questions first:**
1. Which flows: request ride, match driver, track, pay, rate? Shared rides out?
2. How many drivers online at peak, and how often do they send location?
3. How many rides per day? Which cities?
4. Payment: in-app, cash, or both?
5. Do we need surge pricing and fare estimates before booking?

**Step 2 — Numbers (say the maths out loud):**
- **Location writes:** 1M drivers online at peak × 1 ping every 4 s = **250K location updates/s**. This is the biggest load in the system.
- **Rides:** 10M rides/day ≈ 115/s average, ~**500/s** at peak.
- **Nearby searches:** each ride request searches nearby drivers, maybe 2–3 times if offers are declined ≈ 1.5K searches/s at peak.
- **Location history:** 250K × 100 B ≈ 25 MB/s ≈ 2 TB/day. Goes to cheap storage, not the main database.

**Step 3 — Core architecture:**

```mermaid
flowchart TD
  RA["Rider app"] --> GW["API gateway"]
  DA["Driver app"] --> WS["WebSocket gateway"]
  WS --> LOC["Location service - in-memory geo cells"]
  GW --> RIDE["Ride service - trip state machine"]
  RIDE --> TDB["Postgres trips"]
  RIDE --> MATCH["Matching service"]
  MATCH --> LOC
  MATCH --> WS
  GW --> PRICE["Pricing and surge service"]
  PRICE --> LOC
  LOC --> K["Kafka - location history"]
  RIDE --> PAY["Payment service"]
```

*What to notice:* driver apps keep a WebSocket open, so offers and pings use the same connection. The location service is in memory and sharded by city.

**Write path — request a ride and match a driver:**

```mermaid
sequenceDiagram
  participant R as Rider
  participant RS as Ride service
  participant M as Matching
  participant L as Location service
  participant D as Driver
  R->>RS: 1 request ride with pickup and drop
  RS->>RS: 2 trip REQUESTED with fare estimate
  RS->>M: 3 find a driver
  M->>L: 4 free drivers in pickup cell and neighbours
  L-->>M: 5 eight candidates with ETA
  M->>D: 6 lock driver and send offer, 15 s timeout
  D-->>M: 7 accept
  M->>RS: 8 trip ACCEPTED with driver
  RS-->>R: 9 driver arriving in 4 min
```

1. The rider sends pickup and drop points.
2. The ride service creates a `REQUESTED` trip and stores the fare estimate (with any surge).
3. It asks the matching service for a driver.
4. Matching asks the location service for free drivers in the pickup cell and the cells around it.
5. It gets candidates ranked by ETA (time to reach pickup), not straight-line distance.
6. It locks the best driver (`SET NX` with a 15 s TTL) and sends the offer on the driver's WebSocket.
7. The driver accepts. (If they decline or time out, the lock is released and the next driver gets the offer.)
8. The trip moves to `ACCEPTED`.
9. The rider sees the driver and ETA.

**Read path — rider tracks the driver:**

```mermaid
sequenceDiagram
  participant D as Driver app
  participant L as Location service
  participant T as Trip channel
  participant R as Rider app
  D->>L: 1 GPS ping every 4 s
  L->>L: 2 update cell and latest point
  L->>T: 3 publish for trip 5512
  T->>R: 4 push driver point
  R->>R: 5 smooth the car icon on the map
```

1. The driver app sends GPS every 4 seconds over its WebSocket.
2. The location service updates the driver's latest point and cell in memory.
3. If the driver is on a trip, the point is published on that trip's channel.
4. The rider's app receives the point.
5. The app animates the car between points so it moves smoothly.

**Step 4 — The hard parts and the standard answers:**
1. **Geo-indexing.** Split the map into cells using geohash (string prefixes for areas) or H3 (Uber's hexagon grid). Each cell keeps a set of free drivers in memory. "Nearby" means "this cell plus its neighbours". Shard the location service by city, because a ride never crosses cities. *In simple words:* look in your tile and the tiles around it, not the whole map.
2. **Matching without double assignment.** Lock a driver before sending the offer, offer one trip at a time per driver, and use a short timeout. In busy areas, collect requests for 1–2 seconds and match them together, which gives better total ETAs than first-come-first-served.
3. **Location write load.** 250K updates/s go to memory, not to a database. Only the latest point is kept hot. History is batched to Kafka and then object storage for analytics and disputes.
4. **Surge pricing.** Every minute, for each cell, compare open requests (demand) with free drivers (supply). If demand is much higher, raise a multiplier. Show it before booking and lock it into the trip, so the price does not change mid-ride.

**Data model in brief:**

| Store | Key | Holds | Why |
|---|---|---|---|
| Location service memory | `cell_id` | set of free driver IDs | Nearby search |
| Location service memory | `driver_id` | lat, lng, cell, status, last_seen | Latest point |
| Postgres `trips` | `trip_id` | rider, driver, status, pickup, drop, fare, surge, version | Trip truth and payment |
| Postgres `trip_events` | `(trip_id, ts)` | status change, actor | Audit and support |
| Redis | `surge:{cell}` | multiplier, updated_at | Fare estimates |

How to read this table: everything that changes every few seconds lives in memory; anything about money or disputes lives in Postgres. The key takeaway: separate "where is everyone now" from "what happened on this trip".

**Follow-up questions they will likely ask next:**
- *"The driver's phone loses network mid-trip."* The trip stays `IN_PROGRESS`. When pings stop, the rider sees "last updated 1 min ago". When the phone reconnects, buffered points are uploaded, so the route and fare can still be calculated.
- *"How do you stop GPS spoofing?"* Check for impossible jumps (100 km in 4 seconds), compare with network location, and flag drivers with suspicious patterns for review.
- *"The rider cancels after the driver accepted."* The trip moves to `CANCELLED`; a cancellation fee applies after a grace period, and the driver is freed at once and returned to their cell.
- *"How is ETA calculated?"* A routing engine on the road graph, with live traffic speeds, gives travel time. A model corrects it using past trips at that hour and area.
- *"Festival night in one city — 5x demand."* Scale that city's location and matching shards, raise surge to bring more drivers online, and widen the search radius slowly. Other cities are not affected because shards are per city.
- *"How do you make sure one driver is not offered two rides?"* The driver lock with `SET NX` and TTL is the guard. Accepting a trip also uses a conditional update on the trip (`WHERE status = 'REQUESTED'`), so two drivers cannot accept the same trip.

**Common mistakes:**
- *Storing every GPS ping in Postgres.* 250K writes/s overwhelm it. Keep the latest point in memory.
- *Searching by straight-line distance only.* A driver 1 km away across a river may be 15 minutes away. Rank by road ETA.
- *No driver lock.* Two riders get the same driver, and one is left waiting.

**Product & business lens:**
- **Product feature:** fast matching and an accurate "arriving in 4 min" are the core of the product in Ola and Uber.
- **Business result:** better matching means less driver idle time and more trips per hour, which drives driver earnings and company revenue.
- **Cost of getting it wrong:** bad ETAs and cancellations push riders to a competitor app within seconds.

> **Say it in 2 minutes:** "The biggest load is location: 1M drivers pinging every 4 seconds is 250K writes a second, so a location service keeps only the latest point per driver in memory, indexed by geohash or H3 cells and sharded by city; history goes to Kafka and S3. When a rider requests, the ride service creates a REQUESTED trip with a fare estimate including surge, and matching asks for free drivers in the pickup cell and its neighbours, ranked by road ETA. It locks the best driver with SET NX and a 15-second TTL and sends one offer over the driver's WebSocket. On accept, a conditional update moves the trip to ACCEPTED, so no double assignment. During the trip, driver pings are pushed to the rider's app. Surge is computed per cell per minute from demand versus supply and locked into the trip."

## Q18. Design a video streaming platform like YouTube or Hotstar.
`★★☆ Should-know` · `Asked ~35/100 (est.)` · `India: Mid-product · GCC` · `Also: Dubai · EU · US`

**What the interviewer is testing:** the **media** family. Can you move huge files without passing them through your API servers? Do you know transcoding (making many versions of a video), adaptive bitrate streaming, and why the CDN is the real system? For Indian loops, expect a live-cricket twist: "IPL final, 2 crore people at once."

**Step 1 — Ask these 5 questions first:**
1. Video on demand (upload and watch later), live streaming, or both?
2. How many uploads per day and how big? How many viewers at peak?
3. Which devices and networks? (Many Indian users are on mobile data, so low bitrates matter.)
4. Do we need DRM (digital rights management — protection against copying) for paid content?
5. Which features are in scope: search, comments, recommendations, resume watching?

**Step 2 — Numbers (say the maths out loud):**
- **Uploads (on demand):** 100K uploads/day × 500 MB = **50 TB/day** of raw video. After transcoding into ~5 quality levels, storage grows further, so keep the raw file only as long as needed.
- **Live peak:** 10M concurrent viewers × ~2 Mbps average = **20 Tbps** (terabits per second). No data centre serves that alone. Only a CDN (content delivery network — servers close to users) can.
- **Segment requests:** with 4-second segments, each viewer fetches one file every 4 s. 10M ÷ 4 ≈ **2.5M requests/s** — almost all must be CDN cache hits.

In simple words: the design is mostly about moving bytes cheaply, close to the user.

**Step 3 — Core architecture:**

```mermaid
flowchart TD
  UP["Uploader app"] --> US["Upload service - pre-signed URLs"]
  US --> RAW["S3 - raw videos"]
  RAW --> TQ["Transcode queue"]
  TQ --> TW["Transcode workers - FFmpeg"]
  TW --> OUT["S3 - HLS segments and manifests"]
  TW --> META["Metadata DB - status, titles"]
  OUT --> CDN["CDN - edge caches near users"]
  VW["Viewer player"] --> API["Playback API - signed URLs, DRM keys"]
  API --> META
  VW --> CDN
```

*What to notice:* video bytes never pass through the API servers. Uploads go straight to S3 and views come straight from the CDN.

**Write path — upload and process a video:**

```mermaid
sequenceDiagram
  participant U as Uploader
  participant US as Upload service
  participant S3 as S3 raw
  participant Q as Transcode queue
  participant TW as Transcode worker
  participant M as Metadata DB
  U->>US: 1 start upload, 500 MB
  US-->>U: 2 pre-signed multipart URLs
  U->>S3: 3 upload 10 MB parts, resume on failure
  S3->>Q: 4 upload complete event
  Q->>TW: 5 split into chunks and transcode in parallel
  TW->>M: 6 status READY with 5 renditions
```

1. The uploader starts an upload. The service creates a video row with status `UPLOADING`.
2. It returns pre-signed multipart URLs (short-lived links that allow upload to S3 directly).
3. The app uploads 10 MB parts. If the network drops, only the failed part is sent again.
4. When the upload completes, S3 sends an event to the transcode queue.
5. A worker splits the video into small chunks and transcodes them in parallel into 240p, 360p, 480p, 720p and 1080p, plus HLS segments and manifest files.
6. The video becomes `READY`. Thumbnails and captions are made by other workers.

**Read path — play a video:**

```mermaid
sequenceDiagram
  participant V as Viewer player
  participant API as Playback API
  participant CDN as CDN edge
  participant S3 as S3 origin
  V->>API: 1 play video 42
  API-->>V: 2 signed manifest URL and DRM licence
  V->>CDN: 3 get manifest and first segments
  CDN->>S3: 4 miss - fetch once and cache
  CDN-->>V: 5 4-second segments at 480p
  V->>CDN: 6 network got better - switch to 720p
```

1. The viewer presses play.
2. The API checks permissions and returns a signed manifest URL (it expires) and a DRM licence if needed.
3. The player asks the CDN for the manifest and the first segments.
4. On a cache miss, the CDN fetches from S3 once and keeps the copy for everyone nearby.
5. The player gets 4-second segments at a quality that fits the current network.
6. The player measures download speed and switches quality up or down between segments. This is **adaptive bitrate (ABR)** streaming.

**Step 4 — The hard parts and the standard answers:**
1. **Big uploads.** Multipart, resumable uploads straight to S3 with pre-signed URLs. API servers handle only small metadata calls. *In simple words:* the app talks to storage directly; we just give it a key.
2. **Transcoding pipeline.** Split long videos into chunks and transcode them in parallel on a worker fleet (Spot instances work well because jobs can be retried). Model it as a small DAG (a graph of steps): split → transcode each chunk → join → thumbnails → publish.
3. **Delivery cost.** CDN bandwidth is the biggest bill. Keep a high cache hit ratio, pre-warm the CDN for big releases, use more than one CDN provider, and offer a "data saver" low bitrate that many Indian mobile users want.
4. **Live streaming.** The broadcaster sends a stream (RTMP or SRT) to a live transcoder, which cuts it into 2–6 second HLS segments in several qualities and pushes them to the CDN. Shorter segments lower the delay but increase requests; most sports apps accept around 10–30 seconds of delay for stability.

**Data model in brief:**

| Store | Key | Holds | Why |
|---|---|---|---|
| Postgres `videos` | `video_id` | owner, title, status, duration, visibility | Catalogue |
| Postgres `renditions` | `(video_id, quality)` | bitrate, manifest path, size | Which versions exist |
| Object store | `video_id/quality/segment_n.ts` | the bytes | Cheap and durable |
| Redis or Cassandra `progress` | `(user_id, video_id)` | last position in seconds | Resume watching |
| Kafka → ClickHouse `views` | `(video_id, ts)` | view events | View counts and analytics |

How to read this table: metadata is small and lives in a database; the bytes are huge and live in object storage; fast-changing per-user state (progress, views) uses stores built for many writes. The key takeaway: never put video bytes in a database.

**Follow-up questions they will likely ask next:**
- *"IPL final — 10x viewers in 10 minutes."* Pre-warm CDNs and pre-scale origin and live transcoders before the match. During the peak, turn off heavy extras (like personalised rows) and cap the top bitrate if bandwidth is short, so everyone keeps watching.
- *"How do you count views without hurting playback?"* The player sends a view event after a few seconds of watching; events go to Kafka and are aggregated in batches. The view count shown is updated every few minutes, not live.
- *"How does resume watching work?"* The player saves the position every ~10 seconds to a progress store keyed by user and video. On play, the API returns the last position.
- *"How do you stop piracy?"* Signed URLs that expire, DRM (Widevine for Android and Chrome, FairPlay for Apple) for paid content, and watermarking for premium streams.
- *"How do you handle users on 2G or weak 4G?"* Include low rungs (240p, 144p) in the bitrate ladder, start playback at a low quality and step up, and offer downloads for offline viewing.
- *"Where does search and recommendation fit?"* They are separate services that read video metadata and watch events. They are important for the product but are their own design questions; mention them and move on unless asked.

**Common mistakes:**
- *Uploading through the API servers.* 500 MB files tie up servers and memory. Use pre-signed URLs.
- *One video quality.* Users on weak networks buffer forever. Use ABR with a bitrate ladder.
- *Forgetting the CDN cost.* At 20 Tbps, bandwidth is the main bill. Talk about cache hit ratio and multi-CDN.

**Product & business lens:**
- **Product feature:** fast start (under ~2 seconds) and no buffering are the features viewers notice; "data saver" mode matters a lot in India.
- **Business result:** watch time drives ad and subscription revenue; live sports nights are the biggest revenue events of the year.
- **Cost of getting it wrong:** a crash during a final is front-page news and drives subscribers to competitors.

> **Fun fact:** Hotstar reported 25.3 million concurrent viewers during the India vs New Zealand Cricket World Cup semi-final in July 2019 — a world record at that time. Numbers like that are why live sports designs start with the CDN.

> **Say it in 2 minutes:** "Video is a media problem, so bytes never touch my API servers. Uploads use pre-signed multipart URLs straight to S3 and can resume. An upload event triggers a transcode pipeline: split into chunks, transcode in parallel into a bitrate ladder from 240p to 1080p, package as HLS segments and manifests, then mark the video READY. Playback calls an API for a signed manifest and DRM licence, then the player pulls 4-second segments from the CDN and switches quality with adaptive bitrate. At 10M concurrent viewers that's about 20 Tbps and 2.5M segment requests a second, so CDN hit ratio and multi-CDN are the real design. For live, the stream goes to a live transcoder that cuts short segments for the CDN; for an IPL final we pre-warm, pre-scale and turn off heavy features. Views and progress go through Kafka in batches."

## Q19. Design a logging and metrics platform for 5,000 services.
`★★☆ Should-know` · `Asked ~35/100 (est.)` · `India: GCC · Mid-product` · `Also: EU · US`

**What the interviewer is testing:** the **write-heavy** family. Huge, spiky write volume, cheap storage over time, and fast search when production is on fire. They also check if you know the three signals — logs, metrics, traces — and the metrics **cardinality** problem.

**Step 1 — Ask these 5 questions first:**
1. Logs, metrics, traces, or all three?
2. How many services and pods, and how much log volume?
3. How long must data be kept hot (searchable fast) and cold (for audit)?
4. Who queries it: engineers during incidents, dashboards, alerting, auditors?
5. Is there PII in logs that must be masked?

**Step 2 — Numbers (say the maths out loud):**
- **Logs:** 5,000 pods × 100 lines/s = 500K lines/s × 500 B ≈ **250 MB/s** ≈ **21.6 TB/day** raw.
- **Compression:** columnar stores often compress logs several times (5–10x is common, but it depends on the data). Say ~3–4 TB/day stored. With 7 days hot ≈ 25 TB hot.
- **Metrics:** 5,000 pods × 1,000 time series each = **5M active series**. Scraped every 15 s ≈ 333K samples/s.
- **Traces:** sample 1–10% of normal requests and keep 100% of errors and slow requests.

**Step 3 — Core architecture:**

```mermaid
flowchart TD
  APP["Services and pods"] --> AG["Agent per node - OTel Collector"]
  AG --> K["Kafka - buffer for spikes"]
  K --> PR["Processors - parse, mask PII, enrich"]
  PR --> HOT["Hot log store - ClickHouse or OpenSearch"]
  PR --> COLD["S3 archive - cheap, long retention"]
  AG --> TS["Metrics store - Prometheus compatible"]
  AG --> TR["Trace store - sampled"]
  UI["Grafana - search and dashboards"] --> HOT
  UI --> TS
  AL["Alerting - SLO burn rate"] --> TS
```

*What to notice:* Kafka sits between the agents and storage. When a service suddenly logs 10x, Kafka absorbs it and the stores keep working.

**Write path — a log line's journey:**

```mermaid
sequenceDiagram
  participant S as Service pod
  participant A as Node agent
  participant K as Kafka
  participant P as Processor
  participant H as Hot store
  participant C as S3 archive
  S->>A: 1 JSON log line to stdout
  A->>A: 2 add pod, service, trace id
  A->>K: 3 send batch of 1000 lines
  K->>P: 4 consume
  P->>P: 5 mask PAN and phone numbers
  P->>H: 6 batch insert
  P->>C: 7 hourly compressed files
```

1. The service writes a structured JSON log line to stdout.
2. The node agent adds labels: pod, service, environment and the trace ID.
3. It sends lines in batches to Kafka (it can also buffer on local disk if Kafka is slow).
4. A processor consumes the batch.
5. It masks PII such as PAN, card and phone numbers.
6. It inserts big batches into the hot store.
7. It also writes compressed hourly files to S3 for long-term, cheap retention.

**Read path — an engineer searches during an incident:**

```mermaid
sequenceDiagram
  participant E as Engineer
  participant G as Grafana
  participant H as Hot store
  participant T as Trace store
  E->>G: 1 errors for payment service last 15 min
  G->>H: 2 query by service and time range
  H-->>G: 3 matching lines with trace ids
  E->>G: 4 open one trace id
  G->>T: 5 fetch the trace
  T-->>G: 6 span timeline across services
```

1. The engineer asks for errors from one service in the last 15 minutes.
2. Grafana queries the hot store, filtered first by service and time (both indexed).
3. It returns matching lines, each with its trace ID.
4. The engineer clicks one trace ID.
5. Grafana fetches the trace.
6. The engineer sees which service in the chain was slow or failing.

**Step 4 — The hard parts and the standard answers:**
1. **Spikes and back-pressure.** A bad deploy can make one service log 50x. Kafka absorbs the burst; per-service quotas drop debug logs first; agents buffer to local disk. *In simple words:* never let one noisy service take down logging for all.
2. **Storage cost.** Tiered retention: 7 days hot, 30–90 days in S3, longer only for audit logs. Drop noisy health-check logs at the agent. Sample traces.
3. **Metrics cardinality.** Each unique set of label values is a new time series. A label like `userId` creates millions of series and kills the metrics store. Allow only low-cardinality labels (service, route, status code) and put high-cardinality details in logs or traces.
4. **PII in logs.** Mask at the processor (and ideally at the source with a logging library). Audit who searched what.

**Data model in brief:** a log row has `ts, service, env, level, trace_id, message, attributes(JSON)`, ordered by `(service, ts)` so queries by service and time are fast. A metric is `name + labels → (ts, value)` samples. A trace is a set of spans `(trace_id, span_id, parent_id, service, start, duration)`.

**Follow-up questions they will likely ask next:**
- *"One service floods 1 TB of logs in an hour."* Per-service rate limits at the agent and processor drop or sample the excess, keeping errors. Alert the owning team, because a log flood is often a bug.
- *"Head sampling or tail sampling for traces?"* Head sampling decides at the start (cheap, but may drop the interesting slow request). Tail sampling decides after the trace ends, so it can keep all errors and slow traces, but it needs a buffer. Use tail sampling for important services.
- *"How do you avoid alert fatigue?"* Alert on SLO burn rate (how fast you are using up the error budget) instead of every CPU spike. Every alert must have an owner and a runbook.
- *"Why not keep everything in OpenSearch?"* It works, but full-text indexing of everything is costly at 20 TB/day. Columnar stores like ClickHouse, or label-indexed stores like Loki, are cheaper for most log searches.
- *"How do you keep audit logs safe for regulators?"* Write them to a separate, append-only bucket with object lock (cannot be deleted for N years), and restrict access.

**Common mistakes:**
- *Agents writing straight into the search store.* A spike overloads it and you lose logs exactly during the incident. Put a buffer in between.
- *User IDs as metric labels.* The series count explodes and the metrics store falls over.
- *Keeping everything hot forever.* The bill grows every month for data nobody reads.

**Product & business lens:**
- **Product feature:** this is an internal platform; its "users" are engineers, and its key feature is fast answers during an incident.
- **Business result:** faster detection and diagnosis lowers MTTR (mean time to recover), which protects revenue and SLAs with clients.
- **Cost of getting it wrong:** logging bills can quietly grow to a large share of cloud cost, and PII in logs is a data protection breach.

> **Say it in 2 minutes:** "Logging is a write-heavy problem: 5,000 pods at 100 lines a second is about 250 MB a second, around 21 TB a day raw. An OpenTelemetry agent on each node adds labels and sends batches to Kafka, which absorbs spikes. Processors parse, mask PII and enrich, then batch-insert into a hot columnar store kept for 7 days, and write compressed hourly files to S3 for 30–90 days or longer for audit. Metrics go to a Prometheus-compatible store with strict low-cardinality labels — about 5M series. Traces are tail-sampled so we keep all errors and slow requests. Grafana searches by service and time and jumps from a log line to its trace. Per-service quotas stop one noisy service from hurting everyone, and alerts are based on SLO burn rate."

## Q20. Design a file storage and sync service like Google Drive or Dropbox.
`★★☆ Should-know` · `Asked ~30/100 (est.)` · `India: Mid-product · GCC` · `Also: EU · US`

**What the interviewer is testing:** the **media** family plus sync. Can you upload big files reliably, store them cheaply, sync them across devices, and handle two devices editing the same file offline? Chunking, deduplication and conflicts are the deep dives.

**Step 1 — Ask these 5 questions first:**
1. Upload, download, share, folders, versions — which are in scope? Real-time co-editing out?
2. How many users, how much storage each, biggest file size?
3. Do we need a desktop sync app that watches folders?
4. How many devices per user, and must they sync within seconds?
5. Sharing rules: link sharing, view or edit roles, expiry?

**Step 2 — Numbers (say the maths out loud):**
- **Storage:** 10M users × 2 GB used on average = **20 PB**. That is object storage territory (S3), never a database.
- **Uploads:** 10M users × 2 files/day = 20M files/day ≈ 230 uploads/s, × 2 MB average ≈ **40 TB/day** of new data.
- **Chunks:** with 4 MB chunks, a 1 GB file is 250 chunks. Editing a few pages re-uploads only the few changed chunks.
- **Metadata:** maybe 1B files × ~1 KB of metadata ≈ 1 TB. Fits a sharded Postgres.

**Step 3 — Core architecture:**

```mermaid
flowchart TD
  CL["Client sync app - watch, chunk, hash"] --> API["Metadata API"]
  API --> MDB["Postgres - files, versions, shares"]
  API --> BLK["Block service - issue pre-signed URLs"]
  CL --> S3["S3 - chunks by content hash"]
  API --> CLOG["Change log per user"]
  CLOG --> NS["Notify service - WebSocket"]
  NS --> CL2["User's other devices"]
  S3 --> PRE["Preview and virus scan workers"]
  CL2 --> CDN["CDN for downloads"]
```

*What to notice:* file bytes go between devices and S3 directly. The API handles only metadata: names, versions, chunk lists and permissions.

**Write path — upload a changed file:**

```mermaid
sequenceDiagram
  participant D as Laptop sync app
  participant API as Metadata API
  participant S3 as S3 chunks
  participant DB as Postgres
  participant CL as Change log
  D->>D: 1 file changed - split into 4 MB chunks and hash
  D->>API: 2 which of these 250 hashes are new
  API-->>D: 3 only 3 are new - here are 3 upload URLs
  D->>S3: 4 upload 3 chunks
  D->>API: 5 commit version 8 with 250 hashes
  API->>DB: 6 save version in one transaction
  API->>CL: 7 append change for this user
```

1. The sync app sees the file changed, splits it into 4 MB chunks and hashes each one (SHA-256).
2. It sends the list of hashes to the API.
3. The API answers: only 3 chunks are new, and returns 3 pre-signed upload URLs.
4. The app uploads just those 3 chunks to S3.
5. It commits a new version: the ordered list of 250 hashes.
6. The API saves the version in one transaction, only after checking all chunks exist.
7. A change entry is appended to the user's change log.

**Read path — another device syncs:**

```mermaid
sequenceDiagram
  participant P as Phone app
  participant NS as Notify service
  participant API as Metadata API
  participant CDN as CDN or S3
  NS->>P: 1 something changed
  P->>API: 2 changes since cursor 5120
  API-->>P: 3 file X is now version 8 with chunk list
  P->>CDN: 4 download only the 3 missing chunks
  P->>P: 5 rebuild file and move cursor to 5121
```

1. The notify service tells the phone "something changed" over a WebSocket (or a push notification).
2. The phone asks for all changes since its last cursor.
3. The API returns the new version and its chunk list.
4. The phone downloads only chunks it does not already have.
5. It rebuilds the file and saves the new cursor.

**Step 4 — The hard parts and the standard answers:**
1. **Big files and resume.** Chunking makes uploads resumable (only failed chunks are retried) and makes edits cheap (only changed chunks move). *In simple words:* send the changed pages, not the whole book.
2. **Deduplication.** Chunks are stored by content hash, so the same chunk is stored once. Within one user or one company this is safe. Across all users it can leak information ("this file already exists"), so many systems limit dedup to one account or encrypt per user.
3. **Sync conflicts.** Each version has a parent version. If a device commits on top of an old parent, the server detects the conflict and keeps both: the second becomes "file (conflicted copy from Phone)". Never silently overwrite.
4. **Metadata consistency.** A version is committed only after all its chunks are uploaded. Chunks no longer used by any version are removed later by a garbage collector, after a safety delay.

**Data model in brief:**

| Table | Key | Main columns | Why |
|---|---|---|---|
| `files` | `file_id` | owner, parent folder, name, latest_version, deleted_at | Tree of files |
| `versions` | `(file_id, version)` | parent_version, chunk_hashes[], size, device | History and conflict check |
| `chunks` | `hash` | size, s3_key, ref_count | Dedup and garbage collection |
| `change_log` | `(user_id, seq)` | file_id, operation | Sync cursor |
| `shares` | `(file_id, principal)` | role, link token, expires_at | Permissions |

How to read this table: a file is a pointer to its latest version, a version is a list of chunk hashes, and chunks are the bytes in S3. The change log is how devices catch up. The key takeaway: separate the "what" (metadata) from the "bytes" (chunks).

**Follow-up questions they will likely ask next:**
- *"A user deletes a file by mistake."* Soft delete: set `deleted_at` and move it to trash for 30 days. Restore is just clearing the flag, because the chunks are still there.
- *"How do you share a folder with 10,000 files?"* Store the permission on the folder, and check permissions by walking up the folder tree (with caching). Do not copy the permission onto 10,000 rows.
- *"How do you stop viruses?"* Scan new files in a background worker. Mark infected files and block sharing and download until cleared.
- *"How do you enforce quotas?"* Keep a running `used_bytes` per user, updated on commit and delete. Reject commits that go over, before upload URLs are given.
- *"Why not store files in Postgres?"* Databases are built for small rows; petabytes of blobs would make backups, replication and cost impossible. Object storage is cheaper and built for this.

**Common mistakes:**
- *Uploading whole files on every change.* A 1 GB file re-uploads for a one-word edit. Use chunks.
- *Last write wins.* One device silently destroys another device's work. Keep conflicted copies.
- *Committing metadata before chunks exist.* Other devices try to download chunks that are not there yet.

**Product & business lens:**
- **Product feature:** "it just syncs" and "I can undo a delete" are what users value; sharing drives team adoption.
- **Business result:** storage plans are the revenue; dedup and cheap storage tiers protect the margin.
- **Cost of getting it wrong:** lost files destroy trust permanently; a sharing bug can leak private documents.

> **Say it in 2 minutes:** "I separate metadata from bytes. The sync app splits files into 4 MB chunks and hashes them, asks the API which hashes are new, and uploads only those straight to S3 with pre-signed URLs. Then it commits a version — an ordered list of chunk hashes — in Postgres, only after all chunks exist, and appends an entry to the user's change log. Other devices get a WebSocket nudge, pull changes since their cursor, and download only missing chunks. Each version records its parent; if a device commits on an old parent, we keep both as a conflicted copy instead of overwriting. Dedup by content hash saves space within an account. At 20 PB, bytes live in S3 and the CDN; metadata is about 1 TB in sharded Postgres. Deletes go to a 30-day trash, and unused chunks are garbage-collected later."

## Q21. Design a collaborative editor like Google Docs.
`★★☆ Should-know` · `Asked ~25/100 (est.)` · `India: Mid-product · GCC` · `Also: EU · US`

**What the interviewer is testing:** two people type in the same paragraph at the same moment. How do both screens end up showing the same text? They want to hear **OT** (operational transformation) or **CRDT** (conflict-free replicated data type), a single owner per document, and how history and offline editing work.

**Step 1 — Ask these 5 questions first:**
1. Plain text, or rich text with tables and images?
2. How many people edit one document at the same time?
3. Do we need offline editing?
4. Do we need version history and "restore to yesterday"?
5. Do we need comments, suggestions and live cursors?

**Step 2 — Numbers (say the maths out loud):**
- **Active documents:** say 100K documents are being edited at the peak, with 2–3 editors each.
- **Operations:** a typing user sends ~3 operations/s (batched keystrokes). 100K docs × 2 editors × 3 = **600K ops/s** in total.
- **Per document:** only ~6–10 ops/s. So shard by document. One server can own thousands of documents.
- **Op log:** each op is ~100 bytes. Take a snapshot every ~1,000 ops, so loading a document never replays millions of ops.

In simple words: the total is big, but each document is small, so we split by document.

**Step 3 — Core architecture:**

```mermaid
flowchart TD
  E["Editors in browsers"] --> WS["WebSocket gateway"]
  WS --> RT["Router - doc ID to session server"]
  RT --> SS["Doc session server - one owner per doc"]
  SS --> OT["OT or CRDT engine"]
  SS --> LOG["Op log - append only"]
  SS --> SNAP["Snapshot store"]
  SS --> PRES["Presence - cursors, in memory"]
  SS --> ACL["Permission service"]
  CM["Comments service"] --> LOG
```

*What to notice:* all edits of one document go to one session server. That server decides the order of operations.

**Write path — a user types:**

```mermaid
sequenceDiagram
  participant A as Asha browser
  participant SS as Session server
  participant LOG as Op log
  participant R as Ravi browser
  A->>SS: 1 insert s at 3, based on version 7
  SS->>SS: 2 transform against ops after version 7
  SS->>LOG: 3 append as version 9
  SS-->>A: 4 ack version 9
  SS->>R: 5 broadcast transformed op
  R->>R: 6 apply - both screens match
```

1. Asha types "s" at position 3. Her op says "I saw version 7".
2. The server has already applied version 8 (Ravi's edit). It transforms Asha's op against version 8, so the position stays correct.
3. It appends the transformed op to the log as version 9.
4. Asha gets an ack.
5. Ravi gets the transformed op.
6. Ravi applies it. Both screens now show the same text.

**Read path — open a document:**

```mermaid
sequenceDiagram
  participant U as User
  participant API as Doc API
  participant SN as Snapshot store
  participant LOG as Op log
  participant SS as Session server
  U->>API: 1 open doc 77
  API->>SN: 2 latest snapshot at version 9000
  API->>LOG: 3 ops 9001 to 9042
  API-->>U: 4 snapshot plus 42 ops
  U->>SS: 5 join live session at version 9042
```

1. The user opens the document (after a permission check).
2. The API loads the latest snapshot.
3. It loads only the ops after that snapshot.
4. The browser applies 42 ops to the snapshot.
5. It joins the live session and receives new ops from version 9042 onward.

**Step 4 — The hard parts and the standard answers:**
1. **Concurrent edits — OT or CRDT.** OT: a central server orders ops and shifts positions of late ops; Google Docs uses OT. CRDT: every character has a unique ID, so edits merge in any order without a central server; libraries like Yjs and Automerge do this, and it suits offline and peer-to-peer. *In simple words:* OT uses a referee; CRDT makes every edit carry enough information to merge itself.
2. **One owner per document.** Route all ops for a doc to one session server (consistent hashing on doc ID plus a lease). If that server dies, another takes the lease and rebuilds state from the snapshot and log.
3. **History and snapshots.** The op log is the history. Snapshots every ~1,000 ops make loading fast. "Restore to yesterday" means loading the snapshot and ops up to that time and saving them as a new version.
4. **Offline edits.** The client queues ops locally. On reconnect, it sends them based on the last version it saw, and the server transforms them (OT) or merges them (CRDT). Long offline periods are easier with CRDT.

**Code walkthrough — the core idea of OT (two inserts):**

```js
// Transform op `a` so it still works after op `b` was applied first.
// Both ops are inserts made on the same version of the document.
function transformInsert(a, b) {
  if (a.pos < b.pos) return a; // a is before b: position unchanged
  if (a.pos === b.pos && a.siteId < b.siteId) return a; // tie: lower siteId first
  return { ...a, pos: a.pos + b.text.length }; // a is after b: shift right
}

// Doc "cat" at version 7.
const ravi = { pos: 0, text: 'the ', siteId: 2 }; // server applies first: "the cat"
const asha = { pos: 3, text: 's', siteId: 1 };
console.log(transformInsert(asha, ravi)); // { pos: 7, ... } -> "the cats"
```

**What this code does, line by line:**
1. The function takes Asha's op `a` and Ravi's op `b`, which the server applied first.
2. If `a` is before `b` in the text, Ravi's insert does not move Asha's position.
3. If both insert at the same position, a fixed tie-break (lower `siteId` first) makes every client choose the same order.
4. Otherwise `a` is after `b`, so Asha's position moves right by the length of Ravi's text.
5. The example document is "cat".
6. Ravi inserts "the " at 0. The server applies it first: "the cat".
7. Asha inserted "s" at 3 (end of "cat") on the old version.
8. Transformed, her position becomes 3 + 4 = 7, so the result is "the cats" on every screen. Without the transform, it would be "thes cat".

**Data model in brief:**

| Store | Key | Holds | Why |
|---|---|---|---|
| `documents` | `doc_id` | owner, title, latest_version | Catalogue |
| `ops` | `(doc_id, version)` | op JSON, user, ts | History and replay |
| `snapshots` | `(doc_id, version)` | full document state | Fast load |
| `acl` | `(doc_id, principal)` | role: view, comment, edit | Permissions |
| Presence (memory) | `doc_id` | user cursors and colours | Live cursors, not stored |

How to read this table: the op log is the source of truth, snapshots are a speed-up, and presence is temporary. The key takeaway: you can rebuild any version from a snapshot plus the ops after it.

**Follow-up questions they will likely ask next:**
- *"How do live cursors work?"* Each client sends its cursor position on change (throttled to a few per second). The session server broadcasts it; nothing is saved, because cursors only matter right now.
- *"The session server crashes."* Clients reconnect; the router gives the doc to a new server, which loads the snapshot and replays the log. Clients resend any ops that were not acked, and version checks stop duplicates.
- *"OT or CRDT — which would you choose?"* For a server-based product like Docs, OT or a server-ordered CRDT both work. If offline editing or peer-to-peer matters, I would choose a CRDT library like Yjs, accepting more memory per document.
- *"How do comments stay attached to text when the text moves?"* A comment is anchored to a text range that is transformed like any other op, so it moves with the text.
- *"How do you handle 200 people in one document?"* Batch ops more, throttle cursor updates, and make most users view-only by default. One session server can still own the document.

**Common mistakes:**
- *"Lock the paragraph while someone edits."* It feels slow and breaks when users go offline. Use OT or CRDT.
- *"Last write wins on the whole document."* One user's work disappears. Merge at the operation level.
- *Saving the full document on every keystroke.* Huge write cost. Append small ops and snapshot sometimes.

**Product & business lens:**
- **Product feature:** real-time co-editing is the feature that moved teams from emailing files to shared documents.
- **Business result:** collaboration features drive team seats and paid workspace plans.
- **Cost of getting it wrong:** lost edits or two screens showing different text destroy trust in the tool.

> **Fun fact:** operational transformation was first described by Ellis and Gibbs in 1989, long before Google Docs. The same core idea still keeps two people's typing in sync today.

> **Say it in 2 minutes:** "Each document has one owner: a session server chosen by consistent hashing on the doc ID with a lease. Editors connect over WebSocket and send small ops that carry the version they were based on. The server transforms late ops against the ones already applied — operational transformation — appends them to an op log with the next version, acks the sender and broadcasts to others, so every screen converges. Opening a doc loads the latest snapshot plus the ops after it; we snapshot every thousand ops or so. In total it's about 600K ops a second, but only around 10 per document, so sharding by document works. Presence and cursors are in memory only. Offline edits are queued and transformed on reconnect; if offline matters a lot, I'd use a CRDT like Yjs instead."

---

# Part C — Most-asked LLD (low-level design) questions

**How LLD rounds work.** An LLD or "machine coding" round asks you to design classes, not servers. You get 60–90 minutes. You list the main objects, draw how they relate, code the core classes, and explain the design patterns you used. Interviewers check clean responsibilities (each class does one job), extension points (adding a new vehicle type or split type without rewriting), and correctness under concurrency. Mid-size product companies and some GCCs in India use this round often. Code here is JavaScript; the same ideas work in TypeScript or Java.

**The 5-step LLD approach (use it for every question below):**
1. **Clarify** the use cases and say what is out of scope.
2. **Find the nouns** (they become classes) and the verbs (they become methods).
3. **Draw the class picture**: who has whom, who uses whom.
4. **Code the core flow** first (park a car, book a seat), then the extras.
5. **Name the patterns** and the concurrency risk, and say how you would extend it.

## Q22. Design a parking lot (LLD).
`★★★ Must-know` · `Asked ~50/100 (est.)` · `India: Mid-product · Service · GCC` · `Also: Dubai · EU · US`

**What the interviewer is testing:** the classic first LLD question. They check if you can find the right classes (lot, floor, spot, vehicle, ticket), keep spot-picking and pricing **swappable**, and handle two gates trying to give the same spot at the same time.

**Ask these 5 questions first:**
1. Which vehicle types (bike, car, truck) and which spot sizes? Can a bike park in a car spot?
2. How many floors, entry gates and exit gates?
3. How is the fee calculated: per hour, flat, different per vehicle type?
4. Do we need a display board showing free spots per floor?
5. Payment at exit only, or also prepaid and passes?

**Class picture:**

```mermaid
flowchart TD
  PL["ParkingLot - floors, gates, park, unpark"] --> FL["Floor - spots, freeCount"]
  FL --> SP["Spot - id, size, vehicle"]
  PL --> ST["SpotStrategy - pick a spot"]
  PL --> PR["PricingStrategy - fee for a stay"]
  PL --> TK["Ticket - spot, vehicle, inAt"]
  TK --> VH["Vehicle - number, type, size"]
  EG["EntryGate"] --> PL
  XG["ExitGate - takes payment"] --> PL
  FL --> DB["DisplayBoard - observer of free counts"]
```

*What to notice:* the lot does not decide *how* to pick a spot or *how* to price. It asks two strategy objects. That is what makes the design easy to extend.

**Key classes in JavaScript:**

```js
import { randomUUID } from 'node:crypto';

class Spot {
  constructor(id, size) { Object.assign(this, { id, size, vehicle: null }); }
  fits(v) { return this.vehicle === null && this.size >= v.size; }
}

class NearestFirst { // SpotStrategy: first free spot that fits, lowest floor first
  pick(floors, v) {
    for (const floor of floors) {
      const spot = floor.spots.find((s) => s.fits(v));
      if (spot) return spot;
    }
    return null;
  }
}

class ParkingLot {
  constructor(floors, spotStrategy, pricing) {
    Object.assign(this, { floors, spotStrategy, pricing, tickets: new Map() });
  }
  park(vehicle, now = Date.now()) {
    const spot = this.spotStrategy.pick(this.floors, vehicle);
    if (!spot) throw new Error('LOT_FULL');
    spot.vehicle = vehicle;
    const ticket = { id: randomUUID(), spot, vehicle, inAt: now };
    this.tickets.set(ticket.id, ticket);
    return ticket;
  }
  unpark(ticketId, now = Date.now()) {
    const t = this.tickets.get(ticketId);
    if (!t) throw new Error('INVALID_TICKET');
    t.spot.vehicle = null;
    this.tickets.delete(ticketId);
    return this.pricing.fee(t.vehicle, now - t.inAt); // PricingStrategy
  }
}
```

**What this code does, line by line:**
1. `randomUUID` gives each ticket a unique ID.
2. A `Spot` knows its size and which vehicle is in it (or `null` if free).
3. `fits` says yes only if the spot is free and big enough. Sizes are numbers (bike 1, car 2, truck 3), so a bike fits a car spot.
4. `NearestFirst` is one spot strategy. It walks floors from the lowest and returns the first spot that fits.
5. If no floor has a spot, it returns `null`.
6. `ParkingLot` gets its floors and **two strategies** from outside. That is dependency injection (passing helpers in instead of creating them inside).
7. `park` asks the strategy for a spot, throws `LOT_FULL` if none, marks the spot taken, and creates a ticket with the entry time.
8. The ticket is saved in a map so the exit gate can find it.
9. `unpark` finds the ticket, frees the spot and removes the ticket.
10. The fee comes from the pricing strategy, given the vehicle and the time parked. An `HourlyPricing` class could do `Math.ceil(ms / 3_600_000) * rate[v.type]`.

**Design patterns used:**
- **Strategy** — spot selection and pricing. Weekend pricing or "EV spots first" is a new class, not a change to `ParkingLot`.
- **Factory** — a `VehicleFactory.create(type, number)` builds the right vehicle with the right size.
- **Observer** — floors notify display boards when the free count changes.
- **Singleton (and why to avoid it)** — some candidates make `ParkingLot` a singleton. Say that dependency injection is better, because singletons make testing and multi-lot support hard.

**Follow-up questions they will likely ask next:**
- *"Two entry gates pick the same spot at the same moment."* In one Node process the code runs one at a time, so it is safe. With many servers and a database, assign with an atomic update: `UPDATE spots SET vehicle = $1 WHERE id = $2 AND vehicle IS NULL`, and retry with the next spot if zero rows change.
- *"How do you find a free spot fast in a 5,000-spot lot?"* Keep a free list (or a min-heap by distance) per floor and per size. Picking becomes O(1) or O(log n) instead of scanning all spots.
- *"Add electric vehicle charging spots."* Add a `ChargingSpot` type and an `EVFirst` strategy. The lot class does not change. That is the open/closed principle (open to extension, closed to change).
- *"Monthly passes?"* Add a `PassPricing` strategy that returns 0 for valid pass holders, or check passes before pricing at the exit gate.
- *"Lost ticket?"* Look up the vehicle number in active tickets, and charge a fixed "lost ticket" fee as a business rule.

**Common mistakes:**
- *One giant `ParkingLot` class with all the logic.* It is hard to test and extend. Split responsibilities.
- *Hard-coding pricing with `if` chains per vehicle type.* Every new rule changes old code. Use a pricing strategy.
- *Ignoring concurrency.* Interviewers almost always ask about two gates. Have the atomic update ready.

> **Say it in 2 minutes:** "My classes are ParkingLot, Floor, Spot, Vehicle, Ticket, and two strategies: SpotStrategy and PricingStrategy. Park asks the spot strategy for a free spot that fits — sizes are numbers so a bike can use a car spot — marks it taken and returns a ticket with the entry time. Unpark frees the spot and asks the pricing strategy for the fee. Because both are injected, adding EV spots or weekend pricing is a new class, not a change. Floors notify display boards as observers. For many gates on many servers, I assign with an atomic database update where the spot is still empty, and keep per-floor free lists so picking is fast."

## Q23. Design BookMyShow (LLD).
`★★☆ Should-know` · `Asked ~40/100 (est.)` · `India: Mid-product · Service` · `Also: Dubai`

**What the interviewer is testing:** the class-level version of Q14. They check the domain model (movie, theatre, screen, show, seat, booking), a **seat lock** that is swappable (in-memory for tests, Redis in production), and the booking state flow.

**Ask these 5 questions first:**
1. Search by city and movie, or only booking?
2. Can a user book many seats at once? All-or-nothing?
3. How long is a seat held while paying?
4. Which seat types and prices (recliner, premium, normal)?
5. Cancellations and refunds in scope?

**Class picture:**

```mermaid
flowchart TD
  M["Movie"] --> SH["Show - movie, screen, startTime"]
  TH["Theatre - city, screens"] --> SC["Screen - seats"]
  SC --> SE["Seat - row, number, type"]
  SH --> SS["ShowSeat - seat, price, status"]
  BS["BookingService - start, confirm, cancel"] --> LK["SeatLockProvider - lock, unlock"]
  BS --> BK["Booking - user, show, seats, status"]
  BS --> PY["PaymentService"]
  BK --> SH
```

*What to notice:* `Seat` is the physical chair; `ShowSeat` is that chair for one show, with its own price and status. The lock provider is an interface, so the storage can change.

**Key classes in JavaScript:**

```js
class InMemorySeatLock { // SeatLockProvider: swap for RedisSeatLock in production
  constructor(ttlMs) { this.ttlMs = ttlMs; this.locks = new Map(); }

  lock(showId, seatIds, userId, now = Date.now()) {
    const keys = seatIds.map((s) => `${showId}:${s}`);
    const busy = keys.some((k) => {
      const l = this.locks.get(k);
      return l && l.until > now && l.userId !== userId;
    });
    if (busy) return false; // all or nothing
    keys.forEach((k) => this.locks.set(k, { userId, until: now + this.ttlMs }));
    return true;
  }

  heldBy(showId, seatId, userId, now = Date.now()) {
    const l = this.locks.get(`${showId}:${seatId}`);
    return Boolean(l && l.userId === userId && l.until > now);
  }
}

class BookingService {
  constructor(seatLock) { this.seatLock = seatLock; this.bookings = new Map(); }

  start(show, seatIds, userId) {
    if (seatIds.some((id) => show.booked.has(id))) throw new Error('SEAT_TAKEN');
    if (!this.seatLock.lock(show.id, seatIds, userId)) throw new Error('SEAT_LOCKED');
    const id = `${show.id}-${userId}-${Date.now()}`;
    const booking = { id, show, seatIds, userId, status: 'PENDING' };
    this.bookings.set(id, booking);
    return booking;
  }
}
```

**What this code does, line by line:**
1. `InMemorySeatLock` keeps locks in a map: key `show:seat` → who holds it and until when.
2. `lock` builds one key per seat.
3. It checks if any seat is held by *another* user and the hold has not expired.
4. If any seat is busy, it returns `false` and locks nothing — all or nothing.
5. Otherwise it locks every seat with an expiry time (`now + ttlMs`). Expired entries are simply ignored, so they free themselves.
6. `heldBy` checks, at confirm time, that this user still holds the seat.
7. `BookingService` gets the lock provider from outside (dependency injection).
8. `start` first rejects seats already booked for this show.
9. Then it tries to lock all seats. If locking fails, the user sees "seat locked by someone else".
10. It creates a `PENDING` booking. `confirm(bookingId)` (not shown) checks `heldBy` for every seat, marks them booked, sets status `CONFIRMED` and unlocks. If the lock expired, it sets `EXPIRED` and refunds.

**Design patterns used:**
- **Strategy / interface** — `SeatLockProvider` with in-memory and Redis versions. Tests use memory; production uses Redis `SET NX EX`.
- **State** — the booking moves `PENDING → CONFIRMED` or `PENDING → EXPIRED / CANCELLED`. Only allowed moves are accepted.
- **Observer** — on confirm, listeners send the ticket SMS and email.
- **Facade** — `BookingService` hides lock, payment and notification details from the controller.

**Follow-up questions they will likely ask next:**
- *"Two users click the same seat at the same moment."* In one Node process the lock code runs one call at a time, so the first wins. Across servers, the Redis lock (`SET NX` in a Lua script for many seats) gives the same guarantee.
- *"Where do you store booked seats permanently?"* In a `show_seats` table with a status per seat. Confirm uses a conditional update, so the database is the final guard even if the lock layer fails.
- *"How do you add dynamic pricing (higher price for weekend shows)?"* Price lives on `ShowSeat`, set by a `PricingStrategy` when the show is created. Booking code just reads it.
- *"User closes the app during payment."* The lock expires after the TTL and the seats free themselves. The pending booking moves to `EXPIRED` by a cleanup job.
- *"How would you test this?"* Inject a fake clock (`now`) so tests can jump past the TTL without waiting. That is why the methods take `now` as a parameter.

**Common mistakes:**
- *No `ShowSeat` class.* Putting status on `Seat` means a seat booked for the 6 p.m. show looks booked for the 9 p.m. show too.
- *Lock without expiry.* Abandoned bookings lock seats forever.
- *Booking logic inside the controller.* It mixes HTTP and business rules. Keep a service class.

> **Say it in 2 minutes:** "The domain is Movie, Theatre, Screen, Seat, Show and ShowSeat — the seat for a specific show with its own price and status. BookingService depends on a SeatLockProvider interface: in-memory for tests, Redis SET NX with TTL in production. Start checks the seats are not booked, locks all of them or none, and creates a PENDING booking. Confirm checks the user still holds every lock, marks the seats booked with a conditional update in the database, sets CONFIRMED, unlocks, and observers send the ticket. If the lock expired, the booking goes to EXPIRED and we refund. Booking status is a small state machine, and time is injected so tests can skip past the TTL."

## Q24. Design Splitwise (LLD).
`★★☆ Should-know` · `Asked ~40/100 (est.)` · `India: Mid-product · Service` · `Also: EU · US`

**What the interviewer is testing:** a clean expense model with **swappable split types** (equal, exact, percent), correct money maths (no lost paise), balances per user, and the "simplify debts" algorithm. Machine-coding rounds often ask you to make it run end to end.

**Ask these 5 questions first:**
1. Split types: equal, exact amounts, percentages, shares?
2. Groups only, or also one-to-one expenses?
3. One currency or many?
4. Do we need "simplify debts" (fewest payments to settle)?
5. Can expenses be edited or deleted later?

**Class picture:**

```mermaid
flowchart TD
  U["User"] --> G["Group - members, expenses"]
  G --> E["Expense - paidBy, amount, splits"]
  E --> SS["SplitStrategy - equal, exact, percent"]
  ES["ExpenseService - add, balances, simplify"] --> G
  ES --> BL["Balance book - net per user"]
  ES --> SM["DebtSimplifier - fewest transfers"]
```

*What to notice:* how to split is a strategy; who owes whom is a separate balance book. Adding a "shares" split type does not touch the balance code.

**Key classes in JavaScript (amounts in paise):**

```js
const splitStrategies = {
  EQUAL: (amount, users) => {
    const base = Math.floor(amount / users.length);
    let extra = amount - base * users.length; // leftover paise go to the first users
    return users.map((u) => ({ u, share: base + (extra-- > 0 ? 1 : 0) }));
  },
  EXACT: (amount, users, shares) => users.map((u, i) => ({ u, share: shares[i] })),
};

class ExpenseBook {
  net = new Map(); // userId -> paise (+ gets money back, - owes money)

  add(paidBy, amount, users, type = 'EQUAL', shares = []) {
    const parts = splitStrategies[type](amount, users, shares);
    const total = parts.reduce((s, p) => s + p.share, 0);
    if (total !== amount) throw new Error('SPLIT_DOES_NOT_ADD_UP');
    this.#change(paidBy, amount);
    parts.forEach((p) => this.#change(p.u, -p.share));
  }

  #change(user, delta) { this.net.set(user, (this.net.get(user) ?? 0) + delta); }

  simplify() { // greedy: biggest debtor pays biggest creditor
    const cr = [...this.net].filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
    const dr = [...this.net].filter(([, v]) => v < 0).sort((a, b) => a[1] - b[1]);
    const out = [];
    for (let i = 0, j = 0; i < cr.length && j < dr.length; ) {
      const pay = Math.min(cr[i][1], -dr[j][1]);
      out.push({ from: dr[j][0], to: cr[i][0], amount: pay });
      cr[i][1] -= pay;
      dr[j][1] += pay;
      if (cr[i][1] === 0) i++;
      if (dr[j][1] === 0) j++;
    }
    return out;
  }
}
```

**What this code does, line by line:**
1. `splitStrategies` maps a split type to a function. Adding `PERCENT` or `SHARES` is one more entry.
2. `EQUAL` divides in whole paise. ₹100 (10,000 paise) among 3 gives 3,333 each with 1 paisa left over.
3. The leftover paise go one each to the first users, so the shares add up exactly (3,334 + 3,333 + 3,333).
4. `EXACT` uses the amounts given by the user.
5. `net` keeps one number per user: positive means others owe them, negative means they owe.
6. `add` gets the parts from the chosen strategy and checks they add up to the amount. This catches wrong exact or percent inputs.
7. The payer's net goes up by the full amount; each person's net goes down by their share (the payer's own share cancels out).
8. `#change` is a private helper that updates one user's net balance.
9. `simplify` splits users into creditors (sorted biggest first) and debtors (biggest debt first).
10. The loop matches the biggest debtor with the biggest creditor and pays the smaller of the two amounts.
11. Whoever reaches zero is done, and the loop moves to the next person. The result has at most (people − 1) payments.

**Worked example:** Asha pays ₹900 for dinner for Asha, Ravi and Meera (equal). Then Ravi pays ₹300 for a cab for Ravi and Meera. Net: Asha +600, Ravi −300 + 150 = −150, Meera −300 − 150 = −450. Simplify: Meera pays Asha ₹450, Ravi pays Asha ₹150. Two payments.

**Design patterns used:**
- **Strategy** — each split type is a function or class with the same signature.
- **Factory** — `ExpenseFactory.create(type, …)` validates input per type (percentages must add to 100).
- **Observer** — on a new expense, notify group members.
- **Command (optional)** — each expense is a command that can be undone (delete expense = apply the reverse).

**Follow-up questions they will likely ask next:**
- *"Why integers (paise) instead of rupees with decimals?"* Floating-point numbers cannot store values like 0.1 exactly, so sums drift. Integers in paise are exact, and you format only for display.
- *"Is greedy simplify the minimum number of payments?"* Not always. Finding the true minimum is NP-hard in general (it needs trying many groupings). Greedy gives at most n − 1 payments and is what most apps do in practice.
- *"An expense is edited."* Apply the reverse of the old expense, then apply the new one. Keep both in the history, so balances can always be explained.
- *"Multiple currencies?"* Keep balances per currency, and convert only when the user asks to settle in one currency, using a stored exchange rate with its date.
- *"How do you store this in a database?"* Tables `expenses(id, group_id, paid_by, amount, type)` and `expense_splits(expense_id, user_id, share)`. Balances can be computed from splits or cached per group with a version.

**Common mistakes:**
- *Using floats.* ₹100 split three ways becomes 33.33 × 3 = 99.99 and a paisa disappears.
- *Storing pairwise "A owes B" rows for every expense.* The data grows fast and is hard to simplify. Keep net balances, and derive pairwise views.
- *Not validating splits.* An exact split of ₹90 for a ₹100 expense must be rejected.

> **Say it in 2 minutes:** "The core objects are User, Group, Expense and a SplitStrategy for equal, exact and percent, plus a balance book that keeps one net amount per user in paise. Adding an expense asks the strategy for shares, checks they add up to the amount — leftover paise go to the first users — credits the payer and debits each participant. Simplify debts separates creditors and debtors, sorts both, and repeatedly lets the biggest debtor pay the biggest creditor, giving at most n minus 1 payments; the true minimum is NP-hard, so greedy is the practical choice. Edits are a reverse plus a new expense, so history explains every balance. New split types are just new strategies."

## Q25. Design an elevator system (LLD).
`★★☆ Should-know` · `Asked ~35/100 (est.)` · `India: Mid-product · GCC` · `Also: EU · US`

**What the interviewer is testing:** modelling **state** (moving up, moving down, idle, doors open), a **dispatch strategy** for choosing which elevator answers a call, and a scheduling rule that does not starve anyone. They check that you separate the controller from each elevator.

**Ask these 5 questions first:**
1. How many elevators and floors?
2. Hall calls (up / down buttons on a floor) and car calls (floor buttons inside)?
3. What is the goal: shortest wait, least energy, or fairness?
4. Special modes: maintenance, fire alarm, VIP?
5. Capacity or weight limits?

**Class picture:**

```mermaid
flowchart TD
  SYS["ElevatorSystem - receives hall calls"] --> DS["DispatchStrategy - pick best car"]
  SYS --> EL["Elevator - floor, direction, stops"]
  EL --> ST["State - idle, moving, doors open, maintenance"]
  EL --> DR["Door"]
  EL --> PN["Inside panel - car calls"]
  HP["Hall panel - up and down buttons"] --> SYS
  EL --> DSP["Display - floor and direction"]
```

*What to notice:* the system only decides *which* elevator. Each elevator decides *how* to serve its own stops.

**Key classes in JavaScript:**

```js
class Elevator {
  constructor(id) { Object.assign(this, { id, floor: 0, dir: 0, stops: new Set() }); }

  addStop(f) {
    this.stops.add(f);
    if (this.dir === 0) this.dir = Math.sign(f - this.floor); // idle: start moving
  }

  step() { // one tick. LOOK rule: keep direction while stops remain ahead
    if (this.stops.delete(this.floor)) return 'DOORS_OPEN';
    const ahead = [...this.stops].some((f) => (f - this.floor) * this.dir > 0);
    if (!ahead) this.dir = this.stops.size ? -this.dir : 0; // turn around or rest
    this.floor += this.dir;
    return this.dir === 0 ? 'IDLE' : 'MOVING';
  }
}

class Dispatcher { // DispatchStrategy: lowest cost elevator for a hall call
  constructor(elevators, floors) { Object.assign(this, { elevators, floors }); }

  cost(e, floor, dir) {
    const dist = Math.abs(e.floor - floor);
    if (e.dir === 0) return dist; // idle: just the distance
    const onTheWay = e.dir === dir && (floor - e.floor) * e.dir >= 0;
    return onTheWay ? dist : dist + 2 * this.floors; // U-turn costs more
  }

  assign(floor, dir) {
    const byCost = (a, b) => this.cost(a, floor, dir) - this.cost(b, floor, dir);
    const best = [...this.elevators].sort(byCost)[0];
    best.addStop(floor);
    return best.id;
  }
}
```

**What this code does, line by line:**
1. An `Elevator` has a current floor, a direction (`1` up, `-1` down, `0` idle) and a set of stops.
2. `addStop` adds a floor. If the elevator is idle, it starts moving towards that floor.
3. `step` is one clock tick. If the current floor is a stop, it removes the stop and opens the doors.
4. It checks if any stop is still ahead in the current direction.
5. If none is ahead, it turns around (if stops remain behind) or becomes idle (if no stops). This is the **LOOK** algorithm: like SCAN, but it turns at the last request, not at the top floor.
6. It moves one floor and reports its state.
7. `Dispatcher` holds all elevators and the floor count.
8. `cost` for an idle elevator is just the distance.
9. For a moving elevator, if the call is ahead and in the same direction, it is "on the way" and costs only the distance.
10. Otherwise the elevator must finish its trip and come back, so we add a penalty of two full trips.
11. `assign` sorts elevators by cost, gives the call to the cheapest one and returns its ID.

**Design patterns used:**
- **State** — each elevator state (idle, moving, doors open, maintenance) allows different actions. For example, it cannot move while doors are open.
- **Strategy** — dispatch rules (nearest car, least loaded, energy saving) are swappable classes.
- **Observer** — displays and hall panels listen for floor and direction changes.
- **Command** — each button press is a request object that can be queued and logged.

**Follow-up questions they will likely ask next:**
- *"Why not serve requests first-come-first-served?"* The elevator would zigzag up and down, wasting time. LOOK serves everything in one direction first, then turns, which cuts total travel.
- *"Can a request starve?"* With LOOK, a stop is served within at most one full up-and-down trip, so no request waits forever. A pure "nearest stop first" rule can starve far floors.
- *"Morning rush: everyone goes up from the ground floor."* Add a rush-hour strategy that parks idle elevators at the ground floor and splits floors into zones per elevator.
- *"Fire alarm?"* Switch every elevator to an emergency state: cancel all stops, go to the ground floor, open doors and stop taking calls. The state pattern makes this a clean switch.
- *"How would you test this?"* Drive the `step()` clock manually in tests and assert the floor sequence for a given set of calls. No real timers are needed.

**Common mistakes:**
- *One class that does everything.* Mixing dispatch, movement and doors makes every change risky. Separate system, elevator and strategy.
- *Ignoring direction in dispatch.* Picking the nearest elevator even when it is moving away gives long waits.
- *Real `setTimeout` loops in the core logic.* They make tests slow and flaky. Use a tick method and drive it from outside.

> **Say it in 2 minutes:** "I separate an ElevatorSystem that receives hall calls, a DispatchStrategy that picks which car answers, and Elevators that serve their own stops. Each elevator keeps a floor, a direction and a set of stops, and moves with the LOOK rule: keep going while stops remain ahead, then turn around or go idle. That avoids zigzagging and stops any request from starving. The default dispatcher scores each car: distance if idle, distance if the call is on its way in the same direction, and a big penalty if it must turn around. States — idle, moving, doors open, maintenance, emergency — control what's allowed, so the fire mode is just a state change. A tick method instead of real timers makes it easy to test."

---

# Grill drills

### Grill: Seat booking under a rush
1. **Q:** How do you stop two users from booking the same seat? → **A:** I hold seats with an atomic Redis `SET NX EX` (one Lua script for many seats, all or none). On payment, Postgres marks the seat booked with a conditional update. Redis is the fast gate and the database is the final judge, so even a Redis bug cannot cause a double booking.
2. **Q:** Why not use only database row locks? → **A:** They work fine at normal traffic and are simpler. At a Tatkal-style rush of ~40K calls/s, lock waits pile up and slow the whole database. Redis absorbs the rush so the database sees only real bookings.
3. **Q:** 1M users arrive at 10:00:00. What protects the system? → **A:** A virtual waiting room admits users at the rate the booking service can handle, say 2K per second, and shows everyone else their position. Static pages come from the CDN, and per-user limits plus CAPTCHA slow bots. Everyone gets a fast answer instead of a timeout.
4. **Q:** Payment succeeds after the hold expired and someone else took the seat. → **A:** The conditional update fails, so the booking moves to refund-pending and the refund starts at once. The payment page extends the hold while payment runs, so this case is rare. I would track its rate as a metric.
5. **Q:** How do you prove it works before the real rush? → **A:** Load test at ~1.5x the expected peak with a production-like setup. During the test I kill a Redis primary and check for zero double bookings by comparing bookings with seat rows. I also watch p99 hold latency and the waiting-room admit rate.

### Grill: Chat at WhatsApp scale
1. **Q:** How does a message reach a user on another server? → **A:** A Redis registry maps each online user to their gateway. The chat service looks up the receiver's gateway and publishes the message on that gateway's pub/sub channel. The gateway pushes it down the open WebSocket.
2. **Q:** How do you keep messages in order? → **A:** The chat service gives each message a per-chat sequence number when it saves it. Clients sort by that number, never by phone time, because phone clocks drift. A client message ID makes retries safe.
3. **Q:** A gateway with 50K connections crashes. What happens? → **A:** Messages were saved before the "sent" tick, so nothing is lost. The 50K clients reconnect with random backoff to other gateways and sync from their last sequence number per chat. Users see a short "connecting…" and then everything arrives.
4. **Q:** A group has 100K members. → **A:** Fan-out on write would turn one message into 100K deliveries. For big groups, gateways subscribe to the group channel and offline members pull on sync, which is fan-out on read. Small groups still use fan-out on write because it is simpler and faster.
5. **Q:** How do you measure health? → **A:** Delivery latency p99 (send to "delivered" tick), message loss checks via sequence gaps, reconnect rate, and connections per gateway pod. A spike in sequence gaps on clients is an early sign of a routing bug.

### Grill: LLM gateway cost and safety
1. **Q:** Why does the company need an LLM gateway? → **A:** Without it, every team handles keys, retries, PII masking and cost on its own, and nobody sees the total bill. A gateway gives one place for routing, fallback, budgets and audit. Teams also get provider fallback for free.
2. **Q:** How do you rate-limit LLM calls? → **A:** By tokens or money, not request count, because one call can cost 100 times another. The gateway reserves an estimate in Redis before the call and settles the real usage after. One Lua script keeps it atomic across pods.
3. **Q:** Finance wants a 50% cost cut. → **A:** First find the biggest line — usually tokens on a few high-volume features. Route easy calls (around 60%) to a small model and cache exact repeats; in our numbers this cuts cost from ~$0.0165 to ~$0.0074 per call. The trade-off is a small quality risk, so I prove it with evals on each route.
4. **Q:** The primary provider is down mid-stream. → **A:** Before the first token, the gateway can safely fail over to a second provider. After tokens have been sent, switching would mix two answers, so we end the stream with a clear error and let the client retry. The circuit breaker then sends new calls to the fallback at once.
5. **Q:** How do you stop PII leaking to providers? → **A:** Mask PII (names, phone numbers, PAN, account numbers) before the call, and allow only approved providers and regions for each tenant's data class. Logs store masked prompts with short retention, and every call is audited by team and key.

---

## Cheat sheet

```mermaid
flowchart LR
  A["Clarify 5 questions"] --> B["Numbers"]
  B --> C["Name the family"]
  C --> D["Diagram plus write and read flow"]
  D --> E["Hard parts and curveballs"]
```

**Question → building block → hardest part:**

| Question | Key building block | Hardest part | Read |
|---|---|---|---|
| Rate limiter | Token bucket in Redis Lua | Atomic count across pods, Redis down | Q1 |
| Payments / UPI | Ledger + idempotency + outbox | Unknown state, reconciliation | Q2 |
| Notifications | Priority queues + vendor failover | OTP never delayed, no duplicates | Q3 |
| RAG chatbot | Hybrid retrieval with ACL filter | Quality proof with evals | Q4 |
| Autocomplete | Pre-computed prefix → top 10 | Freshness and speed per keystroke | Q5 |
| Job scheduler / webhooks | Lease + idempotent workers + DLQ | No double run, slow endpoints | Q6 |
| Multi-agent | Supervisor graph + budgets + HITL | Control and evaluation | Q7 |
| URL shortener | Counter ranges + Base62 + cache | Collisions, analytics at scale | Q8 |
| Agentic loan / KYC | Agent prepares, rules and humans decide | Audit, PII, decision rights | Q9 |
| Chat | WebSocket gateways + registry + seq | Routing, order, offline sync | Q10 |
| LLM gateway | Router + token budgets + fallback | Cost and PII | Q11 |
| Distributed cache | Consistent hashing + LRU + replicas | Hot keys, stampede, invalidation | Q12 |
| News feed | Hybrid fan-out + feed cache of IDs | Celebrities | Q13 |
| Seat booking / Tatkal | Atomic hold with TTL + waiting room | No double booking in the rush | Q14 |
| Food delivery | Order state machine + Redis GEO | Rider assignment, GPS load | Q15 |
| Flash sale | Bucketed Redis stock + queue | Overselling, hot key | Q16 |
| Ride hailing | Geo cells in memory + driver lock | Matching without double assign | Q17 |
| Video streaming | Transcode pipeline + HLS + CDN | Bandwidth cost, live peak | Q18 |
| Logging / metrics | Agent → Kafka → hot store + S3 | Spikes, cardinality, cost | Q19 |
| File storage | Chunks by hash + change log | Sync conflicts | Q20 |
| Collaborative editor | One owner per doc + OT or CRDT | Concurrent edits | Q21 |
| LLD | Strategy, State, Observer | Extensible classes, concurrency | Q22–Q25 |

How to read this table: before any mock, cover the last three columns and say them from memory for each question. The third column is where the deep dive will go, so it deserves the most practice. Blueprint questions (Q1–Q9) have full designs behind the links in their cards.

**10 one-line facts:**
1. A design round scores thinking: requirements, numbers, flow, depth, trade-offs, operations — plus cost and rollout at Lead level (C1).
2. Every question is one of 8 families; the family gives the building block and the hard part (C2).
3. Curveball pattern: find → number → lever → trade-off → verify (C3).
4. Average QPS ≈ requests per day ÷ 10⁵; peak 2–5x, Indian rush events 10–50x ([framework](README.md)).
5. Contention (seats, stock): atomic hold with TTL in Redis, final conditional update in Postgres (Q14, Q16).
6. Money: idempotency key + double-entry ledger + reconciliation; amounts in paise integers (Q2, Q24).
7. Real-time: WebSocket gateways + user-to-gateway registry + server sequence numbers (Q10).
8. High-rate locations or logs never go into the main database row by row: memory or Kafka first (Q15, Q17, Q19).
9. Media bytes skip your API: pre-signed URLs to S3, CDN for delivery (Q18, Q20).
10. AI designs are judged on budgets, evals, PII and human approval — not on the model name (Q4, Q7, Q11).

**Top 5 questions to practise aloud:** Q1 rate limiter · Q2 payments · Q10 chat · Q14 seat booking · Q11 LLM gateway.

## Revision ladder

- **Day 1:** C1, C2, C3 (do every quick check) · Q10, Q14, Q16 — draw each architecture and both flows from memory.
- **Day 3:** Q1–Q9 cards (then open two blueprints fully) · Q11, Q12, Q13 · Q22 parking lot code from memory.
- **Day 7:** Q15, Q17–Q21 · Q23–Q25 · the three grill drills aloud · redraw the 8-families picture and fill the cheat sheet table with the last three columns covered.
