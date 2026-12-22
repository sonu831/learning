# Next.js and Micro-Frontends

> **Tracking:** `Version: v3.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`

**Why this chapter matters:** GCCs and mid-product firms ask "SSR vs SSG vs RSC?" and "why is my Next.js data stale?" in most full-stack lead loops. Service companies and banks still ask Pages Router basics (`getServerSideProps`), auth in Next.js, and micro-frontends (MFE) as an architecture round.

**In this chapter you will learn:**
- Where HTML is made (CSR, SSR, SSG, ISR, RSC) and what each costs on a real timeline.
- What a Server Component, a client boundary and the RSC payload are, in plain words.
- How hydration works, why mismatch errors happen, and how to fix them.
- The four Next.js cache layers, how one request moves through them, and how a Server Action clears them.
- Micro-frontends with Module Federation: when to use them, how remotes load at runtime, and how to stop one broken remote from blanking the page.

```mermaid
flowchart TD
  R["C1 Rendering modes - where HTML is made"] --> S["C2 Server vs Client Components"]
  S --> H["C3 Hydration - making HTML clickable"]
  S --> K["C4 Caching layers and Server Actions"]
  R --> T["C7 Routing, middleware, auth, route handlers"]
  K --> T
  M["C5 Micro-frontends and Module Federation"] --> D["C6 Avoiding a distributed monolith"]
  T -.->|"one app, many teams?"| M
```

*What to notice:* C1–C4 and C7 are "one Next.js app"; C5–C6 are "many apps, many teams".

**If you have 30 minutes, read:** C1, C2, C3, C4, Q1, Q2, Q5, Q8, Q13.

---

# Part A — Concepts

## C1. Rendering modes: CSR, SSR, SSG, ISR, RSC
`★★★ Must-know`

> **Think first:** A bank's "Rates" page has a static header, hourly FX rates and "Your accounts". Should the whole page use one rendering mode?

> **30-second version:** Rendering mode = *where* and *when* the HTML is made: browser (CSR), server per request (SSR), build time (SSG), build plus background refresh (ISR). RSC (React Server Components) run only on the server and send no component JS. In the App Router you mix them per section, not per app.

**What it is:** A web page must become HTML before the user sees anything. The only questions are *who* makes that HTML and *when*.

- **CSR (client-side rendering):** the server sends an empty shell plus a JS bundle. The browser runs the JS, calls the API, then builds the HTML.
- **SSR (server-side rendering):** the server builds full HTML for every request. The browser shows it, then downloads JS to make it clickable.
- **SSG (static site generation):** HTML is built once at deploy time and served from a CDN (content delivery network).
- **ISR (incremental static regeneration):** SSG, but the server rebuilds a page in the background after a set time (say every 10 minutes).
- **RSC (React Server Components):** components that run only on the server. They send their *result*, never their code, to the browser.

**Why it exists:** One mode does not fit every page. A marketing page should be static and instant. A balance must be fresh and private. Without a choice, you either make every page slow (SSR everywhere) or stale (SSG everywhere).

**Picture it:** Buying a cupboard.

| Analogy | Real part |
|---|---|
| Flat-pack box you assemble at home | CSR — browser builds the page |
| Shop builds one fresh for each order | SSR — server renders per request |
| Ready-made stock on the shelf | SSG — HTML built at deploy |
| Stock re-made every hour | ISR — background regeneration |
| Shop keeps the heavy tools, ships only the cupboard | RSC — server code never leaves the server |

```mermaid
flowchart LR
  B["Browser - shows HTML, runs client JS"] --> C["CDN - serves SSG and ISR pages"]
  C --> N["Next.js server - SSR and Server Components"]
  N --> D["Data source - DB or bank API"]
  N -.->|"RSC payload plus small client JS"| B
```

*What to notice:* SSG/ISR stop at the CDN; SSR and RSC go to the Next.js server; only CSR makes the browser call the data API itself.

```mermaid
sequenceDiagram
  participant B as Browser
  participant N as Next.js server
  participant D as Bank API
  B->>N: 1. GET /rates
  N-->>B: 2. Static shell HTML streams at once
  N->>D: 3. Fetch FX rates and accounts in parallel
  D-->>N: 4. Data returns
  N-->>B: 5. Stream the filled Suspense parts
  B->>B: 6. Download client JS, hydrate the calculator
```

1. The browser asks for the page. 2. The server streams the static shell first, so the user sees a header in ~150 ms. 3. Server Components fetch data. 4. Data returns. 5. The server streams the finished parts into `<Suspense>` slots. 6. Only the small interactive part downloads JS and becomes clickable.

**Watch it move — the timeline (example numbers: mid-range phone on 4G, same page in each mode):**

| Mode | Server time per request | Useful content visible | JS shipped | Interactive at |
|---|---|---|---|---|
| CSR | ~0 (static file) | ~2,100 ms (after JS + API call) | ~400 KB | ~2,100 ms |
| SSR | ~300 ms render | ~500 ms | ~400 KB | ~2,000 ms |
| SSG / ISR | 0 (CDN hit) | ~150 ms | ~400 KB | ~1,650 ms |
| RSC + streaming | ~300 ms, sent in parts | shell ~150 ms, data ~450 ms | ~120 KB (client leaves only) | ~700 ms |

```text
1 char = 100 ms       0         1000      2000
                      |---------|---------|-
CSR      screen       .....................H      blank until ~2,100
         JS + API     .JJJJJJJJJJJJJJJAAAA*      * clickable ~2,100
SSR      server       SSSS
         screen       .....H                     content ~500
         JS           .....JJJJJJJJJJJJYYY*      * clickable ~2,000
SSG/ISR  screen       .H                         content ~150 (CDN)
         JS           .JJJJJJJJJJJJYYY*          * clickable ~1,650
RSC      screen       .H..H                      shell ~150, data ~450
         JS           .JJJJYY*                   * clickable ~700
Legend: S server render  J JS download+parse  A API call  Y hydrate  H visible
```

**Worked example:** The bank "Rates" page with four sections.
1. Header and footer: same for everyone, rarely changes → static (part of the shell, ~150 ms).
2. FX table: same for everyone, changes hourly → cached fetch with `revalidate: 3600`. 1 lakh visits an hour cause only 1 call to the FX API.
3. "Your accounts": per user → rendered on the server per request, streamed inside `<Suspense>`.
4. EMI/FX calculator: needs clicks and state → a small Client Component (~20 KB), not the whole page.

**Code walkthrough:**

```jsx
// app/rates/page.jsx  (Server Component by default)
import { Suspense } from 'react';
import { cookies } from 'next/headers';
import RateCalculator from './RateCalculator'; // file starts with 'use client'

const API = process.env.BANK_API_URL;           // server-only env var

async function FxTable() {
  const res = await fetch(`${API}/fx`, { next: { revalidate: 3600 } });
  const rates = await res.json();
  return <ul>{rates.map((r) => <li key={r.pair}>{r.pair} {r.rate}</li>)}</ul>;
}

async function MyAccounts() {
  const session = (await cookies()).get('session')?.value;
  const res = await fetch(`${API}/accounts`, {
    headers: { authorization: `Bearer ${session}` },
    cache: 'no-store',                           // per-user: never cache
  });
  const accounts = await res.json();
  return <p>You have {accounts.length} accounts</p>;
}

export default function Page() {
  return (
    <main>
      <h1>Today's rates</h1>
      <FxTable />
      <Suspense fallback={<p>Loading your accounts…</p>}><MyAccounts /></Suspense>
      <RateCalculator />
    </main>
  );
}
```

**What this code does, line by line:**
1. Lines 1–4: the file has no `'use client'`, so `Page`, `FxTable` and `MyAccounts` are Server Components. Only `RateCalculator` is client code.
2. Line 6: `BANK_API_URL` has no `NEXT_PUBLIC_` prefix, so it never reaches the browser.
3. `FxTable`: an `async` component — allowed only on the server. `revalidate: 3600` keeps the FX response in the Data Cache for one hour (ISR-style for one fetch).
4. `MyAccounts`: reading `cookies()` makes the route dynamic (per request). `cache: 'no-store'` makes sure one user's accounts are never stored for another user.
5. `Page`: the `<Suspense>` boundary lets the server send the header and FX table first and stream accounts later, so a slow accounts API does not block the whole page.
6. `<RateCalculator />` is the only part that ships JS and hydrates.

**Real use cases:**
- *E-commerce product page:* ISR for product details (price refresh every few minutes), a client-side cart widget, per-user "recommended for you" streamed.
- *Banking portal:* public rates and FAQs static; dashboard streamed per user; charts as client leaves.

**From my projects:** The TELUS 70+ language translation platform was built on Next.js + Node.js. For a multilingual app like that, static shells per locale with per-request data streamed in is the pattern I would pick.

**Product & business lens:**
- *Feature:* a Flipkart-style sale product page or a bank's public FD-rates page — millions of reads, few changes.
- *Metric it moves:* LCP (Largest Contentful Paint) and SEO ranking → more organic traffic and conversion; fewer servers per lakh visits.
- *Cost of getting it wrong:* SSR everywhere = server bill and slow TTFB (time to first byte) on sale day; CSR for public pages = weak SEO; SSG for balances = wrong numbers on screen.

**Where it breaks:**
- *Per-user data cached as static* → user A sees user B's data. Detect: support tickets, cache-hit logs on personalised routes. Fix: `no-store` or read cookies, never `'use cache'`/`force-cache` for per-user data.
- *Everything marked dynamic by one `cookies()` call in the layout* → the whole site becomes SSR. Detect: `next build` output shows routes as dynamic. Fix: read cookies only in the component that needs them, inside `<Suspense>`.
- *ISR page shows old price* → the background rebuild runs only after the next visit past the window. Fix: on-demand revalidation (`revalidateTag`/`revalidatePath`) when the price changes.

> **Fun fact:** Next.js was first released in October 2016 by ZEIT — the company renamed itself Vercel in 2020.

> **Quick check:**
> 1. Which mode builds HTML once at deploy time?
> 2. True or false: SSR ships no component JS to the browser — why?
> 3. A product catalogue whose prices change every hour. Which mode?

> **Answers:** 1. SSG. 2. False — SSR still ships the JS to hydrate; RSC is the one that ships none. 3. ISR (or a cached fetch/component with a one-hour revalidate).

> **Explain it back:** SSR makes HTML on the ___ for every ___, but still ships JS to ___; RSC ships ___ component JS.

> **Answers:** server · request · hydrate · no.

## C2. Server vs Client Components, the RSC payload and the client boundary
`★★★ Must-know`

> **Think first:** A partner API key must be sent with every offers request. Is it safe to call that API from a component that runs in the browser?

> **30-second version:** In the App Router every component is a Server Component unless its file starts with `'use client'`. Server Components can read the DB and secrets and ship zero JS. `'use client'` marks a *client boundary*: that file and everything it imports become browser JS — so push it down to the leaves.

**What it is:**
- **Server Component:** runs only on the server (at build or per request). It can be `async`, read the DB, read secrets. It cannot use state, effects, event handlers or `window`.
- **Client Component:** a normal React component that is pre-rendered to HTML on the server *and* runs in the browser. Needed for `useState`, `useEffect`, `onClick`, browser APIs.
- **Client boundary:** the file with `'use client'` at the top. It is a door: everything that file imports goes into the browser bundle.
- **RSC payload:** the server's output for Server Components. It is a compact, streamed text description of the rendered tree. It says "here is a `<ul>` with these items, and here a Client Component goes, with these props, and its JS is in this chunk". The browser uses it to build the page and to update it on client navigation, without the server code.

**Why it exists:** Before RSC, every component on a page shipped to the browser, even a table that never changes. That meant big bundles, slow hydration, and data fetching through extra API routes. Server Components keep data work next to the data and send only the result.

**Picture it:** A restaurant.

| Analogy | Real part |
|---|---|
| Kitchen | Server Components — cook with private ingredients (DB, secrets) |
| The plated dish | RSC payload — only the result leaves the kitchen |
| Waiter at your table | Client Component — reacts to you (clicks, state) |
| Kitchen door | `'use client'` boundary |
| Order slip pinned to the plate | Props passed to a Client Component (must be serialisable) |

```mermaid
flowchart TD
  L["layout.jsx - server"] --> P["page.jsx - server, reads DB"]
  P --> T["LoanTable - server, zero JS"]
  P --> C["Collapsible - use client boundary"]
  C --> K["children slot - server output passed in"]
  P --> F["FilterBar - use client leaf"]
  F --> I["Imports of FilterBar - also client JS"]
```

*What to notice:* the boundary is per file and flows *down the imports*; a server tree can still sit inside a client wrapper through `children`.

```mermaid
sequenceDiagram
  participant B as Browser
  participant N as Next.js server
  participant DB as Database
  B->>N: 1. GET /loans
  N->>DB: 2. Server Component queries loans
  DB-->>N: 3. 20 rows
  N->>N: 4. Render server tree to RSC payload
  N->>N: 5. Pre-render client parts to HTML
  N-->>B: 6. HTML plus RSC payload plus client chunk list
  B->>B: 7. Load only client chunks, hydrate Collapsible
```

1–3. Data is read where it lives — no public API route needed. 4. Server output becomes the RSC payload. 5. Client Components are also turned into HTML for a fast first paint. 6. The browser gets HTML (to see) plus payload (to rebuild the tree). 7. Only client chunks download and hydrate.

**What an RSC payload looks like (simplified, not the exact wire format):**

```text
1: client-ref  Collapsible  -> chunk "app/loans/Collapsible-4f2a.js"
0: ["main", {}, [
     ["$1", { "title": "My loans" }, [            <- client component + props
        ["table", {}, "...20 rendered rows..."]   <- server output as children
     ]]
   ]]
```

**Server or Client component? (rules)**
- Needs `useState`, `useEffect`, `onClick`, `window`, `localStorage` → **Client**.
- Reads DB, file system, secret keys, or a large library (markdown parser, date-fns locales) only to render → **Server**.
- Pure display of data → **Server** (default).
- Props crossing the boundary must be serialisable: strings, numbers, plain objects, arrays, Dates, JSX. **Not** functions (except Server Actions) or class instances.

**Worked example:** A loan dashboard page with a 20-row table (uses a 60 KB date/number formatting library) and a collapse button.
- All-client version: table + library + button ship → ~90 KB extra JS, all hydrated.
- Split version: table and library stay on the server; only `Collapsible` (~2 KB) ships. ~88 KB less JS to download, parse and hydrate on a budget phone.

**Code walkthrough:**

```jsx
// app/loans/page.jsx — Server Component (no 'use client')
import { db } from '@/lib/db';          // lib/db.js starts with import 'server-only'
import Collapsible from './Collapsible';

export default async function LoansPage() {
  const loans = await db.loan.findMany({ take: 20 });  // runs on the server only
  return (
    <Collapsible title="My loans">
      <LoanTable loans={loans} />
    </Collapsible>
  );
}

function LoanTable({ loans }) {
  return <table><tbody>{loans.map((l) => (
    <tr key={l.id}><td>{l.type}</td><td>₹{l.outstanding}</td></tr>
  ))}</tbody></table>;
}

// app/loans/Collapsible.jsx
'use client';
import { useState } from 'react';
export default function Collapsible({ title, children }) {
  const [open, setOpen] = useState(true);
  return (
    <section>
      <button onClick={() => setOpen(!open)}>{title}</button>
      {open && children}
    </section>
  );
}
```

**What this code does, line by line:**
1. `page.jsx` has no directive, so it is a Server Component and may be `async`.
2. `lib/db.js` imports `'server-only'`: if any client file imports it by mistake, the build fails instead of leaking DB code.
3. `db.loan.findMany` runs on the server — no API route, no secret in the browser.
4. `<Collapsible>` is the client boundary. Its `title` prop is a string — serialisable.
5. `<LoanTable>` is rendered on the server and passed in as `children`. The Client Component receives its *output*, not its code.
6. `Collapsible.jsx` holds the state and the click handler — the only JS that ships.

**Real use cases:**
- *Loan/insurance dashboard:* data tables as Server Components; filters, tooltips and charts as client leaves.
- *Content/docs site:* markdown rendering with a heavy parser on the server; only search box and theme toggle are client.

**From my projects:** On a Next.js platform like the TELUS translation app, pushing `'use client'` down to interactive widgets (language picker, editor) is how I'd cut JS on text-heavy pages.

**Product & business lens:**
- *Feature:* a bank KYC/loan status page opened on low-end Android phones in tier-2 cities.
- *Metric:* less JS → faster INP (Interaction to Next Paint) and LCP → fewer drop-offs in the loan funnel.
- *Cost of getting it wrong:* a secret in client code is a security incident; `'use client'` on the root layout silently turns the whole app back into a big SPA.

**Where it breaks:**
- *`'use client'` placed too high* (layout or page) → everything below ships. Detect: bundle analyser, First Load JS in `next build`. Fix: move it to leaf files.
- *Passing a function prop to a Client Component* → error "Functions cannot be passed directly to Client Components". Fix: define the handler inside the Client Component or pass a Server Action.
- *Importing a server module into a client file* → secrets or DB driver in the bundle, or a build error. Fix: `import 'server-only'` in server modules.

> **Spot the bug:** (a secret in a client component)

```jsx
'use client';
const KEY = process.env.NEXT_PUBLIC_PARTNER_KEY;
export default function Offers() {
  const [offers, setOffers] = useState([]);
  useEffect(() => {
    fetch(OFFERS_URL, { headers: { 'x-api-key': KEY } })
      .then((r) => r.json()).then(setOffers);
  }, []);
  return <ul>{offers.map((o) => <li key={o.id}>{o.title}</li>)}</ul>;
}
```

> **Answers:** `NEXT_PUBLIC_` vars are inlined into the client bundle — anyone can read the key in DevTools. Fix: fetch in a Server Component (or Server Action) with a server-only `PARTNER_KEY`, and add `import 'server-only'` to that module.

**What this code does, line by line:** (1) marks the file as client code; (2) inlines the key into the JS bundle at build time; (3–8) fetches offers from the browser after mount, sending the key in a header anyone can copy; (9) renders the list. The fix moves lines 2 and 6–7 into a Server Component.

> **Quick check — Server or Client component?**
> 1. A "Download statement" button that calls `window.print()`. A product description read from the CMS (content management system). A search box with typeahead.
> 2. True or false: a Client Component can `import` a Server Component — why?
> 3. A page has a big table and one small filter dropdown. Where does `'use client'` go?

> **Answers:** 1. Client (browser API) · Server (display only) · Client (state + events). 2. False — the import would turn it into client code; pass the Server Component in as `children` instead. 3. Only on the filter (the leaf), not on the page.

> **Explain it back:** `'use client'` marks a ___; every file it ___ becomes browser JS. The server sends Server Component results as the ___.

> **Answers:** client boundary · imports · RSC payload.

## C3. Hydration and hydration mismatches
`★★★ Must-know`

> **Think first:** The page is fully visible after 0.5 s, but the "Pay" button does nothing until 2 s. What is the browser doing in between?

> **30-second version:** Hydration = React taking server-made HTML and attaching event handlers and state to it, without rebuilding the DOM. React re-runs your components in the browser and expects the *same* output. If the first client render differs (time, random id, `window`, locale), you get a hydration mismatch.

**What it is:** Server HTML is a picture of the page — you can see it but not use it. Hydration is the step where React, in the browser, walks that existing HTML, matches it with its own render, and wires up `onClick`, state and effects. After hydration the page is interactive.

**Why it exists:** Without SSR, the user stares at a blank screen until all JS runs (CSR). With SSR but no hydration, the page would look right but no button would work. Hydration gives both: fast first paint from server HTML, then full interactivity.

**Picture it:** A new flat with all furniture already placed (server HTML). The electrician (React) comes later, checks each switch matches the wiring plan, and connects the power (event handlers).

| Analogy | Real part |
|---|---|
| Furnished flat, power off | Server HTML visible, not clickable |
| Wiring plan | The component tree React renders in the browser |
| Electrician checks each switch | React compares DOM with its render |
| Switch where the plan says lamp | Hydration mismatch |
| Power on | Page interactive |

```mermaid
flowchart LR
  S["Server render - HTML string"] --> H["Browser paints HTML - visible"]
  J["Client JS bundle"] --> R["React render in browser"]
  H --> C["Compare DOM with render"]
  R --> C
  C -->|"same"| OK["Attach handlers - interactive"]
  C -->|"different"| E["Mismatch - error, client re-render"]
```

*What to notice:* hydration needs two inputs — server HTML and client JS — and both must describe the same UI.

```mermaid
sequenceDiagram
  participant U as User
  participant B as Browser
  participant N as Next.js server
  participant C as CDN for JS
  U->>B: 1. Opens /pay
  B->>N: 2. GET /pay
  N-->>B: 3. Full HTML, painted at once
  B->>C: 4. Download React and page chunks
  C-->>B: 5. JS arrives and is parsed
  B->>B: 6. hydrateRoot walks DOM, attaches handlers
  U->>B: 7. Taps Pay, now it works
```

1–3. The user sees the page fast. 4–5. JS downloads in the background (this is the gap). 6. React hydrates; mismatches are found here. 7. Only now do clicks run your handlers.

**Watch it move (example numbers, mid-range phone):**

| Time | Screen | Handlers attached? | User taps "Pay" |
|---|---|---|---|
| 0–500 ms | Blank → HTML painted at 500 | No | Nothing happens |
| 500–1,700 ms | Full page visible | No (JS downloading) | Nothing; React 18+ may replay the click later |
| 1,700–2,000 ms | Same | Hydrating | Queued for the boundary being hydrated |
| 2,000 ms+ | Same | Yes | Handler runs |

The 500–2,000 ms gap is the "looks ready, is not ready" window. Less client JS (C2) shrinks it. React 18+ *selective hydration* hydrates each `<Suspense>` boundary separately and does the one the user clicked first.

**Worked example — the IST/UTC mismatch:** The Next.js server runs in UTC. A user in Mumbai opens the page at 10:00 AM IST.
1. Server renders `new Date().getHours()` → `4` (04:30 UTC) → "Good morning, it is 4:30".
2. Browser renders the same component → `10` → "Good morning, it is 10:00".
3. React compares text: "4:30" vs "10:00" → hydration error. React throws away that part and re-renders it on the client — extra work and a visible flicker.

Common causes: `Date.now()`/`new Date()`, `Math.random()` for ids, `typeof window !== 'undefined'` branches, `localStorage`, `toLocaleString()` without a fixed locale/time zone, invalid HTML nesting (`<div>` inside `<p>`), browser extensions that edit the DOM.

> **Spot the bug:**

```jsx
'use client';
export default function Greeting({ name }) {
  const hour = new Date().getHours();
  const label = hour < 12 ? 'Good morning' : 'Good evening';
  const id = `greet-${Math.random()}`;
  const theme = typeof window !== 'undefined' ? localStorage.getItem('theme') : 'light';
  return <h1 id={id} className={theme}>{label}, {name}</h1>;
}
```

> **Answers:** Three mismatches. (1) `getHours()` gives the server's UTC hour vs the user's IST hour — the label can differ (5 PM IST is 11:30 UTC). (2) `Math.random()` gives a different `id` on server and client — use `useId()`. (3) On the server `theme` is `'light'`, in the browser it is the saved value — read `localStorage` in `useEffect` after hydration.

**Code walkthrough (the fix):**

```jsx
'use client';
import { useEffect, useId, useState } from 'react';

const fmt = new Intl.DateTimeFormat('en-IN', {
  hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata',
});

export default function LastUpdated({ iso }) {
  const id = useId();                              // same id on server and client
  const stamp = fmt.format(new Date(iso));         // fixed zone: same text both sides
  const [theme, setTheme] = useState('light');     // safe default for first render
  useEffect(() => {
    setTheme(localStorage.getItem('theme') ?? 'light'); // browser-only, after hydrate
  }, []);
  return <p id={id} className={theme}>Rates updated at {stamp} IST</p>;
}
```

**What this code does, line by line:**
1. `useId()` produces a stable id that matches between server and client renders — the fix for `Math.random()` ids.
2. The formatter pins locale `en-IN` and time zone `Asia/Kolkata`, so a UTC server and an IST browser print the same text.
3. `iso` comes from props (the server's data), not from "now", so both renders use the same instant.
4. `useState('light')` gives the server and the first client render the same value.
5. `useEffect` runs only in the browser, after hydration, so reading `localStorage` there cannot cause a mismatch. The theme then updates in a normal re-render.

Other fixes: `suppressHydrationWarning` on one element whose text must differ (a live clock) — use rarely; `next/dynamic` with `ssr: false` (inside a Client Component) for widgets that cannot render on the server, like a chart that needs `window`.

**Real use cases:**
- *Trading/fintech dashboards:* "last updated" timestamps and market-open banners are the classic mismatch — fix with a fixed time zone.
- *E-commerce:* "items in cart" read from `localStorage` during render breaks hydration — read it in an effect or keep the cart server-side.

**Product & business lens:**
- *Feature:* a UPI-style "Pay now" screen — users tap the button the moment they see it.
- *Metric:* INP and checkout conversion; a long hydration gap means "dead clicks" and rage taps.
- *Cost of getting it wrong:* mismatches cause flicker and re-renders; in the worst case a button shows the wrong state (e.g. "Logged out" flashes for a logged-in user).

**Where it breaks:**
- *Big client bundle* → long dead-click window. Detect: Lighthouse TBT (Total Blocking Time), INP field data. Fix: smaller client boundaries (C2), code-split widgets.
- *Mismatch from time/locale/random* → console "Hydration failed" / "Text content did not match". Fix: as above.
- *Browser extension edits the DOM* (translators, password managers) → false mismatch errors in Sentry. Fix: filter by user agent/extension noise; `suppressHydrationWarning` on `<html>`/`<body>` only if needed.

> **Quick check:**
> 1. What does hydration attach to the server HTML?
> 2. True or false: `typeof window !== 'undefined'` inside render is a safe way to read `localStorage` — why?
> 3. A "last updated" time differs by 5.5 hours between server and browser. Fix?

> **Answers:** 1. Event handlers, state and effects (React's tree) — without rebuilding the DOM. 2. False — the server and first client render then produce different output; read it in `useEffect`. 3. Format with a fixed `timeZone: 'Asia/Kolkata'` (or render it only on the client).

> **Explain it back:** Hydration makes server ___ interactive. A mismatch happens when the first ___ render differs from the ___ render.

> **Answers:** HTML · client · server.

## C4. Caching layers and Server Actions — the read path and the write path
`★★★ Must-know`

> **Think first:** A user updates their profile name, goes back, and still sees the old name. Which piece of the app is "remembering" it?

> **30-second version:** Next.js can remember data at four layers: Router Cache (browser), Full Route Cache (built pages), Request Memoization (one render), Data Cache (fetch results across users). Stale data = a layer not cleared after a write. Writes go through Server Actions, which must auth, validate, write, then revalidate.

**What it is:**
- **Router Cache** (browser memory): RSC payloads of routes you visited or prefetched, for instant back/forward.
- **Full Route Cache** (server): the HTML + RSC payload of *static* routes, made at build or on revalidation.
- **Request Memoization** (server, one render only): the same `fetch` URL called twice in one render goes to the network once.
- **Data Cache** (server, across requests, users and deploys): stored `fetch` results, kept until their `revalidate` time or until a tag/path is revalidated.
- **Server Action:** an async server function marked `'use server'`, called from a form or button. Under the hood it is a POST endpoint.

**Why it exists:** Caching makes pages fast and cheap — 1 lakh visits can share one FX API call. But caching the wrong thing shows one user's data to another, or old data after a save. So you must know which layer holds what, and who clears it.

**Picture it:** A railway enquiry system.

| Analogy | Real part |
|---|---|
| Timetable you photographed on your phone | Router Cache — your browser's copy |
| Printed timetable on the station wall | Full Route Cache — built page |
| Clerk remembers your question for this one conversation | Request Memoization |
| Enquiry office register, updated hourly | Data Cache |
| Live seat availability — always ask | `no-store` / dynamic data |
| Station master's notice "timetable changed" | `revalidateTag` / `revalidatePath` |

```mermaid
flowchart TD
  subgraph BR["Browser"]
    RC["1. Router Cache - visited route payloads"]
  end
  subgraph SV["Next.js server"]
    FR["2. Full Route Cache - static HTML and payload"]
    RM["3. Request Memoization - same fetch in one render"]
    DC["4. Data Cache - fetch results across users"]
  end
  SRC["Data source - DB or API"]
  RC --> FR --> RM --> DC --> SRC
```

*What to notice:* a request stops at the first layer that has an answer; only a miss at every layer reaches your DB.

```mermaid
sequenceDiagram
  participant B as Browser Router Cache
  participant N as Next.js render
  participant M as Request Memo
  participant D as Data Cache
  participant A as Bank API
  B->>N: 1. Priya opens /rates, not in her cache, dynamic route
  N->>M: 2. FxTable fetches /fx
  M->>D: 3. First call in this render, check Data Cache
  D-->>M: 4. HIT, stored 20 min ago, revalidate 3600
  N->>M: 5. Header also fetches /fx, memo HIT, no network
  N->>A: 6. MyAccounts fetch with no-store goes to the API
  N-->>B: 7. Stream HTML and payload, saved in Router Cache
```

1. Not in her Router Cache; the route reads cookies, so the Full Route Cache is skipped. 2–4. FX comes from the Data Cache — no API call. 5. A second `/fx` fetch in the same render is deduped. 6. Per-user data always goes to the API. 7. The browser keeps the payload for back/forward.

**Watch it move — which layer answers?** (FX fetch has `revalidate: 3600, tags: ['fx-rates']`)

| Event | Router | Full Route | Data Cache | Result |
|---|---|---|---|---|
| 10:00 build, `/about` is static | — | stored | — | `/about` served without rendering |
| 10:05 Priya opens `/rates` | miss | skip (dynamic) | FX miss → API | FX stored till 11:05 |
| 10:25 Ravi opens `/rates` | miss | skip | FX **hit** | no FX API call |
| 10:30 admin saves USD/INR 83.40, action calls `revalidateTag('fx-rates')` | admin's refreshed | — | FX entry dropped | next read fetches fresh |
| 10:31 Ravi presses back, then reloads | back = old copy; reload = fresh | skip | miss → API | 83.40 shown after reload |

**The write path — a Server Action:**

```mermaid
sequenceDiagram
  participant U as Admin browser
  participant A as Server Action
  participant DB as Database
  participant C as Data Cache
  U->>A: 1. POST form, Origin checked against Host
  A->>A: 2. Check session and role
  A->>A: 3. Validate input with zod
  A->>DB: 4. Write new rate
  A->>C: 5. revalidateTag fx-rates
  A-->>U: 6. Fresh RSC payload, UI updates
```

**Worked example (numbers):** FX page gets 1,00,000 visits an hour. With `revalidate: 3600` the FX API gets about 1 call an hour instead of 1 lakh. If the admin changes a rate at 10:30 *without* revalidating, users see the old rate until 11:05 — 35 minutes of wrong prices. With `revalidateTag` in the action, the next request after 10:30 gets fresh data.

**Code walkthrough:**

```js
// lib/rates.js — shared read
export async function getFxRates() {
  const res = await fetch(`${process.env.BANK_API_URL}/fx`, {
    next: { revalidate: 3600, tags: ['fx-rates'] },  // Data Cache, 1 hour, tagged
  });
  return res.json();
}

// app/admin/rates/actions.js — write
'use server';
import { revalidateTag } from 'next/cache';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth';
import { saveRate } from '@/lib/rates-db';

const Rate = z.object({ pair: z.string().min(7), rate: z.coerce.number().positive() });

export async function updateRate(prevState, formData) {
  const admin = await requireAdmin();                      // 1. auth on every call
  const parsed = Rate.safeParse(Object.fromEntries(formData)); // 2. validate
  if (!parsed.success) return { error: 'Invalid rate' };
  await saveRate(parsed.data, admin.id);                   // 3. write + audit user
  revalidateTag('fx-rates');                               // 4. drop cached FX
  return { error: null };
}
```

**What this code does, line by line:**
1. `getFxRates` stores the FX response in the Data Cache for an hour and labels it `fx-rates`, so a write can clear exactly this data.
2. `'use server'` turns every export of `actions.js` into a Server Action — a POST endpoint Next.js creates for you.
3. `requireAdmin()` re-checks the session and role. A hidden button is not security; anyone can POST to the action.
4. `safeParse` validates untrusted form data; `z.coerce.number()` turns the string `"83.40"` into `83.4`.
5. `saveRate` writes and records who changed it (useful in a bank audit).
6. `revalidateTag('fx-rates')` drops the cached FX entry; pages that used it render fresh on the next request. *(As of Dec 2026, Next.js 16 asks for a second argument here — see Q21.)*
7. The return value feeds `useActionState` on the form to show errors.

> **Predict the output:** USD/INR is 83.10 when this is first rendered. An admin changes it to 83.40 directly in the DB. A user reloads. What shows?

```jsx
// app/rates/page.jsx (Server Component)
export default async function Page() {
  const res = await fetch(FX_URL, { cache: 'force-cache', next: { tags: ['fx'] } });
  const fx = await res.json();
  return <p>USD/INR {fx.usdInr}</p>;
}
```

> **Answers:** Still 83.10 — `force-cache` keeps the result in the Data Cache. It changes only after `revalidateTag('fx')` (or `revalidatePath('/rates')`) runs, e.g. in the admin's Server Action.

**What this code does, line by line:** (1–2) a Server Component page; (3) `force-cache` says "store this fetch result and reuse it", tagged `fx`; (4) parse JSON; (5) render the rate. Nothing in this file ever clears the cache — that is the bug.

**Version note *(as of Dec 2026)*:** Next.js 14 cached `fetch` by default. Next.js 15 flipped it: `fetch`, GET route handlers and client navigations are *not* cached unless you opt in (`force-cache`, `revalidate`), and `cookies()`, `headers()`, `params` became async. Next.js 16 adds an opt-in "Cache Components" model with `'use cache'`. API details: Q21 (HTML edition).

**Real use cases:**
- *Bank:* public FX/FD rates cached hourly with a tag; account balance never cached.
- *E-commerce:* product data cached with tag `product-123`; the stock-update webhook calls `revalidateTag('product-123')`.

**From my projects:** For the TELUS translation platform, language lists are perfect cache candidates; a user's own translations are not.

**Product & business lens:**
- *Feature:* "Edit profile" in a bank app, or price edits in a seller panel.
- *Metric:* lower API/DB cost per lakh visits; fewer "I updated it but it still shows old" tickets.
- *Cost of getting it wrong:* per-user data in a shared cache is a data leak (a reportable incident in BFSI); missing revalidation means wrong prices on a sale day.

**Where it breaks:**
- *Stale after save* → no revalidation in the action. Fix: `revalidateTag`/`revalidatePath` in the action; `router.refresh()` for the current route on the client.
- *User A sees user B's data* → per-user fetch cached (`force-cache` with auth header, or cached function). Fix: never cache per-user data; keep it `no-store`/dynamic.
- *Works in dev, stale in prod* → dev mode does not cache like production. Fix: test with `next build && next start`.

> **Real interview moment:** GCC loops love "the user updated their profile but still sees the old name — why?". The follow-up is usually "which cache, and what changed in Next.js 15?" — name the layer, then the fix.

> **Quick check:**
> 1. Name the four Next.js cache layers.
> 2. True or false: a Server Action is private because only your form calls it — why?
> 3. The FX rates are public; the account balance is per user. Which one do you cache?

> **Answers:** 1. Router Cache, Full Route Cache, Request Memoization, Data Cache. 2. False — it is a public POST endpoint; check auth and validate (Zod) inside it. 3. Only the FX rates; never cache per-user data.

> **Explain it back:** After a write, a Server Action must ___, ___, write, and then ___ the cached tag so the next read is fresh.

> **Answers:** authenticate · validate · revalidate.

## C5. Micro-frontends and Module Federation
`★★★ Must-know`

> **Think first:** Payments, cards and loans teams all wait for one release train every two weeks. Is that a code problem or a team problem?

> **30-second version:** Micro-frontends (MFE) split one web app into smaller apps owned by different teams, stitched together at runtime by a *shell*. Module Federation lets one build load code from another build at runtime. It solves an *org* problem (independent releases), not a speed problem — and every remote must sit behind an error boundary.

**What it is:**
- **Shell (host):** the app the user opens. It owns login, navigation, layout and error handling.
- **Remote:** a separately built and deployed app that *exposes* modules (e.g. `payments/App`).
- **`remoteEntry.js`:** a small manifest file each remote publishes. It tells the shell which modules exist and where their chunks are.
- **Shared scope:** the list of libraries (React, react-dom, design system) that shell and remotes agree to load only once.

**Why it exists:** With 4–6 teams on one SPA (single-page app), every release waits for everyone, and one team's bug blocks all. MFEs give each team its own repo, pipeline and deploy. Without independent deploys, the cards team cannot ship a Tuesday fix without retesting payments.

**Picture it:** A mall.

| Analogy | Real part |
|---|---|
| Mall building, security, signboards | Shell — auth, nav, layout |
| Each shop with its own staff and timings | Remote — own repo, CI/CD, release |
| Shop's board at the entrance listing what it sells | `remoteEntry.js` |
| One shared power supply | Shared singleton React |
| Shop shutter down, rest of mall open | Error boundary + fallback card |

```mermaid
flowchart TD
  subgraph SH["Shell app - auth, nav, layout, error boundaries"]
    SS["Shared scope - react, react-dom singletons"]
  end
  P["Payments remote - remoteEntry.js on CDN"]
  A["Accounts remote - remoteEntry.js on CDN"]
  AD["Admin remote - remoteEntry.js on CDN"]
  DS["Design system - versioned package"]
  SH -->|"loads at runtime"| P
  SH -->|"loads at runtime"| A
  SH -->|"loads at runtime"| AD
  DS -.-> P
  DS -.-> A
```

*What to notice:* each remote is deployed on its own; they meet only at runtime, through the shell and the shared scope.

```mermaid
sequenceDiagram
  participant U as User
  participant S as Shell
  participant C as Payments CDN
  participant R as Payments remote
  U->>S: 1. Opens /payments
  S->>C: 2. Load payments remoteEntry.js
  C-->>S: 3. Manifest - exposed modules and shared deps
  S->>S: 4. Share scope - agree on one React 19
  S->>C: 5. Fetch the payments App chunk
  C-->>S: 6. Chunk arrives
  S->>R: 7. Render inside error boundary and Suspense
  R-->>U: 8. Payments screen, or a fallback card on failure
```

1. Route needs payments. 2–3. The shell downloads only the small manifest. 4. Shell and remote negotiate shared libraries: if versions fit `requiredVersion`, the remote uses the shell's React. 5–6. The real code chunk loads lazily. 7–8. It renders inside an error boundary, so a failure shows a card, not a blank page.

**Watch it move — the payments CDN goes down:**

| Step | Shell | Payments slot | Accounts slot |
|---|---|---|---|
| t = 0 | Nav and layout rendered | Suspense: "Loading payments…" | Rendered |
| t = 0–5 s | Interactive | `remoteEntry.js` request hangs | Interactive |
| t = 5 s | Timeout rejects the import | Error boundary catches | Unaffected |
| t = 5 s+ | Logs the error to monitoring | "Payments is unavailable. Retry" | Unaffected |

**Worked example:** A shell and 3 remotes each bundling their own React would ship about 4 × ~45 KB (gzipped react + react-dom, approx.) ≈ 180 KB. As shared singletons: ~45 KB once. Worse than size: two React copies mean two hook dispatchers → "Invalid hook call" errors.

**Code walkthrough — the shell config:**

```js
// shell/webpack.config.js (or rspack.config.js)
const { ModuleFederationPlugin } = require('webpack').container;

new ModuleFederationPlugin({
  name: 'shell',
  remotes: {
    payments: 'payments@https://cdn.example.com/payments/remoteEntry.js',
  },
  shared: {
    react: { singleton: true, requiredVersion: '^19.0.0' },
    'react-dom': { singleton: true, requiredVersion: '^19.0.0' },
  },
});
```

**What this code does, line by line:**
1. `name: 'shell'` registers this build in the federation.
2. `remotes.payments` maps the import name `payments/...` to the remote's manifest URL. `import('payments/App')` now loads code at runtime.
3. `shared.react` with `singleton: true` forces one copy of React for everyone. `requiredVersion` says which versions are acceptable; a mismatch gives a warning, or an error with `strictVersion`.
4. `react-dom` must be a singleton too — it holds the renderer that React hooks talk to.

**Code walkthrough — the remote error boundary (this chapter is its home):**

```jsx
// shell/src/PaymentsSlot.jsx
import { Component, lazy, Suspense } from 'react';
import { monitor } from './monitor';

const withTimeout = (promise, ms) => Promise.race([promise, new Promise((_, reject) =>
  setTimeout(() => reject(new Error(`remote timed out after ${ms} ms`)), ms))]);

const Payments = lazy(() => withTimeout(import('payments/App'), 5000));

class RemoteBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error) { monitor.capture({ remote: this.props.name, error }); }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

export function PaymentsSlot() {
  return (
    <RemoteBoundary name="payments" fallback={<p>Payments is unavailable. Retry</p>}>
      <Suspense fallback={<p>Loading payments…</p>}>
        <Payments />
      </Suspense>
    </RemoteBoundary>
  );
}
```

**What this code does, line by line:**
1. `withTimeout` races the remote import against a 5-second timer. A hanging CDN becomes a clear error instead of an endless spinner.
2. `lazy(() => …)` loads the remote only when this slot first renders.
3. `RemoteBoundary` is a class because error boundaries still need `getDerivedStateFromError`. It switches to the fallback on any render or load error.
4. `componentDidCatch` sends the remote name and error to monitoring, so you can alert per remote.
5. `Suspense` shows "Loading…" while the chunk downloads; the boundary *outside* it catches the failure.
6. Each remote gets its own boundary, so a broken payments remote never blanks accounts or the shell.

Trap: `lazy` remembers a rejected import. A "Retry" button must remount the slot with a new `lazy()` (e.g. change a `key`) or reload.

**Next.js note *(as of Dec 2026 — re-check before quoting)*:** Module Federation has no official Next.js App Router support; community plugins mainly targeted the Pages Router. The option Next.js documents is **Multi-Zones**: separate Next.js apps under one domain, split by path (`/payments/*`, `/loans/*`).

**Real use cases:**
- *Digital-banking portal:* payments, cards and loans teams release on different days into one shell.
- *SaaS admin console:* billing, users and reports built by different squads, loaded into one navigation.

**From my projects:** I built the Fuel-ix shared UI design system at TELUS. A versioned design system is what keeps separately deployed remotes looking like one product.

**Product & business lens:**
- *Feature:* a bank super-app (accounts, UPI payments, cards, loans) where each business line wants its own release cadence.
- *Metric:* lead time for changes and deploy frequency per team; fewer release-train delays.
- *Cost of getting it wrong:* MFEs for one small team add CDN hops, version drift and harder E2E testing for no gain.

**Where it breaks:**
- *Two React copies* → "Invalid hook call". Detect: React DevTools shows two renderers; bundle has two `react-dom`. Fix: `singleton: true` for `react` and `react-dom`.
- *Remote down or slow* → blank page if no boundary. Fix: boundary + Suspense + timeout per remote; synthetic checks on each `remoteEntry.js`.
- *Remote deploys a breaking change* → shell crashes. Fix: versioned remote URLs or a manifest with rollback, contract tests in CI (C6).

> **Fun fact:** The term "micro frontends" first appeared in the ThoughtWorks Technology Radar in November 2016.

> **Spot the bug:**

```jsx
const Payments = lazy(() => import('payments/App'));
export function App() {
  return <Layout><Suspense fallback={<Spinner />}><Payments /></Suspense></Layout>;
}
```

> **Answers:** No error boundary and no timeout. If the payments CDN fails, the import rejects, the error goes up to the root and the whole shell unmounts (blank page). If it hangs, the spinner never ends. Wrap it as in `PaymentsSlot` above.

**What this code does, line by line:** (1) lazily imports the remote module; (2–4) renders it inside `Suspense` in the layout. `Suspense` handles *waiting*, not *failing* — that is why the boundary is needed.

> **Quick check:**
> 1. Which two packages must be `singleton: true` in Module Federation?
> 2. True or false: MFEs are mainly a way to make the app faster — why?
> 3. The payments remote's CDN is down. What should the user see?

> **Answers:** 1. `react` and `react-dom`. 2. False — they solve team independence; bundles can even grow. 3. A fallback card — error boundary + `Suspense` + timeout per remote; the rest of the shell works.

> **Explain it back:** The shell reads each remote's ___ at runtime; React must be a ___; each remote sits inside its own ___.

> **Answers:** `remoteEntry.js` · shared singleton · error boundary (with Suspense and a timeout).

> **Draw from memory:** The micro-frontend shell. Must show: shell (auth, nav, layout, error boundaries), three remotes with `remoteEntry.js` on a CDN, shared scope with React singletons, versioned design system, and the fallback path when one remote fails. Check against the two diagrams in C5.

## C6. Avoiding a distributed monolith
`★★★ Must-know`

> **Think first:** The cards team's small fix forces payments and loans to redeploy too. What did the teams share that they should not have?

> **30-second version:** A distributed monolith is MFEs that *look* separate but must deploy together — the worst of both worlds. Keep remotes independent: talk through the URL, small typed events or shell props; share only a versioned design system and React; give each remote its own pipeline, contract tests and rollback.

**What it is:** Coupling that forces lockstep deploys: a shared Redux store, cross-remote imports, a shared "utils" package changed weekly, or one big E2E suite that gates all releases.

**Why it exists (why teams fall into it):** It is the easy path. Sharing a store feels quicker than designing contracts. But if one team's change forces three other teams to redeploy, you paid the MFE cost and got no independence.

**Picture it:** Separate shops that share one cash counter.

| Analogy | Real part |
|---|---|
| Shared cash counter | Shared Redux store across remotes |
| Counter down, whole mall stops | One store change breaks every remote |
| Each shop has its own counter | Each remote owns its state |
| Mall announcement system | Typed `CustomEvent`s |
| Shop address | URL state (`/payments?payee=42`) |

```mermaid
flowchart TD
  A["Shared store across remotes"] --> X["Distributed monolith"]
  B["Lockstep deploys, cross-remote imports"] --> X
  C["URL state, typed events, shell props"] --> Y["Independent MFEs"]
  D["Contract tests, versioned design system"] --> Y
```

*What to notice:* the left side couples *deploys*; the right side couples only *contracts*.

```mermaid
sequenceDiagram
  participant P as Payments remote
  participant W as window event bus
  participant A as Accounts remote
  participant API as Accounts API
  P->>P: 1. Transfer of 5000 rupees succeeds
  P->>W: 2. dispatch payments done v1 with accountId
  W-->>A: 3. Listener receives the event
  A->>API: 4. Refetch balance for accountId
  API-->>A: 5. New balance
  A->>A: 6. Re-render balance card
```

1–2. Payments announces a fact, not a command. 3. Accounts listens — no import of payments code. 4–6. Accounts owns its own data and refreshes it.

**Worked example — count the deploys:** A change to the shared store's `user` shape.
- Shared-store design: shell + 3 remotes must rebuild and release together → 4 deploys, one release window, one rollback for all.
- Contract design: shell adds a new field to the props it passes (backward compatible) → 1 deploy; remotes adopt it when they want.

**Code walkthrough:**

```js
// packages/contracts/payments-events.js (versioned npm package)
export const PAYMENT_DONE = 'payments:done:v1';

export function emitPaymentDone(detail) {          // detail: { txnId, accountId }
  window.dispatchEvent(new CustomEvent(PAYMENT_DONE, { detail }));
}

export function onPaymentDone(handler) {
  const listener = (e) => handler(e.detail);
  window.addEventListener(PAYMENT_DONE, listener);
  return () => window.removeEventListener(PAYMENT_DONE, listener);
}

// accounts remote — inside a component
useEffect(() => onPaymentDone(({ accountId }) => refetchBalance(accountId)), []);
```

**What this code does, line by line:**
1. The event name carries a version (`v1`). A breaking change becomes `v2`, and both can run side by side during migration.
2. `emitPaymentDone` wraps `CustomEvent` so every team sends the same shape.
3. `onPaymentDone` returns an unsubscribe function — the shape `useEffect` cleanup expects.
4. In accounts, `useEffect` subscribes on mount and unsubscribes on unmount, so no listener leaks when the remote is removed.
5. Only this tiny contract package is shared — not code, not state.

Other rules: pass only auth token getter, tenant id and locale from the shell; isolate CSS with CSS Modules, prefixes or `@layer`; theme with CSS variables (design tokens).

**Real use cases:**
- *Bank:* the cards team ships a fix on Tuesday without touching payments or loans.
- *E-commerce:* checkout emits `order:placed:v1`; the header's cart badge and the recommendations remote both listen.

**From my projects:** The Fuel-ix (TELUS) design system rule applies here: version it so each app upgrades on its own schedule — that keeps MFEs independent.

**Product & business lens:**
- *Feature:* separate business lines (cards, loans) owning their screens end to end.
- *Metric:* deploys per team per week; % of releases that needed another team.
- *Cost of getting it wrong:* the org pays MFE complexity *and* keeps the release train.

**Where it breaks:**
- *Shared store creep* → every remote reads `store.user`. Detect: count cross-team PRs per release. Fix: shell props + events.
- *CSS clash* (`.card` in two remotes) → broken layouts after an unrelated deploy. Fix: CSS Modules/prefixes, `@layer`, tokens.
- *Silent contract break* → event payload renamed. Fix: versioned event names, consumer contract tests in CI.

> **Real interview moment:** Bank and service-company architect rounds often flip it: "when would you NOT use micro-frontends?". Strong answer: a small team, one release train, or no clear domain split.

> **Quick check:**
> 1. Name two safe ways for remotes to talk to each other.
> 2. True or false: a shared Redux store across remotes is fine if it is typed — why?
> 3. Two remotes both style `.card` and clash. Give one fix.

> **Answers:** 1. URL state, typed `CustomEvent`s (or props from the shell). 2. False — types do not remove the deploy coupling; it is still a distributed monolith. 3. CSS Modules or prefixes, `@layer`, tokens as CSS variables.

> **Explain it back:** If one team's change forces others to ___, the boundaries are wrong. Remotes share ___, not state.

> **Answers:** redeploy · contracts (URL, events, a versioned design system).

## C7. How a request travels in Next.js: routing, middleware, route handlers and auth
`★★★ Must-know`

> **Think first:** Your middleware redirects logged-out users from `/accounts`. A logged-out user calls `/api/accounts` with curl. What happens?

> **30-second version:** Folders under `app/` become URLs; `page.jsx` renders a page, `route.js` answers an API call. Middleware runs *before* every matched request — good for cookie checks, redirects and locale, not for full auth. Real permission checks belong next to the data (a `requireUser()` in every page, action and route handler).

**What it is:**
- **File-system routing:** `app/accounts/page.jsx` → `/accounts`. `app/products/[id]/page.jsx` → `/products/42` (dynamic segment). `layout.jsx`, `loading.jsx`, `error.jsx`, `not-found.jsx` are special files.
- **Route Handler:** `app/api/rates/route.js` exporting `GET`, `POST`… — the App Router version of Pages Router API routes (`pages/api/*.js`).
- **Middleware:** `middleware.js` at the project root; runs before the route for paths in its `matcher`. *(Renamed `proxy.js` in Next.js 16, as of Dec 2026.)*
- **Data-layer auth:** a server function that reads the session cookie, verifies it and returns the user — called wherever data is read or written.

**Why it exists:** Without middleware, every page repeats redirects and locale logic. Without data-layer checks, any route the matcher forgets is wide open.

**Picture it:** An office building.

| Analogy | Real part |
|---|---|
| Gate guard checks you have a badge | Middleware — cookie present? redirect |
| Floor directory | File-system routing |
| Each cabin's own lock and register | `requireUser()` in each page/action/handler |
| Courier counter for parcels | Route Handler (`route.js`) — non-HTML responses |

```mermaid
flowchart TD
  M["middleware.js - matcher, cookie check, redirect, locale"] --> L["app/layout.jsx"]
  L --> P["app/accounts/page.jsx - requireUser"]
  L --> D["app/products/id/page.jsx - dynamic segment"]
  M --> RH["app/api/accounts/route.js - requireUser"]
  P --> DAL["lib/auth.js - verify session"]
  RH --> DAL
  DAL --> DB["Session store or DB"]
```

*What to notice:* middleware is the first filter; `lib/auth.js` is the real lock, used by every entry point.

```mermaid
sequenceDiagram
  participant B as Browser
  participant MW as Middleware
  participant R as Page or Route Handler
  participant AU as lib auth
  participant DB as Database
  B->>MW: 1. GET /accounts with session cookie
  MW->>MW: 2. Cookie present, so pass through
  MW->>R: 3. Route the request
  R->>AU: 4. requireUser
  AU->>DB: 5. Verify session id
  DB-->>AU: 6. User 42, role customer
  R-->>B: 7. Render only user 42 data
```

1–3. Middleware does a cheap check (no DB). 4–6. The page verifies the session for real. 7. Data is scoped to that user.

**Worked example — the curl test from Think first:** matcher is `['/accounts/:path*']`.
1. `curl /accounts` without a cookie → middleware redirects to `/login` (307).
2. `curl /api/accounts` without a cookie → matcher does not include `/api`, middleware never runs.
3. If `route.js` has no `requireUser()` → 200 with data. Data leak.
4. With `requireUser()` in the handler → 401. Safe, even though middleware was skipped.

**Code walkthrough:**

```js
// middleware.js  (Next.js 16: file proxy.js, function proxy — as of Dec 2026)
import { NextResponse } from 'next/server';

export function middleware(request) {
  const session = request.cookies.get('session')?.value;
  if (!session) {
    const login = new URL('/login', request.url);
    login.searchParams.set('next', request.nextUrl.pathname);
    return NextResponse.redirect(login);
  }
  return NextResponse.next();
}

export const config = { matcher: ['/accounts/:path*', '/payees/:path*'] };

// app/api/accounts/route.js
import { getUser } from '@/lib/auth';
export async function GET() {
  const user = await getUser();                       // real check, every time
  if (!user) return Response.json({ error: 'unauthorised' }, { status: 401 });
  return Response.json(await listAccounts(user.id));  // scoped to this user
}
```

**What this code does, line by line:**
1. `request.cookies.get('session')` reads the cookie without a DB call — middleware must stay fast because it runs on every matched request.
2. No cookie → build a `/login?next=/accounts` URL and redirect, so the user comes back after login.
3. `NextResponse.next()` lets the request continue to the route.
4. `matcher` limits middleware to listed paths; anything not listed (like `/api/...` here) skips it.
5. The route handler calls `getUser()` itself and returns 401 if the session is invalid — this is the check that actually protects data.
6. `listAccounts(user.id)` scopes the query to the logged-in user, so user 42 can never read user 43's accounts by changing a parameter.

**Real use cases:**
- *Multilingual site:* middleware redirects `/` → `/hi-IN` from `Accept-Language` (locale routing before render).
- *Bank portal:* middleware bounces logged-out users early; each page and route handler checks the session and role.

**From my projects:** A 70+ language platform like the TELUS one is exactly where locale routing before render pays off.

**Product & business lens:**
- *Feature:* login-protected dashboards and A/B tests (middleware rewrites to variant pages).
- *Metric:* fewer auth incidents; faster first paint for logged-out redirects (no page render needed).
- *Cost of getting it wrong:* middleware-only auth was publicly bypassed in 2025 (Q20); in BFSI that is a breach report.

**Where it breaks:**
- *Heavy work in middleware* (DB calls) → every request slower. Fix: only cookie checks, redirects, rewrites, headers.
- *Matcher misses a path* → unprotected route. Fix: data-layer checks everywhere; tests that call each route without a cookie.
- *Auth only in layout* → a layout does not re-run on every client navigation, and route handlers ignore it. Fix: check in pages, actions and handlers.

> **Spot the bug:**

```js
// app/api/payees/[id]/route.js
export async function DELETE(request, { params }) {
  const { id } = await params;
  await db.payee.delete({ where: { id } });
  return new Response(null, { status: 204 });
}
```

> **Answers:** No session check and no ownership check. Any caller (even one skipped by the matcher) can delete any payee by id. Fix: `const user = await getUser()`, return 401 if none, then `delete({ where: { id, ownerId: user.id } })`.

**What this code does, line by line:** (1) a dynamic `DELETE` handler for `/api/payees/:id`; (2) reads the id (params is a Promise in Next 15+); (3) deletes the row with no auth; (4) returns 204 No Content.

> **Quick check:**
> 1. Which file answers `GET /api/rates` in the App Router?
> 2. True or false: if middleware checks the cookie, route handlers do not need auth — why?
> 3. You want `/` to go to `/hi-IN` for Hindi browsers. Middleware or Server Action?

> **Answers:** 1. `app/api/rates/route.js` exporting `GET`. 2. False — the matcher can miss paths and middleware can be bypassed; check in the data layer. 3. Middleware — redirect on `Accept-Language` before the route.

> **Explain it back:** Middleware is the ___ at the gate; ___ in each page, action and route handler is the real lock.

> **Answers:** guard (cheap cookie check) · the data-layer auth check (`requireUser`/`getUser`).

---

# Part B — Interview questions

## Q1. CSR vs SSR vs SSG vs ISR — which when?
`★★★ Must-know` · `Asked ~80/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**What the interviewer is testing:** Can you pick a rendering mode per page from its data (shared or per-user, how often it changes), and explain the cost of each?

**Detailed explanation:** Start from two questions about each page section.
1. *Is the data the same for every user?* If yes, it can be built ahead (SSG) or cached (ISR). If no, it must be made per request (SSR) or in the browser (CSR).
2. *How often does it change?* Rarely → SSG. On a schedule or on an event → ISR or a cached fetch with revalidation. Every request → SSR.
3. *Does it need heavy interaction?* Then that widget is a Client Component, even on an SSG page.

In the App Router you do not pick one mode for the app. Each fetch and each component decides (see the timeline in C1).

| Mode | Use for | Main cost |
|---|---|---|
| CSR | Dashboards behind login, no SEO need | Slow first paint, weak SEO |
| SSR | Per-user, fresh pages | Server load, TTFB |
| SSG | Docs, marketing, blogs | Stale until rebuild |
| ISR | Catalogues, rates, listings | Seconds-to-minutes stale |
| RSC + streaming | Data-heavy sections of any page | Needs App Router skills |

**Worked example:** Flipkart-style sale product page. Product name, images, specs → ISR with `revalidate: 600` (10 minutes). Price and stock during a sale → on-demand `revalidateTag('product-123')` from the inventory webhook. "Delivery by" for your pincode → per request on the server, streamed. Cart button → client leaf. With 10 lakh product views a day, ISR means product pages are served from the cache; only the per-pincode part hits the server per request.

**Common wrong answers / traps:**
- *"SSR is always best for SEO."* — SSG/ISR are just as crawlable and much cheaper.
- *"CSR is fine for SEO, Google runs JS."* — crawlers may delay or skip JS; social previews (WhatsApp, LinkedIn) do not run it. Use SSR/SSG plus `generateMetadata` (Q17).
- *"Pick one mode for the whole app."* — mixing per section is the point of the App Router.

> **Say it in the interview (60–90 sec):** "I decide per page, even per section, using two questions: is the data shared or per user, and how often does it change. Shared and rarely changing — marketing, docs — is static. Shared but changing — catalogues, rates — is ISR or a cached fetch with a revalidate time, plus on-demand revalidation when the data changes. Per-user data is rendered on the server per request and streamed with Suspense. Heavy interactive widgets are small Client Components. The trade-off is freshness versus cost: SSR on every page burns servers, SSG on everything shows stale data. On the TELUS translation platform, which was Next.js plus Node.js, the pattern I'd use is static shells per locale with per-request data streamed in."

## Q2. What are React Server Components? RSC vs SSR?
`★★★ Must-know` · `Asked ~75/100 (est.)` · `India: GCC · Mid-product` · `Also: Dubai · EU · US` · `Trend: rising → HOT 2027`

**What the interviewer is testing:** Do you know that SSR and RSC are different things that work together — one is about *when HTML is made*, the other about *where component code runs*?

**Detailed explanation:**
1. **SSR** renders your components to HTML on the server for a fast first paint. Then the browser downloads *the same components'* JS and hydrates them. Every component is shipped.
2. **RSC** are components that run only on the server. Their output goes to the browser as the RSC payload (C2). Their code never ships, so they add zero JS and need no hydration.
3. In the App Router both happen on one request: Server Components produce the payload; Client Components are SSR'd to HTML and then hydrated.
4. Server Components can be `async`, read the DB and secrets directly. They cannot use state, effects or browser APIs.

| | SSR (classic) | RSC |
|---|---|---|
| Runs where | Server, then again in browser | Server only |
| Ships component JS | Yes | No |
| Hydrates | Yes | No |
| Can read DB / secrets | Only in data functions | Yes, inside the component |
| State, effects, events | Yes | No |

**Worked example:** A blog post page with a markdown library (~70 KB) and a "Like" button. Pages Router SSR: markdown library + post component + button ship and hydrate. App Router: the post is a Server Component — markdown is parsed on the server, 0 KB shipped for it; only the `LikeButton` (~2 KB) is a Client Component. Same HTML on first paint, ~70 KB less JS.

**Common wrong answers / traps:**
- *"RSC replaces SSR."* — No; Client Components are still SSR'd and hydrated.
- *"Server Components can use `useState`."* — No state, effects or browser APIs.
- *"RSC means no JS at all."* — React runtime and client leaves still ship; only Server Component code does not.

> **Say it in the interview (60–90 sec):** "SSR and RSC solve different problems. SSR renders HTML on the server for a fast first paint, but the browser still downloads the same components and hydrates them. Server Components run only on the server — they can be async, query the database and use secrets — and only their rendered result goes to the browser as the RSC payload, so they ship no JS and need no hydration. In the App Router both work together on one request: Server Components for data and layout, Client Components at the leaves for state and events, and those leaves are still SSR'd and hydrated. The trade-off is a new mental model — the client boundary and serialisable props — but the win is much less JS on data-heavy pages."

## Q3. When do you add 'use client'?
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: GCC · Mid-product` · `Also: EU · US` · `Trend: rising → HOT 2027`

**What the interviewer is testing:** Do you understand that `'use client'` is a boundary that pulls all imports into the bundle, and do you keep it small?

**Detailed explanation:**
1. Default in `app/` is Server Component. Add `'use client'` only when the component needs state (`useState`, `useReducer`), effects, event handlers, browser APIs (`window`, `localStorage`), or a client-only library (charts, maps).
2. The directive marks a *boundary*. That file and everything it imports become client JS.
3. So place it at the leaves: the filter bar, not the page.
4. A Client Component cannot import a Server Component. It can render one passed in as `children` or another prop — the server renders it and passes the result.
5. Props crossing the boundary must be serialisable (no functions except Server Actions).

```jsx
// app/orders/page.jsx — Server
import Tabs from './Tabs';                     // 'use client'
export default async function Orders() {
  const orders = await getOrders();
  return <Tabs open={<OrderList orders={orders} />} past={<PastOrders />} />;
}
```

**What this code does, line by line:**
1. The page stays a Server Component and fetches orders on the server.
2. `Tabs` is the only client file — it holds which tab is active.
3. `OrderList` and `PastOrders` are rendered on the server and passed as props (JSX is serialisable), so their code never ships.

**Worked example:** Moving `'use client'` from `page.jsx` to `Tabs.jsx` on an orders page took the page's own JS from "page + list + date library" to "tabs only". `next build` shows the change in the route's First Load JS column — measure it there, not by guessing.

**Common wrong answers / traps:**
- *"Add it to the layout so hooks work everywhere."* — the whole app becomes client JS.
- *"Server Component inside a Client Component by import."* — becomes client code or fails; pass it as `children`.
- *"`'use client'` means it is not rendered on the server."* — Client Components are still pre-rendered to HTML.

> **Say it in the interview (60–90 sec):** "Everything in the App Router is a Server Component by default, so I add `'use client'` only when I need state, effects, event handlers or browser APIs. It marks a boundary — everything that file imports becomes client JS — so I push it down to the leaf widget, like a filter bar or tabs, not the page or layout. If a client wrapper needs server content inside, I pass it as `children` or a prop, so the server renders it and only the wrapper ships. I check the result in the `next build` First Load JS column. In my experience the common mistake is one `'use client'` on a layout that quietly turns the app back into a big SPA."

## Q4. What is hydration? Why hydration mismatch errors?
`★★☆ Should-know` · `Asked ~55/100 (est.)` · `India: GCC · Mid-product` · `Also: EU`

**What the interviewer is testing:** Do you know what happens between "page visible" and "page clickable", and can you debug a mismatch?

**Detailed explanation:**
1. The server sends HTML; the browser paints it — visible but not interactive.
2. The JS bundle downloads. React runs your components again in the browser (`hydrateRoot`).
3. React walks the existing DOM and matches it with its render. It attaches event handlers and state — it does not recreate the DOM.
4. If the first client render produces different output, that is a **hydration mismatch**. React logs an error and re-renders that part on the client (extra work, flicker).
5. Causes: time (`new Date()` — server in UTC, user in IST), `Math.random()`, `typeof window` branches, `localStorage`, locale formatting without a fixed time zone, invalid HTML nesting (`<div>` in `<p>`), browser extensions.
6. React 18+ hydrates `<Suspense>` boundaries separately (selective hydration) and prioritises the one the user interacts with.

The full sequence diagram and timeline are in C3.

**Worked example:**

```jsx
'use client';
export function Clock() {
  return <span>{new Date().toLocaleTimeString()}</span>;   // server: 04:30, IST: 10:00
}
// Fix
export function SafeClock({ iso }) {
  const fmt = new Intl.DateTimeFormat('en-IN', {
    timeStyle: 'short', timeZone: 'Asia/Kolkata',
  });
  return <span>{fmt.format(new Date(iso))}</span>;          // same on both sides
}
```

**What this code does, line by line:**
1. `Clock` reads "now" in the local zone: the UTC server prints 04:30, the IST browser prints 10:00 → mismatch.
2. `SafeClock` takes the instant from props (server data) and pins the time zone, so both renders print the same text.
3. For a truly live clock, render a placeholder first and set the time in `useEffect`.

**Common wrong answers / traps:**
- *"Hydration re-renders the whole DOM."* — It reuses the DOM; only a mismatch forces client re-rendering.
- *"Put `suppressHydrationWarning` everywhere."* — It hides one element's text difference; it does not fix logic bugs.
- *"Use `typeof window` to branch."* — That is the cause, not the fix; use `useEffect`.

> **Say it in the interview (60–90 sec):** "Hydration is React attaching event handlers and state to HTML the server already rendered, so the page goes from visible to interactive without rebuilding the DOM. React re-runs the components in the browser and expects the same output. A mismatch happens when the first client render differs — typical causes are dates and time zones, `Math.random` ids, `window` or `localStorage` checks during render, and invalid HTML nesting. I fix them by keeping the first render identical: fixed time zone formatting, `useId` for ids, and browser-only values read in `useEffect`. The other half is the gap between visible and clickable, which I shrink by keeping client boundaries small. A classic one in India is a UTC server rendering 4:30 for a user at 10:00 IST."

## Q5. How does caching work in Next.js 15 and 16? Why stale data?
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: GCC · Mid-product` · `Also: EU · US` · `Trend: rising → HOT 2027`

**What the interviewer is testing:** Can you name the cache layers, trace a stale-data bug to one of them, and fix it after a write — and do you know the defaults changed?

**Detailed explanation:**
1. **Four layers** (stacked boxes in C4): Router Cache (browser), Full Route Cache (static pages), Request Memoization (one render), Data Cache (fetch results across users).
2. **Reads:** a request stops at the first layer with an answer. Static routes come from the Full Route Cache; dynamic routes render, and their fetches may still hit the Data Cache.
3. **Writes:** after a Server Action changes data, call `revalidateTag(tag)` or `revalidatePath(path)` so the Data Cache and Full Route Cache drop old entries; the action's response refreshes the current Router Cache.
4. **Defaults *(as of Dec 2026)*:** Next.js 14 cached `fetch` by default — many stale-data surprises. Next.js 15 made `fetch`, GET route handlers and client navigation uncached by default; you opt in with `force-cache` or `revalidate`. Next.js 16 adds an opt-in explicit model (`'use cache'`) — details in Q21.
5. **Golden rule:** cache shared data, never per-user data.

**Worked example — "user saves profile, goes back, sees old name":**
1. Profile page fetches `/me` with `next: { tags: ['profile-42'] }` and a revalidate time.
2. The `saveName` action writes the DB but does not revalidate → Data Cache still has the old name.
3. User presses back → the Router Cache shows the old payload too.
4. Fix: in the action, `revalidateTag('profile-42')` (or `revalidatePath('/profile')`). The action's response carries the fresh payload, so the page updates at once; other users' next reads are fresh.
5. Verify with `next build && next start` — dev mode does not cache like production.

**Common wrong answers / traps:**
- *"Just set `cache: 'no-store'` everywhere."* — Fixes staleness, kills the cache benefit; FX rates for 1 lakh users become 1 lakh API calls.
- *"Next.js 15 caches fetch by default."* — It was 14; 15 flipped it.
- *"Cache the dashboard with a per-user tag."* — Risky; one wrong key leaks data. Keep per-user data dynamic.

> **Say it in the interview (60–90 sec):** "Next.js has four cache layers: the Router Cache in the browser, the Full Route Cache for static pages, Request Memoization inside one render, and the Data Cache for fetch results across users. Stale data almost always means a write did not clear one of them. Next 14 cached fetch by default, which surprised many teams; Next 15 flipped that, so nothing is cached unless I opt in with `force-cache` or a revalidate time, and Next 16 adds an explicit `'use cache'` model. My rule: cache shared data like FX rates with a tag, keep per-user data like balances dynamic, and in every Server Action that writes, call `revalidateTag` or `revalidatePath`. And I always test caching with `next build` and `next start`, because dev mode behaves differently."

## Q6. What are Server Actions? Are they secure?
`★★★ Must-know` · `Asked ~60/100 (est.)` · `India: GCC · Mid-product` · `Also: EU · US` · `Trend: rising → HOT 2027`

**What the interviewer is testing:** Do you know an action is a public HTTP endpoint, and do you secure it like one?

**Detailed explanation:**
1. A Server Action is an async function marked `'use server'` (at the top of a file or the function). You pass it to `<form action={…}>` or call it from a Client Component.
2. Next.js creates a hidden POST endpoint with an action id. The form works even before JS loads (progressive enhancement).
3. Because it is a POST endpoint, anyone can call it with the right id — hiding the button does not protect it.
4. Inside every action: authenticate (session), authorise (role/ownership), validate input (Zod), then write, then revalidate.
5. Next.js compares the `Origin` and `Host` headers to block cross-site calls (a CSRF guard). That does not replace your auth checks.

The write-path sequence diagram and a full action with line-by-line notes are in C4.

**Worked example:**

```js
'use server';
export async function deletePayee(payeeId) {
  const user = await requireUser();                        // 401 if no session
  const payee = await db.payee.findUnique({ where: { id: payeeId } });
  if (!payee || payee.ownerId !== user.id) throw new Error('Not allowed');
  await db.payee.delete({ where: { id: payeeId } });
  revalidatePath('/payees');
}
```

**What this code does, line by line:**
1. `requireUser()` stops anonymous callers.
2. The lookup plus `ownerId` check stops user 42 deleting user 43's payee by sending another id (an IDOR — insecure direct object reference — bug).
3. Only then the delete runs, and `revalidatePath` refreshes the payee list.

**Common wrong answers / traps:**
- *"Only my form can call it."* — It is a public endpoint.
- *"The Origin check means I do not need auth."* — It blocks cross-site forms, not a logged-in attacker or a script.
- *"Return the DB error to the user."* — Leaks internals; return a safe message and log the error.

> **Say it in the interview (60–90 sec):** "A Server Action is an async function marked `'use server'` that a form or button can call directly, so I skip writing an API route for mutations, and forms even work before JavaScript loads. Under the hood it is a public POST endpoint with an action id, so I treat it exactly like an API: inside every action I check the session, check ownership or role, validate input with Zod, then write and call `revalidateTag` or `revalidatePath`. Next.js blocks cross-site calls by comparing Origin and Host, but that does not replace my own checks. In a banking app, the classic bug is a 'delete payee' action that trusts the id from the client — I always scope the query to the logged-in user."

## Q7. Middleware (proxy.ts) — what for?
`★★☆ Should-know` · `Asked ~50/100 (est.)` · `India: GCC · Mid-product` · `Also: EU`

**What the interviewer is testing:** Do you know what belongs in middleware (cheap, pre-route decisions) and what does not (full auth, DB calls)?

**Detailed explanation:**
1. Middleware is one file at the project root that runs *before* a request reaches a page or route handler, for paths in its `matcher`.
2. It can redirect, rewrite (serve another path without changing the URL), set headers/cookies, or return a response early.
3. Good uses: "has a session cookie?" redirects, locale routing (`/` → `/hi-IN`), A/B test rewrites, bot blocking, security headers.
4. Keep it light: it runs on every matched request, so no heavy DB calls.
5. It is not a full auth layer: the matcher can miss a path, and middleware has been bypassed before (Q20). Real checks stay in the data layer (C7).
6. *(As of Dec 2026)* Next.js 16 renamed the file to `proxy.js`/`proxy.ts` and the export to `proxy`; `middleware.js` still works but is deprecated.

**Worked example — locale routing:**

```js
// middleware.js
import { NextResponse } from 'next/server';
const LOCALES = ['en-IN', 'hi-IN', 'ta-IN'];

export function middleware(request) {
  const { pathname } = request.nextUrl;
  if (LOCALES.some((l) => pathname.startsWith(`/${l}`))) return NextResponse.next();
  const wanted = request.headers.get('accept-language') ?? '';
  let locale = 'en-IN';
  if (wanted.startsWith('hi')) locale = 'hi-IN';
  else if (wanted.startsWith('ta')) locale = 'ta-IN';
  return NextResponse.redirect(new URL(`/${locale}${pathname}`, request.url));
}
export const config = { matcher: ['/((?!_next|api|favicon.ico).*)'] };
```

**What this code does, line by line:**
1. If the URL already has a locale, continue — no loop.
2. Read `Accept-Language` (a browser header), pick Hindi, Tamil or English.
3. Redirect `/offers` → `/hi-IN/offers` for a Hindi browser.
4. The matcher skips Next.js assets and API routes so they are not redirected.

**Common wrong answers / traps:**
- *"Middleware is enough for auth."* — No; check in pages, actions and handlers too.
- *"Query the DB in middleware to load the user."* — Adds latency to every request; read a cookie or verify a signed token only.
- *"Middleware runs once per session."* — It runs on every matched request, including prefetches.

> **Say it in the interview (60–90 sec):** "Middleware runs before a request reaches a route, for the paths in its matcher. I use it for cheap decisions: redirect to login if there is no session cookie, route `/` to `/hi-IN` from Accept-Language, rewrite for A/B tests, and add security headers. I keep it light because it runs on every matched request — no database calls. It is not my auth layer: the matcher can miss a path and there was a real middleware bypass in 2025, so every page, Server Action and route handler still verifies the session itself. In Next.js 16 the file is renamed `proxy`. For a multilingual platform like the TELUS translation app, locale routing in middleware is exactly the right use."

## Q8. When are micro-frontends justified?
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**What the interviewer is testing:** Do you treat MFEs as an organisational tool with real costs, and can you say when *not* to use them?

**Detailed explanation:**
1. MFEs solve **team scaling**: several teams owning clear domains on one product, blocked by a shared release train.
2. They do not make the app faster — extra runtime loading, possible duplicate dependencies, more network requests.
3. Signals for MFEs: 4+ teams, clear domain split (payments, cards, loans), different release cadences, maybe legacy parts in other frameworks.
4. Signals against: 1–2 teams, one release train that works, no clear domain split. Use a monorepo (Turborepo, Nx) with shared packages instead.
5. Costs: version drift, harder local dev, harder E2E testing, shared design-system governance, more infra (CDN per remote, manifests).

| Situation | Choice |
|---|---|
| 1–3 teams, one product | Modular monolith or monorepo |
| 4+ teams, clear domains, blocked releases | MFE with a thin shell |
| Legacy Angular + new React | MFE (framework-agnostic shell) or strangler by route |
| Next.js App Router, split by URL section | Multi-Zones *(as of Dec 2026)* |

**Worked example:** A bank portal with 5 squads (accounts, payments, cards, loans, admin) on one SPA ships every 2 weeks; any squad's bug blocks the train. After the MFE split, each squad deploys when ready — the key number to watch is deploys per team per week and how many releases needed another team. If the bank had only 2 squads, the same split would add a shell, 2 pipelines and a CDN setup to save nothing.

**Common wrong answers / traps:**
- *"MFEs for performance."* — Usually the opposite.
- *"Every component a micro-frontend."* — Split by business domain, not by widget.
- *"Downsides?" with no answer* — bigger bundles if deps are not shared, version drift, harder E2E.

> **Say it in the interview (60–90 sec):** "Micro-frontends solve team scaling, not performance. If four or more teams own clear domains and are blocked by each other's releases, MFEs give each team its own repo, pipeline and deploy. For one or two teams, a monorepo with shared packages is simpler and faster. When I do use them, I keep a thin shell for auth, navigation and error boundaries, split remotes by business domain, share React as a singleton and a versioned design system, and measure success by deploys per team rather than page speed. I built the Fuel-ix shared design system at TELUS, and that taught me the real cost is governance: versioning and upgrades across teams."

## Q9. Module Federation and shared singletons
`★★★ Must-know` · `Asked ~60/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU`

**What the interviewer is testing:** Do you understand runtime loading (`remoteEntry.js`, shared scope), why React must be a singleton, and how you handle a failing remote?

**Detailed explanation:**
1. Module Federation (webpack 5, Rspack, a Vite plugin) lets one build `import()` modules from another, separately deployed build at runtime.
2. A remote declares `exposes` (e.g. `./App`) and publishes `remoteEntry.js`. The shell declares `remotes` pointing at that URL.
3. At runtime the shell loads the manifest, the two sides negotiate the **shared scope**, then the shell fetches the remote chunk (sequence diagram in C5).
4. `react` and `react-dom` must be `singleton: true`. Two copies mean two hook dispatchers, giving "Invalid hook call" and broken context.
5. `requiredVersion` declares acceptable ranges; `strictVersion` turns a mismatch into an error instead of a warning.
6. Every remote is wrapped in an error boundary + `Suspense` + timeout (code in C5).

**Worked example — the remote side:**

```js
// payments/webpack.config.js
new ModuleFederationPlugin({
  name: 'payments',
  filename: 'remoteEntry.js',
  exposes: { './App': './src/PaymentsApp.jsx' },
  shared: {
    react: { singleton: true, requiredVersion: '^19.0.0' },
    'react-dom': { singleton: true, requiredVersion: '^19.0.0' },
  },
});
```

**What this code does, line by line:**
1. `name: 'payments'` must match the name in the shell's `remotes` string (`payments@…`).
2. `filename` is the manifest the shell downloads first.
3. `exposes` publishes `payments/App` — the only public entry; everything else is private.
4. `shared` with the same singleton settings means the remote uses the shell's React at runtime instead of its own.

**Common wrong answers / traps:**
- *"Remote's CDN is down?" → "Retry until it loads."* — Error boundary + Suspense + timeout per remote; the shell shows a fallback card.
- *"Shared means bundled together."* — Shared libraries are negotiated at runtime; each build still deploys alone.
- *"Mark lodash singleton too."* — Only libraries with global state (React, router, design-system context) need singletons.

> **Say it in the interview (60–90 sec):** "Module Federation lets the shell load code from a separately built and deployed remote at runtime. The remote exposes modules and publishes a `remoteEntry.js` manifest; the shell loads that manifest, negotiates the shared scope, then fetches the chunk lazily. The key setting is `shared`: `react` and `react-dom` must be singletons with a `requiredVersion` range, otherwise two React copies give 'Invalid hook call'. I wrap every remote in its own error boundary, `Suspense` and a five-second timeout, and log failures per remote, so if the payments CDN is down the user sees a 'payments unavailable' card while accounts keeps working."

## Q10. How do MFEs communicate without a distributed monolith?
`★★★ Must-know` · `Asked ~60/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU`

**What the interviewer is testing:** Can you keep remotes independently deployable while they still share data and look like one product?

**Detailed explanation:**
1. **Ways to talk** (from loosest to tightest): URL state (`/payments?payee=42`), typed `CustomEvent`s on `window`, props/callbacks from the shell (auth token getter, tenant id, locale).
2. **What not to share:** a Redux store, cross-remote imports, a constantly changing "common utils" package.
3. **Version contracts:** event names with versions (`payments:done:v1`), consumer contract tests in each pipeline.
4. **Independent delivery:** own repo or folder, own CI/CD, own rollback, own monitoring per remote.
5. **Look like one product:** a versioned design system; CSS isolation with CSS Modules, prefixes or `@layer`; theming with CSS variables (tokens).

Sequence diagram and event-contract code with line-by-line notes are in C6.

**Worked example:** After a ₹5,000 transfer, the balance card must refresh. Shared-store design: payments writes `store.balance` — the store shape is now a contract between two teams, and every change needs both to redeploy. Event design: payments emits `payments:done:v1 { txnId, accountId }`; accounts listens and refetches its own balance. Payments can rewrite its internals freely; only the event shape is frozen.

**Common wrong answers / traps:**
- *"A typed shared store is fine."* — Types do not remove deploy coupling.
- *"Two remotes both define `.card` CSS?"* — CSS Modules or prefixes, `@layer`, tokens as CSS variables.
- *"Events for everything, including commands."* — Events announce facts; for commands, prefer URL navigation or shell callbacks.

> **Say it in the interview (60–90 sec):** "I treat each remote like a microservice: its own repo, pipeline, contract tests and rollback. They talk through the URL, small versioned custom events, or a few props from the shell like a token getter, tenant id and locale — never a shared Redux store or imports between remotes. Shared things are only React as a singleton and the design system as a versioned package, so each app upgrades on its own schedule. My test for a distributed monolith is simple: if one team's change forces another team to redeploy, the boundaries are wrong. That is the same discipline I followed with the Fuel-ix design system at TELUS — version it and let consumers upgrade when ready."

## Q11. Module Federation vs monorepo vs iframe vs single-spa
`★★☆ Should-know` · `Asked ~45/100 (est.)` · `India: Service · GCC` · `Also: EU`

**What the interviewer is testing:** Do you know the main ways to split a frontend, and can you pick the simplest one that meets the need?

**Detailed explanation:**
1. **Monorepo** (Turborepo, Nx): one repo, many packages, shared at *build time*. One deploy, strong typing across packages. Simplest; no runtime risk.
2. **Module Federation** (webpack, Rspack, Vite plugin): shared at *runtime* with singleton negotiation. Independent deploys; needs error boundaries and version discipline.
3. **Multi-Zones** (Next.js): separate Next.js apps under one domain, split by path. The documented option for the App Router *(as of Dec 2026)*.
4. **Import maps / single-spa:** framework-agnostic runtime composition — useful when mixing Angular and React during a migration.
5. **iframe:** hard isolation (CSS, JS, security), but poor UX — no shared routing, awkward sizing, slow, weak accessibility.

| Option | Sharing | Independent deploy | Best for |
|---|---|---|---|
| Monorepo | Build time | No (one release) | 1–3 teams, one product |
| Module Federation | Runtime | Yes | Many teams, one SPA shell |
| Multi-Zones | By URL path | Yes | Next.js App Router apps |
| single-spa / import maps | Runtime, any framework | Yes | Mixed frameworks, migrations |
| iframe | None | Yes | Untrusted or third-party widgets |

Deeper notes on single-spa, import maps and iframes are in Q19 (HTML edition).

**Worked example:** A bank moving an old Angular portal to React with 5 squads. Year 1: single-spa shell hosts both Angular and new React apps by route (strangler fig). Once Angular is gone, the shell becomes a React host with Module Federation. A third-party KYC vendor widget stays in an iframe for isolation. If the target were a Next.js App Router site, the same split by URL (`/loans/*`, `/cards/*`) would use Multi-Zones.

**Common wrong answers / traps:**
- *"Next.js App Router + Module Federation is the default."* — No official support; prefer Multi-Zones or build-time packages *(as of Dec 2026)*.
- *"iframes are the safest MFE."* — Safe isolation, but bad UX and SEO; use only for untrusted content.
- *"Monorepo means monolith."* — A monorepo with clear package owners is often the right answer.

> **Say it in the interview (60–90 sec):** "I pick the simplest option that gives the independence we need. A monorepo with Turborepo or Nx shares code at build time — one deploy, great typing — and fits most teams. Module Federation shares at runtime with singleton React and gives independent deploys, at the cost of version discipline and per-remote error handling. For a Next.js App Router app I'd use Multi-Zones, splitting by URL path, since Module Federation is not officially supported there. single-spa or import maps help when we must mix frameworks during a migration, and iframes I keep for untrusted third-party widgets because the UX cost is high."

## Q12. App Router vs Pages Router
`★★☆ Should-know` · `Asked ~45/100 (est.)` · `India: Service · Mid-product` · `Also: EU` · `Trend: rising → HOT 2027`

**What the interviewer is testing:** Do you know both routers (many Indian codebases still run the Pages Router), what changed, and how to migrate safely?

**Detailed explanation:**
1. **Pages Router** (`pages/`): every component is a Client Component (SSR'd and hydrated). Data comes from page-level functions: `getServerSideProps`, `getStaticProps`, `getStaticPaths` (Q13, Q14). APIs live in `pages/api`. Layout via `_app.js` and `_document.js`.
2. **App Router** (`app/`): Server Components by default, `async` components fetch data directly, nested `layout.jsx`, `loading.jsx`, `error.jsx`, streaming with Suspense, Server Actions, Route Handlers (`route.js`), the `metadata` API.
3. Both can live in one app; a URL must be owned by only one router.

| Topic | Pages Router | App Router |
|---|---|---|
| Default component | Client | Server |
| Data per request | `getServerSideProps` | `async` component, dynamic fetch |
| Static + refresh | `getStaticProps` + `revalidate` | cached fetch / `export const revalidate` |
| Layouts | `_app.js`, manual | Nested `layout.jsx` |
| API | `pages/api/*.js` | `app/**/route.js` |

**Worked example — migrate route by route:**
1. Add `app/layout.jsx` (copy global styles and providers from `_app.js`; providers go in a small `'use client'` file).
2. Move a low-risk page first, e.g. `/about`: `pages/about.jsx` → `app/about/page.jsx`. Delete the old file in the same PR.
3. Convert `getStaticProps` to an `async` Server Component with a cached fetch.
4. Move `/products/[id]` next, swapping `getStaticPaths` for `generateStaticParams` (Q14).
5. Move auth-heavy pages last, after `lib/auth.js` works for both routers.

**Common wrong answers / traps:**
- *"Migrate all at once."* — No; both routers can live in one app — move route by route.
- *"Pages Router is deprecated."* — It is still supported; new features land in the App Router.
- *"Copy `_app.js` providers into a Server Component layout."* — Context providers need `'use client'`; wrap them in a client file.

> **Say it in the interview (60–90 sec):** "The Pages Router treats every component as a client component and fetches data at page level with `getServerSideProps` or `getStaticProps`. The App Router makes components Server Components by default, so they fetch data directly, and adds nested layouts, streaming with Suspense, Server Actions and Route Handlers. The main win is less client JS and simpler data code; the cost is a new mental model around the client boundary and caching. I would never migrate in one go — both routers can live in one app, so I move route by route, starting with static pages, then dynamic routes with `generateStaticParams`, and auth-heavy pages last. At Cvent I led the first production migration to React, and the same rule held: migrate in slices you can roll back."

## Q13. getServerSideProps vs getStaticProps — and what replaces them in the App Router?
`★★★ Must-know` · `Asked ~65/100 (est.)` · `India: Service · Mid-product · GCC` · `Also: Dubai · EU`

**What the interviewer is testing:** The basics of Next.js data fetching that service-company rounds still ask, and whether you can map them to the App Router.

**Detailed explanation:**
1. **`getServerSideProps`** (Pages Router): runs on the server on *every request*. Gets `req`, `res`, cookies, query. Returns `props`, or `redirect`, or `notFound`. Use for per-user or always-fresh pages. Cost: server work per request, slower TTFB.
2. **`getStaticProps`**: runs at *build time* (and in the background if you return `revalidate` — that is ISR). No request object, so no cookies. Use for shared content.
3. **`getStaticPaths`**: tells `getStaticProps` which dynamic pages to build (Q14).
4. These functions run only on the server and are removed from the client bundle, so secrets are safe in them.
5. **App Router equivalents:** no special functions. The page is an `async` Server Component. Reading cookies/headers or `cache: 'no-store'` makes it dynamic (like `getServerSideProps`). A cached fetch or `export const revalidate = 600` makes it static with refresh (like `getStaticProps` + `revalidate`).

| Pages Router | App Router equivalent |
|---|---|
| `getServerSideProps` | `async` page + `cookies()`/`no-store` fetch |
| `getStaticProps` | `async` page + cached fetch (`force-cache`) |
| `getStaticProps` + `revalidate: 600` | `export const revalidate = 600` or `next: { revalidate: 600 }` |
| `getStaticPaths` | `generateStaticParams` |
| `return { redirect }` / `{ notFound: true }` | `redirect()` / `notFound()` |

**Worked example — Pages Router:**

```jsx
// pages/account.jsx — runs on EVERY request
export async function getServerSideProps({ req }) {
  const user = await getUserFromCookie(req.headers.cookie);
  if (!user) return { redirect: { destination: '/login', permanent: false } };
  const balance = await fetchBalance(user.id);
  return { props: { balance } };
}
export default function Account({ balance }) { return <p>Balance ₹{balance}</p>; }

// pages/offers.jsx — runs at BUILD, then at most every 10 minutes
export async function getStaticProps() {
  const offers = await fetchOffers();
  return { props: { offers }, revalidate: 600 };
}
export default function Offers({ offers }) { return <OfferList offers={offers} />; }
```

**What this code does, line by line:**
1. `getServerSideProps` reads the cookie from `req` — possible only per request.
2. No user → `redirect` with `permanent: false` (a 307), so browsers do not cache it.
3. The returned `props` are passed to the page component as serialised JSON (embedded in the HTML for hydration).
4. `getStaticProps` has no `req` — it cannot know the user, which is why it fits shared offers.
5. `revalidate: 600` = ISR: after 10 minutes, the next visitor gets the old page while a fresh one builds in the background.

**App Router version:**

```jsx
// app/account/page.jsx — dynamic because requireUser() reads cookies
export default async function Account() {
  const user = await requireUser();                     // redirects if no session
  const balance = await fetchBalance(user.id);          // no-store fetch inside
  return <p>Balance ₹{balance}</p>;
}

// app/offers/page.jsx — static, refreshed at most every 10 minutes
export const revalidate = 600;
export default async function Offers() {
  return <OfferList offers={await fetchOffers()} />;
}
```

**What this code does, line by line:** (1–5) the page itself is the data function; reading cookies inside `requireUser()` makes it per-request like `getServerSideProps`; (7–11) `export const revalidate = 600` turns the whole route into ISR, the same as `getStaticProps` with `revalidate: 600`.

**Common wrong answers / traps:**
- *"`getStaticProps` can read cookies."* — No request at build time.
- *"`getServerSideProps` runs in the browser on client navigation."* — It runs on the server; Next.js fetches its JSON result.
- *"Use `getServerSideProps` in the App Router."* — Not supported there; the component fetches directly.

> **Say it in the interview (60–90 sec):** "In the Pages Router, `getServerSideProps` runs on the server for every request, so it can read cookies and return per-user props, a redirect or notFound — I use it for account pages. `getStaticProps` runs at build time with no request, so it suits shared content, and returning `revalidate` turns it into ISR. Both are stripped from the client bundle, so secrets are safe there. In the App Router there are no special functions: the page is an async Server Component. Reading cookies or using a no-store fetch makes it dynamic, like `getServerSideProps`; a cached fetch or `export const revalidate` makes it static with refresh, like `getStaticProps`. `getStaticPaths` becomes `generateStaticParams`."

## Q14. Dynamic routes and generateStaticParams — how do you pre-build product pages?
`★★☆ Should-know` · `Asked ~50/100 (est.)` · `India: Service · Mid-product` · `Also: EU`

**What the interviewer is testing:** Do you know dynamic segment syntax, how to pre-build some pages at build time, and what happens to the rest?

**Detailed explanation:**
1. A folder in brackets is a dynamic segment: `app/products/[id]/page.jsx` matches `/products/42`.
2. `[...slug]` catches all segments (`/docs/a/b` → `slug = ['a','b']`); `[[...slug]]` also matches the bare `/docs`.
3. `generateStaticParams()` returns a list of params to build at build time (App Router). Pages Router: `getStaticPaths` with `fallback`.
4. Pages not in the list: with `dynamicParams = true` (default) they render on first visit and are then cached; with `false` they return 404.
5. Combine with `revalidate` for ISR on every product page.
6. *(Next.js 15+)* `params` is a Promise — `await params`.

**Worked example:** A store with 50,000 products. Building all of them takes too long, so build the top 1,000 sellers (most traffic) and let the rest render on first visit.

```jsx
// app/products/[id]/page.jsx
import { notFound } from 'next/navigation';
export const revalidate = 600;        // refresh each product page at most every 10 min
export const dynamicParams = true;    // ids not pre-built render on first visit

export async function generateStaticParams() {
  const top = await fetchTopProducts(1000);
  return top.map((p) => ({ id: String(p.id) }));
}

export default async function ProductPage({ params }) {
  const { id } = await params;
  const product = await fetchProduct(id);
  if (!product) notFound();
  return <h1>{product.name} — ₹{product.price}</h1>;
}
```

**What this code does, line by line:**
1. `revalidate = 600` makes every product page ISR with a 10-minute window.
2. `dynamicParams = true` lets product 49,999 render on its first visit, then cache.
3. `generateStaticParams` returns 1,000 `{ id }` objects; values must be strings because URL segments are strings.
4. `await params` reads the `id` (a Promise in Next 15+).
5. `notFound()` renders `not-found.jsx` with a 404 status for unknown ids.

Trace: build makes 1,000 pages. First visit to `/products/49999` renders on the server (~300 ms) and is cached; the next visitor gets it from cache. Pages Router equivalent: `getStaticPaths` returning 1,000 paths with `fallback: 'blocking'`.

**Common wrong answers / traps:**
- *"Pre-build all 50,000."* — Slow builds; pre-build the popular ones.
- *"Return numbers from `generateStaticParams`."* — Params are strings.
- *"`fallback: false` for a growing catalogue."* — New products would 404 until the next build.

> **Say it in the interview (60–90 sec):** "A folder in square brackets is a dynamic segment, so `app/products/[id]/page.jsx` handles every product URL, and `[...slug]` catches nested paths. To pre-build, I export `generateStaticParams` returning the ids to build — the App Router version of `getStaticPaths`. For a 50,000-product catalogue I'd build the top thousand sellers, keep `dynamicParams` true so the rest render on first visit and then cache, and add `revalidate` so prices refresh every few minutes, plus on-demand revalidation from the inventory webhook. Unknown ids call `notFound()` for a proper 404, which matters for SEO."

## Q15. How do you implement authentication in Next.js?
`★★★ Must-know` · `Asked ~60/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**What the interviewer is testing:** Do you know where the session lives (cookies), the layers that check it (middleware vs data layer), and the security details (HttpOnly, CSRF, ownership checks)?

**Detailed explanation:**
1. **Login:** a Server Action or route handler verifies credentials (or completes OAuth/OIDC with the bank's identity provider) and sets a session cookie.
2. **Cookie settings:** `httpOnly` (JS cannot read it, so XSS cannot steal it), `secure` (HTTPS only), `sameSite: 'lax'` (blocks most cross-site POSTs), short `maxAge`, `path: '/'`.
3. **Session types:** a signed/encrypted token in the cookie (stateless, e.g. JWT) or a random session id that maps to a server store (Redis/DB — easy to revoke). Banks usually prefer revocable sessions.
4. **Middleware:** cheap gate — no cookie → redirect to `/login` (C7).
5. **Data-access layer:** `getUser()`/`requireUser()` in `lib/auth.js`, wrapped in React `cache()` so one render verifies once. Called in every page, Server Action and route handler.
6. **Authorisation:** scope every query by user/tenant; check roles for admin actions.
7. Libraries: Auth.js (NextAuth), Clerk, or the bank's IdP via OIDC. Same layers either way.

```mermaid
sequenceDiagram
  participant B as Browser
  participant A as Login action
  participant S as Session store
  participant MW as Middleware
  participant P as Page with requireUser
  B->>A: 1. POST email and password
  A->>S: 2. Verify, create session id
  A-->>B: 3. Set-Cookie session, HttpOnly, Secure, SameSite Lax
  B->>MW: 4. GET /accounts with cookie
  MW->>P: 5. Cookie present, pass
  P->>S: 6. Look up session id
  S-->>P: 7. User 42, valid
  P-->>B: 8. Accounts of user 42 only
```

**Worked example:**

```js
// lib/auth.js
import 'server-only';
import { cache } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export const getUser = cache(async () => {
  const sid = (await cookies()).get('session')?.value;
  if (!sid) return null;
  return sessions.lookup(sid);              // Redis/DB: null if expired or revoked
});

export async function requireUser() {
  const user = await getUser();
  if (!user) redirect('/login');
  return user;
}

export async function startSession(userId) {
  const sid = await sessions.create(userId, { ttlSeconds: 900 });
  (await cookies()).set('session', sid, {
    httpOnly: true, secure: true, sameSite: 'lax', path: '/', maxAge: 900,
  });
}
```

**What this code does, line by line:**
1. `'server-only'` makes the build fail if a client file imports this module.
2. `cache()` memoises `getUser` per request, so layout, page and components share one lookup.
3. `getUser` reads the cookie and looks up the session; `null` means expired or revoked (instant logout from the server).
4. `requireUser` redirects anonymous users — use it in pages and actions; route handlers return 401 instead.
5. `startSession` creates a 15-minute session (900 s — a typical bank idle timeout) and sets the cookie with `httpOnly`, `secure` and `sameSite`.

**Common wrong answers / traps:**
- *"Store the JWT in `localStorage`."* — Any XSS can steal it; use an HttpOnly cookie.
- *"Middleware checks auth, done."* — Matcher gaps and bypasses (Q20); check in the data layer.
- *"Check auth in the layout only."* — Layouts do not re-render on every navigation, and route handlers and actions skip them.
- *"Logged in = allowed."* — Also check ownership (user 42 cannot read account of user 43).

> **Say it in the interview (60–90 sec):** "I keep the session in an HttpOnly, Secure, SameSite=Lax cookie — never in localStorage — set by a login Server Action or by the OIDC callback from the identity provider. For banking I prefer a random session id backed by Redis so I can revoke it instantly. Middleware does only the cheap part: no cookie, redirect to login. The real check is a `getUser` function in a server-only auth module, wrapped in React `cache` so one request verifies once, and I call it in every page, Server Action and route handler. Then every query is scoped to that user or tenant, and admin actions check roles. Libraries like Auth.js or Clerk follow the same layers."

## Q16. API routes vs Route Handlers — how do you build an API in Next.js?
`★★☆ Should-know` · `Asked ~50/100 (est.)` · `India: Service · Mid-product` · `Also: EU`

**What the interviewer is testing:** Do you know how to expose HTTP endpoints from Next.js, and when to use them versus Server Actions or a separate backend?

**Detailed explanation:**
1. **Pages Router API routes:** `pages/api/rates.js` exports one `handler(req, res)` (Node-style). You branch on `req.method`.
2. **App Router Route Handlers:** `app/api/rates/route.js` exports one function per HTTP method (`GET`, `POST`, `PUT`, `DELETE`…). They use Web `Request`/`Response` objects.
3. A `route.js` and a `page.jsx` cannot sit in the same folder.
4. Use Route Handlers for: webhooks (payment gateway callbacks), endpoints called by mobile apps or partners, file downloads, streaming responses.
5. Use Server Actions for form mutations from your own UI (no hand-written route).
6. For heavy domain logic shared by many clients, a separate Node.js service (NestJS/Express) is often cleaner — Next.js stays a BFF (backend for frontend).
7. *(Next.js 15+)* GET handlers are not cached by default.

**Worked example:**

```js
// app/api/rates/route.js — App Router
export async function GET(request) {
  const pair = request.nextUrl.searchParams.get('pair') ?? 'USD-INR';
  const rate = await getRate(pair);
  if (!rate) return Response.json({ error: 'unknown pair' }, { status: 404 });
  return Response.json({ pair, rate });
}

export async function POST(request) {                 // payment gateway webhook
  const body = await request.text();
  if (!verifySignature(body, request.headers.get('x-signature'))) {
    return new Response('bad signature', { status: 401 });
  }
  await markPaid(JSON.parse(body));                   // idempotent by payment id
  return new Response(null, { status: 204 });
}

// pages/api/rates.js — Pages Router equivalent
export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end();
  res.status(200).json({ pair: 'USD-INR', rate: await getRate('USD-INR') });
}
```

**What this code does, line by line:**
1. `GET` reads `?pair=` from the URL with a default, so `/api/rates` alone works.
2. Unknown pair → 404 with a JSON error; otherwise 200 JSON via `Response.json`.
3. `POST` reads the raw body as text first — signature checks must use the exact bytes.
4. A bad signature returns 401 before any parsing or DB write.
5. `markPaid` must be idempotent: gateways retry webhooks, so the same payment id may arrive twice.
6. The Pages Router handler branches on `req.method` and uses Express-like `res.status().json()`.

**Common wrong answers / traps:**
- *"Call my own Route Handler from a Server Component."* — An extra HTTP hop; call the data function directly.
- *"Route handlers are protected by middleware."* — Only if the matcher covers them; check auth inside (C7).
- *"Parse the webhook JSON, then verify."* — Re-serialised JSON may not match the signed bytes.

> **Say it in the interview (60–90 sec):** "In the Pages Router an API route is `pages/api/x.js` with one `handler(req, res)` that branches on method. In the App Router it is a Route Handler, `app/api/x/route.js`, exporting a function per HTTP method using the Web Request and Response objects. I use Route Handlers for webhooks, mobile or partner endpoints, downloads and streaming; for my own forms I use Server Actions instead. A Server Component should never call its own route over HTTP — it calls the data function directly. Every handler checks auth itself, and webhooks verify the signature on the raw body and are idempotent because gateways retry."

## Q17. How do you handle SEO in Next.js — metadata, Open Graph, sitemap?
`★★☆ Should-know` · `Asked ~50/100 (est.)` · `India: Service · Mid-product` · `Also: Dubai · EU`

**What the interviewer is testing:** Do you know the Metadata API, dynamic metadata per page, and the basics that make a page rank and share well?

**Detailed explanation:**
1. SEO starts with rendering: SSG/ISR/SSR give crawlers full HTML (Q1).
2. **Static metadata:** `export const metadata = { title, description }` in a `layout.jsx` or `page.jsx`. Child segments override parents; `title.template` adds a site suffix.
3. **Dynamic metadata:** `export async function generateMetadata({ params })` for product or article pages.
4. **Open Graph / Twitter cards:** `openGraph` and `twitter` fields — what WhatsApp, LinkedIn and X show when the link is shared.
5. **Canonical URL:** `alternates.canonical` avoids duplicate-content penalties (`?utm=` variants); `alternates.languages` for hreflang on multilingual sites.
6. **Files:** `app/sitemap.js`, `app/robots.js`, and `opengraph-image` generate `sitemap.xml`, `robots.txt` and share images.
7. Pages Router: `<Head>` from `next/head` in each page.

**Worked example:**

```jsx
// app/products/[id]/page.jsx
export async function generateMetadata({ params }) {
  const { id } = await params;
  const p = await fetchProduct(id);            // same fetch as the page: deduped
  if (!p) return { title: 'Product not found' };
  return {
    title: `${p.name} at ₹${p.price}`,
    description: p.summary.slice(0, 155),
    alternates: { canonical: `/products/${id}` },
    openGraph: { title: p.name, images: [{ url: p.imageUrl, width: 1200, height: 630 }] },
  };
}

// app/sitemap.js
export default async function sitemap() {
  const products = await fetchAllProductIds();
  return products.map((id) => ({ url: `https://shop.example.in/products/${id}` }));
}
```

**What this code does, line by line:**
1. `generateMetadata` runs on the server before the page and returns the `<head>` tags.
2. `fetchProduct` is the same call the page makes; with `fetch` (or React `cache()`), the request is memoised, so one DB/API call serves both.
3. Description is cut to ~155 characters so search results do not truncate it mid-word.
4. `canonical` tells Google that `/products/42?utm_source=x` is the same page.
5. `openGraph.images` at 1200×630 is the size most social apps preview well.
6. `sitemap.js` returns a list of URLs; Next.js serves it as `/sitemap.xml`.

**Common wrong answers / traps:**
- *"Set `document.title` in `useEffect`."* — Crawlers and link previews may never see it.
- *"Metadata in a Client Component."* — The Metadata API works only in Server Components.
- *"Forget canonical on filter/sort URLs."* — Hundreds of duplicate pages split the ranking.

> **Say it in the interview (60–90 sec):** "SEO starts with rendering — public pages are SSG, ISR or SSR so crawlers get full HTML. Then I use the Metadata API: a static `metadata` export in the root layout with a title template, and `generateMetadata` on dynamic pages like products, which reuses the page's fetch so there is no extra call. I always set a description, a canonical URL to avoid duplicates from UTM or filter params, Open Graph images for WhatsApp and LinkedIn previews, and hreflang alternates for multilingual sites. `sitemap.js` and `robots.js` generate the crawler files. For a multilingual platform like the TELUS translation app, the hreflang part matters most."

## Q18. Why use next/image and next/font?
`★★☆ Should-know` · `Asked ~45/100 (est.)` · `India: Service · Mid-product` · `Also: EU`

**What the interviewer is testing:** Do you connect these built-ins to Core Web Vitals — LCP and CLS (Cumulative Layout Shift) — rather than just naming them?

**Detailed explanation:**
1. **`next/image`** (`<Image>`):
   - Resizes and converts images (WebP/AVIF) on demand, and serves the right size per device via `srcset` and `sizes`.
   - Lazy-loads by default — off-screen images do not compete with the hero.
   - Requires `width`/`height` (or `fill`), which reserves space → no layout shift (CLS).
   - Mark the hero/LCP image as high priority (`priority` prop) so it is not lazy-loaded *(as of Dec 2026, re-check the prop name for Next.js 16+)*.
   - Remote images need `images.remotePatterns` in `next.config.js` (blocks abuse of your optimiser).
2. **`next/font`**:
   - Downloads Google or local fonts at *build time* and self-hosts them — no request to Google at runtime (faster, better for privacy/GDPR).
   - Adds a size-adjusted fallback font so text does not jump when the web font loads (less CLS).
   - Preloads only the subsets you ask for (`latin`, `devanagari`).

**Worked example — a sale landing page:** Hero banner is a 2.4 MB JPEG at 3000 px. On a 400 px-wide phone, `<Image sizes="100vw">` serves a ~400–800 px WebP — a fraction of the original bytes. Without width/height, text below jumps down when the image loads (CLS); with them, the space is reserved from the first paint.

```jsx
// app/layout.jsx
import { Inter, Noto_Sans_Devanagari } from 'next/font/google';
const inter = Inter({ subsets: ['latin'], display: 'swap', variable: '--font-inter' });
const hindi = Noto_Sans_Devanagari({ subsets: ['devanagari'], weight: ['400', '700'] });

export default function RootLayout({ children }) {
  return <html lang="en" className={`${inter.variable} ${hindi.className}`}>
    <body>{children}</body></html>;
}

// app/page.jsx
import Image from 'next/image';
export default function Home() {
  return <Image src="/diwali-sale-hero.jpg" alt="Diwali sale: up to 60% off"
    width={1200} height={600} sizes="100vw" priority />;
}
```

**What this code does, line by line:**
1. `Inter` and `Noto_Sans_Devanagari` are fetched at build and served from your own domain.
2. `subsets` limits the font files to the scripts the site uses (Latin and Hindi).
3. `display: 'swap'` shows fallback text at once, then swaps to the web font.
4. `variable` exposes the font as a CSS variable for the design system; `className` applies the Hindi font directly.
5. `<Image>` with `width`/`height` reserves a 2:1 box; `sizes="100vw"` tells the browser it fills the screen width so it picks the right file.
6. `priority` preloads the hero (the LCP element) instead of lazy-loading it.
7. `alt` text is real content — required for accessibility and image SEO.

**Common wrong answers / traps:**
- *"`<Image>` everywhere, including the hero, with defaults."* — The hero must not be lazy-loaded.
- *"Link Google Fonts in `<head>`."* — Extra DNS + connection to Google on every visit, and layout shift.
- *"`next/image` makes images small, so size does not matter."* — Oversized `sizes` or `fill` without `sizes` still downloads too much.

> **Say it in the interview (60–90 sec):** "Both exist for Core Web Vitals. `next/image` resizes and converts images to WebP or AVIF, serves the right size per device through `srcset` and `sizes`, lazy-loads off-screen images, and needs width and height, so space is reserved and there is no layout shift. I mark the hero image as priority, since it is usually the LCP element, and allow remote hosts explicitly in `remotePatterns`. `next/font` downloads fonts at build time and self-hosts them, so there is no runtime call to Google, and it adds a size-matched fallback to avoid text jumping. On an Indian site I'd load only the Latin and Devanagari subsets."

## Q19. single-spa, import maps and iframes — when would you use them?
`★☆☆ Good-to-know` · `Asked ~25/100 (est.)` · `India: Service · GCC` · `Also: EU`

**What the interviewer is testing:** Deeper knowledge of non-webpack MFE options, usually in a legacy-migration context.

**Detailed explanation:**
1. **Import maps** are a browser standard: a `<script type="importmap">` that maps bare names (`"react"`, `"@bank/payments"`) to URLs. Remotes ship as native ES modules; changing one URL in the map deploys a new version. No bundler-level federation needed.
2. **single-spa** is a JS router for micro-frontends. Each app registers lifecycle functions (`bootstrap`, `mount`, `unmount`) and an "active when" rule (e.g. path starts with `/loans`). single-spa mounts and unmounts apps on navigation. It has adapters for React, Angular, Vue — so it fits mixed-framework migrations. It is often paired with import maps (SystemJS or native).
3. **iframes** load a whole separate page in a box. Pros: full isolation of CSS, JS and globals; a separate origin can be sandboxed (`sandbox`, CSP) — good for untrusted or vendor content. Cons: no shared routing or history, awkward height sizing, duplicate framework downloads, `postMessage`-only communication, poor accessibility and SEO, slower.

**Worked example:** A bank migrating AngularJS to React. single-spa root config registers `legacy-angular` (active for everything except `/loans`) and `loans-react` (active for `/loans`). Each squad migrates one route at a time — a strangler-fig migration. The KYC vendor's video-verification widget stays in a sandboxed iframe because the bank does not control its code.

```js
// root-config.js (single-spa)
import { registerApplication, start } from 'single-spa';
registerApplication({
  name: 'loans-react',
  app: () => import('@bank/loans'),                 // resolved by the import map
  activeWhen: (loc) => loc.pathname.startsWith('/loans'),
});
start();
```

**What this code does, line by line:**
1. `registerApplication` tells single-spa about one micro-app.
2. `app` lazily imports the app's lifecycle module; the import map turns `@bank/loans` into a CDN URL.
3. `activeWhen` decides when it is mounted; on other paths it is unmounted.
4. `start()` begins routing and mounting.

**Common wrong answers / traps:**
- *"single-spa shares dependencies automatically."* — You configure sharing through the import map.
- *"iframes are fine for internal MFEs."* — The UX cost rarely pays off for code you own.

> **Say it in the interview (60–90 sec):** "Import maps are a browser standard that map package names to URLs, so remotes can ship as native ES modules and you deploy by changing a URL. single-spa is a router for micro-frontends: each app exposes mount and unmount lifecycles and an active-when rule, and it has adapters for React, Angular and Vue — which makes it a strong fit for a strangler-fig migration off a legacy framework. iframes give the strongest isolation and I use them for untrusted vendor widgets like a KYC video check, but for our own code the costs — no shared routing, sizing pain, duplicate downloads, postMessage-only communication — are too high."

## Q20. What was the 2025 Next.js middleware bypass, and what is the lesson?
`★☆☆ Good-to-know` · `Asked ~20/100 (est.)` · `India: GCC · Mid-product` · `Also: EU · US`

**What the interviewer is testing:** Security awareness — defence in depth, not trivia.

**Detailed explanation:**
1. In March 2025 a critical vulnerability, CVE-2025-29927, was disclosed in Next.js middleware.
2. Next.js used an internal header, `x-middleware-subrequest`, to stop middleware from calling itself in a loop. An attacker could send that header from outside, and Next.js would skip middleware for the request.
3. Apps that did auth *only* in middleware exposed protected pages to anyone who added the header.
4. Fixed versions were released for the 12.x–15.x lines (15.2.3, 14.2.25, 13.5.9, 12.3.5). Mitigation for unpatched apps: strip that header at the proxy/CDN. Vercel-hosted apps were not affected *(as reported at the time; check the advisory)*.
5. Lesson: middleware is a convenience layer. Every page, Server Action and route handler must check the session itself.

**Worked example:**
1. App protects `/admin` only in middleware.
2. Attacker sends `GET /admin` with the internal header set.
3. Vulnerable version skips middleware → admin page renders.
4. App with `requireUser()` + role check in the page → still 401/redirect, even though middleware was skipped.

**Common wrong answers / traps:**
- *"Upgrade and you are safe forever."* — The next bypass may be a matcher gap; keep data-layer checks.
- *"Only self-hosted apps need to care."* — Hosting reduced exposure for some; the design lesson applies to all.

> **Say it in the interview (60–90 sec):** "In March 2025, CVE-2025-29927 showed that sending Next.js's internal `x-middleware-subrequest` header could make the framework skip middleware entirely. Any app that did authorisation only in middleware exposed its protected pages. Patches came out for 12 through 15, and the quick mitigation was stripping that header at the edge. The lesson I take is defence in depth: middleware is a cheap first gate for redirects, but every page, Server Action and route handler verifies the session and the user's permission itself, so a bypass in one layer does not become a data leak."

## Q21. What exactly changed in Next.js 15 and 16 caching and routing APIs?
`★☆☆ Good-to-know` · `Asked ~35/100 (est.)` · `India: GCC · Mid-product` · `Also: EU · US` · `Trend: rising → HOT 2027`

**What the interviewer is testing:** Up-to-date version knowledge — usually asked as a follow-up to Q5. *(All facts here as of Dec 2026 — re-check the release notes before quoting.)*

**Detailed explanation:**

```mermaid
flowchart TD
  A["Next.js 14"] -->|"fetch cached by default"| B["Many stale-data surprises"]
  B --> C["Next.js 15"]
  C -->|"fetch, GET handlers, router cache uncached by default"| D["Opt in to cache"]
  D --> E["Next.js 16 Cache Components"]
  E -->|"use cache, cacheLife, cacheTag"| F["Dynamic by default, cache explicitly"]
```

1. **Next.js 15 (Oct 2024):** `fetch`, GET route handlers and client navigations are not cached by default; opt in with `cache: 'force-cache'` or `revalidate`. `cookies()`, `headers()`, `params` and `searchParams` became async.
2. **Next.js 16 (Oct 2025):** turn on `cacheComponents: true`. Everything is dynamic unless marked `'use cache'` (file, component or function). Set lifetime with `cacheLife('hours')`, label with `cacheTag('x')`. Uncached data must sit inside `<Suspense>`, so the static shell streams first.
3. **After a write in 16:** `updateTag(tag)` inside a Server Action — read-your-own-writes (the user sees their change at once). `revalidateTag(tag, 'max')` — stale-while-revalidate background refresh (the single-argument form is deprecated). `revalidatePath(path)` for a route. `router.refresh()` reloads the current route on the client.
4. **Middleware renamed:** `middleware.ts` → `proxy.ts`, exported function `proxy`.
5. Latest stable line is 16.x; no Next.js 17 yet.

**Worked example:**

```jsx
import { cacheLife, cacheTag } from 'next/cache';
export async function getFxRates() {
  'use cache';
  cacheLife('hours');
  cacheTag('fx-rates');
  return db.fxRate.findMany();     // shared data only, never per-user
}

// in the admin Server Action after saving
updateTag('fx-rates');             // admin sees the new rate immediately
```

**What this code does, line by line:**
1. `'use cache'` makes the function's return value cacheable (its arguments become part of the key).
2. `cacheLife('hours')` picks a built-in lifetime profile.
3. `cacheTag('fx-rates')` labels the entry for later invalidation.
4. `updateTag('fx-rates')` in the action expires the entry and makes the next read fresh for the writing user.

**Common wrong answers / traps:**
- *"`'use cache'` on a function that reads cookies."* — Per-user data must not be cached; Next.js blocks cookies inside `'use cache'`.
- *"`revalidateTag` and `updateTag` are the same."* — `updateTag` is immediate for the writer (actions only); `revalidateTag(tag, 'max')` refreshes in the background.

> **Say it in the interview (60–90 sec):** "Next 14 cached fetch by default. Next 15 flipped it — fetch, GET route handlers and client navigations are uncached unless I opt in — and made cookies, headers and params async. Next 16 adds Cache Components: with `cacheComponents` on, everything is dynamic and I mark shared data with `'use cache'`, give it a lifetime with `cacheLife` and a label with `cacheTag`. After a write, `updateTag` in the Server Action gives the user their own write immediately, while `revalidateTag` with the `'max'` profile refreshes in the background. Middleware was also renamed to `proxy`. I always say 'as of' when quoting these, because the APIs moved fast."

---

# Grill drills

### Grill: Stale data in Next.js
1. *"User saves the profile, sees the old name — why?"* → A cache was not cleared after the write: no `revalidateTag`/`revalidatePath` in the Server Action.
2. *"Which cache?"* → Usually the Data Cache entry (tagged fetch or `'use cache'`), sometimes the Full Route Cache for a static page, or the browser Router Cache on back navigation.
3. *"Fix it."* → `revalidateTag` or `revalidatePath` inside the Server Action (Next 16: `updateTag` for read-your-own-writes); `router.refresh()` on the client if needed.
4. *"User A sees user B's balance!"* → Per-user data went into a shared cache. Never cache per-user data; keep it dynamic (`no-store`, cookies).
5. *"It broke after upgrading 14 → 15."* → `fetch` is no longer cached by default; opt in with `force-cache` or `revalidate` where you relied on it.
6. *"How do you test caching?"* → `next build && next start` locally — dev mode does not cache like production; check the build output for static vs dynamic routes.

### Grill: Micro-frontends
1. *"Why MFEs here?"* → Several teams need independent releases on one product; clear domain split.
2. *"Console says 'Invalid hook call' after adding a remote."* → Two React copies; make `react` and `react-dom` shared singletons.
3. *"A remote's CDN is down."* → Error boundary + Suspense + timeout per remote; shell shows a fallback card and logs per remote.
4. *"A remote needs the logged-in user."* → Shell passes a token getter, tenant id and locale — not its store.
5. *"Teams want different React versions."* → Shell owns the React version; remotes declare `requiredVersion` ranges; planned upgrade windows.
6. *"How do you know it became a distributed monolith?"* → Count lockstep deploys; if one change forces others to redeploy, the boundaries are wrong.

### Grill: Hydration
1. *"Page visible at 0.5 s, button works at 2 s — why?"* → Server HTML painted first; JS still downloading and hydrating.
2. *"How do you shrink that gap?"* → Smaller client boundaries, code-split widgets, Server Components for display-only parts.
3. *"Console shows 'Hydration failed'."* → First client render differs from server: time zone, `Math.random`, `window`/`localStorage` in render.
4. *"Fix for a timestamp?"* → Format with a fixed `timeZone`, or set it in `useEffect`; `suppressHydrationWarning` only for a live clock.
5. *"Errors only for some users."* → Browser extensions editing the DOM, or locale differences — check user agents in error logs.

---

## Cheat sheet

```mermaid
flowchart LR
  B["Browser - Router Cache, hydrated client leaves"] --> MW["Middleware - cookie check, redirect, locale"]
  MW --> RSC["Server Components - fetch, render, stream"]
  RSC --> DC["Data Cache - shared data only, tagged"]
  DC --> API["DB or API"]
  SA["Server Action - auth, validate, write, revalidate"] --> DC
```

1. Rendering mode = where and when HTML is made: CSR (browser), SSR (per request), SSG (build), ISR (build + background refresh).
2. Server Components run only on the server, ship no JS, can read DB and secrets; no state or effects.
3. `'use client'` marks a boundary — that file and its imports ship; put it on leaves; pass server output as `children`.
4. RSC payload = the streamed description of the server-rendered tree plus client-component slots and props.
5. Hydration attaches handlers to server HTML; mismatch = first client render differs (time zone, random, `window`).
6. Four caches: Router (browser), Full Route (static pages), Request Memoization (one render), Data Cache (across users).
7. Next 15: `fetch` uncached by default. Never cache per-user data. Test caching with `next build && next start`.
8. Server Action = public POST endpoint: auth, ownership, Zod, write, revalidate.
9. Middleware = cheap gate (cookies, redirects, locale); real auth lives in the data layer.
10. MFEs solve team scaling: shell + remotes via `remoteEntry.js`, React singleton, error boundary + Suspense + timeout per remote.

**Top 5 questions:** Q1 (render modes), Q2 (RSC vs SSR), Q5 (caching), Q8 (when MFE), Q13 (getServerSideProps vs getStaticProps).

## Revision ladder

- **Day 1:** C1, C2, C3 quick checks · say Q1, Q2, Q3 aloud · redo the C3 Spot the bug.
- **Day 3:** C4, C7 quick checks · redo the C4 Predict and C7 Spot the bug · say Q5, Q6, Q13, Q15.
- **Day 7:** C5, C6 quick checks · Draw from memory (MFE shell) · say Q8, Q9, Q10 · skim Q4, Q7, Q11, Q12, Q14, Q16–Q18.
