# 02 — Frontend, React, Next.js, TypeScript & Micro-Frontends (15 Questions)

> **Tracking:** `Version: v1.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`
> **Recency & Weightage:** `Last 2–3 Years Only (2024–2026)` | `★★★` Core (`~70–92/100 loops`) · `★★☆` Frequent (`~40–65/100 loops`) · `★☆☆` Specialist (`~15–35/100 loops`)

### Frontend Rendering & MFE Flow (Why Performance & Isolation Matter)
```mermaid
flowchart LR
  Req["Browser Request"] --> CDN["CloudFront / Edge Static Assets"]
  CDN --> Shell["Next.js Shell (RSC Streams Above-the-Fold HTML)"]
  Shell --> MFE["Remote MFE (Module Federation Singleton React)"]
  MFE --> Guard["RemoteErrorBoundary + Suspense + AbortController"]
  Guard --> Paint["LCP < 2.5s | INP < 200ms (useTransition / Virtualization)"]
```

---

### 1. When are Micro-Frontends justified, and how do you avoid creating a "distributed monolith"? `★★★` `2024–26 · Asked ~74/100 loops`
**Strong Answer:**
MFEs solve **organizational scaling** (independent teams owning separate product domains and release cadences), not technical performance.
- **Avoid distributed monolith pitfalls:** Never share mutable global Redux stores across MFEs; communicate via URL state, typed CustomEvents, or lightweight pub/sub contracts. Keep shared dependencies (`react`, `react-dom`, design system) pinned cleanly as Module Federation singletons with semantic version ranges. Enforce independent CI/CD pipelines and contract tests per remote.

---

### 2. Compare Webpack/Rspack Module Federation vs. Import Maps / Single-SPA vs. Monorepo packages. `★★☆` `2024–26 · Asked ~52/100 loops`
**Strong Answer:**
- **Module Federation (Webpack/Rspack/Vite):** Runtime code sharing & independent deployments with shared singleton negotiation; great for independently deployed domain apps (like banking modules). Needs careful version-mismatch governance and remote failure fallbacks (`ErrorBoundary` + timeout).
- **Import Maps / Single-SPA:** Framework-agnostic orchestration via standard browser ES modules; cleaner framework mixing, slightly more boilerplate for dev DX.
- **Monorepo packages (Turborepo / Nx):** Best default if one org deploys cohesively and wants zero runtime complexity.

---

### 3. How do you version and distribute a shared UI Design System across multiple MFEs? `★★★` `2024–26 · Asked ~68/100 loops`
**Strong Answer:**
- Publish semantic-versioned packages + design tokens (CSS variables for theme/spacing/typography) so MFEs can upgrade incrementally without breaking host styling.
- Isolate styles using CSS Modules, Tailwind prefixing, or CSS Layers (`@layer`) to prevent global stylesheet collisions between remotes.
- Enforce visual regression testing (Storybook + Playwright/Chromatic) and accessibility (WCAG AA contrast, keyboard navigation, ARIA) in CI.

---

### 4. Explain React's Fiber architecture, Concurrent Rendering, `useTransition`, and `useDeferredValue`. `★★★` `2024–26 · Asked ~76/100 loops`
**Strong Answer:**
React Fiber breaks rendering work into interruptible units linked as a tree (`child`, `sibling`, `return`), enabling priority-based scheduling:
- Urgent updates (typing, clicks) interrupt low-priority updates.
- `useTransition` marks a state setter as non-urgent so the UI stays responsive while heavy lists/filters re-render (`isPending` shows feedback).
- `useDeferredValue` defers propagating a fast-changing value (like search input) to an expensive child subtree when you don't own the state setter.

---

### 5. React Server Components (RSC) vs. SSR vs. Client Components in Next.js App Router. `★★★` `2024–26 · Asked ~74/100 loops`
**Strong Answer:**
- **SSR** renders components to HTML on the server *and* still ships their JS bundle to the client for hydration.
- **RSC** executes *only* on the server—zero component JS sent to the browser, direct access to DB/internal APIs/secrets, streaming via `<Suspense>`.
- **Client Components (`'use client'`)** are for interactivity (`useState`, `useEffect`, event handlers, browser APIs). Push `'use client'` boundaries down to leaf nodes so parent layouts/data-fetching stay on the server.

---

### 6. How does Next.js caching work, and what causes stale data bugs? `★★★` `2024–26 · Asked ~72/100 loops`
**Strong Answer:**
Understand the four layers: Request Memoization (per-request `fetch` deduping), Data Cache (persistent server `fetch` / `unstable_cache`), Full Route Cache (static route HTML/RSC payload at build/revalidation), and Client Router Cache (in-browser navigation cache).
- **Common trap:** Dynamic user-specific data accidentally statically cached, or forgetting `revalidatePath` / `revalidateTag` inside Server Actions after mutations. Opt out explicitly with `cache: 'no-store'` or dynamic cookies/headers when per-user freshness is required.

---

### 7. Redux Toolkit vs. TanStack Query (React Query) vs. Zustand — how do you choose? `★★★` `2024–26 · Asked ~78/100 loops`
**Strong Answer:**
Separate **Server State** (remote, cached, async, shared ownership) from **Client UI State** (modals, multi-step wizard drafts, sidebar open):
- Use **TanStack Query** (or RTK Query) for server state—deduplication, stale-while-revalidate, optimistic updates, pagination, and cache invalidation.
- Use **Zustand / Context / local state** for simple UI state; use **Redux Toolkit** when complex client state workflows, time-travel/middleware logging, or existing enterprise conventions justify it.

---

### 8. How do you debug and optimize Largest Contentful Paint (LCP) and Interaction to Next Paint (INP)? `★★★` `2024–26 · Asked ~76/100 loops`
**Strong Answer:**
- **LCP (< 2.5s):** Identify the LCP element in DevTools Performance/Lighthouse. Eliminate render-blocking CSS/JS, preload the hero image with `fetchpriority="high"`, serve responsive WebP/AVIF via CDN, inline critical CSS, and stream/SSR above-the-fold data rather than client-side waterfall fetches.
- **INP (< 200ms):** Break up long main-thread tasks (> 50ms) with `useTransition`, `scheduler.yield()` / `requestIdleCallback`, virtualize large lists (`react-window` / `@tanstack/react-virtual`), and offload heavy parsing/filtering to Web Workers.

---

### 9. How do you find and fix memory leaks in a React / Node.js SPA? `★★★` `2024–26 · Asked ~82/100 loops`
**Strong Answer:**
- **Common React causes:** Uncleaned `setInterval` / `WebSocket` / `EventSource` / `window.addEventListener` listeners in `useEffect`, stale closures retaining large DOM/data references, or uncancelled `fetch` / SSE streams on unmount (`AbortController`).
- **Detection:** Record two Chrome DevTools Heap Snapshots (before and after opening/closing a route/modal repeatedly) and inspect **Comparison -> Detached HTMLElements / Retained Size** and retainer paths.

---

### 10. Explain the JavaScript Event Loop: Call Stack, Microtasks, Macrotasks, and `requestAnimationFrame`. `★★★` `2024–26 · Asked ~92/100 loops`
**Strong Answer:**
1. Execute synchronous code on the call stack until empty.
2. Drain the **entire Microtask Queue** (`Promise.then`, `queueMicrotask`, `MutationObserver`)—including newly queued microtasks—before yielding.
3. Browser may run `requestAnimationFrame` callbacks and paint (typically ~16.6ms at 60Hz).
4. Pick **one** Macrotask (`setTimeout`, `setInterval`, I/O callback, `MessageChannel`), run it, then repeat from step 2.
*(Note: In Node.js, `process.nextTick` drains even before Promise microtasks, and phases run `timers -> pending -> poll -> check (setImmediate) -> close`.)*

---

### 11. How do you prevent XSS, CSRF, and token theft in browser apps? `★★★` `2024–26 · Asked ~78/100 loops`
**Strong Answer:**
- **Tokens:** Store session tokens in `HttpOnly`, `Secure`, `SameSite=Lax/Strict` cookies instead of `localStorage` (which is readable by any XSS script).
- **XSS:** Rely on React's default escaping, sanitize any rich HTML with DOMPurify, avoid `dangerouslySetInnerHTML`, and enforce a strict Content Security Policy (CSP) without `unsafe-inline`.
- **CSRF:** `SameSite` cookies + anti-CSRF tokens or custom headers verified with strict CORS origins for state-changing requests.

---

### 12. How do you architect a real-time Chrome Extension + Zendesk/Helpshift plugin reliably? `★★☆` `2024–26 · Asked ~24/100 loops`
**Strong Answer:**
- **Chrome Extension (MV3):** Keep heavy API orchestration and auth/caching in the Service Worker (`background.js`), inject an isolated Content Script using **Shadow DOM** so host page CSS never breaks extension UI (and vice versa), and use `MutationObserver` with debouncing + `AbortController` for dynamic SPA DOM updates without hammering APIs.
- **CRM Plugins:** Communicate over `postMessage` / host SDK bridges with strict origin validation and graceful fallbacks if translation APIs throttle.

---

### 13. Explain TypeScript Generics, Discriminated Unions, and Type Narrowing in API clients. `★★★` `2024–26 · Asked ~82/100 loops`
**Strong Answer:**
- **Discriminated Unions** (`type Result<T> = { ok: true; data: T } | { ok: false; error: ApiError }`) force exhaustive handling at compile time (`switch` + `never` check).
- Combine TypeScript with runtime validation (**Zod**) at network boundaries because TypeScript types vanish at runtime—never trust external JSON blindly with `as MyType`.

---

### 14. How do you test React + Micro-Frontend apps effectively without brittle tests? `★★★` `2024–26 · Asked ~68/100 loops`
**Strong Answer:**
- Follow the testing trophy: **Static analysis** (TypeScript + ESLint) -> **Unit tests** (pure domain logic) -> **Component integration tests** with React Testing Library querying by accessible roles (`getByRole`, `getByLabelText`) rather than implementation details/CSS selectors -> **MSW (Mock Service Worker)** for realistic HTTP mocking -> thin **Playwright E2E** suite for critical revenue/auth/checkout flows.

---

### 15. How do you design a React voice/audio streaming client with low latency? `★☆☆` `2024–26 · Asked ~22/100 loops`
**Strong Answer:**
- Capture microphone PCM/Opus frames via `AudioWorklet` (off the main thread, replacing deprecated `ScriptProcessorNode`) -> stream binary chunks over WebSockets with backpressure handling -> receive partial transcripts and TTS audio chunks concurrently using Web Audio API scheduled buffer playback and VAD (Voice Activity Detection) for barge-in/interruption support.
