# System Design 04 — Real-Time Text & Voice Translation (TELUS Style)

> **Tracking:** `Version: v3.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`

`★★☆ Should-know` · `Asked ~44/100 (est.)` · `India: Service · GCC · AI-consult` · `Also: EU · US`

**The prompt (as asked):** *"Design a translation platform for 70+ languages — a web app,
a Chrome extension and CRM plugins for support agents, plus live voice translation."*

> **Real interview moment:** Because this is on my resume, panels skip the basics and ask:
> "What was your voice latency budget, and where did the time go?" Have the split ready —
> ASR final text, then MT, then first TTS audio — and say which part you optimised first.

## Picture it

A Tamil-speaking patient walks into a Delhi hospital. An interpreter sits between patient
and doctor, listening and speaking in turns. Our system is that interpreter — for chat
tickets (text) and for live calls (voice), in 70+ languages, without making anyone wait.

> **Fun fact:** An `AudioWorklet` processes sound in blocks of just 128 sample frames —
> under 3 ms of audio at 48 kHz. That is why it must never wait on the main thread.

## Requirements

**Functional:**

- Text: translate in the web app (Next.js), Chrome extension (MV3), Zendesk/Helpshift.
- Keep brand terms unchanged via per-tenant glossaries.
- Voice: speech in → text (ASR) → translate (MT) → speech out (TTS), with live captions.

**Non-functional:**

- Text p95 < 250 ms; voice 800 ms–1.2 s after the speaker pauses.
- PII (personal data) masked before calling external providers; per-tenant usage tracking.

## Back-of-envelope (interview assumptions)

| Item | Assumption | Result |
| --- | --- | --- |
| Text requests | 5M/day, peak 5x | ~60 req/s avg, ~300 peak |
| Cache hits | Greetings, macros repeat a lot | 30–50% fewer provider calls |
| Voice calls | 2,000 concurrent, 32–64 kbps Opus or PCM per leg | up to ~128 Mbps audio |

## Architecture

```mermaid
flowchart TD
  WEB["Next.js Web App"] --> API["Node.js REST API (auth, glossary)"]
  EXT["Chrome Extension (MV3)"] --> API
  CRM["Zendesk and Helpshift Plugins"] --> API
  API --> CACHE[("Redis translation cache")]
  API --> ROUTER["MT Router (provider by language pair)"]
  VOICE["Voice Client (AudioWorklet)"] --> WS["WebSocket Gateway (sticky, Redis Pub/Sub)"]
  WS --> ASR["Streaming ASR plus VAD"]
  ASR --> ROUTER
  ROUTER --> TTS["Streaming TTS"]
  TTS --> WS
  API --> DD["Datadog metrics"]
```

## Request flow (voice)

```mermaid
sequenceDiagram
  participant C as Voice Client
  participant W as WS Gateway
  participant A as ASR
  participant M as MT Router
  participant T as TTS
  C->>W: Binary audio frames, 20 ms each
  W->>A: Stream frames
  A-->>C: Partial caption, is_final false
  A->>M: Final sentence after pause (VAD)
  M->>T: Translated text
  T-->>W: Audio chunks
  W-->>C: Play queued chunks, stop on barge-in
```

## Deep dive 1 — Text path: cache, batch, route

- Cache key = hash of `(normalised text, source, target, glossary version)` in Redis;
  a hit returns in < 5 ms.
  Bump glossary version → old entries stop matching, no mass delete needed.
- **Singleflight:** if the same text is already being translated, wait for that result.
- The extension **batches** a 40-message chat into 1–2 calls, cancelled on navigation.
- Route by language pair: fast NMT (neural machine translation) for common pairs, LLM for
  nuanced or rare pairs. Circuit breaker with fallback (DeepL, Google, AWS Translate, LLM).

## Deep dive 2 — Chrome extension inside a CRM

- Render UI inside a **Shadow DOM** so the CRM's CSS and ours never clash.
- Watch new chat messages with a debounced `MutationObserver`; mark translated nodes
  (`WeakSet` or data attribute) so our own inserts do not trigger an infinite loop.
- Keep tokens in the MV3 service worker, not in content scripts; check `postMessage` origin.

## Deep dive 3 — Voice: streaming end to end

- `AudioWorklet` captures audio off the main thread — no glitches while React re-renders.
  The old `ScriptProcessorNode` ran on the main thread and is deprecated.
- VAD (voice activity detection) finds pauses; translate on sentence end, not every word.
- Show partial captions instantly; speak only final text so audio stays natural.
- **Backpressure:** watch `ws.bufferedAmount`; drop stale partials if a client lags.

## Failure modes and fixes

| What breaks | Effect | Fix |
| --- | --- | --- |
| Provider throttles | Errors, slow replies | Per-tenant token bucket, fallback provider |
| WebSocket drops mid-call | Lost audio | Reconnect with session id + last seq id (Redis) |
| Observer loop in extension | Page freezes | Mark own nodes, skip them |
| Glossary change | Stale cached text | Glossary version inside cache key |

## Say it in 2 minutes

> "At TELUS we built a Next.js and Node.js translation platform for 70+ languages, used
> from a web app, an MV3 Chrome extension and Zendesk and Helpshift plugins, plus a voice app.
> On the text path, a Node.js API applies tenant glossaries, checks a Redis cache keyed by
> text, languages and glossary version, and routes to the best provider per language pair
> with a fallback. The extension batches messages and uses Shadow DOM for isolation.
>
> Voice is a streaming pipeline over WebSocket: AudioWorklet capture, streaming ASR with
> voice activity detection, translation on sentence boundaries, then streaming TTS. Partial
> captions show instantly. I'd watch per-language latency and errors in Datadog."

## Follow-up traps (the grill, easy to hard)

- **Basic:** *"Why WebSocket and not SSE for voice?"* → Audio goes both ways, in binary;
  SSE is one-way text.
- **Why:** *"Your `MutationObserver` inserts a translated node — infinite loop?"* → Mark
  our nodes (`WeakSet` or data attribute) and skip them, or pause the observer while writing.
- **Why:** *"Why not translate every partial transcript?"* → Costly and the output keeps
  changing; translate on sentence end, caption the partials.
- **Scale:** *"A client's network stalls — Node.js memory grows?"* → Watch
  `ws.bufferedAmount`; above a limit, pause TTS reads and drop stale partial frames.
- **Failure:** *"Main MT provider throttles mid-shift?"* → Per-tenant token bucket, breaker
  trips, router sends that language pair to the fallback provider.
- **Measure:** *"What would you track?"* → Cache hit rate, p95 per language pair, ASR word
  error rate (WER), WebSocket drop rate — all in Datadog.
