# Frontend Architecture, Performance, Security and Testing

> **Tracking:** `Version: v3.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`

**Why this chapter matters:** For lead roles the frontend round moves from "what is a hook" to "how does the browser work, and how will you make this fast, safe, accessible and testable for many teams". Indian service and GCC loops still open with "what happens when you type a URL" and "where do you store the JWT".

**In this chapter you will learn:**
- What the browser does between Enter and the first pixel, and where the time goes.
- Why some CSS changes are cheap and some freeze the page, and how Web Workers keep the UI free.
- How to measure speed the way Google does (Core Web Vitals), and fix LCP, INP and CLS with numbers.
- The four browser security ideas (XSS, CSP, CSRF, CORS) as four simple pictures, and where the token lives.
- How a lead runs quality at scale: accessibility, design systems, tests, and the frontend system design round.

Basics live in [JS Core](../../JS/01-js-core-closures-this-prototypes-qna.md) (event loop home), [React Core](../../react/01-react-core-hooks-and-fiber-qna.md) and [Next.js and micro-frontends](../../react/02-nextjs-rsc-and-microfrontends.md). Streaming chat code lives in [React UI Coding Drills](../03-month2-lld-react-python-db/03-react-ui-coding-drills.md).

```mermaid
flowchart LR
  R["Frontend for leads"] --> A["Browser - URL to pixels, main thread"]
  R --> B["Speed - Web Vitals, bundles, virtual lists"]
  R --> C["Offline - workers and storage"]
  R --> D["Security - XSS, CSP, CSRF, CORS"]
  R --> E["Quality - a11y, design system, tests"]
  R --> F["Design round - dashboard, chat UI"]
```

*What to notice:* the first three boxes are "how the browser works"; the last three are "what a lead decides".

**If you have 30 minutes, read:** C1, C3, C6, C7, Q15, Q6, Q1.

# Part A — Concepts

## C1. From URL to pixels — what happens when you type a URL
`★★★ Must-know`

> **Think first:** You type `mybank.in` and press Enter. The page shows in about half a second. Which steps ate that time?

> **30-second version:** The browser finds the server's address (DNS), opens a connection (TCP), makes it secure (TLS), asks for the page (HTTP), and gets HTML back. Then it builds the DOM and CSSOM, lays out boxes and paints pixels. Remember: **every network step costs round trips, and CSS and sync JS block the first paint.**

**What it is:** The full journey from a typed address to pixels on screen. It has a **network half** (find, connect, secure, ask) and a **rendering half** (parse, style, layout, paint).

**Why it exists:** A browser only knows a name like `mybank.in`. Computers talk to IP addresses. Without DNS, TCP and TLS, the browser cannot find, reach or trust the server.

**Picture it:** Sending a courier to a new shop in Pune.

| Analogy part | Real part |
|---|---|
| Look up the shop's address in a directory | DNS (Domain Name System) lookup: name → IP address |
| Call the shop to check they are open | TCP handshake (SYN, SYN-ACK, ACK) |
| Agree on a secret code word | TLS (Transport Layer Security) handshake |
| Hand over the order slip | HTTP request `GET /` |
| Kitchen prepares the parcel | Server builds HTML (or the CDN returns a cached copy) |
| Unpack the parcel and arrange the plate | Parse HTML and CSS, layout, paint |

Read the table top to bottom: it is the exact order of the real steps. The first four rows are pure waiting on the network, so they are where distance and round trips hurt. Only the last row is work done on the user's phone, which is where CPU speed matters.

```mermaid
flowchart LR
  U["Browser tab"] --> D["DNS resolver"]
  U --> C["CDN edge, TLS ends here"]
  C --> O["Origin, Next.js on Node"]
  O --> A["APIs and database"]
  U --> R["Renderer - parse, layout, paint"]
```

*What to notice:* the browser talks to the **CDN (Content Delivery Network) edge** first; the origin server is only hit on a cache miss.

```mermaid
sequenceDiagram
  autonumber
  participant B as Browser
  participant D as DNS
  participant E as CDN edge
  participant O as Origin
  B->>D: Where is mybank.in
  D-->>B: IP address
  B->>E: TCP SYN then TLS ClientHello
  E-->>B: Handshakes done, channel is secure
  B->>E: GET / over HTTP 2
  E->>O: Cache miss, forward request
  O-->>E: HTML streamed back
  E-->>B: HTML bytes
  B->>B: Parse HTML, fetch CSS and JS
  B->>B: Render tree, layout, paint
```

1. The browser checks its own DNS cache, then the OS cache, then asks a resolver (ISP or 8.8.8.8).
2. The resolver walks root → `.in` → the domain's name server and returns an IP.
3. TCP handshake takes 1 round trip (RTT). TLS 1.3 adds 1 more RTT (TLS 1.2 needs 2).
4. The secure channel is ready. With HTTP/3 (QUIC), steps 3–4 merge into one RTT.
5. The browser sends `GET /` with cookies for that domain.
6. If the CDN has no fresh copy, it asks the origin server.
7. The origin (say Next.js) renders HTML and streams it.
8. The CDN passes the bytes on and may cache them.
9. The parser builds the DOM. It finds `<link>` CSS and `<script>` tags and fetches them.
10. Once CSS is ready, the browser builds the render tree, computes layout and paints. C2 zooms into this.

**Watch it move:** one page load, user in Pune on 4G, CDN edge in Mumbai, RTT 50 ms (illustrative numbers).

| Time (ms) | Step | What is happening | Screen |
|---|---|---|---|
| 0–20 | DNS | Resolver had the answer cached | Blank |
| 20–70 | TCP | 1 RTT handshake | Blank |
| 70–120 | TLS 1.3 | 1 RTT, keys agreed | Blank |
| 120–180 | HTTP | Request + CDN hit, first byte at 180 ms (TTFB) | Blank |
| 180–210 | HTML | 30 KB downloads, parser starts | Blank |
| 210–260 | CSS | 20 KB CSS fetched, blocks render | Blank |
| 260–300 | Render | DOM + CSSOM → layout → paint | Text shows (FCP) |
| 300–480 | Hero image | 120 KB image loads and paints | Main content (LCP) |

How to read this table: each row starts when the one above ends, and the screen stays blank for the first 260 ms. Notice that 180 ms of that blank time is pure network setup (DNS, TCP, TLS, request) before a single byte of HTML arrives. The key takeaway is that cutting round trips (CDN near the user, HTTP/3, preconnect) often helps more than making your JavaScript faster.

**Worked example:** The table above gives LCP (Largest Contentful Paint) ≈ 480 ms. Now say the CDN misses and the origin needs 250 ms. TTFB (Time To First Byte) moves from 180 ms to about 430 ms. Every later step shifts by 250 ms, so LCP becomes about 730 ms. That is why caching HTML at the edge is the first LCP fix.

**Code walkthrough:** measure these steps for real users with the Navigation Timing API.

```js
const [nav] = performance.getEntriesByType('navigation');
const ms = (from, to) => Math.round(nav[to] - nav[from]);

const timeline = {
  dns: ms('domainLookupStart', 'domainLookupEnd'),
  tcp: ms('connectStart', 'secureConnectionStart'),
  tls: ms('secureConnectionStart', 'connectEnd'),
  ttfb: ms('requestStart', 'responseStart'),
  htmlDownload: ms('responseStart', 'responseEnd'),
  domReady: ms('responseEnd', 'domContentLoadedEventEnd'),
};
navigator.sendBeacon('/rum/nav', JSON.stringify(timeline));
```

**What this code does, line by line:**
1. Line 1 reads the one "navigation" timing entry the browser keeps for this page load.
2. Line 2 is a helper: the gap in milliseconds between two timestamps on that entry.
3. Lines 4–11 build one object with each network step from the sequence diagram.
4. `secureConnectionStart` splits the connect time into TCP and TLS (it is 0 on plain HTTP).
5. `ttfb` is server + network wait; `domReady` is parsing plus sync scripts.
6. The last line sends the numbers to our RUM (Real User Monitoring) endpoint. `sendBeacon` survives page unload.

**In simple words:** the browser finds the server, connects safely, asks for the page, then draws it — and every network step adds waiting time.

**Real use cases:**
- A bank's login page in tier-2 cities had slow TTFB. Edge-cached HTML for the logged-out shell cut it, because DNS + TLS + TTFB were most of the wait.
- An e-commerce site loaded fonts, analytics and chat from 6 different domains. Each needed its own DNS + TCP + TLS. `<link rel="preconnect">` to the two critical ones removed those round trips from the critical path.

**Product & business lens:**
- Product: IRCTC Tatkal at 10 AM or a Flipkart sale page — millions open the page in the same minute.
- Business result: faster first paint means fewer users drop off before the page shows, so more bookings and orders.
- Cost of getting it wrong: a cold DNS or slow TLS on a sale day adds hundreds of ms for every user, before your code even runs.

**Where it breaks:**
- *DNS TTL too long during failover* → users keep hitting the dead IP. Detect: errors by region in RUM. Fix: short TTL (60 s) on records you may fail over.
- *Too many third-party domains* → each one pays DNS + TCP + TLS. Detect: the waterfall in DevTools Network. Fix: self-host, or `preconnect` the critical few.
- *Render-blocking CSS and sync JS in `<head>`* → blank screen while they download. Detect: Lighthouse "render-blocking resources". Fix: inline critical CSS, `defer` scripts.

> **Quick check:**
> 1. How many round trips do TCP + TLS 1.3 need before the first HTTP request?
> 2. True or false: the browser can paint the page before the CSS file arrives — why?
> 3. TTFB jumps from 180 ms to 430 ms. What most likely changed?

> **Answers:** 1. Two — 1 RTT for TCP and 1 RTT for TLS 1.3 (HTTP/3 merges them into one). 2. False — CSS is render-blocking; the browser waits for the CSSOM so it does not paint unstyled content. 3. A CDN cache miss, so the origin server had to build the HTML.

> **Explain it back:** The browser turns a name into an ___ with DNS, opens a ___ connection, secures it with ___, sends an HTTP request, then builds the ___ and CSSOM before it can paint.

> **Answers:** IP address · TCP · TLS · DOM.

## C2. Critical rendering path, reflow vs repaint
`★★★ Must-know`

> **Think first:** A loan table animates rows by changing `top`. It stutters on a ₹10,000 Android phone. Changing to `transform` makes it smooth. Why?

> **30-second version:** The browser turns HTML + CSS into pixels in fixed stages: DOM, CSSOM, render tree, layout, paint, composite. A change that moves boxes forces **reflow** (layout again) — the costliest. A colour change is only a **repaint**. `transform` and `opacity` skip both and only **composite**. Remember: **batch DOM reads before writes, animate transform and opacity.**

**What it is:** The CRP (Critical Rendering Path) is the list of steps the browser runs to show the first pixels. **Reflow** (also called layout) recomputes size and position of boxes. **Repaint** redraws pixels without moving boxes.

**Why it exists:** Layout depends on the whole tree. If one box grows, its siblings and parents may move. Without this pipeline, every tiny change would redraw everything from scratch.

**Picture it:** A wedding hall seating plan.

| Analogy part | Real part |
|---|---|
| Guest list | DOM (Document Object Model) — what elements exist |
| Dress code rules | CSSOM (CSS Object Model) — styles for each element |
| Final list of who sits where, with outfits | Render tree (only visible elements) |
| Measuring chairs and table positions | Layout / reflow |
| Painting the decorations | Paint / repaint |
| Stacking ready-made decorated panels | Composite (GPU puts layers together) |
| One guest added to table 3 — reseat the whole row | A width change triggers reflow of neighbours |

The last row is the key lesson. Changing one element's size can move many others, so the browser must measure again. Painting or stacking finished panels is much cheaper, because nothing needs to move.

```mermaid
flowchart LR
  H["HTML"] --> D["DOM"]
  C["CSS"] --> S["CSSOM"]
  J["Sync JS"] -.->|"blocks parser"| D
  D --> R["Render tree"]
  S --> R
  R --> L["Layout"]
  L --> P["Paint"]
  P --> X["Composite on GPU"]
```

*What to notice:* CSS blocks rendering and sync JS blocks parsing. That is why we inline critical CSS and add `defer` to scripts.

```mermaid
flowchart TD
  A["1. JS or CSS changes something"] --> B["2. Recalculate style"]
  B --> C{"3. Size or position changed?"}
  C -->|"yes - width, top, font-size"| L["4a. Layout - reflow"]
  C -->|"no"| E{"4b. Only pixels changed?"}
  L --> P["5. Paint"]
  E -->|"yes - color, background"| P
  E -->|"no - transform, opacity"| X["6. Composite only"]
  P --> X
```

1. Some code sets a style or adds a node.
2. The browser works out which CSS rules now apply.
3. It asks: did any box change size or position?
4. If yes, it reflows (4a). If only colour changed, it skips to paint (4b).
5. Paint fills pixels into layers.
6. Composite puts layers together on the GPU. `transform` and `opacity` changes jump straight here.

**Watch it move:** layout thrashing on a 100-row table (each forced layout ≈ 3 ms on a mid-range phone, illustrative).

| Step | Code does | Layout state | Cost so far |
|---|---|---|---|
| 1 | Read `row[0].offsetHeight` | Clean, no work | 0 ms |
| 2 | Write `row[0].style.height` | Marked dirty | 0 ms |
| 3 | Read `row[1].offsetHeight` | Dirty → forced sync layout | 3 ms |
| 4 | Write `row[1].style.height` | Dirty again | 3 ms |
| … | Repeat for 100 rows | 99 forced layouts | ≈ 300 ms |
| Fix | Read all 100, then write all 100 | 1 layout at the end | ≈ 3 ms |

Read the "Layout state" column: every write marks layout dirty, and the very next read forces the browser to measure again on the spot. That is called a **forced synchronous layout**. The cost grows with the number of rows, while the batched version costs one layout no matter how many rows there are.

**Worked example:** 300 ms in one task is a **long task** (over 50 ms). A click during it waits, so INP (Interaction to Next Paint) goes above 200 ms. After batching, the same work costs one layout, about 3 ms.

**Code walkthrough:**

```js
// BAD: read, write, read, write... forces layout on every loop
function growRowsBad(rows) {
  rows.forEach((row) => {
    const h = row.offsetHeight;          // read  -> forces layout
    row.style.height = `${h + 10}px`;    // write -> layout is dirty again
  });
}

// GOOD: all reads first, then all writes in the next frame
function growRowsGood(rows) {
  const heights = rows.map((row) => row.offsetHeight); // 1 layout
  requestAnimationFrame(() => {
    rows.forEach((row, i) => {
      row.style.height = `${heights[i] + 10}px`;        // writes only
    });
  });
}
```

**What this code does, line by line:**
1. `growRowsBad` loops over rows. Reading `offsetHeight` needs fresh layout.
2. The write right after it marks layout dirty, so the next read must reflow again — 100 reflows.
3. `growRowsGood` first maps all heights. Only the first read reflows; the rest reuse it.
4. `requestAnimationFrame` runs the writes just before the next frame paints.
5. All writes happen together, so the browser does one layout for the whole batch.

**In simple words:** moving or resizing boxes is costly, changing colours is cheaper, and `transform` is cheapest. Read all values first, then write.

**Real use cases:**
- A trading watchlist (Zerodha-style) flashes price cells. Changing `background-color` is repaint only; changing the cell width would reflow the whole grid.
- A side drawer animated with `left: -300px → 0` stuttered. Switching to `transform: translateX()` moved it to the compositor and made it smooth at 60 fps.

**Product & business lens:**
- Product: a live stock ticker, a Swiggy order tracker, or a bank statement table with expandable rows.
- Business result: smooth scroll and quick taps keep INP under 200 ms, so users trust the app with money.
- Cost of getting it wrong: janky screens on budget Android phones — most of India's users — look broken and raise support tickets.

**Where it breaks:**
- *Layout thrashing in loops* → detect: purple "Layout" blocks with a red "Forced reflow" warning in the DevTools Performance panel → fix: batch reads, then writes.
- *Animating `top`, `left`, `width`* → detect: dropped frames in the Performance panel → fix: animate `transform` and `opacity`.
- *Huge DOM (10,000+ nodes)* → every layout is slow → fix: virtualize lists (C4) and use `content-visibility: auto` for off-screen sections.

> **Quick check:**
> 1. Name the CRP stages in order.
> 2. True or false: changing `color` causes a reflow — why?
> 3. Which two properties can animate without layout or paint?

> **Answers:** 1. DOM → CSSOM → render tree → layout → paint → composite. 2. False — colour does not change size or position, so it is repaint only. 3. `transform` and `opacity`.

> **Spot the bug:**

```js
cards.forEach((card) => {
  card.style.width = `${container.clientWidth / 3}px`;
});
```

> **Answers:** Each loop writes a width and then reads `container.clientWidth` again, so the browser reflows on every card. Read `clientWidth` once before the loop and reuse it.

> **Explain it back:** A change to size or position causes a ___, a change to colour causes only a ___, and `transform` changes only need ___.

> **Answers:** reflow (layout) · repaint · composite.

## C3. Core Web Vitals: LCP, INP, CLS
`★★★ Must-know`

> **Think first:** Users say the Alkami login page "feels slow", but Lighthouse shows 95. How would you turn "feels slow" into a number?

> **30-second version:** Three Google numbers for real user experience: LCP (main content shows), INP (page reacts to taps), CLS (page does not jump). "Good" is LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1, measured at the 75th percentile of real users. Remember: **field data (RUM) is the truth; Lighthouse only finds causes.**

**What it is:** LCP (Largest Contentful Paint) = when the biggest image or text block shows. INP (Interaction to Next Paint) = the slowest typical delay from a tap or key to the next frame. CLS (Cumulative Layout Shift) = how much visible content jumps.

**Why it exists:** "The app feels slow" cannot be fixed or tracked. These numbers can. They also feed Google search ranking.

**What "75th percentile" means:** sort all real users' values. The p75 value is the one that is **good for 3 of every 4 real users**. If p75 LCP is 2.4 s, at least 75% of visits saw main content in 2.4 s or less.

**Picture it:** A restaurant.

| Analogy part | Real part |
|---|---|
| How soon the main dish arrives | LCP |
| How fast the waiter comes when you call | INP |
| The table shaking while you eat | CLS |
| A food critic's one visit | Lighthouse (lab test, one device) |
| Feedback cards from every guest | RUM / CrUX (field data from real users) |

The last two rows matter most in interviews. A critic visits once, on one day, with one appetite — like Lighthouse running on a fast laptop. Feedback cards from every guest show the real experience, which is what RUM and CrUX (Chrome UX Report) give you.

```mermaid
flowchart TD
  A["Slow page"] --> B["LCP over 2.5s"]
  A --> C["INP over 200ms"]
  A --> D["CLS over 0.1"]
  B --> E["CDN, stream SSR, preload hero, defer JS"]
  C --> F["Split long tasks, useTransition, Web Worker"]
  D --> G["Set width and height, reserve slots, font-display"]
```

*What to notice:* each vital has its own fix list. Fix the worst vital first, not all three at once.

```mermaid
sequenceDiagram
  autonumber
  participant U as Real user
  participant P as Page with web-vitals
  participant R as RUM endpoint
  participant D as Dashboard
  U->>P: Opens page, taps, scrolls
  P->>P: Measures LCP, INP, CLS
  P->>R: sendBeacon when tab is hidden
  R->>D: Store per page, device, country
  D-->>U: Team fixes the worst p75
```

1. Real users on real phones use the page.
2. The `web-vitals` library observes the browser's performance entries.
3. When the tab is hidden or closed, it sends the final values with `sendBeacon`.
4. The backend groups them by page, device and network.
5. The team reads p75 and fixes the worst vital on the worst page.

**Worked example — the LCP breakdown bar.** Login page LCP is 4.1 s. Split it into the four LCP sub-parts (each █ ≈ 200 ms):

| LCP part | Before | Bar | After fix | What fixed it |
|---|---|---|---|---|
| TTFB (server + network) | 1,200 ms | ██████ | 200 ms | HTML cached at CDN |
| Resource load delay | 600 ms | ███ | 100 ms | `fetchpriority="high"`, hero in HTML |
| Resource load duration | 1,800 ms | █████████ | 400 ms | 900 KB PNG → 200 KB AVIF |
| Element render delay | 500 ms | ██▌ | 200 ms | Defer 300 KB analytics JS |
| **Total LCP** | **4,100 ms** | | **900 ms** | |

How to read the bar: the longest bar is where you start. Here the image download (1.8 s) is the biggest part, so compressing the hero wins most. TTFB is second, so CDN caching comes next. Teams that skip this split often "optimise React" first, which only touches the smallest part, render delay.

Load duration maths: 900 KB × 8 = 7.2 megabits. On a 4 Mbps link that is 1.8 s. At 200 KB it is 0.4 s.

**Worked example — p75.** Eight visits with LCP (s): 1.1, 1.3, 1.6, 1.9, 2.2, 2.4, 3.8, 5.0. The 75% position is the 6th value: **2.4 s → "good"**. The two slow visits matter, but they do not decide the rating.

**Worked example — CLS.** An ad banner loads and pushes the "Pay" button down. It shifts content covering 50% of the screen by 25% of the screen height. Layout shift score = 0.5 × 0.25 = **0.125**, which is above 0.1. Fix: reserve the banner's height with CSS.

**Code walkthrough:** send field data to your own RUM endpoint.

```js
import { onLCP, onINP, onCLS } from 'web-vitals';

function send(metric) {
  const body = JSON.stringify({
    name: metric.name,        // 'LCP' | 'INP' | 'CLS'
    value: metric.value,      // ms for LCP/INP, unitless for CLS
    rating: metric.rating,    // 'good' | 'needs-improvement' | 'poor'
    page: location.pathname,
  });
  if (!navigator.sendBeacon('/rum', body)) {
    fetch('/rum', { method: 'POST', body, keepalive: true });
  }
}

onLCP(send);
onINP(send);
onCLS(send);
```

**What this code does, line by line:**
1. Line 1 imports the three observers from Google's `web-vitals` package.
2. `send` builds a small JSON body: metric name, value, rating and the page path.
3. `sendBeacon` queues the data even if the user is closing the tab.
4. If the beacon is refused (too big or blocked), `fetch` with `keepalive: true` is the fallback.
5. The last three lines register the observers. Each calls `send` when its value is final.

**In simple words:** measure real users, split the slow number into parts, and fix the biggest part first.

**Real use cases:**
- A bank's account page had bad INP because a 2,000-row table re-rendered on every filter key. Fix: `useTransition` for the filter and a virtual list (C4).
- A news-style offers page had CLS 0.3 from late-loading banners and web fonts. Fix: fixed slot heights and `font-display: swap` with a size-matched fallback font.

**From my projects:** The TELUS 70+ language Next.js platform needed fast LCP in every locale, so server rendering and static shells mattered.

**Product & business lens:**
- Product: a loan landing page, a Flipkart product page, a UPI app's home screen.
- Business result: faster LCP and stable layout raise conversion and help search ranking; INP keeps taps feeling instant.
- Cost of getting it wrong: a CLS jump right before "Pay" causes wrong taps — and angry calls to the bank.

**Where it breaks:**
- *Trusting only Lighthouse* → lab says 95, users suffer → detect: compare RUM p75 vs lab → fix: decide from field data.
- *Hero image found late* (set by JS or CSS background) → high load delay → fix: put `<img>` in server HTML with `fetchpriority="high"`.
- *Third-party scripts* (chat, analytics, A/B testing) → long tasks hurt INP → fix: load them after interaction or idle, audit each one's cost.

> **Fun fact:** INP replaced FID (First Input Delay) as a Core Web Vital on 12 March 2024. FID only measured the *first* click; INP looks at all of them.

> **Quick check:**
> 1. What are the "good" limits for LCP, INP and CLS?
> 2. True or false: a Lighthouse score is enough to prove users are happy — why?
> 3. The "Pay" button jumps down when an ad banner loads. Which vital, and the fix?

> **Answers:** 1. LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1, at p75 of real users (good for 3 of every 4). 2. False — it is lab data from one device; RUM field data tells the truth. 3. CLS — reserve the banner's space (width/height or min-height).

> **Explain it back:** LCP splits into TTFB, resource load ___, resource load ___ and element render ___; p75 means the value is good for ___ of every 4 real users.

> **Answers:** delay · duration · delay · 3.

## C4. Bundle splitting, lazy loading and virtualization
`★★★ Must-know`

> **Think first:** The Fuel-ix analytics dashboard ships a 400 KB chart library on the login page. Does the login page need it? And what happens if the transactions page puts 1,00,000 rows in the DOM?

> **30-second version:** Code splitting breaks one big JavaScript file into small chunks. Lazy loading downloads a chunk only when it is needed. Virtualization puts only the visible rows (plus a few extra) in the DOM. Remember: **measure first, ship less JS, and never render rows the user cannot see.**

**What it is:** Three ways to do less work. **Code splitting** = the bundler (webpack, Turbopack, Vite) emits many chunks instead of one. **Lazy loading** = load a chunk on first use with `React.lazy` or `next/dynamic`. **Virtualization** (also called windowing) = render about 25 rows of a 1,00,000-row list and swap them as the user scrolls.

**Why it exists:** Users on mid-range phones pay for every KB twice: once to download it and once to parse and run it. And the DOM is not free. 1,00,000 rows × ~10 nodes each = 10 lakh nodes, which freezes any browser during layout (C2).

**Picture it:** Zomato does not download every restaurant's photos at once — only what you scroll to.

| Analogy part | Real part |
|---|---|
| The menu shows only the first page of restaurants | Route-based code splitting |
| Photos of a restaurant load when you open it | Lazy loading a component on first use |
| The waiter brings dishes for your table, not the whole kitchen | Virtualization — only visible rows exist |
| The kitchen keeps the full menu ready | The data array stays in memory or on the server |

The pattern is the same in all rows: keep the full thing nearby, but hand the user only what they are looking at now. Splitting and lazy loading save **network and parse time**; virtualization saves **DOM and layout time**.

```mermaid
flowchart TD
  A["Big bundle"] --> B["Split by route - automatic in Next.js"]
  A --> C["Lazy heavy widgets - React.lazy, next/dynamic"]
  A --> D["Tree-shake - ESM imports, fewer barrel files"]
  E["Huge list"] --> F["Virtualize - visible rows plus overscan"]
  E --> G["Server paging or cursor streaming"]
```

*What to notice:* the left side fixes "too much code"; the right side fixes "too much data on screen". They are separate problems with separate fixes.

```mermaid
sequenceDiagram
  autonumber
  participant U as User
  participant B as Browser
  participant C as CDN
  U->>B: Opens /login
  B->>C: GET main chunk and login chunk only
  C-->>B: 120 KB JS
  U->>B: Clicks Reports tab
  B->>C: GET ReportChart chunk
  C-->>B: 400 KB chart chunk
  B->>B: Suspense swaps skeleton for chart
```

1. The user opens the login page. Nothing about charts is needed yet.
2. The browser downloads only the shared main chunk and the login route's chunk.
3. The first view is light, so it becomes interactive quickly.
4. Later the user clicks "Reports". This is the first moment the chart is needed.
5. `React.lazy` triggers a dynamic `import()`, so the browser fetches the chart chunk now.
6. The 400 KB arrives while a skeleton is on screen.
7. Suspense swaps the skeleton for the real chart once the code is ready.

**Virtualization — what is in the DOM?** 1,00,000 rows, each 40 px tall, in a 600 px scroll box. The user has scrolled to `scrollTop = 40,000 px`.

```mermaid
flowchart TD
  T["Rows 0 to 994 - scrolled away, NOT in DOM, only empty space"] --> O1["Rows 995 to 999 - overscan above, in DOM"]
  O1 --> V["Rows 1000 to 1014 - visible in the 600px window"]
  V --> O2["Rows 1015 to 1019 - overscan below, in DOM"]
  O2 --> B["Rows 1020 to 99999 - NOT in DOM, only empty space"]
```

*What to notice:* only 25 rows exist as real elements. The "empty space" is one tall inner `div` (1,00,000 × 40 = 40,00,000 px) that gives the scrollbar its correct size.

**Watch it move:** the user scrolls down (row height 40 px, viewport 600 px, overscan 5).

| scrollTop | First visible row | Rows in DOM | DOM row count |
|---|---|---|---|
| 0 | 0 | 0 to 19 | 20 |
| 4,000 | 100 | 95 to 119 | 25 |
| 40,000 | 1000 | 995 to 1019 | 25 |
| 39,99,400 | 99,985 | 99,980 to 99,999 | 20 |

Read the last column: no matter where you are, the DOM holds 20–25 rows. At the top and bottom there is no overscan on one side, so the count drops to 20. That flat number is the whole point — scroll cost stays the same for 100 rows or 1 crore rows.

**Worked example:** first visible row = `floor(40,000 / 40)` = 1000. Visible count = `ceil(600 / 40)` = 15. Start = 1000 − 5 = 995. End = 1000 + 15 + 5 = 1020 (exclusive). So rows 995 to 1019 render — 25 rows, each placed at `top = index × 40`.

**Code walkthrough (virtual list, fixed row height):**

```jsx
import { useState } from 'react';

const ROW_H = 40;    // every row is 40 px tall
const VIEW_H = 600;  // the scroll box is 600 px tall
const OVERSCAN = 5;  // extra rows above and below

export function VirtualList({ rows }) {
  const [scrollTop, setScrollTop] = useState(0);
  const first = Math.floor(scrollTop / ROW_H);
  const start = Math.max(0, first - OVERSCAN);
  const end = Math.min(rows.length, first + Math.ceil(VIEW_H / ROW_H) + OVERSCAN);

  return (
    <div style={{ height: VIEW_H, overflowY: 'auto' }}
         onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}>
      <div style={{ height: rows.length * ROW_H, position: 'relative' }}>
        {rows.slice(start, end).map((row, i) => (
          <div key={row.id} style={{ position: 'absolute', left: 0, right: 0,
               height: ROW_H, top: (start + i) * ROW_H }}>
            {row.narration} · ₹{row.amount}
          </div>
        ))}
      </div>
    </div>
  );
}
```

**What this code does, line by line:**
1. The three constants fix the geometry. Fixed height makes the maths simple; real libraries also measure variable heights.
2. `scrollTop` state holds how far the user has scrolled, in pixels.
3. `first` is the first row whose top edge is at or above the window's top.
4. `start` and `end` add 5 rows of overscan on each side, clamped to the array bounds. Overscan hides blank flashes during fast scroll.
5. The outer `div` is the 600 px scroll box. Its `onScroll` updates state, which re-renders the slice.
6. The inner `div` is as tall as all rows together, so the scrollbar looks correct.
7. Each visible row is absolutely positioned at its true `top`, so it appears in the right place.
8. `key={row.id}` uses a stable id, not the array index, so React reuses the right DOM nodes.

**Code walkthrough (lazy loading):**

```jsx
import { lazy, Suspense } from 'react';

const ReportChart = lazy(() => import('./ReportChart')); // separate chunk

export function ReportsTab({ rows }) {
  return (
    <Suspense fallback={<ChartSkeleton />}>
      <ReportChart data={rows} />
    </Suspense>
  );
}
```

**What this code does, line by line:**
1. `import('./ReportChart')` is a dynamic import. The bundler sees it and puts the chart in its own chunk.
2. `lazy` wraps it so React downloads the chunk the first time `ReportChart` renders.
3. `Suspense` shows `ChartSkeleton` while the chunk downloads, so the tab does not go blank.
4. On the second visit the chunk is cached, so the chart shows at once.

**In simple words:** send less code at first, load the rest when needed, and only draw the rows the user can see.

**Real use cases:**
- 1,00,000-row transaction history in a bank portal: server paging with a cursor + a virtual table + filters kept in the URL.
- An admin console loaded a rich-text editor and a PDF viewer on every page. Lazy loading both removed them from every page's first load; only users who open a document pay for them.

**From my projects:** For a dashboard like the Fuel-ix AI usage analytics, I'd lazy-load the chart library so the first view stays light.

**Product & business lens:**
- Product: Zerodha-style order book, a Flipkart category page with infinite scroll, a bank statement screen.
- Business result: smaller first-load JS improves LCP and INP on budget phones; virtual lists keep scrolling smooth.
- Cost of getting it wrong: a frozen statement page on a ₹10,000 phone looks like a bank outage to the customer.

**Where it breaks:**
- *Tree-shaking does not work* → the whole library ships. Detect: bundle analyzer shows the full package. Fix: use ESM imports, mark `sideEffects: false`, avoid giant barrel `index.js` files.
- *Variable row heights* in a virtual list → rows overlap or jump. Fix: measure and cache each row height (`measureElement` in TanStack Virtual).
- *Ctrl+F and screen readers* cannot find rows not in the DOM. Fix: provide server search, and set `aria-rowcount` and `aria-rowindex` on the grid.

> **Quick check:**
> 1. What is the first step before cutting bundle size?
> 2. True or false: a virtual list puts all 50,000 rows in the DOM but hides them — why?
> 3. A PDF viewer is used by 2% of users. How do you load it?

> **Answers:** 1. Measure with `@next/bundle-analyzer` — otherwise you may cut the wrong thing. 2. False — only visible rows plus overscan (~25) are in the DOM; hiding 50,000 nodes would still cost memory and layout. 3. Lazy-load it with `React.lazy` or `next/dynamic`, because 98% of users should not pay for it.

> **Predict the output:** viewport 500 px, row height 50 px, overscan 3, `scrollTop = 2,000`. Which rows are in the DOM?

> **Answers:** first = 2000 / 50 = 40; visible = 10; start = 37; end = 40 + 10 + 3 = 53 (exclusive). Rows 37 to 52, so 16 rows.

> **Explain it back:** Code splitting reduces the ___ the user downloads; virtualization reduces the number of ___ nodes; overscan exists to hide ___ during fast scroll.

> **Answers:** JavaScript · DOM · blank flashes.

## C5. Off the main thread and offline: Web Workers, Service Workers, browser storage
`★★★ Must-know`

> **Think first:** Searching 2 lakh transactions freezes the screen for 400 ms. Separately, the FD-rates page shows a blank screen in a lift with no signal. Are these the same problem?

> **30-second version:** A **Web Worker** is a background thread for heavy CPU work, so taps stay fast. A **Service Worker** is a proxy between the page and the network, so the app can work offline and become a PWA (Progressive Web App). **Storage** choices: cookies (sent to server), localStorage (small, sticky), sessionStorage (one tab), IndexedDB (big, async). Remember: **Web Worker = CPU, Service Worker = network.**

**What it is:**
- **Web Worker:** a script that runs on a separate thread. It has no DOM access. It talks to the page only by `postMessage`.
- **Service Worker:** a script the browser installs per site. It sits between your page and the network, can answer requests from a cache, and runs even when no page is open (for push).
- **PWA:** a website with a web app manifest, a Service Worker and HTTPS. Browsers can install it like an app.
- **Browser storage:** places to keep data on the user's device. Each has different size, life and security.

**Why it exists:** JavaScript on the page runs on one main thread, which also does layout and paint (C2). A 400 ms loop blocks every tap. And the network is not always there — in a lift, a train, or a tier-3 town. Without workers, apps freeze; without a Service Worker, they go blank offline.

**Picture it:** A busy bank branch.

| Analogy part | Real part |
|---|---|
| The cashier at the counter | Main thread — serves every customer tap |
| A back-office clerk who counts bundles of notes | Web Worker — heavy work off the counter |
| The reception desk that answers common questions from a printed sheet | Service Worker — answers from cache, else forwards |
| A token slip the customer carries | Cookie — goes with every visit |
| A notice on the customer's own desk | localStorage — stays until removed |
| A sticky note for one visit | sessionStorage — gone when the tab closes |
| The branch's filing cabinet | IndexedDB — large, structured, indexed |

Read the first three rows as "who does the work" and the last four as "where data lives". The cashier must never count notes, or the queue stops. That is the rule for the main thread too.

```mermaid
flowchart LR
  M["Main thread - React, layout, paint"] -->|"postMessage"| W["Web Worker - search, parse, crypto"]
  W -->|"postMessage result"| M
  M -->|"fetch"| S["Service Worker - network proxy"]
  S --> C["Cache Storage"]
  S --> N["Network and API"]
  M --> L["localStorage and sessionStorage"]
  S --> I["IndexedDB"]
  W --> I
```

*What to notice:* the Web Worker and the Service Worker are both "workers" with no DOM, but they solve different problems. IndexedDB is the one store that every context can reach.

```mermaid
sequenceDiagram
  autonumber
  participant P as Page
  participant S as Service Worker
  participant C as Cache Storage
  participant N as Network
  P->>S: fetch /api/fd-rates
  S->>C: match request
  C-->>S: cached rates from 9 AM
  S-->>P: respond with cached copy at once
  S->>N: fetch fresh copy in background
  N-->>S: rates from 11 AM
  S->>C: put fresh copy for next time
```

1. The page calls `fetch('/api/fd-rates')` as normal. It does not know a Service Worker exists.
2. The Service Worker's `fetch` handler catches the request and looks in its cache.
3. The cache has a copy from 9 AM.
4. The worker returns that copy at once, so the page shows rates even with no signal.
5. In the background it still asks the network for a fresh copy.
6. If the network is up, the 11 AM rates arrive.
7. It stores them, so the next visit shows newer data. This strategy is called **stale-while-revalidate**.

**Watch it move:** Service Worker lifecycle on a new deploy.

| Step | Old worker v1 | New worker v2 | What the user sees |
|---|---|---|---|
| 1. Deploy, page loads | Active, controls page | Downloaded, `install` runs | Old app |
| 2. Install done | Still active | Waiting | Old app |
| 3. All tabs closed (or `skipWaiting`) | Gone | `activate` runs, old caches deleted | — |
| 4. Next open | — | Active, controls page | New app |

The "waiting" row surprises most teams. A new worker does not take over while any tab still uses the old one. That is why users "need two reloads" after a deploy, unless you call `skipWaiting()` and show a "New version — refresh" banner.

**Storage options compared:**

| Property | Cookie | localStorage | sessionStorage | IndexedDB |
|---|---|---|---|---|
| Size | ~4 KB each | ~5 MB per origin | ~5 MB per origin | Large, quota-based |
| Lives until | Expiry, or session | Cleared by user or code | Tab closes | Cleared or evicted |
| Sent to server | Yes, every request | No | No | No |
| JS can read | Yes, unless `HttpOnly` | Yes (sync, strings) | Yes (sync, strings) | Yes (async, objects) |
| Good for | Session id (`HttpOnly`) | Theme, language | One-tab wizard step | Offline data, drafts |

How to read this table: the "Sent to server" row is the security story. Only cookies travel automatically, which is why they carry sessions — and why they bring CSRF risk (C7). The "JS can read" row is the XSS story: anything JS can read, an injected script can steal (C6). Size limits are approximate and vary by browser *(as of Dec 2026)*.

**Worked example:** search 2,00,000 transactions on the main thread: filter + sort ≈ 400 ms on a mid-range phone (illustrative). That is one 400 ms long task, so a tap during it waits up to 400 ms — INP is poor. Moved to a Web Worker, the main thread only sends the query (< 1 ms) and renders 500 results (≈ 20 ms). Taps stay under 50 ms.

**Code walkthrough (Web Worker):**

```js
// main.js — UI thread
const worker = new Worker(new URL('./txn-worker.js', import.meta.url),
  { type: 'module' });
worker.onmessage = (e) => renderRows(e.data);   // only paints results
export const onSearch = (text) => worker.postMessage({ text });

// txn-worker.js — background thread, no DOM here
let all = [];
self.onmessage = async ({ data }) => {
  if (!all.length) all = await (await fetch('/api/txns?year=2026')).json();
  const q = data.text.toLowerCase();
  const rows = all
    .filter((t) => t.narration.toLowerCase().includes(q))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 500);
  self.postMessage(rows);
};
```

**What this code does, line by line:**
1. `new Worker(new URL(...), { type: 'module' })` starts a module worker. The `new URL` form lets bundlers find the file.
2. `onmessage` on the page receives results and only renders them — cheap work.
3. `onSearch` sends the search text to the worker. The page thread is free again at once.
4. In the worker, `all` caches the 2 lakh transactions after the first fetch. Workers can call `fetch`.
5. The filter, sort and slice are the heavy 400 ms. They run on the worker's own thread.
6. `self.postMessage(rows)` sends 500 rows back. Data is copied (structured clone), so keep results small.

**Code walkthrough (Service Worker, stale-while-revalidate):**

```js
// sw.js — registered by the page with navigator.serviceWorker.register('/sw.js')
const CACHE = 'rates-v1';

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (url.pathname !== '/api/fd-rates') return;   // everything else: normal
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(event.request);
    const fresh = fetch(event.request)
      .then((res) => { cache.put(event.request, res.clone()); return res; })
      .catch(() => cached);                        // offline: fall back
    event.waitUntil(fresh);                        // keep worker alive
    return cached || fresh;
  })());
});
```

**What this code does, line by line:**
1. `CACHE` names the cache with a version, so a new deploy can delete old caches.
2. The `fetch` listener sees every request from pages this worker controls.
3. Requests other than `/api/fd-rates` return early, so the browser handles them normally.
4. `respondWith` tells the browser "I will answer this one".
5. `cache.match` looks for a saved copy. `fresh` starts a network call in parallel.
6. On success the response is cloned and saved (a body can be read only once, hence `clone`).
7. On network failure `fresh` falls back to the cached copy.
8. `waitUntil` keeps the worker alive until the background update finishes.
9. It returns the cached copy at once if there is one, else waits for the network.

**In simple words:** heavy work goes to a Web Worker, offline support comes from a Service Worker, and secrets never go in JS-readable storage.

**Real use cases:**
- A bank's statement page parses a 20 MB CSV in a Web Worker, so the "Download" spinner keeps spinning and the page stays usable.
- A field-sales loan app (agents in rural areas) saves the half-filled KYC form in IndexedDB and syncs when the signal returns, using a Service Worker.

**Product & business lens:**
- Product: Swiggy-like order tracking on weak networks, an offline FD-rates or branch-locator page, a PWA for field agents.
- Business result: fewer "app froze" complaints and fewer lost forms; a PWA avoids app-store install friction.
- Cost of getting it wrong: a buggy Service Worker caches an old broken `index.html`, and users stay stuck on it until the worker updates.

**Where it breaks:**
- *Worker touches `document`* → `ReferenceError`. Detect: console error from the worker file. Fix: send data to the page and let the page update the DOM.
- *Huge `postMessage` payloads* → the copy itself is slow. Fix: send less, or transfer an `ArrayBuffer` (ownership moves, no copy).
- *Service Worker serves stale app shell* → users see old code after deploy. Fix: version caches, delete old ones in `activate`, and show a refresh banner.

> **Quick check:**
> 1. Web Worker or Service Worker: which one makes an app work offline?
> 2. True or false: a Web Worker can update a React component's DOM directly — why?
> 3. Where would you keep a 2 MB offline draft of a loan form?

> **Answers:** 1. Service Worker — it sits between the page and the network and can answer from cache. 2. False — workers have no DOM; they `postMessage` data and the page renders it. 3. IndexedDB — it is async, holds structured objects and has far more space than localStorage.

> **Spot the bug:**

```js
// txn-worker.js
self.onmessage = ({ data }) => {
  document.getElementById('count').textContent = data.length;
};
```

> **Answers:** Workers have no `document`, so this throws `ReferenceError`. Post the count back with `self.postMessage(data.length)` and update the DOM on the page.

> **Explain it back:** A Web Worker moves ___ work off the main thread; a Service Worker sits between the page and the ___; the only storage sent to the server automatically is the ___.

> **Answers:** CPU-heavy · network · cookie.

## C6. XSS and CSP
`★★★ Must-know`

> **Think first:** Your bank app keeps the JWT in `localStorage`. One third-party script has an XSS bug. What can the attacker take?

> **30-second version:** XSS (Cross-Site Scripting) means the attacker's script runs inside your page, with your page's powers. React escapes text by default, so XSS enters through `dangerouslySetInnerHTML`, `javascript:` URLs and third-party scripts. CSP (Content Security Policy) is a response header that tells the browser which scripts may run. Remember: **sanitise first, CSP as the second wall, and keep tokens where JS cannot read them.**

**What it is:** **XSS** = untrusted text ends up being run as code in a victim's browser. There are three kinds (table below). **CSP** = a header like `script-src 'self' 'nonce-abc'`. The browser refuses any script that does not match the list.

**Why it exists:** A script in your page can read the DOM, call your APIs with the user's cookies, and read `localStorage`. In banking that means account takeover. CSP exists because sanitising can fail; it is a second wall.

**Picture it:**

| Analogy part | Real part |
|---|---|
| A thief walks into the branch wearing a fake staff badge | Attacker's script runs with your page's rights |
| The badge was printed from a customer's complaint form | Stored XSS from a comment or note field |
| Security guard with a list of staff names | CSP allow-list of script sources |
| A one-day code word given only to today's staff | CSP nonce, new on every response |

The point of the last two rows: a guard list alone can be fooled if the thief copies a name. A fresh code word every day (a nonce per response) cannot be guessed by injected HTML.

| XSS type | Where the payload lives | Example |
|---|---|---|
| Stored | Saved in your database | `<img src=x onerror=...>` in a loan note |
| Reflected | In the URL, echoed by the server | `/search?q=<script>...` |
| DOM-based | In the URL, written by your own JS | `el.innerHTML = location.hash` |

How to read this table: stored XSS is the most dangerous, because every viewer of that note is attacked. Reflected and DOM-based need the victim to click a crafted link. DOM-based never touches your server, so only frontend review and CSP catch it.

```mermaid
flowchart LR
  A["Untrusted input - notes, URL, third-party"] --> S1["dangerouslySetInnerHTML"]
  A --> S2["href with javascript URL"]
  A --> S3["innerHTML, eval"]
  S1 --> X["Script runs in your origin"]
  S2 --> X
  S3 --> X
  X --> T["Steals tokens, calls APIs as user"]
```

*What to notice:* React's normal `{text}` rendering is not in this picture. XSS needs one of these "sinks" (places where text becomes HTML or code).

```mermaid
sequenceDiagram
  autonumber
  participant A as Attacker
  participant S as Bank server
  participant V as Victim browser
  participant E as Evil server
  A->>S: Save note with img onerror payload
  S-->>V: Loan page HTML with the raw note
  V->>V: Browser runs the onerror script
  V->>E: Script sends localStorage token
  E->>S: Attacker calls API with stolen token
```

1. The attacker types a note containing `<img src=x onerror="...">` and saves it.
2. A staff member or customer opens the loan page. The server returns the note as raw HTML.
3. The image fails to load, so the browser runs the `onerror` code — inside the bank's origin.
4. The script reads the token from `localStorage` and sends it to the attacker's server.
5. The attacker now calls bank APIs as the victim. HttpOnly cookies would have blocked step 4.

```mermaid
sequenceDiagram
  autonumber
  participant B as Browser
  participant S as Server
  participant R as CSP report endpoint
  B->>S: GET /loan/42
  S-->>B: HTML plus CSP header with nonce r4nd0m
  B->>B: Run script tags that carry nonce r4nd0m
  B->>B: Block injected inline handler, no nonce
  B->>R: Send violation report
```

1. The browser asks for the page.
2. The server makes a fresh random nonce, puts it in the CSP header and on its own `<script nonce>` tags.
3. Scripts with the right nonce run as normal.
4. The injected `onerror` handler has no nonce (and inline handlers are not allowed), so the browser blocks it.
5. The browser posts a violation report, so the team learns about the bug from real traffic.

**Worked example:** A CSP rollout on a loan portal. Week 1: send `Content-Security-Policy-Report-Only` with the target policy. Reports show 3 sources: your own scripts, a chat widget and an old inline analytics snippet. Week 2: move the snippet into a nonce'd script and allow the chat domain. Week 3: reports are near zero, so switch to the enforcing header.

**Code walkthrough (Express middleware for a nonce-based CSP):**

```js
import crypto from 'node:crypto';

app.use((req, res, next) => {
  const nonce = crypto.randomBytes(16).toString('base64');
  res.locals.nonce = nonce;                      // templates add it to <script>
  res.setHeader('Content-Security-Policy', [
    "default-src 'self'",
    `script-src 'nonce-${nonce}' 'strict-dynamic'`,
    "object-src 'none'",
    "base-uri 'self'",
    "frame-ancestors 'none'",
  ].join('; '));
  next();
});

// In React: sanitise before injecting any HTML
// <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(note.html) }} />
```

**What this code does, line by line:**
1. Every request gets 16 random bytes as a nonce, so an attacker cannot guess it.
2. `res.locals.nonce` passes it to the page template, which writes `<script nonce="...">`.
3. `default-src 'self'` — by default, load things only from our own origin.
4. `script-src 'nonce-…' 'strict-dynamic'` — only nonce'd scripts run; scripts they load are trusted too.
5. `object-src 'none'` blocks old plugins; `base-uri 'self'` stops `<base>` tag hijacks.
6. `frame-ancestors 'none'` stops other sites from framing us (clickjacking).
7. The comment shows the React side: `DOMPurify.sanitize` strips `onerror`, `<script>` and `javascript:` before rendering.

**In simple words:** never let user text become code, and tell the browser exactly which scripts are allowed to run.

**Real use cases:**
- A loan portal shows user notes as HTML. Sanitise with DOMPurify first, or render plain text.
- A bank's marketing pages load many third-party tags. A strict CSP with report-only first showed which tags were really in use and removed the rest.

**From my projects:** For CRM plugins like the TELUS Zendesk/Helpshift ones, the rule is: accept host-page messages only after an `event.origin` check — another place where untrusted input enters.

**Product & business lens:**
- Product: any page that shows user-written content — loan notes, chat transcripts, support tickets, product reviews on Flipkart.
- Business result: no account takeover headlines; passing bank security audits and pen tests faster.
- Cost of getting it wrong: one stored XSS on a staff console can expose every customer that staff member opens.

**Where it breaks:**
- *`dangerouslySetInnerHTML` with raw user HTML* → detect: lint rule and code review → fix: DOMPurify or plain text.
- *`href={user.website}`* with `javascript:alert(1)` → detect: security tests with that payload → fix: allow only `https:` URLs.
- *CSP with `'unsafe-inline'`* → it no longer blocks injected inline scripts → fix: nonces or hashes, then remove `'unsafe-inline'`.

> **Spot the bug:** (a loan portal shows the customer's notes)

```jsx
function LoanNote({ note }) {
  // note.html comes from the customer's "comments" box
  return <div dangerouslySetInnerHTML={{ __html: note.html }} />;
}
```

> **Answers:** Stored XSS — raw user HTML runs as script (for example `<img onerror=...>`). Fix: `DOMPurify.sanitize(note.html)` first (or render plain text), plus a nonce-based CSP as a second wall.

> **Fun fact:** The 2005 "Samy" worm on MySpace was pure XSS — it added over a million friend requests in under a day.

> **Quick check:**
> 1. React escapes text by default. Name two ways XSS still gets in.
> 2. True or false: a CSP replaces input sanitising — why?
> 3. Why does a nonce change on every response?

> **Answers:** 1. `dangerouslySetInnerHTML` with raw HTML, and `javascript:` URLs in `href` (also third-party scripts) — these skip React's escaping. 2. False — CSP is a second wall; a policy mistake or allowed domain can still let a script run, so you sanitise too. 3. So injected HTML cannot guess or reuse it; a fixed nonce would be copied by the attacker.

> **Explain it back:** XSS happens when untrusted text reaches a ___ such as `innerHTML`; CSP tells the browser which ___ may run; the safest place for a token is a cookie marked ___.

> **Answers:** sink · scripts · HttpOnly.

## C7. CSRF, CORS and where the token lives
`★★★ Must-know`

> **Think first:** A partner site auto-submits a hidden "transfer money" form to your bank. Your API has a strict CORS policy. Is the customer safe?

> **30-second version:** CSRF (Cross-Site Request Forgery) is an attack: another site makes the user's browser send a request, and the browser attaches the user's cookies. CORS (Cross-Origin Resource Sharing) is a browser rule about which other origins may **read** your responses. CORS does not stop CSRF. Remember: **SameSite cookies + CSRF token + Origin check for CSRF; HttpOnly cookie via a BFF for tokens.**

**What it is:**
- **CSRF:** the attacker cannot read your cookies, but can make the browser *use* them, by submitting a form or loading an image pointed at your API.
- **CORS:** by default, JS on `app.mybank.in` cannot read a response from `api.mybank.in` (different origin). The API opts in with `Access-Control-Allow-*` headers. For "non-simple" requests the browser first sends a **preflight** `OPTIONS` request to ask permission.
- **Token storage:** where the login proof lives in the browser — `localStorage`, memory, or a cookie. This chapter is the home for that answer.

**Why it exists:** Browsers attach cookies to requests automatically. That is handy for sessions but dangerous: any site can trigger a request to your bank. CORS exists to protect *reading* data across origins. It was never designed to block requests from arriving.

**Picture it:**

| Analogy part | Real part |
|---|---|
| A forged cheque that carries your real signature | CSRF — real cookie, fake intent |
| The bank checks "was this cheque issued from your own chequebook?" | CSRF token / Origin check |
| A rule that a cheque is valid only if handed over at your home branch | `SameSite` cookie |
| A clerk who decides who may look at the ledger | CORS — who may *read* the response |
| Keeping your ATM PIN in your head, not written on the card | HttpOnly cookie / BFF — JS cannot read the token |

How to read it: CSRF is about *intent* (you did not mean to send this), while CORS is about *reading* (may this site see the answer?). Mixing these two up is the most common wrong answer in this topic.

```mermaid
flowchart LR
  B["Browser"] -->|"HttpOnly session cookie only"| F["BFF on Node"]
  F -->|"access token, never sent to browser"| A["Bank APIs"]
  F --> S["Session store - Redis"]
  E["Evil site"] -.->|"forged POST, cookie blocked by SameSite"| F
```

*What to notice:* the browser never holds the access token. The BFF (Backend-for-Frontend) holds it, and `SameSite` stops cross-site requests from carrying the session cookie.

**CSRF, step by step (no defences):**

```mermaid
sequenceDiagram
  autonumber
  participant U as User browser
  participant K as Bank
  participant E as Evil site
  U->>K: Login, gets session cookie
  U->>E: Opens a link from a WhatsApp forward
  E-->>U: Page with hidden form to bank transfer
  U->>K: Form auto-submits POST with bank cookie
  K-->>K: Cookie is valid, transfer done
```

1. The user logs in to the bank. The bank sets a session cookie.
2. In another tab the user opens a "free cashback" link.
3. That page has a hidden `<form action="https://mybank.in/transfer" method="POST">` with the attacker's account number.
4. JavaScript submits it. The browser attaches the bank cookie, because the request goes to the bank's domain.
5. The bank sees a valid cookie and moves the money. With `SameSite=Lax`, step 4 sends **no** cookie, because a cross-site POST does not carry Lax cookies — so the bank returns 401.

**CORS preflight, step by step:**

```mermaid
sequenceDiagram
  autonumber
  participant J as JS on app.mybank.in
  participant B as Browser
  participant A as api.mybank.in
  J->>B: fetch PUT with JSON and Authorization header
  B->>A: OPTIONS preflight with Origin and requested method
  A-->>B: Allow origin app.mybank.in, PUT, max-age 600
  B->>A: Real PUT request
  A-->>B: 200 with Allow-Origin header
  B-->>J: Response is readable
```

1. Your JS calls `fetch` with `PUT`, a JSON body and an `Authorization` header — this is not a "simple" request.
2. The browser first sends `OPTIONS` with `Origin`, `Access-Control-Request-Method: PUT` and `Access-Control-Request-Headers`.
3. The API answers with `Access-Control-Allow-Origin`, `-Methods`, `-Headers` and `-Max-Age: 600`, so the browser caches this "yes" for 10 minutes.
4. Now the browser sends the real `PUT`.
5. The response also carries `Access-Control-Allow-Origin`.
6. Only then can your JS read the body. If any header is missing, the request may still reach the server, but JS gets a CORS error.

**Watch it move:** what each defence does to the forged POST.

| Defence on | Cookie sent? | Request reaches bank? | Transfer happens? |
|---|---|---|---|
| None | Yes | Yes | Yes — attack works |
| Strict CORS only | Yes | Yes | Yes — CORS does not block it |
| `SameSite=Lax` cookie | No | Yes | No — 401, no session |
| CSRF token check | Yes | Yes | No — 403, token missing |
| Origin header check | Yes | Yes | No — 403, wrong origin |

Read the "Strict CORS only" row twice: the request still arrives and the money still moves. That row is the whole interview question in one line. Use at least two of the last three rows together, because each one has gaps (old browsers, same-site subdomains, GET endpoints that change data).

**Token storage options:**

| Option | XSS can steal it? | CSRF risk? | Verdict |
|---|---|---|---|
| `localStorage` | Yes — any script reads it | No | Avoid for banking |
| JS memory only | Harder, lost on reload | No | OK for short access token |
| HttpOnly cookie | No — JS cannot read it | Yes — add SameSite + token | Good |
| BFF session cookie | No — token stays on server | Yes — add SameSite + token | Best for banks |

How to read it: no option is free. Cookies trade XSS risk for CSRF risk, but CSRF has simple, well-known fixes. Token theft via XSS has no fix once it happens, because the attacker can use the token from anywhere until it expires.

**Worked example:** a refresh-token setup for an SPA that must call APIs directly. Access token lives 10 minutes in memory. Refresh token lives 7 days in an `HttpOnly; Secure; SameSite=Strict` cookie scoped to `Path=/auth/refresh`. On reload, the app calls `/auth/refresh` once (≈ 80 ms) and gets a new access token. If XSS happens, the attacker gets at most a 10-minute token, not 7 days.

**Code walkthrough (Express: CORS, CSRF checks, safe cookie):**

```js
import cors from 'cors';

const ALLOWED = ['https://app.mybank.in'];
app.use(cors({ origin: ALLOWED, credentials: true, maxAge: 600 }));

app.use((req, res, next) => {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  const origin = req.get('Origin');
  if (origin && !ALLOWED.includes(origin)) return res.status(403).end();
  if (req.get('X-CSRF-Token') !== req.session.csrfToken) {
    return res.status(403).end();
  }
  next();
});

app.post('/login', async (req, res) => {
  const sid = await createSession(req.body);    // token kept in Redis
  res.cookie('sid', sid, { httpOnly: true, secure: true,
    sameSite: 'lax', path: '/' });
  res.sendStatus(204);
});
```

**What this code does, line by line:**
1. `ALLOWED` lists the only origin whose JS may read our responses.
2. `cors(...)` answers preflights; `credentials: true` allows cookies; `maxAge: 600` caches the preflight for 10 minutes.
3. The second middleware skips safe methods. GET must never change data, so it needs no CSRF check.
4. For writes, a wrong `Origin` header gets 403. Browsers send `Origin` on cross-site POSTs, and JS cannot fake it.
5. The `X-CSRF-Token` header must match the token stored in the session. An evil form cannot set custom headers.
6. `/login` creates a server session and sets `sid` as `HttpOnly` (JS cannot read), `Secure` (HTTPS only) and `SameSite=Lax`.

**In simple words:** CSRF uses your cookie without your consent; CORS only decides who can read answers. Stop CSRF with SameSite, a token and an Origin check.

**Real use cases:**
- A bank's net-banking web moved tokens out of `localStorage` into a BFF with HttpOnly session cookies after a pen-test finding.
- A partner portal on `partner.mybank.in` called `api.mybank.in`. Preflights on every request added ~50 ms; `Access-Control-Max-Age` cut that to one preflight per 10 minutes.

**Product & business lens:**
- Product: fund transfer, UPI mandate setup, address change — any state-changing action in a logged-in app.
- Business result: passing RBI-style security audits and pen tests; fewer fraud cases.
- Cost of getting it wrong: one CSRF on "add beneficiary" lets attackers drain accounts — a regulatory and trust disaster.

**Where it breaks:**
- *`Access-Control-Allow-Origin: *` with credentials* → browsers reject it; teams then "fix" it by reflecting any origin → anyone can read user data. Fix: an explicit allow-list.
- *GET endpoints that change data* (`/logout`, `/approve?id=`) → `SameSite=Lax` still sends cookies on top-level GET → fix: state changes only on POST/PUT/DELETE.
- *Sibling subdomains* (a hacked `blog.mybank.in`) are "same-site", so `SameSite` does not help → fix: CSRF token + Origin check as well.

> **Real interview moment:** Indian GCC and bank loops ask straight: "Where will you store the JWT?" Say `localStorage` and the next question is "what happens with one XSS bug?". Lead with HttpOnly cookies and a BFF.

> **Quick check:**
> 1. Which cookie flags make the safest session cookie?
> 2. True or false: a strict CORS policy stops CSRF — why?
> 3. A partner site auto-submits a hidden "transfer money" form to your bank. Name two defences.

> **Answers:** 1. `HttpOnly; Secure; SameSite=Lax` (or `Strict`) — JS cannot read it, it travels only over HTTPS, and cross-site POSTs do not carry it. 2. False — CORS only controls who may *read* responses; the forged request still reaches the server and runs. 3. `SameSite` cookies and a CSRF token (or custom header), plus an Origin check — each blocks the forged request in a different way.

> **Explain it back:** CSRF makes the browser ___ the user's cookie; CORS controls who may ___ a response; a token in an ___ cookie cannot be read by an XSS script.

> **Answers:** send (use) · read · HttpOnly.

## C8. Accessibility (WCAG, keyboard, ARIA)
`★★☆ Should-know`

> **Think first:** A visually impaired customer uses only the keyboard. Can they press your "Pay" button if it is a `<div onClick>`?

> **30-second version:** Accessibility (a11y) makes the UI usable by keyboard, screen readers and people with low vision or motor issues. Target WCAG 2.2 AA. Use real HTML elements first; ARIA only when HTML cannot say it. Remember: **semantic HTML, keyboard with visible focus, labels, contrast, and axe in CI.**

**What it is:** WCAG (Web Content Accessibility Guidelines) 2.2 is the standard; level AA is the usual legal target. The browser builds an **accessibility tree** from your HTML — names, roles and states — and screen readers (NVDA, JAWS, VoiceOver, TalkBack) read that tree aloud.

**Why it exists:** It is a legal need for banks and public services in the EU (European Accessibility Act, from 28 June 2025) and the US (ADA). In India, the RPwD Act 2016 and government guidelines (GIGW) push the same way. It also helps everyone: big tap targets, clear errors and keyboard shortcuts.

**Picture it:**

| Analogy part | Real part |
|---|---|
| A ramp next to the bank's stairs | Keyboard and screen-reader support |
| Used by prams and delivery trolleys too | Helps power users, older users, slow networks |
| A Braille label on the lift button | Accessible name (`<label>`, `aria-label`) |
| Painting a door on the wall | `<div onClick>` — looks like a button, is not one |

The last row is the key lesson: a `div` looks right but has no role, no focus and no keyboard support. Real elements give all three for free.

```mermaid
flowchart LR
  H["Semantic HTML"] --> T["Accessibility tree - role, name, state"]
  A["ARIA attributes"] --> T
  T --> SR["Screen reader speaks"]
  T --> K["Keyboard and switch users"]
  C["CSS - focus ring, contrast"] --> V["Low-vision users"]
```

*What to notice:* screen readers never see your CSS or `div` soup — they see the tree. Wrong HTML gives a wrong tree.

```mermaid
sequenceDiagram
  autonumber
  participant U as Keyboard user
  participant P as Pay page
  participant D as Confirm dialog
  participant S as Screen reader
  U->>P: Tab to Pay button
  P->>S: Announces Pay 5000 rupees, button
  U->>P: Press Enter
  P->>D: showModal moves focus inside
  D->>S: Announces Confirm payment dialog
  U->>D: Press Escape
  D->>P: Dialog closes, focus returns to Pay
```

1. Tab moves focus to the real `<button>`. A visible focus ring shows where focus is.
2. The screen reader reads the button's name and role from the accessibility tree.
3. Enter activates the button. A `<div>` would ignore Enter unless you code it yourself.
4. The modal opens. Focus moves into it, and the page behind becomes inert (no Tab escape).
5. The dialog's heading is announced, so the user knows the context changed.
6. Escape closes the dialog.
7. Focus returns to the "Pay" button, so the user is not lost at the top of the page.

**Worked example:** contrast. Grey `#9CA3AF` text on white is about 2.5:1 — it fails AA, which needs 4.5:1 for normal text (3:1 for large text). Darker grey `#4B5563` is about 7.5:1 — it passes. The design system fixes this once in the tokens (C9).

**Code walkthrough (accessible confirm dialog):**

```jsx
import { useEffect, useRef } from 'react';

export function ConfirmPay({ open, amount, onClose, onConfirm }) {
  const ref = useRef(null);
  useEffect(() => {
    const dlg = ref.current;
    if (open && !dlg.open) dlg.showModal();   // focus trap + Esc built in
    if (!open && dlg.open) dlg.close();
  }, [open]);

  return (
    <dialog ref={ref} aria-labelledby="pay-title" onClose={onClose}>
      <h2 id="pay-title">Confirm payment</h2>
      <p>Pay ₹{amount.toLocaleString('en-IN')} to Asha Traders?</p>
      <button type="button" onClick={onClose}>Cancel</button>
      <button type="button" onClick={onConfirm}>Pay now</button>
      <p role="status" aria-live="polite" />
    </dialog>
  );
}
```

**What this code does, line by line:**
1. The native `<dialog>` element is used instead of a custom `div` modal.
2. The effect calls `showModal()` when `open` becomes true. That makes the page behind inert and moves focus inside.
3. When `open` becomes false, it calls `close()`. Browsers return focus to the element that opened it.
4. `aria-labelledby` points at the heading, so the dialog is announced as "Confirm payment".
5. `toLocaleString('en-IN')` formats 500000 as "5,00,000", which screen readers read correctly.
6. Real `<button>`s get Tab, Enter and Space support with zero ARIA.
7. The `role="status"` region announces async results ("Payment sent") without moving focus.

**In simple words:** use real HTML elements, make everything work with the keyboard, and announce changes to screen readers.

**Real use cases:**
- An OTP screen: a labelled input, errors with `role="alert"`, and a warning before the session times out (WCAG timing rule).
- A statement table: real `<table>` with `<th scope="col">`, so screen readers announce "Amount, ₹2,000" per cell.

**From my projects:** In a design system like Fuel-ix's, keyboard and ARIA behaviour lives in the base components, so every team gets it free.

**Product & business lens:**
- Product: net-banking for senior citizens, government-linked services, any EU-facing banking app.
- Business result: legal compliance for EU and US clients, a larger addressable market, fewer support calls.
- Cost of getting it wrong: failed client audits, legal complaints, and customers who simply cannot pay.

**Where it breaks:**
- *`<div onClick>` buttons* → detect: axe "button-name" and keyboard-only testing → fix: `<button>`.
- *Custom modals without focus trap* → Tab escapes behind the modal → fix: native `<dialog>` or a tested library.
- *Bad ARIA* (`role="button"` without keyboard handlers, `aria-hidden` on focusable items) → worse than none → fix: remove ARIA, use HTML.

> **Quick check:**
> 1. What is the usual WCAG target level?
> 2. True or false: adding ARIA roles is always better than plain HTML — why?
> 3. A balance updates after an async call. How does a screen reader user hear it?

> **Answers:** 1. WCAG 2.2 AA — it is what EU, US and most bank contracts ask for. 2. False — semantic HTML gives role, focus and keyboard for free; wrong ARIA misleads screen readers ("no ARIA is better than bad ARIA"). 3. Put it in an `aria-live="polite"` (or `role="status"`) region, which is read aloud when its text changes.

> **Explain it back:** Screen readers read the ___ tree; a real `<button>` gives role, focus and ___ support for free; normal text needs a contrast ratio of at least ___ for AA.

> **Answers:** accessibility · keyboard · 4.5:1.

## C9. Design systems and frontend testing at scale
`★★★ Must-know`

> **Think first:** Eight Alkami teams each built their own date picker, and their tests break every time someone renames a CSS class. What breaks when the brand colour changes?

> **30-second version:** A design system is shared tokens (colours, spacing, fonts), React components and usage rules, shipped as a versioned package. A testing strategy decides which tests to write: mostly integration tests that use the UI like a real user. Remember: **tokens are the single source; test what the user sees, not class names.**

**What it is:**
- **Design system:** tokens (JSON) → CSS variables and themes → a React component library → Storybook docs → a semver npm package.
- **Testing strategy:** static checks (TypeScript, ESLint) → unit tests for pure logic → integration tests with React Testing Library (RTL) and MSW (Mock Service Worker) → a thin layer of Playwright end-to-end (E2E) tests → visual and a11y checks.

**Why it exists:** Without a design system, eight teams build eight date pickers, each with its own bugs and accessibility gaps. Without the right tests, every refactor breaks tests tied to class names and internals, and the team stops trusting them.

**Picture it:**

| Analogy part | Real part |
|---|---|
| Standard bricks and doors for a housing society | Design tokens and base components |
| A catalogue of door models with photos | Storybook |
| A new door model gets a version number | Semver release (patch, minor, major) |
| A car check: read the manual, test parts, test joined systems, one test drive | Types/lint, unit, integration, E2E |

How to read it: the first three rows are "build once, reuse everywhere"; the last row is "check it the way a user would use it". Both aim at the same thing: many teams shipping without breaking each other.

```mermaid
flowchart TD
  T["Design tokens - JSON"] --> C["CSS variables and themes"]
  C --> L["React component library"]
  L --> S["Storybook - docs, visual, a11y tests"]
  L --> U["Unit and RTL tests"]
  S --> P["Versioned npm package - semver"]
  U --> P
  P --> A["Each app team upgrades when ready"]
  A --> E["Playwright E2E on money paths"]
```

*What to notice:* tests sit at every layer, but the bulk is in the middle — component and integration tests.

```mermaid
sequenceDiagram
  autonumber
  participant D as DS developer
  participant CI as CI pipeline
  participant R as npm registry
  participant A as App team
  D->>CI: PR changes Button focus ring
  CI->>CI: Types, lint, RTL tests, axe
  CI->>CI: Visual diff in Storybook
  CI->>R: Publish 3.4.0 minor with changelog
  A->>R: Upgrade on their own sprint
  A->>A: App RTL and Playwright tests pass
```

1. A design-system developer opens a PR that changes the button's focus ring.
2. CI runs cheap checks first: types, lint, component tests and axe a11y rules.
3. Storybook visual tests compare screenshots and flag pixel changes for review.
4. Merge publishes a new **minor** version (new look, no API break) with a changelog.
5. App teams upgrade when it suits their sprint — nobody is forced on release day.
6. Each app's own tests confirm nothing broke in real flows.

**Worked example:** Rebrand blue → teal. Change `--color-primary` in the tokens → minor release 3.4.0 → every app gets teal on its next upgrade, with **zero component code changes**. Contrast: removing the `size` prop from `Button` breaks callers, so it is a **major** (4.0.0) with a codemod that rewrites `size="sm"` to `variant="compact"`.

**Code walkthrough (integration test with RTL + MSW):**

```jsx
import { http, HttpResponse } from 'msw';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { server } from './test-server';

test('shows balance and handles a failed refresh', async () => {
  server.use(http.get('/api/balance', () => HttpResponse.json({ amount: 5000 })));
  render(<BalanceCard />);
  expect(await screen.findByText('₹5,000')).toBeVisible();

  server.use(http.get('/api/balance', () => new HttpResponse(null, { status: 500 })));
  await userEvent.click(screen.getByRole('button', { name: 'Refresh' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Could not refresh');
});
```

**What this code does, line by line:**
1. The imports bring MSW's request handlers, RTL's `render`/`screen`, and `userEvent` for real clicks.
2. `server.use(...)` makes MSW answer `GET /api/balance` with ₹5,000 — at the network level, so the component's real `fetch` code runs.
3. `render` mounts the card like a browser would.
4. `findByText('₹5,000')` waits for the async fetch, then checks the user can see the value.
5. The second `server.use` switches the API to a 500 error.
6. `getByRole('button', { name: 'Refresh' })` finds the button the way a screen reader does — no class names.
7. The last line checks an error alert appears. That is the user-visible behaviour we care about.

**In simple words:** build shared parts once from one set of tokens, and test them the way a user uses them.

**Real use cases:**
- A bank's customer web, partner portal and admin console share one look through one design system.
- A payment form: RTL tests for validation, MSW for API errors, and one Playwright test end to end through login → pay.

**From my projects:** This is exactly what I built — at TELUS I led an 8-developer team on Fuel-ix and built its shared UI design system. Jest is my daily tool; shared components like Fuel-ix's are best tested in isolation before each release.

**Product & business lens:**
- Product: a bank with 5 web products, or an Indian SaaS with 10 feature teams.
- Business result: features ship faster because teams reuse parts; a11y and brand stay consistent.
- Cost of getting it wrong: forks of the component library, and flaky tests that teams ignore until a payment bug ships.

**Where it breaks:**
- *Teams fork components* → detect: copy-pasted `Button` in app repos → fix: easy contribution model, fast reviews, props/slots for variation.
- *Breaking change shipped as minor* → apps break on upgrade → fix: API checks in CI and a strict semver policy.
- *Tests tied to class names or snapshots* → break on refactor → fix: query by role and label, keep snapshots few and small.

> **Quick check:**
> 1. What is the single source of truth in a design system?
> 2. True or false: removing a prop from a shared Button is a minor release — why?
> 3. Which test type should be the bulk of a React app's tests?

> **Answers:** 1. Design tokens — every theme and component reads from them, so one change flows everywhere. 2. False — removing a prop breaks callers, so it is a major release with a changelog and codemod. 3. Integration tests (RTL + MSW) — they test real user behaviour across components, and survive refactors.

> **Spot the bug:**

```jsx
expect(container.querySelector('.btn-primary-xl').textContent).toBe('Pay');
```

> **Answers:** The test depends on a CSS class, so a harmless style rename breaks it. Use `screen.getByRole('button', { name: 'Pay' })`, which matches what users and screen readers see.

> **Explain it back:** In a design system the single source is the ___; a breaking change needs a ___ version; most frontend tests should be ___ tests that query by role.

> **Answers:** design tokens · major · integration.

## C10. Frontend system design in 30 minutes (dashboard and chat UI)
`★★★ Must-know`

> **Think first:** "Design the Fuel-ix AI usage dashboard" — what would you ask in the first 5 minutes, before drawing any component?

> **30-second version:** A frontend design round is judged on structure, not pixels. Use RADIO: Requirements, Architecture, Data model, Interface (API), Optimisations. Remember: **ask before you draw, mark who owns each piece of state, and give every widget its own loading and error state.**

**What it is:** A 30–45 minute round: "design a dashboard / chat UI / feed / typeahead". RADIO is a simple order to walk through it.

**Why it exists:** Without a frame, candidates jump into components and forget caching, errors, accessibility and slow networks. The frame makes sure every area gets a few minutes.

**Picture it:**

| Analogy part | Real part |
|---|---|
| Ask the family how many rooms they need | Requirements — users, scale, devices, offline |
| Draw the floor plan | Architecture — component tree, state owners |
| Plan the plumbing | Data model and API — REST, SSE, WebSocket |
| Finishing: paint, lights, safety | Optimisations — perf, a11y, security, monitoring |

Read it in order: you cannot plan plumbing before you know how many bathrooms. Likewise, the realtime choice depends on the requirements you asked for in the first 5 minutes.

```mermaid
flowchart LR
  R["Requirements - 5 min"] --> A["Architecture, who owns state - 7 min"]
  A --> D["Data model - 5 min"]
  D --> I["Interface - API, realtime - 5 min"]
  I --> O["Optimise - perf, a11y, security - 8 min"]
```

*What to notice:* optimisations get the most time, because that is where lead-level judgement shows.

```mermaid
flowchart TD
  S["Dashboard shell - auth, layout, filters in URL"] --> W1["KPI widget in Suspense"]
  S --> W2["Chart widget, lazy"]
  S --> W3["Live tile on WebSocket"]
  S --> W4["AI chat panel on SSE"]
  W1 --> Q["TanStack Query cache"]
  W2 --> Q
  W3 --> R["Reconnect with backoff"]
  W4 --> AB["AbortController for Stop"]
```

*What to notice:* each widget is its own Suspense and error boundary with its own query, so one slow API shows one skeleton, not a blank page.

**Chat UI over SSE (the AI-consultancy favourite):**

```mermaid
sequenceDiagram
  autonumber
  participant U as Chat UI
  participant B as Node BFF
  participant L as LLM API
  U->>B: POST prompt via fetch with AbortSignal
  B->>L: Stream request
  L-->>B: Token chunks
  B-->>U: SSE data frames
  U->>U: Buffer, render per frame, aria-live
```

1. The UI sends the prompt with `fetch` (POST, auth header) and an `AbortSignal` for the Stop button.
2. The BFF calls the LLM with streaming on, and keeps the API key server-side.
3. The model returns tokens in small chunks.
4. The BFF forwards them as SSE (Server-Sent Events) `data:` frames.
5. The UI buffers partial frames, renders once per animation frame, and announces new text politely. Full hook with abort and frame parsing: [React Machine-Coding Questions](../03-month2-lld-react-python-db/03-react-ui-coding-drills.md), Q24 (streaming chat).

**Worked example (capacity for the dashboard):** 10,000 tenants, 200 concurrent users per large tenant, 6 widgets each. If each widget polls every 30 s: 200 × 6 / 30 = **40 requests/s** per tenant. Switching the live tile to one WebSocket and the rest to `staleTime: 60s` with refetch-on-focus cuts it to about 200 × 5 / 60 ≈ **17 requests/s** plus 200 open sockets.

**Code walkthrough (one boundary per widget):**

```jsx
import { Suspense } from 'react';
import { ErrorBoundary } from 'react-error-boundary';

function Widget({ name, skeleton, children }) {
  return (
    <ErrorBoundary fallback={<WidgetError name={name} />}>
      <Suspense fallback={skeleton}>{children}</Suspense>
    </ErrorBoundary>
  );
}

export function UsageDashboard() {
  return (
    <DashboardShell>
      <Widget name="KPIs" skeleton={<KpiSkeleton />}><KpiCards /></Widget>
      <Widget name="Cost" skeleton={<ChartSkeleton />}><CostChart /></Widget>
      <Widget name="Live" skeleton={<TileSkeleton />}><LiveTile /></Widget>
    </DashboardShell>
  );
}
```

**What this code does, line by line:**
1. `Widget` wraps any child in an error boundary and a Suspense boundary.
2. If a widget's API fails, only that widget shows `WidgetError`; the others keep working.
3. While a widget's data loads, only its own skeleton shows.
4. `UsageDashboard` composes three widgets inside the shell (auth, layout, filters in the URL).
5. Each child (`KpiCards`, `CostChart`) runs its own `useSuspenseQuery`, sharing one TanStack Query cache.

**In simple words:** ask first, draw the parts, decide who owns each piece of data, then plan for slow and broken networks.

**Real use cases:**
- "Design an analytics dashboard for 10,000 tenants" — a common GCC lead question.
- "Design the frontend of a support chatbot for a bank" — common in AI-consultancy loops, with streaming, Stop and source links.

**From my projects:** The Fuel-ix AI usage analytics dashboard is my go-to example for this round. The Fuel-ix enterprise AI platform (TELUS) also served RAG answers through a chat UI with RAG prompt management behind it.

**Product & business lens:**
- Product: an AI usage and cost dashboard for enterprise clients; a bank's support assistant.
- Business result: clients see value (usage, cost saved) and renew; streaming makes AI feel fast.
- Cost of getting it wrong: one slow widget blanks the whole dashboard, and the client thinks the product is down.

**Where it breaks:**
- *One page-level spinner* → one slow API blanks everything → fix: per-widget Suspense and error boundaries.
- *WebSocket drops on a train* → tile freezes silently → fix: reconnect with backoff and jitter, show "last updated 2 min ago".
- *Filters in component state* → refresh or share loses them → fix: keep filters in the URL.

> **Real interview moment:** Mid-product and GCC loops often run "design the frontend of a chat app" on a whiteboard tool. The follow-up is almost always "how will it behave on slow 3G?" — have offline, retry and skeleton answers ready.

> **Quick check:**
> 1. Expand RADIO.
> 2. True or false: one page-level spinner is fine for a 6-widget dashboard — why?
> 3. A live tile's WebSocket drops on a train. What does it do?

> **Answers:** 1. Requirements, Architecture, Data model, Interface (API), Optimisations — the order you walk through the round. 2. False — one slow API blanks the whole page; per-widget Suspense boundaries let fast widgets show first. 3. It reconnects with exponential backoff and shows its last value with a timestamp, so the user is not misled.

> **Draw from memory:** The dashboard frontend design. Must show: shell (auth, layout, filters in URL), KPI widget with Suspense, lazy chart widget, live WebSocket tile with reconnect, AI chat panel on SSE with Stop, shared TanStack Query cache. Check against the second diagram in C10.

> **Explain it back:** RADIO stands for Requirements, Architecture, ___, Interface and ___; each widget gets its own ___ boundary.

> **Answers:** Data model · Optimisations · Suspense (and error).

## C11. Chrome extension MV3 (short)
`★☆☆ Good-to-know`

**In five lines:** Manifest V3 (MV3) is the current Chrome extension format *(Chrome has switched off MV2, as of 2025)*. The background page became a **service worker** that sleeps when idle, so state lives in `chrome.storage`, not variables. Content scripts run inside the web page; put injected UI in a Shadow DOM so host CSS cannot break it. No remotely hosted code; `declarativeNetRequest` replaces blocking `webRequest`. Full answer, diagram and the TELUS MV3 extension story: Q12 (HTML edition).

# Part B — Interview questions

## Q1. Core Web Vitals — how do you fix bad LCP, INP and CLS?
`★★★ Must-know` · `Asked ~75/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US` · `Trend: rising → HOT 2027`

**What the interviewer is testing:** Do you measure before you fix? Do you know what each vital means and its main fixes? Can you prove the fix worked?

**Detailed explanation:**
1. **Measure real users first.** Lighthouse runs once, on one machine. It is lab data. Real users have slow phones and weak networks. So collect field data (RUM — Real User Monitoring) with the `web-vitals` library or CrUX (Chrome UX Report). Read the 75th percentile (p75). p75 means the value is good for 3 of every 4 real users.
2. **Find the worst vital and the worst page.** Do not fix all three on all pages. Pick the one in "poor" on the pages with most traffic.
3. **LCP (Largest Contentful Paint, good ≤ 2.5 s).** Split it into four parts: TTFB, resource load delay, resource load duration and render delay (see the bar in C3). Fix the biggest part. TTFB → cache HTML at the CDN or stream SSR. Load delay → put the hero `<img>` in the HTML with `fetchpriority="high"`. Load duration → smaller AVIF/WebP image. Render delay → defer blocking JS and inline critical CSS.
4. **INP (Interaction to Next Paint, good ≤ 200 ms).** Find long tasks (over 50 ms) in the DevTools Performance panel. Split them with `useTransition`, `scheduler.yield()` or `requestIdleCallback`. Move heavy CPU work to a Web Worker (C5). Virtualize big lists (C4). Remove layout thrashing (C2).
5. **CLS (Cumulative Layout Shift, good ≤ 0.1).** Give images and ads a fixed width and height. Reserve space for banners. Use `font-display: swap` with a size-matched fallback font. Never insert content above what the user is reading.
6. **Stop it coming back.** Add a performance budget in CI (Lighthouse CI, bundle size limits). Alert on RUM p75.

**In simple words:** measure real users, split the bad number into parts, fix the biggest part, then guard it in CI.

**Worked example:** Login page p75 LCP = 4.1 s. The split shows TTFB 1.2 s, load delay 0.6 s, image download 1.8 s, render delay 0.5 s. Fixes: CDN-cached HTML (1.2 → 0.2 s), `fetchpriority="high"` (0.6 → 0.1 s), 900 KB PNG → 200 KB AVIF (1.8 → 0.4 s), defer 300 KB analytics (0.5 → 0.2 s). New LCP ≈ 0.9 s. Re-check RUM after each step, so you know which change helped.

**Common wrong answers / traps:**
- *"Lighthouse says 95, so we are fine."* Wrong, because Lighthouse is one lab run on a fast device. Users on budget phones can still see 4 s LCP. Always check RUM at p75.
- *"Use `React.memo` everywhere to fix LCP."* Wrong, because LCP is mostly network and server time. Memo only helps re-render cost, which affects INP, not LCP.
- *"Lazy-load the hero image."* Wrong, because lazy loading delays the LCP image itself. Lazy-load images below the fold only.

> **Say it in the interview (60–90 sec):** "I start with field data, not only Lighthouse. I look at p75 per page and device, because that is what 3 of 4 users see. For LCP I split it into server time, resource load delay, download time and render delay, then fix the biggest part. Usual fixes are CDN-cached HTML, streaming SSR, a compressed hero with `fetchpriority=high`, and deferring third-party scripts. For INP I find long tasks over 50 ms and split them with `useTransition` or `scheduler.yield()`, or move them to a Web Worker. For CLS I reserve space for images, ads and fonts. Then I add a budget in CI so it does not regress. On the TELUS translation platform, server rendering and static shells kept LCP fast across 70+ locales."

## Q2. How do you reduce bundle size?
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU`

**What the interviewer is testing:** Do you measure first? Do you know splitting, lazy loading, tree-shaking and Server Components? Do you stop the bundle from growing again?

**Detailed explanation:**
1. **Measure.** Run `@next/bundle-analyzer` (or `source-map-explorer`). It shows a map of every library and its size. Without this, you may cut the wrong thing.
2. **Split by route.** Each page should load only its own code. Next.js does this automatically. In Vite or webpack apps, use dynamic `import()` per route.
3. **Lazy-load heavy, rarely used parts.** Charts, rich-text editors, PDF viewers, maps. Use `React.lazy` or `next/dynamic` (C4).
4. **Tree-shake.** Tree-shaking (removing unused exports at build time) only works with ESM `import`/`export`. CommonJS `require`, side-effect imports and big "barrel" `index.js` files block it. Import directly: `import debounce from 'lodash-es/debounce'`.
5. **Replace heavy libraries.** moment → date-fns or `Intl`. Full lodash → native methods.
6. **Ship zero JS where possible.** With the Next.js App Router, a part with no clicks or state can be a Server Component. It sends HTML, not JS.
7. **Guard it.** Add a bundle budget in CI (for example `size-limit`). A PR that adds 50 KB fails the build until someone approves it.

**In simple words:** see what is big, send each page only what it needs, and fail the build when it grows.

**Worked example:** A dashboard's first-load JS is 620 KB. The analyzer shows: chart library 180 KB, moment with all locales 230 KB, app code 210 KB. Fixes: lazy-load charts (−180 KB on first load), swap moment for date-fns functions (−215 KB). First load is now ≈ 225 KB. On a 4 Mbps phone network, that is about 0.8 s less download time (395 KB × 8 / 4,000 kbps ≈ 0.79 s), plus less parse time.

**Common wrong answers / traps:**
- *"Why did tree-shaking not work?"* Usually CommonJS imports, packages without `sideEffects: false`, or barrel files that import everything. The fix is direct ESM imports.
- *"Minify more."* Wrong focus, because minification is already on in production builds. The big wins are removing code from the first load, not squeezing it.
- *"Lazy-load everything."* Wrong, because too many tiny chunks add request waterfalls. Lazy-load big, rarely used parts only.

> **Say it in the interview (60–90 sec):** "I measure first with the bundle analyzer, so I fix the real culprit and not a guess. Then routes are split, and heavy rarely used widgets like charts or PDF viewers are lazy-loaded. Heavy libraries are swapped — moment for date-fns. I check that tree-shaking works, which means ESM imports and no giant barrel files. With the App Router, anything that needs no interactivity becomes a Server Component and ships zero JS. Finally a bundle budget in CI stops it growing back. For a dashboard like Fuel-ix's AI usage analytics, I would lazy-load the chart library so the first view stays light."

## Q3. How do you render 100,000 rows?
`★★★ Must-know` · `Asked ~65/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU`

**What the interviewer is testing:** Do you know the DOM cost? Can you explain virtualization with numbers? Do you split work between server and client?

**Detailed explanation:**
1. **Do not send all rows at once.** 1,00,000 rows of JSON can be 20–30 MB. The server should page or stream them with a cursor (a pointer to "the next page after this row").
2. **Virtualize the list.** Virtualization means only visible rows plus a few extra (overscan) exist in the DOM. A 600 px box with 40 px rows shows 15 rows. With 5 overscan rows above and below, the DOM holds about 25 rows, not 1,00,000. See the diagram and code in C4.
3. **Keep the scrollbar honest.** One inner `div` is `rows × rowHeight` tall (1,00,000 × 40 = 40,00,000 px). Each visible row is placed at `top = index × 40`.
4. **Variable heights.** Measure each row after render and cache its size. TanStack Virtual does this with `measureElement`.
5. **Selection.** Keep selected ids in a `Set` keyed by stable row id, not array index. Sorting and filtering change indexes but not ids.
6. **Filters and sort.** Do them on the server for big data. Keep them in the URL so refresh and share work. For client-side sorting of big arrays, use a Web Worker (C5).
7. **Accessibility.** Use `role="grid"` with `aria-rowcount` and `aria-rowindex`, so screen readers know the true size.

**In simple words:** the server sends pages, the browser draws only the rows on screen, and selection uses ids.

**Worked example:** `scrollTop = 40,000`. First visible row = 40,000 / 40 = 1000. Rows in DOM = 995 to 1019 (25 rows). The user scrolls 400 px more. First row becomes 1010, so the DOM now holds 1005 to 1029. React reuses most nodes because keys are stable ids. Each scroll frame touches about 25 rows, so it stays under 16 ms (one frame at 60 fps).

**Common wrong answers / traps:**
- *"Use pagination with page numbers only."* Not wrong, but weak for a statement or log view. Users expect scroll. Say "cursor paging on the server + virtual scroll on the client".
- *"Hide rows with `display: none`."* Wrong, because hidden nodes still use memory and slow down style and layout. Virtualization removes them from the DOM.
- *"Rows have different heights?"* The fix is to measure and cache sizes (`measureElement`), not to force one height and cut text.

> **Say it in the interview (60–90 sec):** "I never send 100,000 rows to the browser in one go. The server pages or streams them with a cursor. On screen I virtualize. Only the visible rows plus a small overscan are in the DOM — about 25 rows in a 600 px box — using TanStack Virtual. An inner spacer keeps the scrollbar the right size. Selection is a set of stable row ids, so it survives sort and filter. Filters live in the URL. Heavy sorting goes to the server or a Web Worker. For variable heights I let the library measure and cache each row."

## Q4. How do you prevent XSS? What is CSP?
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**What the interviewer is testing:** Do you know where XSS enters a React app? Do you treat CSP as a second wall, not a replacement? Do you protect tokens?

**Detailed explanation:**
1. **What XSS is.** XSS (Cross-Site Scripting) means an attacker's script runs inside your page. It then has your page's powers. It can read the DOM, call your APIs with the user's cookies, and read `localStorage`.
2. **Three kinds.** Stored (saved in your DB, like a loan note), reflected (in the URL, echoed by the server), and DOM-based (your own JS writes URL data into `innerHTML`).
3. **React helps, but not everywhere.** `{text}` in JSX is escaped (special characters turned into safe text). XSS still enters through `dangerouslySetInnerHTML`, `href="javascript:..."`, `innerHTML`/`eval` in plain JS, and third-party scripts.
4. **Defence 1 — sanitise.** Clean rich HTML with DOMPurify before rendering. Allow only `https:` and `mailto:` URLs in links.
5. **Defence 2 — CSP.** CSP (Content Security Policy) is a response header. It lists which scripts may run. A nonce-based policy (`script-src 'nonce-r4nd0m' 'strict-dynamic'`) runs only scripts with the fresh random nonce. An injected `<img onerror>` has no nonce, so it is blocked (see C6 sequence).
6. **Defence 3 — limit the damage.** Keep tokens in HttpOnly cookies, so even a working XSS cannot read them.
7. **Rollout.** Start with `Content-Security-Policy-Report-Only`. Collect reports for a week or two. Fix real sources. Then enforce.

**In simple words:** clean user HTML, tell the browser which scripts are allowed, and keep tokens where scripts cannot reach.

**Worked example:**

```http
Content-Security-Policy: default-src 'self'; script-src 'nonce-r4nd0m' 'strict-dynamic';
  object-src 'none'; frame-ancestors 'none'; base-uri 'self'
Set-Cookie: sid=abc; HttpOnly; Secure; SameSite=Lax; Path=/
```

**What this code does, line by line:**
1. `default-src 'self'` loads resources only from our own origin unless another rule says otherwise.
2. `script-src 'nonce-r4nd0m' 'strict-dynamic'` runs only scripts carrying this response's nonce, plus scripts they load.
3. `object-src 'none'` blocks plugins; `frame-ancestors 'none'` stops clickjacking; `base-uri 'self'` stops `<base>` tricks.
4. The `Set-Cookie` line keeps the session in a cookie that JS cannot read (`HttpOnly`), that travels only on HTTPS (`Secure`), and that cross-site POSTs do not carry (`SameSite=Lax`).

**Common wrong answers / traps:**
- *"Does CSP replace sanitising?"* No. CSP is a second layer. A mistake in the policy or an allowed CDN can still let a script run. Sanitise and use CSP.
- *"React makes XSS impossible."* Wrong, because `dangerouslySetInnerHTML` and `javascript:` URLs skip React's escaping.
- *"Escape on input, store escaped."* Weak, because the right escaping depends on where data is shown (HTML, URL, JS). Escape or sanitise at output.

> **Say it in the interview (60–90 sec):** "XSS means the attacker's script runs in my page with my page's rights. React escapes text, so in React apps XSS usually enters through `dangerouslySetInnerHTML`, unsafe URLs or third-party scripts. I sanitise rich text with DOMPurify and allow only https links. Then I add a strict CSP with nonces as a second wall, rolled out in report-only mode first. Tokens stay in HttpOnly cookies, so even a successful XSS cannot read them. For the TELUS CRM plugins, the same thinking applied to `postMessage` — check `event.origin` before trusting any message."

## Q5. CSRF vs CORS — what is the difference?
`★★★ Must-know` · `Asked ~65/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU · US`

**What the interviewer is testing:** Can you clearly separate an attack (CSRF) from a browser read rule (CORS)? Do you know the preflight flow and the real CSRF fixes?

**Detailed explanation:**
1. **CSRF is an attack.** CSRF (Cross-Site Request Forgery) means another site makes the user's browser send a request to your app. The browser attaches the user's cookies automatically. Your server sees a valid session and runs the action. The attacker never sees the cookie. They only use it.
2. **CORS is a read permission.** CORS (Cross-Origin Resource Sharing) is a browser rule. By default, JS on origin A cannot read a response from origin B. Origin B can allow it with `Access-Control-Allow-Origin` and related headers.
3. **Preflight.** For "non-simple" requests (PUT/DELETE, JSON body, custom headers like `Authorization`), the browser first sends `OPTIONS`. The server must say yes to the origin, method and headers. The browser can cache that answer with `Access-Control-Max-Age` (see the C7 sequence).
4. **Why CORS does not stop CSRF.** A simple form POST from an evil site needs no preflight. It reaches your server and runs. CORS only hides the *response* from the evil page's JS. The money has already moved.
5. **Real CSRF fixes.** (a) `SameSite=Lax` or `Strict` cookies, so cross-site POSTs carry no cookie. (b) A CSRF token or a custom header like `X-CSRF-Token`, which an evil HTML form cannot set. (c) An `Origin` header check on every write. Use at least two.
6. **Server tools ignore CORS.** curl and Postman do not run CORS checks. CORS is not an API security control.

**In simple words:** CSRF tricks the browser into sending your cookie; CORS only decides who may read the answer.

**Worked example:** Evil page `cashback-offer.xyz` auto-submits `POST https://mybank.in/transfer` with `to=ATTACKER&amt=50000`.
- No defences: cookie sent, transfer done.
- Strict CORS only: cookie sent, transfer done. The evil JS just cannot read the response.
- `SameSite=Lax` cookie: no cookie sent → 401.
- CSRF token check: no `X-CSRF-Token` → 403.
- Origin check: `Origin: https://cashback-offer.xyz` is not allowed → 403.

**Common wrong answers / traps:**
- *"CORS protects my API."* Wrong, because only browsers enforce CORS, and only for reading. Requests still arrive, and non-browser clients ignore it.
- *"Set `Access-Control-Allow-Origin: *` to fix the error."* Wrong for logged-in APIs. Browsers reject `*` with credentials, and reflecting any origin lets every site read user data.
- *"JWT in a header means no CSRF."* True for the header itself, because browsers do not attach headers automatically. But then the token sits in JS-readable storage, so XSS risk goes up. That is the trade-off.

> **Say it in the interview (60–90 sec):** "CSRF is an attack. Another site makes the user's browser send a request, and the browser attaches their cookies. CORS is only a browser rule about which origins may read a response. The request can still reach the server, so CORS does not stop CSRF. For CSRF I use SameSite cookies, a CSRF token or custom header, and an Origin check on every write. For CORS I keep an explicit allow-list with credentials, and set Max-Age so preflights are cached. I never use a wildcard for logged-in APIs."

## Q6. Where do you store a JWT — localStorage or cookie?
`★★★ Must-know` · `Asked ~75/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**What the interviewer is testing:** Do you know the XSS vs CSRF trade-off? Do you know the BFF pattern and the refresh-token setup? Can you defend the choice for a bank?

**Detailed explanation:**
1. **localStorage.** Any script on the page can read it, including an injected one. One XSS bug sends the token to the attacker. They can use it from anywhere until it expires. Avoid it for banking.
2. **JS memory only.** A variable in your app. Harder to steal (no storage to read), but lost on page reload. Fine for a short access token.
3. **HttpOnly cookie.** JS cannot read it at all (HttpOnly = only the browser's HTTP layer sees it). The browser sends it automatically, so you must add CSRF defences: `SameSite`, a CSRF token, an Origin check (C7, Q5).
4. **BFF (Backend-for-Frontend) — best for banks.** A small Node server next to the frontend. It does the OAuth login and keeps the access and refresh tokens on the server (in Redis). The browser only gets an `HttpOnly; Secure; SameSite=Lax` session cookie. The browser never sees a token.
5. **If the SPA must call APIs directly.** Keep a short-lived access token (5–15 min) in memory. Keep the refresh token in an HttpOnly cookie scoped to `/auth/refresh`. Rotate refresh tokens on every use, so a stolen one stops working.
6. **Micro-frontends.** All remotes share the one BFF session on the parent domain or central SSO. Never pass raw tokens between remotes.

**In simple words:** keep tokens where page scripts cannot read them, and fix the cookie's CSRF risk with SameSite and a token.

**Worked example:** Access token life 10 min, refresh token 7 days. Attack A — XSS with localStorage: attacker gets the 7-day refresh token = 7 days of access. Attack B — XSS with the BFF setup: attacker gets nothing to steal. They can only act while the user's tab is open, and CSP plus monitoring limits that. The risk drops from "7 days, from any device" to "only during the session, from the user's browser".

**Common wrong answers / traps:**
- *"Cookies bring CSRF, so localStorage is safer."* Wrong, because CSRF has simple, standard fixes (SameSite + token). A stolen token via XSS has no fix after it happens.
- *"Encrypt the token in localStorage."* Wrong, because the key must also be in JS. An XSS script can decrypt it the same way your code does.
- *"sessionStorage is safe."* Wrong, because any script in the same tab can read it. It only clears on tab close.

> **Say it in the interview (60–90 sec):** "`localStorage` is readable by any script, so one XSS leaks the token, and the attacker can use it from anywhere. I prefer a BFF. The server keeps the tokens, and the browser gets only an HttpOnly, Secure, SameSite cookie. Cookies bring CSRF, so I add SameSite, a CSRF token and an Origin check on writes. If an SPA must hold an access token, I keep it in memory with a short life, and the refresh token in an HttpOnly cookie with rotation. For many micro-frontends, one session on the parent domain or central SSO — never raw tokens passed between remotes."

## Q7. How do you make a React app accessible?
`★★☆ Should-know` · `Asked ~50/100 (est.)` · `India: GCC · Mid-product` · `Also: Dubai · EU · US`

**What the interviewer is testing:** Do you know a11y is mostly correct HTML and keyboard support, not ARIA everywhere? Do you know how to test it and keep it in a design system?

**Detailed explanation:**
1. **Target.** WCAG 2.2 level AA. It is the usual legal and contract target (EU Accessibility Act, US ADA).
2. **Semantic HTML first.** Use `<button>`, `<a href>`, `<label>`, `<nav>`, `<main>`, `<table>` with `<th>`. These give role, name, focus and keyboard support for free. A `<div onClick>` gives none.
3. **Keyboard.** Every action must work with Tab, Shift+Tab, Enter, Space and Escape. Focus must be visible (never `outline: none` without a replacement). Tab order should follow the reading order.
4. **Focus management.** A modal moves focus inside, traps it, closes on Escape, and returns focus to the opener. The native `<dialog>` with `showModal()` does most of this (C8 code). After a route change, move focus to the new page heading.
5. **Names and labels.** Every input has a `<label>`. Icon buttons get `aria-label="Close"`. Images get `alt` text (empty `alt=""` for decoration).
6. **Announce changes.** Use `aria-live="polite"` or `role="status"` for async updates ("Payment sent"). Use `role="alert"` for errors.
7. **Visual.** Text contrast at least 4.5:1 (3:1 for large text). The page must work at 200% zoom. Do not use colour alone to show errors.
8. **ARIA only when HTML cannot say it.** For example, `aria-expanded` on an accordion button. "No ARIA is better than bad ARIA."
9. **Test.** Run axe in unit tests and in Storybook in CI. Do a keyboard-only run of key flows. Test with a screen reader (NVDA on Windows, VoiceOver on Mac/iPhone, TalkBack on Android).
10. **Scale it.** Build these rules into design-system components, so every team gets them free.

**In simple words:** use real HTML elements, make everything work by keyboard, announce changes, and test with axe and a screen reader.

**Worked example:** An OTP screen audit finds four issues. (1) The OTP input has only a placeholder → add `<label for="otp">Enter 6-digit OTP</label>`. (2) Errors show only in red → add text and `role="alert"`. (3) "Resend" is a `<span onClick>` → make it a `<button>`. (4) The 30-second timer expires silently → announce "OTP expires in 10 seconds" in a polite live region and allow more time (WCAG timing rule). After fixes, axe reports 0 violations and a keyboard-only user can finish the login.

**Common wrong answers / traps:**
- *"Add `role="button"` to the div."* Not enough, because the div still needs `tabIndex`, Enter and Space handlers. A real `<button>` is simpler and correct.
- *"axe passes, so we are accessible."* Wrong, because automated tools catch only part of the issues. Focus order, meaning of labels and screen-reader flow need manual tests.
- *"Accessibility is only for blind users."* Wrong, because keyboard users, low-vision users, older users and people with a broken arm all benefit.

> **Say it in the interview (60–90 sec):** "I target WCAG 2.2 AA. The base is semantic HTML — real buttons, labels, headings and tables — because they give role, name and keyboard support for free. Every flow must work by keyboard with a visible focus ring. Modals trap focus and return it on close, so I use the native dialog where I can. Async updates go into an aria-live region, and errors use role alert. ARIA is only for what HTML cannot express. I test with axe in CI and Storybook, plus keyboard-only and screen-reader runs on key flows. In a design system like Fuel-ix's, all of this lives in base components, so every team gets it by default."

## Q8. How do you build and version a design system for many teams?
`★★★ Must-know` · `Asked ~55/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU`

**What the interviewer is testing:** Have you led shared UI work? Do you understand tokens, semver, migration and the people side (contribution, ownership)?

**Detailed explanation:**
1. **Tokens first.** Design tokens are named values: `color.primary`, `space.4`, `font.body`. They live in one JSON file. A build step turns them into CSS variables (and iOS/Android values if needed).
2. **Themes swap variables, not components.** Dark mode or a partner brand changes `--color-primary`. The `Button` code stays the same.
3. **Component library.** Accessible base components (Button, Input, Dialog, DatePicker, Table) in React. Keyboard and ARIA behaviour is built in (C8).
4. **Storybook.** The catalogue and test bed. Every component has stories for each state. Visual tests (Playwright or Chromatic) and axe run on these stories in CI.
5. **Versioning with semver.** Patch = bug fix. Minor = new prop or new look, no break. Major = breaking change (removed prop, renamed component). Each major ships with a changelog and a codemod (a script that rewrites old usage).
6. **Teams upgrade when ready.** Apps pin a version. A bot (Renovate) opens upgrade PRs. Old majors get support for a fixed time, then a deprecation date.
7. **Micro-frontends.** Share the design system as a singleton in Module Federation, or isolate CSS with CSS Modules or `@layer`, so two versions do not fight.
8. **People side.** Clear owners, a contribution guide, fast reviews, and office hours. If contributing is slow, teams fork.

**In simple words:** one source of design values, shared tested components, clear version rules, and an easy way for teams to contribute.

**Worked example:** Rebrand blue → teal: change one token → release 3.4.0 (minor) → apps pick it up in their next sprint, zero code changes. Later, `Button size="sm"` is replaced by `variant="compact"` → release 4.0.0 (major) with a codemod. A team with 120 usages runs the codemod, reviews the diff, and upgrades in one PR.

**Common wrong answers / traps:**
- *"Teams keep forking components?"* The fix is not a rule that bans forks. Make contributing easy: fast reviews, props and slots for variation, and a clear owner. Forks happen when the official path is slow.
- *"Publish breaking changes as minor to save time."* Wrong, because apps auto-upgrade minors and break in production. Semver is a promise to callers.
- *"One mono-version for all apps, upgraded on the same day."* Hard at scale, because teams have their own release trains. Independent upgrades with a support window work better.

> **Say it in the interview (60–90 sec):** "At TELUS I led an 8-developer team and built the Fuel-ix shared UI design system. The approach I follow: tokens are the single source, themes are CSS variables, and components ship as a versioned npm package with strict semver. Storybook is the catalogue and test bed, with visual and axe checks in CI. Teams upgrade on their own schedule. Breaking changes come with a changelog and a codemod. Across micro-frontends I share it as a singleton or isolate styles. And I treat it like a product — owners, a contribution guide and fast reviews — because slow reviews are what make teams fork."

## Q9. What is your frontend testing strategy?
`★★★ Must-know` · `Asked ~65/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU · US`

**What the interviewer is testing:** Do you test behaviour, not implementation? Do you know where each test type pays off? Can you keep CI fast and trusted?

**Detailed explanation:**
1. **Static checks (cheapest).** TypeScript and ESLint catch typos, wrong props and unused code before any test runs.
2. **Unit tests.** For pure logic: EMI calculation, date formatting, reducers, Zod schemas. Jest or Vitest. They run in milliseconds.
3. **Integration tests (the bulk).** Render a component or page with React Testing Library (RTL). Find elements by role and label, like a user would: `getByRole('button', { name: 'Pay' })`. Click with `userEvent`.
4. **MSW for the network.** MSW (Mock Service Worker) catches `fetch` at the network level and returns fake responses. Your real data code runs. The same mocks serve tests, Storybook and local dev.
5. **E2E tests (few).** Playwright runs a real browser against a deployed environment. Keep them for money paths: login, add beneficiary, pay. They are slow and can be flaky, so keep 10–30, not 500.
6. **Visual and a11y.** Storybook visual diffs catch CSS breaks. axe catches missing labels and contrast issues.
7. **Contract tests.** For micro-frontends and APIs, check that the shapes both sides expect still match (Zod schemas or Pact).
8. **Keep CI trusted.** Quarantine flaky tests and fix them fast. Run unit and integration on every PR. Run E2E on merge and before deploy.

**In simple words:** many fast tests that act like a user, a few real-browser tests for money flows, and checks that run on every PR.

**Worked example:** Payment form test plan. Unit: 6 tests for the amount validator (₹0, negative, ₹1,00,001 over the limit, decimals). Integration with RTL + MSW: 5 tests — happy path, API 500 shows an alert, slow API shows a spinner, double click sends one request, form error is announced. E2E with Playwright: 1 test — login → pay ₹500 → see the success screen. Total runtime: unit ≈ 1 s, integration ≈ 8 s, E2E ≈ 40 s.

**Common wrong answers / traps:**
- *"Snapshot tests for every component."* Weak, because big snapshots change often and people approve them without reading. Keep few small snapshots. Prefer role-based checks and Storybook visual tests.
- *"100% coverage target."* Wrong goal, because coverage counts lines run, not behaviour checked. Aim for key flows covered.
- *"Mock `fetch` with `jest.fn()` in each test."* Works, but duplicates mocks and skips your real fetch code. MSW mocks once at the network level.

> **Say it in the interview (60–90 sec):** "TypeScript and ESLint catch the cheap bugs. Unit tests cover pure logic in Jest. But the bulk are integration tests with React Testing Library — find by role and label, like a real user — with MSW mocking the network, so the same mocks work in Storybook and local dev. On top, a thin layer of Playwright tests covers money paths like login and payment, plus axe and visual tests in CI. I keep CI trusted by fixing flaky tests quickly. Jest is my daily tool, and for the Fuel-ix design system the components were tested in isolation before each release."

## Q10. Design a dashboard or chat UI (frontend system design)
`★★★ Must-know` · `Asked ~55/100 (est.)` · `India: GCC · Mid-product` · `Also: Dubai · EU · US` · `Trend: rising → HOT 2027`

**What the interviewer is testing:** Can you run a 30-minute design round with structure? Do you ask first, decide who owns state, pick the right realtime tool, and cover performance, accessibility, errors and security?

**Detailed explanation:** Use RADIO (C10): Requirements, Architecture, Data model, Interface, Optimisations. Below is the full answer for "Design the AI usage dashboard for an enterprise AI platform", with a chat panel. The same steps work for a feed or a chat app.

**1. Requirements**

| Type | Requirement | Number |
|---|---|---|
| Functional | KPI cards, cost chart, live request tile, AI chat panel | 4 widget types |
| Functional | Filters: date range, team, model | Kept in URL |
| Scale | Tenants / users per big tenant | 10,000 / 200 at once |
| Speed | LCP / INP at p75 | ≤ 2.5 s / ≤ 200 ms |
| Other | Works on slow 3G, keyboard + screen reader, role-based access | WCAG 2.2 AA |

How to read it: the first two rows are "what it does"; the last three are the non-functional needs that drive design choices. Asking for these numbers first shows lead-level thinking.

**2. Capacity maths:** 200 users × 6 widgets polling every 30 s = 40 requests/s per big tenant. Using `staleTime: 60s` + refetch on focus for 5 widgets, and one WebSocket for the live tile: 200 × 5 / 60 ≈ 17 requests/s + 200 sockets. A cost chart over 90 days × 24 hours = 2,160 points — fine for SVG. A 1-year hourly chart (8,760 points) should be down-sampled on the server.

**3. Architecture**

```mermaid
flowchart TD
  U["Browser"] --> SH["Next.js shell - auth, layout, URL filters"]
  SH --> KQ["Widgets with TanStack Query cache"]
  KQ --> BFF["Node BFF - session, RBAC"]
  SH --> WS["Live tile - WebSocket"]
  SH --> CH["Chat panel - SSE stream"]
  WS --> BFF
  CH --> BFF
  BFF --> API["Usage API and metrics store"]
  BFF --> LLM["LLM gateway"]
```

*What to notice:* all traffic goes through the BFF, so tokens and role checks stay on the server.

**4. Read flow (dashboard load):**

```mermaid
sequenceDiagram
  autonumber
  participant B as Browser
  participant N as Next.js server
  participant F as BFF
  participant A as Usage API
  B->>N: GET usage page with team and range filters
  N-->>B: Shell HTML streamed with skeletons
  N->>F: Fetch KPIs and cost in parallel
  F->>A: Queries with tenant and role filter
  A-->>F: KPI and cost data
  F-->>N: JSON
  N-->>B: Streamed widget HTML as each is ready
```

1. Filters come from the URL, so a shared link opens the same view.
2. The shell streams first, so LCP does not wait for slow widgets.
3. Widgets fetch in parallel, not one after another (no waterfall).
4. The BFF adds tenant and role filters, so one tenant never sees another's data.
5. Each widget streams in when ready; a slow cost query delays only the cost chart.

**5. Write flow (chat question):**

```mermaid
sequenceDiagram
  autonumber
  participant U as Chat panel
  participant F as BFF
  participant L as LLM gateway
  U->>F: POST question with AbortSignal
  F->>L: Stream request with tenant key
  L-->>F: Tokens
  F-->>U: SSE frames
  U->>F: Stop pressed, abort
  F->>L: Cancel upstream stream
```

1. The panel posts the question with `fetch` (not `EventSource`, which is GET-only and cannot send auth headers).
2. The BFF holds the LLM key and adds the tenant's limits.
3. Tokens stream back as SSE frames; the UI renders once per animation frame.
4. On Stop, the browser aborts; the BFF cancels the upstream call, so the tenant does not pay for unused tokens. Code: [React Machine-Coding Questions](../03-month2-lld-react-python-db/03-react-ui-coding-drills.md), Q24 (streaming chat).

**6. Data model (client side):**

| State | Owner | Example |
|---|---|---|
| Server data | TanStack Query cache | `['usage', team, range]` → KPI rows |
| Filters | URL search params | `?team=payments&range=30d` |
| Live values | WebSocket store | last 60 seconds of request counts |
| Chat messages | Component state + IndexedDB draft | `{ id, role, text, status }` |
| UI only | Local state | open panel, selected tab |

How to read it: each kind of state has one owner. Mixing them (for example copying server data into Redux) causes stale data and double sources of truth.

**7. Deep dives:** per-widget Suspense and error boundaries (C10 code); lazy chart library (C4); WebSocket reconnect with exponential backoff + jitter and "last updated" text; chart data down-sampled on the server; tables virtualized (C4); `aria-live` for the chat answer and focus kept in the input (C8).

**8. Failures**

| Failure | What user sees | Fix |
|---|---|---|
| Cost API slow (8 s) | Only cost skeleton | Per-widget boundary + timeout + retry button |
| WebSocket drops | Tile shows "last updated 2 min ago" | Backoff reconnect |
| LLM stream breaks midway | Partial answer + "Retry" | Keep partial text, mark status `error` |
| Session expires | Redirect to login, filters kept in URL | BFF returns 401, shell handles it |

Read the middle column: in every case the user still sees something useful. That is the bar for a good frontend design.

**9. Trade-offs**

| Choice | Pick | Why |
|---|---|---|
| Polling vs WebSocket vs SSE | SSE for chat, WS for live tile, query cache for the rest | One-way stream vs two-way vs rarely changing |
| CSR vs SSR | SSR shell + streaming | Fast LCP, data near the server |
| Redux vs Query | TanStack Query | Most state is server state |

The key takeaway: pick the simplest tool per widget, not one tool for everything.

**10. Whiteboard order:** requirements table → capacity numbers → architecture boxes → read flow → chat flow → state table → failures → trade-offs. About 3 minutes each.

**Product & business lens:** The client buys the AI platform to save cost. This dashboard proves the value (usage, cost, savings). It drives renewals. If it is slow or wrong, the client's finance team doubts the bill.

**Common wrong answers / traps:**
- *"WebSocket or SSE?"* Not "always WebSocket". SSE is simpler for one-way updates (plain HTTP, works with proxies and HTTP/2). WebSocket is for two-way talk. Pick per widget.
- *Starting with components.* Wrong, because without requirements you cannot choose realtime, caching or paging. Ask first.
- *Forgetting errors and slow networks.* Interviewers always ask "what on slow 3G?". Have skeletons, retries, timeouts and cached last values ready.

> **Say it in the interview (2 minutes):** "I start with users, scale and devices — here 10,000 tenants, 200 users at once in a big tenant, mid-range phones, WCAG AA. I draw a Next.js shell with filters in the URL and four widgets. Each widget has its own Suspense and error boundary and its own query, sharing one TanStack Query cache. Everything goes through a Node BFF that holds the session and role checks. Rarely changing data uses the query cache with a 60-second stale time, which cuts load from about 40 to 17 requests per second per tenant. The live tile uses one WebSocket with backoff reconnect. The AI chat uses fetch plus SSE with an abort on Stop, so we also stop paying for tokens. The shell streams first for good LCP, the chart library is lazy, and tables are virtualized. I finish with failure states — slow API, dropped socket, broken stream, expired session — and monitoring with RUM. My reference is the Fuel-ix AI usage analytics dashboard I worked on at TELUS."

## Q11. How do you build a streaming AI chat UI?
`★★★ Must-know` · `Asked ~50/100 (est.)` · `India: GCC · AI-consult · Mid-product` · `Also: Dubai · EU · US` · `Trend: rising → HOT 2027`

**What the interviewer is testing:** Do you know how to read a stream in the browser? Do you handle partial frames, Stop, errors, rendering cost, accessibility and markdown safety?

**Detailed explanation:** The full hook with code and a dry run lives in [React Machine-Coding Questions](../03-month2-lld-react-python-db/03-react-ui-coding-drills.md), Q24 (streaming chat). Here are the decisions you must explain:
1. **Why streaming.** LLM answers take seconds. Streaming shows the first words in under a second, and users can stop early. It feels fast even when the total time is the same.
2. **Transport.** The BFF calls the LLM and forwards tokens as SSE (Server-Sent Events) — plain HTTP lines that start with `data:` and end with a blank line.
3. **Client reading.** Use `fetch` (POST, auth header, JSON body) and `res.body.getReader()`. Do not use `EventSource`, because it is GET-only and cannot send custom auth headers.
4. **Partial frames.** Decode bytes with `TextDecoder` in stream mode. One network chunk may hold half a frame or three frames. Keep a buffer, split on the blank line (`\n\n`), and keep the last incomplete part for the next chunk.
5. **Render cost.** Do not call `setState` for every token (could be 50 per second). Collect tokens and render once per animation frame (`requestAnimationFrame`).
6. **Stop and cleanup.** Keep an `AbortController`. The Stop button calls `abort()`. Also abort when the component unmounts. The BFF cancels the upstream call so tokens are not billed.
7. **Safety.** The answer is markdown from a model. Sanitise the rendered HTML (DOMPurify), because prompt injection can make the model output a script tag.
8. **UX.** Auto-scroll only if the user is already at the bottom. Show stop, retry and partial-error states. Announce new text with a polite live region.

**In simple words:** read the stream with fetch, glue broken pieces, paint once per frame, let users stop, and clean the output.

**Worked example:** Chunk 1 arrives: `data: {"t":"Your EMI"}\n\ndata: {"t":" is ₹4,`. Split on `\n\n` → one full frame ("Your EMI") + a broken piece kept in the buffer. Chunk 2: `499"}\n\n`. The buffer becomes `data: {"t":" is ₹4,499"}\n\n` → one full frame. The screen shows "Your EMI is ₹4,499". Without the buffer, `JSON.parse` would throw on the broken piece.

**Common wrong answers / traps:**
- *"Why not `EventSource`?"* Because it is GET-only and cannot set an `Authorization` header. Chat APIs need POST with a body and auth.
- *"Each chunk is one message."* Wrong, because TCP and proxies split and merge bytes freely. Always buffer and split on frame boundaries.
- *"`setState` per token is fine."* Wrong on slow phones, because 50 re-renders per second cause long tasks and bad INP. Batch per frame.

> **Say it in the interview (60–90 sec):** "I call the BFF with fetch and read `res.body.getReader()`, because EventSource is GET-only and cannot send auth headers. I decode with TextDecoder in stream mode and buffer partial SSE frames, because a chunk can hold half a frame. I render once per animation frame so the UI does not stutter. A Stop button aborts the AbortController, and the BFF cancels the upstream call so we stop paying for tokens. The markdown is sanitised before render, auto-scroll only happens if the user is at the bottom, and aria-live announces new text. That is the shape of a chat UI over a RAG backend like Fuel-ix."

## Q12. Chrome extension MV3 — what changed from MV2?
`★☆☆ Good-to-know` · `Asked ~20/100 (est.)` · `India: Mid-product` · `Also: EU`

**What the interviewer is testing:** Have you built a real extension? Do you know the service-worker lifecycle and the security rules of MV3?

**Detailed explanation:**
1. **Service worker, not background page.** MV2 had a background page that stayed alive. MV3 uses a service worker that Chrome stops when idle (around 30 seconds without events). Any state in a variable is lost. Keep state in `chrome.storage`.
2. **No remotely hosted code.** All JS must ship inside the extension package. You cannot load a script from your CDN at runtime. This makes store review safer.
3. **`declarativeNetRequest`.** Blocking `webRequest` (code that inspects and changes each request) is replaced by declared rules that Chrome applies itself.
4. **Tighter permissions.** Ask for the fewest host permissions. Prefer `activeTab` (access only after the user clicks).
5. **Parts.** Content scripts run inside the web page. They talk to the service worker with `chrome.runtime.sendMessage`. Popups and side panels are separate pages.
6. **Injected UI.** Put it in a Shadow DOM, so the host page's CSS cannot break it (and yours does not leak out).
7. **SPA host pages.** Watch for page changes with a debounced `MutationObserver`. Cancel stale API calls with `AbortController`.
8. **CRM plugins.** Zendesk/Helpshift-style plugins talk to the host with `postMessage`. Always check `event.origin` before trusting a message. Fall back gracefully if the translation API throttles.
9. **Status.** Chrome has switched off MV2 extensions *(as of 2025)*.

```mermaid
flowchart TD
  P["Web page - Zendesk, CRM"] --> CS["Content script, UI in Shadow DOM"]
  CS -->|"chrome.runtime.sendMessage"| SW["Service worker - auth, API calls"]
  SW --> API["Backend API"]
  SW --> ST["chrome.storage - survives restarts"]
```

*What to notice:* the service worker is the only part that calls the backend, and it keeps state in `chrome.storage`.

**In simple words:** the background is now a worker that sleeps, all code ships inside the package, and permissions are smaller.

**Worked example:** An agent selects ticket text → the content script sends it to the worker → the worker reads the auth token from `chrome.storage` (because the worker may have restarted) → calls the translation API → the result shows in a Shadow DOM tooltip. If the worker slept for 30 seconds, step 3 still works, because nothing was kept in memory.

**Common wrong answers / traps:**
- *"State lost after idle?"* That is expected: Chrome stopped the worker. Save state in `chrome.storage`, not in a global variable.
- *"Load the latest logic from our CDN."* Not allowed in MV3, because remote code is banned. Ship updates through the store.
- *"Trust every `postMessage`."* Wrong, because any frame can post messages. Check `event.origin` against an allow-list.

> **Say it in the interview (60–90 sec):** "MV3 replaced the background page with a service worker that sleeps when idle, so I keep state in chrome.storage. Remote code is banned, blocking webRequest became declarativeNetRequest, and permissions are tighter, so I prefer activeTab. Injected UI goes in a Shadow DOM so host CSS cannot break it, and I check event.origin on every postMessage from a CRM host. I built exactly this: the TELUS MV3 Chrome extension with Zendesk and Helpshift plugins for the 70+ language translation platform."

## Q13. TypeScript in API clients: generics, unions, utility types, Zod
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**What the interviewer is testing:** Do you know TypeScript types disappear at runtime? Can you model success and error safely? Do you reuse types instead of copying them?

**Detailed explanation:**
1. **Types vanish at runtime.** TypeScript checks your code at build time only. The JSON from an API is not checked. If the server sends `amount: "5000"` (a string), TS will not stop it.
2. **Validate at the boundary.** Use Zod (a schema library). Define the schema once. `safeParse` checks real data at runtime. `z.infer` gives you the TS type from the same schema — one source of truth.
3. **Discriminated union for results.** A discriminated union is a type made of options that share one field (`ok: true` or `ok: false`). TS then forces callers to check `ok` before reading `data`. Errors cannot be ignored silently.
4. **Generics.** `Result<T>` works for any data type: `Result<Balance>`, `Result<Txn[]>`. One pattern for every API call.
5. **Exhaustive checks.** In a `switch` over the union, a `default` branch that assigns to `never` makes the compiler fail if someone adds a new case and forgets to handle it.
6. **Utility types.** `Partial<T>` (all fields optional), `Pick<T, K>` and `Omit<T, K>` (keep or drop keys), `Record<K, V>` (map of keys to one type). They build new types from one source, so DTOs never drift.
7. **Erasable syntax.** Keep `.ts` files to type-only syntax (no `enum`, no `namespace`), so Node can strip types and run them directly.

**In simple words:** check API data with Zod at runtime, return a success-or-error type, and build other types from one main type.

**Worked example:**

```ts
type Result<T> = { ok: true; data: T } | { ok: false; error: string };
const Balance = z.object({ amount: z.number(), currency: z.string() });
async function getBalance(): Promise<Result<z.infer<typeof Balance>>> {
  const r = Balance.safeParse(await (await fetch('/api/balance')).json());
  return r.success ? { ok: true, data: r.data } : { ok: false, error: 'Bad data' };
}
```

**What this code does, line by line:**
1. `Result<T>` is a generic union: either `ok: true` with data, or `ok: false` with an error.
2. `Balance` is a Zod schema: amount must be a number, currency a string.
3. The return type uses `z.infer`, so the TS type comes from the schema — no copy.
4. `safeParse` checks the real JSON and never throws.
5. On success it returns the typed data; on failure a clear error. Callers must check `ok`.

```ts
type Account = { id: string; balance: number; owner: { name: string } };
type AccountPatch = Partial<Omit<Account, 'id'>>;   // body for PATCH /accounts/:id
type AccountRow = Pick<Account, 'id' | 'balance'>;   // table view
type LimitsByTier = Record<'basic' | 'gold', number>;
```

**What this code does, line by line:**
1. `Account` is the one source type.
2. `AccountPatch` drops `id` (it cannot change) and makes the rest optional — a perfect PATCH body.
3. `AccountRow` keeps only what the table shows.
4. `LimitsByTier` maps each tier name to a number, like `{ basic: 50000, gold: 200000 }`.

A recursive version, `DeepReadonly`, is Q20 (HTML edition).

**Common wrong answers / traps:**
- *"Why not `as Balance`?"* Because `as` only silences the compiler. It does not check anything. Bad JSON still crashes later, far from the cause. Use `safeParse`.
- *"Throw errors instead of `Result`."* Possible, but thrown errors are invisible in the type. Callers forget `try/catch`. A `Result` type makes the error path visible.
- *"Write the interface and the schema separately."* Wrong, because they drift apart. Infer the type from the schema.

> **Say it in the interview (60–90 sec):** "TypeScript types vanish at runtime, so I validate API JSON at the boundary with Zod and infer the type from the schema — one source of truth. I return a Result discriminated union, so callers must handle both the success and the error case. I use a never check in switches so new cases cannot be missed. For shapes, I lean on utility types — Partial for patch DTOs, Pick and Omit for views, Record for maps — instead of copying interfaces. In micro-frontends the same Zod schemas act as contracts between teams."

## Q14. Low-latency voice client in the browser
`★☆☆ Good-to-know` · `Asked ~20/100 (est.)` · `India: AI-consult · Mid-product` · `Also: EU · US`

**What the interviewer is testing:** Do you know browser audio APIs, how to keep audio off the main thread, and how to make talk feel real-time?

**Detailed explanation:**
1. **Capture.** `getUserMedia({ audio: true })` gives the mic stream. Ask permission with a clear reason.
2. **Process off the main thread.** Use an `AudioWorklet`. It runs audio code on the audio thread. The old `ScriptProcessorNode` is deprecated and runs on the main thread, so any UI work causes audio gaps.
3. **Small chunks.** Send 20 ms frames. At 16 kHz mono, 16-bit, that is 320 samples = 640 bytes per frame. Small frames keep latency low.
4. **Transport.** Stream frames over a WebSocket (two-way: audio up, text and audio down). WebRTC is the other option for very low latency.
5. **Playback.** Use Web Audio scheduling: queue each returned audio chunk to start exactly when the previous one ends. This avoids clicks and gaps.
6. **Barge-in.** VAD (voice activity detection — spotting when someone speaks) detects that the user started talking. The client stops playback at once and tells the server to cancel the current reply.
7. **Network.** Reconnect with backoff. Show "reconnecting" instead of silent failure.

**In simple words:** record in small pieces on the audio thread, send them fast over a socket, play replies back to back, and stop when the user talks.

**Worked example:** 20 ms frames → 50 frames per second → 640 bytes × 50 = 32 KB/s upload (≈ 256 kbps) before compression. With Opus compression it drops to a few KB/s, which works on Indian 4G. If the server answers in 300 ms and playback starts on the first chunk, the user hears a reply in well under a second.

**Common wrong answers / traps:**
- *"Why not `ScriptProcessorNode`?"* It is deprecated and runs on the main thread. Any React re-render can cause audio drop-outs. Use `AudioWorklet`.
- *"Send one big recording after the user stops."* Wrong for real-time, because the user waits for the whole upload and processing. Stream small frames.
- *"Ignore barge-in."* Users talk over the bot all the time. Without VAD and cancel, the bot keeps talking and feels rude.

> **Say it in the interview (60–90 sec):** "I capture the mic with getUserMedia and process audio in an AudioWorklet, so it runs off the main thread. I stream small 20 ms frames over a WebSocket, and schedule returned audio chunks back to back with Web Audio, so there are no gaps. VAD detects when the user starts speaking, so I stop playback and cancel the reply — that is barge-in. I add reconnect with backoff. I worked on this shape in the TELUS low-latency voice translation app."

## Q15. What happens when you type a URL and press Enter?
`★★★ Must-know` · `Asked ~80/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**What the interviewer is testing:** Do you understand the whole stack — network, server and browser rendering? Can you go deep on any step they pick? Do you connect it to performance?

**Detailed explanation:** Walk through the C1 sequence diagram in order.
1. **URL parsing.** The browser checks if the text is a URL or a search. It adds `https://` and checks the HSTS list (sites that must always use HTTPS).
2. **DNS lookup.** DNS (Domain Name System) turns `mybank.in` into an IP address. The browser checks its cache, then the OS cache, then the resolver. On a miss, the resolver asks root → `.in` → the domain's name server. Results are cached for the TTL (time to live).
3. **TCP connection.** A three-way handshake (SYN, SYN-ACK, ACK). It costs one round trip (RTT).
4. **TLS handshake.** Client and server agree on keys and the server proves who it is with a certificate. TLS 1.3 takes one RTT. With HTTP/3 (QUIC over UDP), TCP and TLS merge into one RTT.
5. **HTTP request.** `GET /` with headers and the cookies for that domain. HTTP/2 sends many requests on one connection.
6. **Server side.** A CDN edge may answer from cache. On a miss, a load balancer sends it to the app (say Next.js), which may call APIs and the database, then streams HTML back.
7. **Parsing.** The browser builds the DOM from HTML. It finds CSS and JS and fetches them. A preload scanner finds resources early.
8. **Blocking.** CSS blocks rendering (the browser waits for CSSOM). Sync scripts block parsing. `defer` and `async` scripts do not.
9. **Render.** DOM + CSSOM → render tree → layout → paint → composite (C2).
10. **Then JS runs.** Hydration makes the page interactive. More requests (APIs, images) follow.

**In simple words:** find the server, connect safely, ask for the page, then build and paint it — and every step costs time.

**Worked example:** User in Pune, RTT 50 ms: DNS 20 ms → TCP 50 → TLS 50 → request + CDN hit 60 → TTFB at 180 ms → HTML 30 ms → CSS 50 ms → first paint ≈ 300 ms → hero image → LCP ≈ 480 ms. A CDN miss adds about 250 ms of origin time, so LCP ≈ 730 ms. A cold DNS lookup can add another 100+ ms.

**Common wrong answers / traps:**
- *Stopping at "DNS, then server sends HTML".* Too shallow for a lead. The interviewer wants the rendering half too: DOM, CSSOM, render tree, layout, paint.
- *"HTTPS adds a lot of time."* Mostly old thinking. TLS 1.3 adds one round trip, and connection reuse means later requests pay nothing.
- *"JavaScript renders the page first."* Wrong for SSR apps: HTML paints first, then JS hydrates. For CSR apps the page stays blank until JS runs, which is why SSR helps LCP.

> **Say it in the interview (60–90 sec):** "First the browser resolves the name with DNS, from cache or through the resolver chain. Then a TCP handshake and a TLS 1.3 handshake — about two round trips, or one with HTTP/3. It sends the GET with cookies. A CDN may answer from cache; otherwise the load balancer sends it to the app server, which builds HTML and streams it. The browser parses HTML into the DOM, fetches CSS and JS, and waits for CSS, because CSS blocks render. It builds the render tree, does layout, paint and composite, and then JS hydrates. For performance, I look at each step: CDN for TTFB, preconnect for third parties, critical CSS and defer for blocking resources."

## Q16. What is the critical rendering path? Reflow vs repaint?
`★★★ Must-know` · `Asked ~60/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU`

**What the interviewer is testing:** Do you know how the browser turns code into pixels? Can you name what triggers layout vs paint, and fix layout thrashing?

**Detailed explanation:**
1. **CRP steps.** HTML → DOM. CSS → CSSOM. Both → render tree (only visible nodes; `display: none` is left out). Then layout (sizes and positions), paint (pixels into layers), composite (GPU stacks layers).
2. **What blocks.** CSS blocks render, because painting unstyled content would flash. Sync `<script>` blocks the parser, because the script might change the DOM. `defer` runs after parsing; `async` runs when loaded.
3. **Optimising the CRP.** Inline small critical CSS. Load the rest without blocking. Add `defer` to scripts. Preload the hero image and key font. Keep the HTML small.
4. **Reflow (layout).** Happens when size or position changes: `width`, `height`, `top`, `margin`, `font-size`, adding or removing nodes, or reading layout values like `offsetHeight` after a change. It can affect many other elements, so it is the costliest.
5. **Repaint.** Happens when only looks change: `color`, `background-color`, `visibility`. No boxes move.
6. **Composite only.** `transform` and `opacity` changes on their own layer skip layout and paint. Use them for animation.
7. **Layout thrashing.** Read → write → read → write in a loop forces a layout each time. Batch reads first, then writes (C2 code).

**In simple words:** the browser builds two trees, merges them, measures, paints and stacks; moving boxes is expensive, changing colours is cheaper, and transform is cheapest.

**Worked example:** A drawer animates `left` from −300 px to 0 over 300 ms (18 frames at 60 fps). Each frame reflows the page: ≈ 8 ms layout + 4 ms paint = 12 ms — near the 16 ms frame budget, so frames drop on slow phones. With `transform: translateX()`, each frame costs ≈ 1 ms of compositing. The same 18 frames now stay smooth.

**Common wrong answers / traps:**
- *"`visibility: hidden` and `display: none` are the same."* Wrong. `display: none` removes the box (reflow). `visibility: hidden` keeps the space (repaint only).
- *"Virtual DOM removes reflow."* Wrong, because React still changes the real DOM. It batches changes, but layout cost depends on what you change.
- *"Add `will-change` to everything."* Wrong, because each layer uses GPU memory. Use it only on elements you actually animate.

> **Say it in the interview (60–90 sec):** "The critical rendering path is HTML to DOM, CSS to CSSOM, both into a render tree, then layout, paint and composite. CSS blocks rendering and sync scripts block parsing, so I inline critical CSS and defer scripts. A reflow happens when size or position changes, and it can ripple to other elements — it is the costliest. A repaint is only a look change, like colour. Transform and opacity only need compositing, so I animate those. I avoid layout thrashing by batching DOM reads before writes, often inside requestAnimationFrame."

## Q17. Explain the CSS box model, specificity, and flexbox vs grid
`★★☆ Should-know` · `Asked ~55/100 (est.)` · `India: Service · Mid-product` · `Also: Dubai`

**What the interviewer is testing:** Basic CSS fluency. Service-company loops ask this to check you can still fix layout bugs yourself.

**Detailed explanation:**

**Box model.** Every element is a box with four layers, inside out: content → padding → border → margin.
1. With `box-sizing: content-box` (the default), `width` sets only the content. Padding and border are added on top.
2. With `box-sizing: border-box`, `width` includes content + padding + border. Most teams set this globally, because the math is easier.
3. Vertical margins between blocks can collapse (merge into the larger one).

**Specificity.** When two rules target the same element, the more specific one wins. Count it as (inline, IDs, classes, elements):

| Selector | Score | Notes |
|---|---|---|
| `p` | 0,0,0,1 | One element |
| `.amount` | 0,0,1,0 | Classes, attributes, pseudo-classes |
| `#pay .amount` | 0,1,1,0 | One ID beats any number of classes |
| `style="..."` | 1,0,0,0 | Inline style |
| `!important` | Beats all normal rules | Avoid; it starts an arms race |

How to read it: compare from the left. The first column that differs decides. If scores are equal, the rule that comes later in the CSS wins. `@layer` lets design systems put their rules in a lower layer so app rules win without `!important`.

**Flexbox vs grid.**

| Question | Flexbox | Grid |
|---|---|---|
| Dimensions | One (row or column) | Two (rows and columns) |
| Sizes come from | The content | The layout you define |
| Good for | Navbar, button row, centring | Page layout, dashboards, card galleries |

The key takeaway: flexbox lines items up in one direction; grid places items in rows and columns at the same time. They mix well — a grid page with flex inside each card.

**In simple words:** box size = content + padding + border (+ margin outside); the more specific selector wins; flex for one direction, grid for two.

**Worked example:** `.card { width: 200px; padding: 20px; border: 2px solid; }`. With `content-box`, the visible width = 200 + 20×2 + 2×2 = **244 px**. With `border-box`, it is **200 px** and the content shrinks to 156 px. Three cards in a 600 px row overflow with `content-box` (732 px) but fit with `border-box`.

**Common wrong answers / traps:**
- *"10 classes beat one ID."* Wrong, because columns do not carry over. One ID (0,1,0,0) beats any number of classes (0,0,10,0).
- *"Grid replaces flexbox."* Wrong, because they solve different problems. Use both.
- *"Fix overrides with `!important`."* Short-term only. It makes the next override harder. Use lower specificity or `@layer`.

> **Say it in the interview (60–90 sec):** "Every element is a box: content, padding, border and margin. I set box-sizing to border-box globally, so width includes padding and border. Specificity is compared as inline, IDs, classes, elements, from the left — one ID beats any number of classes, and equal scores go to the later rule. In a design system I use cascade layers instead of !important. Flexbox lays things out in one direction, so I use it for navbars and button rows. Grid handles rows and columns together, so I use it for page and dashboard layouts, often with flex inside each card."

## Q18. localStorage vs sessionStorage vs cookies vs IndexedDB — when do you use which?
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**What the interviewer is testing:** Do you know size, lifetime, scope and security of each? Do you link storage to XSS and CSRF?

**Detailed explanation:** See the comparison table in C5. The rules behind it:
1. **Cookies.** About 4 KB each. Sent automatically with every request to their domain. Can be `HttpOnly` (JS cannot read), `Secure` (HTTPS only), `SameSite` (cross-site control). Use for the session id. Do not put big data in them, because it slows every request.
2. **localStorage.** About 5 MB per origin. Strings only, sync API (blocks the main thread on big reads). Lives until cleared. Shared by all tabs of the same origin. Use for theme, language, "seen the tour". Never for tokens (XSS can read it).
3. **sessionStorage.** Same API, but per tab. It survives reload but clears when the tab closes. Use for a multi-step form in one tab, so two tabs do not mix steps.
4. **IndexedDB.** A real database in the browser. Async, stores objects and files, has indexes and transactions. Space is a share of disk, often hundreds of MB. Works in workers and Service Workers. Use for offline data, drafts and cached lists (C5).
5. **Cache Storage.** Used by Service Workers to store full request/response pairs for offline pages.
6. **Security.** Anything JS can read, an XSS script can read. Only `HttpOnly` cookies are safe from XSS — but they need CSRF defences.

**In simple words:** cookies for the session (HttpOnly), localStorage for small settings, sessionStorage for one tab, IndexedDB for big or offline data.

**Worked example:** A loan app.
- Session id → `HttpOnly; Secure; SameSite=Lax` cookie.
- Language "hi-IN" and dark mode → localStorage (tiny, not secret).
- Step 3 of 5 of the loan form in this tab → sessionStorage.
- 2 MB of KYC form data with a photo, saved offline for a field agent → IndexedDB, synced later.
- Putting the KYC photo in localStorage would fail: base64 adds about 33%, and the 5 MB limit is soon hit.

**Common wrong answers / traps:**
- *"sessionStorage is shared between tabs."* Wrong. Each tab has its own. A link opened with "duplicate tab" gets a copy, but later changes do not sync.
- *"localStorage is secure because it is per origin."* Per origin stops other sites, not an XSS script running in your origin.
- *"IndexedDB is too complex."* Use a small wrapper like `idb-keyval`. The async API is the point: it does not block the UI.

> **Say it in the interview (60–90 sec):** "Cookies are small and sent with every request, so I use them only for the session id, marked HttpOnly, Secure and SameSite. localStorage is about 5 MB, sync and shared across tabs — fine for theme or language, never for tokens, because any XSS can read it. sessionStorage is the same but per tab, good for a wizard in one tab. IndexedDB is an async database for large or offline data like drafts, and it works in workers. My rule is: if it is secret, keep it out of JS-readable storage."

## Q19. Web Worker vs Service Worker — and what makes a PWA?
`★★☆ Should-know` · `Asked ~50/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU`

**What the interviewer is testing:** Can you clearly separate the two workers? Do you know the Service Worker lifecycle and caching strategies?

**Detailed explanation:**
1. **Same family, different jobs.** Both run JS on a separate thread with no DOM. A Web Worker belongs to one page and does CPU work. A Service Worker belongs to the whole site (its scope) and controls network requests.
2. **Web Worker.** Created with `new Worker(url)`. Talks by `postMessage`. Dies when the page closes. Use for search over big arrays, CSV/PDF parsing, crypto, image work (C5 code).
3. **Service Worker.** Registered with `navigator.serviceWorker.register('/sw.js')`. Needs HTTPS (localhost is allowed). Lifecycle: install → waiting → activate → controls pages (C5 table). Listens to `fetch`, `push` and `sync` events.
4. **Caching strategies.** Cache-first (static files with hashed names). Network-first (fresh data, fall back to cache offline). Stale-while-revalidate (show cached now, update in the background — C5 code).
5. **PWA.** A Progressive Web App = HTTPS + a web app manifest (name, icons, start URL, display mode) + a Service Worker. Browsers can install it to the home screen. It can work offline and receive push notifications.
6. **Updates.** A new Service Worker waits until all old tabs close. Use `skipWaiting()` + a "New version — refresh" banner to update faster.

**In simple words:** a Web Worker is a helper for heavy work on one page; a Service Worker is a gatekeeper for network requests of the whole site; a PWA is a site with a manifest and a Service Worker that can be installed.

**Worked example:** A bank branch-locator PWA. Install event caches the app shell (HTML, CSS, JS ≈ 300 KB). The branch list API uses stale-while-revalidate. In a basement with no signal, the user opens the app from the home screen. The shell loads from cache in ≈ 200 ms and shows branches from yesterday, marked "updated yesterday". When the signal returns, fresh data replaces it.

**Common wrong answers / traps:**
- *"A Service Worker can make my sort faster."* Wrong tool. It controls network, not CPU work. Use a Web Worker.
- *"PWA means offline only."* Offline is one part. Installability, push and the app shell model matter too.
- *"Users get the new version on next load."* Not always: the new worker waits for old tabs to close. Plan an update banner.

> **Say it in the interview (60–90 sec):** "Both run off the main thread without DOM access, but they do different jobs. A Web Worker is per page, for CPU-heavy work like searching lakhs of rows, and talks by postMessage. A Service Worker is per site, sits between the page and the network, and can answer from cache — that is what makes offline work. Its lifecycle is install, wait, activate, so updates need a refresh banner. A PWA is HTTPS plus a manifest plus a Service Worker, so it can be installed and work offline. I pick a caching strategy per route: cache-first for hashed assets, stale-while-revalidate for slow-changing data."

# Part C — Interview coding questions

## Q20. Write a `DeepReadonly<T>` type
`★☆☆ Good-to-know` · `Asked ~25/100 (est.)` · `India: Mid-product · GCC` · `Also: EU`

**Problem:** Write a type `DeepReadonly<T>`. It makes every field readonly, at every level of nesting. Input: `{ id: string; owner: { name: string } }`. Output: the same shape, but `acc.owner.name = 'x'` is a compile error.

**What is tested:** mapped types (types that loop over keys), conditional types (`A extends B ? X : Y`) and recursion in the type system.

**Visual idea:**

```mermaid
flowchart TD
  A["Account"] --> I["id - string, make readonly"]
  A --> B["balance - number, make readonly"]
  A --> O["owner - object, recurse"]
  O --> N["name - string, make readonly"]
```

*What to notice:* primitives stop the recursion; objects go one level deeper.

**Approach in plain English:**
1. Loop over every key of `T` with a mapped type.
2. Add `readonly` to each key.
3. If the value is an object, apply `DeepReadonly` to it again.
4. If it is a primitive (string, number), keep it as it is.
5. Leave functions alone, because making a function "deep readonly" makes no sense.

**Solution:**

```ts
type DeepReadonly<T> = T extends (...args: never[]) => unknown
  ? T
  : T extends object
    ? { readonly [K in keyof T]: DeepReadonly<T[K]> }
    : T;

type Account = { id: string; balance: number; owner: { name: string } };
type FrozenAccount = DeepReadonly<Account>;
// const a: FrozenAccount = ...; a.owner.name = 'x'; -> compile error
```

**What this code does, line by line:**
1. Line 1 checks if `T` is a function. Functions are returned unchanged.
2. Line 3 checks if `T` is an object (arrays count too).
3. Line 4 is the mapped type: for each key `K`, add `readonly`, and call `DeepReadonly` on the value.
4. Line 5 returns primitives as they are. This is the stop condition of the recursion.
5. Lines 7–8 apply it to `Account`. The last comment shows the error you get.

**Dry run:**

| Step | Type being processed | Branch taken | Result |
|---|---|---|---|
| 1 | `Account` | object | map over `id`, `balance`, `owner` |
| 2 | `string` (id) | primitive | `readonly id: string` |
| 3 | `number` (balance) | primitive | `readonly balance: number` |
| 4 | `{ name: string }` (owner) | object | recurse, map over `name` |
| 5 | `string` (name) | primitive | `readonly name: string` |

How to read it: each object row creates new rows below it, and each primitive row ends a branch. That is how recursion works in types, the same as in a recursive function.

**Edge cases + complexity:** Arrays become `readonly` arrays (TS maps arrays to arrays in mapped types). `Date` and `Map` are objects, so their methods get wrapped too — teams often add special cases for them. Type-check cost grows with the depth and size of the type; very deep types can hit the compiler's recursion limit.

**Follow-ups & traps:**
- *"Is this enforced at runtime?"* No. Types vanish at runtime. For runtime safety use `Object.freeze` (shallow) or a deep-freeze helper.
- *"Why not the built-in `Readonly<T>`?"* Because it is shallow. `owner` becomes readonly, but `owner.name` can still change.
- *"Where is this useful?"* Redux state, config objects, and contracts shared between micro-frontends, so one team cannot mutate another's data.

> **Say it (30 sec):** "I use a mapped type that adds readonly to every key, and a conditional type that recurses into objects and stops at primitives. Functions are left as they are. Readonly is shallow; this is the deep version. It is only a compile-time guard, so for runtime I would also freeze the object."

# Grill drills

### Grill: Where does the token live?
1. *"Where do you store the token?"* → In an HttpOnly, Secure, SameSite cookie, ideally set by a BFF that keeps the real tokens on the server. JS can never read it, so an XSS bug cannot steal it. For example, the browser holds only `sid=abc`, while the access token sits in Redis.
2. *"Why not localStorage?"* → Any script on the page can read localStorage, including an injected one. One XSS bug sends the token to the attacker, who can then use it from any device. A 7-day refresh token there means 7 days of access.
3. *"Cookies mean CSRF — now what?"* → Use `SameSite=Lax`, a CSRF token or custom header, and an Origin check on every write. An evil form cannot set custom headers, and Lax cookies are not sent on cross-site POSTs. Together they block the forged "transfer" request with a 401 or 403.
4. *"Token expires mid-session?"* → Keep a short access token (about 10 minutes) in memory and refresh it through an HttpOnly cookie. Rotate the refresh token on every use, so a stolen one stops working. The refresh call takes about 80 ms and the user does not notice.
5. *"Ten micro-frontends on different subdomains?"* → Use one BFF session on the parent domain or central SSO. Never pass raw tokens between remotes, because every remote then becomes a place to leak them. All remotes call APIs through the same BFF.
6. *"How do you know it is safe?"* → Watch CSP violation reports, run security header scans, and do a pen test before release. Add dashboards for auth errors and unusual token refresh patterns. A sudden spike in 403s from one origin is often an attack in progress.

### Grill: The dashboard is slow
1. *"First step?"* → Measure with RUM. Find which vital is bad, and on which pages and devices. Do not guess from one Lighthouse run on a laptop.
2. *"LCP is 4 s — where does the time go?"* → Split it into TTFB, resource load delay, resource load duration and render delay. Fix the biggest part first. In the C3 example, the 1.8 s image download was the biggest, so AVIF compression won most.
3. *"Typing in the filter lags."* → That is long tasks hurting INP. Keep the input state local, wrap the heavy filter update in `useTransition`, memo the table, and virtualize rows. The input then responds in one frame while the table catches up.
4. *"Now 100,000 rows."* → Use server paging with a cursor, a virtual list and stable row ids for selection. Heavy client sorting goes to a Web Worker. The DOM then holds about 25 rows instead of 1,00,000.
5. *"Why not SSR every widget?"* → One slow widget would delay the whole page. Stream each widget behind its own Suspense boundary instead. The shell paints fast, and the slow cost chart arrives last on its own.
6. *"How do you stop it getting slow again?"* → Add bundle and Lighthouse budgets in CI, and RUM alerts at p75. A PR that adds 50 KB of JS then fails the build until someone approves it.

### Grill: You pressed Enter — then what?
1. *"What happens first?"* → The browser parses the URL, applies HSTS (force HTTPS), and does a DNS lookup. It checks browser and OS caches before asking the resolver. A cache hit takes a few ms; a cold lookup can take 100 ms or more.
2. *"How many round trips before the first byte?"* → One for TCP and one for TLS 1.3, then one for the request itself. With HTTP/3, TCP and TLS merge into one. At 50 ms RTT that is about 150 ms vs 100 ms.
3. *"HTML arrived. Why is the screen still blank?"* → CSS is render-blocking, and sync scripts in `<head>` block the parser. The browser waits for the CSSOM before the first paint. Inlining critical CSS and adding `defer` fixes it.
4. *"Then?"* → DOM + CSSOM form the render tree, then layout, paint and composite. In SSR apps the HTML is visible before JS runs. Hydration makes it interactive afterwards.
5. *"How would you make it faster?"* → CDN-cached HTML for TTFB, `preconnect` for critical third parties, and `fetchpriority="high"` on the hero. Then measure with the Navigation Timing API (C1 code) for real users. Each fix should show up as a smaller part in the LCP breakdown.

## Cheat sheet

```mermaid
flowchart LR
  N["DNS, TCP, TLS, HTTP"] --> P["Parse - DOM and CSSOM"]
  P --> R["Layout, paint, composite"]
  R --> V["Measure - LCP, INP, CLS"]
  V --> F["Fix - CDN, split, virtualize, worker"]
  F --> S["Secure - CSP, SameSite, HttpOnly, BFF"]
```

**10 facts:**
1. Good vitals: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1, at p75 (good for 3 of every 4 users) — C3, Q1.
2. TCP + TLS 1.3 = 2 round trips before the request; HTTP/3 = 1 — C1, Q15.
3. CSS blocks render; sync JS blocks parsing; use critical CSS and `defer` — C2, Q16.
4. Size or position change = reflow; colour = repaint; `transform`/`opacity` = composite only — C2, Q16.
5. LCP = TTFB + load delay + load duration + render delay; fix the biggest — C3.
6. Virtual list: about 25 DOM rows for any list size; key by stable id — C4, Q3.
7. Web Worker = CPU off the main thread; Service Worker = network proxy and offline — C5, Q19.
8. Only HttpOnly cookies are safe from XSS; localStorage is not — C5, C7, Q6, Q18.
9. CORS controls who may read; it does not stop CSRF; use SameSite + token + Origin — C7, Q5.
10. Semantic HTML first, ARIA only when needed, WCAG 2.2 AA, contrast 4.5:1 — C8, Q7.

**Top 5 questions:** Q15 (type a URL) · Q6 (where is the JWT) · Q1 (Web Vitals) · Q4 (XSS and CSP) · Q5 (CSRF vs CORS).

## Revision ladder

- **Day 1:** C1, C2, C3, C6, C7 quick checks · Q15, Q1, Q6.
- **Day 3:** C4, C5, C8 quick checks · Q3, Q4, Q5, Q16, Q18 · Grill "Where does the token live?".
- **Day 7:** C9, C10 quick checks · Q2, Q7, Q8, Q9, Q10, Q11, Q13, Q17, Q19 · draw the C10 dashboard from memory · all three grills.
