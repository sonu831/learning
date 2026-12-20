# React Core, Hooks, Fiber & Performance Q&As (Staff Bar)

> **Tracking:** `Version: v1.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`
> **Recency & Weightage:** `Last 2–3 Years Only (2024–2026)` | `★★★` Core (`~70–92/100 loops`) · `★★☆` Frequent (`~40–65/100 loops`) · `★☆☆` Specialist (`~15–35/100 loops`)

---

### 1. How React Fiber Works & Why `useTransition` Exists (With Diagram) `★★★` `2024–26 · Asked ~76/100 loops`
**Why this matters:** Suppose a user types into a search box filtering 10,000 banking transactions. Without concurrent scheduling, the browser freezes for 300ms on every single keystroke.

```mermaid
flowchart TD
  Input["User Types in Search Input (Urgent Lane)"] --> Fiber["React Fiber Scheduler"]
  Fiber -->|Immediate Paint| UI["Input Box Updates Instantly (60fps)"]
  Fiber -->|Interruptible Low-Priority Lane| List["Re-render 10,000 Filtered Rows (useTransition)"]
  List -->|New Keystroke Arrives!| Abort["Pause Old Render & Restart with Latest Input"]
```

- **Simple Explanation:** Old React (Stack Reconciler) could not stop once it started rendering a huge tree. **React Fiber** breaks rendering into small interruptible units linked as a tree (`child`, `sibling`, `return`).
- **`useTransition`:** Used when *you own* the state setter (`startTransition(() => setFilter(text))`). Keeps typing snappy while showing `isPending` spinner.
- **`useDeferredValue`:** Used when *a parent passes you a prop* (`const deferredQuery = useDeferredValue(query)`) and you cannot wrap their setter.
- **What Question Can Be Asked Like That:** *"Should I wrap every `setState` in `useTransition`?"* -> **No!** Never wrap controlled text input `value` updates in `useTransition`, otherwise typing itself feels laggy; keep input state urgent and defer only the heavy downstream list/chart update.

---

### 2. Why Components Re-render & How to Fix It Without Overusing `useMemo` `★★★` `2024–26 · Asked ~90/100 loops`
A component re-renders for 3 reasons: (1) its own `state` changed, (2) its `Context` value changed, or (3) its **parent re-rendered** (even if props look identical!).
- **Real Example (Razorpay / Alkami Checkout Form):** Typing a 16-digit card number updates `cardNumber` state on the parent `<CheckoutPage>`, causing `<OrderSummary>`, `<ShippingAddress>`, and `<OffersList>` to re-render 16 times unnecessarily.
- **Clean Fixes (Best Order):**
  1. **Push state down (Colocation):** Move `cardNumber` into `<CardInput />` so keystrokes only re-render that small input.
  2. **Composition (`children` prop):** Wrap fast-changing state around `{children}`—since `children` was created by the grandparent, its reference didn't change, so React skips re-rendering it!
  3. **Split Context:** Keep `AuthStateContext` separate from `AuthActionsContext` (or use Zustand/selectors).
  4. **`React.memo` + `useCallback`:** Use as a targeted tool on heavy charts/tables, not blindly on tiny `<Button>` components (memorization itself has comparison cost).

---

### 3. `useEffect` vs `useLayoutEffect` & StrictMode Double Run `★★★` `2024–26 · Asked ~82/100 loops`
- **`useEffect`:** Runs **after** browser paints pixels on screen. Use for API calls, WebSockets, analytics.
- **`useLayoutEffect`:** Runs **synchronously before** paint. Use *only* when reading DOM size/position (`getBoundingClientRect`) to position a tooltip/popover so the user never sees a 1-frame jump/flicker.
- **What Question Can Be Asked Like That:** *"In React 18/19 dev mode, why does my `useEffect` API call fire twice?"* -> StrictMode intentionally mounts -> unmounts -> remounts components in dev to expose missing cleanup (`AbortController` or `clearInterval`). Never "fix" it by removing StrictMode; write proper cleanup!

---

### 4. Why Array Indexes Are Dangerous as `key` Props `★★★` `2024–26 · Asked ~76/100 loops`
- **Real Example:** You render 3 banking alerts `[A, B, C]` using `key={index}`. User dismisses alert `A`. Now `B` gets `key=0` and `C` gets `key=1`. React thinks `key=0` stayed and merely changed text, so any uncontrolled input or local expanded state inside `A` **bleeds onto `B`**! Always use stable database IDs (`key={item.id}`).

---

### 5. Debugging Race Conditions & Memory Leaks in React `★★★` `2024–26 · Asked ~88/100 loops`
- **Race Condition Example:** User types `"a"`, then `"ab"` quickly. Request 1 (`"a"`) takes 900ms; Request 2 (`"ab"`) takes 150ms. Request 1 resolves *last* and overwrites the screen with `"a"` results!
  - **Fix:** Pass `const controller = new AbortController()` to `fetch(..., { signal: controller.signal })` and call `controller.abort()` inside `useEffect` cleanup.
- **Memory Leak Example:** Opening and closing a live-log modal 20 times leaks `WebSocket` listeners or `window.addEventListener('resize', ...)`.
  - **How to prove it in interview:** Take two **Chrome DevTools Heap Snapshots** before and after opening/closing the modal -> filter by **Detached HTMLElement** -> inspect the **Retainers** tree to spot the uncleaned closure.

---

### 6. Error Boundaries — What They Catch vs. What They Miss `★★☆` `2024–26 · Asked ~64/100 loops`
- **Catches:** Crashes during rendering, lifecycle methods, and child constructors (`getDerivedStateFromError` + `componentDidCatch`).
- **Misses:** Errors inside `onClick` handlers, `setTimeout`, `async/await` API calls, and SSR! Handle async errors via `try/catch` + local error state (or `useErrorBoundary().showBoundary(err)`).
