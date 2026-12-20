# React Core, Hooks, Fiber & Performance Q&As (Staff Bar)

> **Tracking:** `Version: v2027.1.2 | Year: 2027 (#Year-2027) | Last-Read: Unread | Status: [ ] Unread`
> **Tags:** `#2027-Plan` `#M2-Feb2027` `#M3-Mar2027` `#React` `#R1-Screen` | **Status:** `[ ] Mastered`

---

### 1. Why does React re-render, and how do you stop unnecessary re-renders without `useMemo` everywhere?
A component re-renders when its **own state changes**, its **subscribed Context value changes**, or its **parent re-renders** (React re-renders children by default even if props are unchanged, unless wrapped in `React.memo`).
- **Best fixes before `useMemo`:**
  1. **Colocate state** down to the leaf component that actually needs it (e.g., isolated card input state so keystrokes don't re-render the whole checkout form).
  2. **Composition (`children` prop):** Pass slow subtrees as `children` to a wrapper holding fast-changing state—`children` keeps the same element reference and skips re-rendering!
  3. **Split Contexts** (`StateContext` vs `DispatchContext`) or use Zustand/selectors when slices update at high frequency.

### 2. Explain React Fiber & Priority Lanes (`useTransition` vs `useDeferredValue`).
- **Fiber:** Each component instance maps to a mutable Fiber node (`child`, `sibling`, `return`, `alternate` double-buffering). Work is split into interruptible units scheduled by **lanes** (Sync user input > Transition > Idle).
- **`useTransition`:** Wraps a state setter (`startTransition(() => setFilter(v))`) you own; marks the update non-urgent and exposes `isPending`.
- **`useDeferredValue`:** Wraps a value prop you *receive* (when you don't control the state setter) so expensive child filtering lags gracefully while typing stays 60fps.

### 3. `useEffect` vs `useLayoutEffect` & StrictMode Double Invocation.
- **`useEffect`:** Runs asynchronously *after* browser paint. Ideal for data fetching, subscriptions, and analytics without blocking first paint.
- **`useLayoutEffect`:** Runs synchronously *after* DOM mutations but *before* browser paint. Use strictly for measuring DOM geometry (`getBoundingClientRect`) or repositioning tooltips to avoid visual flicker.
- **StrictMode (Dev):** Mounts -> unmounts -> remounts effects to catch missing cleanup (`AbortController`, `clearInterval`, WebSocket close).

### 4. Why are array indexes dangerous as `key` props?
React reconciles sibling lists by `key`. Using array `index` when items are **inserted, deleted, or reordered** shifts indexes and causes React to reuse wrong DOM nodes / stale internal component state (like input values or checkbox toggles) across different items. Always use stable unique IDs.

### 5. Controlled vs Uncontrolled Components + React Hook Form Pattern.
- **Controlled:** React state is single source of truth (`value` + `onChange`) — great for instant validation/masking; can lag huge forms if state lives at the form root.
- **Uncontrolled (`ref`):** DOM holds input value (`defaultValue`), read on submit/blur—zero keystroke re-renders (pattern used by React Hook Form).

### 6. Custom Hooks vs Render Props vs Compound Components (Design System Patterns).
- **Custom Hooks (`useAsyncSearch`, `useStreamingChat`):** Share stateful behavior without wrapper hell.
- **Compound Components (`<Tabs><Tabs.List/><Tabs.Panel/></Tabs>`):** Share implicit state via Context for flexible, composable Design System APIs (like your TELUS Red App / Fuel-ix design system).

### 7. Debugging Memory Leaks & Race Conditions in React.
- **Race condition:** Slow search response for `"re"` arrives *after* fast response for `"react"`. **Fix:** `AbortController` in `useEffect` cleanup (`controller.abort()`), or sequence ID ref check.
- **Memory leak:** Detached DOM nodes retained by forgotten `window.addEventListener`, `ResizeObserver`, or open `EventSource`/`WebSocket`. Diagnose via Chrome DevTools Heap Snapshot (`Comparison` -> `Detached HTMLElement`).

### 8. Error Boundaries — What They Catch vs Miss.
- Catch render errors, lifecycle errors, and constructor errors in child trees (`getDerivedStateFromError` + `componentDidCatch`).
- **Do NOT catch:** Async callbacks (`setTimeout`, `Promise` rejections), event handlers (`onClick`), or SSR errors—handle those explicitly via `try/catch` or `showBoundary` (`react-error-boundary`).
