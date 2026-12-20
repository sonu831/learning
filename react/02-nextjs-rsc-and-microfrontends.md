# Next.js App Router, RSC & Micro-Frontends Architecture

> **Tracking:** `Version: v1.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`
> **Recency & Weightage:** `Last 2–3 Years Only (2024–2026)` | `★★★` Core (`~70–92/100 loops`) · `★★☆` Frequent (`~40–65/100 loops`) · `★☆☆` Specialist (`~15–35/100 loops`)

---

### 1. Micro-Frontend (MFE) Banking Shell Architecture (Alkami / TELUS Pattern) `★★★` `2024–26 · Asked ~74/100 loops`
**Why we use MFEs:** Not to make one page faster—we use MFEs so 4–6 independent teams (Payments, Accounts, AI Diagnostics, Admin) can build, test, and deploy without stepping on each other's release schedule.

```mermaid
flowchart TB
  Shell["Host Shell App (Auth, Nav, Theme Tokens, ErrorBoundary)"] --> R1["Remote 1: Banking Modules (React 18 Singleton)"]
  Shell --> R2["Remote 2: ADEPT AI Triage MFE"]
  Shell --> R3["Remote 3: Fuel-ix Analytics MFE"]
  DS["Shared Design System (@org/ui CSS Variables + SemVer)"] -.-> Shell & R1 & R2 & R3
  Bus["Typed CustomEvent / URL State (No Shared Mutable Redux!)"] -.-> R1 & R2 & R3
```

- **How to avoid a "Distributed Monolith":**
  1. Never share one giant global Redux store across MFEs (otherwise every team's deploy breaks every other team). Pass only minimal context (auth token, tenant ID) + URL state + typed `CustomEvent`s.
  2. Configure Module Federation `shared: { react: { singleton: true, requiredVersion }, 'react-dom': { singleton: true } }` so two React copies never break hooks.
  3. Wrap every remote inside `<RemoteErrorBoundary>` + `<Suspense>` + load timeout so if Remote 2's CDN fails, the banking dashboard still works!
- **What Question Can Be Asked Like That:** *"Two MFE teams use Tailwind CSS and both define `.card` differently—how do you stop CSS styles from clashing?"* -> Use **CSS Modules**, Tailwind class prefixing (`tw-pay-`), CSS `@layer`, and shared **CSS Custom Properties** (`--brand-primary`) for theming.

---

### 2. React Server Components (RSC) vs. SSR vs. Client Components `★★★` `2024–26 · Asked ~74/100 loops`
- **SSR:** Renders HTML on the server, **still downloads the component JS bundle** to the browser for hydration.
- **RSC:** Executes **only on the server**—sends zero component JS to the browser, can talk directly to Postgres/internal APIs/secrets, and streams UI chunks via `<Suspense>`.
- **Rule of Thumb:** Keep pages, layouts, and data fetching in Server Components; push `'use client'` down to small interactive buttons/inputs at the leaves.

---

### 3. Next.js 4 Caching Layers (Why Stale Data Bugs Happen) `★★★` `2024–26 · Asked ~72/100 loops`
| Layer | Where It Lives | What It Caches | Common Production Bug |
|---|---|---|---|
| **1. Request Memoization** | Server (single request) | Identical `GET fetch()` calls | Safe per request; avoid mutating shared objects |
| **2. Data Cache** | Server (persistent) | `fetch()` responses across users | **Leak Trap:** Caching user-specific bank data across users without `cache: 'no-store'`! |
| **3. Full Route Cache** | Server (build/ISR) | Static HTML + RSC payload | Forgetting `revalidateTag` / `revalidatePath` after a Server Action write |
| **4. Router Cache** | Browser memory | Visited route segments | User navigates Back and sees old pre-mutation list until `router.refresh()` |

- **What Question Can Be Asked Like That:** *"After a user submits a form updating their profile in Next.js App Router, they navigate back to `/dashboard` and still see the old name. Why?"* -> Missing `revalidatePath('/dashboard')` / `revalidateTag('profile')` in the Server Action or stale Client Router Cache.
