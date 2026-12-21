# AI Foundations in Plain English — LLMs, Tokens, Embeddings, Prompting

> **Tracking:** `Version: v2.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`

**Why this chapter matters:** Almost every AI round in India (service, GCC, mid-product, AI consultancy) opens with 3–5 basics before RAG or agents. If the basics wobble, the interviewer stops trusting your agent stories. Dubai, EU and US loops ask the same basics, only faster.

**Read first (must-know):** C1, C2, C3, C5, C6, C7, C8, C9, C10 · Q1, Q2, Q3, Q5, Q6, Q7, Q8, Q10, Q11, Q12, Q13, Q15 · **Skip if short on time:** C4, Q4, Q14

**Chapter names used in links:** *RAG* = `01-applied-ai-rag-multi-agent.md` · *Agents* = `05-ai-agents-fundamentals-and-design.md` · *LLMOps* = `06-llmops-evals-observability-security.md`

**The big picture — one LLM call in a Node app (each box = one concept below):**

```mermaid
flowchart LR
  U["User request"] --> P["Prompt template: system, few-shot (C6)"]
  E["Embeddings + vector DB: find context (C3)"] --> P
  P --> W["Context window: token budget (C2)"]
  W --> M["Model picked per route (C8)"]
  M --> S["Sampler: temperature, top-p (C1)"]
  S --> T["Tool call or JSON output (C7)"]
  T --> V["Validate: Zod, citations (C5)"]
  V --> R["Stream to UI over SSE (C10)"]
```

---

# Part A — Concepts in plain English

## C1. What an LLM is — a next-token predictor
> **Think first:** Your ADEPT triage bot gives a slightly different root cause for the same log each run. Broken, or normal?

- **What it is:** A Large Language Model (LLM) is a huge neural network trained for one job: given some text, predict the next small piece of text (a *token*, C2). Repeat that step and you get sentences, code or JSON.
- **Why we need to know it:** Fluent answers, made-up facts, randomness and per-token billing all come from this one fact — it is a "probability machine", not a "database of facts".
- **Picture it:** The WhatsApp keyboard suggesting your next word — but it has read most of the public internet, so it can continue a full RBI circular or a Node.js function.

```mermaid
flowchart LR
  P["Prompt tokens"] --> M["LLM (transformer)"] --> D["Probability for each next token"]
  D --> S["Sampler picks one, appends, repeats"] --> M
```

**How it works:**
- **Pre-training:** the model reads trillions of tokens and learns to guess the next one. Language, facts and coding skill come from here — and so does the *knowledge cutoff* (it knows nothing after its training date).
- **Post-training:** instruction tuning (SFT) and preference tuning (RLHF/DPO, C9) turn the raw predictor into an assistant that follows a system prompt.
- **Sampling:** each step gives a probability for every token. **Temperature** sharpens it (0 → almost always the top token) or flattens it (1+ → more variety). **Top-p** samples only among the top tokens whose probabilities add up to p (say 0.9). Tune one knob, not both.
- *(As of Dec 2026)* many reasoning models fix or reject these knobs — the newest Claude models reject `temperature`/`top_p` and offer an `effort` setting. Even at temperature 0, outputs can differ slightly (GPU batching, floating-point order).

* **Example:** "UPI payment failed with error" → next-token list: `code` 0.41, `U30` 0.12, `message` 0.09 … Temperature 0 picks `code` every time; top-p 0.9 samples among the tokens covering 90%.
* **Real use case:** A bank's complaint classifier runs at temperature 0 so the same complaint lands in the same bucket; the marketing email drafter runs at ~0.7.
* **From my projects:** In ADEPT (multi-agent + RAG log triage) the model predicts tokens from log context — so its output is grounded and validated, never trusted blindly.

> **Quick check:**
> 1. What one job is an LLM trained for?
> 2. True or false: temperature 0 always gives exactly the same output — why?
> 3. A bank complaint classifier must be consistent. Which temperature?

> **Answers:** 1. Predict the next token. 2. False — GPU batching and floating-point order still cause small drift. 3. 0 (or near 0).

## C2. Tokens and the context window
> **Think first:** The Hindi version of your support bot costs more than the English one for the same answers. Why?

- **What it is:** A *token* is the unit the model reads and bills — a word, part of a word, or punctuation. The *context window* is the maximum tokens (prompt + output) one call can hold.
- **Why we need it:** Cost, latency and hard limits are counted in tokens, not characters. Overflow the window and the call fails or old text must be dropped.
- **Picture it:** A railway reservation chart with fixed berths. System prompt, chat history, RAG chunks and the answer all need a berth. No berth, no seat.

```mermaid
flowchart LR
  T["Text: payment declined"] --> K["Tokenizer (BPE)"] --> I["Token IDs"]
  I --> W["Window: system + history + docs + answer"]
```

**How it works:**
- Tokenizers use **BPE** (Byte-Pair Encoding): common chunks become one token, rare words split into pieces. Rough English rule: ~4 characters ≈ 1 token, ~100 tokens ≈ 75 words. Indic scripts (Hindi, Tamil) need **more tokens per word**, so the same answer costs more. Measure with the real tokenizer: `js-tiktoken` (OpenAI), `client.messages.countTokens()` (Claude).
- You pay for **input + output**. Output tokens cost several times more and are slower — generated one by one.
- *(As of Dec 2026)* frontier windows are ~200K to 1M tokens. Big window ≠ good recall: models miss facts buried mid-prompt (**"lost in the middle"**, or *context rot*), and long prompts add latency and cost. Fix: rerank strictly, best chunks first or last, trim boilerplate, map-reduce or agentic search instead of dumping the corpus (*RAG* C1).

* **Example:** System prompt 800 + history 1,500 + 6 RAG chunks × 400 = 2,400 + question 50 → **4,750 input tokens**. At $2 per 1M input tokens *(illustrative)* ≈ $0.0095 per call → ~$9,500 for 1M calls/month, before output tokens.
* **Real use case:** A fintech support bot keeps the last 10 turns plus a running summary, so long chats never overflow the window or the budget.
* **From my projects:** Fuel-ix had AI usage analytics — tokens per call were the unit for every cost discussion.

> **Predict the output:** the cost line in a usage-analytics job.

```js
const pricePerM = 2;                          // $ per 1M input tokens (illustrative)
const chunks = 4, chunkTokens = 400;
const input = 800 + 1500 + chunks * chunkTokens + 50; // system+history+RAG+question
const perCall = (input / 1_000_000) * pricePerM;
console.log(input, perCall.toFixed(4), Math.round(perCall * 1_000_000));
```

> **Answers:** `3950 0.0079 7900` — 3,950 input tokens, $0.0079 per call, ~$7,900 per 1M calls. Two fewer chunks saved $1,600 vs the 6-chunk example.

> **Quick check:**
> 1. Roughly how many English characters make one token?
> 2. True or false: with a 1M-token window, just send the whole corpus — why?
> 3. Chat history in a support bot keeps growing. What do you do?

> **Answers:** 1. ~4 characters. 2. False — cost, latency and lost-in-the-middle; send fewer, better chunks. 3. Keep the last ~10 turns plus a running summary.

> **Fun fact:** BPE started life in 1994 as a file-compression trick by Philip Gage. NLP researchers borrowed it in 2016 to split rare words into sub-words — that is why "unbelievable" may become "un", "believ", "able".

## C3. Embeddings and cosine similarity
> **Think first:** An engineer searches "card frozen" but the runbook says "card blocked". How can search still find it?

- **What it is:** An *embedding* is a list of numbers (a vector, e.g. 1,536 numbers) that captures the meaning of text. Similar meaning → vectors point the same way. *Cosine similarity* scores that match (1 = same direction, 0 = unrelated).
- **Why we need it:** Keyword search misses synonyms ("card blocked" vs "card frozen"). Embeddings search by meaning — the base of semantic search and RAG.
- **Picture it:** Swiggy placing every restaurant on a taste map: "Punjabi dhaba" sits next to "North Indian thali", far from "sushi bar". Nearby = similar.

```mermaid
flowchart LR
  A["card blocked"] --> E["Embedding model"]
  B["card frozen"] --> E
  E --> C["Cosine 0.92: same meaning"]
```

**How it works:**
- An **embedding model** (separate from the chat model) turns text into a fixed-size vector. Documents and queries must use the **same** model.
- Cosine = `dot(a, b) / (|a| × |b|)`. For length-normalised vectors, cosine = plain dot product (faster).
- Vectors live in an index (pgvector, Qdrant) that finds nearest neighbours fast (*RAG* C5); in pgvector, `ORDER BY embedding <=> $1` sorts by cosine distance. Weak for exact IDs like `ERR_UPI_504` — hence hybrid search (*RAG* C6).

* **Example:** a = [1, 0], b = [0.9, 0.1]. dot = 0.9; |a| = 1; |b| = √(0.81 + 0.01) = 0.906 → cosine ≈ **0.994** (very similar). In JS: one loop summing `a[i]*b[i]`, divided by the two lengths.
* **Real use case:** E-commerce search maps "running shoes for flat feet" to "stability trainers with arch support" with no keyword match.
* **From my projects:** pgvector and Qdrant are in my stack; ADEPT's RAG side starts with exactly this similarity search.
* **Bridge (JD extras):** Python `sentence-transformers` + `numpy`; Azure OpenAI embeddings + Azure AI Search. Anthropic has no embedding endpoint — use OpenAI, Voyage, Cohere or an open model.

> **Fun fact:** Google's word2vec (2013) made embeddings famous with vector maths: `king − man + woman` lands closest to `queen`.

> **Real interview moment:** Service-company and GCC panels often ask "what is an embedding?" as a warm-up, then push: "why cosine and not Euclidean?" and "what if you change the embedding model next year?" Have Q3's traps ready.

> **Quick check:**
> 1. What does a cosine similarity of 1 mean?
> 2. True or false: documents and queries can use different embedding models — why?
> 3. Users search exact codes like `ERR_UPI_504`. Is vector search alone enough?

> **Answers:** 1. Same direction — same meaning. 2. False — vectors from different models are not comparable. 3. No — add BM25 keyword search (hybrid, *RAG* C6).

## C4. Transformer and attention — one simple picture
> **Think first:** You double the log context from 50K to 100K tokens. Why does the call get much more than 2× heavier?

- **What it is:** The *transformer* is the network design behind every modern LLM. Its key idea, *self-attention*, lets each token look at every other token and decide which ones matter to it.
- **Why we need it:** Older models (RNNs) read word by word and forgot the start of long text. Attention sees the whole context at once, in parallel — which made huge GPU-trained models possible.
- **Picture it:** In a bank meeting, when someone says "it", everyone glances at whoever was talking about "the loan". Attention is each word glancing at the words that explain it.

```mermaid
flowchart LR
  T["Tokens + positions"] --> A["Self-attention"] --> F["Feed-forward"]
  F --> R["Repeat N layers"] --> O["Next-token probabilities"]
```

**How it works:**
- Each token makes a **Query** ("what am I looking for?"), a **Key** ("what do I contain?") and a **Value** ("what do I pass on?"). Query × Key scores decide how much of each Value to mix in. **Multi-head** = many such lookups in parallel; dozens of layers stack them.
- Work grows roughly with the **square** of context length — why long prompts are slower and pricier. KV caching and prompt caching (*LLMOps* C4) soften this. Chat models are *decoder-only* transformers; *encoder* models (BERT-style) power embeddings and rerankers.

* **Example:** In "The loan was rejected because it lacked collateral", attention links "it" → "loan". Doubling a prompt from 50K to 100K tokens roughly quadruples attention work.
* **Real use case:** A claims summariser gets the right reason only because attention resolves "it", "the policy", "the insured" across long documents.
* **From my projects:** This is why log triage sends top-ranked evidence, not whole log files.

> **Fun fact:** The transformer came from Google's 2017 paper "Attention Is All You Need" by eight authors. The "T" in GPT stands for Transformer.

> **Quick check:**
> 1. Which three vectors does each token make in attention?
> 2. True or false: chat LLMs are encoder-only models — why?
> 3. A prompt grows from 50K to 100K tokens. Roughly how much more attention work?

> **Answers:** 1. Query, Key, Value. 2. False — chat LLMs are decoder-only; encoders power embeddings and rerankers. 3. About 4× (work ~ length²).

## C5. Hallucination — why it happens, how to reduce it
> **Think first:** Your lending bot confidently quotes a 9.1% rate that exists nowhere in the bank's data. Where did it come from?

- **What it is:** A *hallucination* is a confident answer that is false or not supported by the given sources — a fake circular number, an API method that doesn't exist.
- **Why it happens:** The model predicts *likely* text, not *true* text (C1). If a fact is missing, stale (after the cutoff) or rare, it still produces something fluent.
- **Picture it:** A student in a viva who doesn't know the answer but speaks confidently anyway, because silence feels worse than a guess.

```mermaid
flowchart LR
  Q["Question"] --> G["Ground: retrieved context"] --> L["LLM: cite or say not found"]
  L --> V["Check: schema, citations, judge"] --> U["Answer or refusal"]
```

**How it works (reduce it in layers):**
- **Ground it:** give facts via RAG and say "answer only from the context; otherwise say not found" (*RAG* C1).
- **Constrain it:** structured output (C7), low temperature for factual tasks, a citation per claim.
- **Check it:** verify IDs and numbers against the source system, run faithfulness evals (*LLMOps* C1–C2), human review for high-risk output. You **reduce, not remove** it — for money-moving decisions the LLM proposes, code or a human decides.

* **Example:** "Penalty in circular XYZ-12?" with no context → invented answer. With the circular retrieved + "cite section numbers or say not found" → a cited answer, or a clean "not found".
* **Real use case:** A lending assistant never states an interest rate itself — the rate comes from the pricing API, the LLM only explains it.
* **From my projects:** In ADEPT-style log triage the output points back to the evidence it used, so an engineer can verify the root cause.

> **Fun fact:** In 2023 a New York court fined two lawyers who filed a brief with ChatGPT-invented case citations (*Mata v. Avianca*). Hallucination is a business risk, not just a tech bug.

> **Real interview moment:** Almost every AI round asks "how do you handle hallucination?". Weak answers stop at "lower temperature". The usual follow-up: "your RAG bot still made up a number — what now?" → walk the layers: retrieval, prompt, validation (*RAG* C14).

> **Quick check:**
> 1. Name the three layers that reduce hallucination.
> 2. True or false: RAG removes hallucination completely — why?
> 3. The bot must tell a customer their loan rate. Who produces the number?

> **Answers:** 1. Ground, constrain, check. 2. False — it reduces it; the model can still misread chunks, so measure faithfulness. 3. The pricing API/tool; the LLM only explains it.

## C6. Prompting basics — system, user, few-shot, CoT, templates
> **Think first:** Your complaint classifier sometimes replies "Upi" or "upi issue" instead of `UPI`. What is the cheapest fix?

- **What it is:** *Prompting* is how you instruct the model. **System prompt** = standing rules (role, tone, limits). **User message** = the request. **Few-shot** = 2–5 worked examples. **Chain-of-thought (CoT)** = ask it to reason step by step first.
- **Why we need it:** The same model gives very different quality for a clear vs a vague prompt. It is the cheapest lever — always try it before RAG or fine-tuning (C9).
- **Picture it:** Briefing a new joiner at a bank's KYC desk: the SOP binder is the system prompt, today's customer file is the user message, "here are 3 approved files" are the few-shot examples.

```mermaid
flowchart LR
  S["System: role, rules, format"] --> T["Prompt template"]
  X["Few-shot examples"] --> T
  V["Variables: input, RAG context"] --> T
  T --> M["LLM call"]
```

**How it works:**
- Be specific: task, audience, output format, what to do when unsure. Wrap data in clear tags (`<complaint>…</complaint>`) so the model knows instruction from data.
- **Few-shot** fixes format and edge cases faster than long explanations. **CoT** helps multi-step reasoning on standard models; **reasoning models** (C8) think internally — give a clear task, not "think step by step".
- **Templates are code:** versioned, reviewed, stable part first (helps prompt caching), variables last. Rollout and versioning: *LLMOps* C6.

* **Example:** System: "Classify bank complaints as CARD, UPI, LOAN or OTHER; if unsure, OTHER." Few-shot: "UPI money debited, not credited → UPI", "EMI bounced twice → LOAN". User: `<complaint>₹2,000 debited, merchant says not received</complaint>` → `UPI`.
* **Real use case:** An insurance claims summariser uses one template: fixed system prompt, 3 few-shot summaries, claim text injected at the end.
* **From my projects:** Fuel-ix included RAG prompt management — prompts as managed, versioned assets, not strings in handlers.

> **Fun fact:** A 2022 paper found that just adding "Let's think step by step" lifted an older GPT-3 model's score on a maths word-problem set from about 18% to about 79% — the birth of zero-shot chain-of-thought.

> **Quick check:**
> 1. What do few-shot examples fix fastest?
> 2. True or false: always add "think step by step" for reasoning models — why?
> 3. In a template, where does the stable part go, and why?

> **Answers:** 1. Output format and edge cases. 2. False — they reason internally; give a clear task, raise effort. 3. First — it helps prompt caching; variables go last.

## C7. Structured output and function calling basics
> **Think first:** Your agent needs a customer's live account balance. Should the model "know" it, or ask for it — and who checks permission?

- **What it is:** *Structured output* (JSON mode) makes the model return data matching a schema. *Function calling* (tool calling) lets the model say "call `getBalance` with `{accountId: "A12"}`" — your code runs it and sends back the result.
- **Why we need it:** Code can't parse a friendly paragraph. Schemas make the LLM predictable; tools let it read live data instead of guessing.
- **Picture it:** A bank form with fixed boxes instead of a free-text letter — and a branch clerk who fills a request slip for the back office instead of opening the vault himself.

```mermaid
sequenceDiagram
  participant App as Node app
  participant LLM
  App->>LLM: Question + tool schemas
  LLM-->>App: tool_use getBalance(A12)
  App->>App: Zod-validate, check auth, run tool
  App->>LLM: tool_result 5400 INR, model answers
```

**How it works:**
- Prefer the provider's **schema-constrained mode** (Claude `output_config.format`, OpenAI `json_schema` with `strict`) over "please reply in JSON". Still validate with **Zod** — defence in depth.
- A tool = name + description + JSON Schema for inputs. The model only *requests* a call; **your code** runs it, so auth and validation stay on your side.
- Few tools, clear names, enums and units — overlapping tools hurt selection. Return actionable errors so the model can self-correct. Write tools need idempotency keys, timeouts and circuit breakers. Full agent loop: *Agents* (C7, Q7, Q13).

**Example:**
```js
import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
const Complaint = z.object({
  category: z.enum(["CARD", "UPI", "LOAN", "OTHER"]),
  amountInr: z.number().nullable(),
});
const res = await new Anthropic().messages.parse({
  model: "claude-opus-5-5", max_tokens: 1024,
  messages: [{ role: "user", content: "₹2,000 UPI debited, not credited" }],
  output_config: { format: zodOutputFormat(Complaint) },
});
console.log(res.parsed_output); // { category: "UPI", amountInr: 2000 }
```

* **Real use case:** A loan-ops assistant extracts `{pan, income, employer}` from salary slips as typed JSON and calls `getCreditScore` as a tool instead of inventing a score.
* **From my projects:** Zod schemas and guardrails are in my stack — in an ADEPT-style agent, every tool call and output passes a schema check before anything is acted on.

> **Real interview moment:** GCC and product panels like "the model returned broken JSON in production — what do you do?" The next push: "and if the JSON is valid but the amount is wrong?" → business-rule checks against the source system, not just schema checks.

> **Quick check:**
> 1. In tool calling, who actually runs the function?
> 2. True or false: if the provider enforces the schema, Zod validation is wasted — why?
> 3. The JSON is valid but `amountInr` is wrong. What catches it?

> **Answers:** 1. Your code — the model only requests the call. 2. False — defence in depth: truncation, SDK changes, valid-but-wrong values. 3. A business-rule check against the source system.

## C8. Choosing a model — reasoning vs standard, small vs frontier, open vs API
> **Think first:** Would you send a frontier reasoning model to tag 50 lakh UPI complaints a day? What would you send instead?

- **What it is:** *Reasoning models* spend hidden "thinking" tokens before answering; *standard models* answer directly. *Frontier* = largest and smartest; *small* = cheap and fast. *Open-weight* models (Llama, Qwen, Mistral, DeepSeek, gpt-oss) can be self-hosted; *API* models are rented per token.
- **Why we need it:** A frontier reasoning model on every call is like sending a senior architect to reset passwords. Model choice is the biggest cost and latency lever.
- **Picture it:** A hospital triage desk: the nurse handles routine cases, the specialist sees the hard ones. Route by difficulty.

```mermaid
flowchart TD
  R["Request"] --> C{"Task type?"}
  C -->|"Classify, extract, route"| S["Small fast model"]
  C -->|"Answer, summarise"| M["Mid-tier model"]
  C -->|"Plan, debug, analyse"| F["Frontier or reasoning model"]
  C -->|"Data must stay in VPC"| O["Self-hosted open-weight"]
```

**How it works:**
- **Reasoning models:** better at maths, planning, debugging; slower, pricier, higher time-to-first-token. Control depth with the effort/reasoning setting, not prompt tricks.
- **Small vs frontier:** find the quality bar with a strong model, then step down per route while your eval (*LLMOps* C1) still passes.
- **Open-weight vs API:** open = data control, fixed infra cost, fine-tuning freedom, but you run GPUs and serving (e.g. vLLM). API = top quality, zero ops, pay per token, data leaves your boundary (check region and retention terms).

* **Example:** 1M requests/month × (3K input + 300 output tokens) = 3.3B tokens/month. A small model is roughly **10–20× cheaper per token** than the top frontier model (check current pricing). Same traffic: a few hundred dollars a month on the small tier, many thousands on the top tier.
* **Real use case:** A BFSI GCC routes intent detection to a small model, customer answers to a mid-tier model, and quarterly risk-report analysis to a reasoning model.
* **From my projects:** My stack spans `@anthropic-ai/sdk`, `openai` and the Vercel AI SDK, so per-route model choice is a config change, not a rewrite.
* **Bridge (JD extras):** Azure AI Foundry, AWS Bedrock and Google Vertex AI host many of these models under one cloud bill — common for BFSI clients with an existing cloud contract.

> **Quick check:**
> 1. What extra work does a reasoning model do before answering?
> 2. True or false: a public leaderboard should pick your model — why?
> 3. Client data must not leave their VPC. Which option fits?

> **Answers:** 1. Hidden thinking tokens, billed as output. 2. False — a hint only; your own domain eval decides. 3. A self-hosted open-weight model (e.g. on vLLM), accepting the ops cost.

## C9. Prompt vs RAG vs fine-tuning (SFT, LoRA, DPO)
> **Think first:** A bank wants to fine-tune a model on its FD-rate circulars, which change every month. Would you agree?

- **What it is:** Three ways to fit a model to your use case. **Prompting** = better instructions. **RAG** = fetch your documents at question time and put them in the prompt. **Fine-tuning** = further train the model's weights on your examples.
- **Why we need it:** Teams jump to fine-tuning for problems a prompt or RAG fixes in a day. Interviewers check that you pick the cheapest lever that works.
- **Picture it:** A new CA joins your firm. Prompting = a clear brief. RAG = an open-book exam with this year's tax circulars on the desk. Fine-tuning = a 3-month course — good for *habits*, bad for facts that change every Budget.

```mermaid
flowchart TD
  Q["What is missing?"] --> A{"Format, tone, steps?"}
  A -->|"Yes"| P["Prompting + few-shot"]
  A -->|"No"| B{"Private or fresh facts?"}
  B -->|"Yes"| R["RAG"]
  B -->|"No"| F["Fine-tune: SFT, LoRA, DPO"]
```

**How it works:**
- **SFT** (Supervised Fine-Tuning): train on input → ideal-output pairs. Teaches format, style, domain phrasing.
- **LoRA** (Low-Rank Adaptation): freeze the model, train small add-on matrices — cheap, fast, swappable per use case. **QLoRA** = LoRA on a 4-bit compressed model to save GPU memory.
- **DPO** (Direct Preference Optimization): train on "answer A is better than B" pairs — a simpler alternative to RLHF (Reinforcement Learning from Human Feedback).
- Fine-tuning teaches fast-changing facts poorly and loses citations and permissions. Default: **prompt + RAG first**; fine-tune later for style, strict formats, tool-call reliability, or distilling a big model into a cheaper small one.

* **Example:** Policy bot wrong on new FD rates → RAG. Wrong tone → prompt + few-shot. 50 lakh classifications/day too costly on a frontier model → LoRA-tune a small model on ~5K labelled examples.
* **Real use case:** A bank uses RAG for product and policy Q&A (changes monthly) and a fine-tuned small model for high-volume complaint tagging.
* **From my projects:** Fuel-ix was built around RAG and prompt management, not fine-tuning — the default enterprise choice I'd defend.

> **Fun fact:** The 2021 LoRA paper (Microsoft) showed that for GPT-3 175B, LoRA cut trainable parameters by about 10,000× and GPU memory by about 3×, with similar quality.

> **Real interview moment:** AI-consultancy rounds love "the client wants to fine-tune on their policy PDFs — what do you say?" Answer RAG first; the follow-up: "so when *would* you fine-tune?" → style, strict format, tool-call reliability, distillation for cost.

> **Quick check:**
> 1. What does LoRA actually train?
> 2. True or false: fine-tuning is the best way to add fast-changing facts — why?
> 3. 50 lakh classifications/day cost too much on a frontier model. Which lever?

> **Answers:** 1. Small add-on matrices; the base model stays frozen. 2. False — facts go stale and lose citations; use RAG. 3. LoRA-tune a small model on labelled examples.

## C10. Streaming responses (SSE)
> **Think first:** A user closes the chat tab halfway through a long answer. Are you still paying for tokens?

- **What it is:** *Streaming* sends tokens to the user as they are generated. On the web this is usually **SSE** (Server-Sent Events) — a long-lived HTTP response with `Content-Type: text/event-stream`.
- **Why we need it:** A 600-token answer takes several seconds; with streaming the user starts reading in about a second. The key metric becomes **TTFT** (time to first token).
- **Picture it:** A Swiggy order tracker that updates live ("cooking", "picked up") instead of one message when the food reaches your door.

```mermaid
sequenceDiagram
  participant UI as React UI
  participant API as Node API
  participant LLM
  UI->>API: POST /chat
  API->>LLM: messages.stream()
  LLM-->>API: text deltas
  API-->>UI: SSE data events
  UI->>API: tab closed, so API aborts LLM stream
```

**How it works:**
- Server opens the provider stream, writes each delta as `data: ...\n\n`, ends with `[DONE]`. **Abort upstream on disconnect** — stop paying for unread tokens. SSE is one-way and proxy-friendly; disable proxy buffering (Nginx `X-Accel-Buffering: no`). WebSockets only for two-way real-time such as voice.
- Structured output: stream text and send metadata at `[DONE]`, or use a partial-JSON parser so the UI fills fields as they arrive — then Zod-validate the complete object.

**Example:**
```js
app.post("/chat", async (req, res) => {
  res.writeHead(200, { "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache", "X-Accel-Buffering": "no" });
  const stream = client.messages.stream({ model: "claude-opus-5-5",
    max_tokens: 2048, messages: req.body.messages });
  req.on("close", () => stream.abort());
  stream.on("text", (t) => res.write(`data: ${JSON.stringify(t)}\n\n`));
  await stream.finalMessage();
  res.end("data: [DONE]\n\n");
});
```

* **Real use case:** A wealth-management copilot streams a portfolio summary; a compliance check runs on the full text before "Send to client" is enabled.
* **From my projects:** The TELUS translation platform included a low-latency voice app; that latency mindset is what I bring to TTFT and stream cancellation.

> **Quick check:**
> 1. Which metric matters most for streaming UX?
> 2. True or false: SSE is two-way, like WebSocket — why?
> 3. The user closes the tab mid-stream. What must the server do?

> **Answers:** 1. TTFT — time to first token. 2. False — SSE is one-way, server to client; WebSocket for two-way (voice). 3. Abort the upstream LLM stream (`req.on("close")`).

### Bridge: Python for AI interviews

Many AI-consultancy and GCC JDs say "Python", and some run the live coding in it. Answer honestly:
"My production AI work is TypeScript/Node — LangGraph.js, Zod, the Anthropic and OpenAI SDKs. The
concepts map one-to-one to Python, Python is in my skill set, and I can ramp on the team's codebase
quickly." Never claim Python production projects you don't have. Full answer: [BFSI Q16](07-agentic-ai-bfsi-and-leadership.md#Q16).

| What I use (JS/TS) | What the panel expects (Python) |
|---|---|
| `async`/`await`, `Promise.all` | `asyncio`, `await asyncio.gather(...)` |
| Zod schema | Pydantic `BaseModel` |
| LangGraph.js `StateGraph` | LangGraph Python `StateGraph` (same ideas) |
| Express / Fastify route | FastAPI route (Pydantic validates the body) |

```python
from fastapi import FastAPI
from pydantic import BaseModel, Field
from typing import Literal

class Complaint(BaseModel):          # like a Zod object
    category: Literal["CARD", "UPI", "LOAN", "OTHER"]
    amount_inr: float | None = Field(default=None, ge=0)

app = FastAPI()

@app.post("/classify")                # body validated by Pydantic, 422 on bad input
async def classify(c: Complaint) -> dict:
    return {"category": c.category, "amount": c.amount_inr}
```

`Complaint.model_json_schema()` gives the JSON Schema you pass as a tool's input schema — the
same job `zodOutputFormat` / `z.toJSONSchema` does in Node.

> **Draw from memory:** One LLM call in a Node app. Must show: prompt template, embeddings + vector DB, context window budget, model routing, sampler, tool call / JSON output, validation, SSE stream. Check against the big-picture diagram at the top of this chapter.

---

# Part B — Interview questions

## Q1. What is an LLM, in simple words?
`★★★ Must-know` · `Asked ~85/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**Concept:** C1 · **In one line:** A huge transformer trained to predict the next token; repeated prediction produces text, code or JSON.

> **Say it:** "An LLM is a next-token predictor trained on trillions of tokens, then tuned to follow instructions. It doesn't look facts up — it generates the most likely continuation. That's why it's fluent, why it can hallucinate, and why we pay per token. So in production I treat it as a probabilistic component: ground it with RAG, constrain it with schemas, validate the output — the way I framed ADEPT."

**Traps:** *"Does it learn from my chats?"* → Not at inference; weights change only in training. · *"Does it understand?"* → Judge by evals on your task, not philosophy.

## Q2. What is a token, and why should an architect care?
`★★★ Must-know` · `Asked ~75/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US` · `Trend: rising → HOT 2027`

**Concept:** C2 · **In one line:** The unit the model reads and bills; cost, latency and context limits are all counted in tokens.

> **Say it:** "A token is a sub-word piece — roughly 4 characters of English. Billing is input plus output tokens, and output is pricier and slower. Indic languages usually take more tokens per word, so a Hindi bot costs more than an English one. I budget tokens per request — system prompt, history, chunks, answer — and track them per tenant, which is what AI usage analytics in Fuel-ix was about."

**Traps:** *"Why can't it count letters in 'strawberry'?"* → It sees tokens, not characters. · *"1 token = 1 word?"* → ~0.75 words in English, less in Indic scripts.

## Q3. What are embeddings, and how is similarity measured?
`★★★ Must-know` · `Asked ~80/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**Concept:** C3 · **In one line:** Vectors that encode meaning; cosine similarity measures how closely two vectors point the same way.

> **Say it:** "An embedding model turns text into a fixed-length vector, say 1,536 numbers, so 'card blocked' and 'card frozen' land close together. We compare with cosine similarity — or plain dot product if vectors are normalised — and store them in pgvector or Qdrant with an approximate-nearest-neighbour index. They're great for meaning but weak for exact codes, so in production I pair them with BM25 keyword search."

**Traps:** *"Mix two embedding models in one index?"* → No; vectors aren't comparable — re-embed (*RAG* C12). · *"Cosine vs Euclidean?"* → Same ranking for normalised vectors.

## Q4. Explain transformers and attention simply.
`★★☆ Should-know` · `Asked ~50/100 (est.)` · `India: Service · GCC · AI-consult` · `Also: EU`

**Concept:** C4 · **In one line:** Each token uses self-attention to weigh every other token, layer after layer, then the model predicts the next token.

> **Say it:** "A transformer is a stack of layers. In each, self-attention lets every token look at all others through query, key and value vectors and pull in what's relevant — that's how 'it' links back to 'the loan'. It runs in parallel, so it scales on GPUs. Cost grows roughly with the square of context length, which is why I keep contexts tight."

**Traps:** *"Encoder vs decoder?"* → Chat LLMs are decoder-only; BERT-style encoders power embeddings and rerankers.

## Q5. What is a context window, and what happens when it's full?
`★★★ Must-know` · `Asked ~65/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US` · `Trend: rising → HOT 2027`

**Concept:** C2 · **In one line:** Max tokens per call (input + output); overflow errors or truncates, and recall drops for content buried mid-prompt.

> **Say it:** "It's the model's working memory for one call — system prompt, history, documents and answer together. Overflow, and the API errors or we must drop content. Even within the limit, models recall the start and end better than the middle. So I summarise old turns, send only top-ranked chunks, and put key facts first or last."

**Traps:** *"1M tokens — why not send everything?"* → Cost, latency, lost-in-the-middle (*RAG* C1). · *"Is chat memory built in?"* → No; the API is stateless — you resend history.

## Q6. Temperature vs top-p — what do you set, and when?
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**Concept:** C1 · **In one line:** Temperature reshapes next-token probabilities; top-p samples only from the top tokens covering p. Low for facts, higher for creativity.

> **Say it:** "Temperature scales the distribution: near 0 picks the top token almost always, higher spreads the choice. Top-p, or nucleus sampling, keeps the top tokens summing to p, like 0.9. I use low temperature for extraction and classification, around 0.7 for drafting, and change one knob at a time. Note that many reasoning models now fix these and expose an effort level instead."

**Traps:** *"Temperature 0 = deterministic?"* → No; GPU batching and model updates still cause drift — pin model versions, test with evals. · *"Seed?"* → Best-effort only where offered.

## Q7. What is hallucination, and how do you reduce it?
`★★★ Must-know` · `Asked ~85/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US` · `Trend: rising → HOT 2027`

**Concept:** C5 · **In one line:** Confident but unsupported output; reduce it by grounding (RAG), constraining (schemas, citations) and checking (validation, evals, humans).

> **Say it:** "The model generates likely text, not verified text, so missing or stale facts become confident guesses. I fight it in three layers: ground with RAG and an 'answer only from context, else say not found' rule; constrain with structured output and per-claim citations; then check — validate IDs against source systems, run faithfulness evals, keep a human on high-risk actions. For log triage like ADEPT, that means the output cites its log evidence so engineers can verify it."

**Traps:** *"Does RAG remove it?"* → No; it can misread or blend chunks — measure faithfulness. · *"Lower temperature fixes it?"* → Helps a little; grounding matters far more.

## Q8. Zero-shot vs few-shot vs chain-of-thought — when to use each?
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**Concept:** C6 · **In one line:** Zero-shot for clear simple tasks, few-shot to lock format and edge cases, CoT for multi-step reasoning on standard models.

> **Say it:** "I start zero-shot with a precise system prompt. If format or edge cases drift, I add 2–5 varied examples — the fastest fix. For multi-step reasoning on a standard model, I ask it to reason before answering. With reasoning models I skip CoT prompts and raise the effort setting. All prompts are versioned templates, not strings in handlers."

**Traps:** *"More examples always better?"* → No; they cost tokens and can over-fit — test on an eval set. · *"Show CoT to users?"* → Usually no; show the answer and citations.

## Q9. System prompt vs user prompt — and where do prompts live in your code?
`★★☆ Should-know` · `Asked ~50/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU`

**Concept:** C6 · **In one line:** System = standing rules and role; user = the request plus data; prompts live as versioned templates, not inline strings.

> **Say it:** "The system prompt carries stable rules — role, tone, output format, what to refuse. The user turn carries the request and any retrieved data, wrapped in tags so the model can tell data from instructions. I keep prompts as versioned templates with the stable part first, so they're reviewable, cacheable and testable — the prompt-management idea from Fuel-ix. Rollout and versioning are covered in *LLMOps* C6."

## Q10. How do you get reliable JSON out of an LLM?
`★★★ Must-know` · `Asked ~72/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US` · `Trend: rising → HOT 2027`

**Concept:** C7 · **In one line:** Use the provider's schema-constrained mode, define the schema in Zod, validate anyway, retry once with the error.

> **Say it:** "I don't rely on 'please reply in JSON'. I define the schema once in Zod and use structured-output mode — Claude's `output_config.format` or OpenAI's strict JSON schema — so generation is constrained. I still validate with Zod before use, and on failure retry once with the validation error. Enums and nullable fields let the model say 'unknown' instead of inventing."

**Traps:** *"Schema-valid = correct?"* → No; right shape, maybe wrong values — check business rules. · *"Streaming JSON?"* → Partial parser for UI, full validation at the end.

## Q11. What is function calling (tool calling)?
`★★★ Must-know` · `Asked ~75/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**Concept:** C7 (deep dive in *Agents*) · **In one line:** The model returns a structured request to call a named function; your code validates, authorises, executes and returns the result.

> **Say it:** "I give the model tool definitions — name, description, JSON schema. When it needs live data it replies with a tool call instead of text. My code validates the arguments with Zod, checks the user's permissions, runs the function and returns the result; then the model writes the answer. The model never executes anything itself — that boundary is where security lives, and it's the base of every agent loop, including ADEPT."

**Traps:** *"Who enforces auth?"* → Your code, with the user's token — never the model (*LLMOps* C10). · *"How many tools?"* → Few and distinct; overlapping tools confuse selection.

## Q12. How do you choose a model — reasoning vs standard, small vs frontier?
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US` · `Trend: rising → HOT 2027`

**Concept:** C8 · **In one line:** Measure quality on your own eval, then weigh latency, cost per task, data residency and ops; reasoning models only where planning or analysis needs them.

> **Say it:** "I start with a strong model to set the quality bar on our eval set, then try cheaper tiers per route — classification often works on a small model at a fraction of the cost. Reasoning models think before answering, so they're better at planning and debugging but slower and pricier; I use them for analysis and agent planning steps and control depth with the effort setting. If data can't leave the client's network, I consider open-weight models on our own GPUs, accepting the ops cost. The SDK layer stays provider-neutral so switching is configuration."

**Traps:** *"Leaderboards decide?"* → A hint only; your domain eval decides. · *"Thinking tokens free?"* → No; billed as output. · *"Open-weight = free?"* → GPUs, serving and patching cost real money.

## Q13. Prompt engineering vs RAG vs fine-tuning — how do you decide?
`★★★ Must-know` · `Asked ~80/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US` · `Trend: rising → HOT 2027`

**Concept:** C9 · **In one line:** Prompt for behaviour and format, RAG for private or changing facts, fine-tune for stable style, strict formats or distilling to a cheaper model.

> **Say it:** "I go cheapest first. Format or tone issues — prompting and few-shot. Missing private or fresh knowledge — RAG, which also gives citations and respects permissions. Fine-tuning is for stable behaviour: a house style, a rigid format, or moving a high-volume task to a small model. It's bad at fast-changing facts. In Fuel-ix the core was RAG plus prompt management."

**Traps:** *"Fine-tune on our policy PDFs?"* → Facts go stale and lose citations — use RAG. · *"Combine them?"* → Yes; a fine-tuned small model can still use RAG.

## Q14. Explain SFT, LoRA and DPO in plain words.
`★★☆ Should-know` · `Asked ~40/100 (est.)` · `India: AI-consult · GCC · Mid-product` · `Also: EU · US`

**Concept:** C9 · **In one line:** SFT trains on ideal input-output pairs; LoRA trains small add-on weights cheaply; DPO trains on "A is better than B" pairs.

> **Say it:** "SFT is supervised fine-tuning — show the model thousands of ideal answers. LoRA makes it affordable: freeze the base model and train small low-rank adapters you can swap per use case; QLoRA does it on a 4-bit model to save GPU memory. DPO learns preferences from chosen-versus-rejected pairs and is simpler than full RLHF. I reach for these only after prompting and RAG are exhausted."

**Traps:** *"How much data?"* → A few hundred to a few thousand clean examples often beat lakhs of noisy ones. · *"Does it add knowledge?"* → Weakly and unreliably.

## Q15. How do you stream LLM responses to a React UI?
`★★★ Must-know` · `Asked ~65/100 (est.)` · `India: Service · GCC · Mid-product · AI-consult` · `Also: Dubai · EU · US`

**Concept:** C10 · **In one line:** Stream provider tokens through a Node SSE endpoint, render incrementally, and abort upstream when the client disconnects.

> **Say it:** "On Node I call the SDK's stream method and forward each text delta as an SSE event, with proxy buffering off. In React I read the response stream with fetch and append tokens to state. When the user cancels or navigates away, an AbortController closes the request and the server aborts the provider stream, so we stop paying. TTFT is my main UX metric."

**Traps:** *"SSE vs WebSocket?"* → SSE for one-way token streams; WebSocket for two-way, like voice. · *"Guardrails on a stream?"* → Check chunks or the final text before enabling actions.

---

# Grill drill — how interviewers go deep

### Grill: Hallucination
1. **Q:** What is hallucination? → **A:** Fluent output not supported by facts or sources, because the model predicts likely text.
2. **Q:** Why doesn't temperature 0 fix it? → **A:** It only picks the most likely token — the likely token can still be wrong.
3. **Q:** You added RAG and it still invents numbers. Why? → **A:** Right chunk missing, buried mid-context, or the prompt allows guessing — check retrieval first (*RAG* C14).
4. **Q:** How do you stop it for loan rates? → **A:** The rate comes from an API or tool; the LLM only explains it, and code validates the number.
5. **Q:** How do you prove it improved? → **A:** Faithfulness score on a golden set before/after, plus production "not found" and complaint rates.

### Grill: Tokens and cost
1. **Q:** What is a token? → **A:** A sub-word unit; ~4 English characters; billing and limits use it.
2. **Q:** Why does the Hindi bot cost more? → **A:** Indic scripts split into more tokens per word.
3. **Q:** Traffic grows 10×. What breaks first? → **A:** Budget and rate limits — add routing, caching and per-tenant quotas (*LLMOps* C4).
4. **Q:** A 1M-token window — why not send everything? → **A:** Cost per call, slower TTFT and lost-in-the-middle; retrieve less, better.
5. **Q:** How do you track it? → **A:** Log input/output/cached tokens per request, tenant and feature — usage analytics, as in Fuel-ix.

### Grill: Structured output and tools
1. **Q:** How do you get JSON reliably? → **A:** Provider schema mode + Zod validation + one retry with the error.
2. **Q:** Why validate if the provider enforces the schema? → **A:** Defence in depth — SDK changes, truncation at `max_tokens`, valid-but-wrong values.
3. **Q:** The model calls `transferFunds` — who checks permission? → **A:** My code, with the user's token, never the model (*LLMOps* C10).
4. **Q:** A tool times out mid-way. Then? → **A:** Return a clear error result; retry only idempotent calls; writes use idempotency keys.
5. **Q:** How do you measure tool quality? → **A:** Tool-call accuracy and task success on an eval set (*Agents* C14).

---

## Quick revision
| Q | One-line answer | ★ | Asked (est.) |
|---|---|---|---|
| Q1 LLM | Next-token predictor; ground and validate it | ★★★ | ~85 |
| Q2 Token | Billing and limit unit; Indic text costs more | ★★★ | ~75 |
| Q3 Embeddings | Meaning vectors + cosine; pair with BM25 | ★★★ | ~80 |
| Q4 Attention | Tokens weigh each other; cost ~ length² | ★★☆ | ~50 |
| Q5 Context window | Working memory; lost in the middle | ★★★ | ~65 |
| Q6 Temp / top-p | Low for facts; tune one knob | ★★★ | ~70 |
| Q7 Hallucination | Ground, constrain, check | ★★★ | ~85 |
| Q8 Prompting | Zero → few-shot → CoT | ★★★ | ~70 |
| Q9 System vs user | Rules vs request; versioned templates | ★★☆ | ~50 |
| Q10 JSON | Schema mode + Zod + one retry | ★★★ | ~72 |
| Q11 Tool calling | Model asks; your code authorises and runs | ★★★ | ~75 |
| Q12 Model choice | Own eval, then cost, latency, residency | ★★★ | ~70 |
| Q13 Prompt/RAG/FT | Behaviour / facts / stable style | ★★★ | ~80 |
| Q14 SFT/LoRA/DPO | Pairs / adapters / preferences | ★★☆ | ~40 |
| Q15 Streaming | SSE + abort on disconnect; TTFT | ★★★ | ~65 |
