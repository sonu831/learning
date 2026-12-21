# React Core

> **Tracking:** `Version: v2.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`

**Why this chapter matters:** Every Indian full-stack or UI-lead loop has a React round — re-renders, hooks, effects, keys and "Redux or Context?". GCCs and mid-product firms also ask React 19 and the Compiler. Dubai/EU/US ask more "why" than "what".

**Read first (must-know):** C1–C5, Q1–Q11, Q14 · **Skip if short on time:** Q12, Q13

# Part A — Concepts in plain English

## C1. Virtual DOM, reconciliation and Fiber

> **Think first:** A customer types in a filter over 10,000 bank transactions and the input lags. How could React let the keystroke go first?

- **What it is:** The virtual DOM is a cheap JS copy of the UI. Reconciliation compares the old and new copy to find the smallest real DOM change. Fiber does this work in small, pausable pieces.
- **Why we need it:** Touching the real DOM is slow, and one long render freezes typing. Fiber lets React pause low-priority work for a keypress.
- **Picture it:** An architect edits the blueprint (virtual DOM); the builder fixes only the changed rooms (commit). A foreman (Fiber) can pause painting to fix a leaking pipe first.

```mermaid
flowchart TD
  A["State changes"] --> B["Render: build new virtual tree"]
  B --> C["Diff with old tree (reconcile)"]
  C --> D["Commit: apply minimal DOM changes"]
  F["Urgent update arrives"] -.->|"Fiber can pause render"| B
```

**How it works:** Render phase is pure and can be paused or thrown away; the commit phase is quick and never paused. Diff rules: a different element type rebuilds the whole subtree; same type only updates changed props; lists are matched by `key`. Each Fiber node links to `child`, `sibling` and `return` (parent), so React can stop and resume walking.

**Example:** `<div className="a">` → `<div className="b">` = one attribute update. `<div>` → `<section>` = whole subtree unmounted and rebuilt, so local state inside is lost.

- **Real use case:** Filtering 10,000 transactions while typing — Fiber keeps the input responsive (see C6).
- **From my projects:** I led the first production React migration at Cvent; explaining the render/commit split helped the team stop doing DOM work inside render.

> **Fun fact:** Fiber was a ground-up rewrite of React's core engine; it shipped in React 16 in September 2017 without breaking the public API.

> **Quick check:**
> 1. Name the two phases of a React update. Which one can pause?
> 2. True or false: changing `<div>` to `<section>` keeps the child's local state — why?
> 3. Your team does DOM measuring inside render. Which phase should that move to?

> **Answers:** 1. Render (pausable) and commit (never paused). 2. False — a new element type rebuilds the subtree, so state is lost. 3. After commit — an effect (`useLayoutEffect` for layout).

## C2. Why components re-render, and the fixes

> **Think first:** On a checkout page, typing a card number makes the order summary and offers redraw 16 times. What is the first fix you would try?

- **What it is:** A component re-renders when (1) its state changes, (2) a context it reads changes, or (3) its parent re-renders — even with the same props.
- **Why we need it:** Most "React is slow" bugs are a big parent re-rendering many heavy children on every keystroke.
- **Picture it:** One person sneezes and the whole meeting stops. Move that person to a side room (colocation) — don't give everyone earplugs (memo everywhere).

```mermaid
flowchart LR
  A["Too many re-renders"] --> B["1. Move state down (colocate)"]
  B --> C["2. Pass slow parts as children"]
  C --> D["3. Split context (state vs actions)"]
  D --> E["4. memo on heavy parts (or let React Compiler do it)"]
```

**How it works:** Measure first (React DevTools Profiler), fix structure, memo last. `children` made by the grandparent keep the same reference, so React skips them. `React.memo` skips a re-render on shallow-equal props — useless with a new `{}` or arrow each time, so pair it with `useMemo`/`useCallback`.

**Example:**
```jsx
function CardField({ children }) {   // typing state lives only here
  const [card, setCard] = useState('');
  return <><input value={card} onChange={(e) => setCard(e.target.value)} />{children}</>;
}
// <CardField><OrderSummary /></CardField> -> OrderSummary is not re-rendered on typing
```

- **Real use case:** A checkout page where typing a card number re-rendered the summary, address and offers 16 times.
- **From my projects:** For dashboards like the Fuel-ix AI usage analytics, the fix is the same: keep filter state local and memoise heavy charts, so typing does not redraw them.

> **Real interview moment:** Re-render questions often come as a live snippet — "this list lags when I type, fix it". Interviewers watch if you move state down before `useMemo`. Follow-up: "how do you prove it is fixed?" (React DevTools Profiler).

> **Quick check:**
> 1. Name the three reasons a component re-renders.
> 2. True or false: `React.memo` helps even if you pass `onClick={() => save()}` — why?
> 3. A heavy chart re-renders on every filter keystroke. Give the fix order.

> **Answers:** 1. Own state, a context it reads, its parent re-renders. 2. False — a new arrow each render breaks shallow compare; use `useCallback`. 3. Colocate state → pass as `children` → split context → `memo`.

## C3. Hooks and effects (rules, cleanup, race conditions)

> **Think first:** A user searches "a", then "ab". The slow "a" reply arrives last and shows the wrong rows. Where would you stop this?

- **What it is:** Hooks (`useState`, `useEffect`, `useRef`…) give function components state and side effects. `useEffect` runs *after* paint; `useLayoutEffect` runs *before* paint.
- **Why we need it:** Effects sync React with the outside world — APIs, sockets, timers. Without cleanup, they leak or show stale data.
- **Picture it:** A hotel stay: the effect checks in; the cleanup checks out — return the key before the next guest (next effect) or when leaving (unmount).

```mermaid
flowchart LR
  A["Render and commit"] --> B["useLayoutEffect (before paint)"]
  B --> C["Browser paints"]
  C --> D["useEffect runs"]
  D --> E["Cleanup: before next run and on unmount"]
```

**How it works:** Rules of hooks: call them at the top level, same order every render — React stores hook state by call position. Dependencies must list every value used; missing ones cause stale closures. Race fix: abort the old request in cleanup. In dev, StrictMode mounts → unmounts → mounts again to expose missing cleanup.

**Example:**
```jsx
useEffect(() => {
  const ctrl = new AbortController();
  fetch(`/api/search?q=${q}`, { signal: ctrl.signal })
    .then((r) => r.json()).then(setRows)
    .catch((e) => { if (e.name !== 'AbortError') setError(e); });
  return () => ctrl.abort(); // runs before next effect and on unmount
}, [q]);
```

- **Real use case:** Search "a" (900 ms) then "ab" (150 ms) — without abort, the slow "a" result overwrites "ab".
- **From my projects:** In a TELUS-style live translation UI, this is the pattern I'd use — abort the older translation call when the user keeps typing.

> **Spot the bug:** (stale closure) The counter shows 1 and never goes up.

```jsx
function Ticker() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setCount(count + 1), 1000);
    return () => clearInterval(id);
  }, []);
  return <p>{count}</p>;
}
```

> **Answers:** The effect ran once, so its closure always sees `count = 0` and sets 1 forever. Fix: `setCount((c) => c + 1)` (or add `count` to deps).

> **Spot the bug:** (missing cleanup) Open and close this ADEPT live-log modal 20 times and the app slows down.

```jsx
function LiveLogs({ url }) {
  const [lines, setLines] = useState([]);
  useEffect(() => {
    const ws = new WebSocket(url);
    ws.onmessage = (e) => setLines((l) => [...l, e.data]);
  }, [url]);
  return <pre>{lines.join('\n')}</pre>;
}
```

> **Answers:** No cleanup — every open leaves a live socket updating an unmounted component. Fix: `return () => ws.close();` inside the effect.

> **Quick check:**
> 1. When does an effect's cleanup run?
> 2. True or false: a hook inside an `if` is fine if the condition rarely changes — why?
> 3. You must place a tooltip next to a button without a flicker. Which hook?

> **Answers:** 1. Before the next run of the effect and on unmount. 2. False — React stores hooks by call order; skipping one shifts every later slot. 3. `useLayoutEffect` (runs before paint).

## C4. Keys, controlled and uncontrolled inputs

> **Think first:** You dismiss the first alert in a banking alert list, and the second alert suddenly appears expanded. What went wrong?

- **What it is:** A `key` tells React which list item is which. A controlled input takes its value from state; an uncontrolled input keeps its own value in the DOM (read via `ref` or `FormData`).
- **Why we need it:** Wrong keys make state jump between rows. Picking controlled vs uncontrolled decides re-render cost and validation style.
- **Picture it:** Keys are seat numbers on a train. If you number by queue position, everyone's luggage shifts when one person gets off.

```mermaid
flowchart LR
  A["List A, B, C with key = index"] --> B["Delete A"]
  B --> C["B now has key 0, React reuses old DOM and state"]
  C --> D["Wrong row keeps old input text"]
```

**How it works:** Use a stable id from data (`key={item.id}`); index is fine only for static, never-reordered lists. Changing a key on purpose resets a component (`<Form key={userId} />`). Controlled = instant validation, formatting, more renders. Uncontrolled = fewer renders, good for big simple forms (React Hook Form uses this).

**Example:**
```jsx
<input value={amount} onChange={(e) => setAmount(e.target.value)} />  // controlled
<input name="amount" defaultValue="0" ref={amountRef} />              // uncontrolled
```

- **Real use case:** Dismissable banking alerts keyed by index — dismissing one moved its expanded state to the next alert.
- **From my projects:** A shared design system like the one I built for Fuel-ix should let inputs work both controlled and uncontrolled.

> **Spot the bug:** Delete the first payee and the typed note jumps to the next row.

```jsx
{payees.map((p, i) => (
  <li key={i}>
    {p.name} <input placeholder="Note" />
    <button onClick={() => remove(p.id)}>Delete</button>
  </li>
))}
```

> **Answers:** `key={i}` — after a delete, indexes shift, so React reuses row 0's DOM (and its input text) for the next payee. Fix: `key={p.id}`.

> **Quick check:**
> 1. When is the index as key safe?
> 2. True or false: `key={Math.random()}` fixes key warnings safely — why?
> 3. A 50-field KYC form re-renders on every keystroke. Controlled or uncontrolled?

> **Answers:** 1. Only for a static list that is never added to, removed from or sorted. 2. False — every render remounts every row. 3. Uncontrolled (React Hook Form).

## C5. Choosing state management: server vs client state

> **Think first:** Your dashboard has 5 widgets that all need the account list. How many API calls should go out, and who should cache the result?

- **What it is:** *Server state* is data owned by the backend (accounts, tickets) — it needs caching, refetch and invalidation. *Client state* is UI-only (modal open, wizard step, theme).
- **Why we need it:** Teams put API data in Redux and hand-write loading, caching and refetch. A query library does it for you.
- **Picture it:** Server state is the bank's ledger — you keep a cached passbook copy and refresh it. Client state is your own notepad.

```mermaid
flowchart TD
  A["What kind of state?"] --> B["From an API"]
  A --> C["UI only"]
  B --> D["TanStack Query or RTK Query"]
  C --> E["useState first, if shared: Context, Zustand or Redux Toolkit"]
```

| Tool | Best for | Watch out |
|---|---|---|
| Context | Theme, auth user, locale | Every reader re-renders on change |
| Redux Toolkit | Big apps, many devs, devtools, middleware | More ceremony; not for API cache |
| Zustand | Small shared store with selectors | Fewer conventions for big teams |
| TanStack Query | Server cache, dedupe, retry, invalidation | Not for pure UI state |

**How it works:** Start local; lift only when shared. Context is a transport, not a store — split it or use selectors. Props drilling past 3–4 levels → composition first, then Context or a store.

**Example:** `useQuery({ queryKey: ['accounts', userId], queryFn })` dedupes calls from 5 widgets into 1 request and refetches on window focus.

- **Real use case:** A banking dashboard — accounts via TanStack Query, "selected account" and filters in Zustand or the URL.
- **From my projects:** At Fuel-ix I used Redux for shared client workflows; for new work I keep server data in a query cache instead.

> **Real interview moment:** "Redux or Context?" is close to a standard question in Indian service-company React rounds. The usual follow-up is "then why do big teams still use Redux?" — answer: conventions, devtools, middleware for many developers.

> **Quick check:**
> 1. Give one example each of server state and client state.
> 2. True or false: Context is a store with built-in selectors — why?
> 3. A theme toggle and a ticket list from the API. Where does each live?

> **Answers:** 1. Server: accounts, tickets. Client: modal open, wizard step, theme. 2. False — Context is a transport; every reader re-renders on change. 3. Theme → Context; ticket list → TanStack Query.

## C6. Concurrent rendering: useTransition and useDeferredValue

> **Think first:** In the Fuel-ix analytics filter, which can lag one frame — the input box or the charts?

- **What it is:** Ways to mark some updates as *non-urgent* so React can interrupt them for urgent ones (typing, clicks).
- **Why we need it:** Typing in a filter over a huge list lags because every key waits for the list to re-render.
- **Picture it:** An ambulance lane. Keystrokes take the ambulance lane; the big list re-render waits in normal traffic.

```mermaid
flowchart TD
  K["Keystroke"] --> U["Urgent: update input value"]
  K --> T["Transition: update filter"]
  T --> L["Render big list (interruptible)"]
  K2["Next keystroke"] -.->|"abandon old list render"| L
```

**How it works:** `useTransition` — you own the setter: `startTransition(() => setFilter(v))`, `isPending` shows a hint. `useDeferredValue` — you only get a prop: `const d = useDeferredValue(query)`. Never put the input's own value in a transition.

**Example:**
```jsx
const [isPending, startTransition] = useTransition();
function onChange(e) {
  setQuery(e.target.value);                           // urgent
  startTransition(() => setFilter(e.target.value));   // can be interrupted
}
```

- **Real use case:** A transaction search over thousands of rows (pair with virtualization — Ch. *Frontend Architecture*).
- **From my projects:** The Fuel-ix analytics filters were a good fit — charts can lag a frame, the input cannot.

> **Quick check:**
> 1. Which hook do you use when you only receive the value as a prop?
> 2. True or false: put the input's own `setQuery` inside `startTransition` — why?
> 3. A transaction search over 20,000 rows still lags with a transition. What else do you add?

> **Answers:** 1. `useDeferredValue`. 2. False — typing itself becomes laggy; only the list filter goes in the transition. 3. List virtualization.

## C7. React 19 and the React Compiler *(as of Dec 2026)*

> **Think first:** A support agent clicks "Mark as read". Should the tick wait for the server, or show now and undo if it fails?

- **What it is:** React 19 (stable Dec 2024) added **Actions** — async functions run inside transitions, plus form `action={fn}`. New hooks: `useActionState`, `useOptimistic`, `useFormStatus`, and `use()`. React Compiler 1.0 (Oct 2025) adds memoisation automatically at build time.
- **Why we need it:** Every form re-wrote pending/error/optimistic code; every team argued about `useMemo`. React 19 and the Compiler remove that boilerplate.
- **Picture it:** Earlier you tracked your bank token yourself. Now the counter shows a live status board.

```mermaid
flowchart TD
  A["form action"] --> B["useActionState: pending, result, error"]
  A --> C["useOptimistic: show change now"]
  B --> D["Server or API call"]
  D -->|"fails"| E["Optimistic value rolls back"]
```

**How it works:** `use(promise)` suspends until it resolves; `use(Context)` can be called conditionally. `ref` is now a normal prop (no `forwardRef`); `<title>`/`<meta>` in components are hoisted to `<head>`. React 19.2 (Oct 2025) added `<Activity>` (hide UI but keep state) and `useEffectEvent` (read latest values in an effect without re-running it). Latest minor is 19.3 (Sep 2026); no React 20 yet. Next.js 16 supports the Compiler as stable but opt-in.

**Example:**
```jsx
const [state, formAction, isPending] = useActionState(saveName, { error: null });
<form action={formAction}>
  <input name="name" /> <button disabled={isPending}>Save</button>
  {state.error && <p role="alert">{state.error}</p>}
</form>
```

- **Real use case:** "Mark as read" in a support inbox — `useOptimistic` ticks it instantly and rolls back on failure.
- **From my projects:** For the TELUS Next.js platform, form + server-action patterns replace hand-written loading flags.

> **Fun fact:** React was open-sourced at JSConf US in May 2013; the first reaction to JSX mixing HTML into JS was mostly negative.

> **Quick check:**
> 1. Which hook gives you pending, result and error for a form action?
> 2. True or false: in React 19 you still need `forwardRef` to pass a ref — why?
> 3. React Compiler is on. Do you add `useMemo` to every list?

> **Answers:** 1. `useActionState`. 2. False — `ref` is a normal prop now. 3. No — the Compiler memoises at build time; keep manual memo as an escape hatch.

> **Draw from memory:** React's update pipeline. Must show: state change, render (new virtual tree), diff / reconcile, commit (minimal DOM changes), and Fiber pausing render for an urgent update. Check against the diagram in C1.

# Part B — Interview questions

## Q1. Virtual DOM, reconciliation and Fiber
`★★★ Must-know` · `Asked ~78/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Concept:** C1 · **In one line:** React diffs a cheap JS tree and commits minimal DOM changes; Fiber makes that render work pausable.

> **Say it:** "React keeps a virtual tree. On a state change it renders a new tree, diffs it against the old one using type and key, and commits only the changes. Fiber splits the render into small units so urgent updates like typing can interrupt slow ones. The commit itself is never paused."

- *Trap:* "Is the virtual DOM always faster?" → No; it is a good default, not magic. Its win is predictable updates plus scheduling.

## Q2. Why does a component re-render? How do you stop extra renders?
`★★★ Must-know` · `Asked ~90/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Concept:** C2 · **In one line:** State, context or parent re-render; fix with colocation, children, context split, then memo.

> **Say it:** "A component re-renders on its own state change, a context change, or when its parent re-renders. I first profile with React DevTools. Then I fix structure: move state down, pass heavy parts as `children`, split context. Only then I add `React.memo` with stable props — that is how I'd stop dashboard charts redrawing on every keystroke."

- *Trap:* "Does `memo` help if you pass `style={{}}`?" → No; a new object each render breaks shallow compare.

## Q3. useMemo vs useCallback vs React.memo — when do they help?
`★★★ Must-know` · `Asked ~78/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU · US`

**Concept:** C2 · **In one line:** `useMemo` caches a value, `useCallback` caches a function, `React.memo` skips a child render on equal props.

> **Say it:** "`useMemo` caches a computed value, `useCallback` caches a function reference, and `React.memo` skips a child re-render when its props are shallow-equal. They work as a team — `memo` on a child is useless if I pass a fresh arrow each render, so I pair it with `useCallback`. I add them only after the Profiler shows a real cost, and with React Compiler on, most of this is automatic."

- *Trap:* "Wrap everything?" → No; memo has a compare cost. With React Compiler on, most manual memo goes away.

## Q4. Rules of hooks — why not inside an if?
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai`

**Concept:** C3 · **In one line:** React matches hook state by call order; a conditional hook shifts the order and mixes up state.

> **Say it:** "React does not store hook state by name; it stores it by call position — first `useState`, second `useState`, and so on. If a hook sits inside an `if`, one render may skip it and every hook after it reads the wrong slot. So I call hooks only at the top level, and the ESLint hooks plugin catches mistakes in review."

- *Trap:* "Is `use()` an exception?" → Yes, `use` can be called conditionally (React 19).

## Q5. useEffect vs useLayoutEffect; dependencies and cleanup
`★★★ Must-know` · `Asked ~85/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Concept:** C3 · **In one line:** `useEffect` runs after paint (APIs, sockets); `useLayoutEffect` before paint (measure DOM to avoid flicker).

> **Say it:** "I use `useEffect` for side effects like fetching and subscriptions, always returning a cleanup. `useLayoutEffect` is only for reading layout — like placing a tooltip — because it blocks paint. Deps must list every value I read, otherwise I get stale closures."

- *Trap:* "Why does my effect run twice in dev?" → StrictMode remount checks your cleanup; do not remove StrictMode, fix cleanup.
- *Trap:* "`setCount(count + 1)` in an interval stays at 1?" → Stale closure; use `setCount((c) => c + 1)`.

## Q6. How do you handle race conditions when fetching data?
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: GCC · Mid-product` · `Also: EU · US`

**Concept:** C3 example · **In one line:** Abort the old request in effect cleanup with `AbortController`, or use TanStack Query which handles it.

> **Say it:** "Say the user searches 'a', then 'ab', and the slow 'a' response comes last — it overwrites the right result. I create an `AbortController` in the effect and abort it in the cleanup, so the old request is cancelled when the query changes and I ignore the `AbortError`. In bigger apps I let TanStack Query handle this, since it also dedupes and caches."

- *Trap:* "Is an `ignore` flag enough?" → It hides stale results, but abort also saves network and server work.
- *Trap:* "Opening and closing a live-log modal 20 times makes the app slow?" → Leaked WebSocket or `resize` listeners. Prove it with two Chrome heap snapshots → filter *Detached* elements → read the *Retainers* path; fix the effect cleanup.

## Q7. Why keys? Why not array index?
`★★★ Must-know` · `Asked ~80/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU`

**Concept:** C4 · **In one line:** Keys match items across renders; index keys move state to the wrong row when items are added, removed or sorted.

> **Say it:** "Keys tell React which item is which between renders. With the index as key, deleting the first row shifts every index, so React reuses the wrong DOM and state — an input's text jumps to the next row. I always use a stable id from the data, and sometimes I change a key on purpose to reset a form."

- *Trap:* "Use `Math.random()` as key?" → Worse; every render remounts every row.

## Q8. Controlled vs uncontrolled components
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · Mid-product` · `Also: Dubai`

**Concept:** C4 · **In one line:** Controlled = value in React state; uncontrolled = value in the DOM, read via ref or FormData.

> **Say it:** "In a controlled input, React state is the source of truth, so I get instant validation and formatting but a re-render per keystroke. Uncontrolled inputs keep the value in the DOM and I read it on submit via a ref or `FormData`. For a big 50-field form I prefer React Hook Form, which is uncontrolled underneath; for a small form with live formatting, controlled."

- *Trap:* "Big 50-field form?" → Uncontrolled (React Hook Form) to avoid a re-render per keystroke.

## Q9. useState vs useRef
`★★★ Must-know` · `Asked ~60/100 (est.)` · `India: Service · Mid-product` · `Also: Dubai`

**Concept:** C3 · **In one line:** Changing state re-renders; changing `ref.current` does not — use refs for DOM nodes, timers, latest values.

> **Say it:** "Both survive re-renders, but changing state triggers a re-render and changing `ref.current` does not. I use state for anything the UI shows, and a ref for DOM nodes, timer ids, or the latest value a callback needs to read. I avoid reading refs during render, because React does not track them."

- *Trap:* "Read `ref.current` during render?" → Avoid; it is not tracked and can show stale UI.

## Q10. Write a custom hook
`★★★ Must-know` · `Asked ~75/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU`

**Concept:** C3 · **In one line:** A function starting with `use` that reuses stateful logic (`useDebounce`, `useFetch`); each caller gets its own state.

> **Say it:** "A custom hook is just a function whose name starts with `use` and which calls other hooks. It shares logic, not state — two components calling `useDebounce` each get their own timer. I usually write `useDebounce` or `useFetch` with an `AbortController` cleanup, and keep the return shape small, like `{ data, error, loading }`."

- *Trap:* "Does a custom hook share state between components?" → No; share via Context or a store. Code: Ch. *React UI Coding Drills*, Drill 1.

## Q11. Context vs Redux Toolkit vs Zustand vs TanStack Query
`★★★ Must-know` · `Asked ~80/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Concept:** C5 · **In one line:** Split server state (query cache) from client state (local → Context → Zustand/RTK).

> **Say it:** "I first separate server state from client state. Server data goes into TanStack Query or RTK Query — caching, dedupe and invalidation for free. UI state stays local; if shared and rarely changing, Context; if shared and busy, Zustand or Redux Toolkit. At Fuel-ix we used Redux for shared workflows; today I would not put API cache in Redux by hand."

- *Trap:* "How do you avoid props drilling?" → Composition first, then Context; a store only if updates are frequent.

## Q12. Error boundaries — what do they catch?
`★★☆ Should-know` · `Asked ~55/100 (est.)` · `India: GCC · Mid-product` · `Also: EU · US`

**Concept:** C1 (render phase) · **In one line:** They catch errors during render, lifecycle and constructors below them — not event handlers, async code or SSR.

- *Trap:* "Function component boundary?" → Still needs a class (or `react-error-boundary`). Code: Ch. *React UI Coding Drills*, Drill 3.
- *Trap:* "Error in an `onClick` or `await`?" → Not caught; use `try/catch` + error state, or `showBoundary(err)` from `react-error-boundary` to push it to the boundary.

## Q13. useTransition vs useDeferredValue
`★★☆ Should-know` · `Asked ~50/100 (est.)` · `India: GCC · Mid-product` · `Also: EU · US` · `Trend: rising → HOT 2027`

**Concept:** C6 · **In one line:** Transition when you own the setter; deferred value when you only receive the prop.

- *Trap:* "Wrap the input value in a transition?" → No; typing itself becomes laggy.

## Q14. What is new in React 19? Do we still need useMemo?
`★★★ Must-know` · `Asked ~60/100 (est.)` · `India: GCC · Mid-product` · `Also: Dubai · EU · US` · `Trend: rising → HOT 2027`

**Concept:** C7 · **In one line:** Actions for async forms, `useActionState`/`useOptimistic` for pending and instant UI, `use()` for promises/context, ref as prop.

> **Say it:** "React 19 makes async forms first-class. A form `action` runs inside a transition; `useActionState` gives me pending, result and error; `useOptimistic` shows the change instantly and rolls back on failure. `use` reads a promise or context. 19.2 added `Activity` and `useEffectEvent`. As of Dec 2026 the latest minor is 19.3 — I check release notes before an upgrade."

- *Trap:* "Is `useFormState` still used?" → Renamed to `useActionState` in React 19.
- *Trap:* "With React Compiler, do we still need `useMemo`?" → Mostly no; it auto-memoises at build time. Keep manual memo as an escape hatch; it skips code that breaks hook rules.

## Quick revision (end of chapter)

| Question | One-line answer | ★ | Asked (est.) |
|---|---|---|---|
| Q1 VDOM, Fiber | Diff cheap tree; Fiber pauses render | ★★★ | ~78 |
| Q2 Re-renders | Colocate, children, split context, then memo | ★★★ | ~90 |
| Q3 Memo hooks | Value / function / component cache | ★★★ | ~78 |
| Q4 Hook rules | Order-based state; top level only | ★★★ | ~70 |
| Q5 Effects | After paint vs before paint; always clean up | ★★★ | ~85 |
| Q6 Races | AbortController in cleanup | ★★★ | ~70 |
| Q7 Keys | Stable ids, never random | ★★★ | ~80 |
| Q8 Controlled | State-driven vs DOM-driven | ★★★ | ~70 |
| Q9 State vs ref | Ref change does not re-render | ★★★ | ~60 |
| Q10 Custom hook | Reuse logic, not state | ★★★ | ~75 |
| Q11 State tools | Server cache vs client store | ★★★ | ~80 |
| Q12 Error boundary | Render errors only | ★★☆ | ~55 |
| Q13 Transition | Own setter vs received prop | ★★☆ | ~50 |
| Q14 React 19, Compiler | Actions, optimistic, use(); auto memo | ★★★ | ~60 |

# Grill drill

### Grill: Re-renders
1. *"When does a component re-render?"* → Its state changes, a context it reads changes, or its parent re-renders.
2. *"Parent re-renders, props are the same — does the child re-render?"* → Yes, unless it is wrapped in `memo`.
3. *"So wrap everything in `memo`?"* → No; compare has a cost and new objects break it. Fix structure first.
4. *"Context update re-renders half the app?"* → Split state and actions contexts, memoise the provider value, or use a store with selectors.
5. *"How do you measure it?"* → React DevTools Profiler ("why did this render?") and INP in RUM.
6. *"Does React Compiler end this discussion?"* → It removes manual memo; state placement and context design still matter.

### Grill: Fetching data in useEffect
1. *"What can go wrong with fetch in `useEffect`?"* → Races, leaks, double calls in dev, parent-child waterfalls.
2. *"Fix the race."* → `AbortController` in cleanup; ignore `AbortError`.
3. *"Why does it fire twice in dev?"* → StrictMode remounts to test cleanup; production runs once.
4. *"Ten widgets need the same data?"* → TanStack Query dedupes into one request and caches it.
5. *"Parent fetches, then child fetches — slow."* → Start both in parallel higher up, or use Server Components / route loaders.
6. *"User leaves the page mid-request?"* → Abort on unmount, so no state update and no wasted server work.
