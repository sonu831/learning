# React & TypeScript Live UI Coding Drills

> **Tracking:** `Version: v2.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`

Expect one 60–90 minute machine-coding round in most Indian full-stack / UI-lead loops (mid-product and GCC especially). Concepts behind each drill: Ch. *React Core* and Ch. *Frontend Architecture*.

## How to approach a machine-coding round

```mermaid
flowchart TD
  A["Clarify needs and data (5 min)"] --> B["Plan: tree, state owner (5 min)"]
  B --> C["Happy path working end to end first"]
  C --> D["Edge cases: empty, loading, error, races, cleanup"]
  D --> E["Accessibility and small perf wins"]
  E --> F["Walk through trade-offs and next steps (5 min)"]
```

Think out loud the whole time. A working, plain-looking app beats a beautiful half-app. Name what you are skipping ("I would add tests with RTL here").

> **Fun fact:** `AbortController` — the hero of most drills here — was added to browsers around 2017–2018 to cancel `fetch`, and Node.js made it a global in v15 (2020), so the same cancel code now runs on both sides.

> **Real interview moment:** Candidates commonly report nested comments, autocomplete search and a file explorer as the usual machine-coding asks. The follow-up is almost always "now the API is slow" or "now there are 10,000 items".

## Drill 1: Debounced async search hook (`useAsyncSearch`)
`★★★ Must-know` · `Asked ~80/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU`

**What the interviewer checks:**
- Cancelling stale in-flight requests via `AbortController` (never letting slow request #1 overwrite fast request #2).
- Cleaning up timers and abort controllers on unmount.
- Avoiding unnecessary fetches for empty/whitespace queries.

> **Say it:** "I debounce inside the effect with a `setTimeout`, and create an `AbortController` for each query. The cleanup clears the timer and aborts the old request, so a slow request for 'a' can never overwrite the result for 'ab'. Empty queries skip the fetch, and I ignore `AbortError` in the catch."

```tsx
import { useEffect, useState } from 'react';

interface SearchState<T> { data: T[]; loading: boolean; error: string | null }

export function useAsyncSearch<T>(
  query: string,
  fetcher: (q: string, signal: AbortSignal) => Promise<T[]>,
  delayMs = 250
): SearchState<T> {
  const empty: SearchState<T> = { data: [], loading: false, error: null };
  const [state, setState] = useState<SearchState<T>>(empty);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setState({ data: [], loading: false, error: null });
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setState((prev) => ({ ...prev, loading: true, error: null }));
      try {
        const data = await fetcher(trimmed, controller.signal);
        if (!controller.signal.aborted) {
          setState({ data, loading: false, error: null });
        }
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
        const error = err instanceof Error ? err.message : 'Request failed';
        setState({ data: [], loading: false, error });
      }
    }, delayMs);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, fetcher, delayMs]);

  return state;
}
```
**Follow-up Trap:** *"What if `fetcher` is passed inline `((q, sig) => ...)` by the parent?"*
- Wrap with `useRef` (`fetcherRef.current = fetcher`) or require `useCallback`; otherwise every parent render re-triggers the effect.

## Drill 2: Streaming AI chat hook (`useStreamingChat` over SSE)
`★★★ Must-know` · `Asked ~50/100 (est.)` · `India: GCC · AI-consult · Mid-product` · `Also: Dubai · EU · US`

**What the interviewer checks:**
- `fetch` + `response.body.getReader()` + `decode(value, { stream: true })` (keeps multi-byte UTF-8 characters intact across chunks).
- Partial SSE frames across TCP chunks.
- Clean abort on Stop or unmount.

> **Say it:** "I use `fetch` with a stream reader, not `EventSource`, because chat needs POST and auth headers. I keep a text buffer, split on blank lines and keep the last partial frame for the next chunk. Stop and unmount both abort the controller, and `AbortError` is not shown as an error."

```tsx
import { useCallback, useEffect, useRef, useState } from 'react';

export function useStreamingChat(endpoint: string) {
  const [answer, setAnswer] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const stop = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setStreaming(false);
  }, []);

  const sendPrompt = useCallback(
    async (prompt: string) => {
      stop();
      const controller = new AbortController();
      abortRef.current = controller;
      setAnswer('');
      setError(null);
      setStreaming(true);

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

          const frames = buffer.split('\n\n');
          buffer = frames.pop() ?? '';
          for (const frame of frames) {
            const line = frame.split('\n').find((l) => l.startsWith('data:'));
            if (!line) continue;
            const payload = line.slice(5).trimStart();
            if (payload === '[DONE]') break;
            const { token } = JSON.parse(payload) as { token: string };
            setAnswer((prev) => prev + token);
          }
        }
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setError(err instanceof Error ? err.message : 'Stream error');
        }
      } finally {
        setStreaming(false);
      }
    },
    [endpoint, stop]
  );

  useEffect(() => stop, [stop]);

  return { answer, streaming, error, sendPrompt, stop };
}
```

## Drill 3: Micro-frontend remote error boundary (`RemoteErrorBoundary`)
`★★☆ Should-know` · `Asked ~45/100 (est.)` · `India: Service · GCC` · `Also: Dubai · EU`

**What the interviewer checks:**
- A failing Module Federation remote must never white-screen the host banking shell.
- Combine React `ErrorBoundary` + `Suspense` + retry key reset (`retryCount`).

```tsx
import React from 'react';

interface Props {
  name: string;
  onError?: (err: Error, info: React.ErrorInfo) => void;
  children: React.ReactNode;
}

interface State { hasError: boolean; retryKey: number }

export class RemoteErrorBoundary extends React.Component<Props, State> {
  state: State = { hasError: false, retryKey: 0 };

  static getDerivedStateFromError(): Partial<State> { return { hasError: true }; }

  componentDidCatch(e: Error, info: React.ErrorInfo) { this.props.onError?.(e, info); }

  handleRetry = () => {
    this.setState((s) => ({ hasError: false, retryKey: s.retryKey + 1 }));
  };

  render() {
    if (this.state.hasError) {
      return (
        <div role="alert">
          <p>{this.props.name} is temporarily unavailable.</p>
          <button type="button" onClick={this.handleRetry}>
            Retry module
          </button>
        </div>
      );
    }
    return (
      <React.Fragment key={this.state.retryKey}>{this.props.children}</React.Fragment>
    );
  }
}
```

## Drill 4: Accessible combobox / autocomplete (say this checklist)
`★★☆ Should-know` · `Asked ~50/100 (est.)` · `India: GCC · Mid-product` · `Also: EU · US`

**What the interviewer checks:** that the dropdown works with keyboard only and a screen reader announces the active option — not just mouse clicks.

- Keyboard navigation: `ArrowDown`, `ArrowUp`, `Enter`, `Escape`.
- ARIA attributes: `role="combobox"`, `aria-expanded`, `aria-controls`, `aria-activedescendant`, `role="listbox"`, `role="option"`, `aria-selected`.
- Focus management: Keep focus in `<input>` while moving active visual highlight via `aria-activedescendant`.

## Drill 5: Nested comments tree (Indian machine-coding classic)
`★★★ Must-know` · `Asked ~60/100 (est.)` · `India: Service · Mid-product` · `Also: Dubai`

**What the interviewer checks:**
- Normalized `Record<id, CommentNode>` state, or pure immutable recursion — never mutating the nested tree.
- Collapse/expand and reply-box state kept local, so unrelated subtrees do not re-render.

> **Say it:** "I render the tree with a recursive `Comment` component. For state I either normalise by id — `byId` plus `childIds` — which makes add and delete O(1), or I use pure immutable recursion like below. Collapse and the reply box are local state in each node, so typing a reply does not re-render the whole thread."

```tsx
interface CommentNode { id: string; author: string; text: string; replies: CommentNode[] }

export function addReplyImmutable(
  nodes: CommentNode[],
  parentId: string,
  reply: CommentNode
): CommentNode[] {
  return nodes.map((node) => {
    if (node.id === parentId) {
      return { ...node, replies: [...node.replies, reply] };
    }
    if (node.replies.length === 0) return node;
    return { ...node, replies: addReplyImmutable(node.replies, parentId, reply) };
  });
}
```

## Drill 6: File explorer tree with search and rename
`★★☆ Should-know` · `Asked ~50/100 (est.)` · `India: Mid-product · GCC` · `Also: EU`

**What the interviewer checks:** recursion done cleanly, state that makes rename/move cheap, and edge cases (duplicate names, moving a folder into itself).

**Key design decisions to say out loud:**
1. Store tree as normalized `nodesById` (`{ id, name, type: 'file'|'folder', parentId, childrenIds[] }`) for `O(1)` rename/delete/move instead of deep tree scans.
2. When filtering by search query, automatically expand ancestor folders of matched children.
3. Prevent duplicate sibling names and cycle moves (`cannot move folder into its own descendant`).

## Drill 7: Custom `useSWR` hook (stale-while-revalidate + dedupe)
`★★☆ Should-know` · `Asked ~45/100 (est.)` · `India: GCC · Mid-product` · `Also: EU`

**What the interviewer checks:**
- Return cached stale data immediately (`status: 'revalidating'`), fetch fresh data in background, dedupe concurrent mounts requesting the same `key`, and revalidate on `window` focus.

## Drill 8: Virtualized data grid (100K rows)
`★★★ Must-know` · `Asked ~55/100 (est.)` · `India: GCC · Mid-product` · `Also: EU · US`

**What the interviewer checks:** you never render all rows, selection survives sort/filter, and stale page fetches are cancelled.

**Requirements:** 100K rows, server-side sort and multi-column filter, selection kept across pages, no scroll jank.

> **Say it:** "I render only the visible window plus a small overscan, computed from `scrollTop` and row height. Sorting and filtering happen on the server, with the state in the URL and stale page fetches aborted. Selection is a `Set` of stable row ids, so it survives any sort or filter."

**Key design decisions:**
- Render only visible window (`startIdx..endIdx` + overscan) using container `scrollTop` + fixed or measured row height (`@tanstack/react-virtual` in prod, clean slice math in interview).
- Keep selected IDs in a `Set<string>` by stable row ID (not array index!) so sorting/filtering never corrupts selection.
- Combine filter + sort state into URL query params (`useSearchParams`) and cancel stale page fetches via `AbortController`.

## Drill 9: Masked card / account number input (fintech)
`★★☆ Should-know` · `Asked ~45/100 (est.)` · `India: GCC · Mid-product (BFSI)` · `Also: Dubai`

**What the interviewer checks:** formatting without cursor jumps, Luhn validation, and keystrokes not re-rendering the whole checkout form.

**Requirements:** auto-format `XXXX XXXX XXXX XXXX`, even for mid-string edits.

**Key traps:**
- Isolate input state inside the controlled field component; notify parent only with sanitized raw digits + `isValid` boolean.
- Preserve caret position (`selectionStart`) when spaces are inserted/removed so editing the 4th digit doesn't jump the cursor to the end.

## Drill 10: Debug a stale closure + leaking interval
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU · US`

**What the interviewer checks:** you spot all three bugs quickly and explain *why* each happens, not just the fix.

> **Say it:** "First, the interval callback closes over the first `count`, so it is always 0 — I switch to a functional update. Second, there is no cleanup, so every `ticketId` change adds another interval — I return `clearInterval`. Third, an old fetch can land after the ticket changes, so I abort it in the same cleanup."

**Spot the 3 bugs in this classic interview snippet:**
```tsx
function PollingTicketBadge({ ticketId }: { ticketId: string }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      fetchTicketUpdates(ticketId).then((res) => {
        setCount(count + res.newEvents); // BUG 1: stale `count` closure (always 0)
      });
    }, 5000);
    // BUG 2: no cleanup `return () => clearInterval(id)` -> leak, duplicate timers
    // BUG 3: no AbortController if `ticketId` changes before fetch resolves
  }, [ticketId]);

  return <span>{count}</span>;
}
```
**Fix:** Use functional update `setCount((c) => c + res.newEvents)`, cancel in-flight fetch with `AbortController`, and return `() => { clearInterval(id); controller.abort(); }`.
