# Frontend Architecture, Performance, Security and Testing

> **Tracking:** `Version: v2.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`

**Why this chapter matters:** For lead roles the frontend round moves from "what is a hook" to "how will you make this fast, safe, accessible and testable for many teams". GCCs and banks ask security and Web Vitals; AI consultancies ask for a streaming chat UI. Basics live in [JS Core](../../JS/01-js-core-closures-this-prototypes-qna.md), [React Core](../../react/01-react-core-hooks-and-fiber-qna.md) and [Next.js](../../react/02-nextjs-rsc-and-microfrontends.md).

**Read first (must-know):** C1, C2, C3, C5, C6, C7, C8, Q1–Q6, Q8–Q11, Q13 · **Skip if short on time:** Q12, Q14

# Part A — Concepts in plain English

## C1. Core Web Vitals: LCP, INP, CLS

> **Think first:** Users say the Alkami login page "feels slow", but Lighthouse shows 95. How would you turn "feels slow" into a number?

- **What it is:** Three Google numbers for real user experience. LCP (Largest Contentful Paint) = how fast the main content shows. INP (Interaction to Next Paint) = how fast the page reacts to a click or key. CLS (Cumulative Layout Shift) = how much the page jumps.
- **Why we need it:** "The app feels slow" becomes a number you can fix and track; it also affects Google ranking.
- **Picture it:** A restaurant. LCP = how soon the main dish comes. INP = how fast the waiter comes when you call. CLS = the table shaking while you eat.

```mermaid
flowchart TD
  A["Slow page"] --> B["LCP over 2.5s"]
  A --> C["INP over 200ms"]
  A --> D["CLS over 0.1"]
  B --> E["CDN, stream SSR, preload hero image, defer JS"]
  C --> F["Split long tasks, useTransition, Web Worker"]
  D --> G["Set width and height, reserve slots, font-display"]
```

**How it works:** "Good" = LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 at the 75th percentile of real users. Lighthouse (lab) finds causes; RUM (Real User Monitoring — the `web-vitals` library, CrUX) tells the truth. Fix the worst one first (inline critical CSS, preload, stream above-the-fold data instead of client fetch waterfalls), then add a budget in CI.

**Example:** Login page LCP is 4.1 s = 1.2 s server time + 900 KB PNG hero + 300 KB blocking JS. Fix: cache HTML at the CDN, AVIF hero with `fetchpriority="high"`, defer analytics. Measure after each step.

- **Real use case:** A bank's account page had bad INP because a 2,000-row table re-rendered on every filter key.
- **From my projects:** The TELUS 70+ language Next.js platform needed fast LCP in every locale, so server rendering and static shells mattered.

> **Fun fact:** INP replaced FID (First Input Delay) as a Core Web Vital on 12 March 2024 — FID only measured the *first* click; INP looks at all of them.

> **Quick check:**
> 1. What are the "good" limits for LCP, INP and CLS?
> 2. True or false: a Lighthouse score is enough to prove users are happy — why?
> 3. The "Pay" button jumps down when an ad banner loads. Which vital, and the fix?

> **Answers:** 1. LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 (p75 of real users). 2. False — it is lab data; RUM (field data) tells the truth. 3. CLS — reserve the banner's space (width/height).

## C2. Bundle splitting, lazy loading, virtualization

> **Think first:** The Fuel-ix analytics dashboard ships a 400 KB chart library on the login page. Does the login page need it?

- **What it is:** Code splitting = break one big JS file into small chunks. Lazy loading = load a part only when it is needed. Virtualization = put only the visible rows in the DOM.
- **Why we need it:** Users on mid-range phones pay for every KB. And 50,000 DOM rows freeze any browser.
- **Picture it:** Zomato does not download every restaurant's photos at once — only what you scroll to.

```mermaid
flowchart TD
  A["Big bundle"] --> B["Split by route (automatic in Next.js)"]
  A --> C["Lazy heavy widgets: React.lazy, next/dynamic"]
  A --> D["Tree-shake: ESM imports, fewer barrel files"]
  E["Huge list"] --> F["Virtualize: visible rows plus a few extra"]
```

**How it works:** Measure first (`@next/bundle-analyzer`). Split by route, then lazy-load heavy, rarely used parts (charts, editors, PDF viewers). Replace heavy libraries (moment → date-fns). A virtual list keeps ~30 rows in the DOM and swaps them as you scroll; use `@tanstack/react-virtual` or `react-window`.

**Example:**
```jsx
const ReportChart = lazy(() => import('./ReportChart')); // downloaded on first use
<Suspense fallback={<ChartSkeleton />}><ReportChart data={rows} /></Suspense>
```

- **Real use case:** 100,000-row transaction history: server paging + virtual table + filters in the URL.
- **From my projects:** For a dashboard like the Fuel-ix AI usage analytics, I'd lazy-load the chart library so the first view stays light.

> **Quick check:**
> 1. What is the first step before cutting bundle size?
> 2. True or false: a virtual list puts all 50,000 rows in the DOM but hides them — why?
> 3. A PDF viewer is used by 2% of users. How do you load it?

> **Answers:** 1. Measure (`@next/bundle-analyzer`). 2. False — only visible rows (~30) are in the DOM, swapped on scroll. 3. Lazy-load it (`React.lazy` / `next/dynamic`) on first use.

## C3. Web security: XSS, CSRF, CSP, CORS, token storage

> **Think first:** Your bank app keeps the JWT in `localStorage`. One third-party script has an XSS bug. What can the attacker take?

- **What it is:** XSS (cross-site scripting) = attacker's script runs on your page. CSRF (cross-site request forgery) = another site makes the user's browser send a request with their cookies. CSP (Content Security Policy) = a header that lists which scripts may run. CORS (Cross-Origin Resource Sharing) = which other sites may *read* your API responses in a browser.
- **Why we need it:** XSS can steal anything JS can read — including tokens in `localStorage`. In banking, that means account takeover.
- **Picture it:** XSS = a thief inside the branch with a fake staff badge. CSRF = a forged cheque with your real signature. CSP = the guest list at the gate. CORS = who may look at the ledger.

```mermaid
flowchart TD
  A["Threat"] --> B["XSS"]
  A --> C["CSRF"]
  A --> D["Token theft"]
  B --> E["React escaping, DOMPurify, CSP with nonces"]
  C --> F["SameSite cookie, CSRF token, Origin check"]
  D --> G["HttpOnly Secure cookie, BFF keeps tokens"]
```

**How it works:** React escapes text by default; risk comes from `dangerouslySetInnerHTML`, `javascript:` links and third-party scripts. CSP with nonces blocks injected scripts even if a bug slips in. CORS is checked only by browsers — it does not stop CSRF or curl. Safest token setup: a BFF (Backend-for-Frontend) keeps tokens on the server; the browser gets only an `HttpOnly; Secure; SameSite=Lax` cookie.

```mermaid
flowchart TD
  B["Browser"] -->|"HttpOnly session cookie only"| F["BFF (Node)"]
  F -->|"access token, never sent to browser"| A["Bank APIs"]
  F --> S["Session store (Redis)"]
```

**Example:**
```http
Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-r4nd0m';
  object-src 'none'; frame-ancestors 'none'; base-uri 'self'
Set-Cookie: sid=abc; HttpOnly; Secure; SameSite=Lax; Path=/
```

- **Real use case:** A loan portal showing user notes as HTML — sanitise with DOMPurify first.
- **From my projects:** For CRM plugins like the TELUS Zendesk/Helpshift ones, the rule is: accept host-page messages only after an `event.origin` check.

> **Spot the bug:** (a loan portal shows the customer's notes)

```jsx
function LoanNote({ note }) {
  // note.html comes from the customer's "comments" box
  return <div dangerouslySetInnerHTML={{ __html: note.html }} />;
}
```

> **Answers:** Stored XSS — raw user HTML runs as script (e.g. `<img onerror=...>`). Fix: `DOMPurify.sanitize(note.html)` first (or render plain text), plus a nonce-based CSP as a second wall.

> **Fun fact:** The 2005 "Samy" worm on MySpace was pure XSS — it added over a million friend requests in under a day.

> **Real interview moment:** Indian GCC and bank loops ask straight: "Where will you store the JWT?" Say `localStorage` and the next question is "what happens with one XSS bug?". Lead with HttpOnly cookies and a BFF.

> **Quick check:**
> 1. Which cookie flags make the safest session cookie?
> 2. True or false: a strict CORS policy stops CSRF — why?
> 3. A partner site auto-submits a hidden "transfer money" form to your bank. Name two defences.

> **Answers:** 1. `HttpOnly; Secure; SameSite=Lax`. 2. False — CORS only controls who may *read* responses; the request still reaches the server. 3. `SameSite` cookies, a CSRF token / custom header, an Origin check.

## C4. Accessibility basics (WCAG, keyboard, ARIA)

> **Think first:** A visually impaired customer uses only the keyboard. Can they press your "Pay" button if it is a `<div onClick>`?

- **What it is:** Making the UI usable by keyboard, screen readers and people with low vision. WCAG (Web Content Accessibility Guidelines) 2.2 AA is the usual target.
- **Why we need it:** It is a legal need for banks and public services in the EU (European Accessibility Act, from 28 June 2025) and the US (ADA). It helps everyone else too.
- **Picture it:** A ramp next to the bank's stairs — built for wheelchairs, used by prams and delivery trolleys too.

```mermaid
flowchart TD
  A["Accessible UI"] --> B["Semantic HTML first: button, label, nav"]
  A --> C["Keyboard: tab order, visible focus, Escape closes"]
  A --> D["ARIA only when HTML cannot say it"]
  A --> E["Contrast 4.5 to 1, alt text, zoom works"]
```

**How it works:** Use real `<button>` and `<label>` before ARIA ("no ARIA is better than bad ARIA"). Modals trap focus and give it back on close. `aria-live="polite"` announces async updates. Test with axe in CI, keyboard-only runs and a screen reader (NVDA, VoiceOver).

**Example:** `<div onClick>Pay</div>` cannot be reached by Tab and is not announced. `<button type="submit">Pay ₹5,000</button>` fixes both with zero ARIA.

- **Real use case:** An OTP screen — labelled input, errors with `role="alert"`, warn before timeout.
- **From my projects:** In a design system like Fuel-ix's, keyboard and ARIA behaviour lives in the base components, so every team gets it free.

> **Quick check:**
> 1. What is the usual WCAG target level?
> 2. True or false: adding ARIA roles is always better than plain HTML — why?
> 3. A balance updates after an async call. How does a screen reader user hear it?

> **Answers:** 1. WCAG 2.2 AA. 2. False — semantic HTML first; "no ARIA is better than bad ARIA". 3. Put it in an `aria-live="polite"` region.

## C5. Design systems at scale

> **Think first:** Eight Alkami teams each built their own date picker. What breaks when the brand colour changes?

- **What it is:** Shared tokens (colours, spacing, fonts), React components and usage rules used by many apps, so all products look and behave the same.
- **Why we need it:** Without one, eight teams build eight date pickers — each with its own bugs and accessibility gaps.
- **Picture it:** Standard bricks and doors for a housing society. Every builder uses the same parts; repairs are easy.

```mermaid
flowchart TD
  T["Design tokens (JSON)"] --> C["CSS variables and themes"]
  C --> L["React component library"]
  L --> S["Storybook: docs, a11y and visual tests"]
  L --> P["Versioned npm package (semver)"]
  P --> A1["Each app team upgrades when ready"]
```

**How it works:** Tokens are the single source; themes swap CSS variables, not components. Semver: patch = fix, minor = new prop, major = breaking change, with changelog and codemods. Storybook is the catalogue and test bed; visual regression via Playwright or Chromatic in CI. Across MFEs, isolate styles with CSS Modules or `@layer`. Keep a contribution model, clear owners and a deprecation policy.

**Example:** Rebrand blue → teal = change `--color-primary` in tokens → minor release → every app gets it on next upgrade, no component code changes.

- **Real use case:** A bank's customer web, partner portal and admin console with one look.
- **From my projects:** This is exactly what I built — at TELUS I led an 8-developer team on Fuel-ix and built its shared UI design system.

> **Quick check:**
> 1. What is the single source of truth in a design system?
> 2. True or false: removing a prop from a shared Button is a minor release — why?
> 3. The brand changes blue to teal. What do you change?

> **Answers:** 1. Design tokens. 2. False — removing a prop breaks callers, so it is a major (with changelog and codemod). 3. `--color-primary` in tokens → minor release; apps get it on upgrade.

## C6. Frontend testing strategy

> **Think first:** Your tests break every time a developer renames a CSS class. Are the tests checking what the user sees?

- **What it is:** A mix of static checks, unit, integration and end-to-end (E2E) tests, with most weight on integration tests that use the UI like a real user.
- **Why we need it:** Tests tied to class names and internals break on every refactor, and then the team stops trusting them.
- **Picture it:** A car check: read the manual (types, lint), test parts (unit), test joined systems (integration), one test drive (E2E).

```mermaid
flowchart TD
  A["TypeScript and ESLint"] --> B["Unit: pure logic (Jest or Vitest)"]
  B --> C["Integration: React Testing Library + MSW"]
  C --> D["E2E: Playwright on money paths"]
  C --> E["Visual and a11y: Storybook, axe"]
```

**How it works:** React Testing Library (RTL) finds elements by role and label (`getByRole('button', { name: 'Pay' })`). MSW (Mock Service Worker) mocks HTTP at the network level, so one set of mocks serves tests, Storybook and local dev. Playwright covers a few money paths (login, payment) in CI.

**Example:**
```jsx
server.use(http.get('/api/balance', () => HttpResponse.json({ amount: 5000 })));
render(<BalanceCard />);
expect(await screen.findByText('₹5,000')).toBeVisible();
```

- **Real use case:** A payment form: RTL for validation, MSW for API errors, one Playwright test end to end.
- **From my projects:** Jest is my daily tool; shared design-system components like Fuel-ix's are best tested in isolation before each release.

> **Quick check:**
> 1. Which test type should be the bulk of a React app's tests?
> 2. True or false: MSW mocks need a separate copy for Storybook — why?
> 3. Which flows get a Playwright E2E test in a bank app?

> **Answers:** 1. Integration (RTL + MSW). 2. False — MSW mocks at the network level, so one set serves tests, Storybook and local dev. 3. Money paths: login, payment.

## C7. Frontend system design in 30 minutes

> **Think first:** "Design the Fuel-ix AI usage dashboard" — what would you ask in the first 5 minutes, before drawing any component?

- **What it is:** A "design a dashboard / chat UI / feed" round, judged on structure, not pixels. Simple order: RADIO — Requirements, Architecture, Data model, Interface (API), Optimisations.
- **Why we need it:** Without a frame, people jump into components and forget caching, errors and accessibility.
- **Picture it:** Building a house: ask what the family needs, draw the floor plan, then plumbing, then finishing.

```mermaid
flowchart LR
  R["Requirements (5 min)"] --> A["Architecture: who owns state (7 min)"]
  A --> D["Data model (5 min)"]
  D --> I["Interface: API, realtime (5 min)"]
  I --> O["Optimise: perf, a11y, security (8 min)"]
```

**How it works:** Ask non-functional needs (latency, offline, languages). Draw the component tree and mark state owners (server cache vs UI store). Pick REST/GraphQL, SSE/WebSocket, cursor pagination. Close with Web Vitals, a11y, loading/empty/error states, monitoring and tests.

```mermaid
flowchart TD
  S["Dashboard shell: auth, layout, filters in URL"] --> W1["KPI widget (Suspense)"]
  S --> W2["Chart widget (lazy)"]
  S --> W3["Live tile (WebSocket)"]
  W1 --> Q["TanStack Query cache"]
  W2 --> Q
  W3 --> R["Reconnect with backoff"]
```

**Example (diagram above):** each widget is its own Suspense boundary with its own query, so one slow API shows one skeleton, not a blank page.

- **Real use case:** "Design an analytics dashboard for 10,000 tenants" — a common GCC lead question.
- **From my projects:** The Fuel-ix AI usage analytics dashboard is my go-to example for this round.

> **Real interview moment:** Mid-product and GCC loops often run "design the frontend of a chat app" on a whiteboard tool. The follow-up is almost always "how will it behave on slow 3G?" — have offline, retry and skeleton answers ready.

> **Quick check:**
> 1. Expand RADIO.
> 2. True or false: one page-level spinner is fine for a 6-widget dashboard — why?
> 3. A live tile's WebSocket drops on a train. What does it do?

> **Answers:** 1. Requirements, Architecture, Data model, Interface (API), Optimisations. 2. False — one slow API blanks the page; give each widget its own Suspense boundary. 3. Reconnect with backoff and show its last value.

> **Draw from memory:** The dashboard frontend design. Must show: shell (auth, layout, filters in URL), KPI widget with Suspense, lazy chart widget, live WebSocket tile with reconnect, shared TanStack Query cache. Check against the second diagram in C7.

## C8. Streaming AI chat UI over SSE

> **Think first:** A Fuel-ix RAG answer takes 8 seconds. Should the user stare at a spinner for 8 seconds?

- **What it is:** A chat screen that shows the AI answer word by word while it is being generated. SSE (Server-Sent Events) is a simple one-way stream of `data:` lines over HTTP.
- **Why we need it:** LLM answers take seconds. Streaming shows the first words in under a second, and users can stop early.
- **Picture it:** Live cricket commentary instead of waiting for tomorrow's newspaper.

```mermaid
sequenceDiagram
  participant U as Chat UI
  participant B as Node BFF
  participant L as LLM API
  U->>B: POST prompt (fetch with AbortSignal)
  B->>L: stream request
  L-->>B: token chunks
  B-->>U: SSE data frames
  U->>U: buffer, render per frame, aria-live
```

**How it works:** Use `fetch` + `res.body.getReader()` (`EventSource` is GET-only, no auth headers). Decode with `TextDecoder` in stream mode and split on blank lines — a frame can break across chunks. Batch tokens, render once per animation frame. Auto-scroll only if the user is at the bottom. Sanitise the rendered markdown. Show stop, retry and partial-error states.

**Example:** Full hook with abort and frame parsing: Ch. *React UI Coding Drills*, Drill 2.

- **Real use case:** A bank's support assistant streaming answers with source links and a Stop button.
- **From my projects:** The Fuel-ix enterprise AI platform (TELUS) served RAG answers through a chat UI with RAG prompt management behind it.

> **Quick check:**
> 1. Why not use `EventSource` for a chat API?
> 2. True or false: each network chunk is always one full SSE frame — why?
> 3. The user clicks Stop mid-answer. What does the code call?

> **Answers:** 1. It is GET-only and cannot send auth headers. 2. False — a frame can break across chunks; buffer and split on blank lines. 3. `abortController.abort()` on the `fetch`.

## C9. Chrome extension MV3 basics

> **Think first:** Your TELUS extension keeps a login flag in a variable. After 30 seconds idle the flag is gone. Where did it go?

- **What it is:** Manifest V3 (MV3) is the current Chrome extension format: a service worker as background, content scripts inside web pages, and a popup or side panel.
- **Why we need it:** Chrome has switched off MV2. MV3 forces safer patterns — no remote code, event-driven background.
- **Picture it:** A consultant at a client office: works inside their building (content script) but reports to head office (service worker).

```mermaid
flowchart TD
  P["Web page (Zendesk, CRM)"] --> CS["Content script, UI in Shadow DOM"]
  CS -->|"chrome.runtime.sendMessage"| SW["Service worker: auth, API calls"]
  SW --> API["Backend API"]
  SW --> ST["chrome.storage (survives restarts)"]
```

**How it works:** The service worker sleeps when idle — keep state in `chrome.storage`, not in variables. Put injected UI in a Shadow DOM so the host CSS cannot break it. Ask for the fewest host permissions. Watch SPA pages with a debounced `MutationObserver` and cancel stale calls with `AbortController`. CRM plugins talk to the host over `postMessage` — always check `event.origin` — and fall back gracefully if the translation API throttles.

**Example:** Agent selects ticket text → content script sends it to the worker → worker calls the translation API → result shows in a Shadow DOM tooltip.

- **Real use case:** CRM helpers, translators, password managers.
- **From my projects:** This is exactly what I built — the TELUS MV3 Chrome extension, with Zendesk/Helpshift plugins, for the 70+ language translation platform.

> **Quick check:**
> 1. What replaced the background page in MV3?
> 2. True or false: host page CSS cannot affect injected UI by default — why?
> 3. A CRM host page sends `postMessage`. What must you check first?

> **Answers:** 1. A service worker. 2. False — it can; put the UI in a Shadow DOM. 3. `event.origin`.

# Part B — Interview questions

## Q1. Core Web Vitals — how do you fix bad LCP, INP and CLS?
`★★★ Must-know` · `Asked ~75/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US` · `Trend: rising → HOT 2027`

**Concept:** C1, C2 · **In one line:** LCP: CDN, streaming, small preloaded hero. INP: split long tasks, virtualize, Worker. CLS: reserve space.

> **Say it:** "I start with field data, not only Lighthouse. For LCP I split it into server time, resource load and render delay. Usual fixes: CDN-cached HTML, streaming SSR, a compressed hero with `fetchpriority=high`, and deferring third-party scripts. For INP I find long tasks (over 50 ms) in the Performance panel and split them with `useTransition`, `scheduler.yield()` or `requestIdleCallback`, or move them to a Web Worker. Then I add a budget in CI."

- *Trap:* "Lighthouse says 95 but users complain?" → Lab is not field; check RUM at p75 on real devices.

## Q2. How do you reduce bundle size?
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU`

**Concept:** C2 · **In one line:** Measure, split by route, lazy-load heavy widgets, tree-shake, replace heavy libraries, move work to Server Components.

> **Say it:** "I measure first with the bundle analyzer, so I fix the real culprit and not a guess. Then routes are split, heavy rarely used widgets like charts or PDF viewers are lazy-loaded, and heavy libraries are swapped — moment for date-fns. With the App Router, anything that needs no interactivity becomes a Server Component and ships zero JS. Finally a bundle budget in CI stops it growing back."

- *Trap:* "Why did tree-shaking not work?" → CommonJS imports, side effects or big barrel files.

## Q3. How do you render 100,000 rows?
`★★★ Must-know` · `Asked ~65/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU`

**Concept:** C2 · **In one line:** Server paging + virtualization (only visible rows in DOM) + stable row ids for selection.

> **Say it:** "I never send 100,000 rows to the browser in one go — the server pages or streams them with a cursor. On screen I virtualize, so only the visible rows plus a few extra are in the DOM, using TanStack Virtual. Selection is keyed by stable row ids, filters live in the URL, and heavy sorting goes to the server or a Web Worker."

- *Trap:* "Rows have different heights?" → Measure and cache sizes (`measureElement` in TanStack Virtual).

## Q4. How do you prevent XSS? What is CSP?
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Concept:** C3 · **In one line:** Trust React escaping, sanitise HTML with DOMPurify, block `javascript:` URLs, add a nonce-based CSP.

> **Say it:** "React escapes text, so XSS usually enters through `dangerouslySetInnerHTML`, unsafe URLs or third-party scripts. I sanitise rich text with DOMPurify, validate URLs and add a strict CSP with nonces as a second wall. Tokens stay in HttpOnly cookies, so even a successful XSS cannot read them."

- *Trap:* "Does CSP replace sanitising?" → No; it is a second layer. Roll out as `Content-Security-Policy-Report-Only` first, then enforce.

## Q5. CSRF vs CORS — what is the difference?
`★★★ Must-know` · `Asked ~65/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU · US`

**Concept:** C3 · **In one line:** CSRF is an attack that rides on the user's cookies; CORS is a browser rule on who may read responses — CORS does not stop CSRF.

> **Say it:** "CSRF is an attack: another site makes the user's browser send a request, and the browser attaches their cookies. CORS is only a browser rule about which origins may read a response — the request can still reach the server, so CORS does not stop CSRF. For CSRF I use `SameSite` cookies, a CSRF token or custom header, and an Origin check on every write."

- *Trap:* "CSRF fix?" → `SameSite` cookies + CSRF token or custom header + Origin check on writes.

## Q6. Where do you store a JWT — localStorage or cookie?
`★★★ Must-know` · `Asked ~75/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Concept:** C3 · **In one line:** Not `localStorage` (any XSS can read it); use an `HttpOnly; Secure; SameSite` cookie, best via a BFF.

> **Say it:** "`localStorage` is readable by any script, so one XSS leaks the token. I prefer a BFF: the server keeps tokens and the browser gets an HttpOnly, Secure, SameSite cookie. If an SPA must hold an access token, I keep it in memory with a short life and the refresh token in an HttpOnly cookie."

- *Trap:* "Cookies bring CSRF?" → Yes — add SameSite and a CSRF token.

## Q7. How do you make a React app accessible?
`★★☆ Should-know` · `Asked ~50/100 (est.)` · `India: GCC · Mid-product` · `Also: Dubai · EU · US`

**Concept:** C4 · **In one line:** Semantic HTML, keyboard with visible focus, labels, contrast, ARIA only when needed, axe in CI.

## Q8. How do you build and version a design system for many teams?
`★★★ Must-know` · `Asked ~55/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU`

**Concept:** C5 · **In one line:** Tokens → CSS variables → React components → Storybook → semver npm package with changelog and codemods.

> **Say it:** "At TELUS I led an 8-developer team and built the Fuel-ix shared UI design system. The approach I follow: tokens are the single source, themes are CSS variables, and components ship as a versioned package. Storybook is the catalogue and test bed. Teams upgrade on their own schedule, and breaking changes come with migration notes."

- *Trap:* "Teams keep forking components?" → Easy contribution model, fast reviews, and props/slots for variation.

## Q9. What is your frontend testing strategy?
`★★★ Must-know` · `Asked ~65/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU · US`

**Concept:** C6 · **In one line:** Types + lint, unit for logic, RTL + MSW integration as the bulk, a thin Playwright layer for money paths.

> **Say it:** "TypeScript and ESLint catch the cheap bugs. Unit tests cover pure logic in Jest, but the bulk are integration tests with React Testing Library — find by role and label, like a real user — with MSW mocking the network. On top, a thin layer of Playwright tests covers money paths like login and payment, plus axe for accessibility in CI."

- *Trap:* "Snapshot tests?" → Few and small; prefer role-based checks and visual tests in Storybook.

## Q10. Design a dashboard or chat UI (frontend system design)
`★★★ Must-know` · `Asked ~55/100 (est.)` · `India: GCC · Mid-product` · `Also: Dubai · EU · US` · `Trend: rising → HOT 2027`

**Concept:** C7 · **In one line:** RADIO: requirements → architecture → data model → API → optimisations, in about 30 minutes.

> **Say it:** "I start with users, scale and devices. Then I draw the component tree and mark who owns state — server cache per widget, filters in the URL. Then API shape, pagination and realtime. I finish with performance, accessibility, error states, security and monitoring. My reference is the Fuel-ix AI usage analytics dashboard."

- *Trap:* "WebSocket or SSE?" → SSE for one-way updates (simple, plain HTTP); WebSocket for two-way.

## Q11. How do you build a streaming AI chat UI?
`★★★ Must-know` · `Asked ~50/100 (est.)` · `India: GCC · AI-consult · Mid-product` · `Also: Dubai · EU · US` · `Trend: rising → HOT 2027`

**Concept:** C8 · **In one line:** `fetch` + stream reader over SSE, buffer partial frames, render per frame, abort on Stop, sanitise markdown.

> **Say it:** "I call the backend with `fetch` and read `res.body.getReader()`, because `EventSource` is GET-only and cannot send auth headers. I decode with `TextDecoder`, buffer partial SSE frames, and render once per animation frame so the UI does not stutter. A Stop button aborts the `AbortController`, the markdown is sanitised before render, and `aria-live` announces new text. That is the shape of a chat UI over a RAG backend like Fuel-ix."

- *Trap:* "Why not `EventSource`?" → GET-only and no custom auth headers; chat APIs need POST.

## Q12. Chrome extension MV3 — what changed from MV2?
`★☆☆ Good-to-know` · `Asked ~20/100 (est.)` · `India: Mid-product` · `Also: EU`

**Concept:** C9 · **In one line:** Service worker instead of a background page, no remote code, `declarativeNetRequest`, tighter permissions.

- *Trap:* "State lost after idle?" → Chrome stopped the worker; save state in `chrome.storage`.

## Q13. TypeScript in API clients: generics, unions, utility types, Zod
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Concept:** C3 (trust boundaries), C6 · **In one line:** A generic `Result<T>` discriminated union forces both cases to be handled; Zod checks the JSON at runtime because TS types vanish.

> **Say it:** "TypeScript types vanish at runtime, so I validate API JSON at the boundary with Zod and infer the type from the schema — one source of truth. I return a `Result<T>` discriminated union, so callers must handle both the success and the error case. For shapes, I lean on utility types — `Partial` for patch DTOs, `Pick` and `Omit` for views — instead of copying interfaces."

```ts
type Result<T> = { ok: true; data: T } | { ok: false; error: string };
const Balance = z.object({ amount: z.number(), currency: z.string() });
async function getBalance(): Promise<Result<z.infer<typeof Balance>>> {
  const r = Balance.safeParse(await (await fetch('/api/balance')).json());
  return r.success ? { ok: true, data: r.data } : { ok: false, error: 'Bad data' };
}
```

- *Trap:* "Why not `as Balance`?" → `as` only silences the compiler; bad JSON still crashes later. Use a `switch` with a `never` check for exhaustive unions.
- *Trap:* "Utility and mapped types?" → `Partial<T>` (all optional), `Pick<T, K>`/`Omit<T, K>` (choose or drop keys), `Record<K, V>` (map of keys to one type). A mapped type loops over keys:

```ts
type Account = { id: string; balance: number; owner: { name: string } };
type AccountPatch = Partial<Omit<Account, 'id'>>;     // body for PATCH /accounts/:id
type AccountRow = Pick<Account, 'id' | 'balance'>;     // table view
type LimitsByTier = Record<'basic' | 'gold', number>;
type DeepReadonly<T> = {
  readonly [K in keyof T]: T[K] extends object ? DeepReadonly<T[K]> : T[K];
};
```

## Q14. Low-latency voice client in the browser
`★☆☆ Good-to-know` · `Asked ~20/100 (est.)` · `India: AI-consult · Mid-product` · `Also: EU · US`

**Concept:** C8 · **In one line:** Capture mic audio in an `AudioWorklet` (off the main thread), stream small chunks over WebSocket, play replies with Web Audio scheduling, use VAD (voice activity detection) for barge-in.

- *Trap:* "Why not `ScriptProcessorNode`?" → Deprecated and runs on the main thread. *From my projects:* the TELUS low-latency voice translation app.

## Quick revision (end of chapter)

| Question | One-line answer | ★ | Asked (est.) |
|---|---|---|---|
| Q1 Web Vitals | LCP: CDN, hero; INP: split tasks; CLS: reserve space | ★★★ | ~75 |
| Q2 Bundle size | Measure, split, lazy, tree-shake | ★★★ | ~70 |
| Q3 100k rows | Paging + virtualization | ★★★ | ~65 |
| Q4 XSS, CSP | Escape, DOMPurify, CSP nonces | ★★★ | ~70 |
| Q5 CSRF vs CORS | Attack vs read rule | ★★★ | ~65 |
| Q6 Token storage | HttpOnly cookie via BFF | ★★★ | ~75 |
| Q7 Accessibility | Semantic HTML, keyboard, axe | ★★☆ | ~50 |
| Q8 Design system | Tokens, Storybook, semver | ★★★ | ~55 |
| Q9 Testing | RTL + MSW bulk, thin Playwright | ★★★ | ~65 |
| Q10 FE system design | RADIO in 30 minutes | ★★★ | ~55 |
| Q11 AI chat UI | Stream reader, abort, per-frame render | ★★★ | ~50 |
| Q12 MV3 | Service worker, no remote code | ★☆☆ | ~20 |
| Q13 TS API client | Result union + Zod; Partial/Pick/Omit/Record | ★★★ | ~70 |
| Q14 Voice client | AudioWorklet, WebSocket, VAD | ★☆☆ | ~20 |

# Grill drill

### Grill: Where does the token live?
1. *"Where do you store the token?"* → HttpOnly, Secure, SameSite cookie, ideally set by a BFF.
2. *"Why not localStorage?"* → Any XSS script can read it and send it away.
3. *"Cookies mean CSRF — now what?"* → SameSite=Lax, CSRF token or custom header, Origin check on writes.
4. *"Token expires mid-session?"* → Short access token in memory, refresh via HttpOnly cookie, rotate refresh tokens.
5. *"Ten micro-frontends on different subdomains?"* → One BFF/session on the parent domain or central SSO; never pass raw tokens between remotes.
6. *"How do you know it is safe?"* → CSP violation reports, security header scans, pen test, auth-error dashboards.

### Grill: The dashboard is slow
1. *"First step?"* → Measure with RUM; find which vital is bad and on which pages and devices.
2. *"LCP is 4 s — where does the time go?"* → Split into server time, resource load and render delay; fix the biggest.
3. *"Typing in the filter lags."* → Long tasks: colocate state, `useTransition`, memo the table, virtualize rows.
4. *"Now 100,000 rows."* → Server paging + virtual list + stable row ids; heavy sorting in a Web Worker.
5. *"Why not SSR every widget?"* → Slow widgets delay the whole page; stream each one behind Suspense.
6. *"How do you stop it getting slow again?"* → Bundle and Lighthouse budgets in CI, RUM alerts at p75.
