# Must-Know First — The Non-Negotiables

> **Tracking:** `Version: v3.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`

**Why this chapter matters:** Every interview checks the same small set of basics first. If you cannot explain these basics in 30 seconds, the panel stops trusting your other answers.

**In this chapter you will learn:**

- The must-know topics of all three volumes. Each one has a 30-second explanation and one picture or table.
- The one line to say in the interview for each topic.
- The top 10 coding questions (JS, React, Node) and the top 10 design questions.
- The 7 architecture pictures to draw from memory, and the 15 questions you will almost surely get.
- 5 numbers to remember, and 5 mistakes that get senior people rejected.

---

## How to use this chapter

This chapter is a short summary of the whole four-volume book. Nothing here is new. Every topic has a link to the chapter that teaches it fully. If that chapter is in another volume, the printed link shows "Vol 2" or "Vol 3".

```mermaid
flowchart TD
  S["How much time do you have?"] -->|"30 minutes"| A1["Read the Say it lines of each section"]
  A1 --> A2["Say the 15 question hooks aloud"]
  A2 --> A3["Read the 5 mistakes"]
  S -->|"2 hours"| B1["Read all volume sections fully"]
  B1 --> B2["Answer every Quick check without looking"]
  B2 --> B3["Redraw the 7 pictures on blank paper"]
  B3 --> B4["Solve 2 coding questions and speak 1 design question"]
  A3 --> D["Mark every topic you could not explain in 30 seconds"]
  B4 --> D
  D --> P["Marked topics become your study plan"]
```

| Path | When | What you do | Time |
|---|---|---|---|
| **30-minute path** | Morning of the interview, or in the cab | Read the **Say it** lines of all sections. Say the 15 question hooks aloud, 20 seconds each. Read the 5 mistakes. | ~30 min |
| **2-hour path** | Day 1 of preparation, and the night before | Read everything. Answer all Quick checks on paper. Redraw the 7 pictures. Solve 2 coding questions. Speak 1 design question aloud for 10 minutes. | ~2 hours |

**How to read this table:**

1. The 30-minute path is for *remembering*. You studied the volumes already. You only need the words ready.
2. The 2-hour path is for *testing yourself*. You answer, draw and code without looking.
3. Every mistake you make shows which full chapter you must open again.
4. If you have never read the volumes, do the 2-hour path first.

- **Day 1:** read this chapter once. Mark every line you cannot explain aloud in 30 seconds. Those marks are your study plan.
- **Night before the interview:** redraw the 7 pictures on blank paper. Say the 15 answer hooks aloud. Tick the Quick revision table at the end.
- **Badges:** a red **TOP** badge in the book means "asked in about 80 or more of 100 interviews" (our estimate). An amber **MUST** badge means "other must-know topic".
- **Links are clickable** in the PDF and the HTML. Tap any **Read** link to open the full chapter.

**What each topic gives you:**

1. **30 seconds** — what it is, why it exists, how it works, and an example. Simple words.
2. One picture or table.
3. **Say it** — the line to say in the interview.
4. **Read** — the link to the full chapter.

---

## Volumes 1 and 2 must-knows (JavaScript, Node, React and frontend)

> **Think first:** You write `setTimeout(fn, 0)`. On the next line you write `Promise.resolve().then(fn2)`. Which function runs first? Why? If you are not sure, read this section slowly.

### 1.1 The browser event loop: microtasks vs macrotasks

**30 seconds:** JavaScript runs on one thread (one worker that does one thing at a time). The **event loop** (the part that decides what runs next) follows a fixed order:

1. It runs all normal code first. We call this **sync** code (code that runs straight away, line by line).
2. When that code is finished, it runs **every** waiting **microtask** (a small job from a promise `.then()` or the code after `await`).
3. Then the browser may paint (redraw) the screen.
4. Then it takes **one** **macrotask** (a bigger job, like a `setTimeout` callback).
5. Then it goes back to step 2.

This order lets promise chains finish quickly, before slower work like timers and painting. Example: a `.then()` written *after* a `setTimeout(0)` still runs *before* it.

> **In simple words:** normal code first, then all promise jobs, then one timer job.

```mermaid
sequenceDiagram
  participant S as Call stack
  participant M as Microtask queue
  participant R as Render
  participant T as Macrotask queue
  S->>S: 1. Run all sync code
  S->>M: 2. Stack empty, so run EVERY microtask
  M->>R: 3. Paint if the screen changed
  R->>T: 4. Pick only ONE macrotask
  T->>S: 5. Run it, then go back to step 2
```

> **Predict the output:**

```js
console.log('A');
setTimeout(() => console.log('B'), 0);
Promise.resolve().then(() => console.log('C'));
console.log('D');
```

**What this code does, line by line:**

1. Prints `A` at once. It is sync code.
2. Puts the `B` callback in the macrotask queue. It must wait for a full loop turn.
3. Puts the `C` callback in the microtask queue. It runs as soon as the sync code is done.
4. Prints `D` at once. It is also sync code.

**Watch it move:**

| Step | Call stack | Microtask queue | Macrotask queue | Printed so far |
|---|---|---|---|---|
| 1 | main script | `C` | `B` | A, D |
| 2 | empty | `C` → run | `B` | A, D, C |
| 3 | `B` callback | empty | empty | A, D, C, B |

**How to read this table:**

1. Read it row by row, like pictures in a comic.
2. Row 1: the main script is still running. So both callbacks only wait.
3. Row 2: the main script is done. So the microtask queue runs first.
4. Row 3: now the loop takes the one macrotask.

> **In simple words:** the queue a callback waits in decides its order. The line number and the delay do not.

> **Answers:** `A D C B`. Sync code first (A, D). Then all microtasks (C). Then one macrotask (B).

**Say it:** "Sync code runs first, then all microtasks, then paint, then one macrotask. So a promise callback always runs before a `setTimeout(0)`."

**Read:** [JavaScript Core — event loop and output puzzles](../JS/01-js-core-closures-this-prototypes-qna.md)

### 1.2 Scope, hoisting, TDZ and closures

**30 seconds:**

1. **Scope** means "where a variable can be used".
2. **Hoisting** means JavaScript knows about a variable before its line runs.
3. `var` has function scope (it can be used in the whole function). It is hoisted with the value `undefined`.
4. `let` and `const` have block scope (they can be used only inside their `{ }`).
5. `let` and `const` are hoisted too. But you cannot use them before their line. That gap is the **TDZ** (temporal dead zone — the time before the line where using the variable throws an error).
6. A **closure** is a function that remembers the variables from the place where it was created. It remembers them even after the outer function has finished.

Closures exist because in JS you can return a function and call it later. So the function must carry its variables with it. Example: `makeCounter()` returns a function. That function keeps adding 1 to its own private `count`. No other code can change that `count`.

> **In simple words:** a closure is a function with a small private bag of variables.

| | `var` | `let` | `const` |
|---|---|---|---|
| Scope | Whole function | Block `{ }` | Block `{ }` |
| Use before declaration | `undefined` | ReferenceError (TDZ) | ReferenceError (TDZ) |
| Reassign | Yes | Yes | No — but object contents can still change |
| In a `for` loop with `setTimeout` | One shared `i` → prints 3, 3, 3 | New `i` each round → 0, 1, 2 | Not for counters |

**How to read this table:**

1. The first two rows explain most interview puzzles.
2. `var` gives `undefined` if used early. This hides bugs.
3. `let` and `const` throw an error if used early. This shows bugs at once.
4. The last row is the famous closure puzzle. Each timer remembers `i`. With `var`, all three timers share the same `i`. With `let`, each timer gets its own `i`.
5. Use `const` by default. Use `let` only when you must change the value. Do not use `var`.

**Say it:** "A closure is a function plus the variables it remembers. I use it for private state, debounce and memoize. I watch for memory leaks when a closure holds a big object inside a listener that lives long."

**Read:** [JavaScript Core — scope, hoisting, TDZ and closures](../JS/01-js-core-closures-this-prototypes-qna.md)

### 1.3 How `this` is decided

**30 seconds:** `this` is the object a function is working on. It is decided by **how the function is called**. It is not decided by where the function is written. Check four rules in order (see the table). Arrow functions are different. They have no own `this`. They use the `this` of the code around them.

This matters because the same method can get a different `this` when you pass it to other code. Example: `button.addEventListener('click', user.save)` loses `user`. The browser now calls `save`, not `user.save()`. Fix it with `user.save.bind(user)` or with an arrow function.

> **In simple words:** look at the call, not the function. The call decides `this`.

| Order | How it is called | What `this` is | Example |
|---|---|---|---|
| 1 | With `new` | The new object | `new User()` |
| 2 | With `call`, `apply` or `bind` | The object you pass | `fn.call(obj)` |
| 3 | As a method | The object before the dot | `obj.save()` |
| 4 | Plain call | `undefined` in strict mode, global object otherwise | `save()` |

**How to read this table:**

1. Go from top to bottom. Stop at the first rule that matches the call.
2. `new` wins over everything.
3. `call`, `apply` and `bind` win over the dot.
4. A plain call is the last choice.
5. Most `this` bugs happen when rule 3 quietly becomes rule 4. That happens when you pass a method as a callback.

**Say it:** "`this` depends on how the function is called. The order is: new, then call, apply or bind, then the object before the dot, then the default. `call` and `apply` run the function now. `apply` takes the arguments as an array. `bind` returns a new function to call later."

**Read:** [JavaScript Core — `this`, prototypes and classes](../JS/01-js-core-closures-this-prototypes-qna.md)

### 1.4 Promises, async/await and the four combinators

**30 seconds:**

1. A **promise** is a box for a value that will come later.
2. `async/await` is a cleaner way to write the same promise code.
3. Put `try/catch` around `await`. If you do not, a failed promise becomes an "unhandled rejection" (an error that no code catches).
4. To run many promises together, use a **combinator** (a helper that waits for a group of promises).
5. Pick the combinator by asking: "What should happen if one promise fails?"

Example: a dashboard loads 6 widgets. One API is down. You still want the other 5 widgets. So `allSettled` is better than `all` here.

| Combinator | Finishes when | If one rejects | Use it for |
|---|---|---|---|
| `Promise.all` | All succeed | Rejects at once | Page needs every piece |
| `Promise.allSettled` | All finish | Never rejects; gives status per item | Dashboard widgets, bulk jobs |
| `Promise.race` | First one settles (success or fail) | Can reject first | Timeouts |
| `Promise.any` | First one succeeds | Rejects only if all fail (AggregateError) | Fastest mirror or region |

**How to read this table:**

1. The third column decides your choice.
2. `all` means "all or nothing".
3. `allSettled` means "tell me the result of each one".
4. `race` means "give me the first result, good or bad".
5. `any` means "give me the first good result".
6. None of them limits how many promises run at the same time. For 1,000 calls you need a **promise pool** (code that runs only N promises at a time). Without it, you send too many requests to the server at once.

> **In simple words:** choose the combinator by what you want when one call fails.

**Say it:** "I use `all` when I need every result. I use `allSettled` when some results are enough. I use `race` for timeouts and `any` for the fastest healthy source. For big lists I limit how many run at once with a promise pool."

**Read:** [JavaScript Core — promises and async/await](../JS/01-js-core-closures-this-prototypes-qna.md)

### 1.5 Why React re-renders, and how to stop extra renders

**30 seconds:** A **re-render** means React calls your component function again. It then compares the new output with the old one. It changes the real page only where the output is different. A component re-renders for three reasons:

1. Its own state changed.
2. A context (shared data passed down without props) that it reads changed.
3. Its parent re-rendered.

A re-render is not always slow. So first measure with the React Profiler (a tool that shows which components are slow). Fix the structure of your components first. Add `memo` last.

Example: the text of a search box is kept in the page component. So every key press re-renders a 500-row table on the same page. Move the text state into the search box component. Now the table does not re-render. No `memo` is needed.

> **In simple words:** keep state close to where it is used, and measure before you add `memo`.

```mermaid
flowchart TD
  T1["Own state changed"] --> R["Component re-renders"]
  T2["Context value changed"] --> R
  T3["Parent re-rendered"] --> R
  R --> P["Profile first: is it really slow?"]
  P -->|"yes"| F1["Move state down to where it is used"]
  F1 --> F2["Pass heavy parts as children"]
  F2 --> F3["Split a big context into small ones"]
  F3 --> F4["Last: memo, useMemo, useCallback"]
```

**Say it:** "A component re-renders because of its state, a context, or its parent. I profile first. Then I move state down, pass `children`, and split big contexts. Only after that do I add `memo`. The React Compiler can now add most memo code for me *(as of Dec 2026)*."

**Read:** [React Core — why components re-render](../react/01-react-core-hooks-and-fiber-qna.md)

### 1.6 Hooks and effects: cleanup, races and keys

**30 seconds:**

1. `useEffect` runs after the screen is painted.
2. Its **cleanup** function runs before the next effect, and when the component is removed.
3. Two fetches can **race** (both are running at the same time). The old, slow answer can arrive last and replace the new answer.
4. Fix the race: in the cleanup, cancel the old request with `AbortController`.
5. **Keys** tell React which list item is which. If you use the array index as the key, it breaks when items move. React then gives one item's state (like typed text) to another item.

The diagram shows a race. The user types fast. The cleanup of the old effect cancels the old request.

> **In simple words:** every effect cleans up after itself, and every list item needs a stable id as its key.

```mermaid
sequenceDiagram
  participant U as User
  participant C as Component
  participant A as API
  U->>C: 1. Types re
  C->>A: 2. Fetch re, slow
  U->>C: 3. Types react
  C->>C: 4. Cleanup cancels the fetch for re
  C->>A: 5. Fetch react
  A-->>C: 6. Only react results are shown
```

**Say it:** "Every effect that subscribes or fetches gets a cleanup. For fetch races I cancel the old request. For lists I use stable ids as keys. I never use the index when items can move."

**Read:** [React Core — hooks, effects and keys](../react/01-react-core-hooks-and-fiber-qna.md)

### 1.7 State management: server state vs client state

**30 seconds:**

1. Most "global state" is really **server state** — data that comes from the server, like lists, profiles and orders.
2. Server state needs caching, refetching and **dedupe** (sending one request when many components ask for the same data). A server-state library does this for you.
3. **Client state** is data that lives only in the browser, like an open popup, the theme or a cart draft. It is usually small.
4. Many Redux stores grow very big because they mix the two. People write loading flags and caching by hand. A server-state library gives this for free.

Example: in a Swiggy-like app, the restaurant list is server state. The "veg only" switch is client state.

> **In simple words:** data from the server goes to a server-state library. Small UI data stays local.

| Kind of state | Example | Best tool |
|---|---|---|
| Local UI | Input text, dropdown open | `useState` |
| Shared, rarely changes | Theme, logged-in user | Context |
| Shared, changes often | Cart, filters, multi-step form | Zustand or Redux Toolkit |
| Server data | Orders list, search results | TanStack Query (cache, refetch, dedupe) |

**How to read this table:**

1. First ask: "Does this data come from the server?" If yes, use the last row.
2. If no, ask: "How many components share it, and how often does it change?"
3. Start at the top row (`useState`). Move down only when you really need to.

**Say it:** "I keep server state and client state apart. Server data goes to TanStack Query. Small shared UI state goes to Context or Zustand. I pick Redux Toolkit when a big team needs strict rules and devtools."

**Read:** [React Core — choosing state management](../react/01-react-core-hooks-and-fiber-qna.md)

### 1.8 Rendering modes: CSR, SSR, SSG, ISR and Server Components

**30 seconds:** A rendering mode decides **where** and **when** the HTML of a page is made.

1. **SSG** (static site generation) makes the HTML once, at build time.
2. **ISR** (incremental static regeneration) makes it at build time and makes it again on a timer.
3. **SSR** (server-side rendering) makes it on the server for every request.
4. **CSR** (client-side rendering) makes it in the browser with JavaScript.
5. **RSC** (React Server Components) run only on the server. They send **no** component JavaScript to the browser.
6. SSR still sends the component JavaScript. The browser needs it to **hydrate** the page (attach click handlers so the page works).

The choice decides speed, server cost and SEO (how well search engines find the page). Example: an IRCTC-style train search page is different for each user and each request, so it uses SSR. Its "About us" page is the same for everyone, so it uses SSG.

> **In simple words:** same for everyone → build once. Different per user → build per request. Needs clicks → client code.

| Mode | HTML made | Pick it when | Example page |
|---|---|---|---|
| SSG | At build | Same for everyone | Docs, marketing |
| ISR | At build, refreshed on a timer | Changes every few minutes | Product listing |
| SSR | On every request | Per user or per request | Account dashboard |
| CSR | In the browser | Highly interactive widget | Chart editor |
| RSC | On the server, zero client JS | Data-heavy parts that need no clicks | Order history table |

**How to read this table:**

1. Go down the rows as the page becomes more personal and more fresh.
2. Higher rows are cheaper and faster. A **CDN** (a network of servers near users that stores copies of files) can serve them.
3. In the Next.js App Router you mix modes on one page. Server Components are the default. Small Client Components handle only the buttons and inputs.

**Picture 7 — Next.js frontend architecture** (draw from memory):

```mermaid
flowchart TD
  B["Browser: shell plus Client Components"] --> CDN["CDN: JS, CSS, SSG and ISR pages"]
  CDN --> PX["Proxy or middleware: auth check, locale"]
  PX --> RSC["Next.js server: RSC fetch, SSR, stream with Suspense"]
  RSC --> CA[("Data cache: tagged, revalidate")]
  RSC --> BFF["BFF: Route Handlers, Server Actions"]
  B -->|"SSE for AI chat"| BFF
  BFF --> API["Node APIs and AI services"]
  MFE["Remote MFEs: Module Federation"] -.-> B
```

**Say it (Picture 7):** "Server Components fetch data on the server and send no JavaScript. Only the interactive parts are Client Components. The CDN serves static and ISR pages. Per-user parts stream in with Suspense. A BFF (backend for frontend — a small server made only for this UI) uses Route Handlers or Server Actions. It keeps tokens away from the browser and shapes the data. AI answers stream to the browser over SSE (server-sent events — a one-way stream from server to browser)."

**Say it (rule):** "Static if it is the same for all. ISR if it changes on a schedule. SSR per user. CSR for widgets. SSR still sends component JavaScript to hydrate. Server Components send none."

**Your project:** TELUS 70+ language translation platform on Next.js + Node.js; Fuel-ix shared UI design system. · **Read:** [Next.js & Micro-Frontends — rendering modes and RSC](../react/02-nextjs-rsc-and-microfrontends.md)

### 1.9 Micro-frontends: when they are worth it

**30 seconds:**

1. A **micro-frontend** (MFE) splits one web app into parts. Different teams build and release each part alone.
2. It solves a **team** problem, not a speed problem.
3. It has costs: bigger downloads, library version clashes, and harder testing.
4. How it works: a **host** app loads **remote** parts while the page runs. This uses **Module Federation** (a bundler feature for loading code from another app). Shared libraries like React load only once.
5. It is worth it only when many teams are blocked by one shared release.

Example: a bank portal where the loans, cards and payments teams each release their own section every week.

> **In simple words:** use MFEs when teams block each other, not when pages are slow.

| Situation | Choice |
|---|---|
| 1–3 teams, one release train | Monorepo with modules — no MFE |
| Many teams blocked by each other's releases | MFE with Module Federation |
| Legacy app you must wrap fast | iframe or route-level split |

**How to read this table:**

1. The left column is about *people*, not code.
2. If your problem is slow pages, MFEs make it worse.
3. Pick MFE only when teams waiting for each other's releases is the real problem.

**Say it:** "Micro-frontends fix team blocking, not performance. I load React only once, as a shared single copy. MFEs talk through events or the URL, not shared stores. That way I do not build a distributed monolith (many parts that must still change together)."

**Read:** [Next.js & Micro-Frontends — when MFEs are justified](../react/02-nextjs-rsc-and-microfrontends.md)

### 1.10 Web performance and browser security

**30 seconds:** Google's **Core Web Vitals** are three speed numbers measured from real users:

1. **LCP** (Largest Contentful Paint) — how fast the main content shows.
2. **INP** (Interaction to Next Paint) — how fast the page reacts to a click or key press.
3. **CLS** (Cumulative Layout Shift) — how much the layout jumps while loading.

Three security words you must know:

1. **XSS** (cross-site scripting) — an attacker's script runs inside your page.
2. **CSRF** (cross-site request forgery) — another site sends a request that uses your user's cookie.
3. **CORS** (cross-origin resource sharing) — a browser rule about which sites may *read* a response. It does not stop a request from reaching your server.

These matter for business. A slow LCP loses users and search rank. One XSS hole can steal every logged-in session.

| Item | Good target | First fix |
|---|---|---|
| LCP — largest content paint | ≤ 2.5 s | Preload the hero image, server-render above the fold |
| INP — reaction to input | ≤ 200 ms | Split long tasks, `useTransition`, less JS |
| CLS — layout shift | ≤ 0.1 | Fixed sizes for images and ads |
| XSS | Zero | Escape output, no raw HTML, CSP header |
| CSRF | Zero | SameSite cookie + CSRF token |
| Token storage | — | httpOnly, Secure cookie — not localStorage (any XSS can read it) |

**How to read this table:**

1. The top three rows are about speed. The bottom three are about safety.
2. The speed targets are the "good" level for 75% of real users. So measure real users, not only Lighthouse (a test tool in Chrome).
3. "Above the fold" means the part of the page you see without scrolling.
4. A **CSP** (Content Security Policy) header tells the browser which scripts it may run.
5. The rows are linked. XSS is what makes tokens in localStorage dangerous. An httpOnly cookie cannot be read by JavaScript.

> **In simple words:** measure the three speed numbers, fix the worst one, and keep tokens where scripts cannot read them.

**Say it:** "I measure LCP, INP and CLS from real users. Then I fix the worst one. Tokens go in httpOnly SameSite cookies. I escape all output, and a CSP header blocks injected scripts."

**Read:** [Frontend Architecture, Performance, Security & Testing](./04-month3-theory-and-applied-ai/02-frontend-react-nextjs-mfe.md)

### 1.11 The Node.js event loop and the thread pool

**30 seconds:**

1. Your JavaScript code in Node runs on one thread.
2. **libuv** is the C library inside Node. It waits for network **I/O** (input/output — reading and writing data) using the operating system.
3. Some slow jobs — file reads, DNS lookup, crypto, zlib (compression) — run on a small **thread pool**. It has 4 threads by default.
4. The event loop goes round in fixed **phases** (steps). See the diagram.
5. After **every** callback, Node first runs all `process.nextTick` jobs. Then it runs all promise jobs.
6. Never block the loop with heavy CPU work. While your code is busy, no other request can run.

Example: hashing a password with sync `bcrypt`, or parsing a 50 MB JSON on the main thread. Every other request on that pod waits during those seconds.

> **In simple words:** Node does waiting in the background, but your JS code runs one piece at a time — so keep each piece short.

```mermaid
flowchart TD
  T["1. Timers: setTimeout, setInterval"] --> PC["2. Pending callbacks"]
  PC --> PO["3. Poll: wait for and run I/O callbacks"]
  PO --> CH["4. Check: setImmediate"]
  CH --> CL["5. Close callbacks"]
  CL --> T
  MQ["After every callback: nextTick queue, then promises"] -.-> PO
  TP["libuv thread pool: fs, dns.lookup, crypto, zlib"] -.-> PO
```

**Say it:** "Node runs my JavaScript on one thread, but I/O does not use that thread. The phases go timers, then poll, then check. After every callback, Node runs nextTick jobs and then promise jobs. CPU-heavy work goes to worker_threads or another service, never the main loop."

**Read:** [Node.js Internals — event loop and libuv](../nodejs/01-nodejs-internals-eventloop-streams.md)

### 1.12 Streams, backpressure and graceful shutdown

**30 seconds:**

1. A **stream** moves data in small pieces (chunks). So a 2 GB file does not fill the memory.
2. **Backpressure** means the reader tells the writer "slow down". In Node, `write()` returns `false`. You then wait for the `drain` event before writing more.
3. `pipeline()` handles backpressure for you. It also cleans up all streams if one fails.
4. **Graceful shutdown** means stopping without breaking users' requests. Kubernetes sends **SIGTERM** (a "please stop" signal) before it stops a pod. Then your service:
   - stops taking new requests,
   - finishes the requests already running,
   - closes database connections,
   - exits.

Without graceful shutdown, every deploy breaks some users' requests halfway. For a payment API, that means support calls asking "did my payment go through?".

> **In simple words:** move big data in small pieces, and stop the server politely.

```mermaid
sequenceDiagram
  participant K as Kubernetes
  participant N as Node pod
  participant D as DB pool
  K->>N: 1. SIGTERM, pod removed from Service
  N->>N: 2. Readiness fails, server.close stops new requests
  N->>N: 3. Finish requests that are still running
  N->>D: 4. Close DB and Redis connections
  N->>K: 5. Exit 0 before the grace period, default 30 s
```

**Say it:** "I use `pipeline` so backpressure and errors are handled. On SIGTERM I fail the readiness check and close the server. I finish running requests, close the pools, and exit inside the grace period."

**Read:** [Node.js Internals — streams and graceful shutdown](../nodejs/01-nodejs-internals-eventloop-streams.md)

> **Quick check:**
> 1. What prints: `setTimeout(() => log(1)); Promise.resolve().then(() => log(2)); log(3);`?
> 2. Why does a `for (var i…)` loop with `setTimeout` print 3, 3, 3?
> 3. Name the three reasons a React component re-renders.
> 4. Which `Promise` combinator never rejects?
> 5. RSC vs SSR — which one sends component JavaScript to the browser?
> 6. In Node, which runs first after a callback: `process.nextTick` or a promise `.then`?

> **Answers:** 1. `3 2 1`. `log(3)` is sync code, so it runs first. The promise callback is a microtask, so it runs next. The timer is a macrotask, so it waits for the next loop turn. 2. `var` gives one shared `i` for the whole function. When the timers run, the loop has finished and `i` is 3. `let` fixes it because it makes a new `i` for each round. 3. Its own state changed, a context it reads changed, or its parent re-rendered. Changed props are not a separate reason, because new props come only when the parent re-renders. 4. `Promise.allSettled`. It waits for every promise and reports each one as "fulfilled" or "rejected", so it has no reason to reject. 5. SSR. It sends the component JavaScript so the page can hydrate and become clickable. Server Components run only on the server and send only their output. 6. `process.nextTick`. Node keeps a separate nextTick queue and runs it before the promise queue, after every callback.

---

## Volume 3 must-knows (System design & architecture)

> **Think first:** A user taps "Pay" twice because the app was slow. Your server gets two identical requests. What stops the customer from paying twice?

### 2.1 How to answer any design question

**30 seconds:** The panel scores your **structure** before your tools. Follow these steps:

1. Ask about users, features, scale and **compliance** (legal and security rules).
2. Do quick **capacity maths** (rough numbers: requests per second, data size).
3. Draw the boxes and arrows.
4. Go deep on 2–3 risky parts.
5. End with the **trade-offs** (what you gained and what you gave up).

Do not name "Kafka + Pinecone" in the first minute. It shows you chose tools before you understood the problem. Example: a notification system for 10,000 users a day and one for 50 million users a day are very different designs. Only the questions in step 1 tell you which one you are building.

> **In simple words:** questions first, numbers second, picture third, tools last.

```mermaid
flowchart TD
  R["1. Requirements: users, features, compliance"] --> C["2. Capacity maths: req per sec, data size"]
  C --> P["3. High-level picture: boxes and arrows"]
  P --> D["4. Data model and API"]
  D --> DD["5. Deep dive on 2 to 3 risky parts"]
  DD --> F["6. Failures and scaling"]
  F --> T["7. Trade-offs and what you would do next"]
```

**Say it:** "First I fix the requirements and the numbers. Then I draw the picture. Then I go deep where it can break. I end with the trade-offs I chose."

**Read:** [System Design: The 45-Minute Framework](../system-design/README.md) · [How to Answer Any Interview Question](./01-market-playbook/04-how-to-answer-frameworks.md)

### 2.2 Microservices vs a modular monolith

**30 seconds:**

1. A **microservice** is a small service built around one business area, like orders or payments.
2. Each microservice has its own database. Each one is released alone.
3. Microservices exist so that many teams can release and scale their part without waiting for each other.
4. The cost: network failures, harder debugging, and more operations work.
5. A small team, or a team that does not yet understand the business areas well, should start with a **modular monolith**. This is one app, released as one unit, with clean separate modules inside.

Example: in a Flipkart-style sale, the catalogue service can grow to 20 pods. The returns service can stay at 2 pods.

> **In simple words:** microservices solve team and scale problems, but they add network problems. Start simple.

**Picture 5 — Microservices reference architecture** (draw from memory):

```mermaid
flowchart TD
  C["Web and mobile clients"] --> GW["API gateway: auth, rate limit, routing"]
  GW --> OS["Order service"]
  GW --> PS["Payment service: Idempotency-Key"]
  OS --> ODB[("Order DB plus outbox table")]
  PS --> PDB[("Payment DB")]
  OS --> RC[("Redis: cache-aside")]
  ODB -->|"relay publishes"| MQ["Broker: RabbitMQ or Kafka"]
  MQ --> NS["Notification service: idempotent consumer"]
  MQ --> DLQ["DLQ: poison messages"]
  GW -.-> OBS["Observability: logs, metrics, traces"]
```

**Say it (Picture 5):** "I split services by business area. Each service owns its database. I use sync calls only where the user is waiting. Other work goes out as events. I use an outbox to publish events safely, and consumers that handle the same message twice without harm. Bad messages go to a DLQ (dead-letter queue — a side queue for messages that keep failing). Every call has a timeout and a circuit breaker. One trace id follows the request from start to end."

**Say it (rule):** "Split by business area, own data, release alone. For a small team or an unclear business area, I start with a modular monolith."

**Your project:** your real stack — Node.js, Postgres, Redis, RabbitMQ; Cvent Passkey/Pago AWS APIs. · **Read:** [Microservices Architecture & Patterns](./04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md)

### 2.3 Sync vs async communication

**30 seconds:**

1. A **sync** call (REST or gRPC) waits for the answer. Use it only when the user is waiting for that answer.
2. An **async** message is sent as an **event** through a **broker** (a message server, like RabbitMQ or Kafka). The sender does not wait.
3. How it works: the order service publishes "OrderPlaced" and replies to the user at once. The SMS, email and analytics services each read the event when they are ready.
4. So one slow service does not slow down the whole chain.

Example: the SMS provider is down for 5 minutes. Orders still succeed. The SMS goes out a little late.

> **In simple words:** if the user is not waiting for it, send it as an event.

| | Sync (REST, gRPC) | Async (events through a broker) |
|---|---|---|
| User waits? | Yes | No |
| If the other side is down | Your call fails | Message waits in the queue |
| Coupling | Tight — both must be up | Loose |
| Example | Check balance before pay | Send SMS after payment |

**How to read this table:**

1. Ask the first row's question for every arrow in your design.
2. If the user is not waiting, make that arrow an event.
3. Async has costs too. You need retries, a DLQ, and consumers that can safely see the same message twice.
4. But async turns "the other service is down" from an outage into a delay.

**Say it:** "I use REST or gRPC where the user waits, and events for everything else. Every sync call gets a timeout and a circuit breaker."

**Read:** [Microservices — sync vs async](./04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md)

### 2.4 Resilience: timeouts, retries, circuit breaker, bulkhead

**30 seconds:** One slow service can make every caller wait and get stuck. Four tools protect you:

1. A **timeout** limits how long you wait for an answer.
2. A **retry** tries again. Use **backoff** (wait longer each time) and **jitter** (add a small random wait). This stops thousands of clients retrying at the same moment.
3. A **circuit breaker** stops calling a failing service for a short time.
4. A **bulkhead** gives each dependency its own small pool of connections. So one bad dependency cannot use all of them.

Example: a slow KYC vendor takes 30 s per call. With no timeout, every waiting request holds a connection. Soon the whole loan app stops answering, even pages that never call KYC.

**Watch it move — circuit breaker:**

| Step | State | What happens |
|---|---|---|
| 1 | Closed | Calls go through; failures are counted |
| 2 | Closed → Open | 50% of the last 20 calls failed — trip the breaker |
| 3 | Open | Calls fail fast for 30 s, no load on the sick service |
| 4 | Half-open | Let 1 test call through |
| 5 | Closed or Open | Test passes → close; test fails → open again |

*(50% and 30 s are common starting settings. Tune them for each service.)*

**How to read this table:**

1. "Closed" means the circuit is normal and calls pass. (Like an electric circuit: closed = current flows.)
2. When too many calls fail, the breaker "opens". Now calls return an error at once, without waiting.
3. This helps both sides. Your callers get a quick error or a fallback answer. The sick service gets time to recover.
4. "Half-open" is a careful test: "Are you better now?" Only then does full traffic return.

**Reliability multiplies:** 4 sync services at 99.9% each give about 99.6% for the whole chain (0.999 × 0.999 × 0.999 × 0.999). Every extra sync step lowers availability. This is one more reason to use events.

> **In simple words:** never wait forever, retry carefully, and stop calling a service that is clearly down.

**Say it:** "Every call has a timeout. I retry only safe operations, with backoff and jitter. A circuit breaker returns an error quickly when a service is down. Bulkheads make sure one slow dependency cannot take down the whole service."

**Read:** [Microservices — resilience](./04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md)

### 2.5 Saga: transactions across services

**30 seconds:**

1. A **transaction** is a group of database changes that all succeed or all fail together.
2. You cannot keep one transaction open across many services. **2PC** (two-phase commit — a protocol that locks all databases until all agree) is slow and breaks easily.
3. A **saga** is a chain of small local transactions, one per service.
4. If a later step fails, the saga runs **compensations** (undo steps) for the earlier steps.
5. For money flows, use an **orchestrator**. This is one service that drives the steps and saves where it is. So it can continue after a crash.
6. The other style is **choreography**. Each service reacts to the previous service's event. It is simpler for 2–3 steps, but hard to follow for long flows.

The diagram shows a food order. The card is declined after the stock was already reserved.

> **In simple words:** do each step separately, and keep an undo step ready for each one.

```mermaid
sequenceDiagram
  participant O as Orchestrator
  participant OR as Order service
  participant IN as Inventory service
  participant PY as Payment service
  O->>OR: 1. Create order PENDING
  O->>IN: 2. Reserve stock
  O->>PY: 3. Charge card
  PY-->>O: 4. Card declined
  O->>IN: 5. Compensate, release stock
  O->>OR: 6. Compensate, mark order CANCELLED
```

**Say it:** "A saga is a chain of local transactions with undo steps. I use an orchestrator for money flows. I do not use 2PC across services."

**Read:** [Microservices — saga](./04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md)

### 2.6 Outbox and idempotency

**30 seconds:** Networks lose replies. The server did the work, but the client never heard back, so it tries again. Two patterns make this safe:

1. **Outbox:** save the business row and the event row in **one** database transaction. A **relay** (a small background job) publishes the event later. So you never save without publishing, and never publish without saving.
2. **Idempotency** (doing it twice gives the same result as doing it once): the client sends an `Idempotency-Key` (a unique id for this request). The server saves the key together with its response.
3. When a retry comes with the same key, the server returns the saved response. It does not charge again.

Example: a UPI-style payment app on weak 4G retries the same request. The key turns that retry into "show me the receipt", not "pay again".

> **In simple words:** save data and event together, and remember each request id so a repeat does no new work.

```mermaid
sequenceDiagram
  participant C as Client
  participant P as Payment API
  participant DB as Postgres
  C->>P: 1. POST pay, Idempotency-Key k1
  P->>DB: 2. One transaction - payment row, key k1, response, outbox event
  P-->>C: 3. 200 receipt, but the network loses it
  C->>P: 4. Retry with the same key k1
  P->>DB: 5. Key k1 found
  P-->>C: 6. Return the saved receipt, no new charge
```

**Say it:** "I save the row and the event in one transaction. Consumers skip event ids they have already handled. The same Idempotency-Key returns the saved reply. 'Exactly-once' really means at-least-once delivery plus idempotent processing."

**Read:** [Microservices — outbox and idempotency](./04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md) · [Design: Idempotent Payments & Ledger](./05-month4-staff-system-design/06-idempotent-payment-and-ledger-system.md)

### 2.7 RabbitMQ vs Kafka vs SQS

**30 seconds:**

1. **RabbitMQ** is a task queue with smart routing rules. A message is deleted once it is handled.
2. **Kafka** is an **append-only log** (a list where new messages are only added at the end). Messages stay for days. Many consumers can read them, and read them again later (**replay**).
3. **SQS** is Amazon's managed queue. You run no servers.
4. The choice is hard to change later. Your consumers, retries and message order all depend on it.

Example: "send this invoice PDF" is a task, so use RabbitMQ or SQS. "Every order event, read by billing, analytics and fraud teams" is a stream, so use Kafka.

> **In simple words:** a queue is a to-do list; Kafka is a diary that many people can read.

| | RabbitMQ | Kafka | SQS |
|---|---|---|---|
| Model | Queue with routing | Replayable log | Managed queue |
| After a consumer reads | Message removed | Message kept for days | Message removed |
| Best for | Jobs, commands, routing rules | Event streams, many readers, replay | Simple AWS jobs, no ops |
| Ordering | Per queue | Per partition | FIFO queues only |

**How to read this table:**

1. The second row is the main difference.
2. If a message should disappear when done, use a queue (RabbitMQ or SQS).
3. If many readers need the same history, or you may need to replay after a bug, use Kafka.
4. None of them keeps one global order. Design for order per key, like per order id or per account. In Kafka, a **partition** is one ordered part of a topic.

**Say it:** "RabbitMQ for task queues with routing. Kafka when many readers need a log they can replay. SQS when I am on AWS and want no servers to manage."

**Read:** [Microservices — RabbitMQ vs Kafka vs SQS](./04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md)

### 2.8 Databases and caching

**30 seconds:**

1. An **index** is like the index at the back of a book. It turns a full table scan into a quick lookup. It makes writes a little slower.
2. **Cache-aside** is the usual Redis pattern. Read the cache first. On a **miss** (not found), read the database and save the value in the cache with a **TTL** (time to live — when it expires).
3. On a write, update the database and then **delete** the cache key.
4. Why delete and not update? Two writes can race to update the cache, and the older value can win. A delete simply makes the next read load fresh data.

Example: a Zerodha-style user profile is read thousands of times for each write. Caching it removes most of the database load.

> **In simple words:** read from cache, fill it on a miss, and delete it when data changes.

```mermaid
sequenceDiagram
  participant A as App
  participant R as Redis
  participant D as Postgres
  A->>R: 1. GET user 42
  R-->>A: 2. Miss
  A->>D: 3. SELECT user 42
  D-->>A: 4. Row
  A->>R: 5. SET user 42 with TTL 5 min
  A->>D: 6. Later, UPDATE user 42
  A->>R: 7. DEL user 42 so the next read is fresh
```

**Say it:** "I add indexes for the queries I really run, and check them with EXPLAIN. I use cache-aside with a TTL. I delete the key on write. The tenant id is part of every cache key."

**Read:** [Databases & Caching — Postgres, MongoDB, Redis](./03-month2-lld-react-python-db/05-db-mongo-postgres-coding-drills.md)

### 2.9 AWS 3-tier VPC

**30 seconds:**

1. A **VPC** (virtual private cloud) is your private network on AWS.
2. Spread it across 3 **AZs** (availability zones — separate data centres in one region).
3. A **subnet** is a smaller part of the VPC. A **public** subnet can be reached from the internet. A **private** subnet cannot.
4. Only the load balancer and the **NAT** gateway (lets private servers call out to the internet, but not be called in) sit in public subnets.
5. App servers sit in private subnets. The database has no internet route at all.
6. Each layer accepts traffic only from the layer above. We do this with **security groups** (firewall rules attached to servers), linked one to the next.

Why? An attacker who reaches one layer still cannot jump to your data. And losing one data centre does not take you down. Example: a bank API on AWS lets only the app pods' security group reach the customer database. The internet cannot reach it.

> **In simple words:** only the front door is public; every inner room opens only for the room in front of it.

**Picture 6 — AWS 3-tier with EKS on a VPC** (draw from memory):

```mermaid
flowchart TD
  U["Users"] --> CF["CloudFront plus WAF: edge cache, block attacks"]
  subgraph VPC["VPC across 3 AZs"]
    ALB["ALB: public subnets"]
    EKS["EKS pods: private subnets, namespace per env"]
    RDS[("Aurora or RDS: isolated DB subnets")]
    RED[("ElastiCache Redis")]
    NAT["NAT gateway: outbound only"]
    VPE["VPC endpoints: S3, ECR, Bedrock"]
  end
  CF --> ALB
  ALB --> EKS
  EKS --> RDS
  EKS --> RED
  EKS --> NAT
  EKS --> VPE
  EKS --> SM["Secrets Manager plus KMS"]
```

**Say it (Picture 6):** "A VPC across three AZs. Only the ALB (application load balancer) and the NAT are in public subnets. Pods in private subnets accept traffic only from the ALB's security group. The database has no internet route. AWS services are reached through VPC endpoints. Secrets come from Secrets Manager. Pods get AWS permissions through IRSA (IAM roles for service accounts), so there are no fixed keys in code."

**Say it (rule):** "Public ALB, private app, isolated database, 3 AZs, security groups linked layer by layer."

**Your project:** Alkami SDK Dockerization and K8s ephemeral environments, used daily by 3,000+ FI customers; Cvent — cut cloud deployment cost by 15%. · **Read:** [AWS Architecture](../aws/01-aws-saa-and-microservices-qna.md) · [Docker & Kubernetes](../aws/02-kubernetes-eks-ephemeral-envs.md) · [Design: Ephemeral K8s Sandboxes (Alkami)](./05-month4-staff-system-design/03-alkami-k8s-ephemeral-sandboxes.md)

### 2.10 Kubernetes probes

**30 seconds:**

1. A **probe** is a small health check. Kubernetes runs it on your pod every few seconds, using HTTP or a command.
2. There are three probes. Each asks a different question (see the table).
3. Each probe does a different thing when it fails.
4. If you mix them up, you get a **restart storm** (all pods restarting again and again), or traffic sent to pods that are not ready.

Example: a Node service needs 40 s to load its caches. With no startup probe, the liveness probe kills it at 30 s. It never comes up.

> **In simple words:** startup = "booted?", readiness = "can take traffic?", liveness = "stuck?".

| Probe | Question it asks | If it fails | Never do this |
|---|---|---|---|
| Startup | "Has the app finished booting?" | Keep waiting, then restart | Skip it for slow-boot apps |
| Readiness | "Can you take traffic now?" | Remove pod from the load balancer | — |
| Liveness | "Are you stuck forever?" | Restart the container | Check the DB here — a DB blip restarts every pod |

**How to read this table:**

1. The third column is the key difference.
2. When readiness fails, the result is gentle. The pod just stops getting traffic.
3. When liveness fails, the result is hard. The container is killed and restarted.
4. So check shared things (database, Redis) only in readiness. Liveness should only check "is this process alive?".

**Say it:** "Startup protects the boot. Readiness controls traffic. Liveness restarts the container. And liveness never checks the database."

**Read:** [Docker & Kubernetes — probes](../aws/02-kubernetes-eks-ephemeral-envs.md)

### 2.11 Leadership answers: STAR + L

**30 seconds:** For every "Tell me about a time when…" question, answer with **STAR + L**:

1. **S**ituation — where you were.
2. **T**ask — what you had to do.
3. **A**ction — what *you* did. Spend about 60% of your time here.
4. **R**esult — what happened. Use only numbers you can prove.
5. **L**earning — what you learned.

Say "I", not "we". The panel uses these questions to check if you can lead without being told what to do. So they listen for *your* decisions. Example: "We built a design system" tells them nothing. "I chose to build a shared UI design system first, because 8 developers were rebuilding the same components" shows how you think.

> **In simple words:** short setup, long "what I did", short result, one learning.

| Part | Share of time | Example (Fuel-ix) |
|---|---|---|
| Situation | 10% | Enterprise AI platform, many teams |
| Task | 10% | Lead an 8-dev team |
| Action | 60% | What *I* decided: shared UI design system, AI usage analytics, RAG prompt management |
| Result | 10% | Delivered; Spotlight & Client Excellence Awards |
| Learning | 10% | What I would do differently |

**How to read this table:**

1. The middle column is a time plan for an answer of about 2 minutes.
2. Many people spend a full minute on the Situation and rush the Action. Do the opposite.
3. The Learning line makes a senior answer sound like a lead's answer. It shows you think about your work and improve.

**Say it:** "I give the situation and task in two lines. Then I explain what I did, the result, and what I learned."

**Read:** [How to Answer Any Interview Question](./01-market-playbook/04-how-to-answer-frameworks.md) · [STAR Stories & Leadership Questions](./06-month5-behavioral-and-mocks/01-star-stories-and-resume-audit.md)

> **Quick check:**
> 1. A user taps Pay twice. What stops a double charge?
> 2. Why must the liveness probe not check the database?
> 3. Kafka or RabbitMQ, when three teams need to replay last week's order events?
> 4. Four sync services each at 99.9% — roughly what is the availability of the whole chain?
> 5. In a saga, the card is declined after stock was reserved. What happens?
> 6. On a write with cache-aside, do you update or delete the cache key?

> **Answers:** 1. An Idempotency-Key, saved with the response in the same transaction. The second request finds the key and returns the saved receipt, so there is no second charge. 2. A short database problem would fail liveness on every pod at the same time. Kubernetes would restart all of them, and a 5-second problem becomes a full outage. 3. Kafka. It keeps messages in the log for days after they are read, so each team can go back and replay. RabbitMQ deletes a message once it is handled. 4. About 99.6% (0.999⁴). In a sync chain every service must be up, so their availabilities multiply. 5. The orchestrator runs the undo steps in reverse order: release the stock, then mark the order cancelled. There is no global rollback, so each step needs its own undo. 6. Delete it. A delete cannot leave an old value behind when two writes race. The next read simply loads fresh data.

---

## Volume 4 must-knows (Applied AI & agents)

> **Think first:** A bank chatbot gives a confident but wrong interest rate. Is that a model problem, a data problem or a design problem? How would you find out?

### 3.1 LLM, tokens and the context window

**30 seconds:**

1. An **LLM** (large language model) predicts the next **token**. A token is a piece of a word. 1 token is about ¾ of an English word.
2. The **context window** is all the text the model can see in one call.
3. The model has no memory between calls. Anything it "remembers" is text your code sent again.
4. You pay for every token — input tokens and output tokens are priced separately.
5. A big window still "loses" facts placed in the middle. So send less text, and better text.

Example: a support bot sends the full 40-message chat history on every turn. It pays for those same tokens again and again.

> **In simple words:** the model only knows what you send it, and you pay for every word you send.

| Term | Plain meaning | Number to remember |
|---|---|---|
| Token | Word piece | 1 token ≈ ¾ English word |
| Context window | Everything the model can see in one call | ~200K to 1M tokens *(as of Dec 2026)* |
| Cost | Input tokens × input price + output tokens × output price | Output usually costs more per token |

**How to read this table:**

1. The three rows are linked.
2. Every word in the window is tokens. Every token adds cost and **latency** (waiting time).
3. So the first way to cut cost in RAG and agents is not a cheaper model. It is sending fewer, more useful tokens.

**Say it:** "An LLM predicts the next token. It sees only its context window. I pay for every token in and out, so I control cost by sending fewer, better tokens."

**Read:** [AI Foundations in Plain English](./04-month3-theory-and-applied-ai/00-ai-foundations-plain-english.md)

### 3.2 Embeddings, hallucination, and prompt vs RAG vs fine-tune

**30 seconds:**

1. An **embedding** turns text into a list of numbers (a **vector**). Texts with similar meaning get similar numbers, so they sit close together.
2. We measure how close two vectors are with **cosine similarity** (a score that is high when two vectors point the same way).
3. A **hallucination** is an answer that sounds sure but is wrong.
4. It happens because the model always writes the most likely next words, even when it does not know the fact.
5. You reduce hallucination with **grounding** (giving the model real source text), citations, a "say not found" rule, and evals. You can never make it zero.

Example: asked about a bank's new FD rate that it has never seen, the model may invent a number that sounds right. So you fetch the real rate sheet and make the model quote from it.

> **In simple words:** the model guesses well, but it still guesses — give it the real facts.

| Need | Choose | Why |
|---|---|---|
| Better instructions or format | Prompt | Cheapest, try first |
| Facts that change or are private | RAG | Fetch fresh facts at question time |
| Fixed behaviour, style or format for many calls | Fine-tune | Changes how the model behaves, not what it knows today |

**How to read this table:**

1. Go from top to bottom. Stop at the first row that solves your need. Each row down costs more time and money.
2. A **prompt** is the instruction text you send.
3. **Fine-tuning** means training the model more on your own examples.
4. A common mistake is fine-tuning to "teach facts". The facts become old at the next policy change, and you cannot show a source. Facts belong in RAG. Fine-tuning is for *how* the model answers.

**Say it:** "Prompt first. RAG for facts that change. Fine-tune for behaviour, style or format. I reduce hallucination with grounding, citations, a 'say not found' rule and evals — but never to zero."

**Read:** [AI Foundations — embeddings, hallucination, prompt vs RAG vs fine-tune](./04-month3-theory-and-applied-ai/00-ai-foundations-plain-english.md)

### 3.3 RAG: the production pipeline

**30 seconds:** **RAG** (retrieval-augmented generation) finds the right private text **chunks** (small pieces of documents) at question time. The LLM then answers **only** from those chunks, with **citations** (links to the source). It exists because the model does not know your private, changing data — your policies, tickets and runbooks. RAG has two pipelines:

1. **Offline** (before any question): documents are cleaned, cut into chunks, turned into embeddings, and saved in an index.
2. **Online** (when a user asks): the question is searched, the best chunks are picked, and the model answers from them.

Example: an HR bot answers "How many leaves carry forward?" It quotes the 2026 leave policy page it just found, with a link.

> **In simple words:** first find the right pages, then let the model answer only from those pages.

**Picture 1 — RAG pipeline: ingest and query** (draw from memory):

```mermaid
flowchart TD
  subgraph OFF["Offline ingest"]
    D["Sources: PDFs, wiki, tickets"] --> W["Workers: parse, redact PII, chunk"]
    W --> E["Embed plus tenant and ACL tags"]
  end
  subgraph ON["Online query"]
    U["User question plus JWT"] --> RW["Rewrite plus tenant filter"]
    RW --> HS["Hybrid search: BM25 plus vector, RRF"]
    HS --> RR["Reranker: top 30 to top 5"]
    RR --> G["LLM: answer with citations or not found"]
  end
  E --> IX[("Index: pgvector plus keyword")]
  IX --> HS
```

**Say it (Picture 1):** "There are two pipelines. Offline, a queue sends documents to workers. They read the file, hide PII (personal data), cut it into chunks, tag each chunk with tenant and ACL (who may see it), embed it and save it in the index. Online, I build the tenant filter from the user's token. I run keyword search (BM25) and vector search in parallel. I merge them with RRF and rerank to the best 5. The LLM answers with citations, or says 'not found'."

**Your project:** Fuel-ix — RAG prompt management on an enterprise AI platform; ADEPT — RAG for log triage. · **Read:** [RAG End-to-End](./04-month3-theory-and-applied-ai/01-applied-ai-rag-multi-agent.md) · [Design: Multi-Tenant RAG Platform (Fuel-ix)](./05-month4-staff-system-design/01-fuelix-multi-tenant-rag-platform.md)

### 3.4 Hybrid search and reranking, in plain words

**30 seconds:** Run two searches at the same time, then merge them, then pick the best.

1. **Keyword search** (BM25 — a classic word-matching score) finds exact words, like a loan code "HL-204".
2. **Vector search** finds the same meaning in other words, like "home loan rate".
3. **RRF** (reciprocal rank fusion) merges the two ranked lists. Each chunk gets `1 / (60 + rank)` points from each list. So chunks that rank well in both lists win.
4. A **reranker** is a slower, more careful model. It reads the question and each chunk together. It picks the best 5 from the top ~30.

> **In simple words:** two searches find candidates, RRF merges them, and the reranker picks the best few.

**Worked example (RRF, k = 60):**

| Chunk | Keyword rank | Vector rank | RRF score | Result |
|---|---|---|---|---|
| A | 1 | 3 | 1/61 + 1/63 = 0.0323 | Wins — good in both |
| B | — | 1 | 1/61 = 0.0164 | Second |
| C | 2 | — | 1/62 = 0.0161 | Third |

**How to read this table:**

1. RRF uses only the **rank** (position in the list), not the raw score.
2. That is why it can merge two searches whose scores use different scales.
3. Chunk A wins without being first in either list. Both searches agree it is good.
4. A dash means that search did not find the chunk. So it gets no points from that list.

**Say it:** "Keyword search finds exact words. Vector search finds meaning. I merge them with RRF. Then a reranker reads the question and each chunk together and keeps the best 5."

**Read:** [RAG End-to-End — hybrid search and rerank](./04-month3-theory-and-applied-ai/01-applied-ai-rag-multi-agent.md)

### 3.5 Tenant isolation in RAG

**30 seconds:** A **tenant** is one customer company on a shared platform. In a shared index, tenant A must never see tenant B's chunks.

1. Your code reads the tenant id and roles from the signed token. It never takes them from the request body, because a user can change the body.
2. It adds the tenant and **ACL** (access control list — who may see what) as a filter **inside** the search query.
3. If you search everything first and filter later, the top results may all be tenant B's. A bug or a cache can then leak them.
4. Every cache key must include the tenant id.

Example: two banks share one RAG platform. A user from bank A asks "What is our NPA policy?". They must see only bank A's document, even if bank B's document is a closer match.

> **In simple words:** filter by tenant inside the search, never after it.

```mermaid
flowchart TD
  Q["Question plus JWT"] --> T["Read tenant id and roles from the token"]
  T --> GOOD["Right: search WHERE tenant equals A AND role allowed"]
  T --> BAD["Wrong: search everything, filter later"]
  GOOD --> OK["Only tenant A chunks reach the LLM"]
  BAD --> LEAK["Tenant B chunks can leak via bug or cache"]
  OK --> CK["Cache key includes tenant id"]
```

**Say it:** "The tenant and ACL filter goes inside the search query, never after it. Every cache key includes the tenant."

**Read:** [RAG End-to-End — tenant isolation](./04-month3-theory-and-applied-ai/01-applied-ai-rag-multi-agent.md) · [Production Incident Scenarios — RAG leak](./04-month3-theory-and-applied-ai/04-real-world-scenarios-2025-2027.md)

### 3.6 The AI agent loop and tool calling

**30 seconds:** An **agent** is an LLM + tools + a loop. **Tool calling** works like this:

1. The model reads the task and picks the next action.
2. It only **asks** for a tool. It returns a tool name and JSON arguments.
3. **Your code** checks the arguments with **Zod** (a JavaScript library that checks data shape). It checks the policy too.
4. Your code runs the tool and sends the result back to the model.
5. The loop repeats. It stops on a final answer, or when a **budget** runs out — steps, tokens, time or money.

This split is the safety design. The model is good at choosing. Your code is good at checking. Example: ADEPT gets an alert. The model asks to search the logs, then to check recent deploys, then reports the likely cause. Code checks each step.

> **In simple words:** the model asks, your code checks and does.

**Picture 2 — One AI agent: the loop and what guards it** (draw from memory):

```mermaid
flowchart TD
  T["Task or alert"] --> RT["Agent runtime: runs the loop"]
  RT --> L["LLM: picks next action"]
  L -->|"tool call"| GD["Guardrails: Zod args, policy, budget"]
  GD -->|"safe read"| TL["Tools: APIs, DB, MCP servers"]
  GD -->|"risky write"| H["HITL: human approves"]
  H --> TL
  TL -->|"observe result"| RT
  RT --> M[("Memory: thread state, checkpoints")]
  L -->|"final answer"| OUT["Answer plus audit trail"]
```

**Watch it move — one loop:**

| Step | Who acts | What happens | Budget left |
|---|---|---|---|
| 1 | LLM | Reads alert, asks for `searchLogs` with service and time range | 9 of 10 steps |
| 2 | Your code | Zod checks args, policy allows a read, runs it | 9 |
| 3 | LLM | Sees 500 errors after a deploy, asks for `getDeploys` | 8 |
| 4 | Your code | Runs it, returns deploy v42 at 10:05 | 8 |
| 5 | LLM | Final answer: likely cause is deploy v42, with evidence | Stops |

**How to read this table:**

1. Look at the "Who acts" column. It takes turns: the LLM decides, then your code acts.
2. Every row your code owns is a place to check, log and stop.
3. The last column is the budget. If the model kept asking for tools, the loop would stop at 0 steps. It would not run (and cost money) forever.

**Say it (Picture 2):** "An agent is an LLM plus tools plus a loop. The model picks the next step. My code checks it, runs it, and sends the result back. The loop stops on a final answer or when a budget runs out — steps, tokens, time or money. Risky writes wait for a human. Checkpoints let it pause and continue later."

**Say it (tool calling):** "The model returns a tool name and JSON arguments. My code checks them with Zod, checks the policy, and runs the tool. The model never touches my systems directly."

**Your project:** ADEPT — automated log analysis and root-cause triage as a bounded graph with Zod, HITL and OTel. · **Read:** [AI Agents — Fundamentals & Design](./04-month3-theory-and-applied-ai/05-ai-agents-fundamentals-and-design.md)

### 3.7 State graph and HITL (human in the loop)

**30 seconds:**

1. Production agents are built as a **graph**. **Nodes** are steps. **Edges** are the allowed next steps.
2. All nodes share one **state** object (the agent's current data).
3. After each step, the state is saved. This saved copy is a **checkpoint**.
4. So the agent can **pause** before a risky write. It can wait hours for a human to approve.
5. Then it **resumes** from the checkpoint, exactly where it stopped.

Without checkpoints, a 2-hour approval would mean keeping a process alive for 2 hours, or running everything again. Example: a refund agent prepares a ₹5,000 refund. It pauses. It runs the refund tool only after a support lead approves.

> **In simple words:** save after every step, so the agent can wait for a human and then carry on.

```mermaid
sequenceDiagram
  participant G as Agent graph
  participant S as Checkpoint store
  participant H as Human approver
  G->>S: 1. Save state after the plan step
  G->>H: 2. Pause, ask to approve a refund of 5000 rupees
  H-->>G: 3. Approves after 2 hours
  G->>S: 4. Load the saved state
  G->>G: 5. Continue and run the refund tool
```

**Say it:** "I build the agent as a graph over shared state. Checkpoints let it pause for a human and then continue."

**Read:** [AI Agents — state graph and HITL](./04-month3-theory-and-applied-ai/05-ai-agents-fundamentals-and-design.md)

### 3.8 Multi-agent systems, MCP and A2A

**30 seconds:**

1. In a multi-agent system, a **supervisor** agent plans the work. It sends sub-tasks to **specialist** agents and merges their results.
2. Split into many agents only when the tools or permissions really differ.
3. Every extra hop adds risk. Five hops at 95% success each give only about 77% (0.95⁵).
4. **MCP** (Model Context Protocol) is a standard plug between an AI app and its tools and data.
5. **A2A** (Agent2Agent protocol) lets one agent hand a whole task to another agent.

Example: in ADEPT, the log, deploy and knowledge sources need different tools and permissions. So each one gets its own agent. A vendor's security agent could be called over A2A.

> **In simple words:** MCP connects an agent to tools; A2A connects an agent to another agent.

**Picture 3 — Multi-agent: supervisor, MCP tools, A2A** (draw from memory):

```mermaid
flowchart TD
  U["Incident or user request"] --> SUP["Supervisor: plan, route, merge"]
  SUP --> A1["Log agent"]
  SUP --> A2["Deploy agent"]
  SUP --> A3["Knowledge agent: RAG"]
  A1 --> M1["MCP server: logs"]
  A2 --> M2["MCP server: CI-CD history"]
  A3 --> M3["MCP server: runbooks"]
  SUP -->|"A2A task"| EXT["Remote agent: other team or vendor"]
  SUP --> ST[("Shared state plus checkpoints")]
  SUP --> OUT["Merged brief: human approves"]
```

| | MCP | A2A |
|---|---|---|
| Connects | Agent → tools and data | Agent → another agent |
| Direction | Vertical | Horizontal |
| Unit of work | One tool call | A whole task with a lifecycle |
| Why it matters | M apps × N tools becomes M + N plugs | Agents from other teams or vendors can work together |

**How to read this table:**

1. MCP and A2A are not rivals. One system often uses both.
2. MCP goes *down*, from an agent to its tools.
3. A2A goes *across*, from an agent to another agent it does not control.
4. The last row in numbers: 5 AI apps and 10 tools need 50 custom connections without MCP. With MCP they need only 15 plugs (5 + 10).

**Say it (Picture 3):** "A supervisor plans, sends work to specialists, and merges their results. Each specialist reaches its few tools through MCP — that is vertical, agent to tools. A2A is horizontal — one agent hands a whole task to another. I split into many agents only when tools or permissions differ, because five hops at 95% give only about 77%."

**Your project:** ADEPT — log, deploy and knowledge sources need different tools, so the split was worth it. · **Read:** [Multi-Agent Systems, MCP, A2A & Frameworks](./04-month3-theory-and-applied-ai/08-multi-agent-systems-mcp-a2a-frameworks.md) · [Design: Multi-Agent Log Triage (ADEPT)](./05-month4-staff-system-design/02-adept-multi-agent-log-triage.md)

### 3.9 LLMOps: evals, tracing and guardrails

**30 seconds:** **LLMOps** means running LLM apps safely in production. The agent itself is the small part. Around it you need:

1. **Guardrails** (checks) on the input and the output.
2. A **gateway** that handles login, budget and which model to use.
3. A **trace** for every step (a record of what happened and how long it took).
4. Two kinds of **evals** (tests that score AI answer quality).
5. Separate scores for **retrieval** (did we find the right chunks?) and the **answer** (did the model use them well?). Then you know which half failed.

AI output changes when you edit a prompt, or when the provider updates the model. So you need tests that run on every change. Example: you shorten the system prompt to save tokens. The golden-set eval in CI shows citation accuracy dropped. The release is blocked before users see it.

> **In simple words:** test AI answers on every change, and watch every step in production.

**Picture 4 — LLMOps: evals, tracing and guardrails around an agent in prod** (draw from memory):

```mermaid
flowchart TD
  U["User request"] --> IG["Input guard: PII mask, injection check"]
  IG --> GW["LLM gateway: auth, budget, model routing"]
  GW --> AG["Agent or RAG app"]
  AG --> OG["Output guard: schema, grounding, policy"]
  OG --> R["Response to user"]
  AG -.-> TR["Tracing: OTel span per step"]
  TR --> DB["Dashboards: cost, p95, errors"]
  TR --> OE["Online evals: sampled, LLM judge"]
  OE -->|"new bad cases"| CI["Offline evals: golden set in CI"]
  CI -->|"gate every release"| AG
```

| Eval kind | When it runs | What it catches |
|---|---|---|
| Offline — golden set in CI | Before every release | Regressions from a prompt or model change |
| Online — sampled, LLM as judge | On live traffic | New kinds of bad answers; they feed the golden set |
| Trajectory — for agents | Both | Wrong tool, wrong order, too many steps |

**How to read this table:**

1. A **golden set** is a fixed list of questions with known good answers. **CI** is the automatic test pipeline that runs on every change.
2. "LLM as judge" means another model scores the answers.
3. The rows form a loop. Online evals find new failures in real traffic. You add those cases to the golden set. The golden set then blocks that failure in every future release.
4. A **regression** is something that worked before and now breaks.
5. For agents, a right final answer is not enough. The **trajectory** eval checks the path: the right tools, in a safe order, with few steps.

**Say it (Picture 4):** "In production the agent is the small part. Around it there are input and output guards, and a gateway for login, budget per tenant and model choice. There is a trace for every step. And there are two kinds of evals: a golden set that must pass before every release, and sampled online evals that find new bad cases and add them back."

**Your project:** ADEPT — OpenTelemetry on each step; Fuel-ix — AI usage analytics per team. · **Read:** [LLMOps — Evals, Observability, Cost & Security](./04-month3-theory-and-applied-ai/06-llmops-evals-observability-security.md) · [AI Agents — agent evals](./04-month3-theory-and-applied-ai/05-ai-agents-fundamentals-and-design.md) · [RAG — RAG evals](./04-month3-theory-and-applied-ai/01-applied-ai-rag-multi-agent.md)

### 3.10 From PoC to production, and explainable agent decisions

**30 seconds:**

1. A **PoC** (proof of concept) is a small trial project.
2. Most AI PoCs get stuck, but not because of the model. They get stuck on four things: no business owner, no evals, no data access, and no InfoSec (security team) approval.
3. Plan all four from week 1.
4. In **BFSI** (banking, financial services and insurance), an auditor must be able to **replay** every agent decision. That means seeing exactly what happened and why.

The reason is simple. A regulator can ask "Why was this loan rejected?" months later. "The model said so" is not an answer. Example: a KYC agent flags a customer. The log shows which documents it read, which rule matched, and which officer approved.

> **In simple words:** plan owner, evals, data and security from day one, and log every decision so it can be checked later.

| To pass audit, log | Why |
|---|---|
| Inputs and model version | Replay the same call later |
| Every tool call with args and result | Show what the agent did |
| Document ids used as evidence | Show why it decided |
| Approver name and time | Show a human signed off on risky writes |

**How to read this table:**

1. Each row answers one auditor question: What went in? What did the agent do? Why? Who allowed it?
2. If any row is missing, you cannot replay the decision.
3. Build this logging in the first PoC sprint. Adding it later means testing everything again.

**Say it:** "Most AI PoCs get stuck on owner, evals, data access and security approval. So I plan those from week 1. For BFSI, I log the inputs, model version, tool calls, document ids and approver. Then an auditor can replay any decision."

**Read:** [Agentic AI in BFSI & AI Leadership](./04-month3-theory-and-applied-ai/07-agentic-ai-bfsi-and-leadership.md) · [Design: Agentic Loan & KYC Automation](./05-month4-staff-system-design/11-agentic-loan-kyc-automation-bfsi.md)

> **Quick check:**
> 1. Roughly how many English words are 1,000 tokens?
> 2. When do you pick fine-tuning over RAG?
> 3. Chunk A is rank 1 in keyword search and rank 3 in vector search. What is its RRF score with k = 60?
> 4. Where must the tenant filter go in a RAG search, and why?
> 5. In tool calling, who actually runs the tool — the model or your code?
> 6. MCP vs A2A in one line each.
> 7. Name the two kinds of evals in Picture 4.

> **Answers:** 1. About 750 words. 1 token is about ¾ of a word, because tokens are word pieces, not whole words. 2. When you need a fixed behaviour, style or format for many calls. Fine-tuning changes *how* the model answers. Facts that change need RAG, so they stay fresh and can be cited. 3. 1/61 + 1/63 ≈ 0.0323. Each list gives 1/(60 + rank), so a chunk found by both searches gets points twice. 4. Inside the search query. Then other tenants' chunks are never returned at all. If you filter after the search, those chunks are already in memory, and a bug or a cache can leak them. 5. Your code. The model only returns a tool name and JSON arguments. So your code can check them, check the policy, and refuse before anything touches a real system. 6. MCP connects an agent to tools and data. A2A connects an agent to another agent and hands over a whole task. One goes down to tools; the other goes across to other agents. 7. Offline evals on a golden set in CI, and sampled online evals with an LLM judge. Offline evals block known failures before a release. Online evals find new failures in real traffic.

---

## Top 10 coding asks (JS, React, Node)

These questions come again and again in Round 1 at Indian service companies, GCCs and mid-size product companies. Solve each one on paper once. Then solve it in an editor in under 20 minutes.

| # | The ask | What they check | Read |
|---|---|---|---|
| 1 | "What will this print?" — `setTimeout` vs Promise vs `await` | Event loop order | [JavaScript Core](../JS/01-js-core-closures-this-prototypes-qna.md) |
| 2 | Write `debounce` (and `throttle`) | Closures, timers, `this` | [JavaScript Core](../JS/01-js-core-closures-this-prototypes-qna.md) |
| 3 | Write `promisePool(tasks, limit)` or a `Promise.all` polyfill | Promises, concurrency | [JavaScript Core](../JS/01-js-core-closures-this-prototypes-qna.md) |
| 4 | Write an `LRUCache` with O(1) `get` and `put` | Map order, data structures | [JavaScript Core](../JS/01-js-core-closures-this-prototypes-qna.md) |
| 5 | Deep clone an object; shallow vs deep copy | References, recursion, cycles | [JavaScript Core](../JS/01-js-core-closures-this-prototypes-qna.md) |
| 6 | Debounced search box hook (`useAsyncSearch`) with abort | Effects, cleanup, races | [React Machine-Coding](./03-month2-lld-react-python-db/03-react-ui-coding-drills.md) |
| 7 | Nested comments or file explorer tree | Recursion in React, state shape | [React Machine-Coding](./03-month2-lld-react-python-db/03-react-ui-coding-drills.md) |
| 8 | Render 100,000 rows (virtualised list) | Performance, windowing | [React Machine-Coding](./03-month2-lld-react-python-db/03-react-ui-coding-drills.md) |
| 9 | Streaming AI chat hook over SSE (`useStreamingChat`) | Streams, state, abort | [React Machine-Coding](./03-month2-lld-react-python-db/03-react-ui-coding-drills.md) |
| 10 | Node: output order of `nextTick`, Promise, `setTimeout`, `setImmediate`; async error handling in Express | Node event loop, error middleware | [Node.js Internals](../nodejs/01-nodejs-internals-eventloop-streams.md) |

**How to read this table:**

1. Rows 1–5 are pure JavaScript. They usually come in Round 1, often in a shared editor that cannot run code. So practise on paper.
2. Words used: a **polyfill** is your own version of a built-in function. **O(1)** means the time does not grow with the size of the data. An **LRU cache** removes the least recently used item when it is full.
3. Rows 6–9 are React **machine coding** (build a small working UI in about an hour). The panel watches *how* you split components, handle loading and errors, and clean up effects. Not only whether it works.
4. **Virtualised** (or **windowing**) means you render only the rows visible on screen.
5. Row 10 is the Node round.
6. The "What they check" column is what to say aloud while you code. Name the idea, then write the code.

**Also practise:** fix a stale closure (a callback that still sees old state) and a `setInterval` that is never cleared, in a React component ([React Machine-Coding](./03-month2-lld-react-python-db/03-react-ui-coding-drills.md)). Also solve one event-loop output puzzle on paper ([JavaScript Core](../JS/01-js-core-closures-this-prototypes-qna.md)).

## Top 10 design asks

Practise each one aloud in 35–45 minutes. Use the order from 2.1: requirements → numbers → picture → deep dives → trade-offs.

| # | The ask | The one thing they want to hear | Read |
|---|---|---|---|
| 1 | Design a secure 3-tier architecture on AWS | Public ALB, private app, isolated DB, 3 AZs (Picture 6) | [AWS Architecture](../aws/01-aws-saa-and-microservices-qna.md) |
| 2 | Design a rate limiter and API gateway | Token bucket in Redis, atomic check | [Design: Rate Limiter](./05-month4-staff-system-design/05-distributed-rate-limiter-and-api-gateway.md) |
| 3 | Design idempotent payments and a ledger | Idempotency-Key, double-entry, outbox | [Design: Payments & Ledger](./05-month4-staff-system-design/06-idempotent-payment-and-ledger-system.md) |
| 4 | Design notifications and an activity feed | Fan-out, queues, retries, user preferences | [Design: Notifications](./05-month4-staff-system-design/08-realtime-notifications-and-activity-feed.md) |
| 5 | Design a microservices order flow | Saga, outbox, DLQ (Picture 5) | [Microservices](./04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md) |
| 6 | Design a dashboard or chat UI (frontend system design) | Components, data flow, rendering mode, perf | [Frontend Architecture](./04-month3-theory-and-applied-ai/02-frontend-react-nextjs-mfe.md) |
| 7 | Design a multi-tenant RAG platform | Tenant filter in the query, evals (Picture 1) | [Design: Fuel-ix RAG](./05-month4-staff-system-design/01-fuelix-multi-tenant-rag-platform.md) |
| 8 | Design a multi-agent log-triage system | Supervisor, MCP tools, HITL (Picture 3) | [Design: ADEPT](./05-month4-staff-system-design/02-adept-multi-agent-log-triage.md) |
| 9 | Design agentic loan and KYC automation | Human approval, audit trail, regulation | [Design: Loan & KYC](./05-month4-staff-system-design/11-agentic-loan-kyc-automation-bfsi.md) |
| 10 | Design ephemeral K8s environments per PR | Namespace per env, cleanup, cost | [Design: Alkami Sandboxes](./05-month4-staff-system-design/03-alkami-k8s-ephemeral-sandboxes.md) |

**How to read this table:**

1. Rows 1–6 are classic system design (Volume 3). Rows 7–10 use your own projects and AI (Volumes 3 and 4).
2. The middle column is the one point the panel is waiting for. If you never say it, the answer feels incomplete, even if the rest is good.
3. Words used: a **token bucket** gives each user N tokens that refill over time — each request uses one. **Atomic** means the check and the update happen as one step, so two requests cannot both pass. **Double-entry** means every money movement is written twice, as a debit and a credit. **Fan-out** means sending one event to many users. **Ephemeral** means short-lived — created for a pull request (PR) and deleted after.
4. Rows 7, 8 and 10 are your own projects. Expect "How did *you* build it?" questions there.

---

## The 7 architecture pictures to draw from memory

The panel judges a design round by the first picture you draw. Practise each one on paper in under 2 minutes:

1. Draw the boxes first.
2. Say what each box *does*.
3. Say one trade-off.

> **Draw from memory:** On blank paper, draw all 7 pictures without looking. Then compare with the section where each one is.

| Picture | What it shows | Where it is |
|---|---|---|
| 1 | RAG pipeline: ingest and query | 3.3 |
| 2 | One AI agent: the loop and what guards it | 3.6 |
| 3 | Multi-agent: supervisor, MCP tools, A2A | 3.8 |
| 4 | LLMOps: evals, tracing and guardrails | 3.9 |
| 5 | Microservices reference architecture | 2.2 |
| 6 | AWS 3-tier with EKS on a VPC | 2.9 |
| 7 | Next.js frontend architecture | 1.8 |

**How to read this table:**

1. The last column is the topic number in this chapter. The picture and its "Say it" script are there.
2. Four of the seven pictures are about AI. AI design rounds almost always start with "Draw it".
3. If you can practise only three, practise Pictures 1, 2 and 5.

---

## The 15 questions you will almost surely get

We picked these from the highest `Asked ~NN/100 (est.)` labels in the book. Each line is a **hook** — the first 20 seconds of your answer. The hook shows the panel you know the shape of the answer. Then continue with the full "Say it" script in the linked chapter. That chapter also lists the traps for each question.

1. **"Tell me about yourself."** *(~95)* — Now (Staff Full Stack & AI Engineer, ADEPT at Alkami) → two proof points → earlier experience → why this role. Keep it to 60 seconds and use real facts only. They ask it to hear how you describe yourself. So end with why *this* role is your right next step. · [How to Answer — tell me about yourself](./01-market-playbook/04-how-to-answer-frameworks.md)
2. **"Walk me through your current project's architecture."** *(~90)* — ADEPT or Alkami K8s: context → one diagram (Picture 3 or 6) → your decisions → trade-offs. The panel wants to know which parts *you* designed. So say "I chose X because Y" at least twice. · [Interview Rounds Playbook](./01-market-playbook/00-round1-round2-indian-global-playbook.md)
3. **"What is an AI agent? How does tool calling work?"** *(~90)* — An LLM + tools + a loop. The model only *asks* for a tool. My code checks the arguments with Zod and runs the tool. · [AI Agents](./04-month3-theory-and-applied-ai/05-ai-agents-fundamentals-and-design.md)
4. **"What is RAG? Walk me through a production pipeline."** *(~90)* — Draw Picture 1. Offline: prepare and save the chunks. Online: filtered hybrid search, rerank, then an answer from the chunks with citations. · [RAG End-to-End](./04-month3-theory-and-applied-ai/01-applied-ai-rag-multi-agent.md)
5. **"Explain the event loop."** *(~90)* — Browser: sync code → all microtasks → paint → one macrotask. Node: timers → poll → check, and microtasks run after every callback. · [JavaScript Core](../JS/01-js-core-closures-this-prototypes-qna.md) · [Node.js Internals](../nodejs/01-nodejs-internals-eventloop-streams.md)
6. **"Why does a React component re-render, and how do you stop it?"** *(~90)* — State, context or parent. Profile first, move state down, pass `children`, split context, then `memo`. Show that you measure before you change code. Say you used the React Profiler to find the slow component first. · [React Core](../react/01-react-core-hooks-and-fiber-qna.md)
7. **"Tell me about a time you led a team through a hard problem."** *(~90)* — STAR + L. 60% on Action. Say "I", not "we". Give a result you can prove. Fuel-ix (8-dev team) is your story. · [How to Answer — STAR + L](./01-market-playbook/04-how-to-answer-frameworks.md)
8. **"Naive RAG gives a wrong answer — how do you debug it?"** *(~88)* — Split the problem in two. First: was the right chunk found? Check Recall@K (is the right chunk in the top K results?). If yes, second: did the answer stay true to that chunk? Fix the half that failed. · [RAG End-to-End](./04-month3-theory-and-applied-ai/01-applied-ai-rag-multi-agent.md)
9. **"Tenant A sees tenant B's data in RAG answers. What happened?"** *(~86)* — The filter was applied after the search, or a cache key had no `tenant_id`. Fix: filter inside the query, and put the tenant in every cache key. · [Production Incident Scenarios](./04-month3-theory-and-applied-ai/04-real-world-scenarios-2025-2027.md)
10. **"A payment got charged twice on retry. Fix it."** *(~86)* — Save the Idempotency-Key with a hash of the request and the response, in the same transaction as the payment. A retry gets the saved receipt. · [Production Incident Scenarios](./04-month3-theory-and-applied-ai/04-real-world-scenarios-2025-2027.md)
11. **"What is MCP? How is it different from A2A?"** *(~85)* — MCP is a standard plug from an AI app to tool servers. It turns M×N custom connections into M+N plugs. A2A lets one agent hand a task to another agent. Add that they work together: MCP goes down to tools, A2A goes across to other agents. · [Multi-Agent, MCP & A2A](./04-month3-theory-and-applied-ai/08-multi-agent-systems-mcp-a2a-frameworks.md)
12. **"How do you stop an agent looping or wasting money?"** *(~85)* — Limits on steps, tokens, time and money. Hash the tool name + arguments to catch repeated calls. A budget per tenant at the gateway. · [AI Agents](./04-month3-theory-and-applied-ai/05-ai-agents-fundamentals-and-design.md)
13. **"How do you evaluate a RAG or agent system?"** *(~85)* — Score retrieval and the answer separately. A golden set must pass in CI. Trajectory evals for agents. Sampled evals on live traffic. · [RAG End-to-End](./04-month3-theory-and-applied-ai/01-applied-ai-rag-multi-agent.md) · [LLMOps](./04-month3-theory-and-applied-ai/06-llmops-evals-observability-security.md)
14. **"What are microservices? Pros and cons?"** *(~85)* — Services split by business area. Each owns its data and is released alone. The cost is network failures and more operations work. Always say when you would *not* use them: a small team or an unclear business area starts with a modular monolith. · [Microservices](./04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md)
15. **"Design a secure 3-tier architecture on AWS."** *(~84)* — Draw Picture 6: CloudFront + WAF → ALB → private app → isolated database, 3 AZs, security groups linked layer by layer. Then cover secrets (Secrets Manager, IRSA), backups, and how it survives when one AZ goes down. · [AWS Architecture](../aws/01-aws-saa-and-microservices-qna.md)

> **Real interview moment:** In Indian service and GCC AI rounds, candidates often report the same chain. "Draw your RAG pipeline" comes in the first 10 minutes. Then "Where exactly does the tenant filter go?". Then "How do you know the answer is right?". That is Pictures 1 and 4, one after the other — practise them as one story.

---

## Five numbers and facts to remember

1. **Tokens decide cost.** Cost = input tokens × input price + output tokens × output price. 1 token is about ¾ of an English word. In the RAG cost example, reranking 10 chunks down to 5 cut the input from ~4,900 to ~2,900 tokens. The cost per query went from about $0.0128 to $0.0088 — about 31% cheaper *(example prices only)*. The biggest model windows are ~200K to 1M tokens *(as of Dec 2026)*. But a big window still loses facts placed in the middle. · [RAG End-to-End — cost](./04-month3-theory-and-applied-ai/01-applied-ai-rag-multi-agent.md)
2. **Latency is a budget per step.** Measure it at **p95** (95% of requests are faster than this number), not the average. Users notice any wait over 2–3 seconds before the first word appears, so stream the answer. Reliability multiplies too: 4 sync services at 99.9% give about 99.6%. 5 agent hops at 95% give about 77%.
3. **RAG starting values** (rules of thumb — then tune them on a golden set): chunks of 300–500 tokens, with 10–15% overlap between chunks. Find ~30 chunks, rerank to ~5. RRF uses the constant k = 60.
4. **Keep idempotency keys longer than the client's retry window.** A common choice is 24 hours to 7 days. Save them in Postgres, in the same transaction as the payment. Use Redis only as a cache. "Exactly-once" really means at-least-once delivery + idempotent processing.
5. **Framework and protocol facts** *(as of Dec 2026)*: LangGraph 1.0 GA (general release) Oct 2025 · Microsoft Agent Framework 1.0 GA Apr 2026, the next step after AutoGen + Semantic Kernel (now maintenance mode — bug fixes only) · A2A v1.0, a Linux Foundation project since Jun 2025 · MCP spec 2025-11-25, with two transports: stdio (local) and Streamable HTTP (remote, with OAuth login). · [Multi-Agent — frameworks](./04-month3-theory-and-applied-ai/08-multi-agent-systems-mcp-a2a-frameworks.md)

> **Fun fact:** Reciprocal Rank Fusion comes from a 2009 SIGIR paper by Cormack, Clarke and Büttcher. Their k = 60 is still the common default in hybrid search tools today.

---

## Five mistakes that get senior candidates rejected

1. **Naming tools before understanding the problem.** For example, saying "LangGraph + Kafka + Pinecone" before asking about users, scale and compliance. Panels in Indian interviews score structure first: requirements → picture → decisions → trade-offs.
2. **Saying "We did…" with no "I" and no numbers — or with numbers you cannot prove.** Say what *you* decided. Use only real numbers (3,000+ FI customers, 15% cost cut, 8-dev team). If you have no number, explain what you measured.
3. **Building too much by default.** For example, microservices, multi-agent or Kafka for a product with 2 teams. Always say when *not* to use something: "Start with a modular monolith or one agent. Split later when evals or teams need it."
4. **Demo-level AI answers.** No evals, no cost, no tenant isolation, no defence against prompt injection (hidden instructions inside user text or documents), and no human approval. BFSI and consulting panels reject this fastest. Always add Picture 4 to any AI design.
5. **Weak basics, or a resume you cannot explain deeply.** Senior people still fail Round 1 on event-loop output puzzles and SQL. And the panel asks about every resume line. "K8s ephemeral environments" leads straight to "How does a namespace get cleaned up?"

---

## Revision ladder

| Day | Re-test |
|---|---|
| Day 1 | All three Quick checks; redraw Pictures 1, 2 and 5 |
| Day 3 | Coding asks 1–4 on paper; redraw Pictures 3, 4, 6 and 7 |
| Day 7 | Say all 15 question hooks aloud; speak design asks 1 and 7 for 10 minutes each |

**How to read this table:**

1. Each day tests again what you learned before, with a gap of a few days.
2. These gaps help your brain keep the facts for a long time.
3. If you fail an item on Day 3, add it to Day 7 as well.

## Quick revision

| Done | Item | Read |
|---|---|---|
| [ ] | Drew Picture 1 (RAG) from memory in under 2 minutes | [RAG End-to-End](./04-month3-theory-and-applied-ai/01-applied-ai-rag-multi-agent.md) |
| [ ] | Drew Picture 2 (agent loop) and named every guard | [AI Agents](./04-month3-theory-and-applied-ai/05-ai-agents-fundamentals-and-design.md) |
| [ ] | Drew Picture 3 and said MCP vs A2A in one line | [Multi-Agent, MCP & A2A](./04-month3-theory-and-applied-ai/08-multi-agent-systems-mcp-a2a-frameworks.md) |
| [ ] | Drew Picture 4 and named both kinds of evals | [LLMOps](./04-month3-theory-and-applied-ai/06-llmops-evals-observability-security.md) |
| [ ] | Drew Picture 5 with outbox, DLQ and idempotent consumer | [Microservices](./04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md) |
| [ ] | Drew Picture 6 with public, private and DB subnets | [AWS Architecture](../aws/01-aws-saa-and-microservices-qna.md) |
| [ ] | Drew Picture 7 and explained RSC vs SSR | [Next.js & Micro-Frontends](../react/02-nextjs-rsc-and-microfrontends.md) |
| [ ] | Said every Say it line in the volume sections aloud without looking | Volume sections |
| [ ] | Said the 15 answer hooks aloud in 20 seconds each | The 15 questions |
| [ ] | 60-second "tell me about yourself" timed on a phone | [How to Answer](./01-market-playbook/04-how-to-answer-frameworks.md) |
| [ ] | One STAR + L story ready for lead, conflict, failure | [How to Answer](./01-market-playbook/04-how-to-answer-frameworks.md) |
| [ ] | The 5 numbers and the framework dates, with "as of Dec 2026" | Five numbers |
| [ ] | Solved one event-loop output puzzle on paper | [JavaScript Core](../JS/01-js-core-closures-this-prototypes-qna.md) |
| [ ] | Solved 2 of the top 10 coding asks without help | Top 10 coding asks |
| [ ] | Can answer "when would you NOT use agents / microservices?" | [AI Agents](./04-month3-theory-and-applied-ai/05-ai-agents-fundamentals-and-design.md) |
| [ ] | Read the 5 mistakes once more, morning of the interview | Five mistakes |

**How to use this table:** tick a box only when you did the item without looking. The night before the interview, look at the rows that are not ticked. Those rows are your last revision list. Open each Read link and do only that item.
