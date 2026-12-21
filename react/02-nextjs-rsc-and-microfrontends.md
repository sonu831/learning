# Next.js and Micro-Frontends

> **Tracking:** `Version: v2.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`

**Why this chapter matters:** GCCs and mid-product firms ask "SSR vs SSG vs RSC?" and "why is my Next.js data stale?" in most full-stack lead loops. Service companies and banks ask micro-frontends (MFE) as architecture. Dubai/EU/US add more trade-offs.

**Read first (must-know):** C1–C5, Q1, Q2, Q3, Q5, Q6, Q8, Q9, Q10 · **Skip if short on time:** Q4, Q7, Q11, Q12

# Part A — Concepts in plain English

## C1. Rendering modes: CSR, SSR, SSG, ISR, RSC

> **Think first:** A bank's "Rates" page has a static header, hourly FX rates and "Your accounts". Should the whole page use one rendering mode?

- **What it is:** *Where and when* HTML is made. CSR (client-side rendering) builds it in the browser. SSR (server-side rendering) builds it per request. SSG (static site generation) builds it once at deploy. ISR (incremental static regeneration) is SSG that refreshes in the background. RSC (React Server Components) run only on the server and send no component JS.
- **Why we need it:** One mode does not fit every page: marketing should be static and instant; a balance must be fresh and private.
- **Picture it:** CSR = a flat-pack cupboard you assemble at home. SSR = the shop builds one per order. SSG = ready-made stock. ISR = stock re-made every hour. RSC = the shop keeps the heavy tools and ships only the finished cupboard.

```mermaid
flowchart TD
  A["What does this section need?"] -->|"same for all, rarely changes"| F["SSG"]
  A -->|"same for all, changes hourly"| G["ISR or cached component"]
  A -->|"per user or per request"| H["SSR with Server Components, streamed"]
  A -->|"heavy interactivity"| I["Client Component (CSR inside the page)"]
```

| Mode | HTML made | Good for | Cost |
|---|---|---|---|
| CSR | In browser | Dashboards behind login | Slow first paint, weak SEO |
| SSR | Per request | Personal, fresh pages | Server load, TTFB |
| SSG | At build | Docs, marketing | Stale until rebuild |
| ISR | Build + background refresh | Catalogues, rates | Few seconds stale |
| RSC | Server, no JS shipped | Data-heavy parts of any page | Needs App Router |

**How it works:** In the App Router these are not separate apps — one page mixes them. Server Components fetch data and render; Client Components hydrate (attach event handlers) only where needed. Streaming sends the shell first and fills `<Suspense>` slots as data arrives.

**Example:** A bank's "Rates" page: header static, FX table refreshed hourly (cached), "Your accounts" streamed per user, the calculator a small Client Component.

- **Real use case:** E-commerce product pages: ISR for product detail, client-side cart.
- **From my projects:** The TELUS 70+ language translation platform was built on Next.js; static shells with per-request data keep first paint fast across locales.

> **Fun fact:** Next.js was first released in October 2016 by ZEIT — the company renamed itself Vercel in 2020.

> **Quick check:**
> 1. Which mode builds HTML once at deploy time?
> 2. True or false: SSR ships no component JS to the browser — why?
> 3. A product catalogue whose prices change every hour. Which mode?

> **Answers:** 1. SSG. 2. False — SSR still ships the JS to hydrate; RSC is the one that ships none. 3. ISR (or a cached component).

## C2. App Router: Server vs Client Components

> **Think first:** A partner API key must be sent with every offers request. Is it safe to call that API from a component that runs in the browser?

- **What it is:** The App Router maps folders to routes (`app/accounts/page.tsx`) with special files: `layout`, `loading`, `error`, `not-found`. Every component is a Server Component unless the file starts with `'use client'`.
- **Why we need it:** Server Components can read the DB and secrets directly and send zero JS. Client Components are needed only for state, effects, events and browser APIs.
- **Picture it:** A restaurant: the kitchen (server) cooks; the waiter (client) only handles what happens at your table.

```mermaid
flowchart TD
  L["layout.tsx (server)"] --> P["page.tsx (server, fetches data)"]
  P --> T["AccountTable (server)"]
  P --> F["FilterBar 'use client'"]
  P --> S["Suspense + loading.tsx"]
```

**How it works:** `'use client'` marks a *boundary*; everything imported below it becomes client code. A Client Component cannot import a Server Component, but can receive one as `children`. Props crossing the boundary must be serialisable (no functions, except Server Actions). Push `'use client'` down to the leaves.

**Example:**
```tsx
// app/accounts/page.tsx  (Server Component)
export default async function Page() {
  const accounts = await db.account.findMany();       // runs on server only
  return <><FilterBar /><AccountTable rows={accounts} /></>;
}
```

- **Real use case:** A loan dashboard: data tables as Server Components, only the filter and chart tooltips as client.
- **From my projects:** On a Next.js platform like the TELUS translation app, pushing `'use client'` down to the interactive widgets is how I'd cut the JS shipped for text-heavy pages.

> **Spot the bug:** (a secret in a client component)

```tsx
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

> **Answers:** `NEXT_PUBLIC_` vars are inlined into the client bundle — anyone can read the key in DevTools. Fix: fetch in a Server Component (or Server Action) with a server-only `PARTNER_KEY`, and add `import 'server-only'`.

> **Quick check:**
> 1. What is every App Router component unless the file says `'use client'`?
> 2. True or false: a Client Component can `import` a Server Component — why?
> 3. A page has a big table and one small filter dropdown. Where does `'use client'` go?

> **Answers:** 1. A Server Component. 2. False — pass the Server Component in as `children` instead. 3. Only on the filter (the leaf), not on the page.

## C3. Data fetching and caching *(as of Dec 2026)*

> **Think first:** A user updates their profile name, goes back, and still sees the old name. Which piece of the app is "remembering" it?

- **What it is:** Next.js can cache fetched data, rendered output and visited routes. The defaults changed a lot across versions — the #1 cause of "stale data" bugs.
- **Why we need it:** Caching makes pages fast and cheap. Caching the wrong thing shows one user's data to another, or old data after a save.
- **Picture it:** A railway enquiry board. Train timings (static) can be printed; live seat availability (dynamic) must be checked each time.

```mermaid
flowchart TD
  A["Next.js 14"] -->|"fetch cached by default"| B["Many stale-data surprises"]
  B --> C["Next.js 15"]
  C -->|"fetch, GET handlers, router cache uncached by default"| D["Opt in to cache"]
  D --> E["Next.js 16 Cache Components"]
  E -->|"use cache, cacheLife, cacheTag"| F["Dynamic by default, cache explicitly"]
```

**How it works:**
- **Next.js 15** (Oct 2024): `fetch`, GET route handlers and client navigations are *not* cached by default; opt in with `cache: 'force-cache'`. `cookies()`, `headers()`, `params` became async.
- **Next.js 16** (Oct 2025): turn on `cacheComponents: true`. Everything is dynamic unless marked `'use cache'` (file, component or function). Set lifetime with `cacheLife('hours')`, label with `cacheTag('x')`. Uncached data must sit inside `<Suspense>`, so the static shell streams first.
- After a write: `updateTag(tag)` in a Server Action (user sees their own write at once), `revalidateTag(tag, 'max')` for background refresh, `revalidatePath(path)` for a route. Latest stable line is 16.x; no Next.js 17 yet.
- Name the four layers when asked: **Request Memoization** (same `fetch` deduped within one render), **Data Cache** (fetch results on the server across requests and users), **Full Route Cache** (built HTML + RSC payload), **Router Cache** (visited pages in browser memory — `router.refresh()` reloads the current route).

**Example:**
```tsx
import { cacheLife, cacheTag } from 'next/cache';
export async function getFxRates() {
  'use cache';
  cacheLife('hours'); cacheTag('fx-rates');
  return db.fxRate.findMany();   // shared data only, never per-user
}
```

- **Real use case:** A bank's public FX rates cached hourly; account balance never cached.
- **From my projects:** For the TELUS translation platform, language lists are perfect cache candidates; user translations are not.

> **Predict the output:** USD/INR is 83.10 when this is first rendered. An admin changes it to 83.40. A user reloads. What shows?

```tsx
// app/rates/page.tsx (Server Component)
export default async function Page() {
  const res = await fetch(FX_URL, { cache: 'force-cache', next: { tags: ['fx'] } });
  const fx = await res.json();
  return <p>USD/INR {fx.usdInr}</p>;
}
```

> **Answers:** Still 83.10 — `force-cache` keeps the result in the Data Cache. It changes only after `revalidateTag('fx', 'max')` / `updateTag('fx')` runs (e.g. in the admin's Server Action).

> **Real interview moment:** GCC loops love "the user updated their profile but still sees the old name — why?". The follow-up is usually "what changed in Next.js 15 and 16?" — know the defaults by version.

> **Quick check:**
> 1. Name the four Next.js cache layers.
> 2. True or false: in Next.js 15, `fetch` is cached by default — why?
> 3. The FX rates are public; the account balance is per user. Which one gets `'use cache'`?

> **Answers:** 1. Request Memoization, Data Cache, Full Route Cache, Router Cache. 2. False — 15 flipped the default; you opt in with `force-cache`. 3. Only the FX rates; never cache per-user data.

## C4. Server Actions and middleware (proxy)

> **Think first:** Your "Delete payee" button is hidden for normal users. Can a normal user still trigger the delete?

- **What it is:** A Server Action is an async server function (`'use server'`) you call from a form or button — no hand-written API route. Middleware runs *before* a request reaches a route; in Next.js 16 it is renamed `proxy.ts` *(as of Dec 2026)*.
- **Why we need it:** Actions remove boilerplate for mutations and work even before JS loads. Proxy handles redirects, auth gates, locale and A/B routing at the edge of your app.
- **Picture it:** A Server Action is the bank's drop box — you drop a form, the back office processes it. Proxy is the guard at the gate checking IDs.

```mermaid
sequenceDiagram
  participant U as Browser
  participant P as proxy.ts
  participant A as Server Action
  U->>P: POST form
  P->>A: cookie ok, pass through
  A->>A: auth, zod validate, write DB
  A-->>U: updateTag, fresh UI
```

**How it works:** An action is a public POST endpoint — always check auth and validate input (Zod) *inside* it. Next.js checks Origin vs Host to block CSRF on actions. Keep proxy light: cookie check, redirect, rewrite, headers — no heavy DB calls. Real auth checks still belong in the data layer.

**Example:**
```ts
'use server';
import { updateTag } from 'next/cache';
export async function saveName(prev, formData) {
  const user = await requireUser();                     // auth every time
  const name = z.string().min(1).parse(formData.get('name'));
  await db.user.update({ where: { id: user.id }, data: { name } });
  updateTag(`profile-${user.id}`);
  return { error: null };
}
```

- **Real use case:** Locale detection in proxy for a multilingual site: `/` → `/hi-IN` based on `Accept-Language`.
- **From my projects:** A 70+ language platform like the TELUS one is exactly where locale routing before render pays off.

> **Quick check:**
> 1. What is `middleware.ts` called in Next.js 16?
> 2. True or false: a Server Action is private because only your form calls it — why?
> 3. You want `/` to go to `/hi-IN` for Hindi browsers. Proxy or Server Action?

> **Answers:** 1. `proxy.ts`. 2. False — it is a public POST endpoint; check auth and validate (Zod) inside it. 3. Proxy — redirect on `Accept-Language` before the route.

## C5. Micro-frontends: when, and how (Module Federation)

> **Think first:** Payments, cards and loans teams all wait for one release train every two weeks. Is that a code problem or a team problem?

- **What it is:** Splitting one web app into smaller apps owned by different teams, stitched together at runtime by a *host/shell*. Module Federation lets one build load code from another build at runtime.
- **Why we need it:** It solves an *org* problem, not a speed problem. With 4–6 teams on one SPA, every release waits for everyone; MFEs give each team its own repo, pipeline and deploy.
- **Picture it:** A mall. The mall (shell) owns the building, security and signboards. Each shop (remote) runs its own staff and opening hours.

```mermaid
flowchart TD
  S["Shell: auth, nav, layout, error boundaries"] --> R1["Payments remote"]
  S --> R2["Accounts remote"]
  S --> R3["Admin remote"]
  DS["Design system (versioned package)"] -.-> S
  SH["Shared singletons: react, react-dom"] -.-> S
```

**How it works:** Remotes expose modules through `remoteEntry.js`; the shell loads them lazily. `react` and `react-dom` must be `singleton: true` — two React copies break hooks. Wrap each remote in an error boundary + `Suspense` + timeout so one broken remote never blanks the shell. For the Next.js App Router, Module Federation has no official support (community plugins mainly target the Pages Router); the option Next.js documents is **Multi-Zones** — separate Next apps under one domain *(as of Dec 2026 — re-check before quoting)*.

**Example:**
```js
new ModuleFederationPlugin({
  name: 'shell',
  remotes: { payments: 'payments@https://cdn.example.com/payments/remoteEntry.js' },
  shared: {
    react: { singleton: true, requiredVersion: '^19.0.0' },
    'react-dom': { singleton: true, requiredVersion: '^19.0.0' },
  },
});
```

- **Real use case:** A digital-banking portal where payments, cards and loans teams release on different days.
- **From my projects:** I built the Fuel-ix shared UI design system at TELUS (with MFE module sharing). A versioned design system is what keeps separately deployed remotes looking like one product.

> **Fun fact:** The term "micro frontends" first appeared in the ThoughtWorks Technology Radar in November 2016.

> **Quick check:**
> 1. Which two packages must be `singleton: true` in Module Federation?
> 2. True or false: MFEs are mainly a way to make the app faster — why?
> 3. The payments remote's CDN is down. What should the user see?

> **Answers:** 1. `react` and `react-dom`. 2. False — they solve team independence; bundles can even grow. 3. A fallback card — error boundary + `Suspense` + timeout per remote.

> **Draw from memory:** The micro-frontend shell. Must show: shell (auth, nav, layout, error boundaries), three remotes (payments, accounts, admin), versioned design system, shared singletons (react, react-dom). Check against the diagram in C5.

## C6. Avoiding a distributed monolith

> **Think first:** The cards team's small fix forces payments and loans to redeploy too. What did the teams share that they should not have?

- **What it is:** A distributed monolith is MFEs that *look* separate but must deploy together — the worst of both worlds.
- **Why we need it:** If one team's change forces three other teams to redeploy, you paid the MFE cost and got no independence.
- **Picture it:** Separate shops that share one cash counter — when the counter is down, the whole mall stops.

```mermaid
flowchart TD
  A["Shared store across remotes"] --> X["Distributed monolith"]
  B["Lockstep deploys, cross-remote imports"] --> X
  C["URL state, typed events"] --> Y["Independent MFEs"]
  D["Contract tests, versioned design system"] --> Y
```

**How it works:** Communicate through the URL, small typed `CustomEvent`s, or props from the shell — never a shared Redux store. Pass only auth token, tenant id and locale from the shell. Each remote has its own CI/CD, contract tests and rollback. Isolate CSS with CSS Modules, prefixes or `@layer`; theme with CSS variables (tokens).

**Example:** `window.dispatchEvent(new CustomEvent('payments:done', { detail: { txnId } }))` — Accounts listens and refetches its balance. No shared state, no import between remotes.

- **Real use case:** A bank's cards team ships a fix on Tuesday without touching payments or loans.
- **From my projects:** The Fuel-ix (TELUS) design system rule applies here: version it so each app upgrades on its own schedule — that keeps MFEs independent.

> **Real interview moment:** Bank and service-company architect rounds often flip it: "when would you NOT use micro-frontends?". Strong answer: a small team, one release train, or no clear domain split.

> **Quick check:**
> 1. Name two safe ways for remotes to talk to each other.
> 2. True or false: a shared Redux store across remotes is fine if it is typed — why?
> 3. Two remotes both style `.card` and clash. Give one fix.

> **Answers:** 1. URL state, typed `CustomEvent`s (or props from the shell). 2. False — it couples their deploys (a distributed monolith). 3. CSS Modules or prefixes, `@layer`, tokens as CSS variables.

# Part B — Interview questions

## Q1. CSR vs SSR vs SSG vs ISR — which when?
`★★★ Must-know` · `Asked ~80/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Concept:** C1 · **In one line:** Static if same for all, ISR if it changes on a schedule, SSR for per-user, CSR for interactive areas behind login.

> **Say it:** "I decide per page, even per section. Marketing and docs are static. Catalogue or rates pages use ISR or a cached component. Anything per user is rendered on the server and streamed with Suspense. Heavy interactive widgets are small Client Components. For a multilingual Next.js app like the TELUS translation platform, I'd keep static shells and stream the per-request data."

- *Trap:* "SEO for a CSR app?" → Weak; crawlers may not run JS well. Use SSR/SSG plus `generateMetadata`.

## Q2. What are React Server Components? RSC vs SSR?
`★★★ Must-know` · `Asked ~75/100 (est.)` · `India: GCC · Mid-product` · `Also: Dubai · EU · US` · `Trend: rising → HOT 2027`

**Concept:** C1, C2 · **In one line:** SSR makes HTML but still ships component JS to hydrate; RSC run only on the server and ship no JS.

> **Say it:** "SSR renders HTML on the server, then the browser downloads the same components to hydrate. Server Components never go to the browser — they can query the DB directly and send only the rendered result. In the App Router, both work together: Server Components for data and layout, Client Components at the leaves."

- *Trap:* "Can a Server Component use `useState`?" → No; no state, effects or browser APIs.

## Q3. When do you add 'use client'?
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: GCC · Mid-product` · `Also: EU · US` · `Trend: rising → HOT 2027`

**Concept:** C2 · **In one line:** Only for state, effects, events or browser APIs — and as low in the tree as possible.

> **Say it:** "Everything in the App Router is a Server Component by default, so I add `'use client'` only when I need state, effects, event handlers or browser APIs. It marks a boundary — everything imported below becomes client JS — so I push it down to the leaf widget, like a filter bar, not the whole page. If a client wrapper needs server content inside, I pass it as `children`."

- *Trap:* "Server Component inside a Client Component?" → Not by import; pass it as `children`.

## Q4. What is hydration? Why hydration mismatch errors?
`★★☆ Should-know` · `Asked ~55/100 (est.)` · `India: GCC · Mid-product` · `Also: EU`

**Concept:** C1 · **In one line:** Hydration attaches React to server HTML; a mismatch happens when server and client render differently (`Date.now()`, `window`, locale).

- *Trap:* "Fix?" → Render browser-only values in `useEffect`, or make them a Client Component with a stable first render.

## Q5. How does caching work in Next.js 15 and 16? Why stale data?
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: GCC · Mid-product` · `Also: EU · US` · `Trend: rising → HOT 2027`

**Concept:** C3 · **In one line:** 15 stopped caching `fetch` by default; 16 adds Cache Components — dynamic by default, cache explicitly with `'use cache'`.

> **Say it:** "Next 14 cached `fetch` by default, which caused stale-data surprises. Next 15 flipped that — nothing cached unless I opt in. In Next 16 I enable Cache Components and mark shared data with `'use cache'`, `cacheLife` and `cacheTag`. After a write I call `updateTag` in the Server Action. Per-user data like balances is never cached."

- *Trap:* "User saves profile, goes back, sees old name?" → Missing `updateTag`/`revalidatePath` after the action.

## Q6. What are Server Actions? Are they secure?
`★★★ Must-know` · `Asked ~60/100 (est.)` · `India: GCC · Mid-product` · `Also: EU · US` · `Trend: rising → HOT 2027`

**Concept:** C4 · **In one line:** Server functions called from forms; each is a public POST endpoint, so auth and validate inside every action.

> **Say it:** "A Server Action is an async function marked `'use server'` that a form or button can call directly, so I skip writing an API route for mutations. But under the hood it is a public POST endpoint, so inside every action I check the session, validate input with Zod and check permissions. Next.js blocks cross-site calls by comparing Origin and Host, but that does not replace my own auth checks."

- *Trap:* "Hidden button means safe?" → No; anyone can call the action. Check permissions server-side.

## Q7. Middleware (proxy.ts) — what for?
`★★☆ Should-know` · `Asked ~50/100 (est.)` · `India: GCC · Mid-product` · `Also: EU`

**Concept:** C4 · **In one line:** Runs before routes: redirects, cookie checks, locale, rewrites. Renamed `proxy.ts` in Next.js 16 *(as of Dec 2026)*.

- *Trap:* "Is middleware enough for auth?" → No; also check in the data layer (a 2025 middleware bypass CVE proved this).

## Q8. When are micro-frontends justified?
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Concept:** C5 · **In one line:** When several teams need independent releases on one product; not for speed, not for small teams.

> **Say it:** "MFEs solve team scaling, not performance. If four or more teams own clear domains and are blocked by each other's releases, MFEs help. For one or two teams, a monorepo with shared packages is simpler. I keep a thin shell for auth, nav and error boundaries, and each remote owns its domain end to end."

- *Trap:* "Downsides?" → Bigger bundles if deps are not shared, version drift, harder local dev and E2E testing.

## Q9. Module Federation and shared singletons
`★★★ Must-know` · `Asked ~60/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU`

**Concept:** C5 · **In one line:** Builds load each other's modules at runtime; `react`/`react-dom` must be singletons so only one React runs.

> **Say it:** "Module Federation lets the shell load code from a separately built and deployed remote at runtime, through its `remoteEntry.js`. The key setting is `shared` — `react` and `react-dom` must be singletons, otherwise two React copies give 'Invalid hook call'. I wrap every remote in an error boundary, `Suspense` and a timeout, so if one remote's CDN is down the shell shows a fallback card instead of a blank page."

- *Trap:* "Remote's CDN is down?" → Error boundary + Suspense + timeout per remote; shell shows a fallback card.

## Q10. How do MFEs communicate without a distributed monolith?
`★★★ Must-know` · `Asked ~60/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU`

**Concept:** C6 · **In one line:** URL state, typed custom events, minimal shell context; no shared store, no cross-remote imports, own pipelines.

> **Say it:** "I treat each remote like a microservice: its own repo, pipeline, contract tests and rollback. They talk via the URL, typed custom events or props from the shell — never a shared Redux store. Shared things are only the design system and React as versioned singletons, so each app can upgrade on its own schedule."

- *Trap:* "Two remotes both define `.card` CSS?" → CSS Modules or prefixes, `@layer`, tokens as CSS variables.

## Q11. Module Federation vs monorepo vs iframe vs single-spa
`★★☆ Should-know` · `Asked ~45/100 (est.)` · `India: Service · GCC` · `Also: EU`

**Concept:** C5 · **In one line:** Monorepo (Turborepo, Nx) = build-time sharing, simplest; Module Federation (Webpack, Rspack, Vite plugin) = runtime sharing with singleton negotiation; import maps / single-spa = framework-agnostic, mix frameworks; iframe = hard isolation, poor UX.

- *Trap:* "Next.js App Router + MFE?" → Prefer Multi-Zones or build-time packages; Module Federation has no official App Router support *(as of Dec 2026)*.

## Q12. App Router vs Pages Router
`★★☆ Should-know` · `Asked ~45/100 (est.)` · `India: Service · Mid-product` · `Also: EU` · `Trend: rising → HOT 2027`

**Concept:** C2 · **In one line:** App Router = Server Components, nested layouts, streaming, Server Actions; Pages Router = `getServerSideProps`/`getStaticProps`, all client components.

- *Trap:* "Migrate all at once?" → No; both routers can live in one app — move route by route.

## Quick revision (end of chapter)

| Question | One-line answer | ★ | Asked (est.) |
|---|---|---|---|
| Q1 Render modes | Static, ISR, SSR, CSR per section | ★★★ | ~80 |
| Q2 RSC vs SSR | RSC ship no JS; SSR hydrates | ★★★ | ~75 |
| Q3 use client | Leaves only; children for server parts | ★★★ | ~70 |
| Q4 Hydration | Server and client must render same | ★★☆ | ~55 |
| Q5 Caching | 15 uncached; 16 'use cache' explicit | ★★★ | ~70 |
| Q6 Server Actions | Public POST: auth + validate inside | ★★★ | ~60 |
| Q7 proxy.ts | Light pre-route logic, not full auth | ★★☆ | ~50 |
| Q8 MFE when | Team independence, not speed | ★★★ | ~70 |
| Q9 Federation | Runtime sharing; React singleton | ★★★ | ~60 |
| Q10 MFE comms | URL, events; no shared store | ★★★ | ~60 |
| Q11 MFE options | Monorepo, Federation, single-spa, iframe | ★★☆ | ~45 |
| Q12 App vs Pages | RSC + layouts vs getServerSideProps | ★★☆ | ~45 |

# Grill drill

### Grill: Stale data in Next.js
1. *"User saves the profile, sees the old name — why?"* → A cache was not invalidated after the write.
2. *"Which cache?"* → A `'use cache'`/Data Cache entry, the Full Route Cache, or the browser Router Cache.
3. *"Fix it."* → `updateTag` or `revalidatePath` inside the Server Action; `router.refresh()` on the client if needed.
4. *"User A sees user B's balance!"* → Per-user data went into a shared cache. Never cache per-user data; keep it dynamic.
5. *"It broke after upgrading 14 → 15."* → `fetch` is no longer cached by default; opt in where you relied on it.
6. *"How do you test caching?"* → `next build && next start` locally — dev mode does not cache like production.

### Grill: Micro-frontends
1. *"Why MFEs here?"* → Several teams need independent releases on one product.
2. *"Console says 'Invalid hook call' after adding a remote."* → Two React copies; make `react` and `react-dom` shared singletons.
3. *"A remote's CDN is down."* → Error boundary + Suspense + timeout; shell shows a fallback card.
4. *"A remote needs the logged-in user."* → Shell passes a token getter, tenant id and locale — not its store.
5. *"Teams want different React versions."* → Shell owns the React version; remotes declare `requiredVersion` ranges; planned upgrade windows.
6. *"How do you know it became a distributed monolith?"* → Count lockstep deploys; if one change forces others to redeploy, the boundaries are wrong.
