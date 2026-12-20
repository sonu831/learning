# React & TypeScript Live UI Coding Drills

> **Tracking:** `Version: v1.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`
> **Recency & Weightage:** `Last 2–3 Years Only (2024–2026)` | `★★★` Core (`~70–92/100 loops`) · `★★☆` Frequent (`~40–65/100 loops`) · `★☆☆` Specialist (`~15–35/100 loops`)

Expect 1–2 frontend live coding rounds for Staff Full Stack / UI Lead interviews. Write these cleanly without hints, watching for **race conditions**, **memory leaks**, and **accessibility**.

---

## Drill 1: Race-Free Debounced Async Search Hook (`useAsyncSearch`) `★★★` `2024–26 · Asked ~86/100 loops`

**What interviewers check:**
- Cancelling stale in-flight requests via `AbortController` (never letting slow request #1 overwrite fast request #2).
- Cleaning up timers and abort controllers on unmount.
- Avoiding unnecessary fetches for empty/whitespace queries.

```tsx
import { useEffect, useState } from 'react';

interface SearchState<T> {
  data: T[];
  loading: boolean;
  error: string | null;
}

export function useAsyncSearch<T>(
  query: string,
  fetcher: (q: string, signal: AbortSignal) => Promise<T[]>,
  delayMs = 250
): SearchState<T> {
  const [state, setState] = useState<SearchState<T>>({
    data: [],
    loading: false,
    error: null,
  });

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
        setState({
          data: [],
          loading: false,
          error: err instanceof Error ? err.message : 'Request failed',
        });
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
- Wrap with `useRef` (`fetcherRef.current = fetcher`) or require `useCallback`, otherwise every parent render re-triggers the `useEffect`!

---

## Drill 2: Streaming AI Chat Hook (`useStreamingChat` over SSE) `★★★` `2024–26 · Asked ~72/100 loops`

**What interviewers check:**
- Using `fetch` + `response.body.getReader()` + `TextDecoder({ stream: true })` (handles split multi-byte UTF-8 characters across chunks!).
- Handling partial SSE frames across TCP chunks.
- Aborting stream cleanly when user clicks Stop or component unmounts.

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

---

## Drill 3: Resilient Micro-Frontend Remote Boundary (`RemoteErrorBoundary`) `★★★` `2024–26 · Asked ~74/100 loops`

**What interviewers check:**
- A failing Module Federation remote must NEVER white-screen the host banking shell.
- Combine React `ErrorBoundary` + `Suspense` + retry key reset (`retryCount`).

```tsx
import React from 'react';

interface Props {
  name: string;
  onError?: (err: Error, info: React.ErrorInfo) => void;
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  retryKey: number;
}

export class RemoteErrorBoundary extends React.Component<Props, State> {
  state: State = { hasError: false, retryKey: 0 };

  static getDerivedStateFromError(): Partial<State> {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    this.props.onError?.(error, info);
  }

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
    return <React.Fragment key={this.state.retryKey}>{this.props.children}</React.Fragment>;
  }
}
```

---

## Drill 4: Accessible Combobox / Autocomplete Checklist (Must Verbalize) `★★★` `2024–26 · Asked ~75/100 loops`
- Keyboard navigation: `ArrowDown`, `ArrowUp`, `Enter`, `Escape`.
- ARIA attributes: `role="combobox"`, `aria-expanded`, `aria-controls`, `aria-activedescendant`, `role="listbox"`, `role="option"`, `aria-selected`.
- Focus management: Keep focus in `<input>` while moving active visual highlight via `aria-activedescendant`.

---

## Drill 5: Nested Comments Tree (India Frontend Machine Coding Classic) `★★☆` `2024–26 · Asked ~56/100 loops`

**What interviewers check:**
- Normalized `Map`/`Record<id, CommentNode>` state vs deeply nested recursive mutation (Staff engineers normalize by `id` or use pure immutable recursion).
- Lazy collapse/expand + reply box isolation without re-rendering unrelated subtrees.

```tsx
interface CommentNode {
  id: string;
  author: string;
  text: string;
  replies: CommentNode[];
}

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

---

## Drill 6: File Explorer Tree with Search & Rename (Flipkart / Atlassian Frontend) `★★☆` `2024–26 · Asked ~54/100 loops`

**Key Design Decisions to Verbalize:**
1. Store tree as normalized `nodesById` (`{ id, name, type: 'file'|'folder', parentId, childrenIds[] }`) for `O(1)` rename/delete/move instead of deep tree scans.
2. When filtering by search query, automatically expand ancestor folders of matched children.
3. Prevent duplicate sibling names and cycle moves (`cannot move folder into its own descendant`).

---

## Drill 7: Custom `useSWR` Hook (Stale-While-Revalidate + Request Deduplication) `★★★` `2024–26 · Asked ~76/100 loops`

**What interviewers check:**
- Return cached stale data immediately (`status: 'revalidating'`), fetch fresh data in background, dedupe concurrent mounts requesting the same `key`, and revalidate on `window` focus.

---

## Drill 8: Configurable Virtualized Data Grid (Swiggy / Flipkart / Atlassian 2026) `★★★` `2024–26 · Asked ~80/100 loops`

**Requirements:** 100K rows, server-side sorting, multi-column filtering, persistent row selection across pages, zero scroll jank.
**Key Design Decisions:**
- Render only visible window (`startIdx..endIdx` + overscan) using container `scrollTop` + fixed or measured row height (`@tanstack/react-virtual` in prod, clean slice math in interview).
- Keep selected IDs in a `Set<string>` by stable row ID (not array index!) so sorting/filtering never corrupts selection.
- Combine filter + sort state into URL query params (`useSearchParams`) and cancel stale page fetches via `AbortController`.

---

## Drill 9: Masked Fintech Card / Account Input (Razorpay / Alkami Digital Banking) `★★★` `2024–26 · Asked ~72/100 loops`

**Requirements:** Auto-format `XXXX XXXX XXXX XXXX` without cursor jumping on mid-string edits, Luhn check, localized state so keystrokes never re-render parent checkout form.
**Key Traps:**
- Isolate input state inside the controlled field component; notify parent only with sanitized raw digits + `isValid` boolean.
- Preserve caret position (`selectionStart`) when spaces are inserted/removed so editing the 4th digit doesn't jump the cursor to the end.

---

## Drill 10: Debugging Stale Closure & Cache Mutation (Atlassian 2026) `★★★` `2024–26 · Asked ~82/100 loops`

**Spot the 3 bugs in this classic interview snippet:**
```tsx
function PollingTicketBadge({ ticketId }: { ticketId: string }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      fetchTicketUpdates(ticketId).then((res) => {
        setCount(count + res.newEvents); // BUG 1: stale `count` closure (always 0!)
      });
    }, 5000);
    // BUG 2: missing cleanup `return () => clearInterval(id)` -> leak & duplicate timers!
    // BUG 3: missing `AbortController` if `ticketId` changes before fetch resolves!
  }, [ticketId]);

  return <span>{count}</span>;
}
```
**Fix:** Use functional update `setCount((c) => c + res.newEvents)`, cancel in-flight fetch with `AbortController`, and return `() => { clearInterval(id); controller.abort(); }`.
