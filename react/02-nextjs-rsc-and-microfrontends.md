# Next.js App Router, RSC & Micro-Frontends Architecture

> **Tracking:** `Version: v2027.1.2 | Year: 2027 (#Year-2027) | Last-Read: Unread | Status: [ ] Unread`
> **Tags:** `#2027-Plan` `#M3-Mar2027` `#NextJS` `#MFE` `#Architecture` | **Status:** `[ ] Mastered`

---

### 1. React Server Components (RSC) vs SSR vs Client Components
- **SSR:** Renders HTML on server + ships full component JS to browser for hydration.
- **RSC:** Runs *only* on server (zero component JS in browser bundle, direct DB/secret access, streams serialized UI payload via `<Suspense>`).
- **Best Practice:** Keep layouts, auth checks, and data fetching in Server Components; push `'use client'` down to small interactive leaf components.

### 2. Next.js 4 Caching Layers & Stale Data Debugging
1. **Request Memoization:** Per-request deduping of identical `GET fetch()` calls across RSC tree.
2. **Data Cache:** Persistent server-side `fetch` cache across requests (opt out with `cache: 'no-store'` or `revalidate`).
3. **Full Route Cache:** Static HTML + RSC payload built at build/ISR time.
4. **Client Router Cache:** In-browser cache of visited RSC segments during soft navigation.
- **Mutation Rule:** Always call `revalidateTag` / `revalidatePath` inside Server Actions after writes, and never cache per-user banking/tenant data in shared static routes.

### 3. Module Federation Micro-Frontends (Alkami / TELUS Pattern)
- **Singletons:** Pin `react`, `react-dom`, and shared design system packages as `singleton: true` with strict semver ranges so two copies of React never break hook rules.
- **Cross-MFE Communication:** Never share one giant mutable Redux store (creates a distributed monolith). Communicate via URL state, typed `CustomEvent` / `EventBus`, or read-only auth context.
- **Resilience:** Wrap every remote MFE in `<RemoteErrorBoundary>` + `<Suspense>` + load timeout so one broken banking/AI remote never white-screens the host shell.

### 4. CSS Isolation & Design System Governance
- Isolate MFE styles using **CSS Modules**, Tailwind class prefixing (`tw-`), CSS Layers (`@layer`), or Shadow DOM (for browser extensions).
- Distribute theme tokens (colors, spacing, typography) as **CSS custom properties** (`--color-primary`) so host shell themes propagate across versioned MFEs cleanly.
