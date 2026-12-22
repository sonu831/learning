# React Core

> **Tracking:** `Version: v3.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`

**Why this chapter matters:** Every Indian full-stack or UI-lead loop has a React round: re-renders, hooks, effects, keys, "Redux or Context?" and a live custom-hook task. GCCs and mid-product firms also ask React 19, the Compiler and "how would you structure a big React app"; Dubai/EU/US ask more "why" than "what".

**In this chapter you will learn:**
- How React turns a state change into a screen change (render phase, commit phase, Fiber).
- Why a component re-renders, and the fix order: move state down → `children` → split context → `memo`.
- How hooks are stored (slots), why the rules exist, and how stale closures happen.
- When effects and cleanups run, in which order, and when an effect is the wrong tool.
- How to write the custom hooks interviewers ask for (`useDebounce`, `useFetch`, `usePrevious`, …) and explain them line by line.

```mermaid
flowchart LR
  S["setState or new props"] --> R["C1 Render and commit"]
  R --> RR["C2 Who re-renders"]
  R --> H["C3 Hook slots and closures"]
  H --> E["C4 Effects and cleanup"]
  RR --> K["C5 Keys and inputs"]
  RR --> SM["C6 Server vs client state"]
  R --> CC["C7 Concurrent and Suspense"]
  CC --> N["C8 React 19 and Compiler"]
  H --> PC["Part C custom hooks"]
```

*What to notice:* everything starts at one state change. C1 is the engine; every other concept is a rule about how that engine behaves.

**Read first (must-know):** C1–C8, Q1–Q11, Q14, Q16, Q17, Q20, Q21, Q29, Q32, Q34, Q38 · **Skip if short on time:** Q15, Q26, Q28, Q36, Q37
**If you have 30 minutes, read:** C2, C3, C4, Q2, Q5, Q16, Q29, Q34.

# Part A — Concepts in plain English

## C1. Virtual DOM, reconciliation and Fiber (render vs commit)
`★★★ Must-know`

> **Think first:** A customer types in a filter over 10,000 bank transactions and the input lags. How could React let the keystroke go first?

> **30-second version:** React keeps a cheap JavaScript copy of the UI (the virtual DOM). On a change it builds a new copy, compares it with the old one (reconciliation), and touches only the changed real DOM nodes (commit). Fiber is the engine that does the comparing in small, pausable units. Remember: **render can pause, commit never pauses.**

**What it is:** The *virtual DOM* is a tree of plain JS objects that describes the UI. *Reconciliation* is the diff between the old tree and the new tree. *Fiber* is React's internal work unit: one Fiber object per component or element, linked so React can stop and resume.

**Why it exists:** Real DOM changes are slow, because the browser must recalculate layout and repaint. Without a diff, you would rebuild the whole page on every keystroke. Without Fiber, one long render blocks the main thread, so typing and clicks freeze.

**Picture it:** An architect and a builder. The architect redraws the blueprint on paper (render). He compares it with the old blueprint and marks only the changed rooms. The builder then fixes only those rooms in one pass (commit). A foreman (Fiber) can stop the architect mid-drawing to handle a leaking pipe first.

| Analogy part | Real part |
|---|---|
| Blueprint on paper | Virtual DOM (JS objects) |
| Comparing old and new blueprint | Reconciliation (diff) |
| Builder fixing changed rooms | Commit phase (real DOM writes) |
| Foreman who can pause the architect | Fiber scheduler |
| Leaking pipe | Urgent update (keystroke, click) |

Read the table left to right: paper work is cheap and can be redone, but building work is expensive and must be done once. That is exactly why React splits work into a cheap, pausable render and a short, final commit.

```mermaid
flowchart LR
  subgraph RP["Render phase - pure, can pause or restart"]
    A["Call components"] --> B["Build new Fiber tree"]
    B --> C["Diff with old tree"]
  end
  subgraph CP["Commit phase - sync, never paused"]
    D["Apply DOM changes"] --> E["Run layout effects"]
    E --> F["Browser paints"]
  end
  C --> D
  F --> G["Run useEffect"]
```

*What to notice:* only the left box can be paused or thrown away. Anything that touches the DOM lives on the right.

```mermaid
sequenceDiagram
  participant U as User
  participant S as Scheduler
  participant R as Render phase
  participant C as Commit phase
  U->>S: 1. setState via click or keystroke
  S->>R: 2. start work on the root Fiber
  R->>R: 3. call components, diff children
  R->>S: 4. time slice used up, yield
  S->>R: 5. resume or restart if urgent work came
  R->>C: 6. finished tree handed over
  C->>U: 7. DOM updated, browser paints
```

1. A state setter is called. React marks that component's Fiber, and the path up to the root, as "has work".
2. The scheduler picks the highest-priority work (React calls a priority a *lane*) and starts rendering from the root.
3. React calls your component functions top-down. It compares what each one returns with the previous output to find changes.
4. For non-urgent (transition) work, React checks the clock after each Fiber. After about 5 ms it yields, so the browser can handle input.
5. If an urgent update arrived meanwhile, React throws the half-built tree away and renders the urgent update first. This is safe because render has no side effects.
6. When the whole tree is ready, React hands the list of changes to the commit phase.
7. Commit writes all DOM changes in one synchronous pass, runs layout effects, and lets the browser paint. The user never sees a half-updated screen.

**Diff rules (the three that interviewers test):**
- **Different element type** at the same position (`<div>` → `<section>`, or `<Cart>` → `<Wishlist>`): React unmounts the whole subtree and builds a new one. All local state inside is lost.
- **Same type**: React keeps the DOM node and updates only the props that changed, such as one `className`.
- **Lists**: children are matched by `key`, not by position (see C5).

These rules make the diff O(n) — it looks at each node once — instead of the O(n³) a perfect tree diff would need. React trades a little accuracy for a lot of speed.

Each Fiber has three pointers: `child`, `sibling` and `return` (its parent). So React walks the tree with a simple loop, not recursion. A loop can stop at any Fiber and continue later; a recursive call stack cannot be paused halfway.

**In simple words:** React draws a new plan on paper, compares it with the old plan, and changes only the real parts that differ.

**Watch it move:** filter over 10,000 rows, typed as a transition (C7).

| Time | Main thread doing | Screen |
|---|---|---|
| 0 ms | User types "s"; input updates (urgent, commits now) | Input shows "s" |
| 1–5 ms | Render rows 1–900 for the filter (transition) | Old list |
| 5 ms | Yield; browser checks for input | Old list |
| 6 ms | User types "su"; urgent update wins | Input shows "su" |
| 7 ms | Half-built "s" tree thrown away; start "su" render | Old list |
| ~60 ms | "su" tree finished; commit in one pass | New list |

How to read it: the input column changes within a millisecond of each key, while the list column stays old until a full tree is ready. The thrown-away "s" work at 7 ms is the price; a responsive input is the gain.

**Worked example:** each row costs about 0.05 ms to render. 10,000 rows × 0.05 ms = 500 ms. A 60 fps screen has a 16.7 ms frame budget. So one blocking render eats about 30 frames, and every keystroke feels stuck. Marked as a transition, React yields every ~5 ms, so a keystroke waits at most ~5 ms. *Important:* Fiber makes pausing possible, but React only yields for non-urgent work. A plain `setState` from a click still renders in one pass.

**Code walkthrough:** changing the element type loses state.

```jsx
function Statement({ compact }) {
  // Same position, different element type on toggle
  return compact
    ? <div className="card"><NoteBox /></div>
    : <section className="card"><NoteBox /></section>;
}

function NoteBox() {
  const [note, setNote] = useState('');
  return <input value={note} onChange={(e) => setNote(e.target.value)} />;
}

// Fix: keep one element type and change only the prop
function StatementFixed({ compact }) {
  return <div className={compact ? 'card small' : 'card'}><NoteBox /></div>;
}
```

**What this code does, line by line:**
1. `Statement` returns either a `<div>` or a `<section>` at the same place in the tree.
2. `NoteBox` keeps the user's typed note in local state.
3. When `compact` flips, React sees a new element type at that position.
4. Rule 1 applies: React unmounts the old subtree, so `NoteBox` and its `note` are destroyed.
5. The user's half-typed note disappears. This is a real bug, not a theory.
6. `StatementFixed` keeps the same `<div>` type, so React only updates `className` (rule 2).
7. `NoteBox` stays mounted and keeps its state.

**Real use cases:**
- *Banking:* a 10,000-row transaction filter stays responsive because the list render is interruptible (with C7).
- *SaaS migration:* I led the first production React migration at Cvent. Explaining the render/commit split helped the team stop doing DOM work inside render.

**Product & business lens:**
- Feature: instant search on a bank statement or a Flipkart product list during a sale.
- Metric it moves: INP (Interaction to Next Paint, Google's responsiveness metric). "Good" is 200 ms or less.
- Cost of getting it wrong: laggy typing reads as "the app hangs"; users abandon search and call support.

**Where it breaks:**
- *DOM reads or writes inside render.* Render may run twice or be thrown away, so the side effect runs at the wrong time. Detect it with StrictMode double logs, then move DOM work into an effect.
- *Element type flips* (`div`/`section`, or a component defined inside another component). Every render creates a "new" type, so state resets on each render. React DevTools shows the remount; define components at module level and keep types stable.
- *Assuming the virtual DOM is always faster.* It adds diff work on top of DOM work. Its real win is predictable updates plus scheduling, not raw speed.

> **Fun fact:** Fiber was a ground-up rewrite of React's core engine. It shipped in React 16 in September 2017 without breaking the public API.

> **Quick check:**
> 1. Name the two phases of a React update. Which one can pause?
> 2. True or false: changing `<div>` to `<section>` keeps the child's local state — why?
> 3. Your team does DOM measuring inside render. Which phase should that move to?

> **Answers:** 1. Render (pausable) and commit (never paused) — render has no side effects, so React can safely throw it away, but a half-done commit would show a broken screen. 2. False — a new element type makes React unmount the old subtree and mount a new one, so state is lost. 3. After commit, in `useLayoutEffect` — only then does the DOM exist in its final form, and render may run more than once.

> **Explain it back:** React builds a new ___ tree in the ___ phase, which can pause; then it applies the changes in the ___ phase, which never pauses.

> **Answers:** virtual (Fiber) · render · commit — the split lets React do slow thinking in small pieces and fast DOM writing in one pass.

## C2. Why components re-render, and the fixes
`★★★ Must-know`

> **Think first:** On a checkout page, typing a card number makes the order summary and offers redraw 16 times. What is the first fix you would try?

> **30-second version:** A component re-renders when its own state changes, a context it reads changes, or its parent re-renders. Most "React is slow" bugs are a big parent re-rendering heavy children on every keystroke. Fix order: **measure → move state down → pass slow parts as `children` → split context → `memo` last.**

**What it is:** A *re-render* means React calls your component function again to get fresh JSX. It does not mean the DOM changes. The DOM changes only if the diff finds a difference.

**Why it exists:** React does not track which props a child really uses. So when a parent renders, it renders all its children by default. This is safe and simple, but it gets expensive when state sits too high in the tree.

**Picture it:** One person sneezes in a meeting and the whole meeting stops. The right fix is to move that person to a side room (colocate state). Giving everyone earplugs (`memo` everywhere) is the wrong first fix.

| Analogy part | Real part |
|---|---|
| Person who sneezes | Fast-changing state (typed card number) |
| Whole meeting stops | Every child of that parent re-renders |
| Side room | A small child component that owns the state |
| Earplugs for everyone | `React.memo` on every component |

The takeaway from the table: the cheapest fix changes *where* state lives, not *how* every child compares props. Earplugs also have a cost — `memo` compares props on every render.

**Before — state lives in the page (red = re-renders on every keystroke):**

```mermaid
flowchart TD
  P["CheckoutPage holds card state - RE-RENDERS"] --> CF["CardField - RE-RENDERS"]
  P --> OS["OrderSummary - RE-RENDERS"]
  P --> OF["Offers - RE-RENDERS"]
  P --> AD["Address - RE-RENDERS"]
  OS --> LI["40 LineItems - RE-RENDER"]
  classDef hot fill:#fde2e2,stroke:#c0392b,color:#000
  class P,CF,OS,OF,AD,LI hot
```

**After — state moved down into `CardField`:**

```mermaid
flowchart TD
  P["CheckoutPage - quiet"] --> CF["CardField holds card state - RE-RENDERS"]
  P --> OS["OrderSummary - quiet"]
  P --> OF["Offers - quiet"]
  P --> AD["Address - quiet"]
  OS --> LI["40 LineItems - quiet"]
  classDef hot fill:#fde2e2,stroke:#c0392b,color:#000
  class CF hot
```

*What to notice:* the same keystroke now re-renders 1 component instead of 45. No `memo` was needed.

```mermaid
flowchart LR
  A["Too many re-renders"] --> M["0. Measure with Profiler"]
  M --> B["1. Move state down"]
  B --> C["2. Pass slow parts as children"]
  C --> D["3. Split context"]
  D --> E["4. memo plus stable props"]
```

0. **Measure first.** Record an interaction in the React DevTools Profiler and turn on "Record why each component rendered". You now know which component is slow and why it rendered.
1. **Move the fast-changing state down** into the smallest component that needs it. Parents above it stop re-rendering, as the before/after trees show.
2. **Pass slow parts as `children`** when the state must stay high. The grandparent creates those elements, so they keep the same object reference and React skips them.
3. **Split a busy context** into "state" and "actions", or move it to a store with selectors. Then a component that only needs `dispatch` does not re-render when data changes.
4. **Only then add `React.memo`** on heavy children, and keep their props stable with `useMemo`/`useCallback`. Without stable props, `memo` compares and still re-renders.

**Watch it move:** typing "4111" in the card field.

| Keystroke | Before: components rendered | After: components rendered |
|---|---|---|
| "4" | 45 | 1 |
| "41" | 45 | 1 |
| "411" | 45 | 1 |
| "4111" | 45 | 1 |

How to read it: the left column grows with the size of the page, the right column stays at one. That is the real goal — re-render cost should depend on what changed, not on how big the page is.

**Worked example:** a 16-digit card number means 16 keystrokes. Before: 16 × 45 = 720 component renders. If `OrderSummary` with 40 line items costs 8 ms, each keystroke wastes at least 8 ms, half of a 16.7 ms frame. After moving state down: 16 renders of one small input, under 1 ms each.

**Code walkthrough:** the `children` trick when the state cannot move.

```jsx
function CardField({ children }) {
  const [card, setCard] = useState('');          // typing state lives only here
  return (
    <>
      <input value={card} onChange={(e) => setCard(e.target.value)} />
      {children}
    </>
  );
}

function CheckoutPage() {
  return (
    <CardField>
      <OrderSummary />                       {/* created by CheckoutPage */}
    </CardField>
  );
}
```

**What this code does, line by line:**
1. `CardField` owns the `card` state, so only `CardField` re-renders on typing.
2. It renders the input and then whatever it received as `children`.
3. `CheckoutPage` creates the `<OrderSummary />` element once per *its own* render.
4. When `CardField` re-renders, `children` is the same object as last time.
5. React sees the same element reference and skips `OrderSummary` completely.
6. Result: typing never re-renders the summary, with zero `memo`.

**`React.memo`, `useMemo`, `useCallback` in one table:**

| Tool | Caches | Use when |
|---|---|---|
| `React.memo(Comp)` | The component's last output | Heavy child, parent renders often, props mostly same |
| `useMemo(fn, deps)` | A computed value | Costly calculation, or an object prop for a memo child |
| `useCallback(fn, deps)` | A function reference | Function prop for a memo child, or an effect dependency |

How to read it: `memo` is the only one that skips a render; the two hooks only keep props stable so that `memo` can work. `React.memo` does a *shallow compare*: each prop is compared with `Object.is`. A new `{}`, `[]` or arrow function every render always looks "changed", so `memo` is useless if you pass `onClick={() => save()}` without `useCallback`.

**In simple words:** `memo` skips work only when every prop is the same object as last time.

**Real use cases:**
- *E-commerce checkout:* typing a card number re-rendered summary, address and offers 16 times; moving state into `CardField` fixed it.
- *AI analytics dashboard:* for dashboards like the Fuel-ix AI usage analytics, keep filter state local and memoise heavy charts, so typing does not redraw them.

**Product & business lens:**
- Feature: Swiggy/Flipkart checkout, a Zerodha watchlist with live prices, a bank dashboard with charts.
- Metric: INP and checkout conversion; a laggy payment form loses orders.
- Cost of getting it wrong: low-end Android phones (common in India) feel it first; the team then "fixes" it with `memo` everywhere and adds bugs.

**Where it breaks:**
- *State placed at the page top.* Every keystroke renders the whole page. The Profiler flame chart lights up the whole tree; move the state down.
- *Context value is a new object each render* (`value={{ user, setUser }}`). Every reader re-renders even if `user` did not change. Wrap the value in `useMemo`, or split state and actions into two contexts.
- *`memo` with unstable props.* You pay the compare cost and still re-render. The Profiler says "props changed: onSelect"; wrap it in `useCallback`, or let React Compiler handle it (C8).

> **Real interview moment:** Re-render questions often come as a live snippet — "this list lags when I type, fix it". Interviewers watch if you move state down before `useMemo`. Follow-up: "how do you prove it is fixed?" (React DevTools Profiler).

> **Quick check:**
> 1. Name the three reasons a component re-renders.
> 2. True or false: `React.memo` helps even if you pass `onClick={() => save()}` — why?
> 3. A heavy chart re-renders on every filter keystroke. Give the fix order.

> **Answers:** 1. Own state, a context it reads, its parent re-renders — props changing is really "parent re-rendered". 2. False — a new arrow function each render fails the shallow compare, so wrap it in `useCallback`. 3. Measure → colocate state → pass as `children` → split context → `memo`; structure fixes are free, `memo` has a compare cost.

> **Spot the bug:** `Chart` is wrapped in `memo`, yet it re-renders on every keystroke.

```jsx
const Chart = memo(function Chart({ options, data }) { /* heavy SVG */ });
function Dashboard({ data }) {
  const [q, setQ] = useState('');
  return <><input value={q} onChange={(e) => setQ(e.target.value)} />
    <Chart data={data} options={{ theme: 'dark' }} /></>;
}
```

> **Answers:** `options={{ theme: 'dark' }}` is a new object every render, so the shallow compare fails. Fix: move the object to module level (`const OPTIONS = {…}`) or `useMemo` it. Better still: move `q` into its own `SearchBox` component so `Dashboard` never re-renders on typing.

> **Explain it back:** A component re-renders when its ___ changes, a ___ it reads changes, or its ___ re-renders. The first fix is to move state ___.

> **Answers:** state · context · parent · down (colocate) — because fewer components then sit below the changing state.

## C3. How hooks work inside React: slots, state updates and stale closures
`★★★ Must-know`

> **Think first:** A ticker uses `setInterval(() => setCount(count + 1), 1000)` and gets stuck at 1. The interval is running. So why does the number not grow?

> **30-second version:** React stores each component's hooks in a list, by **call order** (slot 0, slot 1, …), not by name. That is why hooks cannot sit inside `if`. Each render is a snapshot: functions created in that render see that render's values. A function that lives longer than its render sees **old values** — a *stale closure*.

**What it is:** A *hook* is a function like `useState` or `useRef` that lets a function component keep data between renders. React keeps that data on the component's Fiber, as a linked list of *slots*. A *closure* is a function that remembers the variables around it when it was created (see [JS Core](../JS/01-js-core-closures-this-prototypes-qna.md)).

**Why it exists:** A function component is just a function. Its local variables die after each call. Hooks give it memory. Call order is the cheapest way for React to know "which `useState` is this?" without asking you for names.

**Picture it:** A railway reservation chart. Seat 1, seat 2, seat 3 are filled in order. The TTE (React) does not ask your name; he checks by seat number. If one passenger skips boarding, everyone after him sits in the wrong seat.

| Analogy part | Real part |
|---|---|
| Reservation chart | The Fiber's hook list |
| Seat numbers | Hook slots 0, 1, 2… |
| TTE checking by seat | React matching by call order |
| Passenger who skips boarding | A hook inside a false `if` |

The key line is the last one: React has no names to fall back on. One missing call shifts every later slot, so the damage spreads to hooks that look unrelated.

**The hook-slot table** for one component:

```jsx
function PayeeForm({ bank }) {
  const [name, setName] = useState('');          // slot 0
  const [ifsc, setIfsc] = useState('');          // slot 1
  useEffect(() => { validate(ifsc); }, [ifsc]);  // slot 2
  const inputRef = useRef(null);                 // slot 3
  const fee = useMemo(() => feeFor(bank), [bank]); // slot 4
  // ...
}
```

| Slot | Hook | What React stores there |
|---|---|---|
| 0 | `useState('')` | `name` value + update queue |
| 1 | `useState('')` | `ifsc` value + update queue |
| 2 | `useEffect` | effect function, deps `[ifsc]`, cleanup |
| 3 | `useRef(null)` | the `{ current }` object |
| 4 | `useMemo` | cached `fee` + deps `[bank]` |

**What this code does, line by line:**
1. First `useState` call: React reads (or, on mount, creates) slot 0 and returns `name`.
2. Second `useState`: slot 1 returns `ifsc`. The initial value `''` is used only on mount.
3. `useEffect`: slot 2 stores the function and deps; next render React compares deps to decide whether to run it again.
4. `useRef`: slot 3 holds the same object for the component's whole life.
5. `useMemo`: slot 4 holds the last value and deps; React recomputes only when `bank` changes.

**What breaks with a conditional hook:**

| Call # | Render 1 (`showFee` true) | Render 2 (`showFee` false) |
|---|---|---|
| 1 | `useState` name → slot 0 | `useState` name → slot 0 |
| 2 | `useMemo` fee → slot 1 | (skipped) |
| 3 | `useState` ifsc → slot 2 | `useState` ifsc → reads slot 1 (fee!) |

Read across render 2: from call 2 onwards every hook reads its neighbour's slot. React now hands the `fee` number to `ifsc`. In practice React throws "Rendered fewer hooks than expected". So the rule is: call hooks at the top level only, and put the condition *inside* the hook.

**State updates are queued and batched.** `setX(v)` does not change `x` now. It queues an update and asks React to re-render. Since React 18, all updates in the same event (click, timeout, promise) are *batched* into one render. Functional updates `setX((prev) => prev + 1)` read the latest queued value, not the render's snapshot.

**In simple words:** a setter writes a note for later; it does not change the value you are holding now.

```mermaid
sequenceDiagram
  participant H as Click handler
  participant Q as Update queue
  participant R as React render
  H->>Q: 1. setCount of count plus 1
  H->>Q: 2. setCount of count plus 1
  H->>Q: 3. setCount with updater c to c plus 1
  H->>R: 4. handler ends, one batched render
  R->>Q: 5. replay queue from old value
  Q->>R: 6. final count
```

1–3. Each setter only adds an entry to the queue. The variable `count` inside the handler never changes during the handler; it is a constant of this render.
4. When the handler finishes, React schedules **one** render, not three. This is automatic batching.
5. During that render React replays the queue in order, starting from the last committed value.
6. A plain value replaces the running value; an updater function receives the running value and returns the next one.

**Watch it move:** `count` starts at 0; the handler calls `setCount(count + 1)` twice, then `setCount((c) => c + 1)`.

| Queue step | Entry | Running value |
|---|---|---|
| start | — | 0 |
| 1 | replace with `0 + 1` | 1 |
| 2 | replace with `0 + 1` | 1 |
| 3 | updater `c => c + 1` | 2 |

How to read it: entries 1 and 2 were both computed from the snapshot `0`, so the second one adds nothing. Only the updater in step 3 builds on the running value. The final screen shows 2, after one render.

**Stale closure — the home explanation.** A *stale closure* is a callback that captured state from an old render and still runs later. Every render creates new functions, and each function captures that render's `count`. If an effect runs only once (`[]`), its interval callback holds render 1's `count = 0` forever.

**Code walkthrough:** the stuck ticker and two fixes.

```jsx
function Ticker() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    // BUG: closure from render 1, count is always 0 here
    const id = setInterval(() => setCount(count + 1), 1000);
    return () => clearInterval(id);
  }, []);
  return <p>{count}</p>;
}

// Fix A: updater does not read the closure
//   setInterval(() => setCount((c) => c + 1), 1000);
// Fix B: latest value through a ref (when you must READ it)
function useLatest(value) {
  const ref = useRef(value);
  useEffect(() => { ref.current = value; });
  return ref;
}
```

**What this code does, line by line:**
1. `count` is 0 in render 1.
2. The effect has `[]`, so it runs once, after render 1.
3. The interval callback closes over render 1's `count`, which is 0.
4. Every second it calls `setCount(0 + 1)`. React sets 1, then sees "1 again" each tick, so the UI shows 1 forever.
5. Fix A: the updater form gets the current value from React's queue, so no closure is needed.
6. Fix B: `useLatest` stores the newest value in a ref after every render. A long-lived callback reads `ref.current` and always sees fresh data.
7. Adding `count` to deps also works, but it tears down and recreates the interval every second.

**`useState` vs `useRef`:** both survive re-renders. Changing state triggers a re-render; changing `ref.current` does not. Use state for anything the UI shows. Use a ref for DOM nodes, timer ids, and "latest value" reads in callbacks. Avoid reading `ref.current` during render, because React does not track it and the screen can show an old value.

**Real use cases:**
- *Live dashboards:* an auto-refresh timer stuck at 1 is a classic stale-closure bug in polling widgets.
- *Translation UI:* in a TELUS-style live translation screen, the "send" callback must read the latest selected language — the `useLatest` ref pattern does that without re-subscribing.

**Product & business lens:**
- Feature: OTP resend countdown, live order tracking (Swiggy), auto-refreshing portfolio (Zerodha Kite).
- Metric: correctness of what the user sees; wrong timers create support tickets.
- Cost of getting it wrong: a stale balance or a frozen OTP timer in a banking app breaks trust fast.

**Where it breaks:**
- *Missing dependency.* Effects and callbacks keep reading old values. The `eslint-plugin-react-hooks` `exhaustive-deps` rule warns you; add the dep, or use an updater or a ref.
- *Hook in a condition or loop.* Slots shift and React throws "Rendered fewer hooks than expected". The `rules-of-hooks` lint catches it; move the condition inside the hook.
- *Reading state right after setting it* (`setX(5); console.log(x)`). It logs the old value because `x` is this render's snapshot. Use the value you just computed instead.

> **Spot the bug:** (stale closure) The "Send" button always sends an empty message.

```jsx
function Composer({ api }) {
  const [msg, setMsg] = useState('');
  const onSend = useCallback(() => api.send(msg), []);
  return <>
    <input value={msg} onChange={(e) => setMsg(e.target.value)} />
    <button onClick={onSend}>Send</button>
  </>;
}
```

> **Answers:** `useCallback(..., [])` keeps the function from render 1, where `msg` was `''`. Fix: list the deps — `useCallback(() => api.send(msg), [api, msg])`. The `exhaustive-deps` lint flags this.

> **Quick check:**
> 1. How does React know which `useState` call is which?
> 2. True or false: a hook inside an `if` is fine if the condition rarely changes — why?
> 3. Three `setCount(count + 1)` calls in one click, starting at 5. What is the result?

> **Answers:** 1. By call order — slot 0, slot 1, … on the Fiber; there are no names. 2. False — "rarely" is still sometimes; the render where it flips shifts every later slot and mixes up state. 3. 6 — each call replaces with `5 + 1` from the same snapshot; the updater form `c => c + 1` gives 8.

> **Explain it back:** React stores hooks by ___, so hooks must be called at the ___ level. A callback that outlives its render sees ___ values; fix it with an ___ function or a ___.

> **Answers:** call order (slot) · top · stale (old) · updater · ref — the updater reads React's queue and the ref is always the latest box.

## C4. Effects: useEffect vs useLayoutEffect, run order and cleanup
`★★★ Must-know`

> **Think first:** Open and close a live-log modal 20 times and the app slows down. Nothing looks wrong on screen. What did the code forget?

> **30-second version:** An effect syncs your component with something outside React (API, socket, timer). `useLayoutEffect` runs after the DOM update but **before paint**; `useEffect` runs **after paint**. Children's effects run before the parent's. Every effect that starts something must return a **cleanup** that stops it.

**What it is:** `useEffect(fn, deps)` tells React "after you show this render, run `fn`". If `fn` returns a function, that is the *cleanup*. React runs the cleanup before the next run of the effect and on unmount.

**Why it exists:** Render must be pure (C1), so it cannot fetch or subscribe. Effects give side effects a safe place after commit. Without cleanup, every mount adds one more socket, timer or listener that never dies.

**Picture it:** A hotel stay. The effect checks in and takes a room key. The cleanup checks out and returns the key — before the next guest (next effect run) or when the guest leaves (unmount).

| Analogy part | Real part |
|---|---|
| Check-in, take a key | Effect opens a socket or timer |
| Check-out, return the key | Cleanup closes it |
| Next guest arrives | Deps changed, effect runs again |
| Guest leaves the hotel | Component unmounts |

The point of the table: every check-in needs a check-out. A hotel that never collects keys runs out of rooms; an app that never cleans up runs out of memory.

```mermaid
flowchart LR
  A["Render - pure"] --> B["Commit DOM"]
  B --> C["useLayoutEffect - before paint"]
  C --> D["Browser paints"]
  D --> E["useEffect - after paint"]
  E --> F["Deps change or unmount"]
  F --> G["Cleanup runs first"]
  G --> A
```

*What to notice:* `useLayoutEffect` blocks the paint, so use it only to measure or position (tooltips). Everything else goes in `useEffect`.

```mermaid
sequenceDiagram
  participant R as React
  participant P as Parent
  participant C as Child
  participant B as Browser
  R->>P: 1. render Parent
  R->>C: 2. render Child
  R->>C: 3. Child layout effect
  R->>P: 4. Parent layout effect
  R->>B: 5. paint
  R->>C: 6. Child useEffect
  R->>P: 7. Parent useEffect
```

1–2. Render goes top-down: React calls the parent function first, because the parent's JSX decides which children exist. Then it calls the child.
3–4. Layout effects run bottom-up, before paint. The child's DOM is finished first, so a parent's layout effect can measure a child that is already in place.
5. The browser paints the new screen. The user sees the result of this render for the first time here.
6–7. Passive effects (`useEffect`) also run bottom-up: child first, then parent. So a parent's effect can rely on the child's DOM and effects being ready. On updates, React runs all the old cleanups first, then all the new effects.

**Watch it move:** effect and cleanup timeline for `<LiveLogs url={u} />`.

| Event | What runs | Open sockets |
|---|---|---|
| Mount with url A | effect: open socket A | 1 |
| Re-render, same url | nothing (deps same) | 1 |
| url changes to B | cleanup A, then effect: open B | 1 |
| Unmount | cleanup B | 0 |
| Same, **no cleanup**, 20 open/close | effect only | 20 |

How to read it: with cleanup, the "open sockets" column never goes above 1, whatever the user does. Without cleanup (last row) it grows by one per open. On an update, React runs **all** the old cleanups first, then all the new effects, so two sockets never overlap.

**StrictMode in development** mounts → unmounts → mounts every component once more. This runs your effect, then your cleanup, then your effect again. If that breaks something, your cleanup is missing. Production runs the effect once. Do not remove StrictMode; fix the cleanup.

**In simple words:** whatever an effect opens, its cleanup must close.

**Worked example:** a live-log modal opens a WebSocket that gets 5 messages per second. Without cleanup, 20 open/close cycles leave 20 sockets alive. That is 100 messages per second, each calling `setLines` on an unmounted component. Memory and CPU grow until the tab freezes.

**Code walkthrough:** fetch with cleanup (the race fix).

```jsx
function Results({ q }) {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState(null);
  useEffect(() => {
    const ctrl = new AbortController();
    fetch(`/api/search?q=${encodeURIComponent(q)}`, { signal: ctrl.signal })
      .then((r) => r.json())
      .then(setRows)
      .catch((e) => { if (e.name !== 'AbortError') setError(e); });
    return () => ctrl.abort(); // runs before next effect and on unmount
  }, [q]);
  return error ? <p role="alert">Search failed</p> : <List rows={rows} />;
}
```

**What this code does, line by line:**
1. Two pieces of state: the rows and any error.
2. The effect runs after paint whenever `q` changes.
3. A new `AbortController` is made for this one request.
4. `fetch` gets the controller's `signal`, so it can be cancelled.
5. On success, rows go into state.
6. On failure, ignore `AbortError` (we cancelled it on purpose); store other errors.
7. The cleanup aborts this request when `q` changes again or the component unmounts.
8. Search "a" (900 ms) then "ab" (150 ms): "a" is aborted, so it can never overwrite "ab".

The full typeahead (debounce + abort + loading + keyboard) is built in [React machine-coding drills](../staff-architect-forge/03-month2-lld-react-python-db/03-react-ui-coding-drills.md). Here we only need the effect rule.

**Real use cases:**
- *ADEPT live logs:* a log-viewer modal that streams lines must close its socket in cleanup.
- *Translation UI:* in a TELUS-style live translation UI, abort the older translation call when the user keeps typing.

**Product & business lens:**
- Feature: live order tracking, live stock tickers, chat, search-as-you-type.
- Metric: memory per session, crash-free sessions, correct results shown.
- Cost of getting it wrong: a support agent's tab freezes after an hour; wrong search results shown to a customer.

**Where it breaks:**
- *Missing cleanup* → leaked sockets, listeners, timers → Chrome heap snapshots, filter *Detached*, read the *Retainers* path → return a cleanup.
- *Missing deps* → effect uses stale props → `exhaustive-deps` lint → add deps or use a ref.
- *Fetch waterfalls* (parent fetches, then child fetches) → slow pages → network panel shows serial requests → fetch in parallel higher up, or use a query library / Server Components.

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
> 2. True or false: the parent's `useEffect` runs before the child's — why?
> 3. You must place a tooltip next to a button without a flicker. Which hook?

> **Answers:** 1. Before the next run of the effect and on unmount — so the old subscription is always closed before a new one opens. 2. False — effects run bottom-up, so the child's effect runs first; the child's DOM must be ready before the parent's effect uses it. 3. `useLayoutEffect` — it runs before paint, so the user never sees the tooltip in the wrong place.

> **Explain it back:** `useEffect` runs ___ paint, `useLayoutEffect` runs ___ paint. The cleanup runs before the ___ effect run and on ___.

> **Answers:** after · before · next · unmount — the cleanup closes what the previous run opened.

## C5. Keys, controlled and uncontrolled inputs
`★★★ Must-know`

> **Think first:** You dismiss the first alert in a banking alert list, and the second alert suddenly appears expanded. What went wrong?

> **30-second version:** A `key` tells React which list item is which between renders. Use a stable id from the data, never the index for changing lists, never `Math.random()`. A *controlled* input keeps its value in React state; an *uncontrolled* input keeps it in the DOM and you read it on submit.

**What it is:** A *key* is a label React uses to match old and new children in a list. A *controlled input* has `value={state}` plus `onChange`. An *uncontrolled input* has `defaultValue` and you read it with a `ref` or `FormData`.

**Why it exists:** Without keys, React matches list items by position. When an item is removed or sorted, positions shift, and state moves to the wrong row. Controlled vs uncontrolled decides how much you re-render and how you validate.

**Picture it:** Keys are seat numbers on a train. If you number people by queue position, everyone's luggage shifts when one person gets off. If each ticket has a PNR (stable id), luggage stays with its owner.

| Analogy part | Real part |
|---|---|
| Queue position | `key={index}` |
| PNR on the ticket | `key={item.id}` |
| Luggage | Component state and DOM (input text) |
| Person getting off | Deleting a list item |

The lesson from the table: identity must come from the thing itself (the PNR), not from where it stands in the queue. Positions change; ids do not.

```mermaid
flowchart LR
  A["List A, B, C with key = index"] --> B["Delete A"]
  B --> C["B now has key 0"]
  C --> D["React reuses row 0 DOM and state for B"]
  D --> E["Wrong row keeps old input text"]
```

*What to notice:* React did exactly what the keys told it. The keys lied.

**Keys before/after table** — payees A, B, C; the user typed "rent" in A's note; then deletes A.

| Row | Before: key=index | After delete: key=index | After delete: key=id |
|---|---|---|---|
| 1st | A, key 0, note "rent" | B, key 0, note **"rent"** (wrong) | B, key b, note "" |
| 2nd | B, key 1, note "" | C, key 1, note "" | C, key c, note "" |
| 3rd | C, key 2, note "" | key 2 gone, row unmounted | — |

With index keys React thinks "item 2 was deleted" and gives A's input to B. With id keys React knows "A was deleted" and removes the right row.

**In simple words:** the key is the row's identity card; an index is only its seat number.

```mermaid
flowchart TD
  F["Form needs input"] --> Q1["Need live format or validation per keystroke?"]
  Q1 -->|"yes"| CT["Controlled: value plus onChange"]
  Q1 -->|"no"| Q2["Many fields, read on submit?"]
  Q2 -->|"yes"| UC["Uncontrolled: FormData or React Hook Form"]
  Q2 -->|"no"| CT
```

*What to notice:* the question is "do I need the value on every keystroke?". If yes (live PAN formatting, a character counter), control it. If you only need it on submit, let the DOM keep it.

**Worked example:** a 50-field KYC form, controlled. Each keystroke re-renders the whole form: 50 inputs. A 300-character address = 300 renders × 50 inputs = 15,000 input renders. Uncontrolled (React Hook Form): the DOM holds values; React renders only on submit or on a field error.

**Code walkthrough:**

```jsx
// controlled: React state is the source of truth
<input value={amount} onChange={(e) => setAmount(e.target.value)} />
// uncontrolled: the DOM is the source of truth
<input name="amount" defaultValue="0" ref={amountRef} />

{payees.map((p) => (
  <li key={p.id}>{p.name} <input placeholder="Note" /></li>
))}

<KycForm key={customerId} />  {/* new key = fresh form, old state reset */}
```

**What this code does, line by line:**
1. Controlled: every keystroke calls `setAmount`, React re-renders, input shows state.
2. Uncontrolled: the browser keeps the value; React only sets the starting value.
3. Read it later with `amountRef.current.value` or `new FormData(form)`.
4. The list uses `p.id`, so each row keeps its own note when others are deleted or sorted.
5. Changing `key` on purpose throws away the old `KycForm` and mounts a new one. This resets all its state when the agent switches customer.

**Real use cases:**
- *Banking alerts:* dismissable alerts keyed by index — dismissing one moved its expanded state to the next alert.
- *Design systems:* a shared design system like the one I built for Fuel-ix should let inputs work both controlled and uncontrolled.

**Product & business lens:**
- Feature: payee lists, KYC onboarding forms, sortable order tables.
- Metric: form completion rate and wrong-entry errors.
- Cost of getting it wrong: a note or amount jumping to the wrong payee in a payment app is a money bug.

**Where it breaks:**
- *Index keys on changing lists* → state jumps rows → test by deleting the first row → use ids.
- *`key={Math.random()}`* → every render remounts every row, losing focus and state → React DevTools shows mounts → use ids.
- *Switching an input from uncontrolled to controlled* (`value={undefined}` then a string) → React warning → always start with `''`, not `undefined`.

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

> **Answers:** 1. Only for a static list that is never added to, removed from or sorted — then position and identity never disagree. 2. False — a new random key every render tells React every row is new, so it remounts every row and loses focus and state. 3. Uncontrolled (React Hook Form) — the DOM holds the values, so typing does not re-render 50 fields.

> **Explain it back:** A key must be ___ and unique among ___. Changing a key on purpose ___ the component.

> **Answers:** stable · siblings · resets (remounts) — React treats a new key as a brand-new component.

## C6. Choosing state management: server vs client state
`★★★ Must-know`

> **Think first:** Your dashboard has 5 widgets that all need the account list. How many API calls should go out, and who should cache the result?

> **30-second version:** *Server state* is data the backend owns (accounts, tickets); it needs caching, refetch and invalidation — use TanStack Query or RTK Query. *Client state* is UI-only (modal open, wizard step, theme) — keep it local, lift it only when shared. Context is a transport, not a store.

**What it is:** Two kinds of state with different needs. Server state is a *cache* of someone else's data; it can go stale. Client state is *yours*; it is always correct.

**Why it exists:** Teams put API data in Redux and hand-write loading flags, caching, retry and refetch in every slice. A query library does all of that in one line, and removes duplicate requests.

**Picture it:** Server state is the bank's ledger — you keep a passbook copy and refresh it at the branch. Client state is your own notepad; nobody else changes it.

| Analogy part | Real part |
|---|---|
| Bank ledger | Database behind the API |
| Passbook copy | Query cache (TanStack Query) |
| Passbook update at branch | Refetch / invalidation |
| Your notepad | `useState`, Zustand, URL params |

The takeaway: a passbook can be out of date, so it needs a "refresh" rule; a notepad cannot be out of date, because you are the only writer. Different problems need different tools.

```mermaid
flowchart TD
  A["What kind of state?"] --> B["From an API"]
  A --> C["UI only"]
  B --> D["TanStack Query or RTK Query"]
  C --> E["Used by one component?"]
  E -->|"yes"| F["useState"]
  E -->|"no, rarely changes"| G["Context"]
  E -->|"no, changes often"| H["Zustand or Redux Toolkit"]
```

```mermaid
sequenceDiagram
  participant W1 as Widget 1
  participant W5 as Widgets 2 to 5
  participant QC as Query cache
  participant API as Accounts API
  W1->>QC: 1. useQuery accounts
  QC->>API: 2. one GET request
  W5->>QC: 3. same key, same time
  QC-->>W5: 4. share the in-flight request
  API-->>QC: 5. data
  QC-->>W1: 6. all 5 widgets render data
```

1. The first widget asks for `['accounts', userId]`.
2. The cache has nothing, so it sends one request.
3. Four more widgets ask for the same key while it is in flight.
4. They wait on the same promise — no new requests (*dedupe*).
5–6. The response fills the cache and all five widgets render.

| Tool | Best for | Watch out |
|---|---|---|
| Context | Theme, auth user, locale | Every reader re-renders on change |
| Redux Toolkit | Big apps, many devs, devtools, middleware | More ceremony; not for API cache |
| Zustand | Small shared store with selectors | Fewer conventions for big teams |
| TanStack Query | Server cache, dedupe, retry, invalidation | Not for pure UI state |

How to read it: the first three rows are for client state, the last row is for server state. Most real apps use one tool from each group — for example TanStack Query plus Zustand — and keep URL state (filters, page number) in the URL so links can be shared.

**Worked example:** 5 widgets × naive `useEffect` fetch = 5 calls per page load. 10,000 daily users × 3 visits = 150,000 calls per day. With a shared query key: 30,000 calls. With `staleTime: 60_000`, a revisit within one minute makes 0 calls.

**Code walkthrough:**

```jsx
function useAccounts(userId) {
  return useQuery({
    queryKey: ['accounts', userId],
    queryFn: () => fetch(`/api/users/${userId}/accounts`).then((r) => r.json()),
    staleTime: 60_000,
  });
}

function BalanceWidget({ userId }) {
  const { data, isPending, error } = useAccounts(userId);
  if (isPending) return <Skeleton />;
  if (error) return <p role="alert">Could not load accounts</p>;
  return <Total accounts={data} />;
}
```

**What this code does, line by line:**
1. `useAccounts` is a custom hook that wraps the query, so every widget uses the same key.
2. `queryKey` identifies the data; same key → same cache entry → one request.
3. `queryFn` is the actual fetch.
4. `staleTime` says "fresh for 60 s"; no refetch inside that window.
5. The widget reads `data`, `isPending` and `error` — no hand-written loading flags.
6. Each state gets its own UI: skeleton, error, or the total.

Context avoids props drilling, but every reader re-renders when the value changes. So: props drilling past 3–4 levels → try composition (`children`) first, then Context for slow-changing values, then a store with selectors for busy values.

**In simple words:** API data goes to a cache library; UI data stays as close to its user as possible.

**Real use cases:**
- *Banking dashboard:* accounts via TanStack Query; "selected account" and filters in Zustand or the URL.
- *Fuel-ix:* I used Redux for shared client workflows; for new work I keep server data in a query cache instead.

**Product & business lens:**
- Feature: net-banking home page, Zerodha holdings, a CRM ticket inbox.
- Metric: API calls per session (infra cost), time to first data, stale-data complaints.
- Cost of getting it wrong: 5× API load on sale day; hand-written caches that show yesterday's balance.

**Where it breaks:**
- *API data in Redux by hand* → stale data and duplicated loading code → many `isLoading` flags in slices → move to RTK Query / TanStack Query.
- *One giant Context* → whole app re-renders on any change → Profiler → split contexts or use selectors.
- *Wrong query key* (missing `userId`) → user A sees user B's cached data → include every input in the key.

> **Real interview moment:** "Redux or Context?" is close to a standard question in Indian service-company React rounds. The usual follow-up is "then why do big teams still use Redux?" — answer: conventions, devtools, middleware for many developers.

> **Quick check:**
> 1. Give one example each of server state and client state.
> 2. True or false: Context is a store with built-in selectors — why?
> 3. A theme toggle and a ticket list from the API. Where does each live?

> **Answers:** 1. Server: accounts, tickets. Client: modal open, wizard step, theme — the test is "who owns the truth, the backend or this browser tab?". 2. False — Context only passes a value down; it has no selectors, so every reader re-renders when the value changes. 3. Theme → Context, because it changes rarely; ticket list → TanStack Query, because it needs caching and refetch.

> **Explain it back:** Server state needs ___, refetch and ___; client state starts in ___ and is lifted only when ___.

> **Answers:** caching · invalidation · `useState` (local) · shared — lifting too early makes more components re-render.

## C7. Concurrent rendering: transitions, deferred values and Suspense
`★★★ Must-know`

> **Think first:** In the Fuel-ix analytics filter, which can lag one frame — the input box or the charts?

> **30-second version:** Concurrent rendering lets you mark some updates as **non-urgent**, so React can interrupt them for typing and clicks. `useTransition` when you own the setter; `useDeferredValue` when you only receive the value. `Suspense` shows a fallback while code or data is loading.

**What it is:** A *transition* is a state update React may pause, restart or drop. A *deferred value* is a lagging copy of a value. *Suspense* is a boundary that shows a fallback while something inside is not ready.

**Why it exists:** Typing in a filter over a huge list lags because every key waits for the list to re-render. With a transition, the input stays instant and the list finishes later.

**Picture it:** An ambulance lane. Keystrokes take the ambulance lane; the big list re-render waits in normal traffic. If a new ambulance comes, the slow car is pulled over again.

| Analogy part | Real part |
|---|---|
| Ambulance | Urgent update (input value) |
| Normal traffic | Transition (list filter) |
| Pulling the car over | React abandoning a stale render |
| Traffic signal board "please wait" | `isPending` or Suspense fallback |

The takeaway: nothing gets faster in total. React only changes *who goes first*, so the work the user is waiting on (their own typing) is never stuck behind background work.

```mermaid
flowchart TD
  K["Keystroke"] --> U["Urgent: update input value"]
  K --> T["Transition: update filter"]
  T --> L["Render big list - interruptible"]
  K2["Next keystroke"] -.->|"abandon old list render"| L
  L --> C["Commit when finished"]
```

*What to notice:* one event, two updates with different lanes (priorities).

```mermaid
sequenceDiagram
  participant U as User
  participant R as React
  participant S as Suspense boundary
  participant N as Network
  U->>R: 1. open Reports tab
  R->>S: 2. Reports chunk not loaded
  S-->>U: 3. show fallback spinner
  R->>N: 4. load the JS chunk
  N-->>R: 5. chunk ready
  R->>S: 6. retry render
  S-->>U: 7. show Reports
```

1–3. A lazy component (or `use(promise)`) is not ready, so it *suspends*: it tells React "wait for me". React walks up to the nearest `Suspense` boundary and shows its fallback instead of the whole subtree.
4–5. React loads the JS chunk (or waits for the data promise). The rest of the page stays usable meanwhile.
6–7. When the promise resolves, React renders that subtree again and swaps the fallback for the real UI. If loading fails, the nearest error boundary shows its error UI instead (Q12, Q43).

**Watch it move:** typing "upi" in a 20,000-row filter.

| Key | `query` (urgent) | `filter` (transition) | Screen list |
|---|---|---|---|
| "u" | "u" | "u" render starts | old |
| "up" | "up" | "u" dropped, "up" starts | old, `isPending` |
| "upi" | "upi" | "up" dropped, "upi" starts | old, `isPending` |
| idle | "upi" | "upi" commits | new |

How to read it: the `query` column always matches the keyboard, while the `filter` column restarts on each key and commits only once the user pauses. The two dropped renders ("u", "up") were never shown, so no CPU time was spent painting results nobody wanted.

**Worked example:** the list render takes 120 ms. A fast typist hits a key every 100 ms. Without transitions, each key waits for 120 ms of render: 3 keys = 360 ms of lag. With a transition, the input updates in under 5 ms; only the final "upi" list commits.

**Code walkthrough:**

```jsx
function TxnSearch({ rows }) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('');
  const [isPending, startTransition] = useTransition();

  function onChange(e) {
    setQuery(e.target.value);                          // urgent
    startTransition(() => setFilter(e.target.value));  // can be interrupted
  }
  return (
    <>
      <input value={query} onChange={onChange} />
      {isPending && <small>Updating…</small>}
      <TxnList rows={rows} filter={filter} />
    </>
  );
}
// Received the value as a prop? const deferred = useDeferredValue(query);
```

**What this code does, line by line:**
1. Two states: `query` for the input, `filter` for the slow list.
2. `useTransition` gives `isPending` and `startTransition`.
3. `setQuery` is urgent, so the input never lags.
4. `setFilter` inside `startTransition` is low priority; React may drop it if another key comes.
5. `isPending` shows a small hint while the list finishes later.
6. `TxnList` renders with the filter that has finished, not the one being typed.
7. If you do not own the setter (value comes as a prop), use `useDeferredValue` instead.

**In simple words:** urgent updates go first; slow updates wait and can be cancelled.

**Real use cases:**
- *Banking:* a transaction search over thousands of rows (pair with virtualization — [Frontend Architecture](../staff-architect-forge/04-month3-theory-and-applied-ai/02-frontend-react-nextjs-mfe.md)).
- *AI analytics:* the Fuel-ix analytics filters were a good fit — charts can lag a frame, the input cannot.

**Product & business lens:**
- Feature: search-as-you-type over statements, product catalogue filters, lazy-loaded admin tabs.
- Metric: INP for typing; JS bundle size and LCP (Largest Contentful Paint) for lazy tabs.
- Cost of getting it wrong: a frozen filter on a low-end phone; a huge first bundle that delays the first screen.

**Where it breaks:**
- *Input value inside the transition* → typing itself lags → keep only the slow update in `startTransition`.
- *Transition but no virtualization* → 20,000 DOM rows still cost a lot at commit → render only visible rows.
- *Suspense without an error boundary* → a failed chunk load crashes the tree → wrap lazy parts in an error boundary with a retry.

> **Quick check:**
> 1. Which hook do you use when you only receive the value as a prop?
> 2. True or false: put the input's own `setQuery` inside `startTransition` — why?
> 3. A transaction search over 20,000 rows still lags with a transition. What else do you add?

> **Answers:** 1. `useDeferredValue` — you cannot wrap a setter you do not own, so you defer the value instead. 2. False — the input itself then becomes low priority and lags; only the slow list filter goes in the transition. 3. List virtualization — a transition helps render, but committing 20,000 DOM rows is still slow, so render only the ~30 visible rows.

> **Explain it back:** Use ___ when you own the setter and ___ when you only get the value. `Suspense` shows a ___ while code or data loads.

> **Answers:** `useTransition` · `useDeferredValue` · fallback — both hooks mark work as non-urgent; Suspense handles "not ready yet".

## C8. React 19 and the React Compiler *(as of Dec 2026)*
`★★★ Must-know`

> **Think first:** A support agent clicks "Mark as read". Should the tick wait for the server, or show now and undo if it fails?

> **30-second version:** React 19 (stable Dec 2024) makes async forms first-class with **Actions**: `useActionState` gives pending/result/error, `useOptimistic` shows the change instantly and rolls back on failure, `use()` reads a promise or context. `ref` is a normal prop. React Compiler 1.0 (Oct 2025) adds memoisation at build time, so most manual `useMemo`/`useCallback` goes away.

**What it is:** An *Action* is an async function run inside a transition, often passed as `<form action={fn}>`. New hooks: `useActionState`, `useOptimistic`, `useFormStatus` and `use()`. The *React Compiler* is a build-time tool that rewrites components to cache values and JSX automatically.

**Why it exists:** Every form re-wrote pending, error and optimistic code by hand. Every team argued about where to put `useMemo`. React 19 and the Compiler remove that boilerplate.

**Picture it:** Earlier you tracked your bank token number yourself. Now the branch has a live status board: "Token 42 — being served", and it updates without you asking.

| Analogy part | Real part |
|---|---|
| Your token slip | The form submission |
| Live status board | `useActionState` pending/result/error |
| "Done" shown before the clerk stamps | `useOptimistic` |
| Clerk rejects, board resets | Optimistic value rolls back |

The takeaway: the board shows status you used to track by hand, and "done before the stamp" is a bet. That bet is fine for a "mark as read" tick, but not for money.

```mermaid
flowchart TD
  A["form action"] --> B["useActionState: pending, result, error"]
  A --> C["useOptimistic: show change now"]
  B --> D["Server or API call"]
  D -->|"fails"| E["Optimistic value rolls back"]
  D -->|"succeeds"| F["Real state replaces optimistic"]
```

```mermaid
sequenceDiagram
  participant U as Agent
  participant UI as Inbox UI
  participant A as Action
  participant API as Tickets API
  U->>UI: 1. click Mark as read
  UI->>UI: 2. useOptimistic shows tick now
  UI->>A: 3. run action in a transition
  A->>API: 4. PATCH ticket read
  API-->>A: 5. 200 OK or 500
  A-->>UI: 6. real state or rollback
```

1–2. `useOptimistic` returns a temporary value that shows the tick at once, so the agent moves on to the next ticket.
3–4. The action runs inside a transition (React 19 lets `startTransition` take an async function), so the pending state is tracked for you.
5–6. The optimistic value lives only while the action is running. When the action finishes, React drops it and shows the real state again. So on success you must update the real state (the tick stays); on failure you do nothing to real state, the tick disappears by itself, and you show an error toast.

**Other React 19 changes, each explained:**
- `useFormStatus()` lets a child of a `<form>` — like a shared `SubmitButton` — read `pending` without prop drilling. It must be called in a component *inside* the form.
- `use(promise)` reads a promise during render and suspends until it resolves, so the nearest `Suspense` shows a fallback. Create the promise outside render (for example in a Server Component or a cache), or it restarts on every render.
- `use(Context)` reads a context like `useContext`, but it may be called inside an `if`. It is the only hook with that freedom, because it does not use a slot.
- `ref` is a normal prop for function components, so new code does not need `forwardRef`.
- `<title>` and `<meta>` written inside components are hoisted to `<head>`, which makes per-page SEO tags simple.
- `useFormState` from React DOM canary was renamed `useActionState` in React 19.
- *Server Components* (components that run only on the server and send no JS to the browser) are stable in React 19. A framework like Next.js is needed to use them — see [Next.js and RSC](02-nextjs-rsc-and-microfrontends.md).

**Worked example:** a support inbox. The "Mark as read" API takes 400 ms at p50 and fails 1% of the time. Waiting for the server: 400 ms of no feedback per click; an agent who clears 60 tickets waits 24 s. Optimistic: 0 ms feedback; 1 in 100 clicks rolls back with a toast.

**Code walkthrough:**

```jsx
async function saveName(prevState, formData) {
  const res = await fetch('/api/profile', { method: 'POST', body: formData });
  return res.ok ? { error: null } : { error: 'Could not save name' };
}

function ProfileForm() {
  const [state, formAction, isPending] = useActionState(saveName, { error: null });
  return (
    <form action={formAction}>
      <input name="name" />
      <button disabled={isPending}>Save</button>
      {state.error && <p role="alert">{state.error}</p>}
    </form>
  );
}
```

**What this code does, line by line:**
1. `saveName` is the action. It gets the previous state and the form's `FormData`.
2. It posts the form and returns the next state: an error message or `null`.
3. `useActionState` wires the action to state; it returns the state, a wrapped action and `isPending`.
4. `<form action={formAction}>` submits through React; no `onSubmit` or `preventDefault`.
5. The button is disabled while the action runs.
6. Any error from the action shows in an accessible alert.

**The Compiler:** it reads your components at build time and caches values and JSX for you, like perfect `useMemo`/`useCallback`. It skips any component that breaks the rules of hooks, so lint clean code first. Next.js 16 supports it as stable but opt-in *(as of Dec 2026)*. Manual memo stays as a backup tool for rare cases (for example, a value used as an effect dependency).

**In simple words:** React 19 gives forms ready-made loading and error state, and the Compiler writes most memo code for you.

**Real use cases:**
- *Support inbox:* "Mark as read" in a support inbox — `useOptimistic` ticks it instantly and rolls back on failure.
- *Next.js forms:* for the TELUS Next.js platform, form + server-action patterns replace hand-written loading flags.

**Product & business lens:**
- Feature: UPI "pay" button state, like/bookmark buttons, profile and KYC forms.
- Metric: perceived speed (time to feedback), double-submit rate, code size of form logic.
- Cost of getting it wrong: double payments from a button that was not disabled; optimistic UI with no rollback shows a "paid" tick for a failed payment. Never use optimistic UI for money movement — show pending instead.

**Where it breaks:**
- *Optimistic UI on irreversible actions* → user sees success that did not happen → use pending state for payments.
- *Compiler on code that breaks hook rules* → that component is silently skipped → run the compiler's ESLint rules.
- *Old libraries using `forwardRef` or string refs* → upgrade warnings → run the React 19 codemods.

> **Fun fact:** React was open-sourced at JSConf US in May 2013; the first reaction to JSX mixing HTML into JS was mostly negative.

> **Quick check:**
> 1. Which hook gives you pending, result and error for a form action?
> 2. True or false: in React 19 you still need `forwardRef` to pass a ref — why?
> 3. React Compiler is on. Do you add `useMemo` to every list?

> **Answers:** 1. `useActionState` — it wraps the action and tracks its pending flag and returned state for you. 2. False — in React 19 `ref` is a normal prop for function components, so `forwardRef` is only kept for older code. 3. No — the Compiler memoises at build time; keep manual memo only as a backup tool for rare cases, for example a value used as an effect dependency.

> **Explain it back:** `useOptimistic` shows the change ___ and ___ on failure. The React Compiler adds ___ at build time.

> **Answers:** instantly · rolls back · memoisation — the optimistic value lives only until the action finishes.

> **Draw from memory:** React's update pipeline. Must show: state change, render phase (new Fiber tree, pausable), diff / reconcile, commit phase (minimal DOM changes, never paused), layout effects before paint, `useEffect` after paint, and an urgent update interrupting a transition. Check against the diagrams in C1 and C4.

# Part B — Interview questions

> Answer aloud first, then read. Each question points back to its concept, but the answer here is complete on its own.

## Q1. Virtual DOM, reconciliation and Fiber — how does React update the screen?
`★★★ Must-know` · `Asked ~78/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Concept:** [C1](#C1)

**What the interviewer is testing:** whether you know the two phases (render and commit), the diff rules, and what Fiber really added — not just the phrase "virtual DOM is fast".

**Detailed explanation:** The virtual DOM is a tree of plain JavaScript objects that describes what the UI should look like. When state changes, React calls the affected components again. They return a new tree. React then *reconciles*: it walks the old and new trees together and works out the smallest set of real DOM changes.

The diff uses three simple rules so it stays O(n). First, if the element type at a position changes (`div` to `section`, `Cart` to `Wishlist`), React throws away the whole old subtree and builds a new one, so local state is lost. Second, if the type is the same, React keeps the DOM node and patches only changed props. Third, list children are matched by `key`.

Fiber is the engine behind this, rebuilt in React 16. Each component gets a Fiber object with `child`, `sibling` and `return` pointers. Because React walks this linked tree with a loop, it can stop after any Fiber and continue later. That splits the update into two phases. The *render phase* (calling components and diffing) is pure, so it can be paused, restarted or dropped. The *commit phase* (writing the DOM, running layout effects) is synchronous and never paused, so the user never sees half a screen. React yields in render only for non-urgent work such as transitions.

```mermaid
flowchart LR
  A["State change"] --> B["Render: new tree - pausable"]
  B --> C["Diff by type and key"]
  C --> D["Commit: DOM writes - never paused"]
  U["Urgent keystroke"] -.->|"interrupts"| B
```

**In simple words:** React compares two cheap JS trees, then changes only the real DOM parts that differ. Fiber lets the comparing pause; the DOM writing never pauses.

**Worked example:** `<div className="a">` → `<div className="b">` is one attribute update. `<div>` → `<section>` unmounts the subtree, so a half-typed note inside is lost. For a 10,000-row list costing ~500 ms to render, a transition lets React yield every ~5 ms, so keystrokes are handled within one frame (16.7 ms at 60 fps).

**Common wrong answers / traps:**
- *"The virtual DOM is always faster than the real DOM."* Wrong, because React still does the DOM work *plus* the diff. Its real win is predictable updates from declarative code and, with Fiber, scheduling. Hand-written DOM code can be faster for one narrow case.
- *"Fiber makes every render interruptible."* Wrong, because a plain `setState` from a click renders synchronously. Only transitions and deferred values use time slicing.
- *"React diffs the real DOM."* Wrong — it diffs two virtual trees and never reads the real DOM to decide what changed.

> **Say it in the interview (60–90 sec):** "React keeps a virtual tree. On a state change it renders a new tree, diffs it against the old one using element type and key, and commits only the changes. The diff rules are simple: a new type rebuilds the subtree, the same type patches props, lists match by key. Fiber, from React 16, turned that render into small units on a linked tree, so urgent updates like typing can interrupt slow ones such as a big list filter. The commit itself is never paused, so the user never sees a half-done screen. When I led the first React migration at Cvent, explaining this render/commit split stopped the team from doing DOM work inside render."

## Q2. Why does a component re-render? How do you stop extra renders?
`★★★ Must-know` · `Asked ~90/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Concept:** [C2](#C2)

**What the interviewer is testing:** the three triggers, whether you measure before fixing, and whether you fix structure before reaching for `memo`. Follow-ups often ask "how did you find the extra renders?".

**Detailed explanation:** A component re-renders for three reasons. One, its own state changed. Two, a context it reads changed. Three, its parent re-rendered — even if the props are equal. "Props changed" is really reason three, because props only change when the parent renders.

A re-render is not a DOM update. It is React calling your function again. It only becomes a problem when a big subtree re-renders on every keystroke or every price tick.

The fix order matters. **Step 0: measure.** Open the React DevTools Profiler, enable "Record why each component rendered", and record the slow interaction. The flame chart shows which components rendered and how many milliseconds each took. The "Highlight updates" setting flashes re-rendering components on screen. In development you can also add the `why-did-you-render` library, which logs avoidable re-renders with equal props.

**Step 1: move state down** to the smallest component that uses it. **Step 2: pass slow parts as `children`** — elements created by the grandparent keep their reference, so React skips them. **Step 3: split context** into state and actions, or use a store with selectors. **Step 4: `React.memo`** on heavy children, with stable props from `useMemo`/`useCallback`. With React Compiler on, step 4 is mostly automatic.

**In simple words:** Find the slow part with the Profiler, move the changing state close to where it is used, and add `memo` only at the end.

**Worked example:** a checkout page holds the card number state at the top. Typing 16 digits re-renders 45 components each time: 720 renders. `OrderSummary` alone costs 8 ms per render. Moving the state into `CardField` drops it to 16 renders of one input, each under 1 ms. The Profiler before/after is your proof.

**Common wrong answers / traps:**
- *"Does `memo` help if you pass `style={{}}`?"* No. A new object each render fails the shallow compare, so the child re-renders anyway and you also pay for the compare. Hoist the object or `useMemo` it.
- *"Re-render means the DOM changed."* Wrong — React may render and find no diff. Unneeded renders cost CPU, not DOM writes.
- *"Wrap everything in `memo` to be safe."* Wrong, because every compare costs time and new objects break it anyway. Fix structure first; memo is the last step.

> **Say it in the interview (60–90 sec):** "A component re-renders on its own state change, a context change, or when its parent re-renders. I never guess — I record the interaction in the React DevTools Profiler with 'why did this render' on, and sometimes `why-did-you-render` in dev. Then I fix structure: move state down, pass heavy parts as `children`, split context into state and actions. Only then I add `React.memo` with stable props. In a checkout example, that cuts 45 component renders per keystroke down to one. For dashboards like the Fuel-ix analytics, the same approach stops charts redrawing on every filter keystroke."

## Q3. useMemo vs useCallback vs React.memo — when do they help, and when not?
`★★★ Must-know` · `Asked ~78/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU · US`

**Concept:** [C2](#C2) · puzzle in [Q38](#Q38)

**What the interviewer is testing:** that you know what each one caches, that they work as a team, and that you can say when memoisation is waste.

**Detailed explanation:** `useMemo(fn, deps)` runs `fn` and caches its *return value* until a dependency changes. Use it for a costly calculation (filtering 20,000 transactions) or to keep an object prop stable. `useCallback(fn, deps)` caches the *function itself*; it is `useMemo(() => fn, deps)`. `React.memo(Component)` wraps a component and skips its render when every prop is shallow-equal (`Object.is`) to last time.

They work as a team. `memo` alone fails if the parent passes a fresh arrow or object each render. `useCallback` alone does nothing useful unless someone compares that function — a `memo` child or an effect's dependency list.

When *not* to use them: cheap calculations (summing 10 numbers costs less than the deps compare), components that almost always get new props anyway, and leaf components that render in microseconds. Memoisation costs memory and a compare on every render, and wrong deps create stale bugs ([Q31](#Q31)). With React Compiler on, the build adds this caching automatically, so manual memo becomes a backup tool for rare cases.

| Tool | Caches | Helps only if |
|---|---|---|
| `useMemo` | A value | The calculation is slow, or the value is a prop of a memo child |
| `useCallback` | A function | A memo child or an effect compares it |
| `React.memo` | Component output | Props are stable and the child is heavy |

How to read the table: the last column is the real interview answer. Each tool is worthless on its own unless that condition holds.

**In simple words:** `useMemo` saves a value, `useCallback` saves a function, `memo` skips a child; they help only when something compares them.

**Worked example:** `const visible = useMemo(() => txns.filter(t => t.amount > min), [txns, min])` on 20,000 rows costs ~4 ms; without `useMemo` it runs on every keystroke in an unrelated search box. With `useMemo` it runs only when `txns` or `min` changes.

**Common wrong answers / traps:**
- *"Wrap everything."* Wrong, because memo has a compare cost and adds stale-deps risk. Measure first; with React Compiler on, most manual memo goes away.
- *"`useCallback` makes the function faster."* Wrong — the function runs at the same speed. It only keeps the same reference so that comparisons succeed.
- *"`useMemo` is a guarantee."* Wrong — React may drop cached values (for example in development or offscreen), so treat it as a performance hint, never as program logic.

> **Say it in the interview (60–90 sec):** "`useMemo` caches a computed value, `useCallback` caches a function reference, and `React.memo` skips a child re-render when its props are shallow-equal. They work as a team — `memo` on a child is useless if I pass a fresh arrow each render, so I pair it with `useCallback`. I add them only after the Profiler shows a real cost, like filtering 20,000 rows on every keystroke. I skip them for cheap work, because the compare is not free and wrong deps cause stale bugs. With React Compiler on, most of this is automatic and manual memo is a backup tool for rare cases."

## Q4. Rules of hooks — why not inside an if?
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai`

**Concept:** [C3](#C3)

**What the interviewer is testing:** that you know *why* the rule exists (slots by call order), not just the rule.

**Detailed explanation:** There are two rules. One: call hooks only at the top level of a component or custom hook — not inside `if`, loops, nested functions or after an early `return`. Two: call hooks only from React function components or custom hooks, not from plain functions or class components.

The reason is how React stores hook data. React does not know your variable names. On the component's Fiber it keeps a linked list of slots. The first hook call in a render gets slot 0, the second gets slot 1, and so on. On the next render React walks the same list in the same order and hands each call its slot.

If a hook sits inside an `if`, one render may skip it. Every hook after it then reads its neighbour's slot: a `useState` for `ifsc` may receive the cached `fee` from a `useMemo`. React detects the count mismatch and throws "Rendered fewer hooks than expected", but if the count matches, you get silent wrong data. The fix is to keep the hook unconditional and move the condition inside it — for example `useEffect(() => { if (!enabled) return; … }, [enabled])`. `eslint-plugin-react-hooks` (`rules-of-hooks`) catches violations at review time.

| Call # | Render 1 (`showFee` true) | Render 2 (`showFee` false) |
|---|---|---|
| 1 | name → slot 0 | name → slot 0 |
| 2 | fee → slot 1 | skipped |
| 3 | ifsc → slot 2 | ifsc → slot 1 (gets fee!) |

How to read it: everything below the skipped call shifts up by one, which is why one conditional hook can break unrelated state.

**In simple words:** React finds each hook by its position in the call list, so the list must be the same in every render.

**Worked example:** `if (isAdmin) { const [audit] = useState([]); }` — when an admin logs out without a remount, the next `useState` in that component receives the old `audit` array as its value.

**Common wrong answers / traps:**
- *"Is `use()` an exception?"* Yes. In React 19, `use(promise)` and `use(Context)` can be called conditionally, because `use` does not keep a slot of its own. Every other hook still follows the rule.
- *"It is fine if the condition never changes."* Wrong — "never" usually becomes "sometimes" later (a feature flag, a role change), and then state silently mixes.
- *"Hooks are stored by variable name."* Wrong — JavaScript gives React no access to your local names; order is all it has.

> **Say it in the interview (60–90 sec):** "React does not store hook state by name; it stores it by call position on the component's Fiber — first `useState` is slot 0, second is slot 1, and so on. If a hook sits inside an `if`, one render may skip it and every hook after it reads the wrong slot, so state gets mixed or React throws 'rendered fewer hooks'. So I call hooks only at the top level and put conditions inside the hook. The ESLint hooks plugin catches mistakes in review. The one exception is React 19's `use()`, which can be conditional."

## Q5. useEffect vs useLayoutEffect; dependencies, cleanup and run order
`★★★ Must-know` · `Asked ~85/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Concept:** [C4](#C4) · run-order puzzle in [Q30](#Q30)

**What the interviewer is testing:** timing relative to paint, how the dependency array works, why cleanup exists, and the StrictMode double run.

**Detailed explanation:** After React commits DOM changes, two kinds of effects can run. `useLayoutEffect` runs synchronously after the DOM update but *before* the browser paints. `useEffect` runs *after* paint. So `useLayoutEffect` is for reading layout and fixing it before the user sees it — positioning a tooltip, measuring a textarea. Because it blocks paint, heavy work there makes the UI feel slow. Everything else — fetching, subscriptions, analytics, timers — goes in `useEffect`.

The dependency array decides *when* an effect re-runs. No array: after every render. `[]`: once after mount. `[a, b]`: after any render where `a` or `b` changed (compared with `Object.is`). The array must list every reactive value the effect reads (props, state, values derived from them); missing ones create stale closures ([Q16](#Q16)).

If the effect returns a function, that is the cleanup. React runs it before the next run of the effect and on unmount. In development StrictMode, React mounts, unmounts and mounts every component again, so a missing cleanup shows up as double subscriptions. Production runs once.

Order: render is top-down (parent then child). Layout effects and `useEffect` run bottom-up (child then parent). On updates all old cleanups run before any new effect.

**In simple words:** Layout effect = before the screen updates (for measuring). Normal effect = after (for everything else). Always clean up.

**Worked example:** a tooltip measured in `useEffect` paints first at (0, 0) and then jumps — one visible flicker frame (~16 ms). In `useLayoutEffect` the position is fixed before paint, so no flicker.

**Common wrong answers / traps:**
- *"Why does my effect run twice in dev?"* Because StrictMode remounts to test your cleanup. Removing StrictMode hides the bug instead of fixing it; add the missing cleanup.
- *"`setCount(count + 1)` in an interval stays at 1?"* That is a stale closure: the callback captured `count` from the first render. Use `setCount((c) => c + 1)`.
- *"`useLayoutEffect` is faster."* Wrong — it runs earlier, but it blocks paint, so overusing it makes the app slower.
- *"Leave deps out to run it less often."* Wrong — you get stale values. Restructure (updater, ref, or move logic into an event handler) instead.

> **Say it in the interview (60–90 sec):** "`useEffect` runs after paint, so I use it for fetching, subscriptions and timers, always returning a cleanup that closes what it opened. `useLayoutEffect` runs after the DOM update but before paint, so I use it only for measuring layout, like placing a tooltip without a flicker, because it blocks the paint. The deps array must list every value the effect reads, otherwise I get stale closures. Cleanup runs before the next run and on unmount, and StrictMode's double mount in dev is there to prove the cleanup works. Effects run child first, then parent."

## Q6. How do you handle race conditions when fetching data?
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: GCC · Mid-product` · `Also: EU · US`

**Concept:** [C4](#C4) · full typeahead in [React machine-coding drills](../staff-architect-forge/03-month2-lld-react-python-db/03-react-ui-coding-drills.md)

**What the interviewer is testing:** that you see why responses can arrive out of order, and know two fixes (abort, ignore flag) plus when a library is better.

**Detailed explanation:** Network requests do not finish in the order you sent them. Say the user types "a", then "ab". The "a" request hits a slow shard and takes 900 ms; "ab" takes 150 ms. Without protection, "ab" results show at 150 ms and then the stale "a" results overwrite them at 900 ms. The screen now shows results for a query the user is no longer typing.

```mermaid
sequenceDiagram
  participant U as User
  participant C as Component
  participant API as Search API
  U->>C: 1. types a
  C->>API: 2. GET q=a, slow
  U->>C: 3. types ab
  C->>API: 4. cleanup aborts q=a, GET q=ab
  API-->>C: 5. q=ab rows at 150 ms
  C-->>U: 6. shows ab rows only
```

Fix one: create an `AbortController` inside the effect, pass its `signal` to `fetch`, and call `abort()` in the cleanup. When `q` changes, React runs the old cleanup first, so the old request is cancelled. The browser rejects it with an `AbortError`, which you ignore. Fix two: an `ignore` flag — `let ignore = false; … if (!ignore) setRows(data); return () => { ignore = true; }`. Both stop the stale write; only abort also frees the network and server. In bigger apps, TanStack Query or RTK Query handle this for you: results are keyed by query, so a late "a" response goes to the "a" cache entry, not the screen. Add debouncing ([Q32](#Q32)) to cut the number of requests.

**In simple words:** Cancel the old request when a new one starts, so an old answer can never replace a new one.

**Worked example:** typing "salary" fast sends 6 requests. With debounce at 300 ms: 1 request. With abort but no debounce: 6 sent, 5 cancelled, 1 shown. With neither: 6 sent and the slowest one wins — a random result.

**Common wrong answers / traps:**
- *"Is an `ignore` flag enough?"* It hides stale results, which fixes correctness. But the request still runs, so abort also saves network and server work.
- *"Opening and closing a live-log modal 20 times makes the app slow?"* That is leaked WebSocket or `resize` listeners, a related cleanup bug. Prove it with two Chrome heap snapshots → filter *Detached* elements → read the *Retainers* path; fix the effect cleanup.
- *"Debounce fixes races."* Wrong — debounce reduces requests, but two requests can still overlap after a pause. You still need abort or ignore.

> **Say it in the interview (60–90 sec):** "Say the user searches 'a', then 'ab', and the slow 'a' response comes last — it overwrites the right result. I create an `AbortController` in the effect and abort it in the cleanup, so the old request is cancelled when the query changes, and I ignore the `AbortError`. An ignore flag also works for correctness, but abort saves network and server work too. I add a 300 ms debounce to cut requests. In bigger apps I let TanStack Query handle it, since it keys results by query and also dedupes and caches."

## Q7. Why keys? Why not array index?
`★★★ Must-know` · `Asked ~80/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU`

**Concept:** [C5](#C5)

**What the interviewer is testing:** that you can explain the index-key bug with a concrete example, and know that keys can also reset state on purpose.

**Detailed explanation:** When React reconciles a list, it must decide which old child matches which new child. Without keys it matches by position. A `key` gives each child an identity, so React matches by key instead. Matching right means React moves existing DOM nodes and keeps each row's state (input text, expanded flag, focus).

With the array index as key, identity equals position. That holds only while the list never changes order or length. Delete the first item and every later item's index drops by one. React sees "key 0 still exists, key 2 disappeared". It keeps row 0's DOM and state, gives it the second item's data, and deletes the *last* row. Any state inside the rows (typed note, checkbox, open accordion) now belongs to the wrong item.

Use a stable id from the data (`payee.id`). If the data has none, create ids when the data is loaded, not during render. `key={Math.random()}` is worse than the index: a new key each render means every row unmounts and remounts every time. Keys only need to be unique among siblings. Changing a key on purpose resets a component — `<KycForm key={customerId} />` gives a fresh form for each customer.

| Row | Before delete (key=index) | After delete (key=index) | After delete (key=id) |
|---|---|---|---|
| 1st | A, key 0, note "rent" | B, key 0, note "rent" (wrong) | B, note "" |
| 2nd | B, key 1 | C, key 1 | C |

How to read it: in the middle column, A's note stayed in slot 0 and now sits next to B. In the right column, the note left with A.

**In simple words:** The key is how React recognises a row; if keys follow position, state follows position too.

**Worked example:** a payee list A, B, C. The user types "rent" in A's note, then deletes A. With index keys, B shows "rent". With id keys, B's note is empty, as expected.

**Common wrong answers / traps:**
- *"Use `Math.random()` as key?"* Worse — every render remounts every row, losing focus and state and costing a full rebuild.
- *"Keys are only to remove the console warning."* Wrong — they decide identity, and wrong keys are real data bugs.
- *"Index is never OK."* Too strong — it is fine for a static list that is never added to, removed from or sorted.

> **Say it in the interview (60–90 sec):** "Keys tell React which item is which between renders. With the index as key, deleting the first row shifts every index, so React reuses the first row's DOM and state for the next item — an input's text jumps to the wrong payee. I always use a stable id from the data, never `Math.random()`, which remounts every row. Index is fine only for a static list. I also change a key on purpose to reset a form, like `key={customerId}` when an agent switches customer."

## Q8. Controlled vs uncontrolled components
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · Mid-product` · `Also: Dubai`

**Concept:** [C5](#C5) · coding version in [Q39](#Q39)

**What the interviewer is testing:** source of truth, the re-render trade-off, and a sensible choice for big forms.

**Detailed explanation:** In a *controlled* input, React state is the source of truth. You pass `value={state}` and update state in `onChange`. Every keystroke goes keystroke → `setState` → re-render → input shows the new state. This gives you full control: live formatting (uppercase PAN, card number spacing), instant validation, disabling the submit button, and resetting from code.

In an *uncontrolled* input, the DOM is the source of truth. You pass `defaultValue` once and read the value later, through a `ref` or `new FormData(form)` on submit. React does not re-render on typing. File inputs (`<input type="file">`) are always uncontrolled.

The trade-off is control versus render cost. For a small form with live formatting, controlled is simpler to reason about. For a 50-field KYC form, controlled means re-rendering the whole form on every keystroke, unless you split it carefully. React Hook Form uses uncontrolled inputs with refs underneath, so it validates without re-rendering everything. React 19 form Actions also read `FormData`, which fits uncontrolled inputs well.

**In simple words:** Controlled = React holds the value (more control, more renders). Uncontrolled = the browser holds it (fewer renders).

**Worked example:** a 300-character address typed into a controlled 50-field form = 300 form re-renders × 50 inputs = 15,000 input renders. With React Hook Form: near 0 re-renders while typing; validation runs on blur or submit.

**Common wrong answers / traps:**
- *"Big 50-field form?"* Choose uncontrolled (React Hook Form) to avoid a re-render per keystroke; keep only the few fields that need live formatting controlled.
- *"Uncontrolled means you cannot validate."* Wrong — you validate on blur or submit, or with a schema (zod) through React Hook Form.
- *"`value` without `onChange` is fine."* Wrong — the input becomes read-only and React warns. Use `defaultValue` for uncontrolled.
- *"Start with `value={undefined}`."* Wrong — switching from undefined to a string flips uncontrolled → controlled and React warns. Start with `''`.

> **Say it in the interview (60–90 sec):** "In a controlled input, React state is the source of truth, so I get instant validation and formatting but a re-render per keystroke. Uncontrolled inputs keep the value in the DOM, and I read it on submit via a ref or `FormData`. For a big 50-field KYC form I prefer React Hook Form, which is uncontrolled underneath and validates with a zod schema; for a small form with live formatting, like a PAN field, controlled. In a design system I make inputs support both."

## Q9. useState vs useRef
`★★★ Must-know` · `Asked ~60/100 (est.)` · `India: Service · Mid-product` · `Also: Dubai`

**Concept:** [C3](#C3)

**What the interviewer is testing:** that you know which one re-renders, and the two jobs of a ref (DOM access and a mutable box).

**Detailed explanation:** Both hooks keep a value across renders on the component's Fiber. The difference is what happens when the value changes. Calling a state setter schedules a re-render, and the new value appears in the next render as a fresh snapshot. Writing `ref.current = x` changes a plain mutable object immediately and does **not** re-render anything.

So a ref has two jobs. One: hold a DOM node — `<input ref={inputRef} />`, then `inputRef.current.focus()` in an effect or handler. Two: hold a mutable value that the UI does not show — a timer id, a WebSocket, the previous value ([Q33](#Q33)), or the "latest" value a long-lived callback needs ([Q16](#Q16)).

Rule of thumb: if changing it should change the screen, it is state. If not, it is a ref. Avoid reading or writing `ref.current` during render (except lazy init), because React does not track refs; the UI can show an old value and the React Compiler may not handle it.

**In simple words:** State = data the screen shows (changing it re-renders). Ref = a private box (changing it does not re-render).

**Worked example:** a resend-OTP timer stores its interval id in `timerRef.current` (no re-render needed) and the seconds left in `useState` (the user sees it). Storing seconds in a ref would freeze the countdown on screen at 30.

**Common wrong answers / traps:**
- *"Read `ref.current` during render?"* Avoid it; React does not track refs, so the screen may show stale data and memoised parts will not update.
- *"Refs are only for DOM."* Wrong — any mutable value can live in a ref.
- *"Use a module-level variable instead of a ref."* Wrong — it is shared by every instance of the component and survives unmounts.

> **Say it in the interview (60–90 sec):** "Both survive re-renders, but changing state triggers a re-render and changing `ref.current` does not. I use state for anything the UI shows, and a ref for DOM nodes, timer ids, sockets, or the latest value a callback needs to read. For example, an OTP countdown keeps the seconds in state and the interval id in a ref. I avoid reading refs during render, because React does not track them and the UI can go stale."

## Q10. Write a custom hook
`★★★ Must-know` · `Asked ~75/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU`

**Concept:** [C3](#C3) · six more in Part C: [Q32](#Q32)–[Q37](#Q37)

**What the interviewer is testing:** that you know a custom hook shares *logic, not state*, can write one with correct effects and cleanup, and keep its API small.

**Detailed explanation:** A custom hook is a normal function whose name starts with `use` and which calls other hooks. The `use` prefix tells the linter to apply the rules of hooks inside it. When a component calls your hook, the hooks inside it get slots on *that component's* Fiber. So two components calling the same hook get two independent copies of the state. To share state, you still need Context or a store.

Good custom hooks hide one concern (online status, debounce, fetch), return a small shape (`value`, or `{ data, error, loading }`), clean up everything they start, and accept the values they depend on as arguments, so deps are correct.

**In simple words:** A custom hook is a reusable recipe of hooks; every component that uses it cooks its own copy.

**Worked example (code):** an online/offline banner for a payments app.

```jsx
function useOnlineStatus() {
  const [online, setOnline] = useState(() => navigator.onLine);
  useEffect(() => {
    const up = () => setOnline(true);
    const down = () => setOnline(false);
    window.addEventListener('online', up);
    window.addEventListener('offline', down);
    return () => {
      window.removeEventListener('online', up);
      window.removeEventListener('offline', down);
    };
  }, []);
  return online;
}

function PayButton() {
  const online = useOnlineStatus();
  return <button disabled={!online}>{online ? 'Pay ₹499' : 'You are offline'}</button>;
}
```

**What this code does, line by line:**
1. The name starts with `use`, so lint checks the rules of hooks inside.
2. Lazy initial state reads `navigator.onLine` once, on mount.
3. The effect subscribes to the browser's `online` and `offline` events.
4. Each handler sets state, which re-renders only the component that called the hook.
5. The cleanup removes both listeners, so no leak on unmount.
6. `[]` deps — the handlers use only the stable setter, so subscribing once is correct.
7. `PayButton` gets a plain boolean and disables payment when offline.

**Common wrong answers / traps:**
- *"Does a custom hook share state between components?"* No — each caller gets its own state slots. Share via Context or a store. Machine-round code for a search hook: [React machine-coding drills](../staff-architect-forge/03-month2-lld-react-python-db/03-react-ui-coding-drills.md), Q6 (typeahead).
- *"Any function using hooks can be named anything."* Wrong — without the `use` prefix the linter cannot check it, and calling it conditionally would break slots silently.
- *"Return everything as an object always."* Not required — return what reads best: a value, a tuple like `useState`, or an object for 3+ fields.

> **Say it in the interview (60–90 sec):** "A custom hook is just a function whose name starts with `use` and which calls other hooks. It shares logic, not state — two components calling `useDebounce` each get their own timer, because the hook's slots live on each caller's Fiber. I keep the return shape small, like a boolean for `useOnlineStatus` or `{ data, error, loading }` for `useFetch`, and every hook cleans up what it starts — listeners, timers, `AbortController`. If I need shared state, I combine the hook with Context or a store."

## Q11. Context vs Redux Toolkit vs Zustand vs TanStack Query — and prop drilling
`★★★ Must-know` · `Asked ~80/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Concept:** [C6](#C6) · Context pitfalls in [Q19](#Q19)

**What the interviewer is testing:** that you split server state from client state, know what Context is (and is not), and can justify Redux in a big team.

**Detailed explanation:** Start by sorting state into kinds. **Server state** is data the backend owns: accounts, tickets, products. It can go stale, so it needs caching, background refetch, retry, dedupe and invalidation after a mutation. TanStack Query and RTK Query do this. **Client state** is UI-only: modal open, wizard step, theme, selected rows. **URL state** is what should survive a refresh or be shareable: filters, sort, page number — keep it in the URL.

For client state, start with `useState` in the component that needs it. When two siblings need it, *lift state up* to their nearest common parent and pass it down as props. *Prop drilling* is passing props through 3–4 layers that do not use them. Fix it first with composition (pass components as `children`), then Context.

Context is a *transport*, not a store: it delivers one value to any depth, but every component that reads it re-renders when the value changes. It suits slow-changing values: theme, logged-in user, locale. For busy shared state, use a store with selectors. Zustand is small and lets each component subscribe to one slice. Redux Toolkit adds strict conventions, DevTools time-travel and middleware — valuable when 20+ developers touch the same state.

**In simple words:** API data → query cache. UI data → local first, then Context or a store. Shareable filters → URL.

**Worked example:** a banking dashboard. Accounts and transactions come from TanStack Query (5 widgets → 1 request). Theme and user sit in Context. "Selected account" sits in Zustand because 6 widgets read it and it changes often. The date-range filter lives in the URL (`?from=2026-04-01`), so support can open the same view.

**Common wrong answers / traps:**
- *"How do you avoid props drilling?"* Composition first, then Context; a store only if updates are frequent. Jumping straight to Redux adds ceremony for a 3-level problem.
- *"Context replaces Redux."* Only for low-frequency values — Context has no selectors, so a busy value re-renders every reader.
- *"Put API data in Redux slices."* That means hand-writing loading, caching and refetch; use RTK Query or TanStack Query instead.

> **Say it in the interview (60–90 sec):** "I first separate server state from client state, and keep shareable filters in the URL. Server data goes into TanStack Query or RTK Query — caching, dedupe and invalidation at no extra cost. UI state stays local; I lift it to the nearest common parent when siblings need it. For prop drilling I try composition first, then Context for slow-changing things like theme and user. If shared state is busy, Zustand or Redux Toolkit with selectors. At Fuel-ix we used Redux for shared workflows; today I would not put API cache in Redux by hand."

## Q12. Error boundaries — what do they catch?
`★★☆ Should-know` · `Asked ~55/100 (est.)` · `India: GCC · Mid-product` · `Also: EU · US`

**Concept:** [C1](#C1) (render phase), [C7](#C7) · component code in [Q43](#Q43)

**What the interviewer is testing:** what is caught and what is not, where to place boundaries, and how to report and recover.

**Detailed explanation:** An error boundary is a component that catches JavaScript errors thrown while rendering its children, in their lifecycle methods, and in their constructors. Instead of the whole app going blank, the boundary shows a fallback UI for its part of the tree. Since React 16, an uncaught render error unmounts the whole root — so without boundaries, one broken widget kills the whole page.

It does **not** catch errors in event handlers (`onClick`), in async code (`setTimeout`, `await` after a fetch), in server-side rendering, or in the boundary itself. Those run outside React's render, so React has no tree position to "catch" them at. For those, use `try/catch` and put the error into state, then throw it during render if you want the boundary to show it — `react-error-boundary`'s `showBoundary(err)` does exactly that.

You still write a boundary as a class with `static getDerivedStateFromError` (to show the fallback) and `componentDidCatch` (to log). Most teams use the `react-error-boundary` package. Place boundaries at route level, around each independent widget, and around every lazy-loaded or micro-frontend part.

```mermaid
flowchart TD
  App["App boundary - full page fallback"] --> R["Route boundary"]
  R --> W1["Balance widget boundary"]
  R --> W2["Offers widget boundary"]
  W2 --> X["Render throws"]
  X -.->|"caught here, only Offers shows fallback"| W2
```

*What to notice:* the nearest boundary above the error wins, so the rest of the page keeps working.

**In simple words:** An error boundary is a safety net for render errors in its part of the page; clicks and async code need try/catch.

**Worked example:** the Offers widget crashes on a null `discount`. With a widget boundary, the user sees "Offers unavailable" and can still pay. Without one, the whole checkout goes blank and conversion drops to zero until a hotfix.

**Common wrong answers / traps:**
- *"Function component boundary?"* It still needs a class (or `react-error-boundary`), because there is no hook equivalent of `getDerivedStateFromError` *(as of Dec 2026)*. Code: [Q43](#Q43).
- *"Error in an `onClick` or `await`?"* Not caught, because it happens outside render. Use `try/catch` + error state, or `showBoundary(err)` from `react-error-boundary` to push it to the boundary.
- *"One boundary at the root is enough."* It stops the white screen but replaces the whole app; granular boundaries keep the rest usable.

> **Say it in the interview (60–90 sec):** "An error boundary catches errors thrown during render, lifecycles and constructors of its children, and shows a fallback instead of unmounting the whole app. It does not catch event-handler errors, async errors after an await, SSR errors, or its own errors, because those run outside React's render. For those I use try/catch and push the error in with `showBoundary`. I still write boundaries as a class, or use `react-error-boundary`, and I place them per route, per widget and around every lazy or micro-frontend part, logging in `componentDidCatch` to our monitoring."

## Q13. useTransition vs useDeferredValue
`★★☆ Should-know` · `Asked ~50/100 (est.)` · `India: GCC · Mid-product` · `Also: EU · US` · `Trend: rising → HOT 2027`

**Concept:** [C7](#C7)

**What the interviewer is testing:** that you know both mark work as non-urgent, and can pick by "do I own the setter?".

**Detailed explanation:** Both hooks tell React "this update can wait". React then renders it at low priority and abandons it if an urgent update (typing, clicking) arrives. Neither makes rendering faster; they change the order so the user's own input is never stuck.

`useTransition` returns `[isPending, startTransition]`. You wrap the *setter call* of the slow update: `startTransition(() => setFilter(v))`. Use it when you own the state update. In React 19, `startTransition` also accepts an async function, which is the base of Actions — `isPending` stays true until the async work finishes.

`useDeferredValue(value)` returns a copy of a value that "lags behind". Use it when the value arrives as a prop and you cannot touch the setter. React first renders with the old deferred value (fast), then tries a background render with the new one. Pass the deferred value to a `memo`-wrapped slow child, so the urgent render skips it. Compare `query !== deferredQuery` to show a "stale" hint.

**In simple words:** Both make slow updates wait. Use `useTransition` if you call the setter, `useDeferredValue` if you only get the value.

**Worked example:** a 120 ms list render with keys every 100 ms. Without either hook: each key waits ~120 ms. With either hook: the input updates in under 5 ms and only the final list commits.

**Common wrong answers / traps:**
- *"Wrap the input value in a transition?"* No; typing itself becomes laggy because the input's own update is now low priority. Only the slow derived update goes in the transition.
- *"They are debounce."* Wrong — there is no fixed delay; on a fast machine the deferred render happens at once. Debounce is still right for cutting network calls.
- *"`useDeferredValue` alone fixes a slow child."* Only if that child is memoised, otherwise it re-renders in the urgent pass too.

> **Say it in the interview (60–90 sec):** "Both mark work as non-urgent so React can interrupt it for typing. I use `useTransition` when I own the setter — I wrap `setFilter` in `startTransition` and show `isPending`; in React 19 it can wrap async work too, which is how Actions track pending. I use `useDeferredValue` when the value comes as a prop — I pass the deferred copy to a memoised slow child. I never put the input's own value in a transition, and for 20,000 rows I add virtualization too. This fit the Fuel-ix analytics filters: charts can lag a frame, the input cannot."

## Q14. What is new in React 19? Do we still need useMemo?
`★★★ Must-know` · `Asked ~60/100 (est.)` · `India: GCC · Mid-product` · `Also: Dubai · EU · US` · `Trend: rising → HOT 2027`

**Concept:** [C8](#C8)

**What the interviewer is testing:** whether you have used React 19 features (Actions, optimistic UI, `use`) and understand what the Compiler changes about manual memoisation.

**Detailed explanation:** React 19 (stable December 2024) is mainly about async UI. An **Action** is an async function run inside a transition. You can pass it to `<form action={fn}>`; React submits the `FormData`, tracks pending state and resets uncontrolled fields after success. Three hooks support Actions. `useActionState(action, initial)` returns `[state, wrappedAction, isPending]`, so you get result, error and pending in one line. `useFormStatus()` lets a child button read `pending` without props. `useOptimistic(state)` shows a temporary value while the action runs; when the action ends, React drops it and shows the real state again, so a failure rolls back by itself.

`use()` reads a promise (suspends until resolved) or a context, and may be called conditionally. `ref` is now a normal prop, so `forwardRef` is not needed in new code. `<title>`/`<meta>` in components are hoisted to `<head>`. Server Components and Server Actions are stable at the React level, but you use them through a framework like Next.js.

Do we still need `useMemo`? React Compiler 1.0 (October 2025) analyses components at build time and inserts memoisation for values, callbacks and JSX. With it on, most manual `useMemo`/`useCallback`/`memo` goes away. Keep manual memo as a backup tool for rare cases — for example a value used as an effect dependency where you need exact control. The Compiler skips components that break the rules of hooks, so lint first.

**In simple words:** React 19 gives forms built-in pending, error and optimistic state; the Compiler adds memo for you at build time.

**Worked example:** a "Mark as read" click with a 400 ms API. With `useOptimistic` the tick shows in 0 ms; on the 1% of failures it disappears when the action ends and a toast explains.

**Common wrong answers / traps:**
- *"Is `useFormState` still used?"* It was renamed to `useActionState` in React 19; old blog posts use the old name.
- *"With React Compiler, do we still need `useMemo`?"* Mostly no; it auto-memoises at build time. Keep manual memo as a backup tool for rare cases; it skips code that breaks hook rules.
- *"React Actions are the same as Next.js Server Actions."* Not exactly — any async function can be a React Action (client-side too); a Server Action is one marked `'use server'` that runs on the server. See [Q22](#Q22).

> **Say it in the interview (60–90 sec):** "React 19 makes async forms first-class. A form `action` runs inside a transition; `useActionState` gives me pending, result and error; `useFormStatus` lets a submit button read pending; `useOptimistic` shows the change instantly and falls back to real state when the action ends, so failures roll back. `use` reads a promise or context, and `ref` is a plain prop now. On memo: React Compiler 1.0 auto-memoises at build time, so I stop hand-writing most `useMemo` and `useCallback` and keep them as backup tools for rare cases. I check release notes before an upgrade, because minor versions still add features."

## Q15. Which React 19.x minor features should you know — Activity, useEffectEvent? Is there a React 20?
`★☆☆ Good-to-know` · `Asked ~20/100 (est.)` · `India: GCC` · `Also: US` · `Trend: rising → HOT 2027`

**Concept:** [C8](#C8)

**What the interviewer is testing:** that you follow releases, and can explain the two newest APIs in plain words. Usually only asked when the JD says "latest React".

**Detailed explanation:** *(as of Dec 2026)* React 19.2 (October 2025) added two APIs worth knowing. `<Activity mode="hidden">` hides a part of the UI but keeps its state and DOM, and lowers its update priority. Think of tabs: switching away from the "Statements" tab used to unmount it and lose scroll position and filters; with `Activity` it is hidden, not destroyed, and comes back instantly. `useEffectEvent` lets an effect call a function that always reads the latest props and state, *without* listing those values as effect dependencies. It solves the classic case: a chat-room effect should reconnect when `roomId` changes, but not when the `theme` used in the "connected" toast changes.

The previous edition noted 19.3 (Sep 2026) as the latest minor and no React 20 yet. Versions move fast, so check react.dev release notes before quoting a number. Next.js 16 supports the React Compiler as stable but opt-in.

**Worked example:**

```jsx
function ChatRoom({ roomId, theme }) {
  const onConnected = useEffectEvent(() => showToast('Connected', theme));
  useEffect(() => {
    const conn = connect(roomId);
    conn.on('connected', onConnected);
    return () => conn.disconnect();
  }, [roomId]); // theme is NOT a dependency
}
```

**What this code does, line by line:** 1. `onConnected` always sees the latest `theme`. 2. The effect connects to the room. 3. It calls the effect event when connected. 4. Cleanup disconnects. 5. Only `roomId` changes reconnect; a theme change does not.

**Common wrong answers / traps:**
- *"`useEffectEvent` replaces `useCallback`."* Wrong — it is only for logic called *from effects*; do not pass it to children or call it during render.
- *"`Activity` is just CSS `display:none`."* Not quite — React also lowers update priority and runs effect cleanups for hidden parts while keeping state.

> **Say it in the interview (60–90 sec):** "React 19.2 added `Activity`, which hides UI but keeps its state, so tabs come back instantly, and `useEffectEvent`, which lets an effect read the latest props without adding them as dependencies — like showing a toast with the current theme without reconnecting a chat socket. I check react.dev release notes for the current minor before an upgrade rather than relying on memory."

## Q16. What is a stale closure in React? How do you fix it?
`★★★ Must-know` · `Asked ~72/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU · US`

**Concept:** [C3](#C3) (home of this topic)

**What the interviewer is testing:** that you can define it in one sentence, show where it happens, and give three different fixes.

**Detailed explanation:** A stale closure is a function that captured state from an old render and still runs later. "Stale" means old. "Closure" means a function that remembers the variables around it.

Here is how it happens, step by step:
1. Each render is a snapshot (a frozen picture). In render 1, `count` is 0.
2. Every function created in render 1 sees `count = 0`. It always will.
3. Normally React throws these functions away after the next render.
4. But some functions live longer. Examples: a `setInterval` callback, an event listener added once, a `useCallback` with missing deps, a promise `.then()`.
5. When that long-living function runs later, it still reads `count = 0`. The screen may show 5, but the function sees 0.

**In simple words:** the function has an old photo of your state, not a live camera.

There are three fixes. Pick by what the function needs:
1. **It only needs to update state:** use the updater form, `setCount((c) => c + 1)`. React passes the latest value, so the closure does not matter.
2. **It needs to read the value, and re-subscribing is cheap:** add the value to the dependency array. The effect or callback is rebuilt with fresh values.
3. **It needs to read the latest value, and re-subscribing is costly** (a socket, a big listener): store the value in a ref (`latestRef.current = value` in an effect) and read the ref. In React 19.2+, `useEffectEvent` does this job for effects ([Q15](#Q15)).

**Worked example:** a "Send" button made with `useCallback(() => api.send(msg), [])`. The user types "Pay rent" and clicks. The function was made in render 1, where `msg` was `''`. So it sends an empty message. Fix: deps `[api, msg]`.

| Where it hides | Why it is stale | Best fix |
|---|---|---|
| `setInterval` in `useEffect(…, [])` | Effect ran once | Updater, or `useInterval` ([Q36](#Q36)) |
| `useCallback(fn, [])` | Function kept from render 1 | Correct deps |
| `addEventListener` once | Listener made once | Ref with latest value |
| Async `.then` after a slow fetch | Promise from an old render | Abort or check it is still current |

How to read the table: every row is a function that lives longer than one render. When you see one of these, ask "what values does it read?".

**Common wrong answers / traps:**
- *"It is a JavaScript bug."* Wrong. Closures work exactly as designed. The bug is that our function lives longer than the render it came from.
- *"Just disable the `exhaustive-deps` lint."* Wrong. The lint is pointing at the stale value. Silencing it hides the bug for later.
- *"Use a ref for everything."* Wrong. Refs do not re-render, so the screen can show old data. Use refs only for values that callbacks read.

> **Say it in the interview (60–90 sec):** "A stale closure is a callback that captured state from an old render and still runs later — like an interval set up once with an empty deps array, so it always sees `count = 0`. Each render is a snapshot, and functions keep their snapshot. I fix it in one of three ways. If I only need to update state, I use the updater form `setCount(c => c + 1)`. If I can re-subscribe cheaply, I add the value to deps. If re-subscribing is costly, like a socket, I keep the latest value in a ref, or use `useEffectEvent` in React 19.2. I keep the exhaustive-deps lint on, because it finds most of these."

## Q17. When is useEffect the wrong tool?
`★★★ Must-know` · `Asked ~62/100 (est.)` · `India: GCC · Mid-product` · `Also: EU · US` · `Trend: rising → HOT 2027`

**Concept:** [C4](#C4)

**What the interviewer is testing:** that you know effects are for syncing with *outside* systems only. Senior interviewers use this to separate people who read the React docs from people who copy patterns.

**Detailed explanation:** An effect means "after render, sync with something outside React". Outside means: network, browser APIs, timers, third-party widgets. Many teams use effects for other jobs. That adds an extra render, extra bugs and stale data.

Five cases where you do **not** need an effect:
1. **Derived state.** You have `items` and want `total`. Do not store `total` in state and update it in an effect. Just compute it during render: `const total = items.reduce(...)`. Wrap in `useMemo` only if it is slow.
2. **Reacting to a user event.** "When the user clicks Pay, send analytics." Put that code in the `onClick` handler. An effect does not know *why* state changed.
3. **Resetting state when a prop changes.** Do not write `useEffect(() => setNote(''), [payeeId])`. Use a key: `<NoteBox key={payeeId} />`. React gives a fresh component.
4. **Data fetching in a real app.** Effects can fetch, but you must handle races, caching, dedupe and retries yourself. A query library (TanStack Query), a router loader, or a Server Component does it better.
5. **Chains of effects.** Effect A sets state, which triggers effect B, which sets more state. Each link adds a render. Compute everything in one event handler instead.

**In simple words:** if there is no outside system, you probably do not need an effect.

```mermaid
flowchart TD
  Q["Do I need useEffect?"] --> A["Syncing with network, browser API, timer?"]
  A -->|"yes"| E["useEffect with cleanup"]
  A -->|"no"| B["Can I compute it from props or state?"]
  B -->|"yes"| R["Compute during render"]
  B -->|"no"| C["Caused by a user action?"]
  C -->|"yes"| H["Put it in the event handler"]
  C -->|"no"| K["Reset with key or lift state"]
```

*What to notice:* only one leaf of this tree is `useEffect`.

**Worked example:**

```jsx
// Wrong: extra state + extra render + can go out of sync
const [total, setTotal] = useState(0);
useEffect(() => { setTotal(cart.reduce((s, i) => s + i.price * i.qty, 0)); }, [cart]);

// Right: derived during render, always in sync
const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
```

**What this code does, line by line:**
1. The wrong version keeps `total` as separate state.
2. First render shows `total = 0`. Then the effect runs, sets the real total, and React renders again.
3. So the user can see ₹0 for one frame, and every cart change costs two renders.
4. The right version computes `total` from `cart` during render. There is one source of truth and one render.

**Common wrong answers / traps:**
- *"Effects are the place for all logic that runs 'when X changes'."* Wrong. If a user caused the change, the handler is the right place; it knows the reason.
- *"Fetching in useEffect is wrong."* Too strong. It is fine for small apps if you add abort and loading states. In big apps, a query library is better.
- *"An effect that calls setState is always a bug."* Not always. Syncing a measured DOM size into state is a valid effect. The problem is when the value can be computed instead.

> **Say it in the interview (60–90 sec):** "I use `useEffect` only to sync with something outside React — the network, a socket, a timer, a browser API. I do not use it for derived values; I compute those during render, with `useMemo` only if slow. Logic caused by a user click goes into the event handler, because the handler knows why it happened. To reset state on a prop change, I change the component's key. For data fetching in a real app, I prefer TanStack Query or a framework loader, which handle races and caching. This removes extra renders and a whole class of out-of-sync bugs."

## Q18. useReducer vs useState — when do you pick which?
`★★☆ Should-know` · `Asked ~55/100 (est.)` · `India: Service · Mid-product` · `Also: Dubai`

**Concept:** [C3](#C3)

**What the interviewer is testing:** that you know a reducer is just a pure function, and when it makes code clearer.

**Detailed explanation:** Both hooks store state. They differ in *where the update logic lives*.
1. With `useState`, the update logic sits in each event handler: `setStep(step + 1)`.
2. With `useReducer`, you write one pure function `reducer(state, action)`. A pure function always gives the same output for the same input and changes nothing outside. Handlers only send an action: `dispatch({ type: 'next' })`.

Pick `useReducer` when:
1. Several values change together (step, errors, data in a KYC wizard).
2. The next state depends on the previous state in many ways.
3. You want to test update logic without rendering anything.
4. You pass updates deep down. `dispatch` never changes identity, so it is safe to pass via Context.

Pick `useState` for one or two simple, independent values.

**In simple words:** `useState` is a single light switch; `useReducer` is a control panel with named buttons.

**Worked example:**

```jsx
function reducer(state, action) {
  switch (action.type) {
    case 'next': return { ...state, step: state.step + 1, error: null };
    case 'fail': return { ...state, error: action.message };
    case 'reset': return { step: 1, error: null };
    default: throw new Error(`Unknown action ${action.type}`);
  }
}
function KycWizard() {
  const [state, dispatch] = useReducer(reducer, { step: 1, error: null });
  return <Step n={state.step} onNext={() => dispatch({ type: 'next' })} />;
}
```

**What this code does, line by line:**
1. `reducer` takes the current state and an action, and returns the next state.
2. `next` moves to the next step and clears the error in one update.
3. `fail` stores an error message from the action.
4. `reset` returns to step 1.
5. Unknown actions throw, so typos fail fast.
6. `useReducer` returns the state and a stable `dispatch` function.
7. The child only says *what happened* (`next`); the reducer decides *how state changes*.

**Common wrong answers / traps:**
- *"useReducer is faster."* Wrong. Speed is the same. The gain is clearer, testable logic.
- *"useReducer replaces Redux."* Only for one component tree. It has no DevTools, middleware or global store.
- *"Mutate state inside the reducer."* Wrong. Return a new object; mutating breaks change detection, so React may not re-render.

> **Say it in the interview (60–90 sec):** "Both store state. With `useState` the update logic is in each handler; with `useReducer` it lives in one pure function that takes state and an action. I pick `useReducer` when several values change together, like a KYC wizard's step, errors and data, or when I want to unit-test the transitions without rendering. `dispatch` is stable, so I can pass it through Context without extra renders. For one or two simple values I keep `useState`. It is not faster; it is clearer."

## Q19. What are the performance pitfalls of useContext?
`★★☆ Should-know` · `Asked ~50/100 (est.)` · `India: GCC · Mid-product` · `Also: EU · US`

**Concept:** [C2](#C2), [C6](#C6)

**What the interviewer is testing:** that you know every reader re-renders on any change, and the three standard fixes.

**Detailed explanation:** Context delivers one value to any depth in the tree. React compares the new `value` with the old one using `Object.is`. If it is different, **every** component that calls `useContext` for it re-renders. `memo` on those components does not stop this.

Three common pitfalls:
1. **New object every render.** `<Ctx.Provider value={{ user, setUser }}>` creates a new object each time the provider renders. So all readers re-render, even when `user` is the same.
2. **One big context for everything.** User, theme, cart and notifications in one value. A new notification re-renders the theme toggle.
3. **Fast-changing values in context.** Mouse position, a live price, a form field. Context has no selectors (a selector picks only the part you need), so it cannot skip readers who use another part.

Fixes, in order:
1. Wrap the value in `useMemo` so it changes only when its parts change.
2. Split contexts: one for state, one for actions (`dispatch` is stable, so action-only readers never re-render). Split by domain too (theme, auth, cart).
3. For fast, shared values, use a store with selectors (Zustand, Redux Toolkit) instead.

**In simple words:** Context is a loudspeaker — everyone who listens hears every announcement.

**Worked example:** a cart context holds `{ items, addItem }`. 30 product cards only need `addItem`. With one context, adding an item re-renders 30 cards. After splitting into `CartStateContext` and `CartActionsContext`, only the cart badge re-renders.

**Common wrong answers / traps:**
- *"`React.memo` stops context re-renders."* Wrong. Context changes skip the props check and go straight to the reader.
- *"Context is slow."* Not true. Reading context is cheap. The cost is the re-renders caused by a value that changes too often.
- *"Use a context per field."* Too far. Ten providers are hard to maintain; split by how often values change.

> **Say it in the interview (60–90 sec):** "When a context value changes, every component that reads it re-renders, and `memo` does not stop that. The usual mistakes are passing a new object each render, putting everything in one context, and putting fast-changing values in it. I memoise the provider value, split state and actions into separate contexts so action-only components never re-render, and split by domain. For fast shared values I use Zustand or Redux Toolkit with selectors. On a cart page, splitting actions out removes 30 product cards from every add-to-cart render."

## Q20. How do you find and fix performance problems in a large React app?
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Concept:** [C2](#C2), [C7](#C7)

**What the interviewer is testing:** a method (measure → find → fix → prove), real numbers, and both kinds of slowness: slow load and slow interaction.

**Detailed explanation:** There are two different problems. Treat them separately.
1. **Slow to load** (first screen appears late). Measured by LCP (Largest Contentful Paint — time until the biggest item shows). Good is 2.5 s or less.
2. **Slow to respond** (clicks and typing lag). Measured by INP (Interaction to Next Paint — time from input to the next screen update). Good is 200 ms or less.

Step 1 — **measure with real users.** Use RUM (Real User Monitoring — data from real browsers, e.g. the `web-vitals` library). Look at p75 (the value 75% of users beat). Lab tools like Lighthouse are a start, not the truth.

Step 2 — **find the cause.**
1. Load: bundle analyser (which libraries are big), Network panel (waterfalls).
2. Interaction: React DevTools Profiler ("why did this render"), Chrome Performance panel (long tasks over 50 ms), `why-did-you-render` in dev.

Step 3 — **fix with the checklist:**

| Problem | Fix | Typical gain |
|---|---|---|
| Big JS bundle | Code-split routes with `lazy` + `Suspense` ([Q42](#Q42)) | First load JS 1.2 MB → 400 KB |
| Heavy library | Replace or lazy-load (charts, date libs) | Removes 100s of KB |
| Long list | Virtualise (render only visible rows) | 10,000 rows → ~30 DOM rows |
| Too many re-renders | Move state down, split context, `memo` ([Q2](#Q2)) | 45 renders → 1 per key |
| Slow typing over big data | `useTransition` / `useDeferredValue` ([Q13](#Q13)) | Input under 5 ms |
| Slow images | Right size, lazy-load, modern format | Better LCP |
| Duplicate API calls | Query cache with dedupe ([C6](#C6)) | 5 calls → 1 |

How to read the table: the first two rows fix slow load; the rest fix slow interaction. Always fix the biggest measured problem first.

Step 4 — **prove it.** Compare the Profiler and RUM numbers before and after. Add a bundle-size budget in CI so it does not grow back.

**In simple words:** measure, fix the biggest problem, measure again.

**Worked example:** a bank statement page. p75 INP was 450 ms when typing in the filter. The Profiler showed the 8,000-row table re-rendering on each key (~300 ms). Fixes: virtualise the table (30 rows rendered), put the filter in a transition. p75 INP dropped below 200 ms. Load: the page shipped a 300 KB chart library on first load; lazy-loading the chart tab cut first-load JS by that amount.

**Common wrong answers / traps:**
- *"Add `useMemo` everywhere."* Wrong. Without measuring, you add cost and bugs and may miss the real problem, like a big bundle.
- *"Lighthouse score is 95, so we are fine."* Wrong. Lighthouse is one fast lab machine. Real users on low-end phones see other numbers.
- *"Virtual DOM makes React fast enough."* Wrong. React still renders every row you give it. Virtualisation reduces the rows.

> **Say it in the interview (60–90 sec):** "I split it into slow load and slow interaction. I measure real users with the web-vitals library and look at p75 LCP and INP. For load, I check the bundle analyser, code-split routes with `lazy` and `Suspense`, and lazy-load heavy libraries like charts. For interaction, I record the React Profiler and Chrome performance panel, then move state down, split context, virtualise long lists and use transitions for heavy filters — `memo` comes last. I prove the fix with before-and-after numbers and keep a bundle budget in CI so it does not come back."

## Q21. How would you structure a large React application?
`★★★ Must-know` · `Asked ~68/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Concept:** [C6](#C6)

**What the interviewer is testing:** a lead-level view — folders, state layers, shared UI, rules for many teams. Common in Lead and Architect loops.

**Detailed explanation:** A good structure lets 20+ developers work without stepping on each other. Explain it in five layers.

1. **Folders by feature, not by file type.** Do not make one `components/`, one `hooks/`, one `services/` for the whole app. Make `features/payments/`, `features/kyc/`, `features/statements/`. Each feature holds its own components, hooks, API calls and tests. A feature exposes only an `index.js` (its public API). Other features import only from there.
2. **Shared layer.** `shared/ui/` for the design system (buttons, inputs, modals), `shared/lib/` for helpers (formatting ₹, dates). Shared code must not import from features.
3. **State layers.**
   1. Server state → TanStack Query or RTK Query.
   2. URL state → filters, tabs, page number in the URL.
   3. Global client state → small Zustand or Redux Toolkit store (user session, feature flags).
   4. Local state → `useState` in the component.
4. **App shell.** Routing, providers (query client, theme, auth), error boundaries per route, lazy-loaded routes.
5. **Rules that keep it clean.** ESLint import rules (no deep imports into other features), TypeScript, tests per feature, Storybook for shared UI, a bundle-size budget.

```mermaid
flowchart TD
  APP["App shell: router, providers, error boundaries"] --> F1["features/payments"]
  APP --> F2["features/kyc"]
  APP --> F3["features/statements"]
  F1 --> SH["shared/ui and shared/lib"]
  F2 --> SH
  F3 --> SH
  F1 --> API["API layer and query cache"]
  F2 --> API
  F3 --> API
```

*What to notice:* arrows only go down. Features never import each other's internals, and shared code never imports features.

**In simple words:** each feature is a small app with one front door; the shared layer is the common toolbox.

**Worked example:** a net-banking app with 4 squads. Squad A owns `features/payments`, Squad B owns `features/kyc`. A change in KYC cannot break payments, because payments imports only `features/kyc/index.js`. When the app grew past ~15 features, the same boundaries made it easy to split into micro-frontends (see [Next.js and micro-frontends](02-nextjs-rsc-and-microfrontends.md)).

**Common wrong answers / traps:**
- *"Folders by type (`components/`, `containers/`, `reducers/`)."* It works for small apps. In big apps, one feature change touches five folders, and ownership is unclear.
- *"Put everything in Redux."* Wrong. Server data belongs in a query cache, and most UI state should stay local.
- *"Micro-frontends from day one."* Usually wrong. They add deployment and runtime cost. Start with a well-split monolith; split later when teams block each other.

> **Say it in the interview (60–90 sec):** "I organise by feature: `features/payments`, `features/kyc`, each with its own components, hooks, API calls and tests, and one public `index` file. A shared layer holds the design system and helpers, and it never imports features. For state I use layers: server state in TanStack Query, shareable state in the URL, a small Zustand or Redux store for session and flags, and local state for the rest. The app shell has routing, providers, lazy routes and error boundaries. Lint rules enforce the boundaries. At Fuel-ix the shared design system was its own layer used by all features."

## Q22. Server Components vs Client Components — and React Actions vs Next.js Server Actions
`★★☆ Should-know` · `Asked ~55/100 (est.)` · `India: GCC · Mid-product` · `Also: EU · US` · `Trend: rising → HOT 2027`

**Concept:** [C8](#C8) · deep dive in [Next.js and RSC](02-nextjs-rsc-and-microfrontends.md)

**What the interviewer is testing:** that you know where each kind of component runs, what `'use client'` means, and the naming trap between React Actions and Server Actions.

**Detailed explanation:** React 19 made Server Components stable. You use them through a framework such as Next.js App Router.
1. A **Server Component** runs only on the server. It can read the database or secrets directly. Its code is never sent to the browser. It cannot use state, effects or browser events.
2. A **Client Component** is marked with `'use client'` at the top of the file. It is rendered on the server for the first HTML and then runs in the browser too. It can use `useState`, effects and `onClick`.
3. `'use client'` marks a *boundary*. That file and everything it imports become client code. So put it as low in the tree as you can (a button, not the whole page).

Now the naming trap:
1. A **React Action** is any async function used in a transition or as a `<form action>`. It can run fully in the browser and call a normal API.
2. A **Server Action** (Server Function) is a function marked `'use server'`. The framework turns it into a hidden HTTP endpoint. The client calls it like a function.
3. So every Server Action can be used as an Action, but not every Action is a Server Action.

**In simple words:** Server Components decide *where rendering runs*; Server Actions decide *where a mutation runs*.

**Worked example:** a statements page. The `StatementTable` is a Server Component: it queries Postgres and sends HTML, and 0 KB of table code goes to the browser. The `DownloadButton` is a Client Component because it needs `onClick`. The "Update email" form calls a Server Action `updateEmail(formData)`. That action must check the session and validate input, because it is a public endpoint.

**Common wrong answers / traps:**
- *"Server Components are the same as SSR."* Wrong. SSR renders client components to HTML and then hydrates them. Server Components never hydrate and never send their code.
- *"Server Actions are safe because they are not a visible API."* Wrong. Anyone can call that endpoint. Always check auth and validate input (zod) inside it.
- *"Put `'use client'` at the top of the layout to be safe."* Wrong. It turns the whole tree into client code and loses the bundle savings.

> **Say it in the interview (60–90 sec):** "Server Components run only on the server, can read data directly and send no JavaScript; Client Components, marked with `'use client'`, also run in the browser and can use state and events. I keep `'use client'` low in the tree, like on a button, so most of the page stays server-only. A common trap: a React Action is any async function in a transition or form action, while a Server Action is marked `'use server'` and becomes an HTTP endpoint. Because it is a real endpoint, I always check the session and validate input with zod inside it."

## Q23. How do you build a complex form — validation, async checks and accessibility?
`★★☆ Should-know` · `Asked ~55/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU`

**Concept:** [C5](#C5) · coding version in [Q39](#Q39)

**What the interviewer is testing:** that you know the standard stack (React Hook Form + zod), when validation runs, async checks, and accessible errors.

**Detailed explanation:** A real form, like bank KYC, has many fields, rules between fields, server checks and error messages. A good setup has five parts.
1. **Form state:** React Hook Form. It keeps inputs uncontrolled (values in the DOM), so typing does not re-render the whole form.
2. **Schema:** zod. One schema describes every rule: PAN format, age ≥ 18, "confirm email must match". The same schema can run on the server, so rules never drift.
3. **When to validate:** on blur (when the user leaves a field) and on submit. Validating on every key feels noisy for most fields.
4. **Async checks:** "Is this username free?" Debounce the call (~300 ms) and abort old ones. Always re-check on the server at submit.
5. **Accessibility:** each input has a `<label>`. Errors are linked with `aria-describedby` and marked `aria-invalid`. On a failed submit, move focus to the first wrong field.

**In simple words:** React Hook Form holds the values, zod holds the rules, and ARIA tells screen readers about errors.

**Worked example:**

```jsx
const schema = z.object({
  pan: z.string().regex(/^[A-Z]{5}[0-9]{4}[A-Z]$/, 'Enter a valid PAN'),
  age: z.coerce.number().min(18, 'You must be 18 or older'),
});

function KycForm({ onSave }) {
  const { register, handleSubmit, formState: { errors } } =
    useForm({ resolver: zodResolver(schema), mode: 'onBlur' });
  return (
    <form onSubmit={handleSubmit(onSave)} noValidate>
      <label htmlFor="pan">PAN</label>
      <input id="pan" {...register('pan')} aria-invalid={!!errors.pan}
        aria-describedby="pan-err" />
      <p id="pan-err" role="alert">{errors.pan?.message}</p>
      <button>Submit</button>
    </form>
  );
}
```

**What this code does, line by line:**
1. The zod schema says PAN is 5 letters, 4 digits, 1 letter; age is a number of at least 18.
2. `useForm` connects the schema through `zodResolver` and validates on blur.
3. `register('pan')` wires the input without making it controlled.
4. `handleSubmit` validates everything, and calls `onSave` only if valid.
5. The label is linked by `htmlFor`, so clicking it focuses the input and screen readers read it.
6. `aria-invalid` and `aria-describedby` tell assistive tech the field is wrong and where the message is.
7. `role="alert"` makes the screen reader announce the error.

**Common wrong answers / traps:**
- *"Client validation is enough."* Wrong. Anyone can skip the browser. The server must validate again with the same schema.
- *"Show errors with red colour only."* Wrong. Colour-blind and screen-reader users miss it. Use text and ARIA.
- *"Controlled inputs for all 50 fields."* It works but re-renders on each key. React Hook Form avoids that.

> **Say it in the interview (60–90 sec):** "For a big form like KYC I use React Hook Form, which keeps inputs uncontrolled so typing does not re-render everything, and a zod schema for all rules, which I reuse on the server. I validate on blur and on submit, debounce async checks like 'is this username free', and the server always re-checks. For accessibility every input has a label, errors are linked with `aria-describedby` and `aria-invalid`, and focus moves to the first error on submit."

## Q24. How do you test React components? (React Testing Library)
`★★☆ Should-know` · `Asked ~55/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU · US`

**Concept:** [C4](#C4), [C6](#C6)

**What the interviewer is testing:** that you test behaviour (what the user sees) not internals, know the query priority, and handle async and API mocks.

**Detailed explanation:** React Testing Library (RTL) renders a component into a fake DOM (jsdom) and lets you interact with it like a user. The main rule: test what the user sees and does, not state or function names. Then you can refactor without breaking tests.
1. **Find elements the way a user does.** Best: `getByRole('button', { name: 'Pay' })`. Then `getByLabelText`, then `getByText`. Use `getByTestId` only as a last choice. Role queries also check accessibility at no extra cost.
2. **Act like a user.** Use `@testing-library/user-event`: `await user.type(input, 'ABCDE1234F')`, `await user.click(button)`.
3. **Wait for async UI.** `await screen.findByText('Saved')` waits until it appears. Use `queryBy…` to check that something is *not* there.
4. **Mock the network, not the component.** Mock Service Worker (MSW) answers `fetch` calls in tests. Your real fetching code runs.
5. **Test pyramid.** Many unit and component tests (Jest or Vitest + RTL), fewer end-to-end tests (Playwright) for key flows like login and payment.

**In simple words:** if the user cannot see it or click it, your test should not touch it.

**Worked example:**

```jsx
test('shows error for invalid PAN', async () => {
  const user = userEvent.setup();
  render(<KycForm onSave={vi.fn()} />);
  await user.type(screen.getByLabelText('PAN'), 'abc');
  await user.tab();                                   // blur triggers validation
  expect(await screen.findByRole('alert')).toHaveTextContent('Enter a valid PAN');
});
```

**What this code does, line by line:**
1. `userEvent.setup()` creates a user who types and clicks like a real person.
2. `render` mounts the form in jsdom with a mock `onSave`.
3. The test finds the input by its label, the same way a screen-reader user does.
4. It types an invalid PAN, then presses Tab to leave the field.
5. `findByRole('alert')` waits for the error to appear, then checks its text.

**Common wrong answers / traps:**
- *"Test that `setState` was called."* Wrong. That tests internals. A refactor to `useReducer` breaks the test though the app works.
- *"Use `getByTestId` everywhere."* It works, but you lose the free accessibility check of role and label queries.
- *"Use `waitFor` with fixed sleeps."* Wrong. Use `findBy…` or `waitFor` on a condition; fixed sleeps make tests slow and flaky.

> **Say it in the interview (60–90 sec):** "I use React Testing Library with Vitest or Jest and test behaviour, not internals. I find elements by role and label, like a real user or screen reader, act with `user-event`, and wait for async UI with `findBy`. I mock the network with MSW, so my real data code runs. Key journeys like login and payment get a few Playwright end-to-end tests. This way a refactor does not break tests, and role queries catch accessibility problems."

## Q25. How do you type React components with TypeScript?
`★★☆ Should-know` · `Asked ~58/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU · US`

**Concept:** [C3](#C3), [C5](#C5)

**What the interviewer is testing:** props types, typing hooks and reducers, generic components, and event types.

**Detailed explanation:** TypeScript checks your types before the code runs. In React you type five things.
1. **Props:** a `type` with each prop. Optional props use `?`. `children` is `React.ReactNode`.
2. **State:** usually inferred (`useState(0)` is a number). Give a type when the start value is empty: `useState<User | null>(null)`.
3. **Reducers:** a union of action types (a type that can be one of several shapes). TypeScript then checks every `case` and the payload.
4. **Events:** `React.ChangeEvent<HTMLInputElement>`, `React.FormEvent<HTMLFormElement>`.
5. **Generic components:** a component that works for any row type, like a table. The type of `rows` decides the type of `renderRow`.

**In simple words:** types are a contract; the compiler checks every caller keeps it.

**Worked example:**

```tsx
type Action = { type: 'next' } | { type: 'fail'; message: string };

type ListProps<T> = {
  rows: T[];
  getKey: (row: T) => string;
  renderRow: (row: T) => React.ReactNode;
};

function List<T>({ rows, getKey, renderRow }: ListProps<T>) {
  return <ul>{rows.map((r) => <li key={getKey(r)}>{renderRow(r)}</li>)}</ul>;
}

// <List rows={payees} getKey={(p) => p.id} renderRow={(p) => p.name} />
```

**What this code does, line by line:**
1. `Action` is a union: `fail` must carry a `message`; `next` must not need one.
2. `ListProps<T>` uses a type parameter `T` (a placeholder for "the row type").
3. `getKey` and `renderRow` receive a `T`, so they know the row's fields.
4. `List<T>` is a generic component; TypeScript fills `T` from `rows`.
5. In the usage line, `p` is typed as a payee automatically, so `p.nmae` is a compile error.

**Common wrong answers / traps:**
- *"Use `React.FC` for every component."* Not needed. A plain function with typed props is simpler and is the common style now.
- *"Use `any` for events."* Wrong. You lose checks on `e.target.value`. Use the React event types.
- *"Types replace runtime validation."* Wrong. Types vanish at runtime. API data still needs zod (or similar) checks.

> **Say it in the interview (60–90 sec):** "I type props with a plain `type`, with `children` as `ReactNode`, and let TypeScript infer state unless the start is empty, like `useState<User | null>(null)`. Reducer actions are a union type, so every case and payload is checked. For reusable parts like a table I write generic components, so `renderRow` knows the row type. I use React's event types, not `any`. And because types disappear at runtime, I validate API data with zod."

## Q26. What is a portal, and when do you use one?
`★★☆ Should-know` · `Asked ~40/100 (est.)` · `India: Service · Mid-product` · `Also: EU`

**Concept:** [C1](#C1)

**What the interviewer is testing:** that you know a portal moves DOM position but not React position.

**Detailed explanation:** `createPortal(children, domNode)` renders children into a different DOM node, usually one at the end of `<body>`. It is used for modals, toasts, tooltips and dropdowns.
1. **Why:** a modal inside a card can be cut off by the card's `overflow: hidden` or trapped under another element's `z-index` (stacking order). Rendering it at `<body>` level avoids both.
2. **What stays the same:** in the React tree, the portal is still a child of the component that rendered it. So it still reads that parent's context, and its events bubble up to React parents — even though in the DOM it lives elsewhere.
3. **What you must add for a modal:** focus moves into it, Tab is trapped inside, Esc closes it, focus returns to the opener on close, and `role="dialog"` with `aria-modal="true"`. The native `<dialog>` element gives much of this at no extra cost.

**In simple words:** a portal changes where the box is drawn, not who its parent is.

**Worked example:**

```jsx
function ConfirmPayment({ open, onClose, children }) {
  if (!open) return null;
  return createPortal(
    <div role="dialog" aria-modal="true" className="modal">
      {children}
      <button onClick={onClose}>Close</button>
    </div>,
    document.body
  );
}
```

**What this code does, line by line:** 1. Return nothing when closed. 2. `createPortal` draws the dialog as a child of `document.body`. 3. `role` and `aria-modal` tell screen readers it is a modal. 4. A click on Close calls the parent's handler; the click also bubbles to React parents of `ConfirmPayment`.

**Common wrong answers / traps:**
- *"A portal breaks context."* Wrong. Context follows the React tree, not the DOM tree.
- *"Events inside the portal do not reach the parent."* Wrong. React events bubble through the React tree. A parent `onClick` will fire, which can surprise you; stop it if needed.

> **Say it in the interview (60–90 sec):** "A portal renders children into another DOM node, usually `document.body`, so modals and tooltips escape `overflow: hidden` and `z-index` traps. In the React tree it is still a child of its parent, so context works and events bubble to React parents. For a modal I also add focus trap, Esc to close, focus return and `role="dialog"`, or I use the native `dialog` element."

## Q27. What accessibility basics do you follow in React?
`★★☆ Should-know` · `Asked ~45/100 (est.)` · `India: GCC · Mid-product` · `Also: EU · US`

**Concept:** [C5](#C5)

**What the interviewer is testing:** practical habits, not law names. GCCs for EU/US banks ask this because accessibility is a legal need there.

**Detailed explanation:** Accessibility (a11y) means people using screen readers, keyboards or zoom can use the app. Follow WCAG 2.2 AA (Web Content Accessibility Guidelines, the common standard). The React-specific habits:
1. **Use real elements.** `<button>` not `<div onClick>`. A button gets keyboard focus, Enter/Space and a role at no extra cost.
2. **Label every input.** `<label htmlFor>` or `aria-label`. Placeholder text is not a label.
3. **Announce changes.** Errors and toasts use `role="alert"` or an `aria-live` region.
4. **Manage focus.** After a route change, a modal open or a form error, move focus to the right place with a ref.
5. **Keyboard everything.** Every action works with Tab, Enter, Space, Esc; focus is visible.
6. **Unique ids.** Use `useId` ([Q28](#Q28)) to link labels and errors in reusable components.
7. **Check it.** `eslint-plugin-jsx-a11y` in lint, axe in tests, and a quick screen-reader pass (NVDA or VoiceOver).

**In simple words:** if you can use it with only a keyboard and a screen reader, you are mostly fine.

**Worked example:** a "Pay" control written as `<div onClick>` cannot be reached with Tab. A keyboard user cannot pay at all. Changing it to `<button>` fixes focus, Enter and the screen-reader role in one line.

**Common wrong answers / traps:**
- *"Add ARIA everywhere."* Wrong. Wrong ARIA is worse than none. Use native elements first; ARIA only fills gaps.
- *"Accessibility is a final QA step."* Wrong. Fixing it late is costly. Put lint and axe checks in CI from day one.

> **Say it in the interview (60–90 sec):** "I start with native elements — real buttons, labels for every input — so keyboard and screen readers work at no extra cost. I announce errors with `role='alert'`, manage focus after modals and route changes, and use `useId` to link labels and errors. Every action must work by keyboard. I enforce it with `jsx-a11y` lint and axe tests in CI, plus a quick screen-reader check, aiming for WCAG 2.2 AA."

## Q28. What is useId and why not Math.random() for ids?
`★☆☆ Good-to-know` · `Asked ~25/100 (est.)` · `India: Mid-product` · `Also: EU`

**Concept:** [C1](#C1)

**What the interviewer is testing:** that you know about server/client id mismatch.

**Detailed explanation:** `useId()` returns a unique id string that is the same on the server and in the browser.
1. A reusable input needs an id to link `<label htmlFor>` and `aria-describedby`.
2. If you use `Math.random()`, the server HTML gets one id and the browser gets another. Hydration (the browser attaching React to server HTML) then sees a mismatch and warns.
3. A global counter also breaks, because the server and the browser may render components in a different order.
4. `useId` builds the id from the component's position in the tree, so both sides agree.

**In simple words:** `useId` gives the same id on both sides because it is based on tree position, not luck.

**Worked example:**

```jsx
function AmountField() {
  const id = useId();
  return <><label htmlFor={id}>Amount (₹)</label><input id={id} /></>;
}
```

Two `AmountField`s on one page get two different ids, and server and browser agree on both.

**Common wrong answers / traps:**
- *"Use `useId` for list keys."* Wrong. Keys must come from data; `useId` is for accessibility ids.
- *"`Math.random()` is fine in client-only apps."* It works there, but it changes on every render unless stored, so labels can unlink.

> **Say it in the interview (60–90 sec):** "`useId` gives a stable unique id that matches on server and client, because it is based on the component's position in the tree. I use it to link labels and error messages in reusable inputs. `Math.random()` would give different ids on the server and the browser and cause a hydration mismatch. I never use `useId` for list keys; keys come from data."

# Part C — React interview coding and output questions

> These are the "write it live" and "what does this print?" questions from Indian service, mid-size product and GCC React rounds. Each one follows the same order: problem → what is tested → picture → approach → solution → line by line → dry run → edge cases → traps → Say it. Bigger UI builds (typeahead, infinite scroll, modal, star rating, streaming chat) live in [React machine-coding drills](../staff-architect-forge/03-month2-lld-react-python-db/03-react-ui-coding-drills.md).

## Q29. Predict the output: setState called three times in one click
`★★★ Must-know` · `Asked ~68/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU`

**Problem:** The count starts at 0. The user clicks once. What is logged, and what does the button show?

```jsx
function Counter() {
  const [count, setCount] = useState(0);
  function handleClick() {
    setCount(count + 1);
    setCount(count + 1);
    setCount(count + 1);
    console.log('in handler', count);
  }
  console.log('render', count);
  return <button onClick={handleClick}>{count}</button>;
}
```

**What is tested:** batching (React groups updates into one render), state as a snapshot, and the updater form.

**Visual idea:** the update queue. Each `setCount` adds a note to a queue. React reads the queue once, after the handler ends.

```mermaid
flowchart LR
  A["Click"] --> B["3 notes in queue: set 1, set 1, set 1"]
  B --> C["Handler logs count 0"]
  C --> D["One batched render"]
  D --> E["count is 1"]
```

**Approach in plain English:**
1. Inside this render, `count` is a constant 0. Setting state does not change it.
2. So all three calls say "set to 0 + 1".
3. React does not render after each call. It waits for the handler to finish.
4. Then it renders once and applies the queue: 1, then 1, then 1.

**Solution (the output):**
- Mount: `render 0`
- Click: `in handler 0`, then `render 1`
- Button shows **1**, after **one** re-render.

**Line-by-line explanation:**
1. `useState(0)` — on mount `count` is 0, so the first log is `render 0`.
2. First `setCount(count + 1)` queues "replace with 1". `count` is still 0.
3. Second and third calls also queue "replace with 1", because they read the same 0.
4. `console.log('in handler', count)` prints 0. State changes are not visible until the next render.
5. The handler ends. React batches the three updates into one render.
6. The new render reads the final value 1 and logs `render 1`.

**Dry run:**

| Step | Queue | `count` in this render | Log |
|---|---|---|---|
| Mount | — | 0 | render 0 |
| Call 1 | [→1] | 0 | — |
| Call 2 | [→1, →1] | 0 | — |
| Call 3 | [→1, →1, →1] | 0 | in handler 0 |
| Re-render | applied → 1 | 1 | render 1 |

How to read it: the middle column never changes during the click. Only the re-render sees the new value.

**Variants interviewers ask next:**
1. `setCount((c) => c + 1)` three times → shows **3**. Each updater receives the result of the previous one.
2. `setCount(count + 1); setCount((c) => c + 1);` → shows **2**. The first replaces with 1; the updater adds 1.
3. Same three calls inside `setTimeout` → still **one** render, showing 1. Since React 18, batching also works in timeouts, promises and native events. React 17 rendered once per call there.
4. You really need a render between two updates → `flushSync(() => setCount(…))` from `react-dom`. Use it rarely, for example before measuring the DOM.

**Edge cases and complexity:** one render per event no matter how many setters (O(1) renders). If the new value equals the old one (`Object.is`), React may skip the re-render.

**Follow-ups and traps:**
- *"Log `count` right after `setCount` to see the new value."* Wrong. You see the snapshot. Compute the next value in a variable, or read it in the next render.
- *"Three setState calls mean three renders."* Wrong since React 18. Automatic batching merges them.

> **Say it (30 sec):** "It logs 'in handler 0' and then 'render 1', and the button shows 1. `count` is a snapshot, so all three calls set 0 + 1, and React 18 batches them into one render. With the updater form `c => c + 1` it shows 3. Batching also applies in timeouts and promises now, and `flushSync` is the rare way to force it."

## Q30. Predict the output: effect order in parent and child
`★★☆ Should-know` · `Asked ~45/100 (est.)` · `India: GCC · Mid-product` · `Also: EU · US`

**Problem:** What is the console order on mount? (No StrictMode.)

```jsx
function Child() {
  console.log('child render');
  useLayoutEffect(() => console.log('child layout'));
  useEffect(() => console.log('child effect'));
  return <p>child</p>;
}
function Parent() {
  console.log('parent render');
  useLayoutEffect(() => console.log('parent layout'));
  useEffect(() => console.log('parent effect'));
  return <Child />;
}
```

**What is tested:** render goes top-down; effects go bottom-up; layout effects run before paint.

**Visual idea:**

```mermaid
flowchart LR
  A["parent render"] --> B["child render"]
  B --> C["child layout"]
  C --> D["parent layout"]
  D --> E["paint"]
  E --> F["child effect"]
  F --> G["parent effect"]
```

**Approach in plain English:**
1. React must call `Parent` first to learn that `Child` exists. So render is top-down.
2. After the DOM is updated, React finishes children before parents. So effects are bottom-up.
3. Layout effects come before paint; normal effects come after paint.

**Solution (the output):**
```text
parent render
child render
child layout
parent layout
child effect
parent effect
```

**Line-by-line explanation:**
1. `parent render` — React calls `Parent` first.
2. `child render` — `Parent` returned `<Child />`, so React calls `Child`.
3. React commits the DOM for both.
4. `child layout` then `parent layout` — layout effects run bottom-up, before paint.
5. The browser paints.
6. `child effect` then `parent effect` — passive effects also run bottom-up, after paint.

**Dry run — the same tree on a re-render** (both effects have no deps, so they re-run):

| Step | Log | Phase |
|---|---|---|
| 1 | parent render, child render | Render |
| 2 | child layout cleanup, parent layout cleanup | Commit, before paint |
| 3 | child layout, parent layout | Commit, before paint |
| 4 | child effect cleanup, parent effect cleanup | After paint |
| 5 | child effect, parent effect | After paint |

How to read it: on an update, all old cleanups of a kind run before any new effect of that kind. So two subscriptions never overlap.

**Edge cases:**
1. With StrictMode in development, renders run twice and every effect runs, cleans up, and runs again on mount. The logs look doubled; production is not.
2. On unmount, the exact cleanup order between parent and child is an internal detail. Do not write code that depends on it.

**Follow-ups and traps:**
- *"Parent effect runs first because the parent rendered first."* Wrong. Render order and effect order are different; effects are bottom-up.
- *"`useLayoutEffect` runs before the DOM update."* Wrong. It runs after the DOM update but before paint, so it can measure the new DOM.

> **Say it (30 sec):** "Render is top-down, so parent render then child render. After commit, effects run bottom-up: child layout, parent layout, then paint, then child effect, parent effect. On updates all cleanups run before new effects. In StrictMode dev you see doubles, which is React checking cleanups."

## Q31. Spot the bug: useMemo with a missing dependency
`★★☆ Should-know` · `Asked ~42/100 (est.)` · `India: Service · Mid-product` · `Also: EU`

**Problem:** The user changes "Minimum amount" from ₹1,000 to ₹5,000. The list does not change. Why?

```jsx
function BigTxns({ txns }) {
  const [min, setMin] = useState(1000);
  const visible = useMemo(
    () => txns.filter((t) => t.amount >= min),
    [txns]                                   // bug
  );
  return <>
    <input type="number" value={min} onChange={(e) => setMin(+e.target.value)} />
    <TxnList rows={visible} />
  </>;
}
```

**What is tested:** how `useMemo` decides to recompute, and stale values.

**Visual idea:** `useMemo` keeps a box with the last result and the deps it was made with. It opens the box again only if a dep changed.

| Render | `txns` | `min` | Deps `[txns]` changed? | `visible` uses min |
|---|---|---|---|---|
| 1 | list A | 1000 | first run | 1000 |
| 2 | list A | 5000 | no | **1000 (stale)** |

How to read it: `min` changed, but `min` is not in the deps, so React reuses the old result.

**Approach in plain English:** every value the calculation reads must be in the deps. Here that is `txns` and `min`.

**Solution:**

```jsx
const visible = useMemo(
  () => txns.filter((t) => t.amount >= min),
  [txns, min]
);
```

**Line-by-line explanation:**
1. The function reads two outside values: `txns` and `min`.
2. The fixed deps list both, so a change in either recomputes the list.
3. When only an unrelated state changes, both deps are equal, so the cached list is reused.

**Dry run after the fix:** render 2 → `min` changed 1000 → 5000 → recompute → only transactions ≥ ₹5,000 show.

**Edge cases and complexity:** filtering is O(n). For 20,000 rows that is a few ms, which is why `useMemo` is worth it here. If `txns` is a new array every parent render (for example `data.filter(...)` in the parent), the memo never hits — memoise it upstream too.

**Follow-ups and traps:**
- *"How do you catch this early?"* The `exhaustive-deps` ESLint rule flags it. Keep it as an error in CI.
- *"Put an object literal in deps."* Wrong. `[{ min }]` is new every render, so the memo always recomputes.
- *"With React Compiler, does this bug go away?"* Yes for code the Compiler handles, because it works out deps itself. That is one reason teams adopt it.

> **Say it (30 sec):** "`useMemo` only recomputes when a listed dependency changes. The filter reads `min`, but deps only list `txns`, so changing the minimum reuses the old list — a stale value. Fix: `[txns, min]`. The exhaustive-deps lint catches this, and the React Compiler removes the problem by computing deps itself."

## Q32. Write useDebounce
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU`

**Problem:** Write `useDebounce(value, delay)`. It returns `value` only after it has stopped changing for `delay` ms. Use it so a search box calls the API once, after the user stops typing.

**What is tested:** effects with cleanup, timers, and dependency arrays.

**Visual idea:**

```mermaid
sequenceDiagram
  participant U as User
  participant H as useDebounce
  participant T as Timer
  U->>H: 1. value u at 0 ms
  H->>T: 2. start 300 ms timer
  U->>H: 3. value up at 100 ms
  H->>T: 4. cleanup clears timer, start new one
  U->>H: 5. value upi at 200 ms
  H->>T: 6. clear and restart
  T-->>H: 7. fires at 500 ms, debounced is upi
```

**Approach in plain English:**
1. Keep the debounced value in state.
2. Every time `value` changes, start a timer that will copy `value` into state.
3. If `value` changes again before the timer fires, the effect's cleanup cancels the old timer.
4. So only the last value, after a quiet gap, gets through.

**Solution:**

```jsx
function useDebounce(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

function PayeeSearch() {
  const [q, setQ] = useState('');
  const dq = useDebounce(q, 300);
  const { data } = useFetch(dq ? `/api/payees?q=${encodeURIComponent(dq)}` : null);
  return <input value={q} onChange={(e) => setQ(e.target.value)} />;
}
```

**Line-by-line explanation:**
1. `useState(value)` — the first debounced value is the starting value, so nothing is empty on mount.
2. The effect runs after each render where `value` or `delay` changed.
3. `setTimeout` schedules the copy after `delay` ms.
4. The cleanup `clearTimeout(id)` runs before the next effect run, so the old timer dies.
5. It also runs on unmount, so no state update happens after the component is gone.
6. The hook returns the debounced value; the input itself still uses `q`, so typing stays instant.
7. `PayeeSearch` fetches with `dq`, so the API sees one call per pause (`useFetch` is [Q34](#Q34)).

**Dry run:** typing "upi", one key every 100 ms, delay 300 ms.

| Time | `value` | Timer action | `debounced` |
|---|---|---|---|
| 0 ms | "u" | start (fires at 300) | "" |
| 100 ms | "up" | clear, start (fires at 400) | "" |
| 200 ms | "upi" | clear, start (fires at 500) | "" |
| 500 ms | "upi" | fires | "upi" |

How to read it: three keys, three timers started, two cancelled, one API call.

**Edge cases and complexity:** O(1) work per change. `delay` change restarts the timer. Debounce does not stop races — if a slow response arrives after a new one, you still need abort ([Q34](#Q34)). For a *function* debounce (not a value), keep the timer in a ref.

**Follow-ups and traps:**
- *"Why not `lodash.debounce(fn)` inside the component?"* Each render creates a new debounced function, so the timer resets and never fires correctly. Wrap it in `useMemo`/`useRef`, or debounce the value as above.
- *"Debounce or throttle?"* Debounce waits for a pause (search). Throttle runs at most once per interval (scroll, resize).
- *"Can `useDeferredValue` replace this?"* No for API calls. It defers rendering, not network requests, and has no fixed delay.

> **Say it (30 sec):** "I keep the debounced value in state and, in an effect on `[value, delay]`, start a timeout that copies the value. The cleanup clears the timeout, so each new keystroke cancels the old one and only the value after a 300 ms pause gets through. Typing 'upi' then makes one API call instead of three. I still abort old requests, because debounce does not stop races."

## Q33. Write usePrevious
`★★☆ Should-know` · `Asked ~45/100 (est.)` · `India: Service · Mid-product` · `Also: EU`

**Problem:** Write `usePrevious(value)` that returns the value from the previous render. Use it to show "Price went up ▲" on a stock tile.

**What is tested:** the timing of refs and effects (a ref changes without a re-render; the effect runs after render).

**Visual idea:** render N reads the ref (still holding N-1's value), then the effect writes N's value into it for next time.

```mermaid
flowchart LR
  A["Render N reads ref"] --> B["returns value of N minus 1"]
  B --> C["Commit and paint"]
  C --> D["Effect writes value N into ref"]
  D --> E["Render N plus 1 reads value N"]
```

**Approach in plain English:**
1. Keep a ref, because updating it must not cause a render.
2. During render, return what the ref holds — that is last render's value.
3. After render, in an effect, save the current value into the ref.

**Solution:**

```jsx
function usePrevious(value) {
  const ref = useRef(undefined);
  useEffect(() => {
    ref.current = value;                 // runs after this render
  });
  return ref.current;                    // still the previous value
}

// Rules-friendly version: previous DIFFERENT value, using state
function usePreviousDistinct(value) {
  const [current, setCurrent] = useState(value);
  const [previous, setPrevious] = useState(undefined);
  if (value !== current) {
    setPrevious(current);
    setCurrent(value);
  }
  return previous;
}
```

**Line-by-line explanation:**
1. `useRef(undefined)` — on the first render there is no previous value.
2. The effect has no deps, so it runs after every render and saves that render's value.
3. `return ref.current` runs during render, before the effect, so it gives the old value.
4. The second version stores the last two values in state.
5. If the value changed, it records the old one and the new one during render. React allows this "set state during render" pattern for the same component; it re-renders at once, before paint.
6. It returns the previous *different* value, and it does not read a ref during render.

**Dry run** (price ticks: 100, 105, 105 because of an unrelated re-render):

| Render | `value` | `usePrevious` returns | `usePreviousDistinct` returns |
|---|---|---|---|
| 1 | 100 | undefined | undefined |
| 2 | 105 | 100 | 100 |
| 3 | 105 | 105 | 100 |

How to read it: the ref version returns "last render's value", so an unrelated re-render makes it equal to the current value. The state version returns "last different value", which is usually what a ▲/▼ arrow needs.

**Edge cases and complexity:** O(1). Comparing objects uses identity, so a new object with the same data counts as a change.

**Follow-ups and traps:**
- *"Reading a ref during render is not allowed, right?"* The React docs advise against it, because React does not track refs and the React Compiler expects pure renders. The classic ref version is still what most interviewers expect; mention the state version as the rules-safe option.
- *"Why not save the value with `[value]` deps?"* It changes the meaning only slightly; the bigger issue is the render-3 case above. Say which meaning you need.

> **Say it (30 sec):** "I keep a ref, return `ref.current` during render — which still holds last render's value — and update it in an effect after render. Because refs do not trigger renders, this costs nothing. The React docs prefer not reading refs in render, so for 'previous different value' I store current and previous in state and update them during render when the value changes."

## Q34. Write useFetch with AbortController
`★★★ Must-know` · `Asked ~66/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Problem:** Write `useFetch(url)` returning `{ data, error, loading }`. It must not show results from an old URL, and must not update state after unmount.

**What is tested:** effect cleanup, race conditions, error handling, and a clean return shape.

**Visual idea:**

```mermaid
sequenceDiagram
  participant C as Component
  participant H as useFetch
  participant API as API
  C->>H: 1. url is accounts page 1
  H->>API: 2. fetch with signal A
  C->>H: 3. url changes to page 2
  H->>API: 4. cleanup aborts A, fetch with signal B
  API-->>H: 5. B returns 200
  H-->>C: 6. data for page 2, loading false
```

**Approach in plain English:**
1. Keep `{ data, error, loading }` in one state object, so they change together.
2. In an effect on `[url]`, create an `AbortController` and start the fetch with its signal.
3. On success or failure, set state once.
4. In the cleanup, abort. React runs the cleanup when `url` changes and on unmount.
5. Ignore `AbortError`, because we caused it on purpose.

**Solution:**

```jsx
function useFetch(url) {
  const [state, setState] = useState({ data: null, error: null, loading: !!url });
  useEffect(() => {
    if (!url) return;
    const ctrl = new AbortController();
    setState((s) => ({ ...s, loading: true, error: null }));
    fetch(url, { signal: ctrl.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => setState({ data, error: null, loading: false }))
      .catch((error) => {
        if (error.name === 'AbortError') return;
        setState({ data: null, error, loading: false });
      });
    return () => ctrl.abort();
  }, [url]);
  return state;
}
```

**Line-by-line explanation:**
1. One state object; `loading` starts true only if there is a URL.
2. A `null` URL means "do not fetch yet" (for example before the user types).
3. A new controller per request, so each request can be cancelled alone.
4. Set `loading: true` and clear the old error; keep old `data` so the screen does not flash empty.
5. `fetch` does not reject on 404 or 500, so check `res.ok` and throw.
6. Success sets data and clears loading in one update.
7. An aborted request rejects with `AbortError`; return quietly.
8. Real errors go into state for the UI.
9. The cleanup aborts the request when `url` changes or the component unmounts.

**Dry run:** page 1 (slow, 900 ms) then page 2 (fast, 150 ms) clicked 100 ms later.

| Time | Event | State |
|---|---|---|
| 0 ms | fetch page 1 (signal A) | loading true |
| 100 ms | url → page 2; cleanup aborts A; fetch B | loading true |
| 100 ms | A rejects with AbortError → ignored | loading true |
| 250 ms | B returns | data page 2, loading false |
| 900 ms | (A would have returned — it was aborted) | unchanged |

How to read it: without the cleanup, page 1 would overwrite page 2 at 900 ms.

**Edge cases and complexity:** URL with user input → `encodeURIComponent`. Non-JSON error bodies → `res.json()` throws and goes to `catch`. StrictMode dev mounts twice → the first request is aborted, which is correct. No caching: two components with the same URL fetch twice.

**Follow-ups and traps:**
- *"Would you use this in production?"* For small apps, yes. For bigger apps, TanStack Query adds cache, dedupe, retry and refetch on focus.
- *"Why not `async` directly as the effect function?"* An async function returns a promise, but an effect must return a cleanup function or nothing. Define an inner async function, or use `.then` as above.
- *"Is an `ignore` flag enough?"* It prevents the stale update, but the request still runs. Abort also saves bandwidth and server work.
- The full typeahead with keyboard and loading states is in [React machine-coding drills](../staff-architect-forge/03-month2-lld-react-python-db/03-react-ui-coding-drills.md).

> **Say it (30 sec):** "I keep data, error and loading in one state, and in an effect on `[url]` I create an `AbortController`, fetch with its signal, check `res.ok`, and set state once. The cleanup aborts, so a slow old response can never overwrite a newer one, and nothing updates after unmount. I ignore `AbortError`. In a real app I would use TanStack Query for caching and dedupe."

## Q35. Write useLocalStorage
`★★☆ Should-know` · `Asked ~45/100 (est.)` · `India: Service · Mid-product` · `Also: Dubai`

**Problem:** Write `useLocalStorage(key, initial)` that works like `useState` but keeps the value in `localStorage`. Use it to remember a user's "preferred language" in a translation app.

**What is tested:** lazy initial state, JSON parsing safety, effects for writing, server-side rendering awareness, and cross-tab sync.

**Visual idea:**

```mermaid
flowchart LR
  A["First render"] --> B["Read localStorage once"]
  B --> C["State value"]
  C --> D["Effect writes JSON on change"]
  E["Other tab changes key"] --> F["storage event"]
  F --> C
```

**Approach in plain English:**
1. Read storage only once, using a lazy initial state (a function passed to `useState`).
2. Parse safely; bad JSON or blocked storage falls back to `initial`.
3. Write to storage in an effect whenever the value changes.
4. Listen for the `storage` event, which fires when *another tab* changes the key.

**Solution:**

```jsx
function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() => {
    if (typeof window === 'undefined') return initial;     // server render
    try {
      const raw = window.localStorage.getItem(key);
      return raw !== null ? JSON.parse(raw) : initial;
    } catch {
      return initial;                                      // bad JSON or blocked
    }
  });
  useEffect(() => {
    try { window.localStorage.setItem(key, JSON.stringify(value)); } catch {}
  }, [key, value]);
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === key && e.newValue !== null) setValue(JSON.parse(e.newValue));
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [key]);
  return [value, setValue];
}
```

**Line-by-line explanation:**
1. The function passed to `useState` runs only on the first render, so storage is read once.
2. On the server there is no `window`, so use `initial`.
3. Read the raw string; `null` means "never saved".
4. `JSON.parse` can throw on bad data; storage can throw in some private modes. Both fall back.
5. The first effect saves the value as JSON whenever `value` or `key` changes.
6. Writing can throw when storage is full (about 5 MB per site in most browsers); we ignore it so the UI keeps working.
7. The second effect listens to `storage` events from other tabs and updates state.
8. It cleans up the listener on unmount or key change.
9. Return the same tuple shape as `useState`, so callers already know how to use it.

**Dry run:** user picks Hindi in tab 1; tab 2 is open.

| Step | Tab 1 | Storage `lang` | Tab 2 |
|---|---|---|---|
| Start | "en" | `"en"` | "en" |
| Pick Hindi | setValue("hi") → effect writes | `"hi"` | storage event → "hi" |
| Reload tab 1 | lazy init reads "hi" | `"hi"` | "hi" |

How to read it: the first effect keeps storage in sync with state; the `storage` event keeps other tabs in sync with storage.

**Edge cases and complexity:** O(size of value) for JSON work on each change. With server-side rendering, the server renders `initial` but the browser may read "hi" — a hydration mismatch. In Next.js, read storage after mount (in an effect) or use `useSyncExternalStore` with a server snapshot.

**Follow-ups and traps:**
- *"Store the auth token here?"* No. Any script on the page (including an XSS attack — cross-site scripting, injected script) can read `localStorage`. Use an `HttpOnly` cookie for tokens.
- *"Two components use the same key in one tab — do they sync?"* Not with this code. The `storage` event fires only in *other* tabs. Use a small store or a custom event for same-tab sync.
- *"Why lazy init?"* Without the function form, storage is read and parsed on every render.

> **Say it (30 sec):** "It is `useState` with a lazy initialiser that reads and parses localStorage once, with a try/catch fallback, plus an effect that writes JSON when the value changes. A `storage` listener syncs other tabs. I guard for the server, because there is no window there, and I never put tokens in localStorage because any injected script can read it."

## Q36. Write useInterval
`★★☆ Should-know` · `Asked ~35/100 (est.)` · `India: Service · Mid-product` · `Also: EU`

**Problem:** Write `useInterval(callback, delay)` that calls the *latest* callback every `delay` ms, supports pausing with `delay = null`, and has no stale closures. Use it for an OTP "Resend in 30s" countdown.

**What is tested:** the stale-closure fix with a ref ([Q16](#Q16)), and when to restart a timer.

**Visual idea:**

```mermaid
flowchart LR
  A["Every render"] --> B["savedCallback ref gets newest callback"]
  C["delay changes only"] --> D["clear old interval, start new"]
  D --> E["Each tick calls savedCallback current"]
  B --> E
```

**Approach in plain English:**
1. Save the newest callback in a ref after every render.
2. Start the interval in a separate effect that depends only on `delay`.
3. Each tick calls whatever the ref holds, so it always uses fresh state.
4. `delay === null` means "paused": do not start any interval.

**Solution:**

```jsx
function useInterval(callback, delay) {
  const saved = useRef(callback);
  useEffect(() => { saved.current = callback; }, [callback]);
  useEffect(() => {
    if (delay === null) return;
    const id = setInterval(() => saved.current(), delay);
    return () => clearInterval(id);
  }, [delay]);
}

function ResendOtp({ onResend }) {
  const [left, setLeft] = useState(30);
  useInterval(() => setLeft(left - 1), left > 0 ? 1000 : null);
  return left > 0
    ? <p>Resend OTP in {left}s</p>
    : <button onClick={() => { onResend(); setLeft(30); }}>Resend OTP</button>;
}
```

**Line-by-line explanation:**
1. `saved` holds the callback; changing a ref does not re-render.
2. The first effect updates the ref whenever a new callback is passed (every render here).
3. The second effect starts the interval and depends only on `delay`.
4. `delay === null` returns early, so no timer runs (paused).
5. The tick calls `saved.current()`, the newest callback, so `left - 1` uses the current `left`.
6. The cleanup clears the interval when `delay` changes or on unmount.
7. In `ResendOtp`, the delay becomes `null` at 0, which stops the timer by itself.

**Dry run:**

| Time | `left` | Interval | Screen |
|---|---|---|---|
| 0 s | 30 | running (1000) | Resend OTP in 30s |
| 1 s | 29 | running | Resend OTP in 29s |
| 30 s | 0 | delay null → cleared | Resend OTP button |
| Click | 30 | started again | Resend OTP in 30s |

How to read it: the interval is created only twice — at start and after the click — even though the callback changes every second.

**Edge cases and complexity:** O(1) per tick. Browsers slow down timers in background tabs (often to once per second or less), so for exact countdowns store an end time and compute `endTime - Date.now()` each tick.

**Follow-ups and traps:**
- *"Why not put `callback` in the interval effect's deps?"* The interval would restart every render, so a 1000 ms tick could keep resetting and drift.
- *"Why not just use the updater `setLeft(l => l - 1)`?"* That works for this case. `useInterval` is the general fix when the callback must *read* several fresh values.

> **Say it (30 sec):** "I keep the latest callback in a ref, updated after every render, and start `setInterval` in a separate effect that depends only on the delay, calling `ref.current` on each tick. So there is no stale closure and no restart on every render. A null delay pauses it — the OTP countdown stops itself at zero. For exact timers I compute from an end time, because background tabs slow timers."

## Q37. Write useOnClickOutside
`★★☆ Should-know` · `Asked ~40/100 (est.)` · `India: Service · Mid-product` · `Also: EU`

**Problem:** Write `useOnClickOutside(ref, handler)`. It calls `handler` when the user presses anywhere outside the element in `ref`. Use it to close an account-switcher dropdown.

**What is tested:** document-level listeners, `contains`, cleanup, and keeping the handler fresh without re-subscribing.

**Visual idea:**

```mermaid
flowchart TD
  A["pointerdown anywhere on document"] --> B["Is ref element missing?"]
  B -->|"yes"| X["Do nothing"]
  B -->|"no"| C["Does element contain event target?"]
  C -->|"yes, inside"| X
  C -->|"no, outside"| H["Call latest handler"]
```

**Approach in plain English:**
1. Add one listener on `document` for `pointerdown` (covers mouse, touch and pen).
2. On each event, check whether the target is inside the element using `el.contains(target)`.
3. If it is outside, call the handler.
4. Keep the newest handler in a ref, so the listener is added only once.
5. Remove the listener in the cleanup.

**Solution:**

```jsx
function useOnClickOutside(ref, handler) {
  const saved = useRef(handler);
  useEffect(() => { saved.current = handler; }, [handler]);
  useEffect(() => {
    function listener(event) {
      const el = ref.current;
      if (!el || el.contains(event.target)) return;
      saved.current(event);
    }
    document.addEventListener('pointerdown', listener);
    return () => document.removeEventListener('pointerdown', listener);
  }, [ref]);
}

function AccountSwitcher() {
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);
  useOnClickOutside(boxRef, () => setOpen(false));
  return <div ref={boxRef}>
    <button onClick={() => setOpen((o) => !o)}>Accounts</button>
    {open && <ul role="menu">…</ul>}
  </div>;
}
```

**Line-by-line explanation:**
1. `saved` holds the newest handler; the first effect updates it after each render.
2. The second effect adds the document listener once (the `ref` object never changes).
3. `ref.current` may be `null` if the element is not mounted; then do nothing.
4. `contains` returns true for the element itself and anything inside it.
5. Only an outside press calls the handler.
6. The cleanup removes the listener, so closed screens do not leak listeners.
7. In `AccountSwitcher`, a press outside the box closes the menu; the toggle button is inside, so it does not fight the hook.

**Dry run:**

| User presses on | Inside box? | Result |
|---|---|---|
| "Accounts" button | yes | toggle runs, hook ignores |
| A menu item | yes | item action runs, hook ignores |
| Page background | no | handler → `open = false` |

How to read it: anything inside the box is ignored by the hook; only outside presses close it.

**Edge cases and complexity:** O(depth of DOM) for `contains`. Menus rendered in a **portal** ([Q26](#Q26)) are outside `boxRef` in the DOM, so a press inside the menu counts as outside. Fix: accept several refs, or check a `data-` attribute on the portal root. Also close on the Esc key for keyboard users.

**Follow-ups and traps:**
- *"Why `pointerdown`, not `click`?"* `pointerdown` fires before focus moves and works for touch too. With `click`, a drag that starts inside and ends outside can close the menu by mistake.
- *"Why the ref for the handler?"* Without it, an inline arrow is new each render, so the listener is removed and re-added on every render.

> **Say it (30 sec):** "I add one `pointerdown` listener on the document, and if `ref.current` does not contain the event target I call the handler. The newest handler sits in a ref, so the listener is added once, and the cleanup removes it. I watch for portals — a portal menu is outside the ref in the DOM — and I also close on Escape for keyboard users."

## Q38. Re-render puzzle: React.memo + useCallback
`★★★ Must-know` · `Asked ~60/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU · US`

**Problem:** There are 3 payees. The user types one letter in the search box. How many `Row` logs do you see in each version?

```jsx
const Row = memo(function Row({ payee, onSelect }) {
  console.log('Row', payee.name);
  return <li onClick={() => onSelect(payee.id)}>{payee.name}</li>;
});

function PayeeList({ payees }) {
  const [q, setQ] = useState('');
  const [selected, setSelected] = useState(null);
  const onSelect = (id) => setSelected(id);                 // version A
  return <>
    <input value={q} onChange={(e) => setQ(e.target.value)} />
    <ul>{payees.map((p) => <Row key={p.id} payee={p} onSelect={onSelect} />)}</ul>
  </>;
}
```

- **A:** as written.
- **B:** `const onSelect = useCallback((id) => setSelected(id), []);`
- **C:** B, plus `payee={{ ...p }}` in the map.
- **D:** `const onSelect = useCallback((id) => { log(selected); setSelected(id); }, [selected]);` — and the user *clicks a row* instead of typing.

**What is tested:** shallow compare in `memo`, reference identity of functions and objects, and how deps change identity.

**Visual idea:**

```mermaid
flowchart TD
  P["PayeeList re-renders on typing"] --> Q1["onSelect same reference?"]
  Q1 -->|"no, version A"| R["All 3 Rows re-render"]
  Q1 -->|"yes"| Q2["payee prop same reference?"]
  Q2 -->|"no, version C"| R
  Q2 -->|"yes, version B"| S["All 3 Rows skipped"]
```

**Approach in plain English:**
1. `memo` skips a render only if *every* prop is `Object.is`-equal to last time.
2. An arrow function or object literal written in render is new on every render.
3. `useCallback` keeps the same function until its deps change.

**Solution (the answers):**

| Version | What changes on typing | `Row` logs |
|---|---|---|
| A | `onSelect` is a new arrow | 3 |
| B | nothing (stable `onSelect`, same `p`) | 0 |
| C | `payee` is a new object each time | 3 |
| D (click) | `selected` changes → new `onSelect` | 3 |

How to read it: one unstable prop is enough to defeat `memo`. In D, typing would log 0, but a click changes `selected`, which is in the deps, so the function is recreated and all rows render.

**Line-by-line explanation:**
1. Typing changes `q`, so `PayeeList` renders again.
2. Version A creates a new `onSelect`; each `Row` sees a changed prop and renders.
3. Version B returns the same `onSelect` (empty deps; `setSelected` is stable), and each `p` is the same object from props, so `memo` skips all rows.
4. Version C copies each payee into a new object; the compare fails on `payee`.
5. Version D depends on `selected`. When it changes, `onSelect` is a new function, so all rows render.
6. Fix for D: do not read `selected` in the callback, or use the updater `setSelected((prev) => …)` and keep deps empty.

**Dry run:**

| Action | A | B | C | D |
|---|---|---|---|---|
| Type "a" | 3 logs | 0 | 3 | 0 |
| Click row 2 | 3 logs | 0 | 3 | 3 |

How to read it: in B, a click changes `selected` and `PayeeList` renders, but `onSelect` and every `payee` keep the same reference, so all rows are skipped. Only D's click column differs from its typing column, because `selected` is in its deps.

**Edge cases and complexity:** 3 rows is cheap; the lesson matters at 500 rows with charts. Passing `children` to a `memo` component also breaks it, because JSX children are a new object each render.

**Follow-ups and traps:**
- *"So always wrap callbacks in `useCallback`?"* No. It only helps when the receiver is memoised or uses the function in deps. Otherwise it is extra code.
- *"How does React Compiler change this?"* The Compiler memoises the callback and JSX automatically, so version A behaves like B.

> **Say it (30 sec):** "`memo` does a shallow compare of every prop. In version A the inline `onSelect` is new each render, so all three rows re-render; with `useCallback` and empty deps, zero. Copying payee into a new object breaks it again, and putting `selected` in the deps recreates the callback on every selection. One unstable prop is enough to defeat `memo`. React Compiler now does this memoisation for me."

## Q39. Build a form: controlled vs uncontrolled fields
`★★☆ Should-know` · `Asked ~55/100 (est.)` · `India: Service · Mid-product` · `Also: Dubai`

**Problem:** Build an "Add payee" form with name, account number and IFSC (bank branch code, like `HDFC0001234`). IFSC must show in uppercase while typing and be validated. Explain which fields you control and why.

**What is tested:** choosing controlled vs uncontrolled per field, `FormData`, validation, accessible errors.

**Visual idea:**

```mermaid
flowchart LR
  N["Name and account: uncontrolled, in DOM"] --> S["Submit reads FormData"]
  I["IFSC: controlled, uppercase on each key"] --> S
  S --> V["Validate IFSC regex"]
  V -->|"ok"| A["onAdd and reset"]
  V -->|"bad"| E["Show error with role alert"]
```

**Approach in plain English:**
1. Name and account need nothing while typing → uncontrolled. Read them on submit.
2. IFSC needs live uppercase → controlled.
3. On submit, prevent the page reload, validate, then call `onAdd`.
4. Show errors as text linked to the input, not only as red colour.

**Solution:**

```jsx
const IFSC = /^[A-Z]{4}0[A-Z0-9]{6}$/;

function AddPayeeForm({ onAdd }) {
  const [ifsc, setIfsc] = useState('');
  const [error, setError] = useState('');
  function handleSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    if (!IFSC.test(ifsc)) return setError('IFSC looks like HDFC0001234');
    onAdd({ name: data.get('name'), account: data.get('account'), ifsc });
    form.reset();
    setIfsc('');
    setError('');
  }
  return (
    <form onSubmit={handleSubmit}>
      <label>Name <input name="name" required /></label>
      <label>Account <input name="account" inputMode="numeric" required /></label>
      <label>IFSC <input value={ifsc} aria-invalid={!!error} aria-describedby="ifsc-err"
        onChange={(e) => setIfsc(e.target.value.toUpperCase())} /></label>
      <p id="ifsc-err" role="alert">{error}</p>
      <button>Add payee</button>
    </form>
  );
}
```

**Line-by-line explanation:**
1. The IFSC rule: 4 letters, then `0`, then 6 letters or digits.
2. Only IFSC and the error message live in React state.
3. `preventDefault` stops the browser's full-page submit.
4. `FormData` reads the uncontrolled fields by their `name` attribute.
5. If IFSC is wrong, set an error and stop.
6. Otherwise call `onAdd` with clean data.
7. `form.reset()` clears the uncontrolled inputs; we clear our two states ourselves.
8. Name and account use `required`, so the browser blocks empty submits at no extra cost.
9. The IFSC input is controlled and uppercases each keystroke.
10. `aria-invalid`, `aria-describedby` and `role="alert"` tell screen readers about the error.

**Dry run:** user types "hdfc0001234" in IFSC.

| Step | Input shows | `ifsc` state | Re-renders |
|---|---|---|---|
| type "h" | H | "H" | 1 |
| … 11 keys | HDFC0001234 | "HDFC0001234" | 11 |
| typing in Name (10 keys) | text in DOM | — | 0 |
| Submit | — | valid → `onAdd` | 1 |

How to read it: only the controlled field costs renders; the uncontrolled fields cost none.

**Edge cases and complexity:** paste with spaces → add `.trim()`. Account numbers can start with 0, so keep them as strings, never `Number()`. The server must re-validate. In React 19 you could also use `<form action={fn}>`, which passes `FormData` directly.

**Follow-ups and traps:**
- *"Make everything controlled for consistency?"* Fine for 3 fields; for 50 fields it means 50-field re-renders per key. Mix by need, or use React Hook Form.
- *"Read uncontrolled values with `document.getElementById`?"* Avoid it. Use `FormData` or refs; ids can clash when the form appears twice.

> **Say it (30 sec):** "I control only the IFSC field, because it needs live uppercase and validation; name and account stay uncontrolled and I read them with `FormData` on submit. Submit prevents reload, validates IFSC with a regex, calls `onAdd` and resets. Errors are text with `role='alert'` and `aria-describedby`. Account numbers stay strings, and the server validates again."

## Q40. forwardRef and useImperativeHandle — expose focus() and clear() from an OTP input
`★★☆ Should-know` · `Asked ~45/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU`

**Problem:** Build an `OtpInput` with 6 boxes. The parent screen must be able to call `otpRef.current.focus()` and `otpRef.current.clear()` — and nothing else.

**What is tested:** passing refs to function components (React 19 vs older), and limiting what a ref exposes.

**Visual idea:**

```mermaid
flowchart LR
  P["VerifyScreen otpRef"] --> H["useImperativeHandle"]
  H --> API["Only focus and clear"]
  H -.->|"hidden"| D["6 input DOM nodes"]
```

**Approach in plain English:**
1. A function component cannot get a ref by default in older React. React 19 passes `ref` as a normal prop; React 18 needs `forwardRef`.
2. Inside, keep refs to the 6 real inputs.
3. `useImperativeHandle(ref, () => api)` makes the parent's ref point to a small object you design, not to the DOM.

**Solution:**

```jsx
// React 19: ref arrives as a normal prop
function OtpInput({ ref, length = 6 }) {
  const boxes = useRef([]);
  useImperativeHandle(ref, () => ({
    focus: () => boxes.current[0]?.focus(),
    clear: () => boxes.current.forEach((el) => { el.value = ''; }),
  }), []);
  return Array.from({ length }, (_, i) => (
    <input key={i} maxLength={1} inputMode="numeric" aria-label={`Digit ${i + 1}`}
      ref={(el) => { boxes.current[i] = el; }} />
  ));
}
// React 18: const OtpInput = forwardRef(function OtpInput(props, ref) { ... });

function VerifyScreen({ resend }) {
  const otpRef = useRef(null);
  function onResend() { resend(); otpRef.current.clear(); otpRef.current.focus(); }
  return <><OtpInput ref={otpRef} /><button onClick={onResend}>Resend</button></>;
}
```

**Line-by-line explanation:**
1. In React 19, `ref` is read from props like any other prop.
2. `boxes` keeps an array of the 6 input elements.
3. `useImperativeHandle` sets the parent's `ref.current` to `{ focus, clear }`.
4. `focus` moves the cursor to the first box; `clear` empties all boxes.
5. Empty deps: the API object is created once.
6. Each input stores itself in `boxes.current[i]` through a callback ref.
7. `aria-label` names each box for screen readers.
8. The React 18 line shows the older `forwardRef` wrapper for the same component.
9. `VerifyScreen` resends, clears and focuses through the small API — it cannot touch the DOM directly.

**Dry run:**

| Step | `otpRef.current` | Boxes |
|---|---|---|
| Mount | `{ focus, clear }` | empty |
| User types 4 8 2 | same object | 4, 8, 2, -, -, - |
| Click Resend | `clear()` then `focus()` | all empty, cursor in box 1 |

How to read it: the parent only ever sees two functions, never the six DOM nodes.

**Edge cases and complexity:** O(length). Paste of "482913" into box 1 needs an `onPaste` handler to spread digits. Auto-move to the next box needs an `onChange` that focuses `boxes.current[i + 1]`.

**Follow-ups and traps:**
- *"Why not just expose the DOM nodes?"* Then any parent can change styles or values directly and your component loses control. A small API is easier to keep stable.
- *"Is `forwardRef` removed in React 19?"* It still works, but new code does not need it; a future version may deprecate it.
- *"Use imperative handles for everything?"* No. Prefer props and state; use handles only for focus, scroll, play/pause, and similar DOM actions.

> **Say it (30 sec):** "In React 19 a function component receives `ref` as a prop; in React 18 I wrap it in `forwardRef`. Inside, I keep refs to the six inputs and call `useImperativeHandle` so the parent's ref gets only `focus` and `clear`, not the DOM. That keeps the component in control. I use this only for imperative DOM actions like focus, and props for everything else."

## Q41. HOC vs render props vs hooks — same feature three ways
`★★☆ Should-know` · `Asked ~50/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU`

**Problem:** Show a "Refund" button only if the user has the `refund` permission. Write it as a HOC, as a render prop, and as a hook. Which do you prefer and why?

**What is tested:** the three ways to share logic, and their real trade-offs.

**Visual idea:**

| Pattern | Shape | Main problem |
|---|---|---|
| HOC (Higher-Order Component) | `withPermission(Comp)` returns a new component | Wrapper layers, prop name clashes |
| Render prop | `<Permission>{(ok) => …}</Permission>` | Nested callbacks ("callback pyramid") |
| Hook | `const ok = usePermission('refund')` | Only works in function components |

How to read the table: all three share the same logic; they differ in how the logic reaches your component. Hooks remove the wrapper and the nesting.

**Approach in plain English:**
1. A HOC is a function that takes a component and returns a new one with extra props.
2. A render prop is a component that calls a function child with data.
3. A hook is a function that returns the data directly.

**Solution:**

```jsx
// 1. Hook — the core logic
function usePermission(name) {
  const { user } = useAuth();
  return user?.permissions.includes(name) ?? false;
}
// 2. HOC
function withPermission(Comp, name) {
  return function WithPermission(props) {
    return usePermission(name) ? <Comp {...props} /> : null;
  };
}
// 3. Render prop
function Permission({ name, children }) {
  return children(usePermission(name));
}

const RefundButtonGuarded = withPermission(RefundButton, 'refund');
<Permission name="refund">{(ok) => ok && <RefundButton />}</Permission>;
function OrderActions() {
  const canRefund = usePermission('refund');
  return canRefund ? <RefundButton /> : null;
}
```

**Line-by-line explanation:**
1. `usePermission` reads the user from an auth context and checks the permission list.
2. `withPermission` wraps any component and renders it only when allowed.
3. It returns a *named* function, so React DevTools shows `WithPermission`, not `Anonymous`.
4. `Permission` calls its function child with `true` or `false`.
5. The three usage lines show the same result each way.
6. The hook version reads like plain code, with no extra layer in the tree.

**Dry run:** user with `['view', 'refund']` → all three show the button. User with `['view']` → all three render nothing.

**Edge cases:** call the HOC once at module level, not inside render. Inside render it creates a new component type each time, which remounts and loses state (see [C1](#C1)). Never trust UI checks alone; the refund API must check permission on the server.

**Follow-ups and traps:**
- *"Are HOCs dead?"* No. They are still useful to wrap whole components from outside, for example `memo`, `connect` in old Redux code, or route guards. But for new shared logic, hooks are the default.
- *"Render props vs children function?"* Same idea. `children` as a function is just a render prop named `children`.

> **Say it (30 sec):** "All three share logic. A HOC wraps a component and injects props, but adds wrapper layers and prop clashes. A render prop passes data to a function child, but nests deeply. A hook just returns the data, so I write `usePermission('refund')` and build the HOC or render prop on top only if a caller needs that shape. And the server still checks the permission."

## Q42. Code splitting with React.lazy and Suspense
`★★☆ Should-know` · `Asked ~55/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU · US`

**Problem:** The admin "Reports" page uses a 300 KB chart library, but only 5% of users open it. Load it only when needed, show a spinner while loading, and handle a failed download.

**What is tested:** dynamic `import()`, `lazy`, `Suspense`, error boundaries, and preloading.

**Visual idea:** the timeline from C7 (load chunk → fallback → real UI).

```mermaid
flowchart LR
  A["Main bundle without Reports"] --> B["User opens Reports"]
  B --> C["Suspense shows spinner"]
  C --> D["Download Reports chunk"]
  D -->|"ok"| E["Render Reports"]
  D -->|"fails"| F["Error boundary with Retry"]
```

**Approach in plain English:**
1. `import('./Reports')` tells the bundler to put Reports in a separate file (a chunk).
2. `lazy` turns that import into a component that suspends until the chunk loads.
3. `Suspense` shows a fallback meanwhile.
4. An error boundary catches a failed download (bad network, new deploy removed the old chunk).
5. Optionally preload on hover, so the chunk is ready by click time.

**Solution:**

```jsx
const loadReports = () => import('./Reports');      // default export required
const Reports = lazy(loadReports);                   // module level, not in render

function AdminApp() {
  const [tab, setTab] = useState('home');
  return (
    <>
      <button onClick={() => setTab('reports')} onMouseEnter={loadReports}>
        Reports
      </button>
      <ErrorBoundary fallback={({ reset }) => <Retry onClick={reset} />}>
        <Suspense fallback={<Spinner label="Loading reports" />}>
          {tab === 'reports' ? <Reports /> : <Home />}
        </Suspense>
      </ErrorBoundary>
    </>
  );
}
```

**Line-by-line explanation:**
1. `loadReports` is the dynamic import; the bundler makes a separate chunk.
2. `lazy` is called once at module level. Inside render it would make a new component every time and remount.
3. `lazy` expects the module's `default` export. For a named export: `lazy(() => import('./R').then((m) => ({ default: m.Reports })))`.
4. Hovering the tab starts the download early; the browser caches it, so `lazy` reuses it.
5. The error boundary ([Q43](#Q43)) catches a failed chunk load and offers Retry.
6. `Suspense` shows the spinner while the chunk downloads.
7. Only when `tab` is `reports` does React try to render `Reports`, so the chunk is not loaded before that.

**Dry run** (4G, ~1.5 MB/s):

| Step | Network | Screen |
|---|---|---|
| App start | main bundle only (300 KB less) | Home |
| Hover "Reports" | chunk download starts | Home |
| Click (~200 ms later) | chunk ready | Reports, no spinner |
| Click without hover | 300 KB ≈ 200 ms | Spinner, then Reports |

How to read it: 95% of users never download the 300 KB; the 5% who do can hide the wait with a hover preload.

**Edge cases:** after a new deploy, old chunk file names may be gone → a "ChunkLoadError"; Retry should reload the page. If you switch tabs inside `startTransition`, React keeps the old screen visible instead of showing the spinner again.

**Follow-ups and traps:**
- *"Split every component?"* No. Each chunk is a network request. Split by route and by heavy, rarely used features.
- *"Does Suspense catch errors?"* No. Suspense handles waiting; error boundaries handle failing. You need both.
- *"Server rendering?"* `lazy` works with streaming SSR in React 18+; frameworks like Next.js also have `next/dynamic`.

> **Say it (30 sec):** "I move heavy, rarely used parts behind `lazy(() => import(...))`, declared at module level, wrap them in `Suspense` with a spinner, and put an error boundary around it for failed chunk loads. I preload on hover so most users never see the spinner. I split by route and heavy features, not every component. For a 300 KB chart library used by 5% of users, that is 300 KB off everyone else's first load."

## Q43. Write an error boundary component
`★★☆ Should-know` · `Asked ~50/100 (est.)` · `India: GCC · Mid-product` · `Also: EU · US`

**Problem:** Write a reusable `ErrorBoundary` that shows a fallback, logs the error to monitoring, and can reset — by a button, or when a `resetKey` (like the route) changes.

**What is tested:** the class lifecycle methods, logging, reset strategy. (What boundaries catch is in [Q12](#Q12).)

**Visual idea:**

```mermaid
flowchart TD
  C["Child throws during render"] --> G["getDerivedStateFromError sets error"]
  G --> F["render shows fallback"]
  C --> L["componentDidCatch logs with component stack"]
  F --> R["Retry button or resetKey change"]
  R --> N["error null, children render again"]
```

**Approach in plain English:**
1. `static getDerivedStateFromError` runs during render and returns new state, so the fallback appears.
2. `componentDidCatch` runs after commit; use it for logging side effects.
3. Store the error; render the fallback while it exists.
4. Reset by clearing the error — from a button, or when `resetKey` changes.

**Solution:**

```jsx
class ErrorBoundary extends React.Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidCatch(error, info) {
    reportError(error, { stack: info.componentStack });   // send to monitoring
  }
  componentDidUpdate(prevProps) {
    if (this.state.error && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ error: null });
    }
  }
  reset = () => this.setState({ error: null });

  render() {
    const { error } = this.state;
    if (error) return this.props.fallback({ error, reset: this.reset });
    return this.props.children;
  }
}

// <ErrorBoundary resetKey={pathname} fallback={({ reset }) => <Retry onClick={reset} />}>
//   <OffersWidget />
// </ErrorBoundary>
```

**Line-by-line explanation:**
1. It must be a class; there is no hook for this *(as of Dec 2026)*.
2. State starts with no error.
3. `getDerivedStateFromError` receives the thrown error and returns `{ error }`. It must be pure.
4. `componentDidCatch` gets the error and `componentStack` (which components were rendering). Send both to your monitoring tool.
5. `componentDidUpdate` clears the error when `resetKey` changes, for example when the user navigates.
6. `reset` is an arrow property, so `this` is bound when the fallback calls it.
7. `render` shows `fallback({ error, reset })` when there is an error, else the children.
8. The usage comment wraps one widget and resets on route change.

**Dry run:**

| Step | `state.error` | Screen |
|---|---|---|
| Normal | null | Offers widget |
| `OffersWidget` throws on `discount.value` | TypeError | Fallback + Retry (rest of page works) |
| Logged | TypeError | monitoring gets error + component stack |
| User clicks Retry | null | Offers widget tries again |
| User navigates (resetKey changes) | null | New page renders normally |

How to read it: only this widget's area changes; the payment flow next to it keeps working.

**Edge cases:** if the child throws again right after reset, you loop between fallback and child; that is fine, but log it once, not per render. The fallback itself must not throw; errors in the boundary go to the next boundary up. In development React shows its error overlay even when the boundary works; production shows only your fallback.

**Follow-ups and traps:**
- *"Use the `react-error-boundary` package instead?"* Yes in real apps. It gives `resetKeys`, `onReset` and `useErrorBoundary`/`showBoundary` for async errors. Writing it by hand shows you know how it works.
- *"Does it catch `onClick` errors?"* No — handle those with try/catch, or call `showBoundary(err)` ([Q12](#Q12)).
- *"Use `componentDidCatch` to set the fallback state?"* Avoid it. `getDerivedStateFromError` shows the fallback in the same render; `componentDidCatch` is for logging.

> **Say it (30 sec):** "It has to be a class. `getDerivedStateFromError` stores the error so render shows the fallback, and `componentDidCatch` logs the error with the component stack to monitoring. I add a `reset` method for a Retry button and clear the error when a `resetKey` like the route changes. In real apps I use `react-error-boundary`, which adds `showBoundary` for async errors."

# Grill drills

### Grill: Re-renders
1. *"When does a component re-render?"* — When its state changes, a context it reads changes, or its parent re-renders. Props changing is really the third case, because props only change when the parent renders. For example, typing in a page-level input re-renders every child of that page.
2. *"Parent re-renders, props are the same — does the child re-render?"* — Yes, unless the child is wrapped in `memo`. React does not compare props by default, because comparing also costs time. With `memo` and stable props, the child is skipped.
3. *"So wrap everything in `memo`?"* — No. Each `memo` compares props on every render, and one new object or arrow defeats it. Fix structure first: move state down and pass heavy parts as `children`. In the checkout example in C2, that cuts 45 renders per key to 1 without any `memo`.
4. *"Context update re-renders half the app?"* — Every reader of a context re-renders when its value changes, and `memo` cannot stop it. Split state and actions into two contexts and memoise the provider value. For fast values like live prices, use a store with selectors such as Zustand.
5. *"How do you measure it?"* — React DevTools Profiler with "why did this render" on, and `why-did-you-render` in development. In production I track INP from real users with the `web-vitals` library. Good INP is 200 ms or less at p75.
6. *"Does React Compiler end this discussion?"* — It removes most manual `useMemo`, `useCallback` and `memo`, because it adds them at build time. But it cannot fix state placed too high or one giant context. Those are design choices, so they still matter.

### Grill: Fetching data in useEffect
1. *"What can go wrong with fetch in `useEffect`?"* — Races, where an old slow response overwrites a newer one. Leaks, where state is set after unmount. Double calls in dev from StrictMode, and parent-then-child waterfalls that make pages slow.
2. *"Fix the race."* — Create an `AbortController` in the effect and abort it in the cleanup. React runs the cleanup before the next effect, so the old request dies when the query changes. Ignore the `AbortError`, because you caused it on purpose.
3. *"Why does it fire twice in dev?"* — StrictMode mounts, unmounts and mounts again to test your cleanup. Production runs it once. If the double call causes a bug, the cleanup is missing — fix it, do not remove StrictMode.
4. *"Ten widgets need the same data?"* — Use TanStack Query or RTK Query with one query key. They dedupe the requests into one and cache the result. In the C6 dashboard example, 5 widgets make 1 call per page load instead of 5.
5. *"Parent fetches, then child fetches — slow."* — That is a waterfall: the child's request starts only after the parent's finishes. Start both in parallel higher up, use route loaders, or fetch in Server Components. Two 300 ms calls then take about 300 ms total, not 600 ms.
6. *"User leaves the page mid-request?"* — The cleanup runs on unmount and aborts the request. So no state is set on a dead component, and the server can stop work early. This also saves mobile data.

### Grill: Custom hooks
1. *"What is a custom hook?"* — A function whose name starts with `use` and which calls other hooks. It shares logic, not state. Two components calling `useDebounce` each get their own timer.
2. *"Write `useDebounce`."* — State for the debounced value, and an effect on `[value, delay]` that sets a timeout and clears it in the cleanup. Each new value cancels the old timer. Typing "upi" quickly makes one API call, not three.
3. *"Why does your `useInterval` use a ref?"* — The tick must call the newest callback, but restarting the interval on every render would make it drift. The ref holds the latest callback, and the interval effect depends only on `delay`. That removes the stale closure without restarts.
4. *"How do you test a custom hook?"* — With `renderHook` from React Testing Library, and fake timers for debounce or interval hooks. For example, advance 300 ms and assert the debounced value changed. For `useFetch`, mock the network with MSW.
5. *"When would you NOT write a custom hook?"* — When the logic has no hooks inside; then it is a plain function. Also when a good library already exists, such as TanStack Query instead of a home-made `useFetch` with caching.

## Cheat sheet

```mermaid
flowchart LR
  A["setState"] --> B["Render - pausable"]
  B --> C["Diff by type and key"]
  C --> D["Commit DOM - never paused"]
  D --> E["Layout effects, child first"]
  E --> F["Paint"]
  F --> G["useEffect, child first"]
```

**10 facts:**
1. Render is pure and can pause; commit is synchronous — [C1](#C1).
2. New element type at the same spot = subtree rebuilt, state lost — [C1](#C1).
3. Re-render triggers: own state, read context, parent render — [C2](#C2).
4. Fix order: measure → move state down → `children` → split context → `memo` — [C2](#C2).
5. Hooks are stored by call order (slots), so never inside `if` — [C3](#C3), [Q4](#Q4).
6. State is a snapshot; three `setCount(count + 1)` = +1; updater = +3 — [Q29](#Q29).
7. Stale closure = callback holding an old render's state; fix with updater, deps or ref — [Q16](#Q16).
8. `useLayoutEffect` before paint, `useEffect` after; effects run child first — [C4](#C4), [Q30](#Q30).
9. Keys = stable ids from data; index only for static lists — [C5](#C5), [Q7](#Q7).
10. Server state → query cache; client state → local, then Context/store — [C6](#C6), [Q11](#Q11).

**Top 5 questions:** [Q2](#Q2) re-renders · [Q5](#Q5) effects · [Q7](#Q7) keys · [Q11](#Q11) state tools · [Q29](#Q29) setState output.

## Revision ladder

- **Day 1:** C1, C2, C3, Q2, Q4, Q16, Q29 — redo every Quick check in C1–C3 without looking.
- **Day 3:** C4, C5, C6, Q5, Q6, Q7, Q11, Q17, Q32, Q34 — write `useDebounce` and `useFetch` on paper.
- **Day 7:** C7, C8, Q3, Q14, Q20, Q21, Q38, Q42, Q43 — answer the three grill drills aloud, 60 seconds each.
