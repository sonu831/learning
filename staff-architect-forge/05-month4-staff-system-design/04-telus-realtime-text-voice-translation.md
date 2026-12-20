# System Design 04 — Real-Time 70+ Language Text & Voice Translation Pipeline (TELUS Style) `★★☆` `2024–26 · Asked ~44/100 loops`

> **Tracking:** `Version: v1.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`
> **Recency & Weightage:** `Last 2–3 Years Only (2024–2026)` | `★★★` Core (`~70–92/100 loops`) · `★★☆` Frequent (`~40–65/100 loops`) · `★☆☆` Specialist (`~15–35/100 loops`)

> **Interview Framing (45 min):** "Design an enterprise multilingual translation platform supporting 70+ languages across a Next.js web app, a Chrome Extension + Zendesk/Helpshift CRM plugins, and a real-time Voice Translation application."

---

## 1. Requirements & Back-of-the-Envelope Math

### Functional Requirements
- **Text Translation:** Web portal + browser extension + Zendesk/Helpshift ticket & live-chat translation across 70+ languages with glossary/brand-term preservation.
- **Voice Translation:** Bidirectional low-latency speech-to-speech (`Audio -> ASR -> MT -> TTS -> Audio`) with partial live captions.
- **Enterprise Needs:** PII handling, tenant glossaries, multi-provider routing, Datadog SLA monitoring.

### Non-Functional Targets & Scale Math
- **Text Scale:** 5M translations/day (~60 QPS avg, ~300 QPS peak); **p95 latency < 250ms**.
- **Voice Scale:** 2,000 concurrent voice calls; audio stream ~32–64 kbps Opus/PCM per leg.
  - Voice end-to-end latency budget: **< 800ms–1.2s** after utterance pause.

---

## 2. High-Level Architecture

```mermaid
flowchart LR
  subgraph Clients
    Web["Next.js Web App"]
    Ext["Chrome Ext (MV3 + Shadow DOM)"]
    CRM["Zendesk / Helpshift Plugin"]
    VoiceUI["React Voice Client (AudioWorklet)"]
  end

  Web & Ext & CRM --> APIGW["Node.js REST Gateway (Auth, Glossary, Rate Limit)"]
  APIGW --> RCache["Redis Translation Cache (hash: text+src+tgt+glossary_v)"]
  APIGW --> MTRouter["MT / LLM Provider Router"]

  VoiceUI <-->|Binary WS + Backpressure| WSGW["Stateful WS Gateway (Sticky / Redis PubSub)"]
  WSGW --> VAD["VAD + Streaming ASR"] --> MTRouter --> TTS["Streaming TTS"] --> WSGW
```

---

## 3. Staff-Level Deep Dives & Tradeoffs

### A. Text Path: Caching, Batching & Glossary Injection
- **Cache Hit Ratio Boost:** Support agents repeatedly translate standard greetings, macros, and error strings. Hash `(normalized_text, src_lang, tgt_lang, glossary_version)` in **Redis** -> instant < 5ms cache hits cut MT cost by 30–50%.
- **Singleflight / Stampede Protection:** Deduplicate concurrent identical text translations in flight.
- **Batching:** Chrome Extension translating a 40-message chat thread should coalesce/batch nodes into 1–2 API calls (with `AbortController` on navigation) instead of firing 40 HTTP requests.
- **Routing by Language Pair & SLA:** Use specialized NMT models (fast/cheap) for high-resource pairs with strict glossaries; fallback/escalate nuance-heavy or low-resource pairs to LLM/specialized engines.

### B. Chrome Extension (MV3) & CRM Plugin Architecture
- **Shadow DOM Isolation:** Render injected translation badges/popovers inside an isolated Shadow DOM root so Zendesk/host page CSS never breaks extension UI (and extension styles never leak out).
- **Dynamic SPA Observation:** Use debounced `MutationObserver` on chat message containers + WeakSet of already-translated DOM nodes to avoid infinite mutation loops!
- **Security:** Keep API keys/tokens off content scripts; proxy authenticated requests through the MV3 Service Worker (`background.js`) and enforce strict origin checks on `postMessage` inside Zendesk/Helpshift iframes.

### C. Real-Time Voice Pipeline (AudioWorklet + Streaming)
- **Why `AudioWorklet` over `ScriptProcessorNode`:** Runs off the main UI thread on a dedicated audio rendering thread—prevents UI jank and audio glitches while React renders live transcripts.
- **End-to-End Streaming Pipeline:**
  1. Capture 16kHz PCM / Opus frames in `AudioWorklet` -> stream binary frames over WebSocket.
  2. Server applies **VAD (Voice Activity Detection)** + streaming ASR -> emits interim partial transcripts (`is_final: false`) for instant UI feedback, and triggers MT + streaming TTS on clause/utterance boundaries (`is_final: true`) to keep audio natural without thrashing.
  3. Client schedules incoming TTS audio chunks sequentially via `AudioContext` (`AudioBufferSourceNode` queue) and cancels queued playback cleanly on user barge-in.

---

## 4. Failure Modes & Observability
- **Provider Throttling / Outage:** Token-bucket rate limiter per tenant + multi-provider circuit breaker (DeepL / Google Translate / AWS Translate / LLM fallback).
- **WebSocket Disconnection Mid-Call:** Exponential reconnect with session resume token (`session_id` + last `seq_id`) stored in Redis.
- **Observability:** Track cache hit rate, per-language-pair p95 latency, ASR WER / translation error alerts, and WebSocket drop rates in Datadog.

---

## 5. Bar-Raiser Follow-Up Traps
1. *"In your Chrome extension, if `MutationObserver` inserts a translated `<div class='translated'>` inside the chat DOM, doesn't that trigger `MutationObserver` again in an infinite loop?"*
   - **Fix:** Tag injected nodes with a marker attribute / `WeakSet`, filter mutations ignoring self-owned Shadow DOM/marked nodes, and disconnect/reconnect or skip when mutating.
2. *"How do you prevent WebSocket audio buffers from causing OOM in Node.js if a client's downstream connection stalls?"*
   - **Fix:** Monitor `ws.bufferedAmount` on the server; apply backpressure by pausing upstream TTS stream reads or dropping stale non-final frames when buffer exceeds a threshold.
