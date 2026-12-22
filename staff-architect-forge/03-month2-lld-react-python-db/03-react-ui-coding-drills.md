# React Machine-Coding Questions

> **Tracking:** `Version: v3.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`

**Why this chapter matters:** Most Indian full-stack and UI-lead loops have one 60–90 minute machine-coding round (build a small working app live). Mid-size product firms and GCCs (Global Capability Centres) ask it the most.
You pass it by building in a fixed order and talking clearly, not by knowing rare APIs.

**In this chapter you will learn:**
- A fixed order for any machine-coding round: clarify, draw the tree, write the state shape, build, then polish.
- Where state should live, and why derived values (values you compute from state) must never be stored.
- How to fetch data without race conditions, using `AbortController` (this chapter is the home of that topic).
- The few performance tricks that matter in a UI round: debounce, memo, virtualisation, cheap animation.
- 29 real machine-coding questions, from the counter warm-up to a streaming AI chat, each with a full solution and dry run.

```mermaid
flowchart TD
  A["Machine-coding round"] --> B["C1 Approach and time plan"]
  A --> C["C2 State design"]
  A --> D["C3 Fetching and races"]
  A --> E["C4 Performance basics"]
  B --> F["Warm-ups Q1 to Q5"]
  C --> G["Widgets Q6 to Q17"]
  D --> G
  E --> H["Advanced Q18 to Q25"]
  C --> H
  D --> I["Debug and hooks Q26 to Q29"]
```

*What to notice:* the four concepts in Part A feed every question in Part C. Learn C1–C4 first, then practise questions.

**If you have 30 minutes, read:** C1, C3, Q2, Q5, Q6, Q11, Q18, Q24.

This chapter has no Part B. React theory questions (re-renders, hooks rules, keys) live in [React Core](../../react/01-react-core-hooks-and-fiber-qna.md). Browser topics (Web Vitals, security, the idea of virtualisation) live in [Frontend Architecture](../04-month3-theory-and-applied-ai/02-frontend-react-nextjs-mfe.md).

> **Real interview moment:** Candidates often report nested comments, autocomplete search and a file explorer as the usual asks. The follow-up is almost always "now the API is slow" or "now there are 10,000 items".

# Part A — Concepts

## C1. How to run a machine-coding round
`★★★ Must-know`

> **Think first:** You get 75 minutes and the task "build an autocomplete". What will you do in the first 5 minutes, before you write any JSX (the HTML-like syntax inside React code)?

> **30-second version:** A machine-coding round checks how you build, not only what you build. Follow one fixed order: clarify, draw the component tree, write the state shape, build the happy path, handle edge cases, then add accessibility and performance. Have something working by minute 40.

**What it is:** A machine-coding round is a live coding task of 60–90 minutes. You build a small working UI in a real editor, such as CodeSandbox or StackBlitz. The interviewer watches your screen and asks questions while you build.

**Why it exists:** Theory questions cannot show if you can ship a feature. Without a plan, many candidates spend 40 minutes on CSS. They end with half an app and no time for edge cases. The interviewer scores four things: working code, clean state, edge cases, and how you explain.

**How it works, step by step:**
1. **Clarify (5 minutes).** Ask what data comes in and from where: a mock array or a real API. Ask how many items there can be: 10 or 10,000. Ask if keyboard and screen-reader support is expected. Ask if libraries are allowed.
2. **Draw the component tree (3 minutes).** Write the components as boxes: who is the parent, who are the children. Say out loud which box owns the state.
3. **Write the state shape (2 minutes).** Write the state as a small object in a comment. Mark each field as "source" (must be stored) or "derived" (can be computed).
4. **Build the happy path (25–30 minutes).** Make the main flow work end to end with plain styling. A working ugly app beats a beautiful half app.
5. **Handle edge cases (15 minutes).** Add loading, error and empty states. Add race-condition handling (an old reply arriving after a new one) and cleanup of timers and listeners.
6. **Accessibility and performance (10 minutes).** Add labels, keyboard support and ARIA (Accessible Rich Internet Applications, extra HTML attributes that tell screen readers what an element is). Add debounce or memo only where you can say why.
7. **Walk through (5 minutes).** Explain your trade-offs. Name what you skipped, for example "I would add tests with React Testing Library here".

In simple words: plan for 10 minutes, build for 30, fix edges for 15, polish and explain for the rest.

**Picture it:** Think of a contractor renovating your flat. First they ask what you want. Then they draw a floor plan. Then they list materials. Only then do they build rooms, and at the end they check for leaks.

| Contractor step | Machine-coding step |
|---|---|
| Asks what you want | Clarify needs and data |
| Draws the floor plan | Component tree |
| Lists materials | State shape |
| Builds the rooms | Happy path |
| Checks leaks and wiring | Edge cases and cleanup |
| Fire exits and ramps | Accessibility |

Read the table left to right: each building step maps to one coding step. The key takeaway is the order. Nobody paints walls before the floor plan exists, and you should not style before the state shape exists.

**The shape most machine-coding apps take:**

```mermaid
flowchart TD
  A["App"] --> B["Feature container - owns state"]
  B --> C["Input or controls"]
  B --> D["List or view"]
  D --> E["Item - memo if heavy"]
  B --> F["Status - loading, error, empty"]
  B --> G["API helper - fetch plus abort"]
  G --> H["Mock or real API"]
```

*What to notice:* one container owns the state and the API calls. The children only read props and call callbacks.

**The time plan as a flow:**

```mermaid
flowchart LR
  A["Clarify 5 min"] --> B["Tree and state 5 min"]
  B --> C["Happy path 30 min"]
  C --> D["Edge cases 15 min"]
  D --> E["A11y and perf 10 min"]
  E --> F["Walk through 5 min"]
```

1. Clarify: you ask questions, and the interviewer sees that you do not guess.
2. Tree and state: you draw and say the plan, and the interviewer can correct you early.
3. Happy path: the main feature works end to end.
4. Edge cases: loading, error, empty, races and cleanup.
5. A11y and perf: labels, keyboard, and one or two measured speed fixes.
6. Walk through: trade-offs and what you would add with more time.

**Watch it move:** a 75-minute typeahead round.

| Minute | What you do | What the interviewer sees |
|---|---|---|
| 0–5 | Ask: API or mock? How many results? Keyboard needed? | You clarify before coding |
| 5–10 | Draw tree, write state object | A clear plan |
| 10–40 | Input, fetch, list, select | A working feature |
| 40–55 | Debounce, abort, empty and error states | You know real-world bugs |
| 55–65 | ARIA combobox, arrow keys | Accessibility awareness |
| 65–75 | Explain trade-offs, next steps | Senior communication |

Read each row as a time slot. The key takeaway is minute 40. If nothing works by then, cut scope and finish the happy path first.

**Worked example:** The task is "build a todo app" with 75 minutes. At minute 3 you ask "Do I need to save to localStorage?" and hear "yes, later". At minute 8 you have the tree: `TodoApp` owns `todos` and `filter`; `AddForm`, `TodoList` and `Footer` are children. At minute 30 add, toggle and delete work. At minute 45 filters and localStorage work. At minute 60 you add labels, `aria-pressed` on filter buttons and an empty state. You finish with 10 minutes to explain. Q2 builds this app in full.

**Code walkthrough:** write the state shape first, as a plan, before any JSX.

```jsx
// Typeahead plan, written in the first 10 minutes
const initialState = {
  query: '',        // source: what the user typed
  results: [],      // source: last server reply
  status: 'idle',   // source: idle | loading | success | error
  activeIndex: -1,  // source: keyboard highlight, -1 means none
};
// derived, never stored:
//   isOpen     = query.length > 0 && results.length > 0
//   activeItem = results[activeIndex]

// Component tree, top down:
//   Typeahead (owns state)
//     SearchInput   (value, onChange, onKeyDown)
//     ResultList    (results, activeIndex, onSelect)
//       ResultItem  (item, active)
```

**What this code does, line by line:**
1. **Lines 2–7:** the state object lists only source data. Each field has a comment saying what it is and why it is stored.
2. **Line 5:** `status` is one field with four values, not three booleans. Three booleans allow impossible mixes like "loading and error at the same time".
3. **Lines 8–10:** derived values are written as comments. Writing them down stops you from adding them to state later by mistake.
4. **Lines 12–16:** the tree shows who owns state and what each child receives. The interviewer can now check your plan in 10 seconds.

**Real use cases:**
- A bank's "add payee" screen has a payee search box. The team that clarified "10 payees or 10,000?" early chose server search with debounce. The team that did not later rewrote the screen.
- An e-commerce sale page (like a Flipkart sale) has filters, a product grid and a cart badge. Drawing the tree first shows that the cart count needs a shared store, while filters can stay in the URL.

**Product & business lens:**
- **Product feature:** every small UI (search, OTP, cart, rating) is built with this same order in real sprints too.
- **Business result:** a clear plan means fewer rewrites. Fewer rewrites mean features ship in days, not weeks.
- **Cost of getting it wrong:** in the interview, a half-built app usually means a reject, even with good code.

**Where it breaks:**
- **No clarify step.** You build client-side search, then hear "the API has 1 lakh users". Detect it: you never asked about size. Fix: always ask about data size and source first.
- **Styling first.** At minute 45 the app looks nice but does nothing. Detect it: check the clock at minute 40. Fix: use plain HTML until the happy path works.
- **Silent coding.** The interviewer cannot see your thinking, so they assume there is none. Fix: say each decision out loud in one sentence.

> **Quick check:**
> 1. Name the first three steps before writing any JSX.
> 2. True or false: you should add `useMemo` everywhere to show you know performance.
> 3. At minute 40 nothing works yet. What do you do?

> **Answers:** 1. Clarify, draw the component tree, write the state shape — because the plan decides where state lives, and moving state later costs the most time. 2. False — memo has its own cost, and interviewers want you to add it only where you can name the slow part. 3. Cut scope and make the main flow work end to end — because a working small app scores higher than a half-built big one.

> **Explain it back:** In a machine-coding round I first ___ , then draw the ___ , then write the ___ shape, and I make the ___ path work before edge cases.

> **Answers:** clarify the needs and data · component tree · state · happy — this order means the plan is checked before code is written.

## C2. State design: where state lives and what to derive
`★★★ Must-know`

> **Think first:** A todo app has `todos`, `filter` and `visibleTodos`. Which one should not be state at all?

> **30-second version:** Store the smallest set of values you cannot compute. Compute everything else during render. Put state in the lowest common parent of the components that need it. Use `useReducer` when many actions change one object together.

**What it is:** State design means three decisions. First, what is state at all. Second, which component owns it. Third, what shape it has (one object, many values, a map by id).

**Why it exists:** Bad state design causes most bugs in machine-coding rounds. If you store a value that can be computed, it goes stale (shows old data) when its source changes. If state lives too high, every keystroke re-renders the whole app. If it lives too low, two siblings cannot share it.

**How it works, step by step:**
1. **List every value the UI shows.** For a seat picker: seats, selected seats, count, total price.
2. **Mark each value as source or derived.** Selected seats is a source (the user chose them). Count and total are derived (computed from selected seats and prices).
3. **Store only the sources.** Compute derived values in the component body on every render. Use `useMemo` only if the computation is slow.
4. **Find the owner.** Find all components that read the value. Put the state in their lowest common parent, then pass it down as props.
5. **Pick the tool.** Use `useState` for one or two simple values. Use `useReducer` when there are many actions (add, remove, toggle, clear). Use `useRef` for values that must not cause a re-render, like a timer id.
6. **Pick the home for special data.** Data that should survive a refresh or be shareable (page number, filters) goes in the URL. Server data goes in a fetching hook or a library like TanStack Query.

In simple words: store only what the user or server gave you, and compute the rest each time.

| Kind of data | Where it lives | Example |
|---|---|---|
| UI toggle used by one component | `useState` in that component | Accordion open, hover |
| Value shared by siblings | Lowest common parent | Todos used by list and footer |
| Many related actions | `useReducer` | Cart add, remove, coupon |
| Shareable or refresh-safe | URL query params | Page, sort, filter |
| Server data | Fetch hook or TanStack Query | Product list |
| Not shown on screen | `useRef` | Timer id, AbortController |
| App-wide and rarely changing | Context | Theme, logged-in user |

Read the table from the left: first decide the kind of data, then the right column tells you where to keep it. The key takeaway is the last-but-one row. Anything not shown on screen should not be state, because changing state re-renders.

**Picture it:** Think of a kitchen. Ingredients are state. Dishes are derived values. You do not store a cooked dish for next week. You cook it fresh from the ingredients each time. If you store the dish and the ingredients change, you serve the wrong dish.

| Kitchen part | React part |
|---|---|
| Ingredients in the fridge | State (source values) |
| Dish cooked fresh | Derived value computed in render |
| Old stored dish | Stale stored value, a bug |
| Head chef who owns the fridge | Lowest common parent |

Read each row as "the kitchen idea on the left is the React idea on the right". The key takeaway is row 3: a stored derived value is like old food, it looks fine until the ingredients change.

**Block diagram: who owns what in a seat picker (BookMyShow style):**

```mermaid
flowchart TD
  A["App"] --> B["SeatPicker - owns selectedIds"]
  B --> C["SeatGrid - reads selectedIds"]
  C --> D["Seat - memo"]
  B --> E["Summary - reads count and total"]
  B --> F["PayButton - disabled when count is 0"]
```

*What to notice:* only `SeatPicker` owns state. `count` and `total` are computed inside it and passed down.

**Flow of one update:**

```mermaid
flowchart LR
  A["User taps seat B7"] --> B["dispatch toggle B7"]
  B --> C["Reducer returns new selectedIds"]
  C --> D["Render computes count and total"]
  D --> E["Grid, Summary, PayButton update"]
```

1. The user taps seat B7.
2. The click sends an action `{ type: 'toggle', id: 'B7' }` to the reducer.
3. The reducer returns a new list of selected ids. It never changes the old list.
4. React re-renders `SeatPicker`, which computes `count` and `total` again from the new list.
5. All children get fresh props, so nothing can show an old total.

**Watch it move:** prices are ₹200 for silver seats and ₹350 for gold seats.

| Step | Action | selectedIds (state) | count, total (derived) |
|---|---|---|---|
| 1 | Start | [] | 0, ₹0 |
| 2 | Tap B7 (silver) | [B7] | 1, ₹200 |
| 3 | Tap G2 (gold) | [B7, G2] | 2, ₹550 |
| 4 | Tap B7 again | [G2] | 1, ₹350 |

Read the table one row per tap. Only the third column is stored. The key takeaway is that the fourth column is always right, because it is computed fresh from the third.

**Worked example:** Suppose you stored `total` as state too. In step 4 you must remember to subtract ₹200 in the toggle code. If one code path forgets (say "clear all"), the screen shows ₹350 with zero seats. With derived `total`, there is no code to forget.

**Code walkthrough:**

```jsx
import { useReducer } from 'react';

function seatsReducer(selectedIds, action) {
  switch (action.type) {
    case 'toggle':
      return selectedIds.includes(action.id)
        ? selectedIds.filter((id) => id !== action.id)
        : [...selectedIds, action.id];
    case 'clear':
      return [];
    default:
      throw new Error(`Unknown action ${action.type}`);
  }
}

export function SeatPicker({ seats }) {   // seats: { B7: { price: 200 }, ... }
  const [selectedIds, dispatch] = useReducer(seatsReducer, []);
  // derived values: computed on every render, never stored
  const count = selectedIds.length;
  const total = selectedIds.reduce((sum, id) => sum + seats[id].price, 0);

  return (
    <SeatView seats={seats} selectedIds={selectedIds} count={count}
      total={total} onToggle={(id) => dispatch({ type: 'toggle', id })}
      onClear={() => dispatch({ type: 'clear' })} />
  );
}
```

**What this code does, line by line:**
1. **Lines 3–13:** the reducer holds every rule for changing the selection. It returns a new array each time and never changes the old one, so React sees the change.
2. **Lines 5–8:** toggle removes the id if it is there, or adds it if it is not. One action covers both select and unselect.
3. **Line 11:** an unknown action throws an error. A typo fails loudly instead of silently doing nothing.
4. **Line 16:** the only state is `selectedIds`. Prices come from props, because the server owns them.
5. **Lines 18–19:** `count` and `total` are computed in the body. They are always in sync with `selectedIds`.
6. **Lines 21–25:** the view gets values and two callbacks. It does not know how state changes, so it is easy to test.

**Real use cases:**
- A cinema seat picker shows a stale total after "clear all" when the total is stored. Computing it fixes the bug class for good.
- A bank statement screen keeps date range and page in the URL. Users can share the link, and refresh does not lose the filter.

**Product & business lens:**
- **Product feature:** cart totals, seat totals, "3 items left" counters on Swiggy, BookMyShow and Flipkart.
- **Business result:** correct totals at checkout mean fewer failed payments and fewer support tickets.
- **Cost of getting it wrong:** a wrong price on screen at checkout loses trust, and in fintech it can be a compliance issue.

**Where it breaks:**
- **Stored derived value.** Detect it: a `useEffect` that only calls `setX` from other state. Fix: delete the state and compute it in render.
- **State too high.** Detect it: React DevTools Profiler shows the whole page re-rendering on each keystroke. Fix: move the typing state into the input's own component.
- **Copying props into state.** `useState(props.value)` reads the prop only once, so later prop changes are ignored. Fix: use the prop directly, or reset with a `key`.

> **Spot the bug:** the filtered list sometimes shows old items for one frame.

```jsx
const [todos, setTodos] = useState([]);
const [filter, setFilter] = useState('all');
const [visible, setVisible] = useState([]);
useEffect(() => {
  setVisible(todos.filter((t) => filter === 'all' || t.done === (filter === 'done')));
}, [todos, filter]);
```

**What this code does, line by line:**
1. **Lines 1–3:** three pieces of state, but `visible` can be computed from the other two.
2. **Lines 4–6:** after every render, the effect copies a filtered list into state. That causes a second render, and the first render shows the old `visible`.

> **Answers:** `visible` is derived state stored by mistake. The first render after a change shows the old list, then the effect triggers a second render. Fix: delete `visible` and write `const visible = todos.filter(...)` in the body, with `useMemo` only if the list is large.

> **Quick check:**
> 1. A cart has `items`, `coupon` and `total`. Which one is derived?
> 2. Two sibling components both need `selectedId`. Where does it live?
> 3. Should an `AbortController` be state?

> **Answers:** 1. `total` — it can always be computed from items and coupon, so storing it lets it go stale. 2. In their lowest common parent — that is the smallest place both can read from through props. 3. No, use `useRef` — it is not shown on screen, and storing it in state would cause useless re-renders.

> **Explain it back:** I store only ___ values and compute ___ values during render. State lives in the lowest ___ parent of the components that read it.

> **Answers:** source · derived · common — so there is one owner and nothing can go stale.

## C3. Data fetching and race conditions with AbortController
`★★★ Must-know`

> **Think first:** A user types "a", then "ab". The "a" request takes 900 ms. The "ab" request takes 150 ms. Without any fix, which results stay on screen?

> **30-second version:** Network replies can come back in any order. So every effect that fetches must cancel or ignore the old request in its cleanup. `AbortController` cancels the request for real. An "ignore" flag only hides the old result.

**What it is:** A race condition (two tasks running at once, where the result depends on which finishes first) happens when two requests are in flight. The older one finishes last and overwrites the newer data. `AbortController` is a browser and Node.js object that can cancel a `fetch`. You pass its `signal` to `fetch`, and calling `abort()` stops the request.

**Why it exists:** Without it, search shows results for the wrong text. A tab switch shows the old tab's data. A component that unmounts (is removed from the screen) still tries to update. Users see wrong data, and in banking that can mean a wrong balance on screen.

**How it works, step by step:**
1. The effect runs after render because `query` changed.
2. The effect creates a new `AbortController` for this run.
3. It calls `fetch(url, { signal: controller.signal })`.
4. The effect returns a cleanup function that calls `controller.abort()`.
5. When `query` changes again, React runs the old cleanup first. The old request is cancelled.
6. The cancelled `fetch` rejects with an error named `AbortError`. The catch block ignores that error, because it is not a real failure.
7. The new effect run starts a new request with a new controller. Only its result can reach `setState`.
8. On unmount, React runs the cleanup too. So no request can update a component that is gone.

In simple words: every new request cancels the one before it, so only the latest answer can reach the screen.

**Picture it:** You order masala chai at a stall, then change your mind to ginger chai. If the stall makes both and hands you whichever is ready last, you may get the wrong one. `AbortController` is you saying "cancel the first order".

| Chai stall | Fetching in React |
|---|---|
| Your first order | Request for "a" |
| Changing the order | `query` changes to "ab" |
| "Cancel the first one" | Cleanup calls `abort()` |
| Stall stops making it | `fetch` rejects with `AbortError` |
| You get only ginger chai | Only "ab" results reach state |

Read each row as "what happens at the stall" and "what happens in code". The key takeaway is row 3: cancelling happens in the cleanup, before the new effect starts.

**Block diagram:**

```mermaid
flowchart LR
  A["Component - query state"] --> B["useEffect"]
  B --> C["AbortController"]
  B --> D["fetch with signal"]
  D --> E["API server"]
  F["Cleanup on change or unmount"] --> C
  C -->|"abort"| D
  D -->|"data or AbortError"| A
```

*What to notice:* the controller sits between the effect and the request. The cleanup talks to the controller, not to the request.

**Sequence: typing "a" then "ab":**

```mermaid
sequenceDiagram
  participant U as User
  participant C as Component
  participant A as API
  U->>C: types a
  C->>A: fetch a with signal 1
  U->>C: types ab
  C->>C: cleanup calls abort on signal 1
  C->>A: fetch ab with signal 2
  A-->>C: ab results after 150 ms
  C->>C: setResults with ab results
  A--xC: a request rejects with AbortError and is ignored
```

1. The user types "a", and the effect starts request 1.
2. The user types "ab" before request 1 returns.
3. React runs the cleanup of the first effect, which aborts request 1.
4. The new effect starts request 2 for "ab".
5. Request 2 returns after 150 ms.
6. The component saves the "ab" results.
7. Request 1 can never land. It rejects with `AbortError`, and the code ignores it.

**Watch it move:**

| Time | Event | In flight | On screen |
|---|---|---|---|
| 0 ms | Type "a", request 1 starts | a | nothing |
| 100 ms | Type "ab", abort 1, request 2 starts | ab | nothing |
| 250 ms | Request 2 returns | none | "ab" results |
| 900 ms | Request 1 would have returned | none | "ab" results (no change) |

Read one row per moment in time. The key takeaway is the last row. Without abort, at 900 ms the screen would switch to "a" results, which is the bug.

**Worked example:** Without abort, the screen shows "ab" results at 250 ms, then flips to "a" results at 900 ms. The user sees the wrong list and may tap a wrong item. With abort, the "a" request is cancelled at 100 ms. The browser also stops downloading it, which saves data on a slow mobile network.

**Code walkthrough:** a reusable `useFetch` hook.

```jsx
import { useEffect, useState } from 'react';

export function useFetch(url) {
  const [state, setState] = useState({ data: null, error: null, loading: false });

  useEffect(() => {
    if (!url) return;
    const controller = new AbortController();
    setState((s) => ({ ...s, loading: true, error: null }));

    fetch(url, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => setState({ data, error: null, loading: false }))
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setState({ data: null, error: err.message, loading: false });
      });

    return () => controller.abort();
  }, [url]);

  return state;
}
```

**What this code does, line by line:**
1. **Line 4:** one state object holds data, error and loading together, so they change in one render.
2. **Line 7:** an empty URL means "do not fetch". This avoids a useless request on first load.
3. **Line 8:** a new controller is made for every effect run. Each request gets its own cancel button.
4. **Line 9:** set loading but keep old data, so the old list stays visible while the new one loads.
5. **Lines 11–15:** `fetch` does not reject on HTTP errors like 404 or 500. So we check `res.ok` and throw ourselves.
6. **Lines 17–20:** an `AbortError` is expected and is not shown to the user. Any other error is saved.
7. **Line 22:** the cleanup aborts the request. React calls it before the next run and on unmount.
8. **Line 23:** `url` is the only dependency, so a new URL always means a new request.

**Three ways to fix a race:**

| Fix | What it does | Saves network? | Use when |
|---|---|---|---|
| Ignore flag | `let alive = true`, cleanup sets false | No | Promise is shared or cannot be cancelled |
| AbortController | Cancels the request | Yes | Normal `fetch` in an effect |
| TanStack Query / SWR | Library tracks the latest key | Yes | Real projects with caching |

Read the table by the last column: pick the row that matches your case. The key takeaway is that `AbortController` is the default in an interview. Use an ignore flag only when many components share one promise (see Q27).

**Real use cases:**
- A bank statement screen has a date filter. A user picks "last 7 days", then quickly "last 30 days". Without abort, the 7-day reply can land last and show the wrong rows.
- An e-commerce search box sends one request per pause in typing. Aborting old requests cuts wasted calls and stops results from flickering.

**Product & business lens:**
- **Product feature:** IRCTC station search, Swiggy restaurant search, Zerodha stock search.
- **Business result:** correct results build trust. Fewer wasted requests lower server cost.
- **Cost of getting it wrong:** a wrong search result in a payment flow can send money to the wrong payee.

**Where it breaks:**
- **The fetch helper ignores the signal.** Detect it: the old request still finishes in the Network tab. Fix: pass `signal` all the way down, or also check `controller.signal.aborted` before `setState`.
- **StrictMode double run in development.** You see two requests, the first one "cancelled". This is expected: React mounts, unmounts and mounts again to test your cleanup. Do not "fix" it with a ref flag.
- **Showing AbortError to users.** Detect it: a red error flashes while typing fast. Fix: return early when `err.name === 'AbortError'`.

> **Predict the output:**

```js
const c = new AbortController();
fetch('/slow', { signal: c.signal })
  .then(() => console.log('done'))
  .catch((e) => console.log(e.name));
c.abort();
console.log('aborted');
```

**What this code does, line by line:**
1. **Lines 1–4:** starts a request that can be cancelled and adds handlers for success and failure.
2. **Line 5:** cancels the request at once.
3. **Line 6:** prints a line synchronously.

> **Answers:** First `aborted`, then `AbortError`. Line 6 is synchronous code, so it runs first. The rejected promise runs its `catch` later as a microtask (a small job that runs after the current code finishes). `done` never prints.

> **Quick check:**
> 1. When does React call an effect's cleanup?
> 2. Does `fetch` reject on a 500 response?
> 3. Why ignore `AbortError` in the catch block?

> **Answers:** 1. Before the effect runs again and on unmount — that is why the cleanup is the right place to abort. 2. No — `fetch` only rejects on network failure or abort, so you must check `res.ok` yourself. 3. Because the abort was our own choice, not a failure — showing it would flash a fake error while the user types.

> **Explain it back:** In every fetching effect I create a new ___ , pass its ___ to fetch, and call ___ in the cleanup, so an old reply can never ___ a new one.

> **Answers:** AbortController · signal · abort() · overwrite — because cleanup always runs before the next request starts.

## C4. Performance basics for UI rounds
`★★★ Must-know`

> **Think first:** A list of 2,000 products re-renders on every keystroke in the search box, and typing lags. Name three fixes, in the order you would try them.

> **30-second version:** In a UI round, performance means two things. Do less work per keystroke, and put fewer elements on the page. Debounce network calls, keep typing state local, memo heavy rows with stable props, virtualise long lists, and animate with `transform`. Measure first.

**What it is:** A small set of tricks that make a UI feel fast. Each trick removes one kind of waste: extra requests, extra renders, extra DOM nodes (elements on the page), or extra layout work by the browser.

**Why it exists:** Interviewers ask "now there are 10,000 items" or "now the API is slow" in almost every round. Without these tricks, typing lags, scrolling stutters and cheap phones heat up. Most Indian users are on mid-range Android phones, so this shows up fast.

**How it works, step by step:**
1. **Measure first.** Open React DevTools Profiler, record one keystroke, and see which components rendered and for how long.
2. **Debounce** (wait until the user stops for a short time, then run once). Use it for search requests. 300 ms is a common delay.
3. **Throttle** (run at most once per time window). Use it for scroll and resize handlers, or replace them with `IntersectionObserver` (a browser API that tells you when an element enters the screen).
4. **Keep fast-changing state low.** Put typing state in the input's component, so the big list does not re-render on each key.
5. **Memo heavy children.** Wrap a row in `React.memo` (skip re-render when props are the same). Pass stable callbacks with `useCallback`, or memo will not help. The theory is in [React Core](../../react/01-react-core-hooks-and-fiber-qna.md).
6. **Virtualise long lists.** Render only the rows on screen, about 20 instead of 10,000. The idea is in [Frontend Architecture](../04-month3-theory-and-applied-ai/02-frontend-react-nextjs-mfe.md), and Q22 builds it.
7. **Animate cheaply.** Change `transform` and `opacity`, not `width` or `top`. The browser can then skip layout (computing positions) and paint.
8. **Load images lazily.** Use `loading="lazy"` and set `width` and `height`, so images below the fold wait and the page does not jump.

In simple words: send fewer requests, render fewer components, put fewer elements on the page, and make the browser do less work per frame.

| Problem you see | Fix | Tool |
|---|---|---|
| One request per keystroke | Debounce | `useDebouncedValue` |
| Scroll handler runs 60 times a second | Throttle or observer | `IntersectionObserver` |
| Big list re-renders on parent change | Memo rows, stable callbacks | `React.memo`, `useCallback` |
| 10,000 rows in the DOM | Virtualise | Window of about 20 rows |
| Slow filter blocks typing | Lower its priority | `useDeferredValue` |
| Animation stutters | Animate transform | `transform: scaleX` |

Read the table from the left: find the symptom, then apply the fix in the same row. The key takeaway is the order. Start from the top rows, because they are cheap and fix the most common problems.

**Picture it:** Debounce is a shared auto in a small town. The driver waits until no new passenger has come for a while, then leaves. Throttle is a Mumbai local train. It leaves on a fixed schedule, no matter how many people run in.

| Transport | Performance idea |
|---|---|
| Shared auto waits for the last passenger | Debounce: run once after typing stops |
| Local train leaves every few minutes | Throttle: run at most once per window |
| Ticket checker sees only your coach | Virtualisation: render only visible rows |

Read each row as one transport picture for one technique. The key takeaway is the difference between the first two rows. Debounce waits for quiet, while throttle runs on a fixed beat.

**Block diagram:**

```mermaid
flowchart LR
  A["Keystroke"] --> B["Input state - local"]
  B --> C["useDebouncedValue 300 ms"]
  C --> D["fetch with abort"]
  B --> E["useDeferredValue"]
  E --> F["Filtered list - memo rows"]
  F --> G["Virtual window - about 20 rows"]
```

*What to notice:* the keystroke updates only the input at full speed. Network and the heavy list get slower, cheaper copies of the value.

**Debounce over time:**

```mermaid
sequenceDiagram
  participant U as User
  participant H as useDebouncedValue
  participant A as API
  U->>H: i at 0 ms, start 300 ms timer
  U->>H: ip at 100 ms, reset timer
  U->>H: iph at 200 ms, reset timer
  U->>H: iphone at 500 ms, reset timer
  H->>A: one request for iphone at 800 ms
```

1. The first key starts a 300 ms timer.
2. Each new key clears the old timer and starts a new one.
3. The keys keep coming every 100 ms, so the timer never fires.
4. The last key comes at 500 ms.
5. Nothing comes for 300 ms, so the timer fires at 800 ms and one request goes out.

**Watch it move:** typing "iphone", one key every 100 ms, delay 300 ms.

| Time | Input value | Timer | Requests sent |
|---|---|---|---|
| 0 ms | i | fires at 300 | 0 |
| 100 ms | ip | reset, fires at 400 | 0 |
| 300 ms | iph | reset, fires at 600 | 0 |
| 500 ms | iphone | reset, fires at 800 | 0 |
| 800 ms | iphone | fired | 1 |

Read one row per keystroke; the timer column moves forward each time. The key takeaway is the last column. Without debounce, there would be 6 requests instead of 1.

**Worked example:** 10,000 users search at the same moment, each typing 6 letters. Without debounce, that is 60,000 requests. With a 300 ms debounce, it is about 10,000 requests. That is 6 times less server load for the same results.

**Code walkthrough:**

```jsx
import { memo, useCallback, useEffect, useState } from 'react';

export function useDebouncedValue(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

const ProductRow = memo(function ProductRow({ product, onAdd }) {
  return (
    <li>
      {product.name} — ₹{product.price}
      <button onClick={() => onAdd(product.id)}>Add</button>
    </li>
  );
});

export function ProductList({ products, setCart }) {
  const onAdd = useCallback((id) => setCart((c) => [...c, id]), [setCart]);
  const rows = products.map((p) => <ProductRow key={p.id} product={p} onAdd={onAdd} />);
  return <ul>{rows}</ul>;
}
```

**What this code does, line by line:**
1. **Lines 3–10:** `useDebouncedValue` returns the value only after it stops changing for `delay` ms.
2. **Line 6:** each change starts a new timer that will copy the value.
3. **Line 7:** the cleanup clears the old timer. So only the last value in a burst survives.
4. **Lines 12–19:** `ProductRow` is wrapped in `memo`. It re-renders only when `product` or `onAdd` is a new reference.
5. **Line 22:** `useCallback` keeps `onAdd` the same function across renders. The functional update `(c) => ...` means it does not need `cart` as a dependency.
6. **Lines 23–24:** each row gets a stable `key` and stable props. A parent re-render no longer re-renders all rows.

> **Predict the output:** `ProductRow` logs "row" when it renders. The parent passes `onAdd={(id) => add(id)}` (a new arrow each render). The parent re-renders 5 times. With 100 rows, how many logs?

> **Answers:** 500 logs. `memo` compares props by reference, and a new arrow each render is a new reference. So every row re-renders every time. With `useCallback` (as in the code above), it would be 0 extra logs.

**Real use cases:**
- A food-delivery menu with 800 items lagged on cheap phones while searching. Debounce plus memo rows fixed the typing lag.
- A trading watchlist updates prices many times a second. Only the changed rows should re-render, which needs memo rows and stable ids.

**Product & business lens:**
- **Product feature:** search boxes, infinite feeds, live price lists on Zerodha or Groww, long order histories.
- **Business result:** faster interaction (INP, Interaction to Next Paint) keeps users in the funnel, and fewer requests lower API cost.
- **Cost of getting it wrong:** typing lag on budget phones makes users leave the search, which means lost orders.

**Where it breaks:**
- **Memo with unstable props.** Detect it: the Profiler shows rows still rendering. Fix: stable callbacks with `useCallback` and stable objects with `useMemo`.
- **Debounce that is too long.** 1,000 ms feels broken to users. Fix: use 200–400 ms and show a small loading hint.
- **Virtualising a 50-item list.** This adds complexity for no gain. Fix: virtualise only above a few thousand rows, and say that threshold out loud.

> **Quick check:**
> 1. Debounce or throttle for a search box?
> 2. Why animate `transform` instead of `width`?
> 3. What do you do before adding any `useMemo`?

> **Answers:** 1. Debounce — you want one request after the user stops typing, not one every 300 ms while they type. 2. `transform` skips layout and paint, so the browser only moves an existing layer — `width` makes it recompute positions every frame. 3. Measure with the React DevTools Profiler — so you fix the real slow part and can prove the fix worked.

> **Explain it back:** For a slow search I ___ the request, keep typing state ___ , memo heavy rows with ___ callbacks, and ___ lists with thousands of rows.

> **Answers:** debounce · local (low in the tree) · stable · virtualise — each step removes one kind of wasted work.

> **Draw from memory:** Close the book. Draw the C3 sequence for typing "a" then "ab", with the abort arrow. Then draw the C1 time plan with minutes. Check against the diagrams above.

# Part C — Machine-coding questions (problem, solution, dry run)

Questions are in the order Indian loops ask them: warm-ups (Q1–Q5), common widgets (Q6–Q17), advanced builds (Q18–Q25), then debug and custom-hook questions (Q26–Q29). Every solution uses React function components, hooks and plain JavaScript.

> **Fun fact:** `AbortController` reached browsers around 2017–2018 to cancel `fetch`. Node.js made it a global in v15 (2020), so the same cancel code now runs on both sides.

## Q1. Build a counter with increment, decrement and reset
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · Mid-product · GCC` · `Also: Dubai · EU`

**Problem:** Build a `Counter` component. It shows a number, starting at `initial` (default 0). Buttons: `+`, `−` and `Reset`. A "step" input changes how much each click adds. The count must stay between `min` (0) and `max` (10). Props example: `<Counter min={0} max={10} initial={0} />`.

**What the interviewer is testing:** This is the blank-file warm-up. The interviewer checks that you know `useState` well, and that you use the functional update form when the next value depends on the old one. They also watch for limits (min and max), disabled buttons, and a value that screen readers announce. A strong candidate also shows the `useReducer` version and explains when it is better.

**Round plan (60–90 min):** In the first 10 minutes, the counter must work: show the value, `+`, `−` and `Reset`. In the middle, add the step input and the min/max clamp, and show the "+3" batching bug and its fix. Use the last 20 minutes for the `useReducer` version, the disabled states, `aria-live`, and a short walkthrough of trade-offs. In most loops, this warm-up takes 10–15 minutes and a bigger task follows.

**Component tree and state shape:**

```mermaid
flowchart TD
  A["App"] --> B["Counter - owns count, step"]
  B --> C["Value text - aria-live"]
  B --> D["Minus and Plus buttons"]
  B --> E["Reset button"]
  B --> F["Step input"]
```

*What to notice:* only `Counter` owns state; every child just reads `count` or `step` and calls a setter.

**State flow:** the user clicks `+` once with step 1.

```mermaid
sequenceDiagram
  participant U as User
  participant B as Plus button
  participant C as Counter
  participant R as React
  U->>B: clicks plus
  B->>C: change with delta 1
  C->>R: setCount with c to clamp of c plus 1
  R->>R: runs updater with c equal to 0
  R->>C: re-render with count 1
  C->>U: shows Count 1 and announces it
```

1. The user clicks the `+` button.
2. The click handler calls `change(step)` with the current step, which is 1.
3. `change` calls `setCount` with an updater function, not a fixed number.
4. React runs the updater with the latest committed value, 0, and gets 1.
5. React re-renders `Counter` with `count = 1`.
6. The screen shows "Count: 1", and the `aria-live` region makes a screen reader say it.

**Approach in plain English:** Start with one piece of state, `count`. A click does not change `count` directly. It asks React to schedule an update, and React re-renders later with the new value. This is the key idea behind the whole question.

There are two ways to ask for an update. `setCount(count + 1)` says "set it to the number I saw in this render". `setCount((c) => c + 1)` says "take whatever the latest value is and add 1". When you call the setter many times in one click, React batches the calls. With the first form, all three calls see the same old `count`, so the result goes up by 1, not 3. With the updater form, each call gets the result of the previous one, so it goes up by 3.

Next, add `step` as a second piece of state. Keep the value inside limits with a small `clamp` helper. Disable `+` when the count is at `max`, and `−` when it is at `min`. When the logic grows (step, min, max, reset, maybe undo), move to `useReducer`. A reducer puts every rule in one pure function that you can test without React.

In simple words: keep one number in state, and always change it with an updater so every click uses the latest value.

**Solution — part 1: counter with step and clamp**

```jsx
import { useState } from 'react';

const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

export function Counter({ min = 0, max = 10, initial = 0 }) {
  const [count, setCount] = useState(initial);
  const [step, setStep] = useState(1);

  const change = (delta) => setCount((c) => clamp(c + delta, min, max));

  return (
    <div>
      <p aria-live="polite">Count: {count}</p>
      <button onClick={() => change(-step)} disabled={count <= min}>
        − {step}
      </button>
      <button onClick={() => change(step)} disabled={count >= max}>
        + {step}
      </button>
      <button onClick={() => setCount(initial)}>Reset</button>
      <label>
        Step
        <input type="number" min="1" value={step}
          onChange={(e) => setStep(Math.max(1, Number(e.target.value) || 1))} />
      </label>
    </div>
  );
}
```

**What this code does, line by line:**
1. **Line 3:** `clamp` keeps any number between `min` and `max`. We keep it outside the component because it does not need props or state, so it is not re-created on every render.
2. **Lines 5–7:** `count` and `step` are the only two pieces of state. Everything else on screen is computed from them.
3. **Line 9:** `change` uses the updater form `(c) => …`. React passes the latest value as `c`, so many quick clicks never read an old number.
4. **Line 13:** the `aria-live="polite"` paragraph makes screen readers announce the new value after each click, without stealing focus.
5. **Lines 14–19:** the `−` and `+` buttons disable at the limits. Disabling only at the exact limit is friendlier than disabling early, because `clamp` already handles the last partial step (8 + 5 becomes 10).
6. **Line 20:** `Reset` sets a fixed value, so the plain form `setCount(initial)` is correct here. It does not depend on the old count.
7. **Lines 21–25:** the step input turns the text into a number. `|| 1` and `Math.max(1, …)` stop an empty box or 0 from creating a step of 0 or `NaN`.

**Solution — part 2: the "+3" batching bug and its fix**

```jsx
function addThreeWrong() {
  setCount(count + 1); // each call sees count from this render
  setCount(count + 1);
  setCount(count + 1);
}

function addThreeRight() {
  setCount((c) => c + 1); // each call gets the previous result
  setCount((c) => c + 1);
  setCount((c) => c + 1);
}
```

**What this code does, line by line:**
1. **Lines 1–5:** all three calls read `count` from the same render, say 1. So React queues "set to 2" three times, and the final value is 2, not 4.
2. **Lines 7–11:** React queues three updater functions. It runs them in order: 1 → 2, 2 → 3, 3 → 4. The final value is 4.
3. **Why it matters:** React 18+ batches all updates inside one event (and also in timeouts and promises), then renders once. So the value you read in the handler never changes during the handler.

**Solution — part 3: the `useReducer` version**

```jsx
import { useReducer } from 'react';

function counterReducer(state, action) {
  switch (action.type) {
    case 'inc':
      return { ...state, count: Math.min(state.max, state.count + state.step) };
    case 'dec':
      return { ...state, count: Math.max(state.min, state.count - state.step) };
    case 'reset':
      return { ...state, count: state.initial };
    case 'setStep':
      return { ...state, step: Math.max(1, action.step || 1) };
    default:
      throw new Error(`Unknown action: ${action.type}`);
  }
}

const INITIAL = { count: 0, step: 1, min: 0, max: 10, initial: 0 };

export function ReducerCounter() {
  const [state, dispatch] = useReducer(counterReducer, INITIAL);
  return (
    <div>
      <p aria-live="polite">Count: {state.count}</p>
      <button onClick={() => dispatch({ type: 'inc' })}>+ {state.step}</button>
      <button onClick={() => dispatch({ type: 'dec' })}>− {state.step}</button>
      <button onClick={() => dispatch({ type: 'reset' })}>Reset</button>
    </div>
  );
}
```

**What this code does, line by line:**
1. **Lines 3–16:** the reducer is a pure function: `(old state, action) → new state`. Every rule (clamp, reset, valid step) lives here, so the buttons only describe *what happened*, not *how to change state*.
2. **Lines 5–8:** `inc` and `dec` clamp inside the reducer. A reducer always gets the latest state, so the "+3" bug cannot happen even if you dispatch three times.
3. **Line 12:** `setStep` guards against 0 or `NaN`, the same rule as part 1, now in one place.
4. **Lines 13–14:** an unknown action throws. A typo like `'incr'` fails loudly in development instead of doing nothing silently.
5. **Line 18:** the initial state lives outside the component, so it is not rebuilt on each render.
6. **Lines 20–29:** the component only reads `state` and dispatches actions. You can unit-test `counterReducer` with plain `node:assert`, no React needed.

**Dry run:** `min = 0`, `max = 10`, starting at 0.

| Step | User action | State after | Screen shows |
|---|---|---|---|
| 1 | Click `+` (step 1) | count 1, step 1 | Count: 1 |
| 2 | Click "+3 wrong" | 3 updates all "set to 2" → count 2 | Count: 2 |
| 3 | Click "+3 right" | updaters 2→3→4→5 → count 5 | Count: 5 |
| 4 | Type 5 in Step | count 5, step 5 | buttons read "+ 5" and "− 5" |
| 5 | Click `+` | clamp(5 + 5) = 10 | Count: 10, `+` disabled |
| 6 | Click `Reset` | count 0, step 5 | Count: 0, `−` disabled |

Read the table row by row: each row is one click, and "State after" is what React holds after it re-renders. The key takeaway is rows 2 and 3. Both buttons call the setter three times, but only the updater form adds 3. Row 5 shows why `clamp` matters: without it, the count would become 10 only by luck.

**Edge cases & accessibility:**
- The step input can be empty while the user is typing. `Number('')` is 0, so we fall back to 1; otherwise every click would add nothing and look broken.
- Use real `<button>` elements, not clickable `<div>`s. Buttons get keyboard focus, Enter and Space for free, and the `disabled` state is announced.
- The `−` sign is a real minus character with text "− 1". If you show only an icon, add `aria-label="Decrease by 1"` so a screen reader does not say "button".
- If `initial` is outside `min` and `max`, clamp it once in `useState(() => clamp(initial, min, max))`. Otherwise the first render shows an invalid value.

**Follow-ups & traps:**
- **"Why does +3 add only 1?"** The wrong idea is "React is slow to update". The real reason is that `count` is a constant inside one render, and React batches the three calls. Use the updater form whenever the next value depends on the old value.
- **"Can I just use `useRef` for the count?"** Changing a ref does not re-render, so the screen would not update. Use `useState` for anything shown on screen, and `useRef` only for values like timer ids.
- **"When would you pick `useReducer`?"** Many people say "only for big apps". The better rule: pick it when several actions change the same state together, or when the next state depends on rules you want to test. The counter with step, min, max and reset is already a good fit.
- **"Make the count survive a page refresh."** Read `localStorage` in a lazy initialiser and write in a `useEffect`. Q2 shows this pattern in full, including the server-rendering trap.

> **Say it in the interview (30 sec):** "I keep two pieces of state, `count` and `step`, and compute everything else. For `+` and `−` I use the updater form, `setCount(c => …)`, because React batches updates and a plain `count + 1` reads a stale value — three calls would add only 1. I clamp between min and max and disable the buttons at the limits. The value sits in an `aria-live` region so screen readers announce it. If more rules come in, I move to `useReducer`, so all the rules live in one pure, testable function."

## Q2. Build a todo app: add, edit, delete, toggle, filter (all / active / done), and save it in localStorage
`★★★ Must-know` · `Asked ~80/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Problem:** Build a todo app. The user can add a task, edit its text (double-click or an Edit button), delete it, and mark it done. Filter buttons show All, Active or Done, and a footer shows "N left". The list must survive a page refresh using `localStorage`. One todo looks like `{ "id": "b1f…", "text": "Pay electricity bill", "done": false }`.

**What the interviewer is testing:** This is the most common React warm-up in Indian loops. The interviewer checks immutable updates (no `push`, no direct mutation), a clean state shape, and derived data (the filtered list is not stored). They also check stable `key`s, a reducer for many actions, and safe use of `localStorage`. Accessibility shows up as labels on inputs and clear names on icon buttons.

**Round plan (60–90 min):** In the first 10 minutes, add and list must work with a plain array in state. In the middle, add toggle, delete, filters, the "N left" count, then move the logic into a reducer. Spend the next block on inline edit and `localStorage`. Use the last 20 minutes for edge cases (empty text, corrupt storage, Escape to cancel), labels and `aria-pressed`, and a walkthrough of why the filtered list is derived.

**Component tree and state shape:**

```mermaid
flowchart TD
  A["App"] --> B["TodoApp - owns todos via reducer, filter, new text"]
  B --> C["AddForm - input and Add button"]
  B --> D["TodoList - receives visible todos"]
  D --> E["TodoItem - owns editing, draft"]
  B --> F["Footer - N left, filter buttons, Clear done"]
  B --> G["localStorage - saved after each change"]
```

*What to notice:* `todos` and `filter` live in `TodoApp`; the edit draft lives in each `TodoItem`, so typing an edit re-renders only that one item.

**State flow:** the user toggles "Pay electricity bill" while the filter is "Active".

```mermaid
sequenceDiagram
  participant U as User
  participant I as TodoItem
  participant R as todosReducer
  participant A as TodoApp
  participant S as localStorage
  U->>I: ticks the checkbox
  I->>R: dispatch toggle with id
  R->>A: new todos array with done true
  A->>A: recompute visible and N left
  A->>S: effect saves JSON
  A->>U: item disappears from Active list
```

1. The user ticks the checkbox next to the task.
2. `TodoItem` dispatches `{ type: 'toggle', id }`; it does not change anything itself.
3. The reducer returns a new array where only that todo is a new object with `done: true`.
4. `TodoApp` re-renders and recomputes `visible` (Active filter) and the "N left" count from the new array.
5. The `useEffect` that watches `todos` writes the array to `localStorage` after the render.
6. The item leaves the Active list, and the count drops by one.

**Approach in plain English:** First decide the state. The real data is the list of todos and the selected filter. The new-task text is form state. The filtered list and the "N left" count are *derived*: you compute them from `todos` and `filter` in every render. If you stored the filtered list too, you would have two copies that can drift apart (see C2).

Many actions change the same list: add, toggle, edit, delete, clear done. So we use `useReducer`. Each action is a small object like `{ type: 'toggle', id }`. The reducer returns a new array and never mutates the old one. React compares references, so a mutated array would not re-render.

Ids must be stable and unique. We create them with `crypto.randomUUID()` *when we dispatch*, not inside the reducer. Reducers must be pure, and React may call them twice in development (StrictMode). Use the id as the `key`, never the array index.

For saving, read `localStorage` once, lazily, when the reducer starts. Write it back in a `useEffect` whenever `todos` changes. Wrap both in `try/catch`, because storage can hold bad JSON or be full.

Inline edit is local state in each item: `editing` and `draft`. Enter or blur saves, Escape cancels. An empty edit restores the old text instead of saving a blank task.

In simple words: the reducer holds every rule, the list on screen is computed from todos and filter, and localStorage only mirrors the state.

**Solution — part 1: reducer and filters**

```jsx
export function todosReducer(todos, action) {
  switch (action.type) {
    case 'add':
      return [...todos, { id: action.id, text: action.text, done: false }];
    case 'toggle':
      return todos.map((t) => (t.id === action.id ? { ...t, done: !t.done } : t));
    case 'edit':
      return todos.map((t) => (t.id === action.id ? { ...t, text: action.text } : t));
    case 'remove':
      return todos.filter((t) => t.id !== action.id);
    case 'clearDone':
      return todos.filter((t) => !t.done);
    default:
      throw new Error(`Unknown action: ${action.type}`);
  }
}

export const FILTERS = {
  all: () => true,
  active: (t) => !t.done,
  done: (t) => t.done,
};
```

**What this code does, line by line:**
1. **Lines 1–2:** the reducer takes the current list and one action, and returns the next list. It has no side effects, so it is easy to test.
2. **Lines 3–4:** `add` copies the old array and appends a new object. The id comes in the action, so the reducer stays pure.
3. **Lines 5–8:** `toggle` and `edit` use `map`. Only the matching todo becomes a new object; the others keep the same reference, which lets `React.memo` skip them later.
4. **Lines 9–12:** `remove` and `clearDone` use `filter`, which always returns a new array.
5. **Lines 13–14:** an unknown action type throws, so a typo shows up at once in development.
6. **Lines 18–22:** `FILTERS` maps each filter name to a test function. The footer builds its buttons from these keys, so adding a filter is one line.

**Solution — part 2: load and save with localStorage**

```jsx
import { useEffect, useReducer } from 'react';

const STORAGE_KEY = 'todos:v1';

function loadTodos() {
  if (typeof window === 'undefined') return []; // server render: no storage
  try {
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return []; // corrupt JSON must not crash the app
  }
}

export function usePersistentTodos() {
  const [todos, dispatch] = useReducer(todosReducer, undefined, loadTodos);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    } catch (err) {
      console.warn('Could not save todos', err); // quota full or blocked
    }
  }, [todos]);

  return [todos, dispatch];
}
```

**What this code does, line by line:**
1. **Line 3:** the key has a version, `v1`. If the todo shape changes later, you bump it to `v2` and old data cannot break the new code.
2. **Line 6:** on a server (Next.js), `window` does not exist. Returning `[]` avoids a crash during server rendering.
3. **Lines 7–12:** `getItem` returns `null` the first time, and `JSON.parse(null)` is `null`, so `Array.isArray` gives `[]`. Bad JSON throws, and the `catch` also gives `[]`.
4. **Line 16:** the third argument of `useReducer` is a lazy initialiser. React calls `loadTodos` once, on the first render, not on every render.
5. **Lines 18–24:** the effect runs after each render where `todos` changed, and writes the whole list. `setItem` can throw when storage is full (about 5 MB per origin in most browsers) or blocked, so we only warn.
6. **Line 26:** the hook returns the same pair as `useReducer`, so the component does not know storage exists.

**Solution — part 3: the app component**

```jsx
import { useMemo, useState } from 'react';

export function TodoApp() {
  const [todos, dispatch] = usePersistentTodos();
  const [filter, setFilter] = useState('all');
  const [text, setText] = useState('');
  const visible = useMemo(() => todos.filter(FILTERS[filter]), [todos, filter]);
  const left = todos.filter((t) => !t.done).length;

  function onSubmit(e) {
    e.preventDefault();
    const clean = text.trim();
    if (!clean) return;
    dispatch({ type: 'add', id: crypto.randomUUID(), text: clean });
    setText('');
  }

  return (
    <section>
      <form onSubmit={onSubmit}>
        <label htmlFor="new-todo">New task</label>
        <input id="new-todo" value={text} onChange={(e) => setText(e.target.value)} />
        <button type="submit">Add</button>
      </form>
      <ul>{visible.map((t) => <TodoItem key={t.id} todo={t} dispatch={dispatch} />)}</ul>
      <footer>
        <span>{left} left</span>
        {Object.keys(FILTERS).map((f) => (<button key={f}
          aria-pressed={filter === f} onClick={() => setFilter(f)}>{f}</button>
        ))}
        <button onClick={() => dispatch({ type: 'clearDone' })}>Clear done</button>
      </footer>
    </section>
  );
}
```

**What this code does, line by line:**
1. **Lines 4–6:** three pieces of state: the todos (from our hook), the filter name, and the new-task text.
2. **Line 7:** `visible` is derived. `useMemo` recomputes it only when `todos` or `filter` changes, so typing in the input does not refilter a long list.
3. **Line 8:** "N left" is also derived. It is cheap, so no `useMemo` is needed.
4. **Lines 10–16:** a `<form>` with `onSubmit` makes the Enter key work for free. We trim, ignore empty text, create the id here, and clear the box.
5. **Lines 20–24:** the `<label htmlFor>` gives the input an accessible name. Screen readers say "New task, edit text".
6. **Line 25:** each item gets `key={t.id}`. `dispatch` is stable across renders, so it is safe to pass down.
7. **Lines 28–30:** filter buttons are built from `FILTERS`. `aria-pressed` tells assistive tech which filter is on.
8. **Line 31:** "Clear done" is one action; the reducer does the work.

**Solution — part 4: one item with inline edit**

```jsx
import { useRef, useState } from 'react';

function TodoItem({ todo, dispatch }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(todo.text);
  const cancelled = useRef(false);

  const startEdit = () => { setDraft(todo.text); setEditing(true); };
  function finish() {
    const clean = draft.trim();
    if (!cancelled.current && clean) dispatch({ type: 'edit', id: todo.id, text: clean });
    cancelled.current = false;
    setEditing(false);
  }
  function onKeyDown(e) {
    if (e.key === 'Enter') e.currentTarget.blur();
    if (e.key === 'Escape') { cancelled.current = true; e.currentTarget.blur(); }
  }

  if (editing) {
    return (
      <li>
        <input aria-label="Edit task" value={draft} autoFocus onBlur={finish}
          onChange={(e) => setDraft(e.target.value)} onKeyDown={onKeyDown} />
      </li>
    );
  }
  return (
    <li>
      <input type="checkbox" id={`t-${todo.id}`} checked={todo.done}
        onChange={() => dispatch({ type: 'toggle', id: todo.id })} />
      <label htmlFor={`t-${todo.id}`} onDoubleClick={startEdit}>{todo.text}</label>
      <button onClick={startEdit} aria-label={`Edit ${todo.text}`}>Edit</button>
      <button onClick={() => dispatch({ type: 'remove', id: todo.id })}
        aria-label={`Delete ${todo.text}`}>×</button>
    </li>
  );
}
```

**What this code does, line by line:**
1. **Lines 4–6:** `editing` and `draft` are local to one item, so typing an edit re-renders only this `<li>`. `cancelled` is a ref because it does not affect the screen.
2. **Line 8:** `startEdit` copies the latest text into the draft every time edit mode opens, so an old draft never shows up.
3. **Lines 9–14:** `finish` is the single exit from edit mode. It saves only if the user did not press Escape and the text is not empty. An empty edit simply keeps the old text.
4. **Lines 15–18:** Enter and Escape both call `blur()`, so all paths go through `onBlur → finish`. This avoids saving twice (once on Enter, once on blur).
5. **Lines 20–26:** in edit mode the item shows one input with `autoFocus`, so keyboard users can type at once.
6. **Lines 28–31:** the checkbox and label are linked by `id`, so clicking the text also ticks the box. Ids use the todo id, which is unique.
7. **Lines 32–34:** icon-like buttons get `aria-label`s with the task name, so a screen reader says "Delete Pay electricity bill", not just "times".

**Dry run:** starting from an empty list and empty storage.

| Step | User action | todos after | Screen shows |
|---|---|---|---|
| 1 | Add "Pay electricity bill" | [A done:false] | 1 item, "1 left" |
| 2 | Add "Book IRCTC ticket" | [A, B] | 2 items, "2 left" |
| 3 | Tick B | [A, B done:true] | B struck out, "1 left" |
| 4 | Click Active | same todos, filter active | only A shows |
| 5 | Double-click A, type "Pay BESCOM bill", Enter | A text changed | "Pay BESCOM bill" |
| 6 | Refresh page | loaded from storage | same 2 items, filter back to All |

Each row is one user action, and the "todos after" column is what the reducer returned. Notice step 4: the filter changes but `todos` does not, so nothing is written to storage. Step 6 shows that `filter` was not saved; that is a product choice you should say out loud (save it in the URL if it must survive).

**Edge cases & accessibility:**
- Blank or space-only text is ignored on add, and restores the old text on edit. Saving blank tasks makes ghost rows that users cannot read.
- Corrupt or old-format storage falls back to `[]` instead of a white screen. A bad `JSON.parse` during the first render would crash the whole app.
- Very long text should wrap with CSS (`overflow-wrap: anywhere`). Otherwise one long URL breaks the layout on mobile.
- After delete, focus is lost because the button is removed. A good fix is to move focus to the next item or to the input, so keyboard users do not start again from the top.
- Filter buttons use `aria-pressed`, and the "N left" text can sit in an `aria-live="polite"` region, so screen reader users hear the count change.

**Follow-ups & traps:**
- **"Why not use the index as the key?"** People think the index is fine because the list renders. But when you delete item 0, item 1 gets key 0 and React reuses item 0's DOM and local state. An item that was in edit mode would now show the wrong task. Use a stable id.
- **"Why not keep `filteredTodos` in state?"** It feels faster, but now there are two copies of the truth. When you toggle a todo, you must remember to update both, and one day you will forget. Derive it with `useMemo` instead (see C2).
- **"Why not generate the id in the reducer?"** It seems neat, but reducers must be pure. In StrictMode React calls the reducer twice in development, so you would get two different ids for one add. Create the id in the event handler and pass it in the action.
- **"Make the storage logic reusable."** Extract a generic `useLocalStorage(key, initial)` that returns `[value, setValue]`, with the same lazy read and effect write. Add a `storage` event listener if two tabs must stay in sync, because a write in one tab does not update the other tab's state.
- **"The list has 5,000 todos and typing lags."** Typing in the new-task box already does not refilter, thanks to `useMemo`. Wrap `TodoItem` in `React.memo` (unchanged todos keep their reference), and virtualise if it is still slow (see Q22).

> **Say it in the interview (30 sec):** "I keep `todos` in a reducer and `filter` in state, and derive the visible list and the 'N left' count, so there is one source of truth. The reducer is pure and immutable; I create ids with `crypto.randomUUID()` in the handler and use them as keys, never the index. I load from `localStorage` with a lazy initialiser inside `try/catch` and save in an effect. Edit state lives in each item, so typing an edit re-renders one row. Labels, `aria-pressed` on filters and named delete buttons cover accessibility."

## Q3. Build an accordion — only one panel open at a time, then allow many open
`★★★ Must-know` · `Asked ~60/100 (est.)` · `India: Service · Mid-product · GCC` · `Also: Dubai · EU`

**Problem:** Build an `Accordion` for an FAQ page, like a bank's "Loans FAQ". It gets `items`, for example `[{ "id": "emi", "title": "How is EMI calculated?", "content": "…" }]`. Clicking a title opens its panel. By default only one panel is open; clicking another closes the first. With `allowMultiple`, many panels can stay open.

**What the interviewer is testing:** The interviewer checks your state shape: one open id, or a set of open ids. They check that you update a `Set` immutably and switch modes with one flag. They also look for correct ARIA: a button inside a heading, `aria-expanded`, `aria-controls`, and panels linked back to their buttons. A good follow-up is "make it controlled", which tests how reusable components are built.

**Round plan (60–90 min):** In the first 10 minutes, clicking a title must show and hide its panel. In the middle, add single versus multiple mode with one `Set`, and add unique ids with `useId`. Use the last 20 minutes for keyboard and ARIA checks, the controlled version, and the animation trap. Often the interviewer moves on to tabs (Q4) right after.

**Component tree and state shape:**

```mermaid
flowchart TD
  A["FaqPage"] --> B["Accordion - owns openIds Set"]
  B --> C["Item 1 - heading and button"]
  B --> D["Item 1 panel - region"]
  B --> E["Item 2 - heading and button"]
  B --> F["Item 2 panel - region"]
```

*What to notice:* items are dumb; they read `openIds.has(id)` and call `toggle(id)`. Only the accordion owns state.

**State flow:** single mode, panel "emi" is open, the user clicks "prepay".

```mermaid
sequenceDiagram
  participant U as User
  participant B as Prepay button
  participant A as Accordion
  participant R as React
  U->>B: clicks How do I prepay
  B->>A: toggle prepay
  A->>R: setOpenIds with updater
  R->>A: updater builds new empty Set then adds prepay
  A->>U: emi panel hides and prepay panel shows
```

1. The user clicks the "How do I prepay?" button.
2. The button calls `toggle('prepay')`.
3. `toggle` calls `setOpenIds` with an updater function.
4. In single mode, the updater starts from a new empty `Set`, so "emi" is dropped, and then adds "prepay".
5. React re-renders: "emi" gets `hidden`, "prepay" becomes visible, and `aria-expanded` flips on both buttons.

**Approach in plain English:** Start with the question: "what is the smallest state that describes the screen?" It is the set of open item ids. A `Set` handles both modes. Single mode means the set holds at most one id; multiple mode means it can hold many.

React only re-renders when the state reference changes. So you must never call `openIds.add()` on the current set. Always build a new `Set`, change it, and return it. In multiple mode, copy the old set. In single mode, start from an empty set, so opening one closes the others. If the clicked id was already open, we delete it, so clicking an open panel closes it in both modes.

Each button and panel needs a unique id for ARIA. If two accordions are on one page, hard-coded ids would clash. `useId` gives a unique prefix per accordion instance.

For accessibility, the title is a real `<button>` inside a heading. The button has `aria-expanded` and `aria-controls`. The panel has `role="region"` and `aria-labelledby` pointing to its button. Closed panels use the `hidden` attribute, so screen readers and Tab skip them.

In simple words: keep a set of open panel ids; single mode allows at most one id in the set.

**Solution — part 1: state and toggle**

```jsx
import { useId, useState } from 'react';

export function Accordion({ items, allowMultiple = false }) {
  const [openIds, setOpenIds] = useState(() => new Set());
  const baseId = useId();

  function toggle(id) {
    setOpenIds((prev) => {
      const next = allowMultiple ? new Set(prev) : new Set();
      if (prev.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }
  // render continues in part 2
```

**What this code does, line by line:**
1. **Line 4:** state starts as an empty `Set`. The lazy form `() => new Set()` creates it once, not on every render.
2. **Line 5:** `useId` returns a prefix unique to this accordion instance, also stable between server and client render.
3. **Line 8:** the updater form gets the latest set, so two fast clicks never work on an old value.
4. **Line 9:** this one line holds the whole mode switch. Multiple mode copies the old set; single mode starts empty, which closes every other panel.
5. **Lines 10–11:** if the clicked id was open, remove it (close); otherwise add it (open). We check `prev`, because in single mode `next` is empty.
6. **Line 12:** we return a brand new `Set`, so React sees a new reference and re-renders.

**Solution — part 2: render with ARIA**

```jsx
  return (
    <div className="accordion">
      {items.map((item) => {
        const isOpen = openIds.has(item.id);
        const btnId = `${baseId}-btn-${item.id}`;
        const panelId = `${baseId}-panel-${item.id}`;
        return (
          <div key={item.id}>
            <h3>
              <button id={btnId} type="button" aria-expanded={isOpen}
                aria-controls={panelId} onClick={() => toggle(item.id)}>
                {item.title}
              </button>
            </h3>
            <div id={panelId} role="region" aria-labelledby={btnId} hidden={!isOpen}>
              {item.content}
            </div>
          </div>
        );
      })}
    </div>
  );
}
```

**What this code does, line by line:**
1. **Line 4:** `isOpen` is derived from the set in each render. We do not keep a separate boolean per item.
2. **Lines 5–6:** ids combine the instance prefix and the item id, so two accordions on one page never share ids.
3. **Lines 9–14:** the heading gives page structure (screen reader users jump by headings). The `<button>` gives keyboard focus, Enter and Space. `aria-expanded` says "expanded" or "collapsed".
4. **Line 15:** `role="region"` with `aria-labelledby` names the panel by its title. `hidden` removes closed panels from view, from Tab order and from the accessibility tree.
5. **Line 8:** the key is the item id, so reordering items keeps the right open state.

**Solution — part 3: controlled or uncontrolled**

```jsx
function useControllable(value, onChange, initial) {
  const [inner, setInner] = useState(initial);
  const isControlled = value !== undefined;
  const current = isControlled ? value : inner;

  function set(next) {
    if (!isControlled) setInner(next);
    onChange?.(next);
  }
  return [current, set];
}

// Inside Accordion({ items, allowMultiple, openIds: openProp, onChange }):
// const [openIds, setOpenIds] = useControllable(openProp, onChange, new Set());
// toggle(id) builds `next` from openIds (as in part 1) and calls setOpenIds(next)
```

**What this code does, line by line:**
1. **Lines 1–4:** the hook keeps its own state, but if the parent passes `value`, the parent's value wins. That is the "controlled" mode, like `<input value>`.
2. **Lines 6–9:** `set` updates inner state only when uncontrolled, and always tells the parent through `onChange`. So the parent can save open panels in the URL or analytics.
3. **Lines 13–15:** the accordion uses it in place of `useState`. In controlled mode the updater form is not available, so `toggle` builds `next` from the current `openIds` value.

**Dry run:** single mode first, then `allowMultiple`.

| Step | User action | openIds after | Screen shows |
|---|---|---|---|
| 1 | Page loads | {} | all panels closed |
| 2 | Click "EMI" | {emi} | EMI open |
| 3 | Click "Prepay" (single) | {prepay} | EMI closed, Prepay open |
| 4 | Click "Prepay" again | {} | all closed |
| 5 | Switch to allowMultiple, click EMI then Prepay | {emi, prepay} | both open |

Read each row as one click and the set React holds after it. Rows 3 and 4 show the two rules of `toggle`: single mode drops others, and clicking an open item closes it. Row 5 shows that the same function supports both modes; only the starting set changes.

**Edge cases & accessibility:**
- Empty `items` should render nothing or a "No FAQs yet" line. Rendering an empty wrapper with a heading can confuse screen readers.
- If items load later from an API, ids in `openIds` may point to removed items. That is harmless, because `has` just returns false, but you can clean them in an effect if you persist the set.
- Do not put the click handler on the `<h3>` or a `<div>`. Only a `<button>` gets focus and Enter/Space by default.
- Heading level must fit the page. Accept a `headingLevel` prop if the accordion can sit under an `h2` or an `h3`.
- Optional: Arrow Up/Down to move between headers. It is a nice extra from the WAI-ARIA pattern, but Tab is enough for a pass.

**Follow-ups & traps:**
- **"Why not one `openIndex` number?"** It works for single mode, but multiple mode needs a list. And indexes break when items are reordered or filtered. A `Set` of ids handles both modes and survives reordering.
- **"Can I call `prev.add(id)` and return `prev`?"** No. You mutated the old set and returned the same reference, so React thinks nothing changed and skips the render. Always return a new `Set`.
- **"Animate the open and close."** You cannot animate `height: auto` with plain CSS transitions in most browsers, and `hidden` removes the element at once. Use a CSS grid trick (`grid-template-rows: 0fr` to `1fr`) or measure `scrollHeight`, and switch to `aria-hidden` plus `inert` during the animation. Also respect `prefers-reduced-motion`.
- **"Why `useId` and not `Math.random()`?"** Random ids differ between server and client renders, which breaks hydration. They also change on each render, so `aria-controls` points nowhere. `useId` is stable and SSR-safe.

> **Say it in the interview (30 sec):** "My state is one `Set` of open ids. `toggle` uses the updater form and returns a new set: in multiple mode it copies the old one, in single mode it starts empty, so opening one closes the rest. Each title is a button inside a heading with `aria-expanded` and `aria-controls`, and each panel is a region labelled by its button and uses `hidden` when closed. I use `useId` so two accordions never share ids. To make it reusable, I support a controlled `openIds` plus `onChange`, like a normal input."

## Q4. Build a tabs component with keyboard support
`★★☆ Should-know` · `Asked ~55/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU · US`

**Problem:** Build `Tabs` for a banking dashboard with tabs "Accounts", "Cards" and "Loans". Props: `tabs` like `[{ "id": "acc", "label": "Accounts", "content": <Accounts /> }]` and an optional `defaultIndex`. Clicking a tab shows its panel. With the keyboard, Arrow Left/Right move between tabs (wrapping), and Home/End jump to the first and last tab.

**What the interviewer is testing:** The interviewer checks one piece of state (the active index) and correct ARIA roles: `tablist`, `tab`, `tabpanel`. The key skill is the *roving tabindex*: only the active tab is in the Tab order, and arrows move between tabs. They also check that you can move focus with refs, and that you know the trade-off between mounting all panels or only the active one.

**Round plan (60–90 min):** In the first 10 minutes, clicking a tab must switch the panel. In the middle, add roles, ids with `useId`, and the roving tabindex with arrow, Home and End keys. Use the last 20 minutes for focus handling, the "keep panels mounted or not" trade-off, syncing to the URL, and a quick screen reader check.

**Component tree and state shape:**

```mermaid
flowchart TD
  A["Dashboard"] --> B["Tabs - owns active index, tab refs"]
  B --> C["Tablist - handles arrow keys"]
  C --> D["Tab buttons - tabIndex 0 only on active"]
  B --> E["Panels - hidden unless active"]
```

*What to notice:* the key handler sits once on the tablist, not on every tab; the refs array lets it move real focus.

**State flow:** "Cards" is active and focused; the user presses Arrow Right.

```mermaid
sequenceDiagram
  participant U as User
  participant L as Tablist
  participant T as Tabs
  participant D as DOM
  U->>L: presses Arrow Right on Cards
  L->>T: onKeyDown computes next index 2
  T->>T: setActive 2
  T->>D: focus tab ref 2
  T->>U: Loans tab selected and Loans panel shown
```

1. The user presses Arrow Right while the "Cards" tab (index 1) has focus.
2. The tablist's `onKeyDown` looks up the move for `ArrowRight` and gets index 2.
3. It calls `setActive(2)`, which schedules a re-render.
4. It also calls `.focus()` on the third tab button, using the refs array.
5. React re-renders: "Loans" has `aria-selected="true"` and `tabIndex=0`, and its panel is no longer hidden.

**Approach in plain English:** The state is a single number: which tab is active. Everything else is derived. A tab is selected if its index equals `active`, and a panel is hidden if its index does not.

The keyboard rule comes from the WAI-ARIA tabs pattern. Tab should enter the tab list once and then leave it, not stop on every tab. So the active tab gets `tabIndex={0}` and the others get `-1`. Inside the list, Arrow keys move. This is called a *roving tabindex*, because the 0 "roves" to whichever tab is active.

When an arrow key changes the tab, focus must also move, or the keyboard user would be stuck on the old button. We keep an array of button refs and call `.focus()` on the new one. The ref callback must use braces, because React 19 treats a returned value as a cleanup function.

Each tab and panel gets linked ids: the tab's `aria-controls` points to its panel, and the panel's `aria-labelledby` points back to its tab. We render all panels and hide the inactive ones, so these ids always exist and panel state (like a half-filled form) is kept.

In simple words: one number says which tab is active, and arrow keys change that number and move focus with it.

**Solution — part 1: state and keyboard**

```jsx
import { useId, useRef, useState } from 'react';

export function Tabs({ tabs, defaultIndex = 0, label = 'Sections' }) {
  const [active, setActive] = useState(() =>
    Math.min(Math.max(0, defaultIndex), tabs.length - 1));
  const tabRefs = useRef([]);
  const baseId = useId();

  function select(i) {
    setActive(i);
    tabRefs.current[i]?.focus();
  }

  function onKeyDown(e) {
    const last = tabs.length - 1;
    const moves = {
      ArrowRight: active === last ? 0 : active + 1,
      ArrowLeft: active === 0 ? last : active - 1,
      Home: 0,
      End: last,
    };
    if (!(e.key in moves)) return;
    e.preventDefault();
    select(moves[e.key]);
  }
  // render continues in part 2
```

**What this code does, line by line:**
1. **Lines 4–5:** `active` starts from `defaultIndex`, clamped into range. A bad prop like 7 with 3 tabs would otherwise render nothing.
2. **Line 6:** `tabRefs` holds the button elements. It is a ref, not state, because changing it should not re-render.
3. **Line 7:** `useId` gives unique, SSR-safe ids for this instance.
4. **Lines 9–12:** `select` changes the active tab *and* moves focus there. Both must happen for keyboard users.
5. **Lines 15–21:** a lookup object maps each key to the next index. Right wraps from last to first; Left wraps from first to last.
6. **Lines 22–24:** other keys (like Tab) pass through untouched. For our keys we call `preventDefault`, so Home/End do not scroll the page.

**Solution — part 2: render with roles and roving tabindex**

```jsx
  return (
    <div>
      <div role="tablist" aria-label={label} onKeyDown={onKeyDown}>
        {tabs.map((tab, i) => (
          <button key={tab.id} type="button" role="tab"
            ref={(el) => { tabRefs.current[i] = el; }}
            id={`${baseId}-tab-${i}`}
            aria-selected={i === active}
            aria-controls={`${baseId}-panel-${i}`}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}>
            {tab.label}
          </button>
        ))}
      </div>
      {tabs.map((tab, i) => (
        <div key={tab.id} role="tabpanel" id={`${baseId}-panel-${i}`}
          aria-labelledby={`${baseId}-tab-${i}`} hidden={i !== active} tabIndex={0}>
          {tab.content}
        </div>
      ))}
    </div>
  );
}
```

**What this code does, line by line:**
1. **Line 3:** `role="tablist"` groups the tabs and gets a label. One `onKeyDown` here handles arrows for all tabs, because key events bubble up.
2. **Lines 5–6:** each tab is a real button with `role="tab"`. The ref callback stores the element by index and returns nothing.
3. **Lines 8–9:** `aria-selected` marks the active tab; `aria-controls` links it to its panel id.
4. **Line 10:** the roving tabindex: only the active tab is reachable with Tab.
5. **Line 11:** a mouse click only needs `setActive`; the browser already focuses the clicked button.
6. **Lines 16–20:** every panel is rendered, and inactive ones are `hidden`. So `aria-controls` always points to a real element and each panel keeps its local state. `tabIndex={0}` lets keyboard users reach a panel that has no focusable content.

**Dry run:** tabs = Accounts (0), Cards (1), Loans (2); start at 0.

| Step | User action | active after | Focus is on |
|---|---|---|---|
| 1 | Tab into the tab list | 0 | Accounts |
| 2 | Arrow Right | 1 | Cards |
| 3 | Arrow Right | 2 | Loans |
| 4 | Arrow Right (wrap) | 0 | Accounts |
| 5 | End | 2 | Loans |
| 6 | Tab key | 2 | Loans panel |

Each row is one key press. "Focus is on" shows where the browser focus lands after `select` runs. Step 4 shows the wrap rule, and step 6 shows why the roving tabindex matters: one Tab press leaves the tab list and goes into the panel, instead of visiting Cards and Accounts first.

**Edge cases & accessibility:**
- If `tabs` is empty, `tabs.length - 1` is -1. Return `null` early (before rendering) so we do not try to show a panel that does not exist.
- If the parent removes the active tab, `active` can go out of range. Clamp it during render, or reset it in the parent with a `key`.
- Disabled tabs should be skipped by the arrow logic. Loop until you find an enabled index, and mark the tab `aria-disabled="true"`.
- On small screens, many tabs overflow. Allow horizontal scroll on the tablist, and keep the active tab scrolled into view after focus.

**Follow-ups & traps:**
- **"Should inactive panels stay mounted?"** Many people unmount them to save work, then lose form input when switching tabs. Keeping them mounted with `hidden` keeps state but runs effects for all panels. A common middle path: mount a panel the first time it is opened, then keep it (track a `visited` set).
- **"Sync the tab with the URL, like `?tab=cards`."** Storing it only in state means refresh and shared links lose the tab. Read the initial tab from `useSearchParams` and update the URL in `select`. Then the URL is the source of truth, and back/forward also switch tabs.
- **"Automatic or manual activation?"** Our arrows activate the tab at once (automatic), which is right when panels are cheap. If a panel fetches heavy data, use manual activation: arrows only move focus, and Enter or Space selects. Otherwise each arrow press fires a request.
- **"Why not put a `keydown` listener on `window`?"** It would catch arrows anywhere on the page, even inside a text box. Attach it to the tablist, so it only works when focus is inside the tabs.

> **Say it in the interview (30 sec):** "The only state is the active index; selected and hidden are derived. I follow the WAI-ARIA tabs pattern: `tablist`, `tab` and `tabpanel` roles, linked with `useId` ids. I use a roving tabindex, so only the active tab is in the Tab order, and arrows, Home and End move between tabs. When a key changes the tab, I also move real focus using a refs array. I keep panels mounted and hidden so form state survives, and if panels are heavy I switch to mount-on-first-visit and manual activation."

## Q5. Fetch users from an API and show them, with loading, error and empty states, plus a search box that filters the list
`★★★ Must-know` · `Asked ~75/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Problem:** Fetch users from `https://jsonplaceholder.typicode.com/users` and show their name and email. One user looks like `{ "id": 1, "name": "Leanne Graham", "email": "Sincere@april.biz" }`. Show a loading message, an error with a Retry button, and an empty message. A search box filters by name or email, case-insensitive, on the client side.

**What the interviewer is testing:** This is often the very first task in an Indian machine-coding round. The interviewer checks that you fetch inside `useEffect` with cleanup, and that you handle all four states: loading, error, empty and success. They look for a single `status` value instead of three booleans, and a filtered list that is derived, not stored. They also check that you know about StrictMode's double effect in development and why abort-in-cleanup makes it safe.

**Round plan (60–90 min):** In the first 10 minutes, the list must load and render with keys. In the middle, add the status machine, the error and Retry path, and the search filter with `useMemo`. Use the last 20 minutes for the two different empty states, the result count for screen readers, StrictMode behaviour, and a talk about caching or server-side search (Q6).

**Component tree and state shape:**

```mermaid
flowchart TD
  A["App"] --> B["UserDirectory - owns users, status, error, attempt, query"]
  B --> C["SearchBox - controlled by query"]
  B --> D["StatusView - loading or error with Retry"]
  B --> E["UserList - receives visible users"]
  B --> F["API - users endpoint"]
```

*What to notice:* `visible` is not in the state list. It is computed from `users` and `query` in every render.

**State flow:** first load fails, then the user clicks Retry.

```mermaid
sequenceDiagram
  participant U as User
  participant C as UserDirectory
  participant E as Effect
  participant A as API
  C->>E: mount runs effect with attempt 0
  E->>A: GET users with abort signal
  A-->>E: 503 error
  E->>C: status error and message HTTP 503
  U->>C: clicks Retry
  C->>E: attempt 1 runs effect again
  E->>A: GET users
  A-->>E: 10 users
  E->>C: users set and status success
```

1. On mount, the effect runs with `attempt = 0`.
2. It calls `fetch` with an `AbortController` signal (the same pattern as C3).
3. The server replies with 503.
4. We throw on `!res.ok`, so the catch sets `status = 'error'` and saves the message.
5. The user clicks Retry.
6. Retry increments `attempt`, which is in the effect's dependency list, so the effect runs again.
7. The second request goes out.
8. This time the API returns 10 users.
9. We store the users and set `status = 'success'`; the list renders.

**Approach in plain English:** First, model the request with one `status` string: `'idle' | 'loading' | 'success' | 'error'`. Many people use three booleans: `isLoading`, `isError`, `isEmpty`. Three booleans allow eight combinations, and most are impossible, like "loading and error at the same time". One status value makes impossible states impossible to write.

Second, fetch inside `useEffect` with an `AbortController`, and abort in the cleanup. If the component unmounts, or the effect re-runs, the old request is cancelled. In development, StrictMode mounts, unmounts and mounts again. So you will see two requests in the Network tab; the first is aborted, and nothing breaks.

Third, Retry. The effect depends on an `attempt` counter. Clicking Retry adds one, which re-runs the effect. This is cleaner than calling a fetch function by hand from the button.

Fourth, search. The users are already on the client, so the filter is derived in render with `useMemo([users, query])`. Do not store the filtered list in state.

Last, there are two different "empty" cases. "The API returned zero users" and "your search matched zero users" need different messages. The second should show the query, so the user knows to change it.

In simple words: one status value says where the request is, abort protects against old replies, and the search result is computed, not stored.

**Solution — part 1: fetching with status, abort and retry**

```jsx
import { useEffect, useMemo, useState } from 'react';

const USERS_URL = 'https://jsonplaceholder.typicode.com/users';

export function UserDirectory() {
  const [users, setUsers] = useState([]);
  const [status, setStatus] = useState('idle'); // idle | loading | success | error
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');
    fetch(USERS_URL, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => { setUsers(data); setStatus('success'); })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setError(err.message);
        setStatus('error');
      });
    return () => controller.abort();
  }, [attempt]);
  // derived list and render continue in part 2
```

**What this code does, line by line:**
1. **Line 3:** the URL is a module constant. We do not call it `URL`, because that would hide the browser's built-in `URL` class.
2. **Lines 6–10:** five pieces of state. `status` replaces three booleans; `attempt` exists only to re-run the effect.
3. **Line 13:** a new `AbortController` per effect run, so each request can be cancelled on its own.
4. **Line 14:** status goes to `'loading'` at the start of every run, including retries.
5. **Lines 16–19:** `fetch` does not reject on 404 or 500, only on network failure. So we check `res.ok` and throw ourselves.
6. **Line 20:** on success we store the data and mark success. React batches both updates into one render.
7. **Lines 21–25:** an `AbortError` is expected (unmount or StrictMode), so we ignore it. Real errors set the message and the error status.
8. **Line 26:** the cleanup aborts the request. It runs on unmount and before the effect runs again.
9. **Line 27:** the effect depends only on `attempt`, so it runs once on mount and once per Retry.

**Solution — part 2: derived filter and the four states**

```jsx
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
    );
  }, [users, query]);

  if (status === 'idle' || status === 'loading') {
    return <p aria-live="polite">Loading users…</p>;
  }
  if (status === 'error') {
    return (
      <div role="alert">
        <p>Could not load users: {error}</p>
        <button onClick={() => setAttempt((a) => a + 1)}>Retry</button>
      </div>
    );
  }
  return (
    <section>
      <label htmlFor="user-search">Search users</label>
      <input id="user-search" type="search" value={query}
        onChange={(e) => setQuery(e.target.value)} />
      <p aria-live="polite">{visible.length} of {users.length} users</p>
      {users.length === 0 && <p>No users yet.</p>}
      {users.length > 0 && visible.length === 0 && <p>No user matches "{query}".</p>}
      <ul>
        {visible.map((u) => <li key={u.id}>{u.name} — {u.email}</li>)}
      </ul>
    </section>
  );
}
```

**What this code does, line by line:**
1. **Lines 1–7:** `visible` is derived. We trim and lower-case the query once, return all users for an empty query, and match name or email. `useMemo` reruns only when `users` or `query` changes.
2. **Placement:** `useMemo` sits *above* the early returns. Hooks must run in the same order on every render, so no hook may come after a conditional `return`.
3. **Lines 9–11:** `idle` and `loading` show the same message. The `aria-live` region tells screen reader users that something is happening.
4. **Lines 12–19:** the error view uses `role="alert"`, so the message is read out at once. Retry bumps `attempt` with an updater.
5. **Lines 22–24:** a labelled, controlled search box. `type="search"` gives a clear button on mobile.
6. **Line 25:** the count updates as you type and is announced politely. This is how screen reader users know the filter worked.
7. **Lines 26–27:** two separate empty messages: no data at all, versus no match for this query.
8. **Line 29:** the key is `u.id` from the API, which is stable.

**Dry run:** first request fails, retry works, then the user searches.

| Step | User action / event | status, users | Screen shows |
|---|---|---|---|
| 1 | Page mounts | loading, [] | Loading users… |
| 2 | API returns 503 | error, [] | "Could not load users: HTTP 503" + Retry |
| 3 | Click Retry | loading, [] | Loading users… |
| 4 | API returns 10 users | success, 10 users | "10 of 10 users" and the list |
| 5 | Type "lean" | success, 10 users | "1 of 10 users", Leanne Graham |
| 6 | Type "zzz" | success, 10 users | "0 of 10 users", No user matches "zzz" |

Each row is one user action or one server reply. Notice that in steps 5 and 6 the `users` array never changes; only `query` changes, and `visible` is recomputed. That is the proof that the filter is derived and not stored. Step 6 shows the "search matched 0" message, which differs from "API returned 0".

**Edge cases & accessibility:**
- The API may return `null` for `email` in real data. Use `(u.email ?? '')` before `toLowerCase`, or the filter will throw and blank the page.
- The response may not be an array (for example `{ "data": [...] }`). Check the shape once when you store it, so a backend change shows an error instead of a crash on `.map`.
- On a slow network, show a skeleton instead of a jump from text to list. It reduces layout shift (CLS — Cumulative Layout Shift).
- During Retry we hide old data. For a list that was already shown, keep it visible and show a small "Refreshing…" note instead, so the user does not lose their place.
- Do not show the raw error object to users. Show a short friendly message and log details for developers.

**Follow-ups & traps:**
- **"Why do I see two requests in the Network tab?"** People think their effect has a bug. In development, StrictMode mounts, unmounts and mounts again to find missing cleanups. Our cleanup aborts the first request, so only one result is used, and production sends one request.
- **"Why not `async` directly on `useEffect`?"** An `async` function returns a Promise, but the effect must return a cleanup function or nothing. Use `.then` chains, or define an `async` function inside the effect and call it.
- **"The API has 50,000 users. Search on the server."** Client filtering would need to download everything first. Send the query to the server with debounce and abort the old request. That is exactly the typeahead in Q6.
- **"Cache the list so going back does not refetch."** A module-level `Map` or a library like TanStack Query keeps the data and refetches in the background. Q27 builds a small stale-while-revalidate hook to show the idea.
- **"Why `useMemo` here and not in every component?"** `useMemo` has its own cost. It helps here because filtering runs on every keystroke over the full list. For a 10-item list it does not matter, and you should say so.

> **Say it in the interview (30 sec):** "I model the request with one `status` value — idle, loading, success, error — so impossible combinations like 'loading and error' cannot happen. I fetch in an effect with an `AbortController` and abort in cleanup, which also makes StrictMode's double run safe. Retry bumps an `attempt` counter that is in the effect's dependencies. The search result is derived with `useMemo` from `users` and `query`, never stored. I show different messages for 'no data' and 'no match', with a live result count for screen readers. If the list gets big, I move search to the server, which is the typeahead pattern."

## Q6. Build a search typeahead / autocomplete — like IRCTC station search
`★★★ Must-know` · `Asked ~80/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Problem:** Build an input that suggests railway stations as the user types. The API is `GET /api/stations?q=mum` and it returns `[{ "id": "MMCT", "name": "Mumbai Central" }, { "id": "CSMT", "name": "Mumbai CST" }]`. The user can pick a station with the mouse or the keyboard. The picked station goes to the parent through `onSelect(item)`.

**What the interviewer is testing:** First, can you stop extra API calls with a debounce, and stop old replies with `AbortController`? Second, can you build keyboard navigation (Up, Down, Enter, Escape) without moving focus out of the input? Third, do you handle every screen state: typing, loading, results, no results and error? Finally, they check cleanup: no timer or request may outlive the component.

**Round plan (60–90 min):** In the first 10 minutes, get a plain input that fetches on every keystroke and shows a list. That proves the data path works end to end. In the middle, move the fetch into a `useAsyncSearch` hook with debounce and abort, then add the keyboard and mouse pick. Keep the last 20 minutes for the ARIA combobox attributes, the empty and error states, the blur-before-click bug and a short walkthrough of the race condition.

**Component tree and state shape:**

```mermaid
flowchart TD
  A["StationPicker page - owns selected station"] --> B["Typeahead - owns query, open, active index"]
  B --> C["useAsyncSearch hook - owns data, loading, error"]
  C --> D["fetcher - GET stations API with AbortSignal"]
  B --> E["input role combobox"]
  B --> F["ul role listbox"]
  F --> G["li role option - one per station"]
  B --> H["Status line - loading, no results, error"]
```

*What to notice:* the component owns only what the user controls (query, open, active row), and the hook owns everything that comes from the network.

**State flow:** (the user types "mum" and picks the second station)

```mermaid
sequenceDiagram
  participant U as User
  participant T as Typeahead
  participant H as useAsyncSearch
  participant A as Stations API
  U->>T: types mum
  T->>H: query changes to mum
  H->>H: cleanup clears old timer and aborts old request
  H->>A: after 250 ms fetch q=mum with signal
  A-->>H: two stations
  H-->>T: data, loading false
  U->>T: ArrowDown twice then Enter
  T-->>U: input shows Mumbai CST and onSelect fires
```

1. The user types and `onChange` puts the new text in `query`.
2. The new `query` makes the hook's effect run again.
3. Before it runs, React calls the old cleanup, which clears the pending timer and aborts the in-flight request.
4. The new effect waits 250 ms (the debounce) and then calls the API with a fresh abort signal.
5. The API replies with the station list.
6. The hook stores the list, and the component re-renders with the dropdown open.
7. Arrow keys move the `active` index, and Enter picks the active row.
8. `choose()` fills the input, closes the list and tells the parent.

**Approach in plain English:**

Split the problem into two halves. The first half is "get the right data at the right time". The second half is "let the user pick a row with mouse or keyboard". Interviewers like it when you say this split out loud before coding.

For the data half, write a custom hook `useAsyncSearch(query, fetcher, delayMs)`. Inside one `useEffect`, start a `setTimeout` for the debounce and create one `AbortController` for this query. The cleanup clears the timer and aborts the controller. So every keystroke cancels the previous plan, and only the last pause actually calls the API. This is the same abort pattern as C3, with the debounce timer placed inside the effect.

An empty or whitespace query should not call the API at all. It just resets the state. A fetcher that is written inline by the parent is a new function on every render. If we put it in the dependency array, the effect re-runs on every parent render. So we keep the latest fetcher in a ref and leave it out of the dependencies.

For the picking half, keep three pieces of state: `query`, `open` and `active` (the highlighted row index, `-1` means none). Focus always stays in the input. We show the highlighted row with `aria-activedescendant`, which tells a screen reader which option is active without moving focus. This is the WAI-ARIA combobox pattern.

In simple words: wait until typing stops, cancel the old request, and move a highlight with the keyboard while focus stays in the input.

**Solution — part 1: the `useAsyncSearch` hook (debounce + abort)**

```jsx
import { useEffect, useId, useRef, useState } from 'react';

const EMPTY = { data: [], loading: false, error: null };

export function useAsyncSearch(query, fetcher, delayMs = 250) {
  const [state, setState] = useState(EMPTY);
  const fetcherRef = useRef(fetcher);

  useEffect(() => {
    fetcherRef.current = fetcher; // always call the latest fetcher
  });

  useEffect(() => {
    const q = query.trim();
    if (!q) {
      setState(EMPTY);
      return;
    }
    setState((prev) => ({ ...prev, loading: true, error: null }));
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const data = await fetcherRef.current(q, controller.signal);
        if (controller.signal.aborted) return;
        setState({ data, loading: false, error: null });
      } catch (err) {
        if (err.name === 'AbortError' || controller.signal.aborted) return;
        setState({ data: [], loading: false, error: err.message || 'Request failed' });
      }
    }, delayMs);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, delayMs]);

  return state;
}
```

**What this code does, line by line:**
1. **Line 3:** `EMPTY` is one shared object for "nothing to show". Setting the same object again lets React skip a re-render, because the state did not change.
2. **Lines 6–11:** `fetcherRef` holds the newest fetcher. A small effect with no dependency array updates it after every render. We update it in an effect, not during render, because writing refs during render breaks React's rules for pure renders.
3. **Lines 13–18:** We trim the query first. If it is empty, we reset to `EMPTY` and return without starting a timer, so a space key never hits the API.
4. **Line 19:** We mark `loading: true` at once, keeping the old results. This avoids a flash of "No results" during the 250 ms wait.
5. **Line 20:** One new `AbortController` per query. Each query owns its own cancel button.
6. **Lines 21–24:** The `setTimeout` is the debounce. The call happens only if no new keystroke arrives within `delayMs`.
7. **Line 25:** Some fetchers ignore the signal (for example, a mock that uses `setTimeout`). The `aborted` check is a second guard so a stale reply is never stored.
8. **Lines 27–29:** An `AbortError` is expected — we caused it. We ignore it. Any other error is shown to the user.
9. **Lines 31–34:** The cleanup runs before the next effect and on unmount. It clears the timer (if the call did not start yet) and aborts the request (if it did).
10. **Line 35:** The fetcher is not in the dependency array on purpose, because the ref already gives us the latest one.

**Solution — part 2: the Typeahead logic (state, pick, keyboard)**

```jsx
const searchStations = (q, signal) =>
  fetch(`/api/stations?q=${encodeURIComponent(q)}`, { signal }).then((res) => {
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  });

export function Typeahead({ onSelect }) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const { data, loading, error } = useAsyncSearch(query, searchStations);
  const listId = useId();
  const optionId = (i) => `${listId}-opt-${i}`;

  function choose(item) {
    setQuery(item.name);
    setOpen(false);
    setActive(-1);
    onSelect?.(item);
  }

  function onKeyDown(e) {
    const n = data.length;
    switch (e.key) {
      case 'ArrowDown':
        if (!n) return;
        e.preventDefault();
        setOpen(true);
        setActive((i) => (i + 1) % n);
        break;
      case 'ArrowUp':
        if (!n) return;
        e.preventDefault();
        setActive((i) => (i <= 0 ? n - 1 : i - 1));
        break;
      case 'Enter':
        if (open && active >= 0) {
          e.preventDefault();
          choose(data[active]);
        }
        break;
      case 'Escape':
        setOpen(false);
        setActive(-1);
        break;
      default:
    }
  }
```

**What this code does, line by line:**
1. **Lines 1–5:** The fetcher lives at module level, so it is a stable function. `encodeURIComponent` keeps input like "a&b" from breaking the URL. A non-2xx status becomes a real error.
2. **Lines 8–10:** Three UI states. `active = -1` means no row is highlighted.
3. **Line 11:** All network state comes from the hook, so the component stays small.
4. **Lines 12–13:** `useId` gives a unique id per instance. Two typeaheads on one page (From and To station) will not clash.
5. **Lines 15–20:** `choose` fills the input, closes the list, clears the highlight and tells the parent. The optional call `?.` lets the parent skip `onSelect`.
6. **Lines 24–29:** ArrowDown opens the list and moves down. `% n` wraps from the last row back to the first. `preventDefault` stops the caret jumping to the end of the text.
7. **Lines 30–34:** ArrowUp moves up. From "none" or the first row, it wraps to the last row.
8. **Lines 35–40:** Enter picks only when the list is open and a row is highlighted. Otherwise Enter keeps its normal job, such as submitting a form.
9. **Lines 41–44:** Escape closes the list but keeps the typed text, as users expect.

**Solution — part 3: the render (combobox ARIA, states, mouse pick)**

```jsx
  const showList = open && query.trim() !== '' && !error;
  const noResults = showList && !loading && data.length === 0;

  return (
    <div className="typeahead">
      <label htmlFor={`${listId}-input`}>From station</label>
      <input
        id={`${listId}-input`}
        role="combobox"
        aria-expanded={showList && data.length > 0}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={active >= 0 ? optionId(active) : undefined}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
          setActive(-1);
        }}
        onKeyDown={onKeyDown}
        onBlur={() => setOpen(false)}
      />
      {loading && <p aria-live="polite">Searching…</p>}
      {error && <p role="alert">Could not load stations. {error}</p>}
      {noResults && <p aria-live="polite">No stations found</p>}
      <ul role="listbox" id={listId} hidden={!showList || data.length === 0}>
        {data.map((item, i) => (
          <li key={item.id} id={optionId(i)} role="option" aria-selected={i === active}
            onMouseDown={(e) => { e.preventDefault(); choose(item); }}>
            {item.name}
          </li>
        ))}
      </ul>
    </div>
  );
}
```

**What this code does, line by line:**
1. **Lines 1–2:** Two derived flags. We compute them every render instead of storing them, so they can never go out of sync (see C2).
2. **Line 6:** A real `<label>` gives the input an accessible name. A placeholder alone is not a label.
3. **Lines 9–13:** The combobox attributes. `aria-expanded` says if the list is visible. `aria-controls` links the input to the list. `aria-activedescendant` names the highlighted option while focus stays in the input.
4. **Lines 15–19:** Typing updates the query, opens the list and clears the old highlight. The old index could point past the end of the new list.
5. **Line 21:** On blur we close the list, so it does not float over the page after the user tabs away.
6. **Lines 23–25:** Three status lines. `aria-live="polite"` lets a screen reader announce "Searching…" and "No stations found". `role="alert"` announces errors at once.
7. **Line 26:** The list stays in the DOM but is `hidden`, so `aria-controls` always points to a real element.
8. **Lines 28–29:** Each option has a stable id, `role="option"` and `aria-selected`. We use `onMouseDown` with `preventDefault`. A normal `onClick` fires after `blur`, and blur would close the list before the click lands.

**Dry run:** debounce 250 ms; "mu" takes 600 ms; "mum" takes 200 ms.

| Time | User action | Timer / request | State after |
|---|---|---|---|
| 0 ms | types "m" | timer set for 250 ms | query "m", loading true, data [] |
| 120 ms | types "mu" | "m" timer cleared, never sent; new timer for 370 ms | query "mu" |
| 370 ms | — | request "mu" sent, due at 970 ms | loading true |
| 500 ms | types "mum" | "mu" aborted (AbortError ignored); timer for 750 ms | query "mum" |
| 750 ms | — | request "mum" sent | loading true |
| 950 ms | — | "mum" returns 2 stations | data [Mumbai Central, Mumbai CST], loading false |
| 1.4 s | ArrowDown | — | active 0, Mumbai Central highlighted |
| 1.6 s | ArrowDown | — | active 1, Mumbai CST highlighted |
| 1.8 s | Enter | — | query "Mumbai CST", open false, onSelect fired |

Read the table top to bottom as a timeline. Three keystrokes caused only two requests, and only one of them finished. Without the abort, the slow "mu" reply would land at 970 ms, after "mum" at 950 ms. It would overwrite the correct list with stations for "mu". That is the race condition the interviewer wants you to name.

**Edge cases & accessibility:**
- **Empty or spaces-only query:** we skip the fetch and reset the list. Otherwise each space bar press costs an API call and may show "all stations".
- **Fast typist:** the debounce sends one request per pause, not per key. Six keystrokes in 600 ms become one request.
- **Unmount during a request:** the cleanup aborts it, so no `setState` runs on an unmounted component and no memory is held.
- **Error state:** the error is shown in a `role="alert"` paragraph. The user can keep typing, and the next query clears the error.
- **Keyboard-only users:** Up, Down, Enter and Escape all work, and focus never leaves the input. This is the full Drill-4 checklist: keyboard keys, combobox and listbox roles, `aria-activedescendant`, focus kept in the input.
- **Screen reader:** the live region announces loading and "No stations found". Without it, a blind user hears nothing after typing.

**Follow-ups & traps:**
- **"What if the parent passes the fetcher inline, like `(q, s) => api(q, s)`?"** The wrong idea is to put `fetcher` in the dependency array and stop there. An inline arrow is a new function on every parent render, so the effect would re-run and re-fetch on every render. The right fix is what we did: keep it in a ref, or ask the parent to wrap it in `useCallback`.
- **"Why not just use a `let ignore = true` flag instead of abort?"** The flag hides the stale reply, but the request still runs and still uses the user's data plan and server time. `AbortController` really cancels the request, and the server can stop work early. The flag is fine only when the API cannot be cancelled.
- **"After picking, the input text changes. Does that fire a new search?"** Yes, `choose()` sets `query`, so the hook fetches "Mumbai CST" even though the list is closed. A clean fix is to keep the picked label in a ref and skip the search when `query` equals it.
- **"Add a cache."** A wrong answer is "use `useMemo`", which caches only the last render's value. Keep a module-level `Map` from query to results, check it before the timer, and store results after a success. Typing "mum", deleting to "mu" and back to "mum" then shows results instantly with zero requests.
- **"Highlight the matched text."** Do not use `dangerouslySetInnerHTML` with the user's query — that opens an XSS hole. Split the name at the match index and wrap the middle part in `<mark>`, which React escapes safely.

> **Say it in the interview (30 sec):** "I split it into data and picking. For data, a `useAsyncSearch` hook debounces with a `setTimeout` inside the effect and creates one `AbortController` per query. The cleanup clears the timer and aborts the old request, so a slow 'mu' reply can never overwrite 'mum'. Empty queries skip the fetch, and I keep the fetcher in a ref so an inline function does not re-trigger the effect. For picking, focus stays in the input and I use `aria-activedescendant` with Up, Down, Enter and Escape. I use `onMouseDown` so blur does not close the list before the click."

## Q7. Build pagination — first client-side, then server-side
`★★★ Must-know` · `Asked ~65/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Problem:** Show a list of orders 10 or 20 at a time with Prev, Next and numbered page buttons. With many pages, show a short window like `1 … 4 5 6 … 20`. First do it on the client with all items in memory. Then do it on the server, where `GET /api/orders?page=5&size=20` returns `{ "rows": [ … 20 orders … ], "total": 1234 }`.

**What the interviewer is testing:** They test whether you can turn "current page" into a slice or an API call with correct maths. They check that the page buttons stay small for 60+ pages. For the server version, they look for abort on quick page clicks and no blank flash between pages. They also watch for disabled Prev/Next at the edges and `aria-current` on the current page.

**Round plan (60–90 min):** In the first 10 minutes, show 10 items with working Prev and Next on a hard-coded array. That covers the core maths. In the middle, write and test the `getPageItems` helper, then build the server version with abort. In the last 20 minutes, handle the shrinking-list clamp, the empty list, the loading overlay, ARIA labels, and talk about URL state and cursor pagination.

**Component tree and state shape:**

```mermaid
flowchart TD
  A["OrdersPage"] --> B["ClientPager - owns page, items come as props"]
  A --> C["OrdersTable - owns page, data rows and total, status"]
  B --> D["List of current slice"]
  B --> E["Pager - stateless, gets page and totalPages"]
  C --> F["Table of rows"]
  C --> E
  E --> G["getPageItems helper - pure function"]
```

*What to notice:* `Pager` owns no state, so the same buttons serve both the client and the server version.

**State flow:** (server version, user clicks page 6 while page 5 is still loading)

```mermaid
sequenceDiagram
  participant U as User
  participant P as Pager
  participant T as OrdersTable
  participant A as Orders API
  U->>P: clicks 5
  P->>T: onChange 5
  T->>A: fetch page 5 with signal
  U->>P: clicks 6 quickly
  T->>A: cleanup aborts page 5
  T->>A: fetch page 6 with new signal
  A-->>T: rows of page 6 and total
  T-->>U: table shows page 6
```

1. The user clicks page 5 and `Pager` calls `onChange(5)`.
2. `OrdersTable` sets `page` to 5 and its effect starts the fetch.
3. The request for page 5 is in flight.
4. The user clicks page 6 before page 5 arrives.
5. React runs the cleanup, which aborts the page-5 request.
6. The effect runs again for page 6 with a new controller.
7. Page 6 arrives and is stored.
8. The table shows page 6. Page 5 never flashes on screen.

**Approach in plain English:**

Pagination has three small ideas. The first is maths: page `p` with size `s` covers items from index `(p - 1) * s` up to, but not including, `p * s`. The total number of pages is `Math.ceil(total / s)`, with a minimum of 1 so an empty list still shows "page 1 of 1".

The second idea is the button window. With 62 pages, we cannot show 62 buttons. We always show the first and last page, the current page with one neighbour on each side, and a "…" gap where pages are hidden. This logic is a pure function, so we can test it alone and reuse it.

The third idea is where the data comes from. On the client, we slice an array we already have. On the server, the page number becomes an API parameter. The fetch follows the C3 pattern: one `AbortController` per page, aborted in cleanup. While the next page loads, we keep the old rows on screen and dim them. A blank table for 300 ms feels broken to users.

One more rule from C2: the "safe page" is derived, not stored. If a filter shrinks the list from 50 items to 8, page 4 no longer exists. We compute `Math.min(page, totalPages)` in render instead of fixing it in an effect.

In simple words: one page number in state; the rows and the page buttons are computed from it.

**Solution — part 1: the `getPageItems` helper**

```js
export function getPageItems(current, total, siblings = 1) {
  if (total <= 5 + siblings * 2) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const start = Math.max(2, current - siblings);
  const end = Math.min(total - 1, current + siblings);
  const items = [1];
  if (start > 2) items.push('…');
  for (let p = start; p <= end; p++) items.push(p);
  if (end < total - 1) items.push('…');
  items.push(total);
  return items;
}
```

**What this code does, line by line:**
1. **Lines 2–4:** With few pages (7 or fewer for one sibling), there is nothing to hide. We return every page number.
2. **Line 5:** `start` is the first page of the middle window. It never goes below 2, because page 1 is always shown separately.
3. **Line 6:** `end` is the last page of the middle window. It never goes above `total - 1`, because the last page is always shown separately.
4. **Lines 7–8:** We always start with page 1. If the window starts after page 2, there is a hidden gap, so we add "…".
5. **Line 9:** We push the window pages, for example 4, 5, 6.
6. **Lines 10–11:** If the window ends before the second-last page, we add a second "…". Then we always add the last page.

**Solution — part 2: client-side pager and the shared `Pager` buttons**

```jsx
import { useEffect, useState } from 'react';

export function ClientPager({ items, pageSize = 10, renderItem }) {
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const safePage = Math.min(page, totalPages); // list may shrink after a filter
  const rows = items.slice((safePage - 1) * pageSize, safePage * pageSize);
  return (
    <>
      <ul>{rows.map(renderItem)}</ul>
      <Pager page={safePage} totalPages={totalPages} onChange={setPage} />
    </>
  );
}

export function Pager({ page, totalPages, onChange }) {
  return (
    <nav aria-label="Pagination">
      <button disabled={page === 1} onClick={() => onChange(page - 1)}>Prev</button>
      {getPageItems(page, totalPages).map((p, i) =>
        p === '…' ? (
          <span key={`gap-${i}`} aria-hidden="true">…</span>
        ) : (
          <button key={p} aria-current={p === page ? 'page' : undefined}
            onClick={() => onChange(p)}>{p}</button>
        )
      )}
      <button disabled={page === totalPages} onClick={() => onChange(page + 1)}>
        Next
      </button>
    </nav>
  );
}
```

**What this code does, line by line:**
1. **Lines 4–5:** `page` is the only state. `totalPages` is derived, with a minimum of 1 so an empty list does not give "page 1 of 0".
2. **Line 6:** `safePage` clamps the page when the list shrinks. We derive it in render, so there is no extra render and no flash of an empty page.
3. **Line 7:** `slice` takes the current page's items. `slice` does not mutate `items`, so the parent's array stays safe.
4. **Line 10:** `renderItem` comes from the parent and must return an element with a `key`.
5. **Line 18:** A `<nav>` with `aria-label` lets screen-reader users jump straight to pagination.
6. **Line 19:** Prev is disabled on page 1, so we never ask for page 0.
7. **Lines 21–22:** The two gaps both show "…", so a key of "…" would repeat. We use the position, like `gap-1`, as the key. `aria-hidden` stops the reader from saying "horizontal ellipsis".
8. **Lines 24–25:** `aria-current="page"` tells assistive tech which page is active. It is also a handy CSS hook for styling.
9. **Lines 28–30:** Next is disabled on the last page.

**Solution — part 3: server-side table with abort and no blank flash**

```jsx
export function OrdersTable({ fetchOrders, pageSize = 20 }) {
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ rows: [], total: 0 });
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');
    fetchOrders({ page, pageSize, signal: controller.signal })
      .then((res) => { setData(res); setStatus('success'); })
      .catch((err) => { if (err.name !== 'AbortError') setStatus('error'); });
    return () => controller.abort();
  }, [page, pageSize, fetchOrders]);

  const totalPages = Math.max(1, Math.ceil(data.total / pageSize));
  return (
    <section aria-busy={status === 'loading'}>
      {status === 'error' && <p role="alert">Could not load orders.</p>}
      <table style={{ opacity: status === 'loading' ? 0.6 : 1 }}>
        <tbody>
          {data.rows.map((o) => (
            <tr key={o.id}><td>{o.id}</td><td>₹{o.amount}</td><td>{o.status}</td></tr>
          ))}
        </tbody>
      </table>
      {status === 'success' && data.total === 0 && <p>No orders yet.</p>}
      <Pager page={page} totalPages={totalPages} onChange={setPage} />
    </section>
  );
}
```

**What this code does, line by line:**
1. **Lines 2–4:** `page` is what the user picked. `data` holds the last good server reply. `status` drives the loading, error and empty messages.
2. **Lines 6–8:** Every page change creates a new controller and sets the status to loading. This is the C3 pattern.
3. **Lines 9–11:** The fetcher gets page, size and signal. A real `AbortError` is ignored. Any other error shows a message.
4. **Line 12:** The cleanup aborts the old page when the user clicks again, so only the last click wins.
5. **Line 15:** `totalPages` comes from the server's `total`. For 1,234 orders at 20 per page, that is 62 pages.
6. **Line 17:** `aria-busy` tells a screen reader the region is updating.
7. **Line 19:** We keep the old rows and dim them during loading. Clearing them would make the table jump and flash.
8. **Line 26:** The empty message shows only after a successful reply with zero orders, not during loading.

**Dry run:** first the helper with `total = 20`, `siblings = 1`, then the server table.

| Step | Input or action | Computed | Screen shows |
|---|---|---|---|
| 1 | `getPageItems(1, 20)` | start 2, end 2 | 1 2 … 20 |
| 2 | `getPageItems(5, 20)` | start 4, end 6 | 1 … 4 5 6 … 20 |
| 3 | `getPageItems(20, 20)` | start 19, end 19 | 1 … 19 20 |
| 4 | Table mounts, 1,234 orders | page 1, status loading | dimmed empty table |
| 5 | Page 1 arrives | rows 1–20, total 1,234, 62 pages | 1 2 … 62, Prev disabled |
| 6 | Clicks 5, then 6 within 100 ms | page 5 aborted, page 6 fetched | page-1 rows dimmed, then rows 101–120 |

Rows 1 to 3 show the helper never shows a gap of just one page. For page 1, the window starts at 2, so no "…" appears before it. Rows 4 to 6 show the server version. The old rows stay visible while loading, and the quick double click costs one wasted request that is cancelled at once.

**Edge cases & accessibility:**
- **Empty list:** `totalPages` is 1 and both buttons are disabled. The user sees "No orders yet" instead of a broken "page 1 of 0".
- **List shrinks after a filter:** the derived `safePage` moves the user to the last real page. Without it, the slice is empty and the user thinks there is no data.
- **Last page is short:** 1,234 orders give a last page of 14 rows. `slice` and the server both handle this, and Next is disabled.
- **Double click:** the abort in cleanup makes the last click win. Without it, page 5 could arrive after page 6 and show the wrong rows under the "6" button.
- **Screen readers:** the `nav` landmark, `aria-current="page"` and `aria-busy` make the control usable without seeing it.

**Follow-ups & traps:**
- **"The user refreshes or shares the link — the page resets to 1."** Keeping `page` in React state is the wrong home for shareable state. Put it in the URL (`?page=5`) with `useSearchParams` in React Router or Next.js. Then Back, refresh and shared links all open the same page.
- **"New orders arrive while the user is on page 3. Offset or cursor?"** Offset pagination (`LIMIT 20 OFFSET 40`) shifts when rows are inserted at the top. The user then sees one order twice or misses one. Cursor pagination (`after=order_9812`) asks for "the 20 after this id", which stays stable. Use cursors for live feeds and offsets for stable reports that need page numbers.
- **"Can you make the next page instant?"** After page `n` loads, prefetch page `n + 1` in the background and keep it in a cache. Do not prefetch every page — that wastes bandwidth. Q27 builds a small `useSWR` cache for this.
- **"Why not clear rows when loading starts?"** Clearing feels clean in code, but users see the table collapse and jump. Keep the old rows dimmed until the new rows arrive. React's `useTransition` can do the same with less code (see React Core).

> **Say it in the interview (30 sec):** "Page `p` covers indexes `(p − 1) × size` to `p × size`, and total pages are `ceil(total / size)`, at least 1. I put the button window in a pure helper, `getPageItems`, so 62 pages show as `1 … 4 5 6 … 62`. The page is clamped in render, so a filter that shrinks the list never shows an empty page. On the server, each page change creates an `AbortController`, so a fast double click shows only the last page. I keep old rows dimmed while loading. For production, I move the page into the URL and use cursors for live data."

## Q8. Build an infinite-scrolling feed — like Zomato restaurant reviews
`★★★ Must-know` · `Asked ~65/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Problem:** Show restaurant reviews 20 at a time. When the user scrolls near the bottom, load the next 20 automatically. The API is `GET /api/restaurants/42/reviews?page=2&limit=20` and returns `{ "items": [{ "id": "r21", "user": "Priya", "text": "Great biryani" }], "hasMore": true }`. Show "loading", "error with retry" and "you have seen everything" states.

**What the interviewer is testing:** They check that you use `IntersectionObserver` instead of a raw scroll listener. They check that one scroll never loads the same page twice. They watch how you append pages with a functional update, and how you stop when `hasMore` is false. Error recovery and cleanup of the observer finish the picture.

**Round plan (60–90 min):** In the first 10 minutes, load page 1 and add a "Load more" button that fetches page 2. That proves the append logic. In the middle, replace the button with a sentinel element watched by `IntersectionObserver`, and add the status machine. Use the last 20 minutes for the double-load guard, retry, the "done" state, cleanup, and talking about dedupe and virtualisation.

**Component tree and state shape:**

```mermaid
flowchart TD
  A["RestaurantPage"] --> B["ReviewFeed - owns sentinel ref and observer"]
  B --> C["useInfiniteFeed hook - owns items, page, attempt, status"]
  C --> D["fetchPage - reviews API with signal"]
  B --> E["ul of review items"]
  B --> F["Status line - loading, error and retry, done"]
  B --> G["Sentinel div at the bottom"]
  G -->|"enters viewport"| C
```

*What to notice:* the sentinel is an empty `div` after the last item. When it scrolls into view, we load more.

**State flow:** (the user scrolls to the end of page 1)

```mermaid
sequenceDiagram
  participant U as User
  participant S as Sentinel
  participant O as IntersectionObserver
  participant H as useInfiniteFeed
  participant A as Reviews API
  U->>S: scrolls within 300 px of the sentinel
  O->>O: disconnects itself
  O->>H: loadMore sets page 2
  H->>A: fetch page 2, status loading
  A-->>H: 20 items, hasMore true
  H-->>U: 40 reviews shown, status idle
  H->>O: new observer created for idle status
```

1. The user scrolls, and the sentinel comes within 300 px of the screen edge.
2. The observer callback disconnects the observer first, so it cannot fire twice.
3. It then calls `loadMore`, which moves `page` from 1 to 2.
4. The hook's effect fetches page 2 and sets `status` to `loading`.
5. The API returns 20 more reviews and `hasMore: true`.
6. The hook appends them, and `status` goes back to `idle`.
7. Because `status` is `idle` again, a fresh observer watches the sentinel for the next page.

**Approach in plain English:**

Infinite scroll is pagination where the "Next" button is the user's scroll. So we reuse the same idea: a `page` number, and an effect that fetches that page. The difference is that we append new items to the old ones instead of replacing them.

To know when the user is near the bottom, we place an empty sentinel `div` after the list. An `IntersectionObserver` tells us when that sentinel enters the viewport. We set `rootMargin: '300px'`, so loading starts 300 px before the user actually reaches the end. This hides most of the network wait.

The hardest part is not loading the same page twice. We use a small status machine: `loading`, `idle`, `error` and `done`. The observer exists only while the status is `idle`. When it fires, it disconnects itself and calls `loadMore`. While loading, no observer exists, so extra scrolling does nothing. When the page arrives, the status becomes `idle` and a new observer is created.

If page 1 is shorter than the screen, the new observer fires at once and loads page 2. This is good — it keeps loading until the screen is full. Errors stop the loop and show a Retry button. A separate `attempt` counter lets Retry re-run the same page.

In simple words: an invisible marker at the bottom says "load more" when it becomes visible, but only when nothing is loading.

**Solution — part 1: the `useInfiniteFeed` hook**

```jsx
import { useCallback, useEffect, useRef, useState } from 'react';

export function useInfiniteFeed(fetchPage) {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState('loading'); // idle|loading|error|done

  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');
    fetchPage(page, controller.signal)
      .then(({ items: next, hasMore }) => {
        setItems((prev) => [...prev, ...next]);
        setStatus(hasMore ? 'idle' : 'done');
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setStatus('error');
      });
    return () => controller.abort();
  }, [page, attempt, fetchPage]);

  const loadMore = useCallback(() => setPage((p) => p + 1), []);
  const retry = useCallback(() => setAttempt((a) => a + 1), []);
  return { items, status, loadMore, retry };
}
```

**What this code does, line by line:**
1. **Lines 4–7:** Four pieces of state. `attempt` exists only so Retry can re-run the same page. The status starts as `loading`, so no observer is created before page 1 arrives.
2. **Lines 9–11:** Each run gets its own controller, and the status flips to `loading`. While loading, the component removes its observer.
3. **Lines 12–15:** On success, we append with a functional update. `prev` is always the latest list, even if two updates are queued.
4. **Line 15:** `hasMore: false` moves the status to `done`, so no observer is ever created again.
5. **Lines 17–19:** An `AbortError` is ignored. In React StrictMode, development mounts the effect twice and the first fetch is aborted. Because of this, page 1 is appended only once.
6. **Line 21:** The effect re-runs when the page changes, when Retry bumps `attempt`, or when the fetcher changes. That is why `fetchPage` must be stable.
7. **Lines 23–24:** `useCallback` with empty dependencies makes `loadMore` and `retry` stable. The observer effect depends on `loadMore`, so a stable function avoids re-creating the observer on every render.

**Solution — part 2: the feed component with the sentinel**

```jsx
export function ReviewFeed({ fetchPage }) {
  const { items, status, loadMore, retry } = useInfiniteFeed(fetchPage);
  const sentinelRef = useRef(null);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || status !== 'idle') return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect(); // one trigger per idle period
        loadMore();
      },
      { rootMargin: '300px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [status, loadMore]);

  return (
    <section aria-label="Reviews">
      <ul>{items.map((r) => <li key={r.id}><b>{r.user}</b> {r.text}</li>)}</ul>
      {status === 'loading' && <p aria-live="polite">Loading more reviews…</p>}
      {status === 'error' && (
        <p role="alert">Could not load reviews. <button onClick={retry}>Retry</button></p>
      )}
      {status === 'done' && <p>You have seen all reviews.</p>}
      <div ref={sentinelRef} aria-hidden="true" />
    </section>
  );
}
```

**What this code does, line by line:**
1. **Lines 2–3:** We get the feed from the hook, and a ref points at the sentinel `div`.
2. **Lines 6–7:** We create an observer only when the status is `idle`. While loading, in error, or done, no observer exists, so no extra pages can load.
3. **Lines 8–13:** The callback ignores "left the viewport" events. On entering, it disconnects itself first, then calls `loadMore`. Disconnecting first is the guard against a second fire before React re-renders.
4. **Line 14:** `rootMargin: '300px'` grows the viewport by 300 px, so the next page starts loading before the user hits the bottom.
5. **Lines 16–17:** We start watching the sentinel. The cleanup disconnects on status change and on unmount, so the observer never outlives the component.
6. **Lines 22–25:** Clear status messages. The error message has a Retry button, because a scroll alone cannot recover from an error.
7. **Line 27:** The sentinel is empty and `aria-hidden`, so screen readers skip it.

**Dry run:** page size 20, the screen fits 8 reviews, `rootMargin` 300 px.

| Step | User action | State after | Screen shows |
|---|---|---|---|
| 1 | opens page | page 1, status loading | "Loading more reviews…" |
| 2 | — | 20 items, status idle, observer created | reviews 1–8 visible, sentinel far below |
| 3 | scrolls to review 17 | sentinel within 300 px, observer disconnects, page 2 | reviews + "Loading…" |
| 4 | keeps scrolling fast | status loading, no observer | no duplicate request |
| 5 | — | 40 items, status idle, new observer | reviews 1–40 |
| 6 | scrolls, page 3 fails | status error | "Could not load reviews. Retry" |
| 7 | taps Retry | attempt 1, page 3 again, then 52 items, hasMore false | 52 reviews, status done |
| 8 | scrolls to bottom | status done, no observer | "You have seen all reviews." |

Read each row as one moment in the user's session. Row 4 is the key row: fast scrolling during a load sends no extra request, because the observer does not exist while loading. Row 7 shows why we need `attempt`. The page number does not change on retry, so without the counter the effect would never run again.

**Edge cases & accessibility:**
- **First page shorter than the screen:** the sentinel is visible at once, so the observer fires and loads page 2. This repeats until the screen is full or `hasMore` is false, which is what users expect.
- **Empty feed:** page 1 returns zero items and `hasMore: false`. Show "No reviews yet" instead of "You have seen all reviews", because the second message is confusing on an empty page.
- **Unmount mid-request:** the hook's cleanup aborts the fetch, and the component's cleanup disconnects the observer. Nothing runs after the user leaves.
- **Keyboard and screen-reader users:** they cannot "scroll to the sentinel" easily. Add a visible "Load more" button as a fallback, and announce new loads with the live region.
- **Footer links:** infinite scroll makes the page footer unreachable. Put important footer links elsewhere, or stop auto-loading after about 5 pages and show a button.

**Follow-ups & traps:**
- **"Why not a scroll listener with `scrollTop + clientHeight >= scrollHeight`?"** A scroll listener fires dozens of times per second and reads layout each time, which can cause jank. You must throttle it and still risk double loads. `IntersectionObserver` runs off the main thread's hot path and calls you only when the sentinel crosses the edge. It is the modern default.
- **"The parent passes `fetchPage` as an inline arrow. What happens?"** The fetcher is in the effect's dependency list. An inline arrow is a new function on every render, so the effect re-runs, re-fetches and re-appends in a loop. Define the fetcher at module level, or wrap it in `useCallback`.
- **"New reviews were added on the server, and page 2 now repeats one item from page 1."** Offset pages shift when rows are inserted. Dedupe by `id` when appending, or better, switch to cursor pagination (`after=r20`), as in Q7.
- **"The user opens a review and presses Back. The feed restarts at the top."** The state was lost on unmount. Keep the items and page in a cache (TanStack Query's infinite queries, or a store), and restore the scroll position from `sessionStorage`.
- **"There are 10,000 reviews and scrolling gets slow."** Appending forever keeps 10,000 DOM nodes alive. Combine infinite loading with a virtualised list (Q22), which renders only the visible rows.

> **Say it in the interview (30 sec):** "I put an empty sentinel `div` after the list and watch it with an `IntersectionObserver` with a 300 px root margin. The hook keeps `items`, `page`, `attempt` and a status of idle, loading, error or done. The observer exists only while the status is idle, and it disconnects itself before calling `loadMore`, so one scroll can never load a page twice. Each page fetch uses an `AbortController` and appends with a functional update. Errors show a Retry button. For very long feeds, I add virtualisation."

## Q9. Build a multi-step form (wizard) with validation — a bank KYC form
`★★★ Must-know` · `Asked ~65/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Problem:** Build a 3-step KYC form for a bank account opening. Step 1 asks for name (at least 2 letters), Indian mobile (10 digits starting with 6–9) and email. Step 2 asks for PAN (format `ABCDE1234F`) and date of birth (age 18 or more). Step 3 shows a review and submits to `submitKyc(values)`, which returns a promise. Back must keep the typed data.

**What the interviewer is testing:** They check how you shape form state: one object for all steps, or one per step. They look for validation as a pure function, with errors derived instead of stored. They watch when errors appear: only after the user touches a field or clicks Next. Finally, they check accessible errors, focus on the first invalid field, and a guard against double submit.

**Round plan (60–90 min):** In the first 10 minutes, build step 1 with controlled inputs and a Next button that moves to step 2. In the middle, add the rules object, the `validate` function, the touched map and step-wise validation. Then build the review step and the submit with a server error. Use the last 20 minutes for ARIA error links, focus on the first invalid field, the double-submit guard, PAN upper-casing and a walkthrough.

**Component tree and state shape:**

```mermaid
flowchart TD
  A["OpenAccountPage"] --> B["KycWizard - owns values, step, touched, submitting, serverError"]
  B --> C["STEPS config - title and fields per step"]
  B --> D["validate helper - pure, uses RULES"]
  B --> E["Field - label, input, error text"]
  B --> F["Review - read-only summary"]
  B --> G["Back and Next or Submit buttons"]
```

*What to notice:* `errors` is not in the state list. It is computed from `values` on every render.

**State flow:** (the user clicks Next on step 1 with a bad mobile number)

```mermaid
sequenceDiagram
  participant U as User
  participant W as KycWizard
  participant V as validate
  participant F as Mobile Field
  U->>W: clicks Next on step 1
  W->>V: validate values for name, mobile, email
  V-->>W: mobile error only
  W->>W: mark the three fields touched
  W->>F: focus the mobile input
  F-->>U: red text Enter a valid 10-digit mobile
  U->>W: fixes the mobile and clicks Next
  W-->>U: step 2 KYC shown
```

1. The user clicks Next, which submits the form for step 1.
2. The wizard validates only step 1's fields.
3. Only the mobile number fails.
4. All three step-1 fields are marked touched, so their errors may now show.
5. Focus moves to the first invalid field, the mobile input.
6. The user sees the error text, and a screen reader reads it through `aria-describedby`.
7. The user fixes the number. The error disappears on that render, because it is derived.
8. Next now passes, and step 2 is shown.

**Approach in plain English:**

Start with the state shape, because a wizard goes wrong there. Keep one `values` object for all steps, not one per step component. If each step owned its own state, going Back would unmount the step and lose the data. With one object in the parent, Back and Next only change a `step` number.

Next, put the rules in one plain object: field name to a function that returns an error message or an empty string. A `validate(values, fields)` function runs the rules for the given fields and returns an errors object. Because this is a pure function, we run it on every render. We never store `errors` in state, so it can never be stale after the user types (see C2).

We do not want red errors while the user is still typing the first letter. So we keep a `touched` map. A field's error shows only after the field is blurred, or after the user clicks Next. Next validates only the current step's fields. If any fail, it marks them touched and focuses the first bad input. Otherwise it moves to the next step.

The last step shows a review and calls the server. We set `submitting` to disable the button, catch a server error such as "PAN already linked", and show it in a `role="alert"` box. Each input links to its error text with `aria-describedby`, so a screen reader reads the error with the field.

In simple words: one values object for all steps, errors computed from rules, and Next checks only the current step.

**Solution — part 1: rules, steps and the `validate` helper**

```js
function ageOn(dob, today) {
  const [y, m, d] = dob.split('-').map(Number); // "2001-08-15" from <input type=date>
  const hadBirthday =
    today.getMonth() + 1 > m || (today.getMonth() + 1 === m && today.getDate() >= d);
  return today.getFullYear() - y - (hadBirthday ? 0 : 1);
}

const RULES = {
  name: (v) => (v.trim().length >= 2 ? '' : 'Enter at least 2 letters'),
  mobile: (v) => (/^[6-9]\d{9}$/.test(v) ? '' : 'Enter a valid 10-digit mobile'),
  email: (v) => (/^\S+@\S+\.\S+$/.test(v) ? '' : 'Enter a valid email'),
  pan: (v) => (/^[A-Z]{5}\d{4}[A-Z]$/.test(v) ? '' : 'PAN looks like ABCDE1234F'),
  dob: (v) => (v && ageOn(v, new Date()) >= 18 ? '' : 'You must be 18 or older'),
};

export const STEPS = [
  { title: 'Personal details', fields: ['name', 'mobile', 'email'] },
  { title: 'KYC', fields: ['pan', 'dob'] },
  { title: 'Review', fields: [] },
];

export function validate(values, fields) {
  const errors = {};
  for (const f of fields) {
    const msg = RULES[f](values[f] ?? '');
    if (msg) errors[f] = msg;
  }
  return errors;
}
```

**What this code does, line by line:**
1. **Lines 1–6:** `ageOn` computes age from a `YYYY-MM-DD` string. We split the string instead of using `new Date(dob)`, because that parses as UTC and can shift the day in some time zones. One year is subtracted if this year's birthday has not come yet.
2. **Line 9:** Name needs 2 or more letters after trimming, so "  " is not a name.
3. **Line 10:** Indian mobile numbers have 10 digits and start with 6, 7, 8 or 9. The regex checks both.
4. **Line 11:** A simple email check: something, `@`, something, a dot, something. Exact email validation belongs to the server.
5. **Line 12:** PAN is 5 letters, 4 digits and 1 letter. We upper-case the input elsewhere, so users can type in lower case.
6. **Line 13:** Date of birth must exist and give an age of 18 or more.
7. **Lines 16–20:** `STEPS` is config, not state. Adding a step means adding one line here, not new branching code.
8. **Lines 22–29:** `validate` runs only the rules for the given fields and returns `{ field: message }`. An empty object means valid.

**Solution — part 2: wizard state and step navigation**

```jsx
import { Fragment, useRef, useState } from 'react';

const INITIAL = { name: '', mobile: '', email: '', pan: '', dob: '' };
const LABELS = {
  name: 'Full name', mobile: 'Mobile', email: 'Email', pan: 'PAN', dob: 'Date of birth',
};

export function KycWizard({ submitKyc }) {
  const [values, setValues] = useState(INITIAL);
  const [step, setStep] = useState(0);
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const formRef = useRef(null);
  const { fields } = STEPS[step];
  const errors = validate(values, fields); // derived every render, never stored
  const isLast = step === STEPS.length - 1;

  const change = (e) => {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: name === 'pan' ? value.toUpperCase() : value }));
  };
  const blur = (e) => setTouched((t) => ({ ...t, [e.target.name]: true }));

  function next() {
    setTouched((t) => ({ ...t, ...Object.fromEntries(fields.map((f) => [f, true])) }));
    const firstBad = fields.find((f) => errors[f]);
    if (firstBad) {
      formRef.current.elements[firstBad].focus();
      return;
    }
    setStep((s) => s + 1);
  }
```

**What this code does, line by line:**
1. **Lines 3–6:** One `INITIAL` object for all steps and a labels map for display. Both live outside the component, so they are created once.
2. **Lines 9–14:** The state: all values, the current step, which fields were touched, the submit flag, the server error, and a ref to the `<form>` element.
3. **Lines 15–16:** The current step's fields, and their errors computed fresh from `values`. If the user fixes a field, the error vanishes on the same render.
4. **Lines 19–22:** One `change` handler for every input, keyed by the input's `name`. PAN is upper-cased as the user types, so "abcde1234f" becomes valid.
5. **Line 23:** On blur, the field becomes touched, so its error may appear after the user leaves it.
6. **Line 26:** Next marks all of this step's fields touched, so every error on the step shows at once.
7. **Lines 27–31:** If any field fails, we focus the first bad one through `form.elements[name]` and stay on the step. A keyboard user lands right on the problem.
8. **Line 32:** Otherwise we move forward. `values` is untouched, so Back later shows the same data.

**Solution — part 3: submit, render and the accessible `Field`**

```jsx
  async function submit(e) {
    e.preventDefault();
    if (!isLast) return next();
    if (submitting) return;
    setSubmitting(true);
    setServerError('');
    try {
      await submitKyc(values);
    } catch (err) {
      setServerError(err.message || 'Could not submit, please retry');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form ref={formRef} onSubmit={submit} noValidate>
      <h2>Step {step + 1} of {STEPS.length}: {STEPS[step].title}</h2>
      {fields.map((f) => (
        <Field key={f} name={f} label={LABELS[f]} value={values[f]}
          error={touched[f] ? errors[f] : ''} onChange={change} onBlur={blur} />
      ))}
      {isLast && (
        <dl>{Object.keys(INITIAL).map((k) => (
          <Fragment key={k}><dt>{LABELS[k]}</dt><dd>{values[k]}</dd></Fragment>
        ))}</dl>
      )}
      {serverError && <p role="alert">{serverError}</p>}
      {step > 0 && <button type="button" onClick={() => setStep(step - 1)}>Back</button>}
      <button type="submit" disabled={submitting}>
        {!isLast ? 'Next' : submitting ? 'Submitting…' : 'Submit'}
      </button>
    </form>
  );
}

function Field({ name, label, value, error, onChange, onBlur }) {
  const errorId = `${name}-error`;
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <input id={name} name={name} value={value} onChange={onChange} onBlur={onBlur}
        type={name === 'dob' ? 'date' : 'text'}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? errorId : undefined} />
      {error && <p id={errorId} className="error">{error}</p>}
    </div>
  );
}
```

**What this code does, line by line:**
1. **Lines 1–3:** The form's submit handles both Next and Submit. So pressing Enter in any field moves forward, which is what users expect.
2. **Line 4:** A second guard against double submit. The disabled button covers most cases. This line covers a fast double press before React re-renders.
3. **Lines 5–13:** We set `submitting`, clear the old server error and await the server. A failure such as "PAN already linked to another account" is shown. `finally` always re-enables the button.
4. **Line 17:** `noValidate` turns off the browser's own popups, so our messages are the only ones and look the same on every browser.
5. **Lines 19–22:** We render only the current step's fields. The error is passed only if the field is touched.
6. **Lines 23–27:** The review step lists every value from the same `values` object. This proves the data survived Back and Next.
7. **Lines 28–29:** The server error uses `role="alert"`, so it is announced at once. Back is a `type="button"`, so it never submits the form.
8. **Lines 37–48:** `Field` links the label to the input with `htmlFor`. When there is an error, `aria-invalid` marks the input and `aria-describedby` points to the error text, so a screen reader reads "Mobile, invalid, Enter a valid 10-digit mobile".

**Dry run:** a user on a mobile phone, today is 22 Dec 2026.

| Step | User action | State after | Screen shows |
|---|---|---|---|
| 1 | clicks Next with all fields empty | step 0, touched name, mobile, email | three errors, focus on Full name |
| 2 | types "Ravi Kumar" | values.name set | name error gone, other two remain |
| 3 | types mobile "58765 43210" | values.mobile "5876543210" | mobile error stays, starts with 5 |
| 4 | fixes it to "9876543210", fills email, Next | step 1 | KYC step, no errors yet |
| 5 | types PAN "abcde1234f", DOB 2010-03-01 | pan "ABCDE1234F", dob set | nothing red yet, fields untouched |
| 6 | clicks Next | touched pan, dob | "You must be 18 or older", focus on DOB |
| 7 | changes DOB to 2001-08-15, Next | step 2 | review list with all 5 values |
| 8 | clicks Back, then Next | step 1, then step 2 | same values, nothing lost |
| 9 | clicks Submit, server says "PAN already linked" | submitting true, then false, serverError set | alert with the server message |

Read the "State after" column to see that `errors` never appears — it is always derived. Row 3 shows why touched matters: the error stays visible while typing because the field was already touched in row 1. Row 8 proves the single `values` object: going Back and forward loses nothing.

**Edge cases & accessibility:**
- **Errors too early:** showing "Enter a valid email" after the first letter feels rude. We show errors only after blur or Next, and then update them live as the user fixes them.
- **Focus on the first invalid field:** without it, a keyboard or screen-reader user clicks Next and nothing seems to happen. Moving focus tells them exactly where to look.
- **Double submit:** two KYC submissions can create two applications or hit a rate limit. The disabled button plus the `if (submitting)` check stop it. The server should still use an idempotency key.
- **Pasted values with spaces:** "98765 43210" fails the regex. Strip spaces in `change` for the mobile field, or show a clear message, because users often paste numbers with spaces.
- **Date input support:** `type="date"` gives a native picker on phones and a `YYYY-MM-DD` value, which `ageOn` expects.

**Follow-ups & traps:**
- **"Should you validate on change or on blur?"** Validating and showing errors on every change is the common wrong answer — it shouts at users mid-typing. The usual pattern is to validate on blur first, then re-validate on change once the field has an error. Our `touched` map gives exactly that.
- **"The bank wants to check if the PAN is already used."** Do not call the API on every keystroke without control. Debounce the PAN check, abort the old request on each new value (the C3 pattern), and show "Checking…" while it runs. The server must check again on submit, because the client can be bypassed.
- **"Would you write this by hand in production?"** No. In real projects I would use `react-hook-form` with a `zod` schema, which gives uncontrolled inputs (fewer re-renders), schema validation and typed errors. Writing it by hand in the round shows you understand what those libraries do.
- **"Save a draft if the user closes the tab."** Saving PAN and date of birth in `localStorage` is a privacy risk, because it stays forever and any script on the page can read it. Use `sessionStorage`, which is cleared when the tab closes, or save the draft on the server behind login. Never store full card numbers.
- **"Add a card number field."** A card field needs formatting in groups of 4, caret control and a Luhn check. That is a separate drill, covered in Q29.

> **Say it in the interview (30 sec):** "I keep one `values` object for all steps and only change a `step` number, so Back never loses data. The rules are a plain object of functions, and `validate` runs only the current step's fields. Errors are derived every render, never stored, so they cannot go stale. A `touched` map decides when to show them: after blur or after Next. Next focuses the first invalid field. Each input links to its error with `aria-describedby`, and the submit button is disabled while submitting to stop double KYC requests. In production, I would use react-hook-form with zod."

## Q10. Build a star rating component — hover preview, click to rate, keyboard friendly
`★★☆ Should-know` · `Asked ~55/100 (est.)` · `India: Service · Mid-product` · `Also: Dubai · EU`

**Problem:** Build a `StarRating` like the one Swiggy or Zomato shows after a delivery. It shows 5 stars. Hovering over star 4 lights up stars 1–4 as a preview. Clicking sets the rating. The parent owns the value: `<StarRating value={rating} onChange={setRating} />`. Output: the chosen number (1–5), shown as filled stars.

**What the interviewer is testing:** First, whether you separate the *real* value (owned by the parent) from the *temporary* hover preview (owned by the star component). Second, whether you can derive what to paint (`hover || value`) instead of keeping a third piece of state. Third, accessibility: most candidates render clickable `<span>`s that a keyboard user cannot reach. Using native radio inputs shows you know the platform gives you keyboard support for free.

**Round plan (60–90 min):** In the first 10 minutes, get 5 stars on screen and make a click set the value. That is the working basic. In the middle, add the hover preview and the controlled `value`/`onChange` API. Use the last 20 minutes for keyboard support with radio inputs, screen-reader text, a focus ring, a "read-only" mode, and a short walkthrough.

**Component tree and state shape:**

```mermaid
flowchart TD
  A["DeliveryFeedback - owns rating"] --> B["StarRating - owns hover only"]
  B --> C["label x 5"]
  C --> D["radio input - visually hidden"]
  C --> E["star span - aria-hidden"]
  A --> F["Submit button - disabled until rated"]
```

*What to notice:* the rating lives in the parent because the parent submits it; only the hover preview lives inside the stars.

**State flow:**

```mermaid
sequenceDiagram
  participant U as User
  participant S as StarRating
  participant P as Parent
  U->>S: mouse enters star 4
  S->>S: setHover 4, paints stars 1 to 4
  U->>S: clicks star 4
  S->>P: onChange 4
  P->>S: re-render with value 4
  U->>S: mouse leaves the group
  S->>S: setHover 0, paints value 4
```

1. Moving the mouse over star 4 sets the local `hover` to 4, so stars 1–4 light up as a preview.
2. The star component repaints using `shown = hover || value`, so no extra state is needed.
3. Clicking star 4 checks the hidden radio input, which fires `onChange(4)` up to the parent.
4. The parent stores 4 and re-renders the stars with `value = 4`.
5. Leaving the group resets `hover` to 0, so `shown` falls back to the saved value of 4.

**Approach in plain English:** Start by asking, "who needs this number?" The parent form submits the rating, so the parent owns `value`. The stars only need a short-lived hover number, so that stays local. This is the controlled-component pattern from C2.

Next, decide what to paint. A star is filled when its number is `<= shown`, where `shown` is the hover value if the user is hovering, else the saved value. Because `0` is falsy, `hover || value` gives exactly this. We never store "filled stars" as state, because it can be computed.

For accessibility, do not build clickable `<span>`s. A star rating is just "pick one of five", which is a radio group. So each star is a `<label>` wrapping a visually hidden `<input type="radio">`. The browser then gives Tab to reach the group, arrow keys to move, and screen-reader text like "3 of 5 stars, radio button, checked". The visible star is decoration, so it gets `aria-hidden`. A `fieldset` with a `legend` names the whole group.

In simple words: the parent owns the chosen rating, the star only remembers the hover, and native radio inputs give keyboard support for free.

**Solution — part 1: the `StarRating` component**

```jsx
import { useState } from 'react';

export function StarRating({ value, onChange, max = 5, name = 'rating', label }) {
  const [hover, setHover] = useState(0);
  const shown = hover || value; // derived: preview wins while hovering

  return (
    <fieldset className="stars" onMouseLeave={() => setHover(0)}>
      <legend>{label}</legend>
      {Array.from({ length: max }, (_, i) => i + 1).map((star) => (
        <label key={star} onMouseEnter={() => setHover(star)}>
          <input
            type="radio"
            className="visually-hidden"
            name={name}
            value={star}
            checked={value === star}
            onChange={() => onChange(star)}
          />
          <span aria-hidden="true" className={star <= shown ? 'star on' : 'star'}>
            ★
          </span>
          <span className="visually-hidden">
            {star} of {max} stars
          </span>
        </label>
      ))}
    </fieldset>
  );
}
```

**What this code does, line by line:**
1. **Lines 3–5:** The component takes `value` and `onChange` from the parent, so it is controlled. Only `hover` is local, because nobody outside needs the preview.
2. **Line 5:** `shown` is derived on every render. While hovering it is the hovered star; otherwise it is the saved value. Storing it would create a value that can go stale.
3. **Line 8:** `onMouseLeave` sits on the whole group, not on each star. Moving between stars should not flicker back to the saved value.
4. **Line 9:** The `legend` gives the group an accessible name, such as "Rate your delivery".
5. **Line 10:** `Array.from({ length: max }, ...)` builds `[1, 2, 3, 4, 5]`, so `max` can change without code changes.
6. **Line 11:** Each star is a `label`. Clicking anywhere on a label checks its radio input, so we need no click handler.
7. **Lines 12–19:** A real radio input. The shared `name` makes the five inputs one group, so arrow keys move between them. `checked` keeps it controlled by `value`.
8. **Lines 20–22:** The visible star. It is `aria-hidden` because a screen reader should not say "black star" five times.
9. **Lines 23–25:** Hidden text read aloud, for example "4 of 5 stars". Sighted users never see it.

**Solution — part 2: the parent and the CSS that makes it work**

```jsx
export function DeliveryFeedback({ onSubmit }) {
  const [rating, setRating] = useState(0);
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(rating); }}>
      <StarRating value={rating} onChange={setRating} label="Rate your delivery" />
      <p aria-live="polite">{rating ? `You rated ${rating} of 5` : 'Not rated yet'}</p>
      <button type="submit" disabled={rating === 0}>Submit</button>
    </form>
  );
}
```

```css
.visually-hidden { position: absolute; width: 1px; height: 1px;
  overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
.star { font-size: 28px; color: #c8c8c8; cursor: pointer; }
.star.on { color: #f5a623; }
label:has(input:focus-visible) .star { outline: 2px solid #1a73e8; }
```

**What this code does, line by line:**
1. **JSX lines 1–2:** The parent owns `rating` and starts at 0, meaning "not rated".
2. **JSX line 4:** The form submits the number. `preventDefault` stops the page reload.
3. **JSX line 5:** We pass `setRating` directly as `onChange`. That is the whole controlled contract.
4. **JSX line 6:** A polite live region tells screen-reader users the result after each change.
5. **JSX line 7:** Submit stays disabled until a star is chosen, so we never send a 0 rating.
6. **CSS lines 1–2:** The standard "visually hidden" recipe. The input stays in the accessibility tree and keeps focus, but takes no space. Do not use `display: none`, because that removes it from keyboard and screen readers.
7. **CSS lines 3–4:** Grey stars by default and gold when `on`.
8. **CSS line 5:** The input is hidden, so we draw the focus ring on its star. Without this, keyboard users cannot see where they are.

**Dry run:**

| Step | User action | State after | Screen shows |
|---|---|---|---|
| 1 | Page loads | value 0, hover 0 | 5 grey stars, Submit disabled |
| 2 | Mouse over star 4 | value 0, hover 4 | stars 1–4 gold (preview) |
| 3 | Click star 4 | value 4, hover 4 | stars 1–4 gold, "You rated 4 of 5" |
| 4 | Mouse leaves group | value 4, hover 0 | stars 1–4 gold (saved value) |
| 5 | Tab in, press ArrowLeft | value 3, hover 0 | stars 1–3 gold, "You rated 3 of 5" |
| 6 | Mouse over star 5 | value 3, hover 5 | all 5 gold (preview only) |

Read the table row by row: the "State after" column has only two numbers, yet the screen changes correctly every time. Step 6 is the key one. The preview shows 5 stars while the saved value is still 3, which proves preview and value are separate.

**Edge cases & accessibility:**
- **Keyboard only:** Tab reaches the group and arrow keys change the rating, because native radios do this. A `span`-based version needs a custom key handler and roving `tabIndex`, which is extra code and easy to get wrong.
- **Touch screens:** There is no hover on a phone, so the first tap rates directly. This works because `hover` simply stays 0.
- **Two ratings on one page:** Each instance needs a different `name`. Otherwise the browser treats all ten radios as one group, and picking "food 4" unchecks "delivery 3".
- **Colour alone:** Gold vs grey is not enough for colour-blind users. The live text "You rated 4 of 5" fixes this.
- **Invalid value:** If the parent passes 7 with `max = 5`, every star is lit and no radio is checked. Clamp the value in the parent or log a warning.

**Follow-ups & traps:**
- **"Can I click the same star again to clear it?"** The wrong idea is to put this in `onChange`, because a checked radio does not fire `onChange` when clicked again. The right idea is an `onClick` on the input: `onClick={() => star === value && onChange(0)}`. `onClick` fires even when the radio is already checked.
- **"Add half stars."** The wrong idea is ten separate star elements. Instead, keep 5 stars and use 10 radios with values 0.5 to 5. Paint each star with a CSS gradient or two clipped halves. The data stays one number.
- **"Make a read-only version for the restaurant card."** Do not reuse the radio group, because screen readers would offer an input that cannot change. Render one element with `role="img"` and `aria-label="Rated 4.3 of 5"`, plus the decorative stars.
- **"Why not store `filledCount` in state?"** It would always equal `hover || value`, so it is derived state. Two sources of truth drift apart; for example, the mouse leaves and `filledCount` is not reset.

> **Say it in the interview (30 sec):** "The parent owns the rating, so the component is controlled with `value` and `onChange`. Only the hover preview is local state, and I paint stars from `hover || value`, so there is no extra state to sync. For accessibility I use visually hidden radio inputs inside labels. That gives me Tab, arrow keys and screen-reader text for free. I add a focus ring on the star and a live text for colour-blind users. A rating widget is the kind of small component that belongs in a shared design system, like the one I built for Fuel-ix at TELUS."

## Q11. Build a modal with a portal, a focus trap and Escape to close
`★★★ Must-know` · `Asked ~60/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Problem:** Build a reusable `<Modal open onClose title>` for a banking app. It opens over the page, for example "Delete payee?". While it is open: focus moves inside it, Tab cannot leave it, Escape closes it, a click on the dark backdrop closes it, and the page behind cannot scroll. When it closes, focus returns to the button that opened it. Bonus: `const ok = await confirm('Delete payee?')`.

**What the interviewer is testing:** Portals, because a modal inside a card with `overflow: hidden` or a low `z-index` gets clipped. Effects with proper cleanup, because the modal adds a key listener and changes `body` styles. Focus management, which is where most candidates stop too early. And one subtle React point: an inline `onClose` prop changes every render, which can re-run the effect and steal focus. Senior candidates spot that.

**Round plan (60–90 min):** In the first 10 minutes, show and hide a box with a button and render it through `createPortal`. In the middle, add the backdrop click, the Escape key and the body scroll lock, all with cleanup. Spend the last 20 minutes on the focus trap, restoring focus, the ARIA roles, the `onClose` ref fix, and the promise-based `confirm` if time allows.

**Component tree and state shape:**

```mermaid
flowchart TD
  A["PayeesPage - owns open"] --> B["Delete button - the opener"]
  A --> C["Modal - no state, refs only"]
  C -->|"createPortal"| D["document.body"]
  D --> E["Backdrop"]
  E --> F["Dialog box - role dialog"]
  F --> G["Title, content, buttons"]
```

*What to notice:* the modal is declared inside the page, but its DOM is mounted under `body`, so no parent CSS can clip it.

**State flow:**

```mermaid
sequenceDiagram
  participant U as User
  participant P as PayeesPage
  participant M as Modal effect
  participant D as Document
  U->>P: clicks Delete payee
  P->>M: open becomes true
  M->>D: save opener, focus first button, lock scroll
  U->>D: presses Tab on last button
  D->>M: keydown Tab
  M->>D: preventDefault, focus first button
  U->>D: presses Escape
  M->>P: onClose
  P->>M: open false, cleanup runs
  M->>D: unlock scroll, focus opener again
```

1. The user clicks "Delete payee", so the page sets `open` to true.
2. The modal's effect runs after paint and receives `open = true`.
3. It remembers the opener, focuses the first button inside, and locks body scroll.
4. Tab on the last button is caught by the keydown listener.
5. The listener cancels the default move and focuses the first button, so focus loops.
6. Escape calls `onClose`, and the page sets `open` to false.
7. The effect cleanup removes the listener, restores scroll, and focuses the opener again.

**Approach in plain English:** A modal has three jobs: draw on top, keep the user inside, and clean up after. Each job maps to one tool.

To draw on top, use `createPortal(children, document.body)`. React still treats the modal as a child of the page. Props, context and events bubble through the React tree as normal. Only the DOM position changes, so `overflow: hidden` and stacking contexts on parents cannot clip it.

To keep the user inside, write one effect that runs while `open` is true. It saves `document.activeElement` (the opener), focuses the first focusable element, and adds a `keydown` listener. On Tab from the last element, it jumps to the first. On Shift+Tab from the first, it jumps to the last. Escape calls `onClose`. The same effect sets `body` overflow to hidden.

To clean up, the effect returns a function. It removes the listener, restores the old overflow, and puts focus back on the opener. Keyboard users then continue from where they were.

One trap remains. Parents usually write `onClose={() => setOpen(false)}`, a new function every render. If `onClose` is in the effect's dependency list, the effect re-runs on each parent render and moves focus to the first button. So we keep the latest `onClose` in a ref. The effect then depends only on `open`.

In simple words: render the dialog at the end of the body, keep focus inside it, close on Escape, and give focus back when it closes.

**Solution — part 1: setup and the latest-callback ref**

```jsx
import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';

const FOCUSABLE = [
  'a[href]', 'button:not([disabled])', 'input:not([disabled])',
  'select:not([disabled])', 'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

export function Modal({ open, onClose, title, children }) {
  const dialogRef = useRef(null);
  const onCloseRef = useRef(onClose);
  const titleId = useId();

  useEffect(() => {
    onCloseRef.current = onClose; // latest callback, no effect re-run
  });
```

**What this code does, line by line:**
1. **Lines 1–2:** `createPortal` comes from `react-dom`, not `react`, because it is about where DOM nodes go.
2. **Lines 4–8:** One CSS selector for "things Tab can reach". It skips disabled controls and `tabindex="-1"`, which Tab also skips.
3. **Line 11:** `dialogRef` points at the dialog box, so we can search inside it for focusable elements.
4. **Line 12:** `onCloseRef` holds the newest `onClose`. A ref changes without causing a render or an effect re-run.
5. **Line 13:** `useId` gives a unique id for the title. Two modals on a page will not clash.
6. **Lines 15–17:** An effect with no dependency list runs after every render. It keeps the ref current, so Escape always calls the latest `onClose`.

**Solution — part 2: the focus trap effect**

```jsx
  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement;
    const dialog = dialogRef.current;
    const nodes = () => dialog.querySelectorAll(FOCUSABLE);
    (nodes()[0] ?? dialog).focus();
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function onKeyDown(e) {
      if (e.key === 'Escape') return onCloseRef.current();
      if (e.key !== 'Tab') return;
      const list = nodes();
      if (list.length === 0) return e.preventDefault();
      const first = list[0];
      const last = list[list.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || active === dialog)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    }
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = oldOverflow;
      opener?.focus?.();
    };
  }, [open]);
```

**What this code does, line by line:**
1. **Line 2:** When closed, do nothing. The cleanup from the previous open run has already undone everything.
2. **Line 3:** Save the element that had focus before opening, usually the "Delete payee" button. We need it to return focus on close.
3. **Lines 5–6:** `nodes()` is a function, not a saved list, so it sees buttons added later. Focus goes to the first focusable element, or to the dialog itself if there is none.
4. **Lines 7–8:** Save the old `overflow` before locking. If the page already had a custom value, we restore that, not an empty string.
5. **Line 11:** Escape closes the modal through the ref, so it always uses the newest `onClose`.
6. **Lines 13–14:** Read the focusable list again on every Tab, because content may have changed. If nothing is focusable, block Tab completely.
7. **Lines 18–20:** Shift+Tab on the first element (or on the dialog box itself) wraps to the last one.
8. **Lines 21–23:** Tab on the last element wraps to the first one. In every other case the browser moves focus normally.
9. **Lines 26–31:** Cleanup undoes all three changes: listener, scroll lock and focus. It runs on close and on unmount.
10. **Line 32:** The only dependency is `open`. Because `onClose` is read from the ref, a new inline function does not re-run the trap.

**Solution — part 3: rendering through the portal**

```jsx
  if (!open) return null;
  return createPortal(
    <div
      className="backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onCloseRef.current();
      }}
    >
      <div ref={dialogRef} role="dialog" aria-modal="true"
        aria-labelledby={titleId} tabIndex={-1} className="dialog">
        <h2 id={titleId}>{title}</h2>
        {children}
        <button type="button" onClick={() => onCloseRef.current()}>Close</button>
      </div>
    </div>,
    document.body
  );
}
```

**What this code does, line by line:**
1. **Line 1:** A closed modal renders nothing. Its DOM and listeners are gone.
2. **Line 2:** `createPortal(jsx, document.body)` mounts the JSX under `body` while keeping it in the React tree.
3. **Lines 5–7:** Close only when the press starts on the backdrop itself. `e.target === e.currentTarget` ignores presses inside the box. Using `onMouseDown` avoids a bug: a text selection that starts inside and ends on the backdrop would close the modal with `onClick`.
4. **Lines 9–10:** `role="dialog"` and `aria-modal="true"` tell screen readers this is a modal. `aria-labelledby` makes them read the title on open. `tabIndex={-1}` lets the box take focus by code, but not by Tab.
5. **Lines 11–13:** The title, the caller's content, and a visible Close button. A visible close is needed for mouse and touch users who do not know about Escape.

**Dry run:**

| Step | User action | State / effect | Focus is on |
|---|---|---|---|
| 1 | Click "Delete payee" | open true, opener saved, scroll locked | "Cancel" (first button) |
| 2 | Press Tab | normal move | "Delete" |
| 3 | Press Tab on last | wrap by trap | "Cancel" |
| 4 | Press Shift+Tab | wrap backwards | "Close" (last) |
| 5 | Parent re-renders, new inline onClose | ref updated, trap not re-run | still "Close" |
| 6 | Press Escape | onClose, open false, cleanup | "Delete payee" (opener) |

Read the last column as the keyboard user's journey. Step 5 is the senior detail. Without the ref, the effect would re-run and jump focus to "Cancel" on every parent render. Step 6 shows cleanup returning focus to the opener, so the user does not restart from the page top.

**Solution — part 4 (follow-up): `await confirm()` with a promise**

```jsx
import { useCallback, useRef, useState } from 'react';

export function useConfirm() {
  const [message, setMessage] = useState(null);
  const resolveRef = useRef(null);

  const confirm = useCallback((text) => {
    resolveRef.current?.(false); // settle any older open question
    setMessage(text);
    return new Promise((resolve) => { resolveRef.current = resolve; });
  }, []);

  const answer = (ok) => {
    resolveRef.current?.(ok);
    resolveRef.current = null;
    setMessage(null);
  };

  const dialog = (
    <Modal open={message !== null} onClose={() => answer(false)} title="Please confirm">
      <p>{message}</p>
      <button type="button" onClick={() => answer(false)}>Cancel</button>
      <button type="button" onClick={() => answer(true)}>Yes, delete</button>
    </Modal>
  );
  return { confirm, dialog };
}
```

**What this code does, line by line:**
1. **Lines 4–5:** `message` controls whether the modal is open. `resolveRef` stores the `resolve` function of the waiting promise. It is a ref because changing it should not re-render.
2. **Lines 7–11:** `confirm(text)` opens the modal and returns a promise. The caller's `await` pauses until someone calls `resolve`. Line 8 settles an older question first, so no promise waits forever.
3. **Lines 13–17:** `answer(ok)` resolves the promise with true or false, clears the ref, and closes the modal.
4. **Lines 19–25:** The hook returns ready-made JSX. Cancel, Escape and the backdrop all answer `false`.
5. **Usage:** put `{dialog}` once in the page. Then write `if (await confirm('Delete payee Ravi Kumar?')) await deletePayee(id);`. The click handler reads top to bottom like a normal `if`.

**Edge cases & accessibility:**
- **Server-side rendering:** `document` does not exist on the server, so `createPortal(..., document.body)` crashes in Next.js. Render the portal only after mount, or only when `open` is true after a user click.
- **Nested modals:** Two traps both listen on `document`, and both react to one Escape. Keep a stack of open modals and let only the top one handle keys.
- **Screen readers can still reach the page behind:** `aria-modal` is not honoured everywhere. Add the `inert` attribute to the app root while open, which blocks focus and clicks behind the modal.
- **iOS scroll lock:** `overflow: hidden` on `body` does not always stop scrolling on older iOS Safari. Teams use `position: fixed` on body plus saving `scrollY` as a fallback.
- **Focus on open:** For a destructive action, focus "Cancel" first, not "Delete". An accidental Enter should not delete a payee.

**Follow-ups & traps:**
- **"Why not just use `z-index: 9999`?"** That is the wrong fix, because `z-index` only works inside the same stacking context. A parent with `transform` or `overflow: hidden` still clips the modal. A portal moves the DOM out of that parent, so the problem disappears.
- **"Do events from inside the portal reach the page?"** Many say no, because the DOM is under `body`. That is wrong: React bubbles synthetic events through the React tree. A click inside the modal reaches an `onClick` on the page wrapper. Call `stopPropagation` if that causes trouble.
- **"Is there a native way?"** Yes. `<dialog>` with `showModal()` gives a top layer above everything, Escape to close, a `::backdrop` and an inert page behind it *(as of Dec 2026, in all evergreen browsers)*. You still restore focus and handle `onClose` yourself. In an interview, build it by hand, then mention `<dialog>` as the production choice.
- **"Why `useEffect` and not `useLayoutEffect` for focus?"** Either works. `useLayoutEffect` focuses before the first paint and avoids a one-frame focus flash. The trap is the same; only timing changes.
- **"What breaks if you list `onClose` in the dependencies?"** Each parent render passes a new arrow, so the effect cleans up and re-runs. Focus jumps to the first button while the user is typing in the modal. The ref pattern above fixes it.

> **Say it in the interview (30 sec):** "I render the modal through `createPortal` into `document.body`, so no parent overflow or stacking context can clip it. One effect, keyed only on `open`, saves the opener, focuses the first button, locks scroll and adds a keydown listener. Tab and Shift+Tab wrap inside, and Escape closes. Its cleanup removes the listener, unlocks scroll and returns focus to the opener. I keep `onClose` in a ref, so an inline callback does not re-run the trap and steal focus. For production I would compare this with the native `dialog` element and `inert`."

## Q12. Build a 6-digit OTP input — auto-advance, backspace, paste and SMS autofill
`★★☆ Should-know` · `Asked ~55/100 (est.)` · `India: Service · GCC · Mid-product (BFSI)` · `Also: Dubai`

**Problem:** Build the OTP screen every Indian bank and UPI app has. Show 6 boxes, one digit each. Typing a digit moves to the next box. Backspace on an empty box goes back. Pasting "736921" fills all boxes. When all 6 are filled, call `onComplete('736921')` exactly once.

**What the interviewer is testing:** Managing a list of inputs with refs (one ref per box), which is different from normal state. Careful event handling: `onChange` for typing and paste, `onKeyDown` for Backspace and arrows. Real-world details: SMS autofill on phones, a paste that contains spaces, and not submitting twice. The quality signal is how many edge cases you handle without the code turning messy.

**Round plan (60–90 min):** In the first 10 minutes, render 6 inputs from a `digits` array and auto-advance on typing. In the middle, add Backspace, arrows and `onComplete`. Spend the last 20 minutes on paste and autofill, the double-submit guard, `inputMode`, labels per box, and the walkthrough.

**Component tree and state shape:**

```mermaid
flowchart TD
  A["OtpScreen - owns verify status"] --> B["OtpInput - owns digits array"]
  B --> C["refs array - 6 DOM inputs"]
  B --> D["submitted ref - double submit guard"]
  B --> E["input x 6 - one digit each"]
  A --> F["ResendOtp timer - see Q14"]
```

*What to notice:* digits are state because they show on screen; the input elements and the "already submitted" flag are refs because changing them must not re-render.

**State flow:**

```mermaid
sequenceDiagram
  participant U as User
  participant B as Box 3
  participant O as OtpInput
  participant P as Parent
  U->>B: types 2
  B->>O: onChange with value 2
  O->>O: digits index 2 set to 2
  O->>B: focus moves to box 4
  U->>B: pastes 736921 in box 1
  O->>O: spread six digits, all filled
  O->>P: onComplete 736921, once
```

1. The user types "2" in the third box.
2. The box's `onChange` reports the new value to `OtpInput`.
3. `OtpInput` copies the array and sets index 2 to "2".
4. Focus moves to the fourth box through the refs array.
5. Later the user pastes "736921" into the first box.
6. More than two characters means paste, so the digits spread across all six boxes.
7. All boxes are filled and the guard is open, so `onComplete` fires once.

**Approach in plain English:** The source of truth is one array, `['', '', '', '', '', '']`. Each box shows one item. We keep the six DOM inputs in a refs array, so code can move focus with `inputs.current[i].focus()`.

Typing is the common case. When a box gets focus, we select its text. Then a new key press replaces the old digit instead of making "52". In `onChange` we remove non-digits. If one or two characters remain, it was a key press, so we keep the newest character. If three or more remain, it was a paste or SMS autofill, so we spread them from this box onwards.

Backspace needs `onKeyDown`, because an empty box fires no `onChange`. If the box has a digit, clear it. If it is empty, clear the previous box and move there. Arrow keys simply move focus.

Finally, completion. Every update checks "are all six filled?". A `submitted` ref makes sure `onComplete` fires once, even if the user edits a digit and refills. Clearing any box opens the guard again.

In simple words: one array of digits, one box per digit; typing moves forward, Backspace moves back, and paste fills many boxes at once.

**Solution — part 1: state, focus helper and typing/paste**

```jsx
import { useRef, useState } from 'react';

export function OtpInput({ length = 6, onComplete }) {
  const [digits, setDigits] = useState(() => Array(length).fill(''));
  const inputs = useRef([]);
  const submitted = useRef(false);

  const focusAt = (i) => inputs.current[Math.max(0, Math.min(i, length - 1))]?.focus();

  function update(next) {
    setDigits(next);
    const full = next.every((d) => d !== '');
    if (full && !submitted.current) {
      submitted.current = true;
      onComplete?.(next.join(''));
    }
    if (!full) submitted.current = false;
  }

  function handleChange(i, e) {
    const raw = e.target.value.replace(/\D/g, '');
    if (!raw) return;
    // 1-2 chars = a key press (keep newest); 3+ = paste or SMS autofill
    const chars = raw.length > 2 ? raw.split('') : [raw.slice(-1)];
    const next = [...digits];
    chars.slice(0, length - i).forEach((d, k) => { next[i + k] = d; });
    update(next);
    focusAt(i + chars.length);
  }
```

**What this code does, line by line:**
1. **Line 4:** The lazy initialiser builds `['', '', '', '', '', '']` once, not on every render.
2. **Lines 5–6:** Two refs. `inputs` holds the six DOM nodes. `submitted` is the double-submit guard. Neither should cause a render.
3. **Line 8:** `focusAt` clamps the index between 0 and 5. Moving "right" from the last box or "left" from the first box is then safe.
4. **Lines 10–17:** `update` is the single place that saves digits. It fires `onComplete` only on the first moment all boxes are filled, and resets the guard when a box is cleared.
5. **Line 20:** Remove anything that is not a digit. Letters are ignored, and "123 456" becomes "123456".
6. **Line 21:** Nothing left means the user typed a letter. Keep the old value.
7. **Line 23:** One or two characters is a key press. We keep the last one, the newest. Three or more is a paste, so we keep all.
8. **Lines 24–25:** Copy the array (never mutate state) and write characters from box `i` onward. `slice(0, length - i)` stops a long paste from overflowing.
9. **Lines 26–27:** Save, then move focus after the last written digit. `focusAt` clamps it to box 6.

**Solution — part 2: Backspace, arrows and render**

```jsx
  function handleKeyDown(i, e) {
    if (e.key === 'Backspace') {
      e.preventDefault();
      const next = [...digits];
      if (next[i]) {
        next[i] = '';
      } else if (i > 0) {
        next[i - 1] = '';
        focusAt(i - 1);
      }
      update(next);
    } else if (e.key === 'ArrowLeft') {
      focusAt(i - 1);
    } else if (e.key === 'ArrowRight') {
      focusAt(i + 1);
    }
  }

  return (
    <div role="group" aria-label={`Enter the ${length}-digit OTP`}>
      {digits.map((d, i) => (
        <input
          key={i}
          ref={(el) => { inputs.current[i] = el; }}
          value={d}
          inputMode="numeric"
          autoComplete={i === 0 ? 'one-time-code' : 'off'}
          aria-label={`Digit ${i + 1} of ${length}`}
          onFocus={(e) => e.target.select()}
          onChange={(e) => handleChange(i, e)}
          onKeyDown={(e) => handleKeyDown(i, e)}
        />
      ))}
    </div>
  );
}
```

**What this code does, line by line:**
1. **Lines 2–3:** We handle Backspace ourselves and block the browser default, so the two cases below behave the same everywhere.
2. **Lines 5–6:** If this box has a digit, clear it and stay.
3. **Lines 7–9:** If this box is already empty, clear the previous box and move there. This matches what users expect from every banking app.
4. **Lines 12–15:** Arrow keys only move focus. They never change digits.
5. **Line 20:** A `group` with a label tells screen readers these six boxes belong together.
6. **Line 23:** Index keys are fine here. The boxes never reorder, insert or delete, so position is the identity.
7. **Line 24:** A ref callback stores each DOM node at its index. The braces matter: in React 19 a returned value is treated as a cleanup function.
8. **Line 26:** `inputMode="numeric"` opens the number pad on phones while keeping a text input, so leading zeros like "036921" survive.
9. **Line 27:** `autoComplete="one-time-code"` on the first box lets iOS and Android offer the OTP from the SMS. The whole code lands in box 1, and our paste branch spreads it.
10. **Line 28:** Each box has its own label, for example "Digit 2 of 6".
11. **Line 29:** Selecting on focus makes the next key replace the digit, instead of appending to it.

**Dry run:**

| Step | User action | digits after | Focus / output |
|---|---|---|---|
| 1 | Type 4 in box 1 | 4 _ _ _ _ _ | box 2 |
| 2 | Type 8, 2, 1 | 4 8 2 1 _ _ | box 5 |
| 3 | Backspace on empty box 5 | 4 8 2 _ _ _ | box 4 |
| 4 | Click box 1, paste "736 921" | 7 3 6 9 2 1 | box 6, onComplete("736921") |
| 5 | Box 6 focused, type 5 | 7 3 6 9 2 5 | box 6, no second call (guard) |
| 6 | Backspace, then type 1 | 7 3 6 9 2 1 | guard reset, onComplete("736921") |

Follow the "digits after" column as the source of truth. Step 4 shows the paste branch: the space is stripped and six digits fill all boxes. Steps 5 and 6 show the guard. An edit of a full code does not re-submit, but clearing and refilling does.

**Edge cases & accessibility:**
- **SMS autofill:** On phones the OS can put the whole code into box 1. Our "3 or more characters" rule treats it like a paste, so it just works.
- **Leading zero:** Never use `type="number"`. It drops leading zeros and shows spinner arrows. A text input with `inputMode="numeric"` is correct.
- **Typing before the selected digit:** If focus came by code without selection, the value can be "52". Taking the newest character keeps behaviour predictable.
- **Wrong OTP from server:** The parent should clear the boxes and focus box 1, and announce "Incorrect OTP" with `role="alert"`. Give `OtpInput` a `key` that changes to reset it fully.
- **Screen readers:** Six separate labels plus a group label let a blind user know where they are. Do not hide the inputs behind a single fake box.

**Follow-ups & traps:**
- **"Why not one input with `maxLength=6` styled as boxes?"** That is a valid design, and simpler for paste and autofill. The trade-off is styling: you need letter spacing or a background trick, and box-by-box focus styling is harder. Interviewers usually ask for six inputs, so mention both.
- **"Add a resend timer."** Do not decrement a counter in `setInterval`, because background tabs slow timers. Store the end time and compute the seconds left, as shown in Q14.
- **"Can the browser read the SMS for us?"** On Android Chrome the WebOTP API (`navigator.credentials.get({ otp: { transport: ['sms'] } })`) can read a specially formatted SMS *(as of Dec 2026, not supported on iOS)*. `autocomplete="one-time-code"` covers iOS. Use both, and always keep manual typing.
- **"The user pastes '123 456'."** This already works, because we strip non-digits before spreading. The wrong design checks `raw.length === 6` before cleaning, which rejects the paste.
- **"Why is `submitted` a ref, not state?"** It never changes what is on screen, and we read it in the same event that sets it. State would update only on the next render, so two fast events could both see `false` and submit twice.

> **Say it in the interview (30 sec):** "I keep one `digits` array as state and the six input elements in a refs array, so I can move focus by index. Focus selects the box, so typing replaces the digit. In `onChange` I strip non-digits; one or two characters is a key press and three or more is a paste or SMS autofill, which I spread from that box. Backspace on an empty box clears and focuses the previous one. A `submitted` ref makes sure `onComplete` fires once. I use `inputMode="numeric"` and `one-time-code` for phones, and a label per box for screen readers."

## Q13. Build a progress bar — then run 5 bars with at most 3 filling at a time
`★★☆ Should-know` · `Asked ~50/100 (est.)` · `India: Service · Mid-product` · `Also: EU`

**Problem:** Part 1: build `<ProgressBar value={42} label="Upload" />` that fills from 0 to 100%. Part 2: show 5 bars that simulate file uploads. Each takes 2 seconds. At most 3 may fill at the same time; the others wait. When a running bar finishes, the next waiting bar starts.

**What the interviewer is testing:** Part 1 checks clean props, clamping and ARIA for progress. It also checks animation basics: `transform` is cheap, `width` is not. Part 2 is really a concurrency question in UI form. Can you hold all progress in one array, run one timer, and decide each tick which bars may move? Can you stop the timer when work is done?

**Round plan (60–90 min):** In the first 10 minutes, render one bar whose fill follows `value`. In the middle, build the queue with one interval and the "first 3 unfinished" rule. Use the last 20 minutes for ARIA, `transform` vs `width`, stopping the interval when done, and the "real upload" follow-up.

**Component tree and state shape:**

```mermaid
flowchart TD
  A["UploadQueue - owns progress array"] --> B["one setInterval - 100 ms tick"]
  A --> C["ProgressBar x 5 - no state"]
  C --> D["track div - role progressbar"]
  D --> E["fill div - transform scaleX"]
  A --> F["status text - derived done flag"]
```

*What to notice:* one array holds all five numbers, and one timer drives them; the bars are pure display.

**State flow:**

```mermaid
sequenceDiagram
  participant T as Interval tick
  participant Q as UploadQueue
  participant B as Bars
  T->>Q: tick every 100 ms
  Q->>Q: walk array, move first 3 unfinished by 5
  Q->>B: re-render with new numbers
  T->>Q: tick after bar 1 reaches 100
  Q->>Q: bar 4 is now among first 3 unfinished
  Q->>Q: all 100, done true, interval cleared
```

1. The interval fires every 100 ms.
2. The updater walks the array and moves only the first three unfinished bars by 5%.
3. React re-renders the five bars with the new numbers.
4. When bar 1 reaches 100, it no longer counts as unfinished.
5. On the next tick bar 4 becomes one of the first three, so it starts.
6. When every bar is 100, `done` turns true and the effect clears the interval.

**Approach in plain English:** For the bar itself, clamp the value to 0–100, so bad input cannot draw a 140% bar. Draw a grey track and a coloured fill. Scale the fill with `transform: scaleX(0.42)` instead of `width: 42%`. A width change forces the browser to redo layout. A transform runs on the compositor, the GPU-friendly last stage, so it stays smooth. Add `role="progressbar"` and `aria-valuenow`, so screen readers announce "Upload, 42%".

For the queue, keep `progress = [0, 0, 0, 0, 0]` in state. Run one `setInterval` every 100 ms. Inside a functional update, walk the array with a counter `active`. A bar moves only if it is unfinished and fewer than `limit` bars have moved this tick. The step is `100 * 100 / 2000 = 5` percent per tick, so a bar takes 20 ticks or 2 seconds.

Do not store "done" or "running count" in state. Both come from the array. `done = progress.every(p => p >= 100)` goes into the effect's dependencies. When it turns true, the cleanup clears the interval and the effect does not start a new one.

In simple words: the bar only shows a number; the queue moves the first few unfinished bars on each tick and stops when all are full.

**Solution — part 1: the `ProgressBar`**

```jsx
export function ProgressBar({ value, label }) {
  const pct = Math.min(100, Math.max(0, Number(value) || 0));
  return (
    <div
      className="track"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(pct)}
    >
      <div className="fill" style={{ transform: `scaleX(${pct / 100})` }} />
      <span className="pct">{Math.round(pct)}%</span>
    </div>
  );
}
```

```css
.track { position: relative; height: 16px; background: #eee; overflow: hidden; }
.fill { position: absolute; inset: 0; background: #2e7d32;
  transform-origin: left; transition: transform 100ms linear; }
.pct { position: relative; font-size: 12px; padding-left: 6px; }
```

**What this code does, line by line:**
1. **JSX line 2:** Turn the input into a number, treat `NaN` as 0, then clamp to 0–100. A bad API value cannot break the layout.
2. **JSX lines 4–10:** The track is the accessible element. `aria-valuenow` with min 0 and max 100 lets screen readers say "42 percent".
3. **JSX line 12:** The fill covers the whole track and is scaled down. `0.42` means 42% wide, with no layout work.
4. **JSX line 13:** The visible percentage text, rounded so we never show "41.99999%".
5. **CSS line 2–3:** `inset: 0` makes the fill as wide as the track. `transform-origin: left` makes it grow from the left edge, not the middle.
6. **CSS line 3:** A 100 ms linear transition matches the tick, so 5% jumps look like smooth motion.

**Solution — part 2: the queue with a concurrency limit**

```jsx
import { useEffect, useState } from 'react';

const TICK = 100; // ms

export function UploadQueue({ count = 5, limit = 3, durationMs = 2000 }) {
  const [progress, setProgress] = useState(() => Array(count).fill(0));
  const done = progress.every((p) => p >= 100); // derived

  useEffect(() => {
    if (done) return;
    const step = (100 * TICK) / durationMs; // 5% per tick for 2000 ms
    const id = setInterval(() => {
      setProgress((prev) => {
        let active = 0;
        return prev.map((p) => {
          if (p >= 100 || active >= limit) return p;
          active += 1;
          return Math.min(100, p + step);
        });
      });
    }, TICK);
    return () => clearInterval(id);
  }, [done, limit, durationMs]);

  return (
    <div>
      {progress.map((p, i) => (
        <ProgressBar key={i} value={p} label={`File ${i + 1}`} />
      ))}
      <p aria-live="polite">{done ? 'All files uploaded' : 'Uploading…'}</p>
    </div>
  );
}
```

**What this code does, line by line:**
1. **Line 6:** All five numbers live in one array. One state update moves every bar in the same render.
2. **Line 7:** `done` is computed, not stored, so it can never disagree with the array.
3. **Line 10:** When everything is finished, the effect does nothing. That is how the timer stops for good.
4. **Line 11:** The step comes from the duration: 100 × 100 ÷ 2000 = 5% per tick.
5. **Line 13:** A functional update reads the latest array. Without it, the interval would keep seeing the first array, the stale closure from Q26.
6. **Lines 14–19:** Walk the bars in order. Finished bars and bars beyond the limit stay as they are. The first `limit` unfinished bars move. `active` restarts at 0 on every tick, so the function gives the same result if StrictMode calls it twice.
7. **Line 22:** Cleanup clears the interval when `done`, `limit` or `durationMs` changes, and on unmount.
8. **Lines 27–29:** Index keys are fine; the list never reorders. Each bar gets a label like "File 3".
9. **Line 30:** A polite live region announces the final status once, instead of every 5%.

**Dry run:**

| Time | progress array | Bars moving | done |
|---|---|---|---|
| 0 ms | 0, 0, 0, 0, 0 | none yet | false |
| 100 ms | 5, 5, 5, 0, 0 | 1, 2, 3 | false |
| 1000 ms | 50, 50, 50, 0, 0 | 1, 2, 3 | false |
| 2000 ms | 100, 100, 100, 0, 0 | 1, 2, 3 finish | false |
| 2100 ms | 100, 100, 100, 5, 5 | 4, 5 | false |
| 4000 ms | 100, 100, 100, 100, 100 | none | true, interval cleared |

Read down the "Bars moving" column. Bars 4 and 5 wait until three slots free up, then start together. The whole batch takes 4 seconds: two rounds of 2 seconds. The last row shows the timer stopping, which many candidates forget.

**Edge cases & accessibility:**
- **Value outside 0–100:** The clamp protects the layout. Log it in development, because a negative value usually means an API bug.
- **Reduced motion:** Users who set "reduce motion" can get `transition: none` through a `prefers-reduced-motion` media query. The numbers still update.
- **Too many announcements:** Screen readers should not read every 5% step. The bar's `aria-valuenow` is read when focused or queried; the live region speaks only at the end.
- **Different file sizes:** Real files take different times. Keep the same "first N unfinished" rule, but drive each bar from its own upload events, not a shared step.
- **Unmount mid-upload:** The cleanup clears the interval, so no state updates happen after the component is gone.

**Follow-ups & traps:**
- **"Show real upload progress."** Many reach for `fetch`, which is wrong here, because `fetch` gives no upload progress events in most browsers *(as of Dec 2026)*. Use `XMLHttpRequest` and its `upload.onprogress` event, which gives `loaded` and `total` bytes. Then progress = `loaded / total * 100`.
- **"Limit real uploads to 3 at a time."** The UI rule above only paints. For real work you need a promise pool: start 3 uploads, and when one settles, start the next from the queue. Keep `status` per file (`waiting`, `uploading`, `done`, `failed`) in state.
- **"Why not one `setInterval` per bar?"** Five timers drift apart and are harder to clean up. One timer and one array give one render per tick and one place to apply the limit.
- **"Why `transform` and not `width`?"** Changing `width` triggers layout, then paint, then composite on each frame. `transform` skips layout and paint, so it stays smooth on low-end phones. With 5 bars it hardly matters, but with 50 it does.
- **"Can a bar go over 100?"** Without `Math.min(100, ...)`, a step like 7% would land on 105%. The clamp in both the queue and the bar prevents it.

> **Say it in the interview (30 sec):** "The bar is a pure component: I clamp the value, add `role="progressbar"` with `aria-valuenow`, and scale the fill with `transform: scaleX`, which avoids layout work. For the queue I keep all progress in one array and run one interval. Each tick, a functional update moves only the first three unfinished bars by 5%. `done` is derived from the array and sits in the effect's dependencies, so the interval stops by itself. For real uploads I would use `XMLHttpRequest` upload events and a promise pool with the same limit."

## Q14. Build a countdown timer for "Resend OTP", and a stopwatch
`★★☆ Should-know` · `Asked ~55/100 (est.)` · `India: Service · Mid-product · GCC` · `Also: Dubai · EU`

**Problem:** Part 1: build a "Resend OTP in 0:30" countdown. When it reaches 0, show a "Resend OTP" button that restarts it. Part 2: build a stopwatch with Start, Pause, Reset and Lap, showing `mm:ss.cs` (minutes, seconds, hundredths). Example: `<ResendOtp seconds={30} onResend={sendOtp} />`.

**What the interviewer is testing:** They check that you clean up intervals, and that you avoid the stale closure bug (an interval callback that keeps reading an old value). The senior signal is drift. `setInterval` is not exact, and browsers slow it down in background tabs. A strong answer computes time from a fixed end time, not by subtracting 1 each tick.

**Round plan (60–90 min):** In the first 10 minutes, the countdown must tick down to 0 and show the button. In the middle, build the stopwatch with start, pause and reset. Use the last 20 minutes for drift-proof timing, laps, formatting, and a walkthrough of cleanup.

**Component tree and state shape:**

```mermaid
flowchart TD
  A["LoginPage"] --> B["ResendOtp - uses useCountdown"]
  B --> C["useCountdown - owns endAt, left"]
  A --> D["Stopwatch - uses useStopwatch"]
  D --> E["useStopwatch - owns elapsed, running, laps"]
  E --> F["startRef - not state"]
```

*What to notice:* the hooks own the timing state. The `startRef` is a ref because it never needs to be shown on screen.

**State flow:** one countdown tick.

```mermaid
sequenceDiagram
  participant T as Interval 250 ms
  participant H as useCountdown
  participant R as React
  participant U as User
  T->>H: tick
  H->>H: ms left equals endAt minus now
  H->>R: setLeft with ceil of ms by 1000
  R->>U: shows Resend in 0 29
  H->>T: clearInterval when ms is 0
```

1. The interval fires every 250 ms.
2. The hook computes the remaining time from the fixed end time and the current clock.
3. It saves the remaining whole seconds in state.
4. React re-renders only when the number of seconds changes, because setting the same value skips the render.
5. When the time reaches 0, the hook clears the interval itself.

**Approach in plain English:**
1. Do not store "seconds left" and subtract 1 each second. Intervals are late by a few ms each time, and in a background tab the browser may run them only once a second or less.
2. Instead, store `endAt`, the clock time when the countdown must end. Each tick computes `left = endAt - Date.now()`.
3. Tick every 250 ms, not every 1,000 ms. Then the screen is never more than a quarter second late.
4. Restart simply sets a new `endAt`. The effect depends on `endAt`, so it stops the old interval and starts a new one.
5. The stopwatch uses the same idea in reverse. When you press Start, save `startRef = Date.now() - elapsed`. Each tick sets `elapsed = Date.now() - startRef`. Pause just stops the interval, and `elapsed` keeps its value.

In simple words: never count ticks; always ask the clock how much time has passed.

**Solution — part 1: `useCountdown` and the Resend OTP button**

```jsx
import { useEffect, useRef, useState } from 'react';

export function useCountdown(seconds) {
  const [endAt, setEndAt] = useState(() => Date.now() + seconds * 1000);
  const [left, setLeft] = useState(seconds);

  useEffect(() => {
    const tick = () => {
      const ms = Math.max(0, endAt - Date.now());
      setLeft(Math.ceil(ms / 1000));
      return ms;
    };
    tick();
    const id = setInterval(() => {
      if (tick() === 0) clearInterval(id);
    }, 250);
    return () => clearInterval(id);
  }, [endAt]);

  const restart = () => setEndAt(Date.now() + seconds * 1000);
  return { left, restart };
}

export function ResendOtp({ seconds = 30, onResend }) {
  const { left, restart } = useCountdown(seconds);
  if (left > 0) {
    return <p aria-live="polite">Resend OTP in 0:{String(left).padStart(2, '0')}</p>;
  }
  return <button onClick={() => { onResend(); restart(); }}>Resend OTP</button>;
}
```

**What this code does, line by line:**
1. **Line 4:** `endAt` is set once with a lazy initialiser (a function that runs only on the first render). Without the function form, `Date.now()` would be called on every render for nothing.
2. **Lines 7–12:** `tick` computes the time left from the clock, saves whole seconds, and returns the raw ms so the caller knows when it is done.
3. **Line 13:** one tick runs at once, so the screen is correct immediately and not after 250 ms.
4. **Lines 14–16:** the interval stops itself at 0. That saves battery on a phone left on the OTP screen.
5. **Line 17:** the cleanup clears the interval on restart and on unmount. Without it, each restart would add one more interval.
6. **Line 20:** restart only changes `endAt`. The effect reacts to that change, so there is one place that starts timers.
7. **Lines 24–29:** the component shows the countdown text or the button. The text is in an `aria-live` region, but it only changes once a second, so it is not too noisy.

**Solution — part 2: `useStopwatch`**

```jsx
export function useStopwatch() {
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [laps, setLaps] = useState([]);
  const startRef = useRef(0);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setElapsed(Date.now() - startRef.current), 30);
    return () => clearInterval(id);
  }, [running]);

  const start = () => {
    startRef.current = Date.now() - elapsed;
    setRunning(true);
  };
  const pause = () => setRunning(false);
  const reset = () => { setRunning(false); setElapsed(0); setLaps([]); };
  const lap = () => setLaps((l) => [...l, elapsed]);
  return { elapsed, running, laps, start, pause, reset, lap };
}

export const formatMs = (ms) => {
  const m = String(Math.floor(ms / 60000)).padStart(2, '0');
  const s = String(Math.floor((ms % 60000) / 1000)).padStart(2, '0');
  const cs = String(Math.floor((ms % 1000) / 10)).padStart(2, '0');
  return `${m}:${s}.${cs}`;
};
```

**What this code does, line by line:**
1. **Lines 2–5:** `elapsed`, `running` and `laps` are shown on screen, so they are state. `startRef` is never shown, so it is a ref and changing it does not re-render.
2. **Lines 7–11:** the interval runs only while `running` is true. It reads the start time from the ref, so it never has a stale closure.
3. **Line 9:** 30 ms is enough for smooth hundredths. A faster tick only burns CPU (Central Processing Unit) time.
4. **Lines 13–16:** start moves the start time back by the time already passed. So Pause then Start continues from where it stopped.
5. **Line 18:** reset stops the watch and clears everything in one event, so React renders once.
6. **Line 19:** a lap saves the current elapsed value with a functional update.
7. **Lines 23–28:** `formatMs` turns ms into `mm:ss.cs`. `padStart` adds the leading zero, so 7 seconds shows as `07`.

**Dry run:** countdown of 30 seconds, then the stopwatch.

| Step | User action / time | State after | Screen shows |
|---|---|---|---|
| 1 | Page opens at clock 10:00:00.000 | endAt 10:00:30, left 30 | Resend OTP in 0:30 |
| 2 | Tab hidden for 20 s, tick at 10:00:20.4 | left = ceil(9.6) = 10 | Resend OTP in 0:10 |
| 3 | Clock 10:00:30.1 | left 0, interval cleared | Resend OTP button |
| 4 | Click Resend at 10:00:35 | endAt 10:01:05, left 30 | Resend OTP in 0:30 |
| 5 | Stopwatch Start, wait 2.5 s, Pause | elapsed 2500, running false | 00:02.50 |
| 6 | Start again, wait 1 s | startRef = now − 2500, elapsed 3500 | 00:03.50 |

Read the table one row per event. Row 2 is the key: the tab was hidden and the browser slowed the interval, but the screen is still right. A "subtract 1 each tick" version would show about 0:20 there, which is wrong by 10 seconds.

**Edge cases & accessibility:**
- Do not announce every stopwatch tick to screen readers. Announce only the lap times or the final time, or the reader will talk non-stop.
- If `seconds` changes from the parent, the countdown does not restart by itself. Restart it in an effect, or give the component a new `key`, because the lazy initialiser runs only once.
- The phone clock can change (user edits time). For short timers this is rare; `performance.now()` is a steady clock if you need full safety.
- Use real buttons with clear text like "Pause stopwatch", so keyboard and screen-reader users can control it.

**Follow-ups & traps:**
- **"Why not `setLeft(left - 1)` every second?"** Inside an interval created once, `left` is the value from the first render, so it would stay at 29 forever. Even with the updater form, counting ticks drifts in background tabs. Compute from `endAt` instead. Q26 shows the stale-closure bug in full.
- **"Can I use `setTimeout` in a loop instead?"** Yes, a chained `setTimeout` works the same way. The real rule is the same: compute from the clock and clean up the pending timer.
- **"Will the timer keep the phone awake?"** No, but it uses CPU. Stopping the interval at 0 and pausing on `visibilitychange` (when the tab is hidden) saves battery.
- **"Why `useRef` for the start time and not state?"** Changing state re-renders. The start time is only read inside the interval, so a ref is enough and cheaper.

> **Say it in the interview (30 sec):** "I store the end time, not the seconds left. Each 250 ms tick computes the time left from `Date.now()`, so the timer stays correct even when the browser slows intervals in a background tab. The effect depends on `endAt`, so restart just sets a new end time, and the cleanup always clears the old interval. The stopwatch uses a ref for the start time and moves it back by the elapsed time on resume. I announce only important moments to screen readers, not every tick."

## Q15. Build an image carousel with auto-play
`★★☆ Should-know` · `Asked ~50/100 (est.)` · `India: Service · Mid-product` · `Also: Dubai · EU`

**Problem:** Build a banner carousel like the offers strip on a food or shopping app. Input: `images = [{ src, alt }]`. It shows one image at a time, has Previous and Next buttons, dots to jump to a slide, and auto-plays every 4 seconds. It loops from the last slide to the first.

**What the interviewer is testing:** They check index maths with wrap-around, interval cleanup, and pausing auto-play on hover and focus. They watch for performance (move with `transform`, lazy-load images) and accessibility. WCAG (Web Content Accessibility Guidelines) rule 2.2.2 says moving content that lasts more than 5 seconds needs a way to pause it.

**Round plan (60–90 min):** In the first 10 minutes, show one image with working Previous and Next. In the middle, add dots, auto-play and the sliding animation. Use the last 20 minutes for pause on hover and focus, a visible Pause button, reduced motion, lazy images, and the "images list changes" edge case.

**Component tree and state shape:**

```mermaid
flowchart TD
  A["OffersPage"] --> B["Carousel - owns index, paused"]
  B --> C["Track - translateX by index"]
  C --> D["Slide img - lazy"]
  B --> E["Prev and Next buttons"]
  B --> F["Dots - aria-current"]
  B --> G["Pause button"]
```

*What to notice:* only `index` and `paused` are state. The track position is derived from `index`.

**State flow:** auto-play moves one slide.

```mermaid
sequenceDiagram
  participant T as Interval 4 s
  participant C as Carousel
  participant R as React
  participant B as Browser
  T->>C: go plus 1
  C->>R: setIndex with i plus 1 mod n
  R->>B: track style translateX minus 100 percent
  B->>B: CSS transition slides on GPU
```

1. The 4-second interval calls `go(1)`.
2. `go` uses a functional update and wraps with modulo, so the last slide goes to 0.
3. React re-renders the track with a new `transform` value.
4. The browser slides the track with a CSS transition on the GPU (Graphics Processing Unit), with no layout work.

**Approach in plain English:**
1. Keep one number, `index`, for the current slide. Everything else is derived from it.
2. Write one function `go(step)` that moves by +1 or −1 and wraps: `(i + step + n) % n`. Adding `n` before `%` keeps the result positive when going back from 0.
3. Put all slides in one row (the track). Move the track with `translateX(-index * 100%)`. This is cheap for the browser.
4. Auto-play is an interval in an effect. It runs only when not paused and when there are at least 2 images. The cleanup clears it.
5. Pause when the mouse is over the carousel or when focus is inside it. Also give a visible Pause button for keyboard and touch users.

In simple words: one number says which slide is shown; buttons and the timer only change that number.

**Solution — part 1: logic**

```jsx
import { useCallback, useEffect, useState } from 'react';

export function Carousel({ images, intervalMs = 4000, label = 'Offers' }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = images.length;
  const current = n ? index % n : 0; // safe if images shrink

  const go = useCallback((step) => setIndex((i) => (i + step + n) % n), [n]);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (paused || n < 2 || reduced) return;
    const id = setInterval(() => go(1), intervalMs);
    return () => clearInterval(id);
  }, [paused, n, intervalMs, go]);

  if (n === 0) return null;
```

**What this code does, line by line:**
1. **Lines 4–5:** `index` and `paused` are the only state.
2. **Line 7:** `current` is derived. If the parent removes images and `index` is now too big, modulo keeps it valid.
3. **Line 9:** `go` wraps in both directions. From slide 0 with step −1 and n = 5: (0 − 1 + 5) % 5 = 4.
4. **Lines 11–16:** auto-play runs only when allowed. Users who ask the OS (operating system) for reduced motion get no auto-play. The cleanup stops the old interval when paused changes.
5. **Line 18:** an empty list renders nothing, which also avoids `% 0` giving `NaN`.

**Solution — part 2: render**

```jsx
  return (
    <section aria-roledescription="carousel" aria-label={label}
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <div className="viewport">
        <div className="track" style={{ transform: `translateX(-${current * 100}%)` }}>
          {images.map((img, i) => (
            <img key={img.src} src={img.src} alt={img.alt}
              loading={i === 0 ? 'eager' : 'lazy'} aria-hidden={i !== current} />
          ))}
        </div>
      </div>
      <button onClick={() => go(-1)} aria-label="Previous slide">‹</button>
      <button onClick={() => go(1)} aria-label="Next slide">›</button>
      <button onClick={() => setPaused((p) => !p)}>{paused ? 'Play' : 'Pause'}</button>
      <div role="group" aria-label="Choose slide">
        {images.map((img, i) => (
          <button key={img.src} aria-label={`Slide ${i + 1} of ${n}`}
            aria-current={i === current} onClick={() => setIndex(i)} />
        ))}
      </div>
    </section>
  );
}
```

**What this code does, line by line:**
1. **Lines 2–4:** the section tells screen readers it is a carousel. Mouse and focus events pause auto-play while the user is looking or tabbing.
2. **Line 6:** the track moves with `transform`. The CSS for `.track` should have `display: flex` and `transition: transform 300ms`.
3. **Lines 7–10:** the first image loads at once. The rest wait with `loading="lazy"`. Hidden slides are hidden from screen readers.
4. **Lines 13–15:** Previous, Next and Pause are real buttons with clear labels. The arrow characters alone would be read as "single left angle quote".
5. **Lines 16–20:** each dot is a button. `aria-current` marks the shown slide.

**Dry run:** 5 images, interval 4 s.

| Step | User action / time | index (state) | Screen shows |
|---|---|---|---|
| 1 | Page opens | 0 | Slide 1, dot 1 current |
| 2 | 4 s pass | 1 | Slide 2 |
| 3 | Click Previous twice | 1 → 0 → 4 | Slide 5 (wrapped back) |
| 4 | Mouse enters | 4, paused true | Slide 5 stays |
| 5 | Mouse leaves, 4 s pass | 0 | Slide 1 (wrapped forward) |
| 6 | Parent now sends 3 images | index 0, current 0 | Slide 1, 3 dots |

Read the table one row per event. Rows 3 and 5 show the wrap in both directions. The key takeaway is row 4: while paused, the interval does not exist at all, because the effect's cleanup removed it.

**Edge cases & accessibility:**
- With 1 image, hide the arrows and dots and do not start the interval. There is nothing to move to.
- Keyboard users tab into the carousel, and focus pauses it. Without this, the slide can change while they read it.
- Give every image a real `alt` text such as "Flat ₹100 off on first order". Offer banners carry information.
- Respect `prefers-reduced-motion`. Some users feel sick with moving content.

**Follow-ups & traps:**
- **"Add swipe on mobile."** Some people add `touchstart` and `touchend` only, which misses pen and mouse. Use pointer events: save `clientX` on `pointerdown` and compare on `pointerup`. If the move is more than 50 px, call `go(±1)`.
- **"Make it truly infinite without the jump back to slide 1."** The common trick is to clone the first slide at the end. When the track reaches the clone, turn off the transition and jump to the real first slide.
- **"Why `transform` and not `left`?"** Changing `left` makes the browser compute layout every frame. `transform` only moves an existing layer, so it stays smooth on budget phones.
- **"Preload the next image."** Lazy loading can show a blank slide for a moment. Add a hidden `new Image().src = next.src` when the index changes.

> **Say it in the interview (30 sec):** "I keep one `index` in state and derive everything else. A single `go(step)` function wraps both ways with modulo. The track moves with `translateX`, so the browser does not redo layout. Auto-play is an interval inside an effect, and it stops on hover, on focus, with the Pause button, and for reduced-motion users. Images after the first load lazily, and every arrow and dot is a labelled button."

## Q16. Build a calculator
`★★☆ Should-know` · `Asked ~45/100 (est.)` · `India: GCC · Mid-product` · `Also: US · EU`

**Problem:** Build a basic calculator with digits 0–9, a decimal point, `+ − × ÷`, `=`, Clear and Backspace. It works like a simple pocket calculator: `2 + 3 ×` shows 5, because it computes left to right. Candidates report this as a full 90-minute round at some GCCs, for example a 2025 Visa round.

**What the interviewer is testing:** They check state modelling with a reducer, input rules (only one decimal point, no leading zeros), and safe evaluation. The big trap is `eval`. They also test floating-point handling (0.1 + 0.2 should show 0.3), divide by zero, and keyboard support.

**Round plan (60–90 min):** In the first 10 minutes, digits and one operation with `=` must work. In the middle, add chaining (`2 + 3 + 4`), decimal point, Clear and Backspace. Use the last 20 minutes for float rounding, divide by zero, keyboard input, and a walkthrough.

**Component tree and state shape:**

```mermaid
flowchart TD
  A["App"] --> B["Calculator - useReducer"]
  B --> C["State - display, prev, op, waiting"]
  B --> D["Display - aria-live"]
  B --> E["Keypad - buttons"]
  B --> F["Window keydown listener"]
```

*What to notice:* all rules live in one reducer. The keypad and the keyboard both send the same actions.

**State flow:** pressing `2`, `+`, `3`, `=`.

```mermaid
sequenceDiagram
  participant U as User
  participant K as Keypad
  participant R as Reducer
  participant D as Display
  U->>K: presses 2
  K->>R: digit 2
  U->>K: presses plus
  K->>R: op plus, saves prev 2
  U->>K: presses 3
  K->>R: digit 3
  U->>K: presses equals
  R->>D: computes 2 plus 3, shows 5
```

1. Pressing 2 writes "2" on the display.
2. Pressing `+` saves 2 as `prev`, saves the operator, and sets `waiting` so the next digit starts a new number.
3. Pressing 3 replaces the display with "3", because `waiting` was true.
4. Pressing `=` computes `prev op display` and shows 5.

**Approach in plain English:**
1. State has four fields. `display` is the text on screen. `prev` is the first number. `op` is the waiting operator. `waiting` says "the next digit starts a new number".
2. A digit either replaces the display (if waiting or display is "0") or is added to the end.
3. The decimal point is added only if the display has no "." yet.
4. An operator first computes any pending operation. This gives left-to-right chaining: `2 + 3 ×` shows 5.
5. `=` computes and clears the operator. Division by zero shows "Error".
6. Never use `eval`. It runs any text as code, which is a security hole, and it hides the logic the interviewer wants to see.
7. Round results with `Number(x.toPrecision(12))`. Computers store 0.1 + 0.2 as 0.30000000000000004, and this rounding shows 0.3.

In simple words: remember the first number and the operator, and compute only when the next operator or `=` comes.

**Solution — part 1: the reducer**

```jsx
import { useEffect, useReducer } from 'react';

const INITIAL = { display: '0', prev: null, op: null, waiting: false };
const OPS = { '+': (a, b) => a + b, '-': (a, b) => a - b,
  '*': (a, b) => a * b, '/': (a, b) => (b === 0 ? NaN : a / b) };

function compute(prev, op, current) {
  const result = OPS[op](prev, current);
  return Number.isFinite(result) ? String(Number(result.toPrecision(12))) : 'Error';
}

function calcReducer(s, a) {
  switch (a.type) {
    case 'digit':
      if (s.waiting || s.display === '0' || s.display === 'Error')
        return { ...s, display: a.digit, waiting: false };
      return { ...s, display: s.display + a.digit };
    case 'dot':
      if (s.waiting) return { ...s, display: '0.', waiting: false };
      return s.display.includes('.') ? s : { ...s, display: s.display + '.' };
    case 'op': {
      const cur = Number(s.display);
      const value = s.op && !s.waiting ? compute(s.prev, s.op, cur) : s.display;
      return { display: value, prev: Number(value), op: a.op, waiting: true };
    }
    case 'equals':
      if (!s.op || s.waiting) return s;
      return { ...INITIAL, display: compute(s.prev, s.op, Number(s.display)) };
    case 'back':
      return { ...s, display: s.display.length > 1 ? s.display.slice(0, -1) : '0' };
    case 'clear':
      return INITIAL;
    default:
      return s;
  }
}
```

**What this code does, line by line:**
1. **Lines 3–5:** the initial state and a map of operator functions. Division by zero returns `NaN`, which becomes "Error".
2. **Lines 7–10:** `compute` runs one operation and rounds to 12 significant digits. That hides float noise like 0.30000000000000004.
3. **Lines 14–17:** a digit starts a new number after an operator, after "0", or after "Error". Otherwise it is added to the end.
4. **Lines 18–20:** the dot is added once only. After an operator it starts "0.".
5. **Lines 21–25:** an operator computes any pending work first, which makes chaining work. Pressing two operators in a row just swaps the operator, because `waiting` is true.
6. **Lines 26–28:** `=` with nothing pending does nothing. Otherwise it computes and resets the operator.
7. **Lines 29–32:** Backspace removes the last character, leaving "0" at the end. Clear goes back to the start.

**Solution — part 2: keypad and keyboard**

```jsx
const KEYS = '789/456*123-0.=+'.split('');
const LABELS = { '/': 'divide', '*': 'multiply', '-': 'minus', '+': 'plus' };

export function Calculator() {
  const [s, dispatch] = useReducer(calcReducer, INITIAL);
  const press = (k) => {
    if (/\d/.test(k)) dispatch({ type: 'digit', digit: k });
    else if (k === '.') dispatch({ type: 'dot' });
    else if (k === '=' || k === 'Enter') dispatch({ type: 'equals' });
    else if (k === 'Backspace') dispatch({ type: 'back' });
    else if (k === 'Escape') dispatch({ type: 'clear' });
    else if (OPS[k]) dispatch({ type: 'op', op: k });
  };

  useEffect(() => {
    const onKey = (e) => press(e.key);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []); // press only calls dispatch, which never changes

  return (
    <div className="calc">
      <output aria-live="polite">{s.display}</output>
      <button onClick={() => dispatch({ type: 'clear' })}>Clear</button>
      <button onClick={() => dispatch({ type: 'back' })} aria-label="Backspace">⌫</button>
      {KEYS.map((k) => (
        <button key={k} onClick={() => press(k)} aria-label={LABELS[k]}>{k}</button>
      ))}
    </div>
  );
}
```

**What this code does, line by line:**
1. **Lines 1–2:** the keypad layout and spoken names for operator symbols. A screen reader reading "slash" for divide is confusing.
2. **Lines 6–13:** `press` maps a key name to an action. Buttons and the keyboard both use it, so there is one path.
3. **Lines 15–19:** a window `keydown` listener adds keyboard support. The cleanup removes it on unmount. It is safe with empty deps because `dispatch` is stable.
4. **Line 23:** `<output>` is the right HTML element for a computed result. `aria-live` reads the new value.
5. **Lines 26–28:** each key is a real button. `aria-label` is `undefined` for digits, so digits are read as their own text.

**Dry run:**

| Step | Key | State after (display, prev, op, waiting) | Screen shows |
|---|---|---|---|
| 1 | 2 | '2', null, null, false | 2 |
| 2 | + | '2', 2, '+', true | 2 |
| 3 | 3 | '3', 2, '+', false | 3 |
| 4 | × | '5', 5, '*', true | 5 |
| 5 | 4, = | '20', null, null, false | 20 |
| 6 | 0.1 + 0.2 = | compute → 0.3 after rounding | 0.3 |
| 7 | 8 ÷ 0 = | NaN → 'Error' | Error |

Read each row as one key press and the four state fields after it. Row 4 is the key: pressing × first finishes 2 + 3, which is how a basic calculator chains. Row 6 shows the rounding fix; without it, the screen would show 0.30000000000000004.

**Edge cases & accessibility:**
- Very long numbers can overflow the display. Limit input to about 15 digits, because JavaScript numbers lose precision after that.
- "Error" must not be used as a number. The digit case replaces it, and an operator after "Error" should clear first.
- The keyboard listener is on `window`, so it can fight with other inputs on the page. Attach it to the calculator element with `tabIndex={0}` if the page has forms.
- Pressing `-` as the very first key could mean a negative number. Say this rule out loud; many interviewers accept a separate ± button.

**Follow-ups & traps:**
- **"Why not `eval(display)`?"** People think it is a quick shortcut. But `eval` runs any text as JavaScript, so it is a code-injection risk and is blocked by a strict Content Security Policy. A reducer also shows the interviewer your logic.
- **"Support operator precedence, so 2 + 3 × 4 = 14."** The left-to-right version gives 20. For precedence, keep the full expression and evaluate it with two stacks (numbers and operators), the shunting-yard algorithm.
- **"Why `toPrecision(12)` and not `toFixed(2)`?"** `toFixed(2)` cuts every result to two decimals, so 1 ÷ 3 shows 0.33. `toPrecision(12)` keeps real precision and only removes float noise.
- **"Add memory or history."** Add a `history` array to the reducer state and push each result on `=`. The reducer keeps all rules in one place.

> **Say it in the interview (30 sec):** "I model the calculator with a reducer and four fields: display, previous value, operator, and a waiting flag. An operator first finishes any pending operation, so chaining works left to right like a pocket calculator. I never use `eval`, because it runs any text as code. I round results to 12 significant digits to hide float noise, and divide by zero shows Error. The keypad and the keyboard share one `press` function, and the listener is cleaned up on unmount."

## Q17. Build a traffic light that cycles red, green and yellow
`★★☆ Should-know` · `Asked ~45/100 (est.)` · `India: Service · Mid-product` · `Also: EU`

**Problem:** Build a traffic light with three lamps. Red stays on for 4 seconds, then green for 3 seconds, then yellow for 1 second, then red again, forever. Then add a Pause button and make the timings come from a config object.

**What the interviewer is testing:** This is a small state-machine question (a design where the app is always in one named state, with fixed rules to move to the next). They check that you model "current light" as one value, use timers correctly, and clean up. The senior signal is seeing that each state has a different duration, so one `setInterval` is the wrong tool.

**Round plan (60–90 min):** In the first 10 minutes, the light must cycle with correct timings. In the middle, add the config object and a Pause button. Use the last 20 minutes for accessibility (not colour alone), a pedestrian button, and a walkthrough of why `setTimeout` per state is right.

**Component tree and state shape:**

```mermaid
flowchart TD
  A["App"] --> B["TrafficLight - owns light, paused"]
  B --> C["CONFIG - next and ms per light"]
  B --> D["Lamp red"]
  B --> E["Lamp yellow"]
  B --> F["Lamp green"]
  B --> G["Status text and Pause button"]
```

*What to notice:* the config is data outside the component. The component only holds the current light and a paused flag.

**State flow:** red finishes and green starts.

```mermaid
sequenceDiagram
  participant E as Effect for red
  participant T as setTimeout 4000 ms
  participant R as React
  participant U as User
  E->>T: start timer for red
  T->>R: setLight to green
  R->>E: cleanup clears red timer
  R->>U: green lamp on, text says Go
  R->>T: new effect starts 3000 ms timer
```

1. The effect for "red" starts one 4-second timer.
2. When it fires, it sets the light to green.
3. React runs the old effect's cleanup, which clears the (already fired) timer safely.
4. The screen shows green and the text "Current light: green".
5. The new effect starts a 3-second timer for green.

**Approach in plain English:**
1. Put the rules in one object: for each light, which light comes next and how long it lasts. Then the component has no `if` chains.
2. Keep one state value, `light`.
3. In an effect that depends on `light`, start one `setTimeout` with that light's duration. When it fires, move to the next light.
4. The cleanup clears the timer. This matters when the user pauses or the component unmounts mid-light.
5. Why not `setInterval`? An interval has one fixed period, but the lights need 4 s, 3 s and 1 s. A timeout per state matches the design exactly.

In simple words: each light sets one alarm for its own duration, and the alarm switches to the next light.

**Solution:**

```jsx
import { useEffect, useState } from 'react';

const CONFIG = {
  red: { next: 'green', ms: 4000, text: 'Stop' },
  green: { next: 'yellow', ms: 3000, text: 'Go' },
  yellow: { next: 'red', ms: 1000, text: 'Get ready to stop' },
};
const ORDER = ['red', 'yellow', 'green'];

export function TrafficLight({ config = CONFIG, start = 'red' }) {
  const [light, setLight] = useState(start);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const id = setTimeout(() => setLight(config[light].next), config[light].ms);
    return () => clearTimeout(id);
  }, [light, paused, config]);

  return (
    <div>
      <div className="pole" aria-hidden="true">
        {ORDER.map((c) => (
          <span key={c} className={`lamp ${c} ${c === light ? 'on' : ''}`} />
        ))}
      </div>
      <p aria-live="polite">Current light: {light}. {config[light].text}.</p>
      <button onClick={() => setPaused((p) => !p)}>{paused ? 'Resume' : 'Pause'}</button>
    </div>
  );
}
```

**What this code does, line by line:**
1. **Lines 3–7:** the config holds the next light, the duration and a text for each state. Changing timings is now a data change, not a code change.
2. **Line 8:** the display order of lamps on the pole, top to bottom.
3. **Lines 11–12:** two pieces of state: the current light and the paused flag.
4. **Lines 14–18:** one timeout per light. The cleanup clears it when the light changes, when paused, or on unmount. Pausing restarts the current light's full time on resume, which is fine for this task.
5. **Lines 22–26:** the lamps are visual only, so they are hidden from screen readers.
6. **Line 27:** the text says the light in words. Colour-blind users and screen-reader users cannot rely on colour alone.
7. **Line 28:** Pause toggles with a functional update.

**Dry run:**

| Step | Time / action | light, paused | Screen shows |
|---|---|---|---|
| 1 | 0 s, mount | red, false | Red on, "Stop" |
| 2 | 4 s | green, false | Green on, "Go" |
| 3 | 5 s, click Pause | green, true | Green stays on |
| 4 | 9 s, click Resume | green, false | Green, new 3 s timer |
| 5 | 12 s | yellow, false | Yellow on |
| 6 | 13 s | red, false | Red on, cycle repeats |

Read the table one row per event. Row 3 is the key: Pause makes the effect return early, and the cleanup already cleared the green timer. So nothing changes until Resume starts a fresh timer.

**Edge cases & accessibility:**
- If the config has a light without a `next`, the cycle stops with an error. Validate the config once, or throw a clear error during development.
- Do not use colour alone. The status text and the lamp position (red on top) both carry the meaning.
- Unmounting mid-light must not leave a timer. The cleanup handles it, and React StrictMode in development will prove it by mounting twice.
- Very short durations, like 0 ms, would spin fast and burn CPU. Set a minimum such as 200 ms.

**Follow-ups & traps:**
- **"Add a pedestrian button that shortens green."** A common wrong idea is to change the running timer. Instead, store `requested` in state and, when green is on, set the light to yellow early. The effect then starts yellow's own timer.
- **"Resume should continue the remaining time, not restart it."** Store `endsAt` like Q14. On pause, save `remaining = endsAt - now`; on resume, start a timeout with `remaining`.
- **"Why not `setInterval(…, 1000)` and count seconds?"** It works but adds a counter state and more renders. A timeout per state is simpler, matches the different durations, and has no drift between states.
- **"How would you show a 4-way junction?"** Make the config describe phases for all roads together, such as "north-south green, east-west red". It is the same state machine with richer states.

> **Say it in the interview (30 sec):** "I treat it as a small state machine. A config object says, for each light, the next light and its duration, so there are no `if` chains. The component keeps only the current light and a paused flag. An effect on the current light starts one `setTimeout` for that light's duration and clears it in cleanup. That fits better than `setInterval`, because each light has a different time. I also show the light as text, because colour alone is not accessible."

## Q18. Build nested comments — reply at any depth, collapse and expand
`★★★ Must-know` · `Asked ~60/100 (est.)` · `India: Service · Mid-product` · `Also: Dubai`

**Problem:** Build a comment thread like a Reddit or YouTube thread. Input is a tree: `[{ id: 'c1', author: 'Asha', text: 'Great!', replies: [ … ] }]`. Each comment can be replied to, at any depth. Each comment with replies can be collapsed and expanded. A new reply appears under its parent at once.

**What the interviewer is testing:** This is the Indian machine-coding classic. They test a recursive component (a component that renders itself for its children) and immutable tree updates (making new objects instead of changing old ones). They also test state placement. Collapse and the reply box should be local to each comment, so typing a reply does not re-render the whole thread. The senior signal is knowing the normalised shape (`byId` plus `childIds`) and when to pick it.

**Round plan (60–90 min):** In the first 10 minutes, render the tree recursively from mock data. In the middle, add Reply with a small form and the immutable `addReply` update. Use the last 20 minutes for collapse, `React.memo` so only the changed path re-renders, accessibility, and the normalised-state trade-off.

**Component tree and state shape:**

```mermaid
flowchart TD
  A["Thread - owns comments tree"] --> B["Comment c1 - local open, replying, text"]
  B --> C["Comment c2 - local state"]
  C --> D["Comment c3 - local state"]
  B --> E["Comment c4 - local state"]
  A --> F["Comment c5 - local state"]
  G["onReply - stable callback"] --> B
```

*What to notice:* the tree data lives in one place, `Thread`. Each `Comment` keeps only its own UI state, like "is my reply box open".

**State flow:** replying to comment c3 at depth 2.

```mermaid
sequenceDiagram
  participant U as User
  participant C3 as Comment c3
  participant T as Thread
  participant R as React
  U->>C3: types reply and clicks Post
  C3->>T: onReply c3 with text
  T->>T: addReply builds new path c1, c2, c3
  T->>R: setComments with new tree
  R->>R: memo skips c4, c5 - same references
  R->>U: c1, c2, c3 re-render, reply shows
```

1. The user types in c3's local reply box. Only c3 re-renders while typing.
2. On Post, c3 calls `onReply('c3', text)`.
3. `addReply` creates new objects only along the path root → c1 → c2 → c3.
4. `Thread` saves the new tree.
5. Comments c4 and c5 receive the same object as before, so `memo` skips them.
6. Only c1, c2 and c3 re-render, and the new reply appears under c3.

**Approach in plain English:**
1. Render with recursion. A `Comment` shows its text, then maps over `node.replies` and renders a `Comment` for each. The recursion stops when `replies` is empty.
2. Keep the tree in one state value in `Thread`. Never change it in place, because React only notices new references.
3. To add a reply, walk the tree. When you find the parent, return a copy with the reply added. For each other node, return the same object if nothing below it changed. This keeps old references, which makes `React.memo` work.
4. Keep `open`, `replying` and `text` in each comment's own state. These are UI details of one comment, and nobody else needs them.
5. Pass one stable `onReply` callback (made with `useCallback` and a functional update). A new function each render would break `memo` everywhere.
6. Mention the other shape. A normalised store keeps `byId: { c1: {…, childIds: ['c2'] } }`. Add, edit and delete become O(1) (one step, no matter how big the tree is), because you go straight to the id. Real apps with edits, deletes and live updates usually pick it.

In simple words: the tree lives in one parent, each comment remembers only its own boxes, and an update copies only the path to the changed comment.

**Solution — part 1: immutable `addReply` that keeps unchanged branches**

```jsx
export function addReply(nodes, parentId, reply) {
  let changed = false;
  const next = nodes.map((node) => {
    if (node.id === parentId) {
      changed = true;
      return { ...node, replies: [...node.replies, reply] };
    }
    if (node.replies.length === 0) return node;
    const replies = addReply(node.replies, parentId, reply);
    if (replies === node.replies) return node; // nothing changed below
    changed = true;
    return { ...node, replies };
  });
  return changed ? next : nodes;
}

// Normalised option: byId = { c1: { id, author, text, childIds: [] } }
export function addReplyNormalized(byId, parentId, reply) {
  const parent = byId[parentId];
  return {
    ...byId,
    [reply.id]: { ...reply, childIds: [] },
    [parentId]: { ...parent, childIds: [...parent.childIds, reply.id] },
  };
}
```

**What this code does, line by line:**
1. **Lines 2–3:** `changed` tracks if this level found the parent anywhere. `map` builds the candidate new list.
2. **Lines 4–7:** when we find the parent, we return a copy with the reply added at the end. The old node is not touched.
3. **Line 8:** a leaf with no replies cannot contain the parent, so we return it as it is.
4. **Lines 9–12:** we search the children. If the result is the same array, nothing changed below, so we return the same node. This is the improvement over the simple version, which copied every node that had replies.
5. **Line 14:** if nothing changed at this level, return the original array. The caller can then keep its own reference too.
6. **Lines 18–25:** the normalised version touches only two entries: the new reply and its parent. No tree walk is needed, so it is O(1).

**Solution — part 2: the recursive `Comment`**

```jsx
import { memo, useCallback, useState } from 'react';

const Comment = memo(function Comment({ node, onReply, depth }) {
  const [open, setOpen] = useState(true);
  const [replying, setReplying] = useState(false);
  const [text, setText] = useState('');

  function submit(e) {
    e.preventDefault();
    if (!text.trim()) return;
    onReply(node.id, text.trim());
    setText('');
    setReplying(false);
  }

  return (
    <li style={{ marginLeft: Math.min(depth, 6) * 16 }}>
      <p><strong>{node.author}</strong> {node.text}</p>
      <button onClick={() => setReplying((r) => !r)}>Reply</button>
      {node.replies.length > 0 && (
        <button aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          {open ? 'Hide' : 'Show'} {node.replies.length} replies
        </button>
      )}
      {replying && (
        <form onSubmit={submit}>
          <input aria-label={`Reply to ${node.author}`} value={text} autoFocus
            onChange={(e) => setText(e.target.value)} />
          <button type="submit">Post</button>
        </form>
      )}
      {open && node.replies.length > 0 && (
        <ul>
          {node.replies.map((r) => (
            <Comment key={r.id} node={r} onReply={onReply} depth={depth + 1} />
          ))}
        </ul>
      )}
    </li>
  );
});
```

**What this code does, line by line:**
1. **Line 3:** `memo` skips this comment when `node`, `onReply` and `depth` are the same as last time. With part 1, untouched branches keep the same `node`.
2. **Lines 4–6:** each comment has its own UI state. Typing a reply re-renders only this one comment.
3. **Lines 8–14:** submit ignores empty text, sends the reply up, then clears and closes the local box.
4. **Line 17:** indentation grows with depth but stops at 6 levels, so deep threads do not run off a phone screen.
5. **Lines 20–24:** the collapse button shows how many replies are hidden. `aria-expanded` tells screen readers its state.
6. **Lines 25–31:** the reply form has a label that names the author, so screen-reader users know which comment they reply to.
7. **Lines 32–38:** the recursion. Each child is a `Comment` with `depth + 1`. It stops when there are no replies.

**Solution — part 3: the `Thread` owner**

```jsx
export function Thread({ initial }) {
  const [comments, setComments] = useState(initial);

  const onReply = useCallback((parentId, text) => {
    const reply = { id: crypto.randomUUID(), author: 'You', text, replies: [] };
    setComments((c) => addReply(c, parentId, reply));
  }, []);

  return (
    <ul aria-label="Comments">
      {comments.map((c) => (
        <Comment key={c.id} node={c} onReply={onReply} depth={0} />
      ))}
    </ul>
  );
}
```

**What this code does, line by line:**
1. **Line 2:** the whole tree is one state value, owned here.
2. **Lines 4–7:** `onReply` is made once (`[]` deps). It uses a functional update, so it never reads a stale `comments`.
3. **Line 5:** `crypto.randomUUID()` gives a unique id, which becomes the stable `key`.
4. **Lines 9–15:** the top-level list renders depth-0 comments. Everything below is handled by recursion.

**Dry run:** tree c1 → c2 → c3, plus c4 under c1, plus c5 at the top.

| Step | User action | State after | Who re-renders |
|---|---|---|---|
| 1 | First load | tree with c1 to c5 | all 5 comments |
| 2 | Click Reply on c3, type "Agreed" | c3 local text "Agreed" | only c3, once per key |
| 3 | Click Post | new c1, c2, c3 objects; c4, c5 same | Thread, c1, c2, c3, new reply |
| 4 | Click Hide on c1 | c1 local open false | only c1 |
| 5 | Reply to c5 | new c5 object only | Thread, c5, new reply |

Read the last column carefully. Step 3 shows the payoff of part 1: c4 and c5 kept their old objects, so `memo` skipped them. Step 2 shows the payoff of local state: typing never touches the thread.

**Edge cases & accessibility:**
- A thread can be 20 levels deep. Cap the indentation, and after about 6 levels show a "Continue this thread" link instead of more nesting.
- A parent id that no longer exists (deleted by someone else) makes `addReply` return the same array. Show a message instead of failing silently.
- Use real lists (`ul` and `li`). Screen readers then say "list, 3 items" and users can understand the nesting.
- Empty or whitespace-only replies are ignored. Trim before you check.

**Follow-ups & traps:**
- **"Delete a comment with all its replies."** In the tree shape, filter the node out at its level with the same "keep unchanged branches" walk. In the normalised shape, collect all descendant ids first, then remove them, or the store keeps orphan entries.
- **"Why not change `node.replies.push(reply)` directly?"** It looks simpler, but React compares references. The tree object stays the same, so React may not re-render, and `memo` sees no change. Always build new objects on the changed path.
- **"Load replies lazily for big threads."** Show "View 25 replies", fetch on click, and insert them with the same update. Abort the request if the comment is collapsed before it returns (C3).
- **"Add replies optimistically."** Add the reply at once with a temporary id and a "sending" flag. If the POST fails, remove it and show an error. That keeps the UI fast on slow networks.

> **Say it in the interview (30 sec):** "I render the thread with a recursive `Comment` component. The tree lives in one state in `Thread`, and I update it immutably. My `addReply` copies only the path to the parent and returns the same objects elsewhere, so `React.memo` skips untouched branches. Collapse and the reply box are local state in each comment, so typing a reply never re-renders the thread. For a product with edits, deletes and live updates, I would normalise by id with `byId` and `childIds`, which makes those operations O(1)."

## Q19. Build a file explorer tree with expand, rename, move and search
`★★☆ Should-know` · `Asked ~50/100 (est.)` · `India: Mid-product · GCC` · `Also: EU`

**Problem:** Build a VS Code-style file explorer. Folders expand and collapse. Users can rename a file or folder and move an item into another folder. A search box shows only matching items, and auto-expands their parent folders. Input: a flat map of nodes, each `{ id, name, type: 'file' | 'folder', parentId, childIds }`.

**What the interviewer is testing:** They check recursion, but mostly state shape. A normalised map (`nodesById`) makes rename, delete and move O(1) lookups instead of deep tree searches. They also check rules: no two siblings with the same name, and no moving a folder into its own child (a cycle).

**Round plan (60–90 min):** In the first 10 minutes, render the tree recursively with expand and collapse. In the middle, add rename and move as pure functions with their rules. Use the last 20 minutes for search with auto-expand, ARIA tree roles, and the cycle and duplicate-name edge cases.

**Component tree and state shape:**

```mermaid
flowchart TD
  A["Explorer - owns nodesById, expanded, query"] --> B["SearchBox"]
  A --> C["TreeNode root"]
  C --> D["TreeNode src folder"]
  D --> E["TreeNode App.jsx file"]
  C --> F["TreeNode README file"]
  A --> G["Pure helpers - move, rename, search"]
```

*What to notice:* the data is flat, but the screen is a tree. `TreeNode` turns ids back into a tree by following `childIds`.

**State flow:** moving folder `utils` into folder `src`.

```mermaid
sequenceDiagram
  participant U as User
  participant E as Explorer
  participant H as moveNode
  participant R as React
  U->>E: move utils into src
  E->>H: moveNode nodes, utils, src
  H->>H: check cycle and duplicate name
  H-->>E: new map with 3 entries changed
  E->>R: setNodes
  R->>U: utils now shows under src
```

1. The user asks to move `utils` into `src`.
2. `Explorer` calls the pure helper `moveNode`.
3. The helper walks up from `src` to check that `src` is not inside `utils`, and checks for a name clash.
4. It returns a new map where only three entries changed: the old parent, the new parent and `utils`.
5. React re-renders the tree from the new map.

**Approach in plain English:**
1. Store nodes flat: `nodesById[id] = { id, name, type, parentId, childIds }`. Rename is now one lookup by id.
2. Move means three small changes. Remove the id from the old parent's `childIds`, add it to the new parent's `childIds`, and set the node's `parentId`.
3. Before moving, walk up from the target folder through `parentId`. If you meet the node being moved, the move would create a cycle, so refuse it.
4. Before rename or move, check the target folder's children for the same name.
5. For search, find every matching node, then walk up and add all its ancestors to a "visible" set. Show only visible nodes and expand every visible folder.
6. Keep all of this in pure functions. They are easy to test with `node:assert`, and the component stays small.

In simple words: keep a flat list with parent links, and walk up the parent links to check cycles and to show search results in context.

**Solution — part 1: pure helpers**

```jsx
export function isInside(nodes, ancestorId, id) {
  for (let cur = nodes[id]; cur; cur = nodes[cur.parentId]) {
    if (cur.id === ancestorId) return true;
  }
  return false;
}

const nameTaken = (nodes, folder, name, selfId) =>
  folder.childIds.some((c) => c !== selfId && nodes[c].name === name);

export function moveNode(nodes, id, toId) {
  const node = nodes[id];
  if (node.parentId === toId) return nodes;
  if (isInside(nodes, id, toId)) throw new Error('Cannot move a folder into itself');
  const from = nodes[node.parentId];
  const to = nodes[toId];
  if (nameTaken(nodes, to, node.name, id)) throw new Error('Name already exists');
  return {
    ...nodes,
    [from.id]: { ...from, childIds: from.childIds.filter((c) => c !== id) },
    [to.id]: { ...to, childIds: [...to.childIds, id] },
    [id]: { ...node, parentId: toId },
  };
}

export function renameNode(nodes, id, name) {
  const parent = nodes[nodes[id].parentId];
  if (parent && nameTaken(nodes, parent, name, id)) throw new Error('Name exists');
  return { ...nodes, [id]: { ...nodes[id], name } };
}
```

**What this code does, line by line:**
1. **Lines 1–6:** `isInside` walks up from `id` to the root. If it meets `ancestorId`, then `id` is inside it. The root has `parentId: null`, so the loop stops there.
2. **Lines 8–9:** `nameTaken` checks siblings for the same name, ignoring the node itself.
3. **Line 13:** moving into the same folder changes nothing, so we return the same map.
4. **Line 14:** we ask "is the target inside the node we move?". Moving `utils` into `utils/helpers` would detach a loop from the tree.
5. **Lines 18–23:** only three entries are new objects. The rest of the map is shared, so it stays cheap.
6. **Lines 26–30:** rename checks siblings and changes one entry. No tree walk is needed.

**Solution — part 2: search that keeps ancestors**

```jsx
export function visibleForSearch(nodes, query) {
  const q = query.trim().toLowerCase();
  if (!q) return null; // null means "show everything"
  const keep = new Set();
  for (const node of Object.values(nodes)) {
    if (!node.name.toLowerCase().includes(q)) continue;
    for (let cur = node; cur && !keep.has(cur.id); cur = nodes[cur.parentId]) {
      keep.add(cur.id);
    }
  }
  return keep;
}
```

**What this code does, line by line:**
1. **Line 3:** an empty search returns `null`, meaning no filter.
2. **Lines 5–6:** go through every node and skip ones that do not match.
3. **Lines 7–9:** for each match, walk up and keep every ancestor. We stop early when an ancestor is already kept, because its own ancestors were kept too.
4. **Line 11:** the set holds every id to show. Every folder in it is shown expanded.

**Solution — part 3: the recursive `TreeNode`**

```jsx
function TreeNode({ id, nodes, expanded, visible, onToggle }) {
  const node = nodes[id];
  if (visible && !visible.has(id)) return null;
  const isFolder = node.type === 'folder';
  const isOpen = isFolder && (visible ? true : expanded.has(id));
  return (
    <li role="treeitem" aria-expanded={isFolder ? isOpen : undefined}>
      {isFolder ? (
        <button onClick={() => onToggle(id)}>{isOpen ? '▾' : '▸'} {node.name}</button>
      ) : (
        <span>{node.name}</span>
      )}
      {isOpen && (
        <ul role="group">
          {node.childIds.map((c) => (
            <TreeNode key={c} id={c} nodes={nodes} expanded={expanded}
              visible={visible} onToggle={onToggle} />
          ))}
        </ul>
      )}
    </li>
  );
}
```

**What this code does, line by line:**
1. **Line 3:** during search, nodes not in the visible set render nothing.
2. **Line 5:** during search, every visible folder is open. Otherwise the `expanded` set decides.
3. **Line 7:** `treeitem` and `aria-expanded` tell screen readers this is a tree and whether a folder is open.
4. **Lines 8–12:** folders are buttons, so they work with the keyboard. Files are plain text here; add a button if files can be opened.
5. **Lines 13–20:** the recursion renders children by id. The outer list (in `Explorer`) has `role="tree"`.

**Dry run:** tree `root → src → App.jsx`, `root → utils → helpers → date.js`, `root → README.md`.

| Step | User action | State change | Screen shows |
|---|---|---|---|
| 1 | Expand src | expanded {root, src} | App.jsx under src |
| 2 | Search "date" | visible {date.js, helpers, utils, root} | only root › utils › helpers › date.js |
| 3 | Clear search | visible null | back to expanded set |
| 4 | Move utils into helpers | isInside finds utils above helpers | error "Cannot move a folder into itself" |
| 5 | Rename README.md to src | nameTaken true | error "Name exists" |
| 6 | Move README.md into src | 3 entries change | README.md under src |

Read each row as one action. Row 2 shows auto-expand from search. Rows 4 and 5 show the two rules the interviewer wants to hear about. Row 6 shows that a valid move touches only three entries.

**Edge cases & accessibility:**
- Moving the root must be refused, because it has no parent. Check `node.parentId !== null` first.
- Names that differ only by case (`README.md` and `readme.md`) clash on Windows and macOS. Say which rule you follow.
- A full ARIA tree also supports arrow keys: Right opens a folder, Left closes or goes to the parent, Up and Down move between visible items.
- A very large tree (10,000 files) should load children lazily when a folder opens, not all at once.

**Follow-ups & traps:**
- **"Delete a folder."** Removing only the folder leaves its children in the map as orphans. Collect all descendant ids with a small recursive walk, then remove them all and update the parent's `childIds`.
- **"Why not keep a nested tree like the comments in Q18?"** Nested is fine for read-mostly data. Here rename and move are frequent, and a nested tree needs a deep search for each one. A flat map finds any node in one step.
- **"Add drag and drop to move."** Use the same `moveNode` helper as the drop handler. The drag code is in Q21; the rules stay in one pure function.
- **"Load children from an API."** Store `childIds: null` for "not loaded yet". On expand, fetch, add the children to the map, and show a spinner row meanwhile.

> **Say it in the interview (30 sec):** "I store the tree flat in `nodesById`, with `parentId` and `childIds`, so rename, move and delete are direct lookups. Move changes only three entries. Before a move, I walk up from the target to make sure it is not inside the node I am moving, and I check for duplicate sibling names. Search finds matches and walks up to keep their ancestors, so results show in context and their folders open. The tree renders recursively with tree and treeitem roles."

## Q20. Build tic-tac-toe with a winner check and undo
`★★☆ Should-know` · `Asked ~50/100 (est.)` · `India: Service · Mid-product` · `Also: Dubai · EU`

**Problem:** Build a 3×3 tic-tac-toe for two players. X goes first. Show whose turn it is, the winner, or a draw. Highlight the winning line. Add a move history so players can jump back to any earlier move (undo).

**What the interviewer is testing:** They check derived state. Whose turn it is and who won can both be computed from the board, so they must not be stored. They also check immutable updates, the history design, and clean winner logic. Follow-ups test if you can scale it to an N×N board.

**Round plan (60–90 min):** In the first 10 minutes, the board must accept clicks and alternate X and O. In the middle, add the winner check, draw, and the status text. Use the last 20 minutes for history and undo, the winning-line highlight, accessible cell labels, and the N×N follow-up.

**Component tree and state shape:**

```mermaid
flowchart TD
  A["Game - owns history, move"] --> B["Board - reads current board"]
  B --> C["Cell x 9 - button"]
  A --> D["Status - derived text"]
  A --> E["History list - go to move n"]
  F["getWinner - pure function"] --> A
```

*What to notice:* `Game` stores only the history of boards and the move number. Turn, winner and draw are all computed.

**State flow:** X clicks the centre cell on move 0.

```mermaid
sequenceDiagram
  participant U as Player X
  participant C as Cell 4
  participant G as Game
  participant R as React
  U->>C: clicks centre
  C->>G: play 4
  G->>G: copy board, put X at 4
  G->>R: setHistory with new board, setMove 1
  R->>U: board shows X, status Next O
```

1. Player X clicks cell 4, the centre.
2. The cell calls `play(4)`.
3. `play` copies the current board and puts "X" in cell 4. The old board stays in history.
4. It saves the new history and moves the move number to 1.
5. React re-renders, and the status, computed from move 1, says "Next: O".

**Approach in plain English:**
1. Represent a board as an array of 9 cells: `null`, `'X'` or `'O'`. Cell index is `row * 3 + col`.
2. Store `history`, a list of boards, and `move`, the index of the board on screen.
3. Compute `xIsNext` as `move % 2 === 0`. Storing it would go out of sync after undo.
4. List the 8 winning lines (3 rows, 3 columns, 2 diagonals). The winner check looks for a line where all three cells hold the same mark.
5. A click is ignored if the cell is filled or the game is over. Otherwise copy the board, place the mark, cut off any "future" history, and add the new board.
6. Undo is just `setMove(n)`. The board, turn and winner all follow from it.

In simple words: keep a list of boards and a pointer; everything else is computed from the board the pointer shows.

**Solution — part 1: winner logic**

```jsx
const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
  [0, 4, 8], [2, 4, 6],            // diagonals
];

export function getWinner(board) {
  for (const [a, b, c] of LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { player: board[a], line: [a, b, c] };
    }
  }
  return null;
}
```

**What this code does, line by line:**
1. **Lines 1–5:** the 8 winning lines as cell indexes. Writing them out is clearer than computing them for a 3×3 board.
2. **Lines 8–13:** for each line, check that the first cell is filled and all three match. Return the player and the line, so the UI can highlight it.
3. **Line 14:** `null` means no winner yet.

**Solution — part 2: the game**

```jsx
import { useState } from 'react';

const cellLabel = (i, cell) =>
  `Row ${Math.floor(i / 3) + 1} column ${(i % 3) + 1}, ${cell ?? 'empty'}`;

export function TicTacToe() {
  const [history, setHistory] = useState([Array(9).fill(null)]);
  const [move, setMove] = useState(0);
  const board = history[move];
  const xIsNext = move % 2 === 0;
  const win = getWinner(board);
  const isDraw = !win && board.every(Boolean);

  function play(i) {
    if (board[i] || win) return;
    const next = board.slice();
    next[i] = xIsNext ? 'X' : 'O';
    setHistory([...history.slice(0, move + 1), next]);
    setMove(move + 1);
  }

  const status = win ? `Winner: ${win.player}` : isDraw ? 'Draw'
    : `Next: ${xIsNext ? 'X' : 'O'}`;
  return (
    <div>
      <p aria-live="polite">{status}</p>
      <div className="board" role="group" aria-label="Board">
        {board.map((cell, i) => (
          <button key={i} onClick={() => play(i)} disabled={Boolean(cell || win)}
            className={win?.line.includes(i) ? 'win' : ''}
            aria-label={cellLabel(i, cell)}>
            {cell}
          </button>
        ))}
      </div>
      <ol>
        {history.map((_, m) => (
          <li key={m}><button onClick={() => setMove(m)}>Go to move {m}</button></li>
        ))}
      </ol>
    </div>
  );
}
```

**What this code does, line by line:**
1. **Lines 3–4:** `cellLabel` builds a spoken label like "Row 2 column 2, X" from the cell index.
2. **Lines 7–8:** the only state: a list of boards and the move on screen.
3. **Lines 9–12:** the board, turn, winner and draw are all computed each render. Undo cannot break them.
4. **Line 15:** clicks on a filled cell or after a win do nothing.
5. **Lines 16–17:** copy the board with `slice()`. Changing the old board would also change history.
6. **Line 18:** `slice(0, move + 1)` drops the "future" if the players went back and then played a new move.
7. **Lines 25–33:** each cell is a button with its spoken label. Using the index as key is fine here, because the 9 cells never reorder.
8. **Lines 36–40:** the history list. Clicking a move only changes `move`.

**Dry run:**

| Step | Action | history length, move | Status |
|---|---|---|---|
| 1 | Start | 1, 0 | Next: X |
| 2 | X at 4, O at 0, X at 2 | 4, 3 | Next: O |
| 3 | O at 8, X at 6 | 6, 5 | Winner: X (line 2, 4, 6) |
| 4 | Click "Go to move 3" | 6, 3 | Next: O |
| 5 | O plays 6 | 5, 4 | Next: X (old future dropped) |

Read the two middle columns together. Row 4 shows undo: only `move` changes and the status follows. Row 5 shows the cut: history was 6 long, but a new move from move 3 keeps boards 0–3 and adds one, so it becomes 5.

**Edge cases & accessibility:**
- A double click on the same cell must not place two marks. The "cell already filled" check handles it, because the second click sees the new board.
- Disable all cells after a win, so screen-reader users hear that the cells are not clickable.
- The `aria-live` status announces each turn and the result. Players who cannot see the board still know what happened.
- The `key={i}` is safe only because cells never move. Say this, because interviewers often ask about index keys.

**Follow-ups & traps:**
- **"Why not store `xIsNext` in state?"** People store it and flip it on each move. After undo to move 3, they must remember to fix it too, and it is easy to forget. Computing it from `move` makes it always right.
- **"Make it N×N with K in a row."** Do not list all lines. After each move, check only the 4 directions through the last cell (row, column, two diagonals), counting matching marks both ways. That is O(K) per move instead of scanning the whole board.
- **"Add a computer player."** Use the minimax algorithm (try every move, assume the other player plays perfectly, pick the best score). For 3×3 it is fast enough; for bigger boards, limit the depth.
- **"Keep score across games."** Score is outside one game, so it lives in the parent. "Play again" resets `history` and `move` but not the score.

> **Say it in the interview (30 sec):** "I store only a history of boards and the current move number. Whose turn it is, the winner and draw are all derived, so undo cannot put them out of sync. The winner check walks the 8 lines and returns the line, so I can highlight it. A move copies the board, drops any future history, and appends. For an N by N board I would check only the four directions through the last move, which is O(K) per move."

## Q21. Build a Kanban board — drag cards between columns
`★★☆ Should-know` · `Asked ~45/100 (est.)` · `India: Mid-product · GCC` · `Also: EU · US`

**Problem:** Build a Jira-style board with columns "To do", "In progress" and "Done". Cards can be dragged from one column to another, and dropped at a position in the list. Changes are saved to an API. Input: `{ columns: { todo: { title, cardIds } }, cards: { c1: { title } } }`.

**What the interviewer is testing:** They test state shape (normalised columns and cards), a pure move function, and the HTML5 drag-and-drop API. Senior signals: knowing that native drag and drop does not work with a keyboard, offering a keyboard way to move, and doing an optimistic update (change the screen first, roll back if the API fails).

**Round plan (60–90 min):** In the first 10 minutes, render the columns and cards from state. In the middle, write `moveCard` and wire drag and drop between columns. Use the last 20 minutes for drop position inside a column, the keyboard "Move to" option, optimistic save with rollback, and touch-device notes.

**Component tree and state shape:**

```mermaid
flowchart TD
  A["Board - owns columns, cards"] --> B["Column todo - drop target"]
  A --> C["Column doing - drop target"]
  A --> D["Column done - drop target"]
  B --> E["Card - draggable"]
  E --> F["Move to select - keyboard path"]
  A --> G["moveCard - pure function"]
```

*What to notice:* cards are stored once by id; columns only hold ordered lists of ids. Moving a card never copies the card itself.

**State flow:** dragging card c1 from "To do" to "Done".

```mermaid
sequenceDiagram
  participant U as User
  participant S as Card c1
  participant T as Column done
  participant B as Board
  participant A as API
  U->>S: drag start
  S->>S: dataTransfer saves c1 and todo
  U->>T: drag over, preventDefault allows drop
  U->>T: drop
  T->>B: onMove c1 from todo to done
  B->>B: optimistic moveCard
  B->>A: PATCH card c1 column done
  A-->>B: 500 error, roll back to old state
```

1. The user starts dragging card c1.
2. The card writes its id and column into the drag data.
3. The "Done" column calls `preventDefault()` on drag over. Without that, the browser does not allow a drop.
4. The user drops the card.
5. The column tells the board to move c1.
6. The board updates the screen at once (optimistic update).
7. The board saves the change to the API.
8. If the API fails, the board puts the old state back and shows an error.

**Approach in plain English:**
1. Store `cards` by id and `columns` with ordered `cardIds`. A move only edits two id lists.
2. Write `moveCard(state, cardId, from, to, toIndex)` as a pure function. Remove the id from `from`, insert it into `to` at `toIndex`.
3. Use native drag and drop. Set `draggable` on cards. In `onDragStart`, save `{ cardId, from }` as JSON in `dataTransfer`. In the column, `onDragOver` must call `preventDefault()`. In `onDrop`, read the JSON and call `moveCard`.
4. Native drag and drop does not work with a keyboard. Add a "Move to" select on each card that calls the same `moveCard`.
5. Save optimistically. Keep the previous state, update the screen, call the API, and restore the previous state if the call fails.

In simple words: cards live in one place, columns are lists of ids, and both mouse and keyboard call the same move function.

**Solution — part 1: the pure move function**

```jsx
export function moveCard(state, cardId, from, to, toIndex) {
  const fromIds = state.columns[from].cardIds.filter((id) => id !== cardId);
  const base = from === to ? fromIds : state.columns[to].cardIds;
  const toIds = [...base];
  toIds.splice(Math.min(toIndex, toIds.length), 0, cardId);
  return {
    ...state,
    columns: {
      ...state.columns,
      [from]: { ...state.columns[from], cardIds: fromIds },
      [to]: { ...state.columns[to], cardIds: toIds },
    },
  };
}
```

**What this code does, line by line:**
1. **Line 2:** remove the card from its old column.
2. **Line 3:** if moving inside the same column, insert into the list that already has the card removed. Otherwise use the target column's list.
3. **Lines 4–5:** copy the list, then insert at the drop index. `Math.min` keeps an index past the end valid.
4. **Lines 6–13:** return a new state with only the two changed columns copied. When `from === to`, the second key overwrites the first with the final list, which is correct.

**Solution — part 2: board with drag and drop, keyboard move and rollback**

```jsx
import { useState } from 'react';

export function Board({ initial, saveMove }) {
  const [state, setState] = useState(initial);
  const [error, setError] = useState('');

  async function onMove(cardId, from, to, toIndex) {
    const previous = state;
    setState((s) => moveCard(s, cardId, from, to, toIndex));
    try { await saveMove({ cardId, to, toIndex }); setError(''); }
    catch { setState(previous); setError('Could not move card. Try again.'); }
  }

  const onDrop = (to) => (e) => {
    e.preventDefault();
    const { cardId, from } = JSON.parse(e.dataTransfer.getData('text/plain'));
    onMove(cardId, from, to, state.columns[to].cardIds.length);
  };

  return (
    <div className="board">
      {error && <p role="alert">{error}</p>}
      {Object.entries(state.columns).map(([colId, col]) => (
        <section key={colId} aria-label={col.title}
          onDragOver={(e) => e.preventDefault()} onDrop={onDrop(colId)}>
          <h3>{col.title} ({col.cardIds.length})</h3>
          {col.cardIds.map((id) => (
            <article key={id} draggable
              onDragStart={(e) => e.dataTransfer.setData('text/plain',
                JSON.stringify({ cardId: id, from: colId }))}>
              {state.cards[id].title}
              <select aria-label={`Move ${state.cards[id].title}`} value={colId}
                onChange={(e) => onMove(id, colId, e.target.value, 0)}>
                {Object.entries(state.columns).map(([cid, c]) => (
                  <option key={cid} value={cid}>{c.title}</option>
                ))}
              </select>
            </article>
          ))}
        </section>
      ))}
    </div>
  );
}
```

**What this code does, line by line:**
1. **Lines 4–5:** board state and an error message.
2. **Lines 7–12:** `onMove` saves the old state, updates the screen at once, then calls the API. If the API fails, it restores the old state and shows an error.
3. **Lines 14–18:** the drop handler reads the drag data and appends the card at the end of the target column. Real apps compute the index from the mouse position over cards.
4. **Line 25:** `onDragOver` calls `preventDefault()`. This is required; without it the browser never fires `drop`.
5. **Lines 28–30:** each card is `draggable` and saves its id and column as JSON when the drag starts.
6. **Lines 32–37:** the "Move to" select gives keyboard and screen-reader users the same move, using the same function.

**Dry run:** columns todo [c1, c2], doing [c3], done [].

| Step | User action | Columns after | Screen / API |
|---|---|---|---|
| 1 | Drag c1 onto Done | todo [c2], done [c1] | c1 in Done, PATCH sent |
| 2 | API returns 200 | same | no change |
| 3 | Select "In progress" on c2 | todo [], doing [c2, c3] | c2 on top of doing |
| 4 | API returns 500 | back to todo [c2], doing [c3] | error alert shown |
| 5 | Drag c3 onto Doing itself | doing [c3] | same column, index at end |

Read each row as one action and the column lists after it. Row 4 is the key: the user saw the move at once, and on failure the screen went back to the truth. Row 5 shows the same-column branch of `moveCard`.

**Edge cases & accessibility:**
- Two quick moves can race. If the first fails after the second succeeded, restoring `previous` loses the second move. For real apps, queue saves or refetch the board after a failure.
- Native drag and drop is weak on touch screens. Use pointer events or a library like dnd-kit on mobile.
- Announce moves for screen readers, for example "Card moved to Done", in an `aria-live` region.
- Bad drag data (dragging text from outside the page) makes `JSON.parse` throw. Wrap it in `try` and ignore unknown drops.

**Follow-ups & traps:**
- **"Why not use the array index as the card key?"** Cards move between and inside lists, so indexes change. React would then reuse the wrong DOM node and its local state. Use the card id.
- **"How do you save the order on the server?"** Saving the whole list each time is heavy and races with other users. Store a `position` number per card and use a value between its neighbours (fractional indexing), so one move updates one row.
- **"Why is `preventDefault` needed in dragover?"** Many people forget and think drop is broken. By default, most elements are not drop targets. Calling `preventDefault()` in `dragover` tells the browser this element accepts drops.
- **"Multiple users on the same board?"** Push updates over WebSocket and apply them through the same `moveCard`. Then decide who wins when two people move the same card at once.

> **Say it in the interview (30 sec):** "I normalise the board: cards by id, and each column has an ordered list of card ids, so a move edits only two lists. `moveCard` is a pure function that handles same-column and cross-column moves. I use native drag and drop, calling `preventDefault` on dragover so drop is allowed. Because native drag and drop does not work with a keyboard, each card also has a 'Move to' select that calls the same function. Saves are optimistic, with rollback and an alert if the API fails."

## Q22. Render 100,000 rows smoothly — build a virtualised list
`★★★ Must-know` · `Asked ~55/100 (est.)` · `India: GCC · Mid-product` · `Also: EU · US`

**Problem:** You get 100,000 transactions. Show them in a scrollable list that stays smooth on a normal laptop and a mid-range phone. Users can select rows with checkboxes, and selection must survive sorting and filtering. Props: `items`, `rowHeight` (40 px), `height` (480 px).

**What the interviewer is testing:** They test if you know that putting 100,000 rows in the DOM is the problem, and that you render only the visible window. The idea of virtualisation is explained in [Frontend Architecture](../04-month3-theory-and-applied-ai/02-frontend-react-nextjs-mfe.md); here you build it. They also check selection state: it must be a `Set` of stable row ids, never indexes. In production you would use `@tanstack/react-virtual`, but in the round they want the slice maths.

**Round plan (60–90 min):** In the first 10 minutes, render a plain list and explain why it is slow with 100,000 rows. In the middle, build the window maths: spacer, start index, end index, overscan. Use the last 20 minutes for memo rows, selection by id, and the follow-ups: variable heights, sorting on the server, and screen-reader attributes.

**Component tree and state shape:**

```mermaid
flowchart TD
  A["TransactionsPage - owns selected Set"] --> B["VirtualList - owns scrollTop"]
  B --> C["Viewport 480 px - overflow auto"]
  C --> D["Spacer - full height 4,000,000 px"]
  D --> E["Row 495 to Row 516 - about 22 rows"]
  E --> F["Row - memo, checkbox by id"]
```

*What to notice:* the spacer has the full height so the scrollbar looks right, but only about 22 real rows exist inside it.

**State flow:** the user scrolls down.

```mermaid
sequenceDiagram
  participant U as User
  participant V as Viewport
  participant L as VirtualList
  participant R as React
  U->>V: scrolls to 20,000 px
  V->>L: onScroll with scrollTop 20000
  L->>L: start 495, end 517
  L->>R: render rows 495 to 516 at top index times 40
  R->>U: new rows in view, old rows removed
```

1. The user scrolls the viewport.
2. The scroll handler saves the new `scrollTop`.
3. The list computes which rows are on screen, plus a few extra rows (overscan).
4. React renders only those rows, each placed at `index × rowHeight` from the top.
5. Rows that left the view are removed from the DOM, so the count stays near 22.

**Approach in plain English:**
1. Make a viewport (the visible box) with a fixed height and `overflow: auto`.
2. Inside it, put a spacer with the full height: `items.length × rowHeight`. This gives the right scrollbar size.
3. On scroll, save `scrollTop` (how far the user has scrolled, in px).
4. Compute the first visible row: `Math.floor(scrollTop / rowHeight)`. Subtract the overscan (a few extra rows) so fast scrolling does not show blank space.
5. Compute how many rows fit: `Math.ceil(height / rowHeight)`, plus overscan on both sides.
6. Render only that slice. Place each row with `position: absolute` and `top = index × rowHeight`.
7. Keep selection as a `Set` of ids in the parent. Sorting changes positions, but ids stay the same, so selection stays right.

In simple words: fake the full height with one tall empty box, and draw only the rows the user can see.

**Solution — part 1: `VirtualList`**

```jsx
import { memo, useCallback, useState } from 'react';

export function VirtualList({ items, rowHeight = 40, height = 480, overscan = 5,
  renderRow }) {
  const [scrollTop, setScrollTop] = useState(0);
  const total = items.length * rowHeight;
  const start = Math.max(0, Math.floor(scrollTop / rowHeight) - overscan);
  const count = Math.ceil(height / rowHeight) + overscan * 2;
  const end = Math.min(items.length, start + count);

  return (
    <div style={{ height, overflowY: 'auto' }} role="list"
      onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}>
      <div style={{ height: total, position: 'relative' }}>
        {items.slice(start, end).map((item, k) => (
          <div key={item.id} role="listitem" style={{ position: 'absolute',
            top: (start + k) * rowHeight, height: rowHeight, left: 0, right: 0 }}>
            {renderRow(item, start + k)}
          </div>
        ))}
      </div>
    </div>
  );
}
```

**What this code does, line by line:**
1. **Line 5:** the only state is the scroll position.
2. **Line 6:** the total height of all rows. For 100,000 rows of 40 px, that is 4,000,000 px.
3. **Lines 7–9:** the window: first row minus overscan, then enough rows to fill the view plus overscan on both sides. `Math.max` and `Math.min` keep it inside the list.
4. **Lines 12–13:** the viewport scrolls and reports `scrollTop` on every scroll event.
5. **Line 14:** the spacer gives the scrollbar its full size. Rows are placed inside it.
6. **Lines 15–19:** only the slice is rendered. Each row's `top` uses its real index, so it sits at the right place. The `key` is the item id, not the slice position.

**Solution — part 2: selection that survives sort and filter**

```jsx
const Row = memo(function Row({ tx, checked, onToggle }) {
  return (
    <label className="row">
      <input type="checkbox" checked={checked} onChange={() => onToggle(tx.id)} />
      {tx.date} · {tx.description} · ₹{tx.amount}
    </label>
  );
});

export function TransactionsPage({ rows }) {
  const [selected, setSelected] = useState(() => new Set());
  const onToggle = useCallback((id) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }, []);
  return (
    <>
      <p>{selected.size} selected</p>
      <VirtualList items={rows} renderRow={(tx) => (
        <Row tx={tx} checked={selected.has(tx.id)} onToggle={onToggle} />
      )} />
    </>
  );
}
```

**What this code does, line by line:**
1. **Lines 1–8:** `Row` is memoised. It re-renders only when its transaction, its checked flag or the toggle function changes.
2. **Line 11:** selection is a `Set` of ids, created once with a lazy initialiser.
3. **Lines 12–18:** toggle makes a new `Set` (React needs a new reference) and adds or removes the id. `useCallback` with `[]` keeps it stable, so memo rows are not broken.
4. **Line 21:** the count is derived from the set's size.
5. **Lines 22–24:** each visible row asks the set "am I selected?". After a sort, row 5 may be a different transaction, but its id answers correctly.

**Dry run:** 100,000 rows, rowHeight 40, height 480, overscan 5.

| Step | Event | scrollTop | start, end | Rows in DOM |
|---|---|---|---|---|
| 1 | First render | 0 | 0, 22 | 22 |
| 2 | Scroll to middle of row 500 | 20,000 | 495, 517 | 22 |
| 3 | Jump to the end | 3,999,520 | 99,983, 100,000 | 17 |
| 4 | Select row id t500, then sort by amount | 20,000 | 495, 517 | 22, t500 still ticked wherever it moved |

Read the "Rows in DOM" column first: it stays near 22, not 100,000. Row 3 shows the `Math.min` clamp at the end of the list. Row 4 shows why selection is by id: after sorting, t500 is at a different index, but `selected.has('t500')` is still true.

**Edge cases & accessibility:**
- Rows of different heights break the simple maths. Measure each row after render, cache the heights, and use prefix sums (running totals) to find the start row. Libraries do this for you.
- Browsers limit how tall one element can be (tens of millions of px). For millions of rows, scale the scroll position or page the data.
- Screen readers see only about 22 rows. Add `aria-rowcount` (total rows) and `aria-rowindex` on each row when using a grid, so users know where they are.
- Browser find (Ctrl+F) cannot find rows that are not rendered. Offer a search box that filters the data.

**Follow-ups & traps:**
- **"Is `setState` on every scroll event too slow?"** Each update renders only about 22 rows, which is cheap. If the Profiler shows a problem, update inside `requestAnimationFrame` so you render at most once per frame.
- **"Why not just use `React.memo` on 100,000 rows?"** Memo saves re-render work, but the first render still creates 100,000 DOM nodes. That takes seconds and lots of memory. Virtualisation removes the nodes themselves.
- **"Why not use the index as the key?"** Within the window, index keys make React reuse DOM nodes for different rows as you scroll. Checkbox state and focus then jump to the wrong row. Use the item id.
- **"Where do sort and filter happen?"** For 100,000 rows, do it on the server and keep the sort and filter in the URL. Q23 builds that. Selection by id keeps working across pages.

> **Say it in the interview (30 sec):** "I render only the visible window. A spacer div has the full height, so the scrollbar is correct, and from `scrollTop` I compute the start and end rows plus a small overscan. For 100,000 rows at 40 px, that is about 22 DOM rows instead of 100,000. Rows are absolutely positioned at index times row height, and keyed by id. Selection is a `Set` of ids in the parent, so it survives sorting and filtering. In production I would use `@tanstack/react-virtual`, which also handles variable heights."

## Q23. Build a data table with sort, filter and pagination
`★★☆ Should-know` · `Asked ~50/100 (est.)` · `India: GCC · Mid-product (BFSI)` · `Also: EU · US`

**Problem:** Build a bank transactions table with columns Date, Description, Amount (₹) and Status. Clicking a column header sorts it (ascending, then descending, then none). A text box filters by description, and a select filters by status. Show 10 rows per page. First do it on the client with 500 rows, then on the server for 1 lakh (100,000) rows.

**What the interviewer is testing:** They check the derived pipeline. Filter, then sort, then slice the page, all computed with `useMemo`, never stored. They check `aria-sort` on headers and resetting the page when filters change. For the server version, they check that sort and filter live in the URL, and that stale page requests are aborted (the C3 pattern). Selection by id must survive sort and filter, like Q22.

**Round plan (60–90 min):** In the first 10 minutes, render the table with mock data. In the middle, add sort, filters and pagination as one derived pipeline. Use the last 20 minutes for the server version with URL state and abort, accessible headers, and the edge cases.

**Component tree and state shape:**

```mermaid
flowchart TD
  A["TransactionsTable - owns sort, filters, page"] --> B["FilterBar - text and status"]
  A --> C["Table head - sort buttons, aria-sort"]
  A --> D["Table body - page rows"]
  A --> E["Pager - Q7 helper"]
  F["Pipeline - filter, sort, slice"] --> D
```

*What to notice:* the rows on screen are the output of a pipeline. Only the inputs to the pipeline are state.

**State flow:** the user types "swiggy" in the filter.

```mermaid
flowchart LR
  A["500 rows"] --> B["Filter - 12 match swiggy"]
  B --> C["Sort by amount desc"]
  C --> D["Slice page 1 - rows 0 to 9"]
  D --> E["Render 10 rows"]
  F["Filter change"] -->|"reset page to 1"| D
```

1. The pipeline starts with all 500 rows.
2. The filter keeps the 12 rows whose description contains "swiggy".
3. The sort orders those 12 by amount, largest first.
4. The slice takes rows 0–9 for page 1.
5. React renders 10 rows.
6. Any filter change resets the page to 1, or the user could land on an empty page 7.

**Approach in plain English:**
1. Store only the inputs: `query`, `status`, `sort = { key, dir }` and `page`.
2. Compute the rows on screen with `useMemo`: filter first, then sort, then slice. Filtering first makes the sort cheaper, and slicing last makes pages correct.
3. Sorting cycles: click once for ascending, again for descending, again for none. Copy the array before sorting, because `sort()` changes the array in place.
4. Put `aria-sort="ascending"` or `"descending"` on the sorted `<th>`, and use a button inside it so the keyboard works.
5. Reset `page` to 1 inside the same handler that changes a filter or sort.
6. Server version: build a query string from the same state, keep it in the URL with `useSearchParams` (React Router), and fetch with abort.

In simple words: the table is a pipeline — filter, then sort, then cut one page — and only the pipeline's settings are stored.

**Solution — part 1: client-side pipeline**

```jsx
import { useEffect, useMemo, useState } from 'react';

const NEXT_DIR = { none: 'asc', asc: 'desc', desc: 'none' };

export function useTableRows(rows, { query, status, sort, page, pageSize = 10 }) {
  return useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = rows.filter((r) =>
      (!q || r.description.toLowerCase().includes(q)) &&
      (status === 'all' || r.status === status));
    const sorted = sort.dir === 'none' ? filtered : [...filtered].sort((a, b) => {
      const cmp = a[sort.key] < b[sort.key] ? -1 : a[sort.key] > b[sort.key] ? 1 : 0;
      return sort.dir === 'asc' ? cmp : -cmp;
    });
    const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
    const safePage = Math.min(page, totalPages);
    const pageRows = sorted.slice((safePage - 1) * pageSize, safePage * pageSize);
    return { pageRows, totalPages, total: sorted.length, page: safePage };
  }, [rows, query, status, sort, page, pageSize]);
}

export function nextSort(sort, key) {
  const dir = sort.key === key ? NEXT_DIR[sort.dir] : 'asc';
  return { key, dir };
}
```

**What this code does, line by line:**
1. **Line 3:** the sort cycle as data: none → asc → desc → none.
2. **Lines 7–10:** filter by text and status. An empty query or "all" lets everything through.
3. **Lines 11–14:** sort a copy, so the original `rows` prop is never changed. The comparator works for dates as ISO strings (like "2026-12-01"), numbers and text.
4. **Lines 15–17:** compute pages, clamp the page if filtering made fewer pages, then slice.
5. **Line 18:** return the page rows plus numbers the pager needs.
6. **Lines 22–25:** clicking a new column starts at ascending; clicking the same column moves along the cycle.

**Solution — part 2: header, filters and the server version**

```jsx
function SortHeader({ label, col, sort, onSort }) {
  const active = sort.key === col && sort.dir !== 'none';
  const aria = active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none';
  return (
    <th aria-sort={aria}>
      <button onClick={() => onSort(col)}>
        {label} {active ? (sort.dir === 'asc' ? '▲' : '▼') : ''}
      </button>
    </th>
  );
}

// Server version: same state, kept in the URL, fetched with abort (C3)
function useServerRows(params) {           // params: URLSearchParams
  const [data, setData] = useState({ rows: [], total: 0 });
  const qs = params.toString();            // e.g. q=swiggy&status=paid&sort=amount
  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/transactions?${qs}`, { signal: controller.signal })
      .then((r) => r.json()).then(setData)
      .catch((e) => { if (e.name !== 'AbortError') console.error(e); });
    return () => controller.abort();
  }, [qs]);
  return data;
}
```

**What this code does, line by line:**
1. **Lines 1–11:** each sortable header is a `<th>` with `aria-sort` and a button inside. Screen readers say "Amount, sorted descending". The arrow is only a visual hint.
2. **Line 14:** the server hook takes `URLSearchParams`, which `useSearchParams()` from React Router returns.
3. **Line 16:** the query string is the effect dependency. It is a string, so it compares by value and does not re-run on every render.
4. **Lines 17–22:** fetch with abort, exactly like C3. A slow page 2 request cannot overwrite page 3.
5. **The handlers (not shown)** call `setParams` with the new filter and `page=1` together, so the URL, the page reset and the fetch all happen from one change.

**Dry run:** 500 client rows, page size 10.

| Step | User action | State after | Screen shows |
|---|---|---|---|
| 1 | Load | query '', status all, sort none, page 1 | rows 1–10 of 500, 50 pages |
| 2 | Go to page 7 | page 7 | rows 61–70 |
| 3 | Type "swiggy" | query swiggy, page 1 | 12 matches, 2 pages, page 1 |
| 4 | Click Amount twice | sort amount desc | biggest Swiggy order first |
| 5 | Click Amount again | sort none | original order |
| 6 | Status = failed | status failed, page 1 | 1 match |

Read each row as one action and the four inputs after it. Step 3 is the key: typing resets the page to 1. Without the reset, page 7 of 2 pages would be empty; the `safePage` clamp is a second guard for that.

**Edge cases & accessibility:**
- Sorting text with `<` treats "Zomato" before "amazon" because capitals come first. Use `a.localeCompare(b)` for text columns.
- Amounts in paise (integers) sort correctly; amounts stored as strings like "1,200" do not. Sort on the raw number and format only for display.
- `aria-sort` should be on one header at a time. The others get "none" or no attribute.
- Debounce the text filter (C4) in the server version. Otherwise every key sends a request.

**Follow-ups & traps:**
- **"Why filter before sort?"** Some candidates sort first. The result is the same, but sorting 500 rows and then keeping 12 wastes work. Filtering first sorts only 12, and the page slice must come last or the pages are wrong.
- **"Is `Array.prototype.sort` stable?"** Yes, it has been stable since ES2019 (the 2019 JavaScript standard). Rows with equal amounts keep their earlier order, which users expect.
- **"Why keep filters in the URL?"** A user can share or bookmark "failed payments this week", and refresh keeps the view. Local state would lose it.
- **"What if the table has 1 lakh rows on the client?"** Do not render them all. Paginate (as here) or virtualise (Q22). Better still, move filter and sort to the server.

> **Say it in the interview (30 sec):** "I store only the pipeline inputs: query, status, sort and page. The visible rows are derived with `useMemo` in a fixed order: filter, then sort a copy, then slice the page. Any filter change resets the page to 1, and the page is also clamped. Headers are buttons inside `th` with `aria-sort`. For large data, the same state goes into the URL, and the server is called with an AbortController so a slow old page never overwrites the new one. Selection would be a Set of ids, like in a virtualised list."

## Q24. Build a streaming AI chat UI where tokens appear as they arrive
`★★★ Must-know` · `Asked ~50/100 (est.)` · `India: GCC · AI-consult · Mid-product` · `Also: Dubai · EU · US`

**Problem:** Build a chat screen for an AI assistant. The user types a question and presses Enter. The answer appears word by word as the server streams it, like ChatGPT. A Stop button cancels the answer. The server endpoint is `POST /api/chat` with `{ prompt }`. It replies with SSE (Server-Sent Events, a text format where each message is a line `data: …` followed by a blank line), for example `data: {"token":"Na"}`, and ends with `data: [DONE]`.

**What the interviewer is testing:** This is the most common AI-flavoured frontend question. They test reading a stream with `fetch` and `response.body.getReader()`, decoding bytes to text safely, and handling SSE frames that are split across network chunks. They also test cancel (Stop and unmount), not showing `AbortError` as an error, and rendering performance (one state update per chunk, not per token). This chapter is the home of this topic; the [Frontend Architecture](../04-month3-theory-and-applied-ai/02-frontend-react-nextjs-mfe.md) chapter links here.

**Round plan (60–90 min):** In the first 10 minutes, send a prompt and show the full answer without streaming. In the middle, switch to the stream reader with a buffer and the SSE parser, and append tokens to the last message. Use the last 20 minutes for Stop, unmount cleanup, the "old stream's finally" race, auto-scroll, screen-reader behaviour, and error states.

**Component tree and state shape:**

```mermaid
flowchart TD
  A["ChatPage"] --> B["ChatWindow - input text local"]
  B --> C["useStreamingChat - owns messages, streaming, error"]
  C --> D["abortRef - current AbortController"]
  C --> E["parseSseChunk - pure function"]
  B --> F["MessageList - auto-scroll"]
  B --> G["Composer - Enter sends, Stop button"]
```

*What to notice:* all stream logic sits in the hook. The parser is a pure function, so it can be tested without a network.

**Architecture: where the tokens come from:**

```mermaid
sequenceDiagram
  participant U as User
  participant B as Browser hook
  participant S as API route
  participant L as LLM provider
  U->>B: types question, presses Enter
  B->>S: POST api chat with prompt
  S->>L: stream request with API key
  L-->>S: token chunks
  S-->>B: SSE frames data token
  B->>B: decode, buffer, parse, append
  B-->>U: answer grows on screen
  S-->>B: data DONE
```

1. The user sends a question.
2. The browser calls your own API route, never the LLM (Large Language Model) provider directly, so the API key stays on the server.
3. The API route asks the provider for a streamed answer.
4. The provider sends tokens (small pieces of text) as it generates them.
5. The API route forwards them as SSE frames.
6. The hook decodes the bytes, keeps any half frame in a buffer, and parses full frames.
7. The answer text grows on screen chunk by chunk.
8. The `[DONE]` frame ends the stream.

**Approach in plain English:**
1. Use `fetch`, not `EventSource`. `EventSource` (the built-in SSE client) only does GET requests and cannot send custom headers. Chat needs POST with a body and an auth header.
2. Read the body with `res.body.getReader()`. Each `read()` gives a chunk of bytes.
3. Decode with one `TextDecoder` and `decode(value, { stream: true })`. A Hindi letter or an emoji takes several bytes. A chunk can end in the middle of one. The `stream: true` flag keeps the half character until the next chunk.
4. Network chunks do not match SSE frames. One chunk can hold two frames, or half a frame. So add each chunk to a text buffer, split on the blank line `\n\n`, and keep the last part (maybe incomplete) for next time.
5. For each full frame, read the `data:` line. If it is `[DONE]`, stop. Otherwise parse the JSON and collect the token.
6. Append all tokens from one chunk in one `setMessages` call. Updating per token would cause many more renders.
7. Keep the `AbortController` in a ref. Stop, a new question, and unmount all call `abort()`. An `AbortError` is not shown to the user.

In simple words: read bytes, turn them into text safely, cut the text into complete messages, and add each message's words to the last chat bubble.

**Solution — part 1: the pure SSE parser**

```jsx
// Turns the text buffer into tokens. Keeps an unfinished frame for later.
export function parseSseChunk(buffer) {
  const frames = buffer.split('\n\n');
  const rest = frames.pop() ?? '';
  const tokens = [];
  let done = false;
  for (const frame of frames) {
    const line = frame.split('\n').find((l) => l.startsWith('data:'));
    if (!line) continue;
    const payload = line.slice(5).trimStart();
    if (payload === '[DONE]') { done = true; break; }
    tokens.push(JSON.parse(payload).token);
  }
  return { tokens, rest, done };
}
```

**What this code does, line by line:**
1. **Line 3:** split the buffer on blank lines. Every part except the last is a full frame.
2. **Line 4:** the last part may be cut off mid-frame, so it is returned as `rest` and kept for the next chunk.
3. **Lines 7–9:** a frame can have other lines like `event:` or `id:`. We look only for the `data:` line and skip frames without one, such as keep-alive comments.
4. **Line 10:** remove the `data:` prefix and the optional space after it.
5. **Line 11:** `[DONE]` sets a `done` flag. An older version of this drill used `break` alone, which only left this inner loop, so the outer read loop kept waiting. Returning `done` lets the caller stop reading.
6. **Line 12:** parse the JSON and collect the token.

**Solution — part 2: hook state, stop and unmount**

```jsx
import { useCallback, useEffect, useRef, useState } from 'react';

export function useStreamingChat(endpoint) {
  const [messages, setMessages] = useState([]);
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState(null);
  const abortRef = useRef(null);

  const stop = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setStreaming(false);
  }, []);

  useEffect(() => stop, [stop]); // abort the stream on unmount

  const appendToLast = (text) =>
    setMessages((m) => {
      const last = m[m.length - 1];
      return [...m.slice(0, -1), { ...last, content: last.content + text }];
    });
```

**What this code does, line by line:**
1. **Lines 4–6:** state shown on screen: the messages list, the streaming flag and an error.
2. **Line 7:** the controller lives in a ref, because it is not shown and changing it must not re-render.
3. **Lines 9–13:** `stop` aborts the current stream and clears the flag. `useCallback` with `[]` keeps it stable.
4. **Line 15:** the effect returns `stop` as its cleanup. So leaving the chat page cancels the stream.
5. **Lines 17–21:** `appendToLast` adds text to the last message with a functional update. It always works on the latest list, even while many chunks arrive.

**Solution — part 3: send and the read loop**

```jsx
  const send = useCallback(async (prompt) => {
    stop();
    const controller = new AbortController();
    abortRef.current = controller;
    setError(null);
    setStreaming(true);
    setMessages((m) => [...m, { role: 'user', content: prompt },
      { role: 'assistant', content: '' }]);
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
        signal: controller.signal,
      });
      if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const parsed = parseSseChunk(buffer);
        buffer = parsed.rest;
        if (parsed.tokens.length) appendToLast(parsed.tokens.join(''));
        if (parsed.done) { await reader.cancel(); break; }
      }
    } catch (err) {
      if (err.name !== 'AbortError') setError(err.message);
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
        setStreaming(false);
      }
    }
  }, [endpoint, stop]);

  return { messages, streaming, error, send, stop };
}
```

**What this code does, line by line:**
1. **Lines 2–4:** stop any old stream first, then create and save a new controller for this answer.
2. **Lines 7–8:** add the user's message and an empty assistant message. Tokens will fill the empty one.
3. **Lines 10–15:** POST the prompt with the abort signal. `fetch` gives us full control of method and headers.
4. **Line 16:** a non-200 status or a missing body is a real error.
5. **Lines 17–19:** one reader, one decoder and one text buffer for the whole stream.
6. **Lines 21–23:** read a chunk; `done` means the server closed the stream. Decode with `stream: true` so split characters are joined correctly.
7. **Lines 24–26:** parse full frames, keep the rest, and append all tokens of this chunk in one update.
8. **Line 27:** on `[DONE]`, cancel the reader to free the connection, then leave the loop.
9. **Lines 29–30:** an abort is our own action, so it is not shown as an error.
10. **Lines 31–36:** only the current stream may clear the flag. If the user sent a new question, the old stream's `finally` runs late. Without this check, it would set `streaming` to false while the new answer is still coming.

**Solution — part 4: the chat window**

```jsx
export function ChatWindow() {
  const { messages, streaming, error, send, stop } = useStreamingChat('/api/chat');
  const [text, setText] = useState('');
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' });
  }, [messages]);

  function submit() {
    if (!text.trim()) return;
    send(text.trim());
    setText('');
  }
  function onKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit(); }
  }

  return (
    <div className="chat">
      <ul aria-label="Conversation" aria-busy={streaming}>
        {messages.map((m, i) => <li key={i} className={m.role}>{m.content}</li>)}
      </ul>
      <div ref={endRef} />
      {error && <p role="alert">Something went wrong: {error}</p>}
      <textarea aria-label="Ask a question" value={text} onKeyDown={onKeyDown}
        onChange={(e) => setText(e.target.value)} />
      {streaming ? <button onClick={stop}>Stop</button>
        : <button disabled={!text.trim()} onClick={submit}>Send</button>}
    </div>
  );
}
```

**What this code does, line by line:**
1. **Lines 2–4:** the hook gives chat state; the input text is local, so typing does not touch the message list.
2. **Lines 6–8:** after each update, scroll the end marker into view, so the growing answer stays visible.
3. **Lines 10–14:** `submit` ignores empty text, sends the trimmed question and clears the box. The button and the keyboard share it.
4. **Lines 15–17:** Enter sends, and Shift+Enter makes a new line in the textarea.
5. **Line 21:** `aria-busy` tells screen readers the list is still changing, so they wait instead of reading every token. Index keys are fine here because messages are only appended, never reordered.
6. **Line 25:** a real error is shown in an alert region. An abort never reaches here.
7. **Lines 28–29:** while streaming, the button becomes Stop. Otherwise Send is disabled when the box is empty.

**Dry run:** three network chunks arrive for the answer "Namaste".

| Step | Chunk received | buffer after parse | Screen (assistant) |
|---|---|---|---|
| 1 | `data: {"token":"Na"}\n\nda` | `da` | Na |
| 2 | `ta: {"token":"mas"}\n\n` | empty | Namas |
| 3 | `data: {"token":"te"}\n\ndata: [DONE]\n\n` | empty, done true | Namaste, Stop becomes Send |
| 4 | (user sends a new question during a stream) | old controller aborted | old answer stops, new bubble starts |

Read the buffer column carefully. In step 1, the chunk ends in the middle of the word "data", so "da" waits in the buffer. In step 2, the rest arrives and the frame becomes complete. Step 3 shows two frames in one chunk and the done flag ending the loop.

**Edge cases & accessibility:**
- Some servers use `\r\n` line endings. Normalise with `buffer.replace(/\r\n/g, '\n')` before splitting, or frames will never be found.
- A frame with bad JSON throws and ends the stream. Wrap `JSON.parse` in `try` and skip bad frames if partial answers are acceptable.
- Do not put every token into an `aria-live` region. The reader would speak half words non-stop. Announce once when the answer is complete.
- Auto-scroll only if the user is near the bottom. If they scrolled up to read, jumping down on every chunk is very annoying.

**Follow-ups & traps:**
- **"Can we render the answer as Markdown?"** Many people use `dangerouslySetInnerHTML` with the raw text. Model output can contain HTML or script, so that is an XSS (cross-site scripting) risk. Use a Markdown renderer that escapes HTML, or sanitise with a library like DOMPurify.
- **"Send the conversation history."** Send the last N messages, not the whole history, because tokens cost money and context is limited. Trim on the server too.
- **"Add Regenerate."** Remove the last assistant message and call `send` again with the last user prompt. The same abort logic covers a second click.
- **"Would you write this by hand in a real project?"** Usually not. The Vercel AI SDK `useChat` hook handles streams, history and stop *(as of Dec 2026)*. Writing it by hand in the round shows you understand what such hooks do.
- **"Why one `setMessages` per chunk?"** Fast models send many tokens per chunk. One update per token would multiply renders and make the page lag on budget phones.

> **Say it in the interview (30 sec):** "I use `fetch` with a stream reader, not `EventSource`, because chat needs POST and auth headers. I decode with `stream: true` so Hindi or emoji characters split across chunks stay correct. I keep a text buffer, split on blank lines, and keep the last partial frame for the next chunk. Tokens from one chunk go into one state update. Stop, a new question and unmount all abort the controller in a ref, `AbortError` is not shown, and only the current stream may clear the streaming flag. In my ADEPT work on multi-agent log triage, AI answers are long, so streaming like this keeps the screen responsive."

## Q25. Build a shopping cart with quantity, coupon and totals using `useReducer`
`★★☆ Should-know` · `Asked ~50/100 (est.)` · `India: Service · Mid-product` · `Also: Dubai · EU`

**Problem:** Build a food-delivery cart like Swiggy's. Users add items from a menu, change quantity with + and −, remove items, and apply a coupon "FLAT50" (₹50 off on orders of ₹199 or more). Show subtotal, discount, delivery fee (₹30 below ₹299, free above), and total. Menu example: `{ b1: { name: 'Chicken biryani', price: 24900 }, l1: { name: 'Lassi', price: 6000 } }` (prices in paise).

**What the interviewer is testing:** They test `useReducer` for many related actions and, most of all, derived totals. Subtotal, discount, delivery and total must be computed, never stored. They also check money handling (integers in paise, not floating rupees) and that coupon rules re-check when the cart changes.

**Round plan (60–90 min):** In the first 10 minutes, add items and show a subtotal. In the middle, write the reducer with increment, decrement, remove and coupon, and the derived bill. Use the last 20 minutes for coupon rules, money formatting, empty cart, accessibility of + and − buttons, and the "stored discount" bug.

**Component tree and state shape:**

```mermaid
flowchart TD
  A["App"] --> B["CartProvider - useReducer items, coupon"]
  B --> C["Menu - add buttons"]
  B --> D["CartLines - plus, minus, remove"]
  B --> E["Bill - derived subtotal, discount, total"]
  B --> F["Header badge - derived item count"]
  G["computeBill - pure function"] --> E
```

*What to notice:* state holds only quantities and the coupon code. Every number on the bill comes from `computeBill`.

**State flow:** removing the biryani.

```mermaid
flowchart LR
  A["Click remove biryani"] --> B["dispatch remove b1"]
  B --> C["Reducer - items l1 x2"]
  C --> D["computeBill - subtotal 120"]
  D --> E["Coupon rule fails - discount 0"]
  E --> F["Bill shows 150 with delivery"]
```

1. The user removes the biryani.
2. The click sends `{ type: 'remove', id: 'b1' }`.
3. The reducer returns items with only 2 lassis.
4. `computeBill` adds up ₹120.
5. The coupon needs ₹199, so the discount becomes 0 by itself.
6. Delivery of ₹30 applies, and the bill shows ₹150.

**Approach in plain English:**
1. State: `items` as a map `{ id: quantity }` and `coupon` as a code or `null`. Nothing else.
2. A reducer handles add, increment, decrement (remove at 0), remove, applyCoupon and clear.
3. A pure `computeBill(items, coupon, menu)` returns subtotal, discount, delivery and total.
4. Keep money in paise (integers). `0.1 + 0.2` style errors cannot happen with whole numbers. Format to rupees only when showing.
5. The coupon is stored as a code, not as a discount amount. The rule runs on every render, so it switches off by itself when the subtotal drops.

In simple words: store what the user chose; compute every rupee on the bill from it each time.

**Solution — part 1: reducer and bill**

```jsx
export function cartReducer(state, action) {
  const qty = state.items[action.id] ?? 0;
  switch (action.type) {
    case 'add':
    case 'inc':
      return { ...state, items: { ...state.items, [action.id]: qty + 1 } };
    case 'dec': {
      if (qty <= 1) return cartReducer(state, { type: 'remove', id: action.id });
      return { ...state, items: { ...state.items, [action.id]: qty - 1 } };
    }
    case 'remove': {
      const { [action.id]: _removed, ...rest } = state.items;
      return { ...state, items: rest };
    }
    case 'coupon':
      return { ...state, coupon: action.code.trim().toUpperCase() || null };
    case 'clear':
      return { items: {}, coupon: null };
    default:
      throw new Error(`Unknown action ${action.type}`);
  }
}

export function computeBill(items, coupon, menu) {
  const subtotal = Object.entries(items)
    .reduce((sum, [id, q]) => sum + menu[id].price * q, 0);
  const discount = coupon === 'FLAT50' && subtotal >= 19900 ? 5000 : 0;
  const delivery = subtotal === 0 || subtotal >= 29900 ? 0 : 3000;
  return { subtotal, discount, delivery, total: subtotal - discount + delivery };
}

export const rupees = (paise) => `₹${(paise / 100).toFixed(2)}`;
```

**What this code does, line by line:**
1. **Line 2:** read the current quantity once; missing items count as 0.
2. **Lines 4–6:** add and increment are the same action: quantity + 1.
3. **Lines 7–10:** decrement at 1 removes the line, so the cart never shows "0 × Lassi".
4. **Lines 11–14:** remove uses object rest to drop one key without changing the old object.
5. **Lines 15–16:** coupons are saved in upper case. An empty code clears the coupon.
6. **Lines 24–30:** the bill is computed from items, coupon and menu prices. Discount and delivery are rules, not stored numbers.
7. **Line 32:** convert paise to rupees only for display.

**Solution — part 2: the cart view**

```jsx
import { useReducer } from 'react';

export function Cart({ menu }) {
  const [state, dispatch] = useReducer(cartReducer, { items: {}, coupon: null });
  const bill = computeBill(state.items, state.coupon, menu);
  const ids = Object.keys(state.items);

  if (ids.length === 0) return <p>Your cart is empty. Add something tasty.</p>;
  return (
    <section aria-label="Cart">
      {ids.map((id) => (
        <div key={id}>
          {menu[id].name}
          <button aria-label={`Remove one ${menu[id].name}`}
            onClick={() => dispatch({ type: 'dec', id })}>−</button>
          <span aria-live="polite">{state.items[id]}</span>
          <button aria-label={`Add one ${menu[id].name}`}
            onClick={() => dispatch({ type: 'inc', id })}>+</button>
        </div>
      ))}
      <p>Subtotal {rupees(bill.subtotal)} · Discount −{rupees(bill.discount)}</p>
      <p>Delivery {rupees(bill.delivery)} · <b>Total {rupees(bill.total)}</b></p>
    </section>
  );
}
```

**What this code does, line by line:**
1. **Line 4:** one reducer holds items and coupon.
2. **Line 5:** the bill is computed on every render. It cannot be out of date.
3. **Line 8:** an empty cart shows a friendly message instead of a ₹0 bill.
4. **Lines 14–18:** + and − have labels that name the item, so a screen reader says "Add one Lassi", not just "plus".
5. **Line 16:** the quantity is announced politely when it changes.
6. **Lines 21–22:** every amount is formatted from paise only at display time.

**Dry run:** biryani ₹249, lassi ₹60.

| Step | User action | items, coupon | Bill (subtotal, discount, delivery, total) |
|---|---|---|---|
| 1 | Add biryani, add lassi twice | b1:1, l1:2, null | ₹369, 0, 0, ₹369 |
| 2 | Apply FLAT50 | same, FLAT50 | ₹369, ₹50, 0, ₹319 |
| 3 | Remove biryani | l1:2, FLAT50 | ₹120, 0, ₹30, ₹150 |
| 4 | Add lassi twice more | l1:4, FLAT50 | ₹240, ₹50, ₹30, ₹220 |

Read the last column after each action. Row 3 is the key: the coupon is still saved, but its rule fails below ₹199, so the discount is 0. If the discount had been stored as ₹50, the screen would show ₹70 for ₹120 of lassi — the classic stored-derived-value bug from C2.

**Edge cases & accessibility:**
- A menu item can disappear (sold out) while it is in the cart. `menu[id]` is then undefined and the bill crashes. Filter such ids out and tell the user.
- Never trust the client bill. The server must compute the final price at checkout, because prices and coupons can change and users can edit requests.
- Limit quantity, for example to 10 per item, and disable + at the limit with a reason.
- Announce coupon success or failure in an `aria-live` region, such as "FLAT50 needs ₹199 or more".

**Follow-ups & traps:**
- **"Why paise and not rupees with decimals?"** Floating numbers cannot store 0.1 exactly, so sums like ₹0.10 + ₹0.20 give 0.30000000000000004. Integers in paise add exactly. Convert only for display.
- **"Show the cart count in the header."** Passing props down many levels is messy. Put the reducer in a `CartProvider` context. Split state and dispatch into two contexts, so components that only add items do not re-render when the count changes.
- **"Save the cart across refresh."** Save `state` to `localStorage` in an effect and load it with a lazy initialiser, like Q2. Re-check prices from the server on load.
- **"Why not store `total` in state to avoid computing it?"** The maths is tiny and fast. Storing it means every action must update it correctly forever, and one missed path shows a wrong price.

> **Say it in the interview (30 sec):** "I keep only quantities by id and the coupon code in a reducer. Subtotal, discount, delivery and total come from a pure `computeBill` function on every render, so the coupon rule switches off by itself when the cart drops below ₹199. Money is in paise integers to avoid float errors, and I format only for display. Plus and minus buttons have labels with the item name. At checkout the server recomputes everything, because the client bill is only a preview."

## Q26. Debug this: a polling badge with a stale closure and a leaking interval
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU · US`

**Problem:** The interviewer shows you a component that polls a support-ticket API every 5 seconds and shows a count of new events. "The count never goes past one batch, the app slows down over time, and sometimes it shows events from the wrong ticket. Find all the bugs and fix them."

```jsx
function PollingTicketBadge({ ticketId }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      fetchTicketUpdates(ticketId).then((res) => {
        setCount(count + res.newEvents); // BUG 1: stale count, always 0
      });
    }, 5000);
    // BUG 2: no cleanup, so intervals pile up when ticketId changes
    // BUG 3: no AbortController, so an old fetch can land for the new ticket
  }, [ticketId]);

  return <span>{count}</span>;
}
```

**What this code does, line by line:**
1. **Line 2:** the badge count is state, starting at 0.
2. **Lines 4–5:** an effect starts an interval every time `ticketId` changes.
3. **Lines 6–8:** every 5 seconds it fetches updates and adds the new events to `count`. But `count` is read from the render that created the interval.
4. **Lines 10–11:** there is no `return`, so nothing is cleaned up.

**What the interviewer is testing:** They test if you spot all the bugs quickly and explain *why* each one happens, not just the fix. Stale closures (a function that keeps seeing variables from an old render) and missing cleanup are the top two hook bugs in real code. The full theory of stale closures is in [React Core](../../react/01-react-core-hooks-and-fiber-qna.md); here you debug it live.

**Round plan (60–90 min):** This is usually a 15-minute debug task inside a bigger round. In the first 5 minutes, read the code aloud and name each bug. Then write the fixed version. Use the remaining time to explain each bug with a timeline and to mention the bonus bug.

**Component tree and state shape:**

```mermaid
flowchart TD
  A["TicketPage - owns ticketId"] --> B["PollingTicketBadge - owns count"]
  B --> C["Effect per ticketId"]
  C --> D["Interval 5 s"]
  C --> E["AbortController per tick"]
  D --> F["fetchTicketUpdates API"]
```

*What to notice:* each effect run must own exactly one interval and its current request, and must clean both up.

**State flow of the buggy version when the ticket changes:**

```mermaid
sequenceDiagram
  participant P as TicketPage
  participant E1 as Effect for ticket A
  participant E2 as Effect for ticket B
  participant A as API
  P->>E1: mount with ticket A, interval 1 starts
  E1->>A: fetch A at 5 s
  P->>E2: ticket B at 7 s, interval 2 starts
  E1->>A: interval 1 still fetches A at 10 s
  A-->>E2: A events land on the B badge
```

1. The badge mounts for ticket A, and interval 1 starts.
2. At 5 seconds, interval 1 fetches ticket A.
3. At 7 seconds, the user opens ticket B. A new effect starts interval 2, but interval 1 was never cleared.
4. At 10 seconds, interval 1 still fetches ticket A.
5. Its result updates the same badge, which now shows ticket B. The user sees wrong numbers.

**Approach in plain English:**
1. **Bug 1, stale closure.** The interval callback was created in the first render of this effect, where `count` was 0. It keeps that value forever, so `count + res.newEvents` is always `0 + n`. Fix: the updater form `setCount((c) => c + res.newEvents)`.
2. **Bug 2, missing cleanup.** Every `ticketId` change adds an interval and never removes the old one. After 10 ticket switches, 10 intervals poll the API. Fix: `return () => clearInterval(id)`.
3. **Bug 3, no abort.** A fetch started for ticket A can finish after the switch to B. Fix: an `AbortController` per tick; abort the previous one at each tick and in cleanup.
4. **Bonus bug 4, count carries over.** The count for ticket A stays when the badge switches to ticket B. Fix: `setCount(0)` at the start of the effect, or render `<PollingTicketBadge key={ticketId} />` in the parent so React makes a fresh component per ticket.

In simple words: read the latest value with an updater, clean up what you start, cancel what you no longer need, and reset state when the subject changes.

**Solution:**

```jsx
import { useEffect, useState } from 'react';

function PollingTicketBadge({ ticketId }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    setCount(0);                       // bug 4: new ticket starts at 0
    let controller = null;
    const id = setInterval(() => {
      controller?.abort();             // bug 3: cancel the previous tick's request
      controller = new AbortController();
      fetchTicketUpdates(ticketId, controller.signal)
        .then((res) => setCount((c) => c + res.newEvents)) // bug 1: updater form
        .catch((err) => { if (err.name !== 'AbortError') console.error(err); });
    }, 5000);
    return () => {                     // bug 2: cleanup on change and unmount
      clearInterval(id);
      controller?.abort();
    };
  }, [ticketId]);

  return <span aria-label={`${count} new events`}>{count}</span>;
}
```

**What this code does, line by line:**
1. **Line 7:** a new ticket resets the count. The alternative is a `key` in the parent, which also resets any other local state.
2. **Line 8:** one variable holds the current tick's controller for this effect run.
3. **Lines 10–11:** each tick cancels the previous request if it is still running. Slow API replies cannot stack up.
4. **Line 12:** `fetchTicketUpdates` must pass the signal to `fetch`, or abort does nothing.
5. **Line 13:** the updater form always adds to the latest count, so the stale closure is gone.
6. **Line 14:** an abort is expected and silent; real errors are logged.
7. **Lines 16–19:** the cleanup stops the interval and cancels any running request. React runs it before the next ticket's effect and on unmount.
8. **Line 22:** the label makes the number meaningful for screen readers.

**Dry run:** ticket A gets 2 events per poll, ticket B gets 1.

| Time | Event | Buggy badge | Fixed badge |
|---|---|---|---|
| 0 s | Mount, ticket A | 0, interval 1 | 0, interval 1 |
| 5 s | Poll A returns 2 | 0 + 2 = 2 | 2 |
| 7 s | Switch to ticket B | 2, intervals 1 and 2 | reset 0, interval 1 cleared |
| 10 s | Poll A (interval 1) | 0 + 2 = 2 (stale and wrong ticket) | no poll for A |
| 12 s | Poll B returns 1 | 0 + 1 = 1 | 1 |
| 17 s | Poll B returns 1 | 0 + 1 = 1 (never grows) | 2 |

Read the two right columns side by side. The buggy badge jumps between 2 and 1 and never adds up, because every callback starts from the stale 0. The fixed badge resets on switch, polls only ticket B, and grows correctly.

**Edge cases & accessibility:**
- React StrictMode in development mounts, unmounts and mounts again. The buggy version shows two intervals at once in development; the fixed version does not.
- If the tab is hidden, polling wastes data. Pause on `document.visibilityState === 'hidden'` and resume when visible.
- If the API is down, the interval keeps firing every 5 seconds. Add backoff (wait longer after each failure).
- Badge numbers change without user action, so do not put them in an assertive live region. A label is enough.

**Follow-ups & traps:**
- **"Can I fix bug 1 by adding `count` to the dependency array?"** It works, but now the effect restarts on every count change. Each restart clears and recreates the interval, so the 5-second timing resets and an extra request may fire. The updater form is cleaner.
- **"Why not use a `let mounted = true` flag instead of abort?"** A flag hides the late result but lets the request finish, wasting network. It also does not stop overlapping slow requests. Abort cancels the real work.
- **"How would you write this in production?"** Use TanStack Query with `refetchInterval: 5000`. It handles cleanup, abort, background-tab pausing and retries. Saying this shows judgement after showing you can do it by hand.
- **"Would a `useRef` holding the latest count also work?"** Yes, but it is more code and easy to get wrong. The updater form is the standard fix when the new state depends only on the old state.

> **Say it in the interview (30 sec):** "There are three bugs plus a bonus. First, the interval callback closes over the first `count`, which is 0, so I switch to the updater form. Second, there is no cleanup, so every ticket change adds another interval; I return `clearInterval`. Third, an old fetch can land after the ticket changes; I use an AbortController per tick and abort it in cleanup. The bonus: the count carries over to the new ticket, so I reset it, or use `key={ticketId}` in the parent."

## Q27. Write a `useSWR`-style hook: stale-while-revalidate with dedupe
`★★☆ Should-know` · `Asked ~45/100 (est.)` · `India: GCC · Mid-product` · `Also: EU`

**Problem:** Write `useSWR(key, fetcher)`. If data for `key` is already in a cache, return it immediately with status "revalidating", then fetch fresh data in the background. If three components mount with the same key at once, send only one request (dedupe). Refetch when the browser window gets focus again.

**What the interviewer is testing:** This tests understanding of data caching, the idea behind libraries like SWR and TanStack Query. Stale-while-revalidate means "show the old copy now, fetch a new copy in the background". They check module-level caches, sharing one promise for dedupe, event-listener cleanup, and why you cannot simply abort a shared request.

**Round plan (60–90 min):** In the first 10 minutes, a hook that fetches and returns data must work. In the middle, add the cache and the in-flight map for dedupe. Use the last 20 minutes for focus revalidation, cleanup, the status value, and the "other subscribers don't update" follow-up.

**Component tree and state shape:**

```mermaid
flowchart TD
  A["Header - useSWR user"] --> D["cache Map - key to data"]
  B["Sidebar - useSWR user"] --> D
  C["Profile - useSWR user"] --> D
  A --> E["inflight Map - key to promise"]
  B --> E
  C --> E
  E --> F["API - one request"]
```

*What to notice:* the two maps live outside React, at module level. All components share them, which is what makes dedupe possible.

**State flow:** three components mount with key `/api/user`.

```mermaid
sequenceDiagram
  participant H as Header
  participant S as Sidebar
  participant F as fetchOnce
  participant A as API
  H->>F: fetchOnce user
  F->>A: one GET api user
  S->>F: fetchOnce user
  F-->>S: same promise, no new request
  A-->>F: user data
  F-->>H: data, saved in cache
  F-->>S: same data
```

1. `Header` asks for `/api/user`; there is no request in flight, so one starts.
2. `Sidebar` asks for the same key while the first request is running.
3. `fetchOnce` returns the same promise, so no second request is sent.
4. The API replies once.
5. The data goes into the cache, and both components get it.

**Approach in plain English:**
1. Keep a module-level `cache` Map (key → last data) and an `inflight` Map (key → running promise).
2. `fetchOnce(key, fetcher)` returns the running promise if there is one. Otherwise it starts the fetch, saves the result in `cache`, and removes the promise from `inflight` when done.
3. The hook starts with `cache.get(key)`, so a second visit shows data at once.
4. In an effect, call `revalidate()`, and also call it on the window `focus` event. Remove the listener in cleanup.
5. Use an `alive` flag, not an AbortController. Many components share one promise. Aborting it for one would cancel it for all of them.
6. Derive status: no data yet means "loading", data plus a running fetch means "revalidating", otherwise "success".

In simple words: show the copy you already have, ask for a fresh one quietly, and never ask twice for the same thing at the same time.

**Solution:**

```jsx
import { useEffect, useState } from 'react';

const cache = new Map();    // key -> last data
const inflight = new Map(); // key -> running promise

function fetchOnce(key, fetcher) {
  if (!inflight.has(key)) {
    const p = fetcher(key)
      .then((data) => { cache.set(key, data); return data; })
      .finally(() => inflight.delete(key));
    inflight.set(key, p);
  }
  return inflight.get(key);
}

export function useSWR(key, fetcher) {
  const [data, setData] = useState(() => cache.get(key));
  const [error, setError] = useState(null);
  const [validating, setValidating] = useState(true);

  useEffect(() => {
    let alive = true;
    setData(cache.get(key));
    const revalidate = () => {
      setValidating(true);
      fetchOnce(key, fetcher)
        .then((d) => { if (alive) { setData(d); setError(null); } })
        .catch((e) => { if (alive) setError(e); })
        .finally(() => { if (alive) setValidating(false); });
    };
    revalidate();
    window.addEventListener('focus', revalidate);
    return () => { alive = false; window.removeEventListener('focus', revalidate); };
  }, [key, fetcher]);

  const status = error ? 'error' : data === undefined ? 'loading'
    : validating ? 'revalidating' : 'success';
  return { data, error, status };
}
```

**What this code does, line by line:**
1. **Lines 3–4:** two Maps outside the hook, shared by every component in the app.
2. **Lines 6–14:** `fetchOnce` starts a request only if none is running for that key. It saves the data to the cache, and `finally` removes the promise so the next call can fetch fresh data.
3. **Line 17:** the first render already shows cached data, with no loading spinner on a revisit.
4. **Line 23:** when the key changes, show that key's cached data at once.
5. **Lines 24–30:** `revalidate` fetches through `fetchOnce` and updates state only if this effect run is still alive.
6. **Lines 31–33:** fetch now and on every window focus; the cleanup stops updates and removes the listener.
7. **Lines 36–37:** the status is derived from data, error and the validating flag.

**Dry run:** user opens Profile, leaves, comes back, then switches browser tabs.

| Step | Event | cache, inflight | Screen |
|---|---|---|---|
| 1 | Header and Sidebar mount | empty, 1 promise | both "loading" |
| 2 | API returns user | user saved, inflight empty | both show user |
| 3 | Navigate away and back | user cached | user at once, "revalidating" |
| 4 | Fresh reply arrives | updated user | "success" |
| 5 | Switch tab and come back | focus fires, 1 promise | old user shown while refetching |

Read the cache column to see why step 3 has no spinner: the data was already there. Step 1 shows dedupe: two components, one promise. Step 5 shows focus revalidation.

**Edge cases & accessibility:**
- Pass a stable `fetcher` (defined at module level or with `useCallback`). A new function each render re-runs the effect and refetches on every render.
- The cache grows forever. Add a size limit or an expiry time for long sessions.
- If a fetch fails, the old data stays on screen with an error. Show a small "could not refresh" note, not a full error page, because the old data is still useful.
- Do not announce background refreshes to screen readers; only announce the first load or an error.

**Follow-ups & traps:**
- **"Why not AbortController here, like C3?"** Many people reach for abort by habit. But the promise is shared. If one component unmounts and aborts, the other components lose their data too. The `alive` flag only stops this component's state updates.
- **"When one component revalidates, do the others update?"** In this version, only components that called `revalidate` and awaited the shared promise update. Real libraries keep a set of subscribers per key and notify all of them when the cache changes.
- **"Add `mutate` for optimistic updates."** Write the new value into the cache, notify subscribers, send the request, and revalidate after. On failure, put the old value back.
- **"Would you write this in production?"** No. Use TanStack Query or SWR, which handle subscribers, retries, garbage collection and devtools. This exercise shows you know what they do inside.

> **Say it in the interview (30 sec):** "I keep two module-level maps: a cache of the last data per key, and the in-flight promise per key. `fetchOnce` returns the running promise if there is one, so three components mounting together send one request. The hook starts with cached data, so a revisit shows data at once, then revalidates in the background and again on window focus. I use an alive flag instead of aborting, because the promise is shared. In production I would use TanStack Query, which also notifies every subscriber."

## Q28. A micro-frontend remote fails to load — make sure the shell never shows a white screen
`★★☆ Should-know` · `Asked ~45/100 (est.)` · `India: Service · GCC` · `Also: Dubai · EU`

**Problem:** A digital-banking shell loads features like "Payments" as micro-frontends (separate apps loaded at runtime, often with Module Federation). If the Payments remote fails to load or crashes while rendering, the rest of the app must keep working. Show "Payments is temporarily unavailable" with a Retry button. Concepts are in [Next.js & Micro-frontends](../../react/02-nextjs-rsc-and-microfrontends.md).

**What the interviewer is testing:** They test error boundaries (components that catch render errors in their children and show a fallback) together with `Suspense` and `React.lazy`. They check that you know error boundaries must still be class components (or use the `react-error-boundary` package). The senior trap: `React.lazy` remembers a failed import, so a simple remount retry fails again.

**Round plan (60–90 min):** In the first 10 minutes, write the error boundary class with a fallback. In the middle, wrap a lazy remote in `Suspense` and the boundary, and add logging. Use the last 20 minutes for a retry that really reloads the remote, and what boundaries do not catch.

**Component tree and state shape:**

```mermaid
flowchart TD
  A["BankingShell - header, nav always work"] --> B["RemoteModule Payments - owns attempt"]
  B --> C["RemoteErrorBoundary - owns hasError, retryKey"]
  C --> D["Suspense - loading fallback"]
  D --> E["Lazy remote - new per attempt"]
  A --> F["RemoteModule Cards"]
  C --> G["onError - send to monitoring"]
```

*What to notice:* each remote has its own boundary, so one broken remote cannot take down the header or the other remotes.

**State flow:** the Payments remote fails, then the user retries.

```mermaid
sequenceDiagram
  participant U as User
  participant M as RemoteModule
  participant EB as ErrorBoundary
  participant L as lazy import
  L-->>EB: import rejects, network error
  EB->>EB: hasError true, log error
  EB->>U: Payments unavailable, Retry
  U->>EB: clicks Retry
  EB->>M: onRetry, attempt plus 1
  M->>L: new lazy with fresh import
  L-->>U: Payments loads
```

1. The remote's script fails to load, so the lazy import rejects.
2. The boundary catches the error, sets `hasError`, and reports it.
3. The user sees a friendly message with a Retry button; the shell still works.
4. The user clicks Retry.
5. The boundary tells `RemoteModule` to try again, which bumps `attempt`.
6. `RemoteModule` creates a new lazy component, which runs a fresh import.
7. This time the remote loads and renders.

**Approach in plain English:**
1. Write a class component with `static getDerivedStateFromError`. React calls it when a child throws during render, and it returns `{ hasError: true }`.
2. Use `componentDidCatch` to log the error with its component stack to monitoring.
3. When `hasError` is true, render a fallback with `role="alert"` and a Retry button.
4. Put `Suspense` inside the boundary. Suspense shows "Loading…" while the remote downloads. The boundary handles failure.
5. The trap: `React.lazy(loader)` caches its result, including a failure. Re-rendering the same lazy component throws the same old error. So retry must create a new lazy component. A wrapper `RemoteModule` does `useMemo(() => lazy(loader), [loader, attempt])`.
6. Keep the old `retryKey` remount too. It resets any local state inside the remote's tree.

In simple words: put a safety net around each remote, and on Retry build a fresh loader, because the old one remembers its failure.

**Solution — part 1: the error boundary**

```jsx
import React, { Fragment } from 'react';

export class RemoteErrorBoundary extends React.Component {
  state = { hasError: false, retryKey: 0 };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    this.props.onError?.(error, info);
  }

  handleRetry = () => {
    this.setState((s) => ({ hasError: false, retryKey: s.retryKey + 1 }));
    this.props.onRetry?.();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div role="alert">
          <p>{this.props.name} is temporarily unavailable.</p>
          <button type="button" onClick={this.handleRetry}>Retry</button>
        </div>
      );
    }
    return <Fragment key={this.state.retryKey}>{this.props.children}</Fragment>;
  }
}
```

**What this code does, line by line:**
1. **Line 4:** state holds the error flag and a counter used as a key for remounting.
2. **Lines 6–8:** React calls this during render when a child throws. Returning `hasError: true` switches to the fallback.
3. **Lines 10–12:** after the error, send it with the component stack to monitoring, such as Sentry or Datadog.
4. **Lines 14–17:** Retry clears the error, bumps the key, and tells the parent to create a fresh loader.
5. **Lines 20–27:** the fallback names the feature and offers Retry. `role="alert"` makes screen readers announce it.
6. **Line 28:** a new `key` makes React throw away the old child tree and mount a fresh one.

**Solution — part 2: a remote wrapper whose retry really reloads**

```jsx
import { lazy, Suspense, useMemo, useState } from 'react';

export function RemoteModule({ name, loader, onError }) {
  const [attempt, setAttempt] = useState(0);
  // React.lazy caches a failed import, so make a new lazy per attempt
  const Remote = useMemo(() => lazy(loader), [loader, attempt]);
  return (
    <RemoteErrorBoundary name={name} onError={onError}
      onRetry={() => setAttempt((a) => a + 1)}>
      <Suspense fallback={<p>Loading {name}…</p>}>
        <Remote />
      </Suspense>
    </RemoteErrorBoundary>
  );
}

// usage in the shell
// <RemoteModule name="Payments" loader={loadPayments} onError={logToMonitoring} />
// const loadPayments = () => import('payments/App');
```

**What this code does, line by line:**
1. **Line 4:** `attempt` counts retries.
2. **Line 6:** a new lazy component is created when `attempt` changes. The linter may warn that `attempt` is unused inside; it is there on purpose, as the trigger.
3. **Lines 8–9:** the boundary's Retry bumps `attempt`.
4. **Lines 10–12:** `Suspense` shows a loading message while the remote downloads. Suspense must be inside the boundary, so a failed load is caught by this boundary and not a higher one.
5. **Lines 17–18:** the loader is defined at module level, so its reference is stable.

**Dry run:**

| Step | Event | Boundary state, attempt | Screen |
|---|---|---|---|
| 1 | Shell loads, Payments CDN is down | loading, 0 | header works, "Loading Payments…" |
| 2 | Import rejects | hasError true, 0 | "Payments is temporarily unavailable" |
| 3 | Click Retry (without the wrapper) | same cached lazy | same error again |
| 4 | Click Retry (with the wrapper) | hasError false, attempt 1 | "Loading Payments…" |
| 5 | CDN is back, import succeeds | normal | Payments screen |

Read rows 3 and 4 together. Row 3 shows the trap: the boundary remounts, but `React.lazy` returns the cached failure. Row 4 shows the fix: a fresh lazy runs a fresh import.

**Edge cases & accessibility:**
- Error boundaries do not catch errors in event handlers, in `setTimeout`, or in promises. Use `try/catch` in handlers and report async errors yourself.
- Some loaders (like a Module Federation container) may cache a failed script too. Add a cache-busting query or the library's reload option if retry still fails.
- Retrying forever can hammer a down server. Limit retries or add a delay.
- Move focus to the alert only if the user was inside the failed area; otherwise just announce it.

**Follow-ups & traps:**
- **"Can I write the boundary as a function component?"** Not yet with plain React; boundaries need the class lifecycle methods *(as of Dec 2026)*. The `react-error-boundary` package gives a function-friendly `ErrorBoundary` with `resetKeys`.
- **"One boundary at the top of the app is enough, right?"** Then any remote crash replaces the whole app with one error page, which is the white screen we wanted to avoid. Put a boundary around each remote and keep one at the top as the last safety net.
- **"Why does retry with only a key change fail?"** Because `React.lazy` stores the rejected promise. The new mount calls the same lazy and gets the same failure. Create a new lazy per attempt.
- **"How do you know remotes are failing in production?"** `componentDidCatch` sends errors with the remote name and version to monitoring, with an alert on the error rate per remote.

> **Say it in the interview (30 sec):** "Each remote gets its own error boundary with Suspense inside, so a broken remote shows a small 'unavailable' card with Retry while the shell keeps working. The boundary is a class with `getDerivedStateFromError` and logs in `componentDidCatch`. The trap is that `React.lazy` caches a failed import, so a remount retries nothing. My wrapper creates a new lazy per attempt with `useMemo`. Boundaries do not catch event-handler or async errors, so I handle those with try/catch."

## Q29. Build a masked card-number input for a checkout page
`★★☆ Should-know` · `Asked ~45/100 (est.)` · `India: GCC · Mid-product (BFSI)` · `Also: Dubai`

**Problem:** Build a card number field. As the user types, it shows groups of four: `4111 1111 1111 1111`. Editing in the middle (for example, deleting the 6th digit) must not jump the cursor to the end. It checks the number with the Luhn algorithm (a checksum that catches most typos). It tells the parent only `{ digits, isValid }`.

**What the interviewer is testing:** They test formatting a controlled input without breaking the caret (the text cursor). When React sets a new formatted value, the browser moves the caret to the end. You must put it back yourself. They also test the Luhn check, isolating keystroke state so the whole checkout does not re-render, and payment security basics.

**Round plan (60–90 min):** In the first 10 minutes, the field must strip non-digits and format in groups. In the middle, add Luhn validation and the `onChange` contract with the parent. Use the last 20 minutes for caret preservation, mobile keyboard settings, and the PCI (Payment Card Industry) security discussion.

**Component tree and state shape:**

```mermaid
flowchart TD
  A["CheckoutForm - owns cardValid only"] --> B["CardNumberInput - owns digits"]
  B --> C["caretRef - where the caret should go"]
  B --> D["format - groups of 4"]
  B --> E["luhnValid - checksum"]
  B -->|"onChange digits, isValid"| A
```

*What to notice:* the field owns the digits. The checkout form only cares whether the card is valid.

**State flow:** the user types a digit in the middle.

```mermaid
sequenceDiagram
  participant U as User
  participant I as Input element
  participant C as CardNumberInput
  participant R as React
  U->>I: types 9 after the 5th digit
  I->>C: onChange with raw value and caret
  C->>C: count digits before caret, 6
  C->>C: strip, format, find new caret index 7
  C->>R: setDigits, save caret in ref
  R->>I: value becomes formatted text
  C->>I: layout effect sets caret to 7
```

1. The user types "9" in the middle of the number.
2. The input calls `onChange` with the raw text and the caret position.
3. The handler counts how many digits are before the caret: 6.
4. It strips non-digits, formats, and finds where the 6th digit sits in the new text: index 7, because one space comes before it.
5. It saves the digits in state and the caret position in a ref.
6. React writes the formatted value, which moves the browser caret to the end.
7. A layout effect puts the caret back at index 7 before the screen paints.

**Approach in plain English:**
1. Store only digits, never the formatted text. The format is derived.
2. On change, count the digits before the caret in the raw text. This count does not change when spaces are added or removed.
3. Format the new digits. Walk the formatted string until you have passed that many digits; that index is the new caret position.
4. Save the caret position in a ref, and set it with `setSelectionRange` in `useLayoutEffect`. A layout effect runs after React updates the DOM but before the browser paints, so the caret never flickers at the end.
5. Validate with Luhn: from the right, double every second digit, subtract 9 if the result is over 9, add everything, and check that the sum is divisible by 10.
6. Tell the parent only clean digits and `isValid`. Better, call the parent only when `isValid` changes, so the checkout does not re-render on every key.

In simple words: remember how many digits were before the cursor, rebuild the text, then put the cursor back after the same number of digits.

**Solution — part 1: Luhn and format**

```jsx
export function luhnValid(digits) {
  if (digits.length < 12) return false;
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let d = Number(digits[digits.length - 1 - i]);
    if (i % 2 === 1) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
  }
  return sum % 10 === 0;
}

export const formatCard = (digits) => digits.replace(/(\d{4})(?=\d)/g, '$1 ');
```

**What this code does, line by line:**
1. **Line 2:** real card numbers have at least 12 digits, so shorter input is never valid.
2. **Lines 4–5:** walk from the rightmost digit to the left.
3. **Lines 6–9:** double every second digit from the right; if it becomes two digits, subtract 9 (the same as adding its two digits).
4. **Line 12:** the number is valid when the total ends in 0.
5. **Line 15:** after every 4 digits that are followed by another digit, add a space. So there is never a trailing space.

**Solution — part 2: the input with caret control**

```jsx
import { useLayoutEffect, useRef, useState } from 'react';

export function CardNumberInput({ onValidChange }) {
  const [digits, setDigits] = useState('');
  const inputRef = useRef(null);
  const caretRef = useRef(null);
  const lastValid = useRef(false);

  useLayoutEffect(() => {
    if (caretRef.current === null) return;
    inputRef.current.setSelectionRange(caretRef.current, caretRef.current);
    caretRef.current = null;
  });

  function handleChange(e) {
    const { value, selectionStart } = e.target;
    const before = value.slice(0, selectionStart).replace(/\D/g, '').length;
    const next = value.replace(/\D/g, '').slice(0, 16);
    const shown = formatCard(next);
    let caret = 0;
    for (let seen = 0; caret < shown.length && seen < before; caret++) {
      if (/\d/.test(shown[caret])) seen++;
    }
    caretRef.current = caret;
    setDigits(next);
    const valid = luhnValid(next);
    if (valid !== lastValid.current) {
      lastValid.current = valid;
      onValidChange?.({ digits: next, isValid: valid });
    }
  }

  return (
    <input ref={inputRef} value={formatCard(digits)} onChange={handleChange}
      inputMode="numeric" autoComplete="cc-number" aria-label="Card number" />
  );
}
```

**What this code does, line by line:**
1. **Lines 4–7:** state holds only digits. Refs hold the input element, the wanted caret position, and the last validity sent to the parent.
2. **Lines 9–13:** after each render, if a caret position is waiting, put the caret there and clear the ref. No dependency array is used, so it checks after every render.
3. **Line 17:** count digits before the caret in the raw text. Spaces do not count.
4. **Line 18:** keep digits only, up to 16.
5. **Lines 19–23:** walk the new formatted text until we pass the same number of digits. The index we stop at is the new caret position.
6. **Lines 24–25:** save the caret and the digits.
7. **Lines 26–30:** tell the parent only when validity changes. The checkout re-renders twice per card, not 16 times.
8. **Lines 33–36:** `inputMode="numeric"` opens the number keypad on phones, and `autoComplete="cc-number"` lets the browser fill saved cards.

**Dry run:** Luhn on `4111111111111111`, then one mid-string edit.

| Step | Input / action | Working | Result |
|---|---|---|---|
| 1 | Luhn on 4111 1111 1111 1111 | 15 ones: 7 doubled to 2 → 14, 8 stay 1 → 8, plus the leading 4 doubled to 8 | sum 30, valid |
| 2 | Field shows `4111 1111`, caret after 5th digit | raw text and caret index 6 | before = 5 |
| 3 | User types 9 there | raw `4111 19111`, caret 7 | before = 6, digits `411119111` |
| 4 | Format and find caret | shown `4111 1911 1` | caret index 7 (after the 9) |
| 5 | Layout effect runs | `setSelectionRange(7, 7)` | caret stays after the 9 |

Read rows 2 to 5 as one keystroke. Without the caret fix, after row 4 the browser would put the caret at the end, after the last 1. The user's next key would then go to the wrong place. Row 1 shows that the test card 4111 1111 1111 1111 passes Luhn.

**Edge cases & accessibility:**
- Backspace right after a space deletes the space, not a digit, so nothing seems to happen. Detect that case and delete the digit before the space instead.
- Amex cards use 4-6-5 grouping and 15 digits. Detect the card type from the first digits (34 or 37 for Amex) and choose the format.
- Show the validity message only after blur, not on every key. "Invalid card" while the user is still typing digit 3 is unfriendly.
- Pasting "4111-1111-1111-1111" works, because all non-digits are stripped.

**Follow-ups & traps:**
- **"Should we store or log the card number?"** Never. Under PCI DSS (the card industry's security rules), your servers and logs should not touch raw card numbers. Use the payment gateway's hosted fields or iframe, like Razorpay or Stripe Elements, so the number goes straight to the gateway.
- **"Why `useLayoutEffect` and not `useEffect`?"** `useEffect` runs after the browser paints. The user would see the caret jump to the end for one frame, then come back. `useLayoutEffect` runs before paint, so there is no flicker.
- **"Why not tell the parent on every keystroke?"** If the parent saves it in state, the whole checkout form re-renders on every key. Sending only validity changes (or letting the parent keep it in a ref) keeps typing fast.
- **"Does Luhn prove the card is real?"** No. Luhn only catches typos, like one wrong digit or two swapped digits. Only the bank can say if the card exists and has money.

> **Say it in the interview (30 sec):** "I keep only digits in state and derive the formatted text. On each change I count the digits before the caret, reformat, and find the index after the same number of digits in the new text. I put the caret there in a layout effect, so it never jumps to the end. Validation is the Luhn checksum, and I tell the parent only when validity changes, so the checkout does not re-render on every key. In a real product the number goes into the gateway's hosted field, because of PCI DSS."

# Grill drills

### Grill: Typeahead under pressure
1. **"Your typeahead sends 6 requests for 'iphone'. Fix it."** I debounce the query by about 300 ms, so a request goes out only after typing pauses. Typing one key every 100 ms then sends 1 request instead of 6. I use `useDebouncedValue` or a `setTimeout` inside the effect, and the cleanup clears the timer (C4).
2. **"Now old results sometimes replace new ones."** That is a race: an old, slow request finishes last. I create an `AbortController` per request and abort it in the effect cleanup. For example, "a" takes 900 ms and "ab" takes 150 ms; with abort, "a" is cancelled at the moment "ab" starts (C3).
3. **"The parent passes the fetcher inline. What breaks?"** A new function each render is a new dependency, so the effect re-runs and refetches on every parent render. I keep the latest fetcher in a ref updated in an effect, or ask the parent for a `useCallback`. Then the effect depends only on the query (Q6).
4. **"Make it work with a keyboard and a screen reader."** Focus stays in the input, and I move a highlight with `aria-activedescendant`. The input has `role="combobox"`, `aria-expanded` and `aria-controls`, and options have `role="option"` with `aria-selected`. Arrow keys move, Enter selects, Escape closes (Q6).

### Grill: State design
1. **"Your cart stores `total` in state. Is that okay?"** No. `total` can be computed from items and coupon, so storing it lets it go stale. For example, after removing a ₹249 biryani, a stored ₹50 discount can show ₹70 for ₹120 of lassi. I compute it on every render (C2, Q25).
2. **"Two siblings need the selected row. Where does it live?"** In their lowest common parent, passed down as props. If many distant components need it, I use Context or a small store. I do not copy it into both siblings, because two copies drift apart.
3. **"Selection breaks after sorting. Why?"** The selection was stored by index. After sorting, index 5 is a different row. I store a `Set` of stable ids, so `selected.has(row.id)` is right in any order (Q22).
4. **"When do you choose `useReducer`?"** When many actions change one piece of state together, like add, remove, toggle and clear in a todo or cart. The reducer is a pure function, so I can test every rule with `node:assert` without React (Q2, Q25).

### Grill: Effects and cleanup
1. **"A polling badge shows wrong numbers. First thing you check?"** I check the effect for a missing cleanup and a stale closure. An interval that reads `count` from its first render always adds to 0. I switch to `setCount(c => c + n)` and return `clearInterval` (Q26).
2. **"In development you see every request twice. Bug?"** No, it is React StrictMode. It mounts, unmounts and mounts again to test cleanup. With abort in the cleanup, the first request shows as cancelled in the Network tab, and production sends only one (C3).
3. **"How do you stop a streaming answer when the user leaves the page?"** The `AbortController` lives in a ref, and an effect returns `stop` as its cleanup. Unmount calls `abort()`, the stream reader rejects with `AbortError`, and the code ignores that error (Q24).

# You are the interviewer

Read each candidate answer. What is wrong, and what would a strong answer add?

1. *"For the modal I render it inside the button's component and set `z-index: 9999`."*
2. *"For infinite scroll I listen to the scroll event and fetch when `scrollTop + clientHeight >= scrollHeight`."*
3. *"For the OTP input I put `maxLength={1}` on each box, so paste works automatically."*

> **Answers:** 1. A parent with `overflow: hidden` or its own stacking context can still clip it. A strong answer uses `createPortal` to `document.body`, traps focus, closes on Escape and returns focus to the opener (Q11). 2. It works, but scroll fires many times a second and can trigger double loads. A strong answer uses `IntersectionObserver` on a sentinel element, and only observes when not already loading (Q8). 3. `maxLength={1}` cuts a pasted "123456" down to "1". A strong answer reads the whole pasted value and spreads the digits across the boxes, and also supports SMS autofill with `autocomplete="one-time-code"` (Q12).

## Cheat sheet

```mermaid
flowchart LR
  A["Clarify"] --> B["Tree"]
  B --> C["State shape"]
  C --> D["Happy path"]
  D --> E["Edges - loading, error, empty, races"]
  E --> F["A11y and perf"]
  F --> G["Explain trade-offs"]
```

**10 facts:**
1. Order of the round: clarify, tree, state, happy path, edges, polish (C1).
2. Store only source values; compute totals, counts and filtered lists in render (C2).
3. State lives in the lowest common parent of its readers (C2).
4. Every fetching effect aborts its request in cleanup; ignore `AbortError` (C3).
5. `fetch` does not reject on 404 or 500; check `res.ok` (C3).
6. Debounce search about 300 ms; prefer `IntersectionObserver` over scroll events (C4, Q8).
7. `React.memo` needs stable props: `useCallback` for functions (C4).
8. Use the updater form `setX(x => …)` when the next value depends on the old one (Q1, Q26).
9. Timers: compute from a fixed end time, and always clear in cleanup (Q14).
10. Streams: `decode(value, { stream: true })`, buffer partial SSE frames, one update per chunk (Q24).

**Top 5 questions:** Q6 typeahead · Q2 todo with filters · Q5 fetch list with states · Q26 debug stale closure · Q18 nested comments.

## Revision ladder

- **Day 1:** C1, C2, C3 quick checks · Q2, Q5, Q6 (write the code from memory).
- **Day 3:** C4 · Q8, Q9, Q11, Q18, Q26 · Grill: Typeahead under pressure.
- **Day 7:** Q22, Q24, Q25 · You are the interviewer · redraw the C3 sequence and the cheat-sheet flow.
