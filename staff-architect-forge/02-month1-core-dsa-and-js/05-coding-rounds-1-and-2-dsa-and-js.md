# Coding Rounds 1 & 2 — The Most-Asked JavaScript & DSA Questions, Fully Explained

> **Tracking:** `Version: v3.0.0 | Year: 2027 | Last-Read: Unread | Status: [ ] Unread`

**Why this chapter matters:** almost every loop at an Indian service company, GCC or mid-size product firm has one or two coding rounds before the design and leadership rounds. If you fail the coding round, nobody sees your 13 years of architecture work. These rounds ask a small, repeating set of questions, and this chapter teaches all of them from zero.

**In this chapter you will learn:**

- A fixed 7-step method to solve any coding question aloud, even one you have never seen (C1).
- Big-O (how fast code grows with input size) in plain words, with real timings for n = 1 lakh (C2).
- The 12 patterns that cover about 90% of Round 1 and Round 2 questions, each with a picture and a JS template (C3–C14).
- The 16 most-asked Round 1 (screening) questions and the 28 most-asked Round 2 (medium) questions, each solved, dry-run and explained.
- What to say at each step, so the interviewer scores your thinking even if the code has a small bug.

**How to use this chapter:** you are not strong at DSA (Data Structures and Algorithms) yet — that is fine. Do not read questions first. Read C1 and C2, then one pattern concept, then only the questions of that pattern. Each question names its pattern. Write every solution yourself from a blank file, then run the tested version with the npm script shown.

```mermaid
mindmap
  root((Coding rounds))
    Method
      Seven steps
      Big O
    Array patterns
      Hash map
      Two pointers
      Sliding window
      Prefix sum
    Order patterns
      Stack
      Binary search
      Heap top k
      Intervals
    Linked structures
      Linked list
      Trees
      Graphs
    Dynamic programming
```

**If you have 30 minutes, read:** C1 (the method), C3 (hash map), Q1 (Two Sum), Q4 (valid brackets), Q17 (LRU cache), Q20 (longest substring). These six cover the single most common question of each round and the method that saves you when you are stuck.

## The two rounds at a glance

Round 1 is a **screening** round. It checks that you can still write correct code without help. Round 2 is a **technical** round. It checks that you can pick the right pattern and explain the trade-off. The table shows what each looks like by company type *(as of December 2026, from public candidate reports — treat it as a guide, not a rule)*.

| Company type | Round 1 (screening) | Round 2 (technical) | What is scored |
|---|---|---|---|
| Large IT services (TCS, Infosys, Wipro, Cognizant) | 45–60 min online test on HackerRank / Mettl / iMocha; 2 easy array or string problems + MCQs | 45 min live call, shared screen or CoderPad; 1 easy-medium problem + JS polyfill | Correct output, clean code, can you explain it |
| Digital-engineering mid-size (EPAM, Nagarro, Persistent, Publicis Sapient) | 60 min live coding on CoderPad or own IDE; 1–2 easy-medium DSA + JS output puzzles | 60–90 min hands-on: medium DSA or machine coding (LRU, event emitter), tests expected | Working code, naming, edge cases, tests |
| GCCs (BFSI, fintech, retail centres) | 60–90 min HackerRank / Codility test; 2–3 problems, one medium | 60 min live: medium DSA (arrays, trees, graphs, intervals) + complexity talk | Optimal complexity, dry run, follow-ups |
| Mid-size product & SaaS | 60 min live DSA on CoderPad; 1 medium | 90 min machine coding or 2 medium DSA | Pattern choice, speed, clean extensible code |
| AI consultancies (Fractal, Tiger, Quantiphi) | 45–60 min test; easy DSA, often Python allowed | 60 min AI-plumbing coding (chunking, cosine similarity) | Correctness, simple code, data handling |

**How to read this table:** read your target company's row from left to right. The difficulty grows from Round 1 to Round 2, but it rarely reaches "hard" at these companies. The last column matters most. Service companies score correctness and clarity. GCCs and product companies also score the optimal Big-O and your dry run. **Key takeaway:** for your market, a clean O(n) answer that you explain well beats a clever trick you cannot explain. For the full list of which company type asks which drill, see the [coding matrix](../01-market-playbook/01-2026-2027-company-coding-matrix.md).

```mermaid
flowchart LR
  A["Round 1: screening, easy"] --> B["Round 2: medium DSA or machine coding"]
  B --> C["Round 3: system design"]
  C --> D["Round 4: manager and HR"]
```

*What to notice:* this chapter covers the first two boxes. Rounds 3 and 4 are in Vol 3 (system design and leadership).

> **Real interview moment:** candidates at service companies often report that Round 1 is an online test with a timer, and Round 2 opens with "explain your Round 1 code, then let us change it". So write Round 1 code you can defend line by line.

---

# Part A — Concepts

## C1. How to solve any coding question in an interview
`★★★ Must-know`

> **Think first:** the interviewer gives you a question you have never seen. You know the answer is "something with a map", but not more. What do you say in the first 60 seconds?

> **30-second version:** do not start typing. Follow seven fixed steps: **understand → examples → brute force → optimise → code → dry run → complexity**. Say each step aloud. The interviewer scores your thinking at every step, not only the final code.

**What it is:** a fixed checklist for any coding question. Many people call it UMPIRE (Understand, Match, Plan, Implement, Review, Evaluate). We use a simpler 7-step version that matches how Indian interviewers actually score.

**Why it exists:** without a method, you panic, jump into code and get stuck at line 5. The interviewer then sees silence. With a method, you always have the next thing to say. Even if you never reach the best answer, a clear brute force plus a good explanation often passes Round 1.

**Picture it:** solving a coding question is like a doctor seeing a patient at a clinic.

| Clinic visit | Coding round |
|---|---|
| Ask symptoms, age, history | Understand: ask about input size, empty input, duplicates |
| Check with a thermometer | Examples: write 2–3 small inputs and outputs |
| First safe medicine | Brute force: the simple slow answer |
| Better targeted treatment | Optimise: the pattern that makes it fast |
| Write the prescription | Code |
| Check the patient after a dose | Dry run on the example |
| Tell the cost and side effects | Time and space complexity |

```mermaid
flowchart TD
  A["1. Understand: restate, ask about input"] --> B["2. Examples: 2-3 small cases + edge case"]
  B --> C["3. Brute force: say it and its Big-O"]
  C --> D{"4. Can a pattern make it faster?"}
  D -->|"yes"| E["Pick the pattern from trigger words"]
  D -->|"no idea"| F["Code the brute force cleanly"]
  E --> G["5. Code with clear names"]
  F --> G
  G --> H["6. Dry run on your example"]
  H --> I["7. Time and space, then follow-ups"]
```

*What to notice:* there is an escape path. If you cannot find the pattern, you still code the brute force. Working slow code scores far more than broken fast code.

**How it works, step by step — and what to SAY:**

1. **Understand.** Repeat the question in your own words. Ask about input: can it be empty? Negative numbers? Duplicates? How big is n? *Say:* "So I get an array of numbers and a target. I return the two indexes. Can there be more than one answer? Can the array be empty?"
2. **Examples.** Write one normal input and one edge case (empty, one item, all same). *Say:* "For [2, 7, 11, 15] and 9, I expect [0, 1]. For an empty array, I return []."
3. **Brute force.** Say the simplest idea that works and its cost. Do not code it yet. *Say:* "The simple way is two loops, checking every pair. That is O(n²). For 1 lakh items, that is 10 billion checks — too slow."
4. **Optimise.** Ask yourself: "What am I repeating?" Then look for trigger words (see the cheat sheet). *Say:* "I keep searching for the partner number. A hash map gives me that lookup in O(1), so the whole thing becomes O(n)."
5. **Code.** Use clear names like `seen`, `left`, `right`. Talk while you type, one line at a time. *Say:* "I store each number with its index after I check it, so I never pair a number with itself."
6. **Dry run.** Walk your example through the code with real values, line by line. This is where you catch your own bug before the interviewer does. *Say:* "i = 0, value 2, need 7, not in map, store 2 → 0. i = 1, value 7, need 2, found at 0. Return [0, 1]."
7. **Complexity.** Give time and space with a reason. *Say:* "Time O(n) because I visit each item once and each map call is O(1) on average. Space O(n) for the map."

In simple words: talk in seven fixed steps, and never stay silent for more than 20 seconds.

```mermaid
sequenceDiagram
  participant You
  participant Interviewer
  You->>Interviewer: 1. Restate the problem and ask 2 questions
  Interviewer-->>You: Answers about input size and edge cases
  You->>Interviewer: 2-3. Examples and brute force with Big-O
  Interviewer-->>You: OK, can you do better?
  You->>Interviewer: 4. Pattern idea in plain words
  Interviewer-->>You: Go ahead and code it
  You->>Interviewer: 5-6. Code, then dry run aloud
  You->>Interviewer: 7. Time and space, ask for follow-ups
```

*What to notice:* the interviewer says "go ahead" only after you explain the idea. Getting the nod before coding saves you from coding the wrong idea for 20 minutes.

**Worked example — time budget for a 45-minute round:**

| Step | Minutes | Why this much |
|---|---|---|
| Understand + examples | 4 | Wrong understanding wastes everything after it |
| Brute force + optimise talk | 6 | Interviewer often gives hints here |
| Code | 20 | Most of the time, but not all |
| Dry run + fix | 8 | Finds the off-by-one bug before they do |
| Complexity + follow-ups | 7 | Follow-ups decide "hire" vs "maybe" |

**How to read this table:** the coding step is less than half the time. People who start typing at minute 1 often finish code early but fail the dry run and follow-ups. **Key takeaway:** the 10 minutes of talking before code is not wasted. It is where most of the scoring happens.

**Code walkthrough — a template you can type at the start of every round:**

```js
/**
 * Problem: <restate in one line>
 * Input: <type, size n, can it be empty?>
 * Output: <type>
 * Example: <input> -> <output>
 * Edge: empty, one item, duplicates, negatives
 * Brute force: <idea> O(?)
 * Optimised: <pattern> O(?)
 */
function solve(input) {
  if (!input || input.length === 0) return []; // edge case first
  // main loop goes here
}

console.log(solve([2, 7, 11, 15])); // quick self-test
```

**What this code does, line by line:**

1. Lines 1–9 are a comment block. Filling it in forces you through steps 1–4 before you code, and the interviewer sees your plan on screen.
2. `function solve(input)` — one clear function name. Rename it to match the question, like `twoSum`.
3. The edge-case line comes first. Handling empty input early is a habit interviewers notice.
4. The main loop goes in the middle. This is the only part that changes per question.
5. `console.log(solve(...))` runs your example. On CoderPad or HackerRank, you can run it and show it works.

**Real use cases:**

- A Pune GCC candidate gets "find duplicate transactions in a payment list". Using the steps, they first ask "can the list be 1 crore rows?" — the answer changes the design from in-memory map to a database query.
- In an online HackerRank test, there is no interviewer to talk to. Steps 2 and 6 still matter, because hidden test cases check empty input and duplicates.

**Product & business lens:**

- Product need: the same habit — clarify, simple first, then optimise — is how you scope a feature with a product manager.
- Business result: fewer failed rounds means fewer months of job search.
- Cost of getting it wrong: coding the wrong problem for 30 minutes is the most common reason for a "no hire" at Round 1.

**Where it breaks:**

- **You skip step 1** and solve a different problem. Detect: the interviewer's example does not match your output. Fix: always restate and confirm before coding.
- **You stay stuck at step 4.** Detect: 3 minutes of silence. Fix: say "Let me code the brute force first, then improve it."
- **You skip the dry run.** Detect: the interviewer finds an off-by-one bug. Fix: always trace one example aloud.

> **Quick check:**
> 1. Name the seven steps in order.
> 2. True or false: if you cannot find the optimal answer, you should keep thinking silently until you do. Why?
> 3. Your first question for "find pairs that sum to K" — what is it?

> **Answers:** 1. Understand, examples, brute force, optimise, code, dry run, complexity — each step gives you something to say aloud. 2. False — code the brute force and say its Big-O, because working slow code scores much better than silence. 3. Ask about the input: can numbers repeat, can they be negative, and how large is n — the answers decide the pattern.

## C2. Big-O in plain words
`★★★ Must-know`

> **Think first:** your code passes the sample test on HackerRank, but fails the hidden tests with "Time Limit Exceeded". n is 1 lakh. What is probably wrong?

> **30-second version:** Big-O tells you how the number of steps grows when the input grows. About 10⁸ simple steps take roughly 1 second in JS. So for n = 10⁵, O(n) and O(n log n) are fine, but O(n²) (10¹⁰ steps) is far too slow.

**What it is:** Big-O is a way to describe how slow code gets as input grows. We ignore small details and keep only the biggest part. Two loops of n each, one after the other, is O(2n), which we write as O(n). One loop inside another is O(n × n) = O(n²).

**Why it exists:** a sample test has 5 items, so every answer looks fast. The real test has 1 lakh items. Without Big-O, you cannot tell in advance which solution survives. Interviewers ask "what is the complexity?" for every question.

**Picture it:** delivering Diwali sweets to every flat in a society.

| Delivery way | Big-O |
|---|---|
| Ring one fixed flat number | O(1) — constant |
| Open the sorted resident list at the middle, then half again | O(log n) — logarithmic |
| Visit each flat once | O(n) — linear |
| Sort the list of flats first, then visit | O(n log n) |
| For each flat, ask every other flat a question | O(n²) — quadratic |

**Real timings for n = 10⁵ (1 lakh items)** — rough, assuming about 10⁸ simple steps per second in Node.js:

| Big-O | Steps for n = 10⁵ | Rough time | Verdict |
|---|---|---|---|
| O(1) | 1 | instant | always fine |
| O(log n) | ~17 | instant | always fine |
| O(n) | 100,000 | ~1 ms | fine |
| O(n log n) | ~1,700,000 | ~20 ms | fine |
| O(n²) | 10,000,000,000 | ~100 s | Time Limit Exceeded |

**How to read this table:** read down the "steps" column. Each row up to O(n log n) stays under a few million steps. The O(n²) row jumps to 10 billion. That is the cliff. **Key takeaway:** if n can reach 10⁵ or more, you must avoid O(n²). If n is at most about 1,000, O(n²) is usually fine (1 million steps).

```mermaid
flowchart LR
  A["Read n limit in the question"] --> B{"n up to 1000?"}
  B -->|"yes"| C["O(n squared) is OK"]
  B -->|"no, up to 1 lakh or more"| D["Need O(n) or O(n log n)"]
  D --> E["Hash map, two pointers, window, sort"]
```

*What to notice:* the input limit in the question is a hint about which pattern they expect.

**How to spot O(n²) in your own code:**

1. **A loop inside a loop over the same array.** `for i ... for j ...` is the obvious case.
2. **A hidden loop inside a loop.** `arr.includes(x)`, `arr.indexOf(x)`, `arr.filter(...)`, `str.slice(...)` and the spread `[...arr]` each walk the whole array. Putting one inside a `for` loop makes it O(n²).
3. **`shift()` inside a loop.** `array.shift()` moves every other item one place left, so it is O(n). A BFS queue using `shift()` on a huge array can become slow. For interview sizes it is usually accepted, but say it.
4. **String building with `+=` in some languages.** In modern V8 (the JS engine) this is usually fine, but repeated `slice` is not.

In simple words: count the loops, including the hidden ones inside array methods.

**Space complexity** is the same idea for memory. A new map with up to n entries is O(n) space. A few variables are O(1) space. Recursion uses the call stack, so a recursive tree walk uses O(h) space, where h is the tree height.

**Worked example — the same question three ways (find if any number repeats):**

| Approach | Time | Space | n = 10⁵ |
|---|---|---|---|
| Two loops, compare every pair | O(n²) | O(1) | ~100 s, fails |
| Sort, then compare neighbours | O(n log n) | O(1) or O(n) | ~20 ms |
| Set: add each, check before adding | O(n) | O(n) | ~1 ms |

**How to read this table:** each row trades something. Sorting saves memory but is a bit slower than the set. The set is fastest but uses O(n) memory. **Key takeaway:** in interviews, say the trade-off aloud: "I use O(n) extra memory to get O(n) time."

**Code walkthrough — hidden O(n²) vs real O(n):**

```js
// Hidden O(n^2): includes() walks the array every time
function hasDuplicateSlow(nums) {
  const seen = [];
  for (const n of nums) {
    if (seen.includes(n)) return true; // O(n) inside O(n)
    seen.push(n);
  }
  return false;
}

// O(n): Set.has() is O(1) on average
function containsDuplicate(nums) {
  const seen = new Set();
  for (const n of nums) {
    if (seen.has(n)) return true;
    seen.add(n);
  }
  return false;
}
```

**What this code does, line by line:**

1. `hasDuplicateSlow` looks like one loop. But `seen.includes(n)` scans the `seen` array from the start every time.
2. For 1 lakh items, the last check scans up to 1 lakh items, so the total is about n²/2 = 5 billion steps.
3. `containsDuplicate` uses a `Set`. A Set uses hashing (turning a value into a bucket number), so `has` and `add` are O(1) on average.
4. Same logic, same shape, but now 1 lakh items take about 1 lakh steps.

**Real use cases:**

- An e-commerce order export checked "is this SKU already in the list?" with `includes` inside a loop. It worked in testing with 200 rows and hung the API at 2 lakh rows during a sale. A `Set` fixed it.
- Bank statement reconciliation matching 5 lakh debits to credits must be O(n) with a map keyed by reference number, not a nested loop.

**Product & business lens:**

- Product need: every list screen, search box and export button has a Big-O behind it.
- Business result: an O(n²) bug shows up only with real data, usually on the busiest day — like a Flipkart sale.
- Cost of getting it wrong: timeouts, failed jobs, and an angry client escalation.

**Where it breaks:**

- **Average vs worst case.** Hash maps are O(1) on average; with bad hashing they can be slower. Say "average" in interviews.
- **Ignoring sort cost.** `arr.sort()` is O(n log n). If you sort inside a loop, it becomes O(n² log n).
- **Recursion depth.** Deep recursion (like 1 lakh levels) can throw "Maximum call stack size exceeded" in Node. Use a loop for very deep inputs.

> **Quick check:**
> 1. n = 10⁵. Is O(n²) acceptable? Why?
> 2. True or false: a single `for` loop is always O(n). Why?
> 3. What is the space complexity of a recursive DFS on a tree with height h?

> **Answers:** 1. No — it is about 10¹⁰ steps, around 100 seconds, so it hits the time limit. 2. False — a hidden loop inside it (like `includes` or `indexOf`) makes it O(n²). 3. O(h), because each open recursive call sits on the call stack until it returns.

## C3. Pattern: hash map and hash set
`★★★ Must-know`

> **Think first:** you have 1 lakh UPI transaction IDs and must find the first one that appears twice. Would you compare every pair, or is there a way to "remember" what you saw?

> **30-second version:** a `Map` or `Set` remembers what you have seen, with O(1) average lookup. Use it to turn "search the array again" (O(n)) into "ask the map" (O(1)). Trigger words: *count, frequency, duplicate, seen before, pair that sums to, group by, first unique*.

**What it is:** a hash map stores key → value pairs. In JS, use `Map`. A hash set stores only keys, with no values. In JS, use `Set`. Both find a key in O(1) time on average.

**Why it exists:** many questions secretly ask "have I seen X before?" or "how many times did X appear?". Without a map, you answer that by scanning the array again, which makes the whole solution O(n²). With a map, you store the answer as you go.

**Picture it:** the register at a housing society gate.

| Gate register | Hash map |
|---|---|
| Visitor's flat number | key |
| Number of visits today | value (a count) |
| Guard looks up the flat page directly | O(1) lookup |
| New visitor gets a new line | `map.set(key, value)` |

```mermaid
flowchart LR
  A["Next item from array"] --> B{"In the map?"}
  B -->|"yes"| C["Use stored info: count, index, group"]
  B -->|"no"| D["Add item to the map"]
  C --> E["Move to next item"]
  D --> E
```

*What to notice:* every item is checked once and stored once. That single pass is why the result is O(n).

```mermaid
flowchart TD
  Q["Question words"] --> A{"Which map shape?"}
  A -->|"count or frequency"| B["Map: item to count"]
  A -->|"find partner or index"| C["Map: value to index"]
  A -->|"seen before or duplicate"| D["Set of seen items"]
  A -->|"group by a key"| E["Map: key to list"]
```

*What to notice:* there are only four common shapes. Pick the shape from the question words.

**Watch it move — counting characters in "level":**

| Step | Char | Map after the step |
|---|---|---|
| 1 | l | { l: 1 } |
| 2 | e | { l: 1, e: 1 } |
| 3 | v | { l: 1, e: 1, v: 1 } |
| 4 | e | { l: 1, e: 2, v: 1 } |
| 5 | l | { l: 2, e: 2, v: 1 } |

**How to read this table:** each row is one loop turn. Only one key changes per row. After the loop, the map holds every count, and the first char with count 1 (`v`) is the first unique character.

**Worked example:** find any duplicate in `[4, 1, 7, 1]`. Step 1: 4 not in set, add. Step 2: 1 not in set, add. Step 3: 7 not in set, add. Step 4: 1 is in set — return true. We stopped after 4 steps, without comparing pairs.

**Code walkthrough — the counting template:**

```js
function countItems(items) {
  const freq = new Map();
  for (const item of items) {
    freq.set(item, (freq.get(item) || 0) + 1);
  }
  return freq;
}

// countItems('level') -> Map { 'l' => 2, 'e' => 2, 'v' => 1 }
```

**What this code does, line by line:**

1. `new Map()` makes an empty map. Use `Map` instead of a plain object `{}`, because a plain object has hidden keys like `__proto__` and turns number keys into strings.
2. `for (const item of items)` works for arrays and strings, so the same template counts letters or numbers.
3. `freq.get(item) || 0` gives the current count, or 0 the first time we see this item.
4. `+ 1` and `set` save the new count. Each line is O(1), so the loop is O(n).

**Real use cases:**

- Payments: detecting duplicate UPI callbacks by keeping a set of processed transaction IDs (this is the core of an idempotency check).
- E-commerce: counting product views per SKU in a time window to show "trending now".

**Product & business lens:**

- Product need: "Top 10 searched items" on Swiggy or "frequently bought together" lists start as frequency maps.
- Business result: duplicate detection stops double charges, which cuts refunds and support tickets.
- Cost of getting it wrong: an O(n²) duplicate check on a daily batch of 50 lakh rows never finishes.

**Where it breaks:**

- **Object keys become strings.** `obj[1]` and `obj['1']` are the same key. Use `Map` when keys are numbers or objects.
- **Arrays as keys.** `map.set([1, 2], x)` uses the array's identity, not its content. Convert to a string key like `'1,2'`.
- **Memory.** A map of 1 crore keys may use hundreds of MB. In real systems, move it to Redis or a database.

> **Quick check:**
> 1. Which JS structure would you use to check "seen before?" and which to count?
> 2. True or false: a plain object is always as good as a `Map` for counting. Why?
> 3. Trigger words "group anagrams" — which map shape?

> **Answers:** 1. `Set` for "seen before", `Map` from item to count for counting — both give O(1) average lookup. 2. False — object keys turn into strings and include inherited keys like `__proto__`, while a `Map` keeps the real key type. 3. Map from a key (the sorted letters) to a list of words — the "group by a key" shape.

## C4. Pattern: two pointers
`★★★ Must-know`

> **Think first:** you have a sorted list of prices and want two items that add up to exactly ₹1,000. Could you find them by starting one finger at each end?

> **30-second version:** keep two indexes and move them toward each other (or one fast, one slow) based on a rule. Each move throws away an answer that cannot work. Trigger words: *sorted array, pair, palindrome, reverse, in place, remove duplicates, move zeroes, merge two sorted*.

**What it is:** two pointers means two index variables walking the same array (or two arrays) in one pass. There are two shapes. **Opposite ends:** `left` starts at 0, `right` at the end, and they meet in the middle. **Same direction (read/write):** a fast `read` pointer scans every item and a slow `write` pointer marks where the next kept item goes.

**Why it exists:** the brute force for "find a pair" checks every pair, which is O(n²). When the array is sorted, comparing the two ends tells you which pointer to move. Each step removes one item from the search, so the total is O(n).

**Picture it:** two people folding a long saree from both ends.

| Folding the saree | Two pointers |
|---|---|
| One person at each end | `left = 0`, `right = n - 1` |
| They walk toward each other | `left++`, `right--` |
| They meet in the middle | loop ends when `left >= right` |
| Check the border pattern matches on both sides | compare `arr[left]` and `arr[right]` |

```mermaid
flowchart LR
  L["left = 0"] --> C{"Compare arr left and arr right"}
  R["right = n - 1"] --> C
  C -->|"sum too small"| A["left moves right"]
  C -->|"sum too big"| B["right moves left"]
  C -->|"match"| D["Return answer"]
```

*What to notice:* only one pointer moves per step, and the rule for which one comes from the sorted order.

```mermaid
flowchart LR
  A["read scans every item"] --> B{"Keep this item?"}
  B -->|"yes"| C["Copy to write, then write++"]
  B -->|"no"| D["Skip it"]
  C --> E["read++"]
  D --> E
```

*What to notice:* this is the second shape, used for "remove duplicates" and "move zeroes" in place.

**Watch it move — pair summing to 10 in `[1, 3, 4, 6, 8, 11]`:**

| Step | left (value) | right (value) | Sum | Action |
|---|---|---|---|---|
| 1 | 0 (1) | 5 (11) | 12 | too big, right-- |
| 2 | 0 (1) | 4 (8) | 9 | too small, left++ |
| 3 | 1 (3) | 4 (8) | 11 | too big, right-- |
| 4 | 1 (3) | 3 (6) | 9 | too small, left++ |
| 5 | 2 (4) | 3 (6) | 10 | match, return [2, 3] |

**How to read this table:** watch the "Action" column. When the sum is too big, only moving `right` left can make it smaller, because the array is sorted. When too small, only moving `left` right can make it bigger. **Key takeaway:** each step drops one item for good, so we need at most n steps.

**Worked example:** is "racecar" a palindrome? Compare r–r, a–a, c–c, then the pointers meet at `e`. All pairs matched, so yes. That took 3 comparisons for 7 letters.

**Code walkthrough — the opposite-ends template:**

```js
function pairSumSorted(nums, target) {
  let l = 0;
  let r = nums.length - 1;
  while (l < r) {
    const sum = nums[l] + nums[r];
    if (sum === target) return [l, r];
    if (sum < target) l++;
    else r--;
  }
  return [];
}

// pairSumSorted([1, 3, 4, 6, 8, 11], 10) -> [2, 3]
```

**What this code does, line by line:**

1. `l` and `r` start at both ends of the sorted array.
2. `while (l < r)` stops when they meet, because a pair needs two different items.
3. `sum === target` — found the answer, return the indexes.
4. `sum < target` — we need a bigger sum. Only moving `l` right gives a bigger number.
5. Otherwise the sum is too big, so we move `r` left to get a smaller number.
6. Return `[]` if no pair exists. Time O(n), space O(1).

**Real use cases:**

- Merging two sorted lists of bank transactions by timestamp (two pointers, one per list) during reconciliation.
- Cleaning a sorted list of customer IDs in place to remove duplicates before an export, with O(1) extra memory.

**Product & business lens:**

- Product need: "find two gift items under a budget" in a shopping app, on a sorted price list.
- Business result: in-place algorithms keep memory flat on big batch jobs, so smaller servers are enough.
- Cost of getting it wrong: using opposite-end pointers on an **unsorted** array gives wrong answers silently.

**Where it breaks:**

- **Unsorted input.** Opposite-end pointers need sorted data. Sort first (O(n log n)) or use a hash map instead.
- **`l <= r` vs `l < r`.** For pairs, use `l < r`, or you may pair an item with itself.
- **Duplicates in 3Sum.** Without skipping equal neighbours, you return the same triplet twice (see Q32).

> **Quick check:**
> 1. What must be true about the array for opposite-end pointers to find a pair sum?
> 2. True or false: two pointers always need extra O(n) memory. Why?
> 3. "Move all zeroes to the end in place" — which two-pointer shape?

> **Answers:** 1. It must be sorted, because the sort order tells you which pointer to move. 2. False — two pointers usually need only O(1) extra memory, because they work inside the same array. 3. The same-direction read/write shape: `read` scans, `write` marks where the next non-zero goes.

## C5. Pattern: sliding window
`★★★ Must-know`

> **Think first:** you have daily sales for 365 days and need the best 7-day total. Would you add up 7 numbers 359 times, or is there a cheaper way to move from one week to the next?

> **30-second version:** a window is a continuous part of an array or string, between `left` and `right`. Grow it by moving `right`, shrink it by moving `left`, and update the answer. Never restart from scratch. Trigger words: *subarray, substring, continuous, longest, shortest, at most K, window of size K*.

**What it is:** a sliding window is a special two-pointer pattern. Both pointers move in the same direction, and the items between them form the "window". There are two types. **Fixed size:** the window is always K items. **Variable size:** the window grows until a rule breaks, then shrinks until the rule is true again.

**Why it exists:** the brute force checks every subarray, which is O(n²) windows (or O(n³) if each one is summed again). When the window slides one step, only one item enters and one leaves. Updating with those two items costs O(1), so the whole scan is O(n).

**Picture it:** a train window on a Mumbai local.

| Train window | Sliding window |
|---|---|
| You see a few buildings at a time | items between `left` and `right` |
| A new building appears on the right | `right++` adds an item |
| An old building leaves on the left | `left++` removes an item |
| You never go back to the start | each item enters once and leaves once |

```mermaid
flowchart LR
  A["right moves: add item"] --> B{"Window still valid?"}
  B -->|"yes"| C["Update best answer"]
  B -->|"no"| D["left moves: remove item"]
  D --> B
  C --> A
```

*What to notice:* `left` only moves forward. Since both pointers go forward at most n times, the total work is O(2n) = O(n).

```mermaid
flowchart TD
  Q["Subarray or substring question"] --> A{"Window size given?"}
  A -->|"yes, size K"| B["Fixed window: add right, drop right minus K"]
  A -->|"no, longest or shortest"| C["Variable window: grow, then shrink while broken"]
  C --> D["Need counts in window? add a Map"]
```

*What to notice:* the question tells you the window type. "Size K" means fixed. "Longest" or "smallest" means variable.

**Watch it move — best 3-day sales in `[200, 500, 300, 100, 900, 400]`:**

| right | Item in | Item out | Window sum | Best |
|---|---|---|---|---|
| 2 | first 3 | — | 1000 | 1000 |
| 3 | 100 | 200 | 900 | 1000 |
| 4 | 900 | 500 | 1300 | 1300 |
| 5 | 400 | 300 | 1400 | 1400 |

**How to read this table:** each row adds one new item and removes the one that fell out of the 3-day window. We never re-add all three. **Key takeaway:** the answer is 1400 (days 4–6), found with one add and one subtract per step.

**Worked example:** for a variable window, see Q20 (longest substring without repeating characters), where the window shrinks each time a letter repeats.

**Code walkthrough — the fixed-size template:**

```js
function maxSumWindow(nums, k) {
  let sum = 0;
  for (let i = 0; i < k; i++) sum += nums[i];
  let best = sum;
  for (let right = k; right < nums.length; right++) {
    sum += nums[right] - nums[right - k];
    best = Math.max(best, sum);
  }
  return best;
}

// maxSumWindow([200, 500, 300, 100, 900, 400], 3) -> 1400
```

**What this code does, line by line:**

1. The first loop sums the first `k` items. That is our first window.
2. `best` starts as that first window's sum.
3. The second loop moves `right` one step at a time.
4. `sum += nums[right] - nums[right - k]` adds the new item and removes the item that just left. This one line is the whole trick.
5. `best` keeps the largest sum seen. Time O(n), space O(1).

**Variable-size template (in words):** for each `right`, add `s[right]` to the window state (often a Map of counts). Then, while the window breaks the rule, remove `s[left]` and move `left++`. Then update the best length with `right - left + 1`.

**Real use cases:**

- Rate limiting: "at most 100 requests in any 60-second window" for an API gateway is a sliding window over timestamps.
- Fraud checks: "more than 5 card transactions in any 10 minutes" flags a card for review.

**Product & business lens:**

- Product need: "best 7-day streak" in a fitness app, or "peak hour" on a Zomato dashboard.
- Business result: O(n) analytics on clickstream data keeps dashboards fast without bigger servers.
- Cost of getting it wrong: recomputing each window from scratch makes a 1-year report take minutes instead of milliseconds.

**Where it breaks:**

- **Negative numbers in "sum at least K" windows.** Shrinking only works when adding items always grows the sum. With negatives, use prefix sums (C6) instead.
- **Off-by-one in window length.** The length is `right - left + 1`, not `right - left`.
- **Forgetting to remove `left` from the Map** when shrinking, which keeps stale counts.

> **Quick check:**
> 1. What two trigger words most strongly suggest a sliding window?
> 2. True or false: sliding window always works for "subarray sum equals K" with negative numbers. Why?
> 3. Why is a variable window O(n) even though it has a `while` inside a `for`?

> **Answers:** 1. "Subarray/substring" (continuous) plus "longest/shortest/at most K". 2. False — with negatives, a bigger window can have a smaller sum, so you cannot decide when to shrink; use prefix sum + map instead. 3. Because `left` only moves forward, so across the whole run the `while` loop runs at most n times in total.

## C6. Pattern: prefix sum
`★★★ Must-know`

> **Think first:** a bank dashboard asks 10,000 times a day: "what was the total spend between day 40 and day 90?" Would you add up 50 numbers every time?

> **30-second version:** build a running total once. Then the sum of any range `l..r` is `prefix[r + 1] - prefix[l]`, in O(1). With a map of "running totals seen so far", you can also count subarrays that sum to K, even with negative numbers. Trigger words: *range sum, subarray sum equals K, running total, product except self*.

**What it is:** a prefix sum array stores, at each position, the total of all items before it. For `[2, 4, 1, 3, 5]`, the prefix array is `[0, 2, 6, 7, 10, 15]`. The extra `0` at the start makes the maths clean.

**Why it exists:** without it, each range-sum question costs O(n), and many questions cost O(n × q). With it, you pay O(n) once and each question is O(1). The same idea also counts subarrays: "how many subarrays sum to K?" becomes "how many earlier running totals equal `current - K`?".

**Picture it:** the odometer in a car.

| Car odometer | Prefix sum |
|---|---|
| Reading at each town | `prefix[i]` = total so far |
| Distance from Pune to Satara | reading at Satara minus reading at Pune |
| You never re-drive the road to measure | O(1) per range question |

```mermaid
flowchart LR
  A["nums: 2, 4, 1, 3, 5"] --> B["prefix: 0, 2, 6, 7, 10, 15"]
  B --> C["sum of index 1 to 3"]
  C --> D["prefix 4 minus prefix 1 = 10 - 2 = 8"]
```

*What to notice:* the range sum is just two lookups and one subtraction, however big the range is.

```mermaid
flowchart TD
  A["Add next number to running sum"] --> B{"Map has sum minus K?"}
  B -->|"yes, c times"| C["Add c to answer"]
  B -->|"no"| D["Nothing to add"]
  C --> E["Save running sum count in map"]
  D --> E
  E --> A
```

*What to notice:* this second shape (prefix sum + map) is how Q23 "subarray sum equals K" works in O(n).

**Watch it move — building prefix for `[2, 4, 1, 3, 5]`:**

| i | nums[i] | prefix after |
|---|---|---|
| start | — | [0] |
| 0 | 2 | [0, 2] |
| 1 | 4 | [0, 2, 6] |
| 2 | 1 | [0, 2, 6, 7] |
| 3 | 3 | [0, 2, 6, 7, 10] |
| 4 | 5 | [0, 2, 6, 7, 10, 15] |

**How to read this table:** each new entry is the previous entry plus the current number. **Key takeaway:** `prefix[i]` is the sum of the first `i` items, so `prefix[r + 1] - prefix[l]` is the sum of items `l` to `r`.

**Worked example:** sum of items 1 to 3 (values 4, 1, 3) = `prefix[4] - prefix[1]` = 10 − 2 = 8. Check by hand: 4 + 1 + 3 = 8.

**Code walkthrough:**

```js
function rangeSum(nums) {
  const prefix = [0];
  for (const n of nums) prefix.push(prefix[prefix.length - 1] + n);
  return (l, r) => prefix[r + 1] - prefix[l];
}

const sumOf = rangeSum([2, 4, 1, 3, 5]);
console.log(sumOf(1, 3)); // 8
```

**What this code does, line by line:**

1. `prefix = [0]` — the total before any item is 0.
2. The loop pushes "last total + this number". This is O(n), done once.
3. We return a function (a closure) that answers any range in O(1).
4. `prefix[r + 1] - prefix[l]` — total up to `r` minus total before `l`.

**Real use cases:**

- Banking: "spend between two dates" on a statement page uses pre-computed running balances.
- Analytics: daily active users over any date range from a stored cumulative count.

**Product & business lens:**

- Product need: Zerodha-style "P&L between two dates" or a wallet's running balance.
- Business result: O(1) range answers keep dashboards fast for millions of users.
- Cost of getting it wrong: summing on every request makes the report API slow at month-end peaks.

**Where it breaks:**

- **Off-by-one.** Forgetting the leading `0` breaks ranges that start at index 0.
- **Changing data.** If items change often, a prefix array must be rebuilt. Real systems use a Fenwick tree or a database aggregate — just mention it.
- **Forgetting `map.set(0, 1)`** in the counting version, which misses subarrays that start at index 0.

> **Quick check:**
> 1. Write the formula for the sum of items l..r with a prefix array.
> 2. True or false: prefix sum + map works even with negative numbers. Why?
> 3. Why does the counting version start the map with `{ 0: 1 }`?

> **Answers:** 1. `prefix[r + 1] - prefix[l]`, because `prefix[i]` holds the sum of the first i items. 2. True — it does not shrink a window, it only looks up earlier totals, so the sign of numbers does not matter. 3. It stands for "an empty prefix with sum 0", so a subarray starting at index 0 that sums to K is counted.

## C7. Pattern: stack and monotonic stack
`★★★ Must-know`

> **Think first:** a code editor must tell you if `({[]})` has matching brackets. When you see a `)`, which opening bracket must it match — the first one or the latest one?

> **30-second version:** a stack is last-in, first-out (LIFO): you add and remove only at the top. Use it when the latest open thing must close first (brackets, undo, function calls). A **monotonic stack** keeps items in increasing or decreasing order and answers "next greater element" in O(n). Trigger words: *valid brackets, next greater, next warmer day, undo, nested, histogram*.

**What it is:** in JS, a plain array is a stack: `push` adds to the top, `pop` removes from the top, `stack[stack.length - 1]` peeks. A monotonic stack is a normal stack with a rule: before you push, you pop every item that breaks the order.

**Why it exists:** many questions need "the most recent unmatched thing". Searching back through the array for it is O(n) each time, so O(n²) in total. A stack keeps exactly the unmatched items, with the most recent on top, so each check is O(1).

**Picture it:** a stack of plates at a wedding buffet.

| Buffet plates | Stack |
|---|---|
| New clean plate goes on top | `push` |
| Guest takes the top plate | `pop` |
| You cannot pull the bottom plate | only the top is reachable |
| Look at the top plate's colour | peek `stack[stack.length - 1]` |

```mermaid
flowchart LR
  A["Read char"] --> B{"Opening bracket?"}
  B -->|"yes"| C["Push it"]
  B -->|"no, closing"| D{"Top matches?"}
  D -->|"yes"| E["Pop and continue"]
  D -->|"no or empty"| F["Return false"]
```

*What to notice:* the closing bracket is always checked against the top only. That is the LIFO rule doing the work.

```mermaid
flowchart LR
  A["New item i"] --> B{"i bigger than top?"}
  B -->|"yes"| C["Pop top: i is its next greater"]
  C --> B
  B -->|"no or empty"| D["Push i"]
```

*What to notice:* this is the monotonic stack. Each item is pushed once and popped at most once, so the total is O(n).

**Watch it move — valid brackets `({[]})`:**

| Step | Char | Action | Stack after |
|---|---|---|---|
| 1 | ( | push | ( |
| 2 | { | push | ( { |
| 3 | [ | push | ( { [ |
| 4 | ] | top is [, pop | ( { |
| 5 | } | top is {, pop | ( |
| 6 | ) | top is (, pop | empty |

**How to read this table:** opening brackets stack up. Each closing bracket must match the top. **Key takeaway:** at the end the stack is empty, so the string is valid. If anything was left, some bracket never closed.

**Worked example (monotonic):** temperatures `[73, 74, 75, 71, 69, 72, 76, 73]`. When 72 arrives, it pops 69 and 71 — both now know their next warmer day. Full trace in Q34.

**Code walkthrough — the monotonic stack template:**

```js
function nextGreater(nums) {
  const res = new Array(nums.length).fill(-1);
  const stack = []; // indexes, values decreasing
  for (let i = 0; i < nums.length; i++) {
    while (stack.length && nums[i] > nums[stack[stack.length - 1]]) {
      res[stack.pop()] = nums[i];
    }
    stack.push(i);
  }
  return res;
}

// nextGreater([2, 1, 3]) -> [3, 3, -1]
```

**What this code does, line by line:**

1. `res` starts at -1 for each item, meaning "no greater item found".
2. The stack stores **indexes**, not values, so we know where to write the answer.
3. The `while` pops every waiting item that is smaller than the new one. The new item is their "next greater".
4. `stack.push(i)` — now this item waits for its own next greater.
5. Items left in the stack at the end keep -1. Time O(n), space O(n).

**Real use cases:**

- Parsers: JSON, HTML and expression parsers check nesting with a stack.
- Stock apps: "how many days until the price goes higher" (stock span) is a monotonic stack.

**Product & business lens:**

- Product need: undo/redo in a form builder or a design tool is two stacks.
- Business result: O(n) parsing keeps API gateways fast when validating large JSON bodies.
- Cost of getting it wrong: an unbalanced-bracket bug in a rules engine can crash a loan-approval pipeline.

**Where it breaks:**

- **Popping an empty stack.** `[].pop()` returns `undefined` in JS. Check `stack.length` or compare safely.
- **Forgetting the final empty check.** `"(("` has no wrong closing bracket, but is still invalid.
- **Storing values instead of indexes** in a monotonic stack, so you cannot compute distances like "days to wait".

> **Quick check:**
> 1. What does LIFO mean, and which bracket must a `)` match?
> 2. True or false: a `while` inside a `for` makes the monotonic stack O(n²). Why?
> 3. Why do we store indexes in the daily temperatures stack?

> **Answers:** 1. Last in, first out — a `)` must match the most recent unmatched opening bracket. 2. False — each index is pushed once and popped at most once, so the total work is O(n). 3. Because the answer is a distance (`i - idx`), and you need the index to compute and store it.

## C8. Pattern: binary search (and binary search on the answer)
`★★★ Must-know`

> **Think first:** you open a 1,000-page dictionary to find "zebra". Do you start at page 1? How many times can you cut the book in half before you reach one page?

> **30-second version:** in sorted data, look at the middle and throw away the half that cannot hold the answer. Each step halves the search, so it is O(log n) — about 17 steps for 1 lakh items. **Binary search on the answer:** when the answer is a number in a range and "is X enough?" is yes/no, binary search that range. Trigger words: *sorted, rotated sorted, find position, minimum speed/capacity, smallest X such that*.

**What it is:** binary search keeps a range `[l, r]` that must contain the answer. It checks `mid`, then moves `l` or `r` past `mid`. The second form does not search an array. It searches possible answers (like eating speeds 1 to 11) using a yes/no check function.

**Why it exists:** scanning n items is O(n). In sorted data, one comparison at the middle tells you which half to drop. log₂(10⁵) ≈ 17, so 17 checks instead of 1 lakh.

**Picture it:** guessing a number between 1 and 100, where your friend says "higher" or "lower".

| Guessing game | Binary search |
|---|---|
| Guess 50 | `mid = floor((l + r) / 2)` |
| Friend says "higher" | `l = mid + 1` |
| Friend says "lower" | `r = mid - 1` |
| At most 7 guesses for 100 | O(log n) |

```mermaid
flowchart TD
  A["l = 0, r = n - 1"] --> B{"l not past r?"}
  B -->|"no"| F["Not found, return -1"]
  B -->|"yes"| C["mid = floor of l plus r over 2"]
  C --> D{"nums mid vs target"}
  D -->|"equal"| E["Return mid"]
  D -->|"smaller"| G["l = mid + 1"]
  D -->|"bigger"| H["r = mid - 1"]
  G --> B
  H --> B
```

*What to notice:* every path either returns or makes the range smaller, so the loop always ends.

```mermaid
flowchart LR
  A["Range of answers: lo to hi"] --> B["Try mid"]
  B --> C{"Is mid enough?"}
  C -->|"yes"| D["hi = mid, try smaller"]
  C -->|"no"| E["lo = mid + 1, need bigger"]
```

*What to notice:* "binary search on the answer" only needs a yes/no check that flips once — "no, no, no, yes, yes" — as the number grows.

**Watch it move — find 42 in `[3, 8, 15, 21, 42, 57, 63]`:**

| Step | l | r | mid (value) | Action |
|---|---|---|---|---|
| 1 | 0 | 6 | 3 (21) | 21 < 42, l = 4 |
| 2 | 4 | 6 | 5 (57) | 57 > 42, r = 4 |
| 3 | 4 | 4 | 4 (42) | found, return 4 |

**How to read this table:** the range `[l, r]` shrinks from 7 items to 3 to 1. **Key takeaway:** 3 steps for 7 items; for 1 lakh items it would be about 17 steps.

**Worked example:** Koko eating bananas (Q41) searches speeds 1 to 11 and finds 4 in 4 checks.

**Code walkthrough:**

```js
function binarySearch(nums, target) {
  let l = 0;
  let r = nums.length - 1;
  while (l <= r) {
    const mid = Math.floor((l + r) / 2);
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) l = mid + 1;
    else r = mid - 1;
  }
  return -1;
}
```

**What this code does, line by line:**

1. `l` and `r` cover the whole array.
2. `while (l <= r)` — keep going while the range has at least one item.
3. `Math.floor` gives a whole-number middle index.
4. Found it — return the index.
5. Middle value too small — the answer can only be on the right, so `l = mid + 1`.
6. Middle value too big — the answer can only be on the left, so `r = mid - 1`.
7. Return -1 when the range is empty. Time O(log n), space O(1).

**Real use cases:**

- Finding the first log line after a timestamp in a sorted log file.
- Capacity planning: "the smallest number of pods that keeps p95 under 300 ms" is binary search on the answer.

**Product & business lens:**

- Product need: version rollouts — `git bisect` finds the commit that broke a build with binary search.
- Business result: O(log n) lookups make search on sorted price lists instant.
- Cost of getting it wrong: an off-by-one loop that never ends freezes a request thread.

**Where it breaks:**

- **Infinite loops.** With `while (l < r)` and `l = mid`, the range may stop shrinking. Match the loop form to the update rule.
- **Unsorted data.** Binary search on unsorted data returns wrong answers without any error.
- **Integer overflow.** In Java or C, `(l + r) / 2` can overflow. JS numbers are safe up to 2⁵³, but say `l + Math.floor((r - l) / 2)` to show you know.

> **Fun fact:** Jon Bentley reported that most professional programmers he tested could not write a correct binary search. Years later, a bug in the `(low + high) / 2` line of Java's own library binary search (overflow on huge arrays) was found and fixed in 2006.

> **Quick check:**
> 1. About how many steps does binary search take for 1 lakh sorted items?
> 2. True or false: you can only binary search an array. Why?
> 3. What must the yes/no check look like for "binary search on the answer"?

> **Answers:** 1. About 17, because 2¹⁷ ≈ 1.3 lakh and each step halves the range. 2. False — you can binary search a range of possible answers (speeds, capacities) with a yes/no check. 3. It must flip only once as the number grows ("no, no, yes, yes"), so the boundary can be found by halving.

## C9. Pattern: linked list and fast/slow pointers
`★★★ Must-know`

> **Think first:** in a chain of train coaches, you can only walk from one coach to the next. How do you find the middle coach in one walk, without counting all coaches first?

> **30-second version:** a linked list is a chain of nodes, each with a `val` and a `next` pointer. You cannot jump to index 5; you must walk. Most questions are pointer re-wiring (reverse, merge) or **fast/slow pointers**: slow moves 1 step, fast moves 2. Fast reaches the end when slow is in the middle, and if there is a loop, fast catches slow. Trigger words: *linked list, middle, cycle, reverse, merge, nth from end*.

**What it is:** each node is an object `{ val, next }`. The `head` is the first node. The last node's `next` is `null`. In the repo the class is `ListNode`.

**Why it exists:** inserting into the middle of an array moves all later items (O(n)). In a linked list, you just change two pointers (O(1)) once you are at the spot. Interviewers love it because it tests careful pointer handling, which shows whether you think before you type.

**Picture it:** a treasure hunt where each clue tells you where the next clue is.

| Treasure hunt | Linked list |
|---|---|
| A clue card | a node |
| "Next clue is under the sofa" | `node.next` |
| Last card says "the end" | `next = null` |
| Two friends, one runs twice as fast | slow and fast pointers |

```mermaid
flowchart LR
  H["head"] --> A["1"]
  A --> B["2"]
  B --> C["3"]
  C --> D["4"]
  D --> E["5"]
  E --> N["null"]
```

*What to notice:* there is no index. To reach node 4, you must pass 1, 2 and 3.

```mermaid
flowchart TD
  A["slow = head, fast = head"] --> B{"fast and fast.next exist?"}
  B -->|"no"| C["End: slow is the middle"]
  B -->|"yes"| D["slow 1 step, fast 2 steps"]
  D --> E{"slow equals fast?"}
  E -->|"yes"| F["Cycle found"]
  E -->|"no"| B
```

*What to notice:* the same loop gives two answers. If fast falls off the end, slow is the middle. If fast meets slow, there is a cycle.

**Watch it move — middle of `1 → 2 → 3 → 4 → 5`:**

| Step | slow | fast | fast.next exists? |
|---|---|---|---|
| start | 1 | 1 | yes |
| 1 | 2 | 3 | yes |
| 2 | 3 | 5 | no, stop |

**How to read this table:** fast moves twice as far as slow. When fast reaches the last node, slow has walked half the distance. **Key takeaway:** slow is at 3, the middle, after one pass.

**Worked example:** reversing `1 → 2 → 3` takes three re-wirings. Node 1 points to null, node 2 points to 1, node 3 points to 2. The new head is 3. Full trace in Q18.

**Code walkthrough — the node class and the walk:**

```js
class ListNode {
  constructor(val, next = null) {
    this.val = val;
    this.next = next;
  }
}

function toArray(head) {
  const out = [];
  for (let node = head; node; node = node.next) out.push(node.val);
  return out;
}

const list = new ListNode(1, new ListNode(2, new ListNode(3)));
console.log(toArray(list)); // [1, 2, 3]
```

**What this code does, line by line:**

1. `ListNode` holds a value and a pointer to the next node, `null` by default.
2. `toArray` walks from `head` until `node` becomes `null`.
3. `node = node.next` is the only way to move forward.
4. The last line builds `1 → 2 → 3` from the inside out. Use `toArray` to print lists while you debug in the interview.

**Real use cases:**

- An LRU cache uses a doubly linked list (each node points both ways) so it can move a used item to the front in O(1) (see Q17).
- Undo history in editors and the browser back/forward list are linked-list-like chains.

**Product & business lens:**

- Product need: recently-viewed products on an e-commerce app (LRU) rely on linked-list ideas.
- Business result: O(1) inserts and moves keep caches fast under heavy traffic.
- Cost of getting it wrong: a lost `next` pointer silently drops the rest of the list — data loss.

**Where it breaks:**

- **Losing the rest of the list.** If you set `curr.next = prev` before saving `curr.next`, the rest is gone. Always save `next` first.
- **Null checks.** `fast.next.next` crashes if `fast.next` is null. Check `fast && fast.next` first.
- **Empty list.** Always ask "what if head is null?" and handle it first.

> **Quick check:**
> 1. How fast does each pointer move in the fast/slow pattern?
> 2. True or false: you can get the 5th node of a linked list in O(1). Why?
> 3. In reversal, which pointer must you save before you change `curr.next`?

> **Answers:** 1. Slow moves 1 node per step, fast moves 2 nodes per step. 2. False — there is no index, so you must walk 4 `next` pointers, which is O(n) in general. 3. Save `curr.next` (the rest of the list) first, or you lose it after re-wiring.

## C10. Pattern: trees and recursion (DFS and BFS)
`★★★ Must-know`

> **Think first:** your company's org chart has a CEO at the top. How would you find the deepest level of managers? Would you ask each manager the same question about their own team?

> **30-second version:** a binary tree node has a value, a `left` child and a `right` child. Most tree questions are solved by **recursion**: answer for a node = combine the answers of its left and right children. **DFS** (depth-first search) goes deep first with recursion; **BFS** (breadth-first search) goes level by level with a queue. Trigger words: *tree, depth, height, level, path, ancestor, BST*.

**What it is:** a tree is a set of nodes connected parent → child, with one root and no loops. A **BST** (binary search tree) has a rule: everything in the left subtree is smaller than the node, and everything in the right subtree is bigger. In the repo, the class is `TreeNode`.

**Why it exists:** trees model hierarchy: folders, org charts, comments with replies, the HTML DOM. Recursion fits trees because each subtree is itself a smaller tree. You write the logic for one node, and it works for the whole tree.

**Picture it:** a family WhatsApp group tree — grandparents, parents, children.

| Family tree | Binary tree |
|---|---|
| Grandparent at the top | root |
| Each person's two children | `left`, `right` |
| "How many generations below you?" | height, asked recursively |
| Calling all cousins of one generation | BFS level by level |

```mermaid
flowchart TD
  A["3 root"] --> B["5"]
  A --> C["10"]
  B --> D["1"]
  B --> E["8"]
```

*What to notice:* each child is the root of a smaller tree. Node 5 with children 1 and 8 is a complete tree by itself.

```mermaid
flowchart TD
  S["solve node"] --> N{"node is null?"}
  N -->|"yes"| B["Return base value like 0"]
  N -->|"no"| L["leftAns = solve left"]
  L --> R["rightAns = solve right"]
  R --> C["Combine: node.val, leftAns, rightAns"]
```

*What to notice:* every recursive tree solution has this shape. Only the base value and the "combine" line change.

**Watch it move — DFS max depth on the tree above:**

| Call | Left answer | Right answer | Returns |
|---|---|---|---|
| depth(1) | 0 | 0 | 1 |
| depth(8) | 0 | 0 | 1 |
| depth(5) | 1 | 1 | 2 |
| depth(10) | 0 | 0 | 1 |
| depth(3) | 2 | 1 | 3 |

**How to read this table:** the leaves (1, 8, 10) finish first and return 1. Each parent returns 1 + the bigger child answer. **Key takeaway:** the root returns 3 — answers flow up from the bottom.

**DFS vs BFS — when to use which:**

| Need | Use | Why |
|---|---|---|
| Height, path sum, validate BST | DFS (recursion) | answer combines children |
| Level by level, nearest, shortest steps | BFS (queue) | it visits closest nodes first |
| Very deep tree (1 lakh levels) | iterative DFS or BFS | avoids call-stack overflow |

**How to read this table:** pick by the question's words. "Level" or "nearest" means BFS. "Depth", "path" or "valid" usually means DFS. **Key takeaway:** if unsure, DFS recursion is shorter to write.

**Code walkthrough:**

```js
class TreeNode {
  constructor(val, left = null, right = null) {
    this.val = val;
    this.left = left;
    this.right = right;
  }
}

function maxDepth(root) {
  if (!root) return 0;
  return 1 + Math.max(maxDepth(root.left), maxDepth(root.right));
}
```

**What this code does, line by line:**

1. `TreeNode` stores a value and two child pointers, both `null` by default.
2. `if (!root) return 0` is the **base case** (where recursion stops). An empty tree has depth 0.
3. The return line asks both children for their depth, picks the bigger one, and adds 1 for this node.
4. Time O(n): each node is visited once. Space O(h) for the call stack, where h is the height.

**Real use cases:**

- Nested comments (Reddit-style replies) are rendered with DFS recursion in React.
- Permission inheritance: a folder inherits access from its parent, checked by walking up the tree.

**Product & business lens:**

- Product need: category menus on Flipkart (Electronics → Mobiles → Android) are trees.
- Business result: correct tree walks power fast menus and correct access control.
- Cost of getting it wrong: a recursion bug on deep data crashes the process with a stack overflow.

**Where it breaks:**

- **No base case** gives infinite recursion and "Maximum call stack size exceeded".
- **Very deep trees.** A tree shaped like a line (1 lakh nodes) overflows the stack. Use a loop with your own stack.
- **BST check using only parent and child.** You must pass min/max limits down (see Q29).

> **Quick check:**
> 1. What is the base case for most tree recursions?
> 2. True or false: BFS needs recursion. Why?
> 3. Which traversal gives nodes "level by level"?

> **Answers:** 1. `if (!node) return <base value>` — an empty subtree returns 0, null, or true depending on the question. 2. False — BFS uses a queue and a loop, not recursion. 3. BFS, because the queue processes all nodes of one level before the next level.

## C11. Pattern: graphs (BFS, DFS, topological sort)
`★★★ Must-know`

> **Think first:** your microservices have start-up dependencies: the order service needs the user service, which needs the auth service. In what order do you start them, and how do you know there is no circular dependency?

> **30-second version:** a graph is nodes connected by edges, with no fixed root and possibly loops. Store it as an **adjacency list** (each node → list of neighbours). Walk it with DFS or BFS plus a `visited` set so you never loop forever. For "order with dependencies", use **topological sort** (Kahn's algorithm with in-degree counts). Trigger words: *grid, islands, connected, dependencies, prerequisites, network, shortest steps, clone*.

**What it is:** a graph has **nodes** (also called vertices, V) and **edges** (E). Edges can have a direction (A → B, "A before B") or not (A — B, "friends"). A grid of `'1'` and `'0'` is also a graph: each cell connects to its 4 neighbours.

**Why it exists:** trees are a special case of graphs. Real data often has loops and many parents: roads, service dependencies, social networks. Without a `visited` set, a walk on a graph with a loop runs forever.

**Picture it:** the Delhi Metro map.

| Metro map | Graph |
|---|---|
| Station | node |
| Track between two stations | edge |
| Station's list of next stations | adjacency list |
| Ticking stations you already visited | `visited` set |
| Fewest stops between two stations | BFS shortest path |

```mermaid
flowchart LR
  A["Auth service"] --> U["User service"]
  U --> O["Order service"]
  U --> P["Payment service"]
  P --> O
```

*What to notice:* this is a directed graph with no loop, called a DAG (directed acyclic graph). Topological sort gives a valid start order: Auth, User, Payment, Order.

```mermaid
flowchart TD
  A["Count in-degree of each node"] --> B["Queue all nodes with in-degree 0"]
  B --> C{"Queue empty?"}
  C -->|"no"| D["Pop node, add to order"]
  D --> E["For each neighbour: in-degree minus 1"]
  E --> F["If it hits 0, push to queue"]
  F --> C
  C -->|"yes"| G{"Order has all nodes?"}
  G -->|"yes"| H["Valid order"]
  G -->|"no"| I["Cycle exists"]
```

*What to notice:* in-degree means "how many things must come before me". A node is ready when its in-degree reaches 0. Nodes stuck in a cycle never reach 0.

**Watch it move — Kahn's algorithm on the service graph:**

| Step | Queue | Pop | In-degree changes | Order |
|---|---|---|---|---|
| start | Auth | — | User 1, Payment 1, Order 2 | [] |
| 1 | User | Auth | User 0 | [Auth] |
| 2 | Payment | User | Payment 0, Order 1 | [Auth, User] |
| 3 | Order | Payment | Order 0 | [Auth, User, Payment] |
| 4 | — | Order | — | [Auth, User, Payment, Order] |

**How to read this table:** a node joins the queue only when all its "before" nodes are done. **Key takeaway:** the order has all 4 nodes, so there is no cycle.

**Worked example:** Number of Islands (Q30) treats each `'1'` cell as a node. DFS from one land cell sinks the whole island by marking it `'0'`, so each island is counted once.

**Code walkthrough — build an adjacency list and BFS:**

```js
function bfsOrder(n, edges, start) {
  const adj = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) {
    adj[u].push(v);
    adj[v].push(u); // undirected
  }
  const visited = new Set([start]);
  const queue = [start];
  const order = [];
  while (queue.length) {
    const node = queue.shift();
    order.push(node);
    for (const next of adj[node]) {
      if (!visited.has(next)) {
        visited.add(next);
        queue.push(next);
      }
    }
  }
  return order;
}
```

**What this code does, line by line:**

1. `adj` is the adjacency list: one array of neighbours per node.
2. For an undirected edge, add it both ways. For a directed edge, add only `u → v`.
3. `visited` starts with the start node. We mark a node when we **queue** it, not when we pop it, so it is never queued twice.
4. The `while` loop pops the oldest node (first in, first out), so we go level by level.
5. Each unvisited neighbour is marked and queued.
6. Time O(V + E): each node and edge is handled once. Space O(V).

**Real use cases:**

- Build tools and CI pipelines (like Nx or a Kubernetes Helm chart dependency order) run a topological sort to decide build order.
- Fraud rings in banking: accounts connected by shared phone numbers or devices form connected groups, found with BFS/DFS.

**Product & business lens:**

- Product need: "people you may know" (LinkedIn-style) is BFS 2 levels out from you.
- Business result: correct dependency order means no failed deployments from services starting in the wrong order.
- Cost of getting it wrong: a missed cycle check makes a workflow engine hang forever.

**Where it breaks:**

- **No visited set.** On a graph with a loop, the walk never ends.
- **Marking visited too late (on pop).** The same node is queued many times, which wastes memory on big graphs.
- **Recursion depth on big grids.** DFS on a 1000×1000 grid can go 10 lakh calls deep. Use BFS or an explicit stack.

> **Quick check:**
> 1. What does in-degree mean in topological sort?
> 2. True or false: you need a visited set for a tree walk but not a graph walk. Why?
> 3. Which walk gives the fewest steps between two nodes in an unweighted graph?

> **Answers:** 1. The number of edges coming into a node — how many things must happen before it. 2. False — it is the opposite: graphs can have loops, so they need a visited set; trees have no loops. 3. BFS, because it visits all nodes 1 step away before any node 2 steps away.

## C12. Pattern: heap and top-K
`★★★ Must-know`

> **Think first:** a hospital emergency room always treats the most serious patient next, not the one who came first. What data structure gives "the most important item" fast, even as new patients arrive?

> **30-second version:** a heap (priority queue) gives the smallest (min-heap) or largest (max-heap) item in O(1), and adds or removes in O(log n). For "top K largest", keep a **min-heap of size K**: push each item, and pop when size goes above K. The heap ends holding the K largest. Trigger words: *top K, K largest, K smallest, K closest, most frequent, merge K sorted, scheduling by priority*.

**What it is:** a heap is a tree stored in an array, where each parent is smaller than its children (min-heap). JavaScript has **no built-in heap**. The repo file `02-advanced-dsa-trees-graphs-dp.js` has a `MinHeap` class with `push`, `pop` and `size`. In an interview, say "I will use a heap; JS has none, so I will write a small one or sort if n is small."

**Why it exists:** sorting everything to get the top 10 is O(n log n). A heap of size K does it in O(n log K). For 10 lakh items and K = 10, that is much less work, and memory stays at K items.

**Picture it:** a cricket selector keeping only the best 11 players.

| Team selection | Min-heap of size K |
|---|---|
| The 11 players in the team | the heap |
| The weakest player in the team | heap top (the minimum) |
| A new player better than the weakest | push, then pop the weakest |
| A new player worse than the weakest | pushed and popped at once |

```mermaid
flowchart LR
  A["Next number x"] --> B["Push x into min-heap"]
  B --> C{"heap size more than K?"}
  C -->|"yes"| D["Pop the smallest"]
  C -->|"no"| E["Keep all"]
  D --> F["Heap holds K largest so far"]
  E --> F
```

*What to notice:* we use a **min**-heap to keep the **largest** items, because the smallest of the top K is the one to throw out.

```mermaid
flowchart TD
  R["1 at index 0"] --> A["3 at index 1"]
  R --> B["2 at index 2"]
  A --> C["7 at index 3"]
  A --> D["4 at index 4"]
```

*What to notice:* stored as the array `[1, 3, 2, 7, 4]`. The children of index `i` sit at `2i + 1` and `2i + 2`. Every parent is smaller than its children.

**Watch it move — K = 2 largest in `[3, 2, 1, 5, 6, 4]`:**

| x | Heap after push | Size over 2? | Heap after |
|---|---|---|---|
| 3 | [3] | no | [3] |
| 2 | [2, 3] | no | [2, 3] |
| 1 | [1, 3, 2] | yes, pop 1 | [2, 3] |
| 5 | [2, 3, 5] | yes, pop 2 | [3, 5] |
| 6 | [3, 5, 6] | yes, pop 3 | [5, 6] |
| 4 | [4, 6, 5] | yes, pop 4 | [5, 6] |

**How to read this table:** the heap never holds more than 3 items. Each time it grows past K, the smallest leaves. **Key takeaway:** it ends as [5, 6]; the top (5) is the 2nd largest.

**Worked example:** "top 2 frequent" in `[1, 1, 1, 2, 2, 3]` can use a heap on counts, or a faster bucket array (Q25).

**Code walkthrough — using the repo's `MinHeap`:**

```js
// MinHeap: copy from 02-advanced-dsa-trees-graphs-dp.js
function findKthLargest(nums, k) {
  const heap = new MinHeap();
  for (const n of nums) {
    heap.push(n);
    if (heap.size > k) heap.pop();
  }
  return heap.pop();
}

// findKthLargest([3, 2, 1, 5, 6, 4], 2) -> 5
```

**What this code does, line by line:**

1. `new MinHeap()` uses the default compare `(a, b) => a - b`, so the smallest is on top.
2. Every number is pushed: O(log K) each.
3. When the heap has K + 1 items, we pop the smallest. Now it holds the K largest seen so far.
4. At the end, the top of the heap is the smallest of the K largest — the Kth largest.
5. Time O(n log K), space O(K).

**Real use cases:**

- Job queues like BullMQ use priorities so urgent jobs (OTP SMS) run before bulk jobs (marketing emails).
- Dijkstra's shortest path (Q44) uses a min-heap to always expand the closest node next.

**Product & business lens:**

- Product need: "top 10 trending products" or "top 5 cheapest flights" on a travel app.
- Business result: O(n log K) top-K keeps leaderboards cheap to compute in real time.
- Cost of getting it wrong: sorting 1 crore rows every minute to show 10 items burns CPU and money.

**Where it breaks:**

- **Default `sort()` in JS sorts as strings.** `[10, 9, 1].sort()` gives `[1, 10, 9]`. Always pass `(a, b) => a - b`.
- **Max-heap vs min-heap confusion.** For K largest, use a min-heap of size K.
- **Writing a heap under time pressure.** If n is small, say "I'd use a heap in production; for this size, sorting is fine" and sort.

> **Quick check:**
> 1. Which heap keeps the K largest items, and why?
> 2. True or false: JavaScript has a built-in `PriorityQueue`. Why does it matter?
> 3. What is the time for top-K with a size-K heap?

> **Answers:** 1. A min-heap of size K, because its top is the weakest of the K, which is the one to drop. 2. False — JS has no built-in heap, so you write one or say you would use a library. 3. O(n log K), because each of n items costs O(log K) to push or pop.

## C13. Pattern: intervals
`★★★ Must-know`

> **Think first:** your Outlook calendar has meetings 9–10, 9:30–11 and 2–3. How many free blocks do you have, and how many meeting rooms do you need?

> **30-second version:** an interval is `[start, end]`. Almost every interval question starts with **sort by start**. Then walk once: if the next start is before the current end, they overlap. For "how many at once" (rooms), sort starts and ends separately and sweep. Trigger words: *intervals, meetings, overlap, merge, schedule, booking, free time, rooms*.

**What it is:** a list of `[start, end]` pairs. Two intervals `[a, b]` and `[c, d]`, sorted so `a <= c`, overlap when `c <= b` (or `c < b` if touching ends do not count — always ask).

**Why it exists:** without sorting, you must compare every pair to find overlaps, which is O(n²). After sorting by start, any overlap is always with the **previous** interval, so one pass is enough: O(n log n) for the sort plus O(n).

**Picture it:** booking slots at a single badminton court.

| Court booking | Intervals |
|---|---|
| Each booking 6–7 pm | `[start, end]` |
| Sort bookings by start time | `sort((a, b) => a[0] - b[0])` |
| Next booking starts before this one ends | overlap |
| Combine into one long block | merge |
| Number of courts needed at peak | meeting rooms II |

```mermaid
flowchart LR
  A["Sort by start"] --> B["Take next interval"]
  B --> C{"start at most last end?"}
  C -->|"yes, overlap"| D["Extend last end to max"]
  C -->|"no"| E["Push as new interval"]
  D --> B
  E --> B
```

*What to notice:* after sorting, we only ever compare with the last merged interval.

```mermaid
flowchart LR
  A["1 to 3"] --> M["Merged 1 to 6"]
  B["2 to 6"] --> M
  C["8 to 10"] --> N["Stays 8 to 10"]
  D["15 to 18"] --> P["Stays 15 to 18"]
```

*What to notice:* 1–3 and 2–6 overlap because 2 is before 3, so they become 1–6.

**Watch it move — merge `[[1,3],[2,6],[8,10],[15,18]]`:**

| Interval | Last merged | Overlap? | Merged list after |
|---|---|---|---|
| [1,3] | — | first | [[1,3]] |
| [2,6] | [1,3] | 2 ≤ 3, yes | [[1,6]] |
| [8,10] | [1,6] | 8 ≤ 6, no | [[1,6],[8,10]] |
| [15,18] | [8,10] | 15 ≤ 10, no | [[1,6],[8,10],[15,18]] |

**How to read this table:** each row compares the new start with the last merged end. **Key takeaway:** one pass after sorting, and we use `Math.max` for the end, because a short interval can sit fully inside a long one.

**Worked example:** meetings `[[0,30],[5,10],[15,20]]` need 2 rooms: the 0–30 meeting overlaps both others, but 5–10 and 15–20 do not overlap each other (Q39).

**Code walkthrough:** the full `mergeIntervals` is in Q21. The core check is two lines:

```js
const last = merged[merged.length - 1];
if (start <= last[1]) last[1] = Math.max(last[1], end);
else merged.push([start, end]);
```

**What this code does, line by line:**

1. `last` is the most recent merged interval.
2. If the new start is at or before `last`'s end, they overlap. We stretch the end with `Math.max`.
3. Otherwise there is a gap, so we start a new merged interval.

**Real use cases:**

- Calendar apps merge busy slots to show free time for a meeting invite.
- Log correlation: merging time windows where a service was down to report total downtime for an SLA.

**Product & business lens:**

- Product need: doctor-appointment apps (Practo-style) must never double-book a slot.
- Business result: correct merging gives correct SLA downtime numbers, which decide penalty payouts.
- Cost of getting it wrong: an off-by-one on touching intervals double-books a room or a doctor.

**Where it breaks:**

- **Forgetting to sort.** Merging unsorted intervals misses overlaps.
- **Using `end` instead of `Math.max(last[1], end)`.** `[1,10]` and `[2,3]` would wrongly become `[1,3]`.
- **Touching ends.** Is `[1,2]` and `[2,3]` an overlap? Ask the interviewer and state your choice.

> **Quick check:**
> 1. What is the first step of almost every interval question?
> 2. True or false: when merging, the new end is always the next interval's end. Why?
> 3. Sorted intervals [a, b] then [c, d] — when do they overlap?

> **Answers:** 1. Sort by start time, so overlaps can only be with the previous interval. 2. False — use `Math.max(last end, new end)`, because the next interval may sit fully inside the current one. 3. When `c <= b` (or `c < b` if touching ends do not count — confirm with the interviewer).

## C14. Pattern: dynamic programming basics (how to find the state)
`★★★ Must-know`

> **Think first:** to climb 5 stairs taking 1 or 2 steps at a time, you can reach stair 5 only from stair 4 or stair 3. If you already knew the number of ways to reach stairs 3 and 4, what would you do?

> **30-second version:** dynamic programming (DP) means "solve small versions once, save the answers, and build the big answer from them". Find the **state** (what `dp[i]` means), the **choice** (what you decide at step i), and the **recurrence** (formula for `dp[i]` from smaller states). Trigger words: *number of ways, minimum coins/cost, maximum profit/sum, can you reach, longest increasing*, and "you can't take adjacent ones".

**What it is:** DP is recursion plus memory. Plain recursion for "climb stairs" re-solves the same stair many times, which is O(2ⁿ). DP solves each stair once and stores it, which is O(n). There are two styles. **Top-down:** recursion with a cache (memoisation). **Bottom-up:** a loop filling a `dp` array from small to big. Interviews in your market accept either; bottom-up is easier to dry run.

**Why it exists:** many "count ways" or "best total" questions look like you must try every combination. But big answers reuse small answers. Without DP, `climbStairs(40)` makes over a billion calls. With DP it makes 40 steps.

**Picture it:** an IRCTC fare chart for a train route.

| Fare chart | DP |
|---|---|
| Fare from origin to each station, filled in order | `dp[i]` for each i |
| Next station's fare = earlier fare + one hop | recurrence |
| You never recompute an earlier station | saved answers |
| The final station's fare is the answer | `dp[n]` |

```mermaid
flowchart LR
  A["1. Define state: dp of i means"] --> B["2. Choices at step i"]
  B --> C["3. Recurrence from smaller i"]
  C --> D["4. Base cases"]
  D --> E["5. Fill order and answer"]
```

*What to notice:* these five steps are the whole method. Say them aloud in this order in the interview.

```mermaid
flowchart TD
  A["ways 5"] --> B["ways 4"]
  A --> C["ways 3"]
  B --> D["ways 3 again"]
  B --> E["ways 2"]
  C --> F["ways 2 again"]
  C --> G["ways 1"]
```

*What to notice:* `ways 3` and `ways 2` are computed more than once. This repeated work is the sign that DP will help.

**How to find the state — three questions to ask:**

1. **What is the smallest version of this problem?** For stairs, it is "ways to reach stair i". For coins, "fewest coins for amount a". That sentence is your state.
2. **What is my last choice?** For stairs: "my last step was 1 or 2". For coins: "my last coin was 1, 2 or 5". For house robber: "I robbed this house or I skipped it".
3. **How does the last choice connect to a smaller state?** Last step 1 → came from stair i − 1. Last step 2 → came from stair i − 2. So `dp[i] = dp[i - 1] + dp[i - 2]`.

In simple words: name what `dp[i]` means in one sentence, then look at the last decision.

**Watch it move — climb stairs, n = 5:**

| i | dp[i - 2] | dp[i - 1] | dp[i] |
|---|---|---|---|
| 1 | — | — | 1 (base) |
| 2 | — | — | 2 (base) |
| 3 | 1 | 2 | 3 |
| 4 | 2 | 3 | 5 |
| 5 | 3 | 5 | 8 |

**How to read this table:** each row adds the two rows above it. **Key takeaway:** 8 ways to climb 5 stairs, found in 5 steps. It is the Fibonacci series.

**Common DP shapes in your market:**

| Question | State dp[i] means | Recurrence |
|---|---|---|
| Climbing stairs | ways to reach stair i | dp[i-1] + dp[i-2] |
| House robber | best money from first i houses | max(dp[i-1], dp[i-2] + money) |
| Coin change | fewest coins for amount i | min(dp[i - coin] + 1) |
| Max subarray (Kadane) | best sum ending at i | max(x, dp[i-1] + x) |
| LIS | longest increasing ending at i | 1 + max over smaller earlier |

**How to read this table:** the middle column is the hard part. Once you can say it in one sentence, the formula follows. **Key takeaway:** these five cover nearly all DP asked at service companies and GCCs.

**Code walkthrough — bottom-up with only two variables:**

```js
function climbStairs(n) {
  if (n <= 2) return n;
  let prev2 = 1; // ways to reach stair 1
  let prev1 = 2; // ways to reach stair 2
  for (let i = 3; i <= n; i++) {
    const curr = prev1 + prev2;
    prev2 = prev1;
    prev1 = curr;
  }
  return prev1;
}
```

**What this code does, line by line:**

1. Base cases: 1 stair has 1 way, 2 stairs have 2 ways (1+1 or 2).
2. `prev2` and `prev1` hold `dp[i - 2]` and `dp[i - 1]`. We only need the last two values, so no full array.
3. `curr = prev1 + prev2` is the recurrence.
4. Shift both variables forward by one stair.
5. Time O(n), space O(1).

**Real use cases:**

- Fintech: "fewest notes to dispense ₹2,600 from an ATM with given denominations" is coin change.
- Text: spell-check suggestions use edit distance, a 2-D DP.

**Product & business lens:**

- Product need: "best combination of offers on a cart" or "cheapest route with at most 2 stops" use DP.
- Business result: an exact best answer instead of a guess saves real money at checkout scale.
- Cost of getting it wrong: plain recursion on a real input size (n = 50) never finishes.

**Where it breaks:**

- **Wrong state.** If `dp[i]` means "best total" but you need "best ending at i", the recurrence breaks (see Kadane, Q19).
- **Missing base cases** gives `NaN` or `Infinity` everywhere.
- **Greedy instead of DP.** For coins [1, 3, 4] and amount 6, greedy picks 4+1+1 (3 coins); DP finds 3+3 (2 coins).

> **Fun fact:** Richard Bellman picked the name "dynamic programming" in the 1950s partly because it sounded impressive and hid that he was doing mathematics research, which his funders disliked.

> **Quick check:**
> 1. Name the three questions that help you find the DP state.
> 2. True or false: greedy (always take the biggest coin) always gives the fewest coins. Why?
> 3. What is the recurrence for climbing stairs with 1 or 2 steps?

> **Answers:** 1. What is the smallest version, what is my last choice, and how does that choice connect to a smaller state. 2. False — for coins [1, 3, 4] and amount 6, greedy gives 3 coins but 3+3 needs only 2. 3. `dp[i] = dp[i - 1] + dp[i - 2]`, because the last step was either 1 or 2 stairs.

> **Draw from memory:** draw the "pattern picker" flowchart from C1 and the cheat sheet. It must have: (1) the 7 steps from understand to complexity, (2) a decision box "n up to 1000 or 1 lakh?" from C2, (3) four branches from the question words — subarray/substring → sliding window or prefix sum, sorted → two pointers or binary search, tree/graph → DFS/BFS, top K → heap, (4) "count ways / min cost" → DP. Check it against the C1 flowchart and the cheat sheet table.

---

# Part B — Round 1 questions (screening: easy, 30–45 minutes)

Round 1 checks that you can write correct, clean code quickly. Most questions are arrays and strings. The interviewer (or the hidden test cases) will check empty input, one item, and duplicates. **Practise each one from a blank file in under 15 minutes.**

## Q1. Given an array and a target, return the indexes of two numbers that add up to the target (Two Sum)
`★★★ Must-know` · `Asked ~80/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU · US`

**Problem:** input `nums = [2, 7, 11, 15]`, `target = 9`. Output `[0, 1]`, because `nums[0] + nums[1] = 2 + 7 = 9`. Assume exactly one answer exists, and you cannot use the same item twice.

**What is tested:** can you replace a nested loop with a hash map, and can you explain the time–memory trade-off. It is the most common first question in Indian screening rounds, so they also judge how calmly you follow the 7 steps from C1.

**Pattern:** hash map, "value → index" shape (C3). Trigger words: "pair", "sum to target", unsorted array.

**Visual idea:** for each number, ask the map "have I already seen my partner (`target - num`)?"

| i | nums[i] | Need (9 − nums[i]) | Map before | Result |
|---|---|---|---|---|
| 0 | 2 | 7 | {} | not found, save 2 → 0 |
| 1 | 7 | 2 | {2: 0} | found at 0, return [0, 1] |

**Brute force first:** two loops — for every `i`, check every `j > i` and test `nums[i] + nums[j] === target`. It is correct, but O(n²). For 1 lakh numbers, that is about 5 billion checks, so it times out on hidden tests.

**Optimised approach in plain English:** walk the array once. For each number, compute the partner it needs. If the partner is already in the map, we are done. If not, store the current number with its index, so a later number can find it. We check before we store, so a number never pairs with itself.

**Solution:**

```js
function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const comp = target - nums[i];
    if (seen.has(comp)) return [seen.get(comp), i];
    seen.set(nums[i], i);
  }
  return [];
}
```

**What this code does, line by line:**

1. `seen` maps a number to the index where we saw it.
2. The loop visits each index once.
3. `comp` (complement) is the partner we need to reach the target.
4. If the partner was seen before, return its index and the current index. The earlier index comes first.
5. Otherwise, remember this number. We store **after** checking, so `[3, 3]` with target 6 works, but a single 3 never pairs with itself.
6. Return `[]` if no pair exists (good habit, even if the question promises one).

**Dry run** on `[3, 2, 4]`, target 6:

| i | nums[i] | comp | In map? | Map after |
|---|---|---|---|---|
| 0 | 3 | 3 | no | {3: 0} |
| 1 | 2 | 4 | no | {3: 0, 2: 1} |
| 2 | 4 | 2 | yes, at 1 | return [1, 2] |

**Edge cases:** empty array → `[]`. Duplicates like `[3, 3]`, target 6 → `[0, 1]`, because the first 3 is stored before the second is checked. Negative numbers work the same way. No answer → `[]`.

**Time and space:** time O(n), because we visit each item once and each map call is O(1) on average. Space O(n), because in the worst case the map holds every number.

**Follow-ups the interviewer asks next:**

1. *"What if the array is sorted?"* Then use two pointers from both ends (C4). That needs O(1) extra memory instead of O(n). If the sum is too small, move left forward; if too big, move right back.
2. *"Return all pairs, not just one."* Keep going instead of returning, and push each pair to a result list. To avoid duplicate pairs, track used values in a set or sort and skip equal neighbours like 3Sum (Q32).
3. *"Why not a plain object?"* An object would also work for numbers, but its keys become strings and it has inherited keys like `constructor`. A `Map` keeps the real key type and has no surprises.

> **Say it in the interview (30 sec):** "The brute force checks every pair, which is O(n²). Instead I walk once and keep a map from value to index. For each number I compute the partner I need. If the map has it, I return both indexes. If not, I store the current number. Checking before storing stops a number pairing with itself. Time O(n), space O(n) — I trade memory for speed."

Run it: `npm run test:m1-dsa-basic`

## Q2. Reverse a string, and reverse the words in a sentence, without using reverse()
`★★★ Must-know` · `Asked ~80/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai`

**Problem:** (a) `"hello"` → `"olleh"`. (b) `"  I love   Bengaluru "` → `"Bengaluru love I"` (extra spaces removed). Often asked first with "no built-in reverse", then "now use built-ins".

**What is tested:** basic loops, the fact that JS strings are **immutable** (cannot be changed in place), the two-pointer swap, and cleaning messy spaces. Service companies use it to check you can code without Google.

**Pattern:** two pointers, opposite ends (C4).

**Visual idea:** swap the two ends, then move both pointers inward.

| Step | l | r | chars after swap |
|---|---|---|---|
| 1 | 0 (h) | 4 (o) | o e l l h |
| 2 | 1 (e) | 3 (l) | o l l e h |
| 3 | 2 | 2 | stop, l is not less than r |

**Brute force first:** build a new string by looping from the end: `out += s[i]`. That is O(n) and fine. There is no slow brute force here; the interviewer is checking clean code and whether you know strings are immutable.

**Optimised approach in plain English:** strings cannot be changed, so split into an array of characters. Put one pointer at each end, swap, move inward, and stop when they meet. Join back into a string. For words, trim the ends, split on one-or-more spaces, reverse the word array, and join with one space.

**Solution:**

```js
function reverseString(s) {
  const chars = s.split('');
  let l = 0;
  let r = chars.length - 1;
  while (l < r) {
    [chars[l], chars[r]] = [chars[r], chars[l]];
    l++;
    r--;
  }
  return chars.join('');
}

function reverseWords(sentence) {
  return sentence.trim().split(/\s+/).reverse().join(' ');
}
```

**What this code does, line by line:**

1. `s.split('')` turns the string into an array, because `s[0] = 'x'` does nothing on a JS string.
2. `l` and `r` start at both ends.
3. The destructuring line `[a, b] = [b, a]` swaps two items without a temp variable.
4. Both pointers move inward, and the loop stops when they meet or cross.
5. `join('')` builds the final string.
6. In `reverseWords`, `trim()` removes outer spaces and `split(/\s+/)` splits on one or more spaces, so `"I  love"` gives `["I", "love"]` with no empty words.

**Dry run** of `reverseWords("  I love   Bengaluru ")`: after `trim` → `"I love   Bengaluru"`; after split → `["I", "love", "Bengaluru"]`; after reverse → `["Bengaluru", "love", "I"]`; after join → `"Bengaluru love I"`.

**Edge cases:** empty string → `""` (the loop never runs). One character → same string. Only spaces in `reverseWords`: `"   ".trim()` is `""`, and `"".split(/\s+/)` gives `[""]`, so the result is `""` — correct. Emoji (like a thumbs-up) are 2 code units; `split('')` breaks them. Use `[...s]` to split by real characters.

**Time and space:** time O(n) for both, each character is touched a constant number of times. Space O(n), because strings are immutable, so we need an array copy.

**Follow-ups the interviewer asks next:**

1. *"Do it with recursion."* `rev(s) = s === '' ? '' : rev(s.slice(1)) + s[0]`. It works, but it is O(n²) because `slice` copies the string each time, and it can overflow the stack for long strings. Say this trade-off.
2. *"Reverse each word but keep word order."* Split on spaces, map each word through `reverseString`, and join with a space: `"I love"` → `"I evol"`.
3. *"Why does `s.split('')` break emoji?"* JS strings are UTF-16, and emoji use two code units. The spread `[...s]` splits by Unicode code points, so each emoji stays whole.

> **Say it in the interview (30 sec):** "JS strings are immutable, so I split into an array. I keep two pointers at the ends, swap, and move inward until they meet — O(n) time, O(n) space for the copy. For words, I trim, split on one-or-more spaces so extra spaces disappear, reverse the array and join with a single space. If emoji matter, I split with the spread operator."

## Q3. Check whether a string is a palindrome, ignoring case and non-letters
`★★★ Must-know` · `Asked ~75/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai`

**Problem:** `"A man, a plan, a canal: Panama"` → `true`. `"race a car"` → `false`. A palindrome reads the same forwards and backwards.

**What is tested:** two pointers, string cleaning with a regex (pattern for text), and asking the right question first: "should I ignore case, spaces and punctuation?"

**Pattern:** two pointers, opposite ends (C4).

**Visual idea:** after cleaning, `"amanaplanacanalpanama"`. Compare the outer pair, then move in.

```mermaid
flowchart LR
  A["Raw string"] --> B["lowercase"]
  B --> C["remove non a-z 0-9"]
  C --> D["l and r compare, move inward"]
  D --> E{"Any mismatch?"}
  E -->|"yes"| F["false"]
  E -->|"no"| G["true"]
```

**Brute force first:** `clean === clean.split('').reverse().join('')`. It is O(n) time but makes two extra copies. It is acceptable in Round 1 — say it first, then offer the two-pointer version that stops at the first mismatch.

**Optimised approach in plain English:** lower-case the string and remove anything that is not a letter or digit. Then put one pointer at each end. If the two characters differ, return false at once. If they match, move both inward. If the pointers meet, it is a palindrome.

**Solution:**

```js
function isPalindrome(s) {
  const clean = s.toLowerCase().replace(/[^a-z0-9]/g, '');
  let l = 0;
  let r = clean.length - 1;
  while (l < r) {
    if (clean[l] !== clean[r]) return false;
    l++;
    r--;
  }
  return true;
}
```

**What this code does, line by line:**

1. `toLowerCase()` makes `A` and `a` equal.
2. `/[^a-z0-9]/g` matches every character that is **not** a lowercase letter or digit; `replace` removes them all (`g` means global, all matches).
3. `l` and `r` start at both ends of the cleaned string.
4. On the first mismatch we return false — no need to check the rest.
5. If the loop finishes, every pair matched, so return true.

**Dry run** on `"race a car"` → clean `"raceacar"` (8 chars):

| Step | l (char) | r (char) | Match? |
|---|---|---|---|
| 1 | 0 (r) | 7 (r) | yes |
| 2 | 1 (a) | 6 (a) | yes |
| 3 | 2 (c) | 5 (c) | yes |
| 4 | 3 (e) | 4 (a) | no, return false |

**Edge cases:** empty string or only punctuation → clean is `""` → true (an empty string reads the same both ways; confirm with the interviewer). One character → true. Numbers like `"12321"` → true.

**Time and space:** time O(n) for cleaning plus at most n/2 comparisons. Space O(n) for the cleaned copy. Follow-up 1 makes it O(1) space.

**Follow-ups the interviewer asks next:**

1. *"Do it with O(1) extra space."* Skip the cleaning copy. Move `l` forward while `s[l]` is not a letter or digit, and `r` backward likewise, then compare lower-cased characters. Same O(n) time, no new string.
2. *"Valid palindrome if you can delete at most one character."* On the first mismatch, try two options: skip the left char or skip the right char, and check if either remaining part is a palindrome. Still O(n).
3. *"Is a number a palindrome without converting to string?"* Reverse the number with `% 10` and `Math.floor(x / 10)` in a loop, then compare. Negative numbers are never palindromes because of the minus sign.

> **Say it in the interview (30 sec):** "First I confirm we ignore case and punctuation. I lower-case and strip non-alphanumerics with a regex. Then two pointers from both ends: on any mismatch I return false immediately; if they meet, it's a palindrome. O(n) time. If you want O(1) space, I skip invalid characters with the pointers instead of building a clean copy."

## Q4. Check if a string of brackets is valid: ()[]{}
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU · US`

**Problem:** `"({[]})"` → `true`. `"(]"` → `false`. `"(("` → `false`. Valid means every opening bracket is closed by the same type, in the right order.

**What is tested:** do you recognise the stack pattern, and do you handle the two tricky cases: a closing bracket with nothing to match, and opening brackets left over at the end.

**Pattern:** stack (C7).

**Visual idea:** see the step table in C7 for `"({[]})"`. Here is a failing case, `"([)]"`:

| Step | Char | Top of stack | Action |
|---|---|---|---|
| 1 | ( | — | push |
| 2 | [ | ( | push |
| 3 | ) | [ | `[` does not match `)`, return false |

**Brute force first:** repeatedly remove `"()"`, `"[]"` and `"{}"` from the string until nothing changes; valid if the string becomes empty. It works, but each pass is O(n) and there can be n/2 passes, so O(n²).

**Optimised approach in plain English:** walk the string once. Push every opening bracket. For a closing bracket, pop the top and check it is the matching opener. If not (or the stack is empty), return false. At the end, the stack must be empty, or some bracket was never closed.

**Solution:**

```js
function isValidParentheses(s) {
  const pairs = { ')': '(', ']': '[', '}': '{' };
  const stack = [];
  for (const ch of s) {
    if (ch in pairs) {
      if (stack.pop() !== pairs[ch]) return false;
    } else {
      stack.push(ch);
    }
  }
  return stack.length === 0;
}
```

**What this code does, line by line:**

1. `pairs` maps each closing bracket to its opener. Looking up by the closer makes the check one line.
2. `ch in pairs` is true only for closing brackets.
3. `stack.pop()` removes the top. On an empty stack it returns `undefined`, which never equals an opener, so `")"` correctly returns false.
4. Opening brackets are pushed.
5. The final check catches leftovers like `"(("`.

**Dry run** on `"{[]}"`: push `{` → push `[` → `]` pops `[`, match → `}` pops `{`, match → stack empty → true.

**Edge cases:** empty string → true (nothing to match). Odd length → always false (you can add `if (s.length % 2) return false` as a quick exit). Only closers `"))"` → false on the first char. Other characters (letters) — ask: ignore them or reject? This code pushes them, which would make the answer false.

**Time and space:** time O(n), one pass with O(1) stack operations. Space O(n) in the worst case, like `"(((((("`.

**Follow-ups the interviewer asks next:**

1. *"Ignore letters, like code `if (a[0]) { x(); }`."* Only push opening brackets and only check closing brackets; skip every other character. That is a two-line change.
2. *"Return the minimum number of brackets to add to make it valid."* For one type `()`, keep a counter of open brackets and a counter of unmatched closers; the answer is their sum. No stack needed.
3. *"Where is this used in real life?"* Linters, JSON parsers and template engines check nesting this way. A config validator in a CI pipeline can reject a broken YAML or JSON file before deploy.

> **Say it in the interview (30 sec):** "The latest opening bracket must close first, which is last-in-first-out, so I use a stack. I push openers. For a closer, I pop and compare with a map from closer to opener; a mismatch or an empty stack means invalid. At the end the stack must be empty. One pass, O(n) time and O(n) space."

Run it: `npm run test:m1-dsa-basic`

## Q5. Check if two strings are anagrams of each other
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: Dubai · EU`

**Problem:** `"anagram"` and `"nagaram"` → `true`. `"rat"` and `"car"` → `false`. Anagrams have the same letters with the same counts, in any order.

**What is tested:** counting with a map, the early length check, and comparing the sort approach (O(n log n)) with the count approach (O(n)).

**Pattern:** hash map, counting shape (C3).

**Visual idea:** add 1 for each letter of `s`, subtract 1 for each letter of `t`. Every count must end at 0.

| Phase | Letters | Counts after |
|---|---|---|
| count s = "rat" | r, a, t | {r: 1, a: 1, t: 1} |
| t = "car", 'c' | c | c would go to −1 → return false |

**Brute force first:** sort both strings and compare: `[...s].sort().join('') === [...t].sort().join('')`. It is short and correct, O(n log n). Say it first — many service-company interviewers accept it — then offer the O(n) count.

**Optimised approach in plain English:** if lengths differ, they cannot be anagrams. Count each letter of `s` in a map. Then for each letter of `t`, subtract one. If any count goes below zero, `t` has a letter that `s` does not have enough of. Because the lengths are equal, no count can stay above zero, so we can return true.

**Solution:**

```js
function isAnagram(s, t) {
  if (s.length !== t.length) return false;
  const counts = new Map();
  for (const ch of s) counts.set(ch, (counts.get(ch) || 0) + 1);
  for (const ch of t) {
    const next = (counts.get(ch) || 0) - 1;
    if (next < 0) return false;
    counts.set(ch, next);
  }
  return true;
}
```

**What this code does, line by line:**

1. Length check first: different lengths can never be anagrams. It is O(1) and saves work.
2. `counts` maps each letter to how many times it appears in `s`.
3. The first loop counts `s`.
4. The second loop subtracts for each letter of `t`. A letter missing from `s` gives `0 - 1 = -1`.
5. Any negative count means `t` has too many of that letter, so return false.
6. Equal lengths and no negatives means every count is exactly 0, so return true.

**Dry run** on `"anagram"` / `"nagaram"`: after counting `s`: {a: 3, n: 1, g: 1, r: 1, m: 1}. Subtracting `n, a, g, a, r, a, m` brings each to 0 without going negative → true.

**Edge cases:** both empty → true. Different case (`"Listen"`, `"Silent"`) — ask; usually lower-case both first. Spaces (`"dormitory"`, `"dirty room"`) — ask; usually remove spaces first. Unicode letters work with `Map` and `for...of`.

**Time and space:** time O(n). Space O(k), where k is the number of different characters — O(1) if the alphabet is fixed at 26 letters.

**Follow-ups the interviewer asks next:**

1. *"Only lowercase a–z — can you avoid a Map?"* Use an array of 26 zeros and index with `ch.charCodeAt(0) - 97`. It is faster and clearly O(1) space.
2. *"Group a list of words into anagram groups."* That is Q14 — use the sorted word (or a 26-count key) as a map key.
3. *"Find all anagram positions of p inside s."* Use a fixed sliding window of length `p.length` with letter counts (C5); compare counts as the window moves. O(n).

> **Say it in the interview (30 sec):** "If the lengths differ, it's false right away. Then I count each letter of the first string in a map and subtract for the second. If any count goes negative, the second string has an extra letter, so false. Equal lengths with no negatives means all counts are zero. That's O(n) time versus O(n log n) for sorting, with O(1) space for a fixed alphabet."

Run it: `npm run test:m1-dsa-basic`

## Q6. Find the most frequent character in a string (and print every character's count)
`★★★ Must-know` · `Asked ~65/100 (est.)` · `India: Service · GCC` · `Also: Dubai`

**Problem:** `"hello world"` → most frequent is `'l'` with count 3. Also asked as "print the frequency of each character" or "count each word in a sentence".

**What is tested:** the frequency-map template, tie handling, and whether you ignore spaces. Very common in service-company online tests and Round 1 calls.

**Pattern:** hash map, counting shape (C3).

**Visual idea:** one pass fills the map. After the loop it holds `{ h: 1, e: 1, l: 3, o: 2, w: 1, r: 1, d: 1 }`. The "best so far" changes only when a count beats the current best: h (1) → l (2) → l (3).

```mermaid
flowchart LR
  A["Next char"] --> B{"Space?"}
  B -->|"yes"| A
  B -->|"no"| C["count = old count + 1"]
  C --> D{"count more than best?"}
  D -->|"yes"| E["best = this char"]
  D -->|"no"| A
  E --> A
```

**Brute force first:** for each character, loop over the whole string again to count it, and keep the best. That is O(n²). For a 1 lakh-character log line, that is far too slow.

**Optimised approach in plain English:** walk the string once. Skip spaces. Increase the count of each character in a map. Each time a count becomes bigger than the best count so far, update the best character. At the end you have both the full frequency map and the winner, in one pass.

**Solution:**

```js
function mostFrequentChar(s) {
  const freq = new Map();
  let best = '';
  let bestCount = 0;
  for (const ch of s) {
    if (ch === ' ') continue;
    const count = (freq.get(ch) || 0) + 1;
    freq.set(ch, count);
    if (count > bestCount) {
      best = ch;
      bestCount = count;
    }
  }
  return { char: best, count: bestCount, freq };
}
```

**What this code does, line by line:**

1. `freq` holds the count of each character.
2. `best` and `bestCount` track the winner while we count, so we do not need a second loop.
3. `continue` skips spaces. Ask the interviewer whether spaces count.
4. Each character's count goes up by one.
5. We use `>` (not `>=`), so on a tie the character that **reached** that count first wins.
6. We return the winner and the whole map, which also answers "print every count".

**Dry run** on `"hello world"`:

| Char | Count after | bestCount after | best |
|---|---|---|---|
| h | 1 | 1 | h |
| e | 1 | 1 | h |
| l | 1 | 1 | h |
| l | 2 | 2 | l |
| o | 1 | 2 | l |
| (space) | skipped | 2 | l |
| w, o, r | 1, 2, 1 | 2 | l |
| l | 3 | 3 | l |
| d | 1 | 3 | l |

**Edge cases:** empty string → `{ char: '', count: 0 }`. Tie like `"aabb"` — ask the rule; this code returns `'a'` (reached 2 first). Case — `'A'` and `'a'` are different unless you lower-case first.

**Time and space:** time O(n), one pass. Space O(k) for k different characters.

**Follow-ups the interviewer asks next:**

1. *"On a tie, return the alphabetically smallest."* Change the check to `count > bestCount || (count === bestCount && ch < best)`.
2. *"Most frequent word in a paragraph."* Lower-case, split on `/\W+/` (non-word characters), filter empty strings, then run the same counting loop over words.
3. *"Using `reduce`?"* `[...s].reduce((m, c) => m.set(c, (m.get(c) || 0) + 1), new Map())` builds the same map. It is shorter but harder to read in an interview; mention both.

> **Say it in the interview (30 sec):** "I walk the string once with a frequency map and track the best character as I go, so there's no second loop. I skip spaces and use strict greater-than, so on a tie the first character to reach the top count wins — I'd confirm that rule with you. O(n) time, O(k) space for k distinct characters."

## Q7. Remove duplicates from an array (sorted in place, and unsorted keeping order)
`★★★ Must-know` · `Asked ~65/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: —`

**Problem:** (a) sorted, in place: `[1, 1, 2, 3, 3]` → return 3, and the first 3 slots become `[1, 2, 3]`. (b) unsorted, keep first-seen order: `[3, 1, 3, 2, 1]` → `[3, 1, 2]`.

**What is tested:** the read/write two-pointer pattern for in-place work, and the `Set` approach for unsorted data. Interviewers often ask "and without `new Set()`?" right after you use it.

**Pattern:** two pointers, same direction (C4) for sorted; hash set (C3) for unsorted.

**Visual idea** for sorted `[1, 1, 2, 3, 3]`:

| read | nums[read] | Compare with nums[write − 1] | write after | Array |
|---|---|---|---|---|
| 1 | 1 | same as 1, skip | 1 | 1 1 2 3 3 |
| 2 | 2 | new, copy to 1 | 2 | 1 2 2 3 3 |
| 3 | 3 | new, copy to 2 | 3 | 1 2 3 3 3 |
| 4 | 3 | same as 3, skip | 3 | 1 2 3 3 3 |

**Brute force first:** for each item, check if it already exists in the output with `out.includes(x)`. That is a hidden O(n²) (C2). Or `[...new Set(arr)]`, which is O(n) and fine — but the interviewer then asks for the in-place version.

**Optimised approach in plain English:** for sorted data, duplicates sit next to each other. Keep a `write` pointer for the next free slot. Scan with `read`. When `nums[read]` differs from the last kept value (`nums[write - 1]`), copy it to `write` and move `write` forward. For unsorted data, keep a `Set` of seen values and push only unseen ones.

**Solution:**

```js
function removeDuplicatesSorted(nums) {
  if (nums.length === 0) return 0;
  let write = 1;
  for (let read = 1; read < nums.length; read++) {
    if (nums[read] !== nums[write - 1]) {
      nums[write] = nums[read];
      write++;
    }
  }
  return write; // first `write` items are unique
}

function uniqueInOrder(arr) {
  const seen = new Set();
  const out = [];
  for (const x of arr) {
    if (!seen.has(x)) {
      seen.add(x);
      out.push(x);
    }
  }
  return out;
}
```

**What this code does, line by line:**

1. Empty array has 0 unique items.
2. `write = 1` because the first item is always kept.
3. `read` scans from index 1.
4. Compare with `nums[write - 1]`, the last **kept** value — not `nums[read - 1]`, which may already be overwritten in other variants.
5. Copy the new value to the `write` slot and move `write`.
6. Return the count of unique items; the interviewer reads `nums.slice(0, write)`.
7. `uniqueInOrder` uses a `Set` for O(1) "seen?" checks and keeps the first-seen order.

**Dry run** of `uniqueInOrder([3, 1, 3, 2, 1])`: 3 new → out [3]; 1 new → [3, 1]; 3 seen, skip; 2 new → [3, 1, 2]; 1 seen, skip. Result `[3, 1, 2]`.

**Edge cases:** empty → 0 or `[]`. All the same `[5, 5, 5]` → 1. No duplicates → unchanged. Objects: `Set` compares by reference, so two `{id: 1}` objects are both kept — dedupe by a key like `id` instead.

**Time and space:** sorted version O(n) time, O(1) extra space. Unsorted version O(n) time, O(n) space for the set.

**Follow-ups the interviewer asks next:**

1. *"Allow each value at most twice."* Compare with `nums[write - 2]` instead of `nums[write - 1]`, and start `write` at 2. The same template handles "at most K".
2. *"Remove duplicate objects by `id`."* Keep a `Set` of seen ids, or build `new Map(arr.map(o => [o.id, o]))` and take `.values()` — the Map version keeps the **last** object per id.
3. *"Return only values that appear once."* Count with a frequency map first (C3), then filter values whose count is 1.

> **Say it in the interview (30 sec):** "If the array is sorted, duplicates are neighbours, so I use read and write pointers in place: I copy a value only when it differs from the last kept one. O(n) time, O(1) extra space. If it's unsorted and order matters, I use a Set of seen values — O(n) time and space. I avoid `includes` inside a loop because that is a hidden O(n²)."

## Q8. Find the largest and second largest number in an array in one pass
`★★★ Must-know` · `Asked ~65/100 (est.)` · `India: Service · GCC` · `Also: Dubai`

**Problem:** `[12, 35, 1, 10, 34, 1]` → largest 35, second largest 34. `[10, 10, 9]` → second largest 9 (distinct values). `[5, 5, 5]` → no second largest (`null`).

**What is tested:** careful variable updates in one loop, and the duplicate trap. Many candidates sort and take `arr[n - 2]`, which fails on duplicates and is O(n log n).

**Pattern:** single pass with two tracking variables (a simple greedy scan).

**Visual idea:**

| n | first before | Rule used | first after | second after |
|---|---|---|---|---|
| 12 | −∞ | n > first | 12 | −∞ |
| 35 | 12 | n > first | 35 | 12 |
| 1 | 35 | neither | 35 | 12 |
| 10 | 35 | neither (10 < 12) | 35 | 12 |
| 34 | 35 | between second and first | 35 | 34 |
| 1 | 35 | neither | 35 | 34 |

**Brute force first:** sort descending and pick index 1. It is O(n log n), and with `[10, 10, 9]` it returns 10, which is wrong if "second largest" means the second distinct value. Also, the default `sort()` compares as strings.

**Optimised approach in plain English:** keep `first` and `second`, both starting at minus infinity. For each number: if it beats `first`, the old `first` becomes `second` and the number becomes `first`. Else if it is between `second` and `first` (strictly smaller than `first`), it becomes `second`. Equal-to-first numbers are ignored, which handles duplicates.

**Solution:**

```js
function secondLargest(nums) {
  let first = -Infinity;
  let second = -Infinity;
  for (const n of nums) {
    if (n > first) {
      second = first;
      first = n;
    } else if (n > second && n < first) {
      second = n;
    }
  }
  return second === -Infinity ? null : second;
}
```

**What this code does, line by line:**

1. `-Infinity` is smaller than every number, so the first value always wins. Starting at 0 would break arrays of negative numbers.
2. If `n` is a new maximum, push the old maximum down to `second` before replacing it. Order of these two lines matters.
3. `n < first` skips duplicates of the maximum, so `[10, 10, 9]` gives 9.
4. If `second` never changed, there is no distinct second value, so return `null`.

**Dry run:** see the visual table above — the answer is 34 after one pass of 6 items.

**Edge cases:** empty or one item → `null`. All equal → `null`. Negative numbers `[-3, -1, -2]` → -2 (this is why we start at `-Infinity`). Mixed types like `"5"` — ask; convert with `Number()` first.

**Time and space:** time O(n), one pass. Space O(1), just two variables.

**Follow-ups the interviewer asks next:**

1. *"Find the Kth largest."* For small K, keep a min-heap of size K (C12, Q35) in O(n log K). Sorting is O(n log n) and also acceptable if n is small — say both.
2. *"Second smallest?"* Mirror it: start at `+Infinity` and flip the comparisons.
3. *"What does `[10, 9, 1].sort()` return?"* `[1, 10, 9]`, because the default sort compares strings. Always pass `(a, b) => a - b`.

> **Say it in the interview (30 sec):** "I avoid sorting — it's O(n log n) and mishandles duplicates. I keep first and second, starting at minus infinity so negatives work. A new maximum pushes the old one down to second. A value strictly between them becomes second, which skips duplicates of the maximum. One pass, O(n) time, O(1) space, and I return null when there's no distinct second value."

## Q9. Find the index of the first non-repeating character in a string
`★★★ Must-know` · `Asked ~60/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU`

**Problem:** `"leetcode"` → `0` (`'l'` appears once). `"loveleetcode"` → `2` (`'v'`). `"aabb"` → `-1`.

**What is tested:** the two-pass counting idea — count first, then find — and why one pass is not enough. Reported often at digital-engineering firms like EPAM and Nagarro.

**Pattern:** hash map, counting shape (C3), two passes.

**Visual idea:** pass 1 fills counts; pass 2 walks the string **in original order** and stops at the first count of 1.

```mermaid
flowchart LR
  A["Pass 1: count every char"] --> B["Pass 2: walk string again"]
  B --> C{"count of s i is 1?"}
  C -->|"yes"| D["Return i"]
  C -->|"no"| B
```

**Brute force first:** for each index `i`, scan the whole string to see if `s[i]` appears elsewhere. O(n²). Fine for 10 characters, too slow for a 1 lakh-character input.

**Optimised approach in plain English:** you cannot know a character is unique until you have seen the whole string, so one pass is not enough. First pass: count every character. Second pass: go through the string from the start and return the first index whose count is 1. If none, return -1.

**Solution:**

```js
function firstUniqueChar(s) {
  const freq = new Map();
  for (const ch of s) freq.set(ch, (freq.get(ch) || 0) + 1);
  for (let i = 0; i < s.length; i++) {
    if (freq.get(s[i]) === 1) return i;
  }
  return -1;
}
```

**What this code does, line by line:**

1. `freq` will hold each character's total count.
2. Pass 1 counts every character (the C3 template).
3. Pass 2 walks by index, in the original order, so the **first** unique one is found first.
4. `=== 1` means the character appears exactly once.
5. `-1` means no unique character exists.

**Dry run** on `"loveleetcode"`: counts are `l: 2, o: 2, v: 1, e: 4, t: 1, c: 1, d: 1`. Pass 2: index 0 `l` (2), index 1 `o` (2), index 2 `v` (1) → return 2.

**Edge cases:** empty string → -1. One character → 0. All repeating → -1. Upper vs lower case are different characters unless you normalise.

**Time and space:** time O(n) — two passes are O(2n) = O(n). Space O(k) for k distinct characters, O(1) for a fixed alphabet.

**Follow-ups the interviewer asks next:**

1. *"Return the character, not the index."* Return `s[i]` instead of `i`, and `null` (or `''`) when none exists. Same logic.
2. *"The input is a live stream of characters. Give the first unique at any moment."* Keep a count map plus a queue of candidates. On each new character, push it, then pop from the queue front while the front's count is above 1. The front is the answer. Each character enters and leaves the queue once, so it is O(1) on average per character.
3. *"Can you do it in one pass?"* Store each character's first index in a `Map` (which keeps insertion order) and mark repeats as -1. Then scan the map (at most k entries) for the first index that is not -1. It is still two loops, but the second is over k, not n.

> **Say it in the interview (30 sec):** "I can't know a character is unique until I've seen the whole string, so I do two passes. First I count every character in a map. Then I walk the string again in order and return the first index whose count is one, or minus one. O(n) time, O(k) space. For a live stream, I'd add a queue of candidates."

Run it: `npm run test:m1-dsa-basic`

## Q10. Flatten a nested array, to a given depth, without using flat()
`★★★ Must-know` · `Asked ~60/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: EU`

**Problem:** `flattenArray([1, [2, [3, [4]]]], 2)` → `[1, 2, 3, [4]]`. With `Infinity` depth → `[1, 2, 3, 4]`. This is a JS question asked inside DSA rounds, because it tests recursion.

**What is tested:** recursion with a depth limit, `Array.isArray`, and knowing that this is how `Array.prototype.flat(depth)` behaves.

**Pattern:** recursion / DFS on a tree (C10) — a nested array is a tree where each inner array is a child.

**Visual idea:**

```mermaid
flowchart TD
  R["outer array, depth 2"] --> A["1: push"]
  R --> B["inner array, depth 1"]
  B --> C["2: push"]
  B --> D["inner array, depth 0"]
  D --> E["push as is: 3 and nested 4"]
```

*What to notice:* when the depth reaches 0, we stop opening arrays and push them whole.

**Brute force first:** `JSON.stringify` then strip brackets, then split — it breaks types (numbers become strings) and cannot respect a depth. Or call `arr.flat(depth)`, which the interviewer has already banned. There is no slow-but-correct brute force; the point is the recursion.

**Optimised approach in plain English:** walk the array. If an item is an array **and** we still have depth left, flatten it with one less depth and push all its items. Otherwise, push the item as it is.

**Solution** (from `JS/02-js-polyfills-and-output-puzzles.js`):

```js
function flattenArray(arr, depth = 1) {
  const out = [];
  for (const item of arr) {
    if (Array.isArray(item) && depth > 0) {
      out.push(...flattenArray(item, depth - 1));
    } else {
      out.push(item);
    }
  }
  return out;
}
```

**What this code does, line by line:**

1. `depth = 1` matches the default of the built-in `flat()`.
2. `Array.isArray(item)` is the safe check; `typeof []` is `'object'` and does not help.
3. `depth > 0` — we are still allowed to open one more level.
4. The recursive call flattens the inner array with one less depth, and the spread `...` pushes each of its items.
5. Anything else (numbers, strings, or arrays when depth is 0) is pushed unchanged.

**Dry run** on `[1, [2, [3, [4]]]]`, depth 2:

| Call | Item | Action |
|---|---|---|
| depth 2 | 1 | push 1 |
| depth 2 | [2, [3, [4]]] | open with depth 1 |
| depth 1 | 2 | push 2 |
| depth 1 | [3, [4]] | open with depth 0 |
| depth 0 | 3 | push 3 |
| depth 0 | [4] | depth 0, push [4] as is |

**Edge cases:** empty array → `[]`. Depth 0 → a shallow copy. `Infinity` depth → fully flat, because `Infinity - 1` is still `Infinity`. Holes in sparse arrays: `for...of` turns them into `undefined`, while the real `flat()` skips them — mention it.

**Time and space:** time O(n), where n is the total number of items at all levels. Space O(n) for the output plus O(d) recursion depth.

**Follow-ups the interviewer asks next:**

1. *"Do it without recursion."* Use a stack of `[item, depth]` pairs. Pop, and if it is an array with depth left, push its children in reverse order; otherwise add to the output. This avoids stack overflow on very deep nesting.
2. *"Spread with 1 lakh items — any risk?"* `out.push(...bigArray)` passes every item as an argument, and very large arrays can throw "Maximum call stack size exceeded". A loop `for (const x of inner) out.push(x)` is safer.
3. *"Flatten an object instead: `{a: {b: 1}}` → `{'a.b': 1}`."* Same recursion, but you build a key path. The repo has `flattenObject` in `03-js-async-machine-coding.js`.

> **Say it in the interview (30 sec):** "A nested array is a tree, so I recurse. For each item, if it's an array and depth is still above zero, I flatten it with depth minus one and spread the result in; otherwise I push it as is. Infinity depth gives a full flatten. O(n) time. For very deep input I'd switch to an explicit stack to avoid stack overflow."

Run it: `npm run test:js-core`

## Q11. Merge two sorted arrays into one sorted array
`★★★ Must-know` · `Asked ~55/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: —`

**Problem:** `[1, 4, 7]` and `[2, 3, 8, 9]` → `[1, 2, 3, 4, 7, 8, 9]`.

**What is tested:** two pointers over two arrays, the "leftover" loops, and knowing this is the merge step of merge sort. It is also the base for merging sorted lists (Q26).

**Pattern:** two pointers, one per array (C4).

**Visual idea:**

| i (a[i]) | j (b[j]) | Smaller | out after |
|---|---|---|---|
| 0 (1) | 0 (2) | 1 | [1] |
| 1 (4) | 0 (2) | 2 | [1, 2] |
| 1 (4) | 1 (3) | 3 | [1, 2, 3] |
| 1 (4) | 2 (8) | 4 | [1, 2, 3, 4] |
| 2 (7) | 2 (8) | 7 | [1, 2, 3, 4, 7] |
| end | 2 (8) | leftovers | [1, 2, 3, 4, 7, 8, 9] |

**Brute force first:** `[...a, ...b].sort((x, y) => x - y)`. Correct and short, but O((n + m) log(n + m)). It ignores that both inputs are already sorted — say it, then do better.

**Optimised approach in plain English:** keep one pointer in each array. Compare the two current items and copy the smaller one to the output, then move that pointer. When one array runs out, copy the rest of the other array — it is already sorted.

**Solution:**

```js
function mergeSortedArrays(a, b) {
  const out = [];
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] <= b[j]) out.push(a[i++]);
    else out.push(b[j++]);
  }
  while (i < a.length) out.push(a[i++]);
  while (j < b.length) out.push(b[j++]);
  return out;
}
```

**What this code does, line by line:**

1. `out` collects the merged result.
2. `i` and `j` point to the next unused item in `a` and `b`.
3. The main loop runs while both arrays still have items.
4. `<=` takes from `a` on a tie, which keeps the merge **stable** (equal items keep their original order).
5. `a[i++]` pushes the item and then moves `i` forward in one expression.
6. The two leftover loops copy whatever remains; only one of them actually runs.

**Dry run:** see the visual table. After 5 comparisons, `a` is used up, and `8, 9` are copied from `b`.

**Edge cases:** one array empty → a copy of the other. Duplicates across arrays → both kept. Different lengths → handled by the leftover loops.

**Time and space:** time O(n + m), each item is copied once. Space O(n + m) for the output.

**Follow-ups the interviewer asks next:**

1. *"Merge in place into `a`, which has empty slots at the end (LeetCode 88)."* Fill from the **back**: compare the last real items of both arrays and write the bigger one at the end of `a`. Going backwards means you never overwrite an item you still need.
2. *"Merge K sorted arrays."* Put the first item of each array in a min-heap (C12). Pop the smallest, then push the next item from the same array. O(N log K) for N total items.
3. *"Remove duplicates while merging."* Before pushing, skip the value if it equals the last item in `out`.

> **Say it in the interview (30 sec):** "Both arrays are already sorted, so I don't re-sort. I keep a pointer in each, push the smaller current item, and move that pointer. Using less-or-equal keeps it stable. When one runs out I copy the rest of the other. O(n + m) time and space. For the in-place version I fill from the back."

## Q12. Find the missing number in an array containing 0 to n
`★★★ Must-know` · `Asked ~50/100 (est.)` · `India: Service · GCC` · `Also: —`

**Problem:** `[3, 0, 1]` → `2` (numbers 0..3, one is missing). `[9, 6, 4, 2, 3, 5, 7, 0, 1]` → `8`.

**What is tested:** spotting the maths shortcut instead of sorting or using a set, and knowing the overflow risk and the XOR alternative.

**Pattern:** maths (sum formula); alternative is hash set (C3).

**Visual idea:** the numbers 0..n add up to `n(n + 1) / 2`. Subtract every number you have; what is left is the missing one.

| Step | Value | Expected after |
|---|---|---|
| start | n = 3 | 3 × 4 / 2 = 6 |
| 1 | − 3 | 3 |
| 2 | − 0 | 3 |
| 3 | − 1 | 2 → answer |

**Brute force first:** for each `k` from 0 to n, check `nums.includes(k)`. That is O(n²). Sorting and finding the gap is O(n log n). A `Set` is O(n) time but O(n) space.

**Optimised approach in plain English:** the array has n items, taken from 0..n, so exactly one value is missing. The full sum is `n(n + 1) / 2`. Subtract each item; the remainder is the missing value. One pass, no extra memory.

**Solution:**

```js
function missingNumber(nums) {
  const n = nums.length;
  let expected = (n * (n + 1)) / 2;
  for (const x of nums) expected -= x;
  return expected;
}

// XOR version: no big sums
function missingNumberXor(nums) {
  let x = nums.length;
  for (let i = 0; i < nums.length; i++) x ^= i ^ nums[i];
  return x;
}
```

**What this code does, line by line:**

1. `n` is the array length; the full range is 0..n, so it has n + 1 numbers.
2. `n * (n + 1) / 2` is the sum of 0..n (the formula a young Gauss is said to have used).
3. Subtracting each present number leaves only the missing one.
4. In the XOR version, `^` (XOR) cancels equal values: `a ^ a = 0`. XOR-ing every index 0..n and every value leaves only the value that has no partner — the missing one.
5. Starting `x` at `nums.length` covers the index `n`, which the loop does not visit.

**Dry run** on `[9, 6, 4, 2, 3, 5, 7, 0, 1]`: n = 9, expected = 45. The values add to 37. 45 − 37 = 8.

**Edge cases:** `[0]` → 1 (n = 1, sum 1, minus 0). `[1]` → 0. Empty array → 0. If numbers can repeat, or more than one is missing, this trick fails — ask first.

**Time and space:** time O(n), one pass. Space O(1).

**Follow-ups the interviewer asks next:**

1. *"What if n is huge and the sum overflows?"* In JS, numbers are exact up to 2⁵³ ≈ 9 × 10¹⁵, so the sum is safe for n up to about 10⁷. In Java or C with 32-bit ints it overflows sooner, which is why XOR is the safer answer.
2. *"Two numbers are missing."* Use both the sum and the sum of squares to get two equations, or XOR everything to get `a ^ b`, then split numbers by one set bit. Or simply use a `Set` — O(n) space but very clear.
3. *"Find the duplicate number in 1..n with one repeat."* Same idea in reverse: actual sum minus expected sum gives the duplicate.

> **Say it in the interview (30 sec):** "Exactly one value from 0 to n is missing, so I use the formula n times n plus one over two for the full sum and subtract every element. What's left is the missing number. One pass, O(1) space. If overflow is a concern, I use XOR of all indexes and values, because equal numbers cancel out."

## Q13. Move all zeroes to the end, keeping the order of the other numbers, in place
`★★★ Must-know` · `Asked ~50/100 (est.)` · `India: Service · GCC · Mid-product` · `Also: —`

**Problem:** `[0, 1, 0, 3, 12]` → `[1, 3, 12, 0, 0]`. Do it in place (no new array) and keep non-zero numbers in their original order.

**What is tested:** the read/write two-pointer pattern, in-place swaps, and stability (keeping the order).

**Pattern:** two pointers, same direction (C4).

**Visual idea:**

| read | nums[read] | Action | write after | Array |
|---|---|---|---|---|
| 0 | 0 | skip | 0 | 0 1 0 3 12 |
| 1 | 1 | swap with 0 | 1 | 1 0 0 3 12 |
| 2 | 0 | skip | 1 | 1 0 0 3 12 |
| 3 | 3 | swap with 1 | 2 | 1 3 0 0 12 |
| 4 | 12 | swap with 2 | 3 | 1 3 12 0 0 |

**Brute force first:** build a new array of non-zeros, then add zeros: `[...nums.filter(x => x !== 0), ...zeros]`. O(n) but O(n) extra space, and the question says "in place". Another brute force — removing each zero with `splice` and pushing it — is O(n²), because `splice` shifts items.

**Optimised approach in plain English:** `write` marks where the next non-zero should go. `read` scans every item. When `read` finds a non-zero, swap it into the `write` slot and move `write`. Zeros naturally collect behind `write`. Because we only move non-zeros forward in the order we meet them, their order stays the same.

**Solution:**

```js
function moveZeroes(nums) {
  let write = 0;
  for (let read = 0; read < nums.length; read++) {
    if (nums[read] !== 0) {
      [nums[write], nums[read]] = [nums[read], nums[write]];
      write++;
    }
  }
  return nums;
}
```

**What this code does, line by line:**

1. `write = 0` — the next non-zero goes to the front.
2. `read` visits every index once.
3. Only non-zero values trigger work.
4. The swap puts the non-zero at `write` and moves whatever was there (a zero, or itself) to `read`.
5. `write++` — the next slot for a non-zero.
6. We return `nums` for convenience; the change happened in place.

**Dry run:** see the table. After one pass, non-zeros 1, 3, 12 are at the front in order.

**Edge cases:** no zeros → each item swaps with itself (harmless). All zeros → nothing moves. Empty → unchanged. To avoid self-swaps, add `if (read !== write)` before swapping.

**Time and space:** time O(n), one pass. Space O(1).

**Follow-ups the interviewer asks next:**

1. *"Minimise writes."* Copy non-zeros forward (`nums[write++] = nums[read]`) and then fill the rest with zeros in a second loop. Or keep the swap but skip it when `read === write`.
2. *"Move all negatives to the front, order does not matter."* Use opposite-end pointers: move `l` while the value is negative, move `r` while positive, then swap. That is the partition step of quicksort.
3. *"Sort an array of only 0, 1 and 2 (Dutch national flag)."* Three pointers: `low`, `mid`, `high`. A 0 swaps to `low`, a 2 swaps to `high`, a 1 just moves `mid`. One pass, O(1) space.

> **Say it in the interview (30 sec):** "I use read and write pointers. Read scans everything; when it finds a non-zero, I swap it into the write position and move write forward. Non-zeros keep their order because I place them in the order I meet them, and the zeros collect at the end. One pass, O(n) time, O(1) space, fully in place."

## Q14. Group a list of words into anagram groups
`★★☆ Should-know` · `Asked ~45/100 (est.)` · `India: Mid-product · GCC` · `Also: US`

**Problem:** `["eat", "tea", "tan", "ate", "nat", "bat"]` → `[["eat", "tea", "ate"], ["tan", "nat"], ["bat"]]` (any order).

**What is tested:** choosing a good **key** for a map, which is the "group by a key" shape. It builds on Q5.

**Pattern:** hash map, group-by shape (C3).

**Visual idea:**

```mermaid
flowchart LR
  A["eat, tea, ate"] --> K1["key aet"]
  B["tan, nat"] --> K2["key ant"]
  C["bat"] --> K3["key abt"]
```

*What to notice:* all anagrams share the same sorted letters, so the sorted word is a perfect group key.

**Brute force first:** compare every word with every other word using `isAnagram`, and put matches together. That is O(n² × k) for n words of length k. Too slow for 10,000 words.

**Optimised approach in plain English:** for each word, sort its letters to make a key. Words that are anagrams get the same key. Put each word in a map under its key. At the end, the map's values are the groups.

**Solution:**

```js
function groupAnagrams(strs) {
  const groups = new Map();
  for (const s of strs) {
    const key = s.split('').sort().join('');
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(s);
  }
  return Array.from(groups.values());
}
```

**What this code does, line by line:**

1. `groups` maps a sorted key to the list of words with that key.
2. For each word, `split → sort → join` gives the key: `"tea"` → `"aet"`. Here the default string sort is correct, because we are sorting letters.
3. Create an empty list the first time we see a key.
4. Add the word to its group.
5. `Array.from(groups.values())` turns the map's lists into an array of arrays.

**Dry run:**

| Word | Key | Map after |
|---|---|---|
| eat | aet | {aet: [eat]} |
| tea | aet | {aet: [eat, tea]} |
| tan | ant | {aet: [...], ant: [tan]} |
| ate | aet | {aet: [eat, tea, ate], ant: [tan]} |
| nat | ant | {..., ant: [tan, nat]} |
| bat | abt | {..., abt: [bat]} |

**Edge cases:** empty list → `[]`. Empty string `""` → its own group with key `""`. Case: `"Tea"` and `"eat"` differ unless you lower-case first.

**Time and space:** time O(n × k log k) for n words of length k (sorting each word). Space O(n × k) to store all words in the map.

**Follow-ups the interviewer asks next:**

1. *"Avoid sorting each word."* Build a key from letter counts: an array of 26 counts joined with `#`, like `"1#0#0#...#1"`. That is O(k) per word, so O(n × k) total.
2. *"Return only groups with more than one word."* Filter the values: `.filter(g => g.length > 1)`.
3. *"Real use?"* Grouping product names or search queries that are spelling variants of each other, before deduplication.

> **Say it in the interview (30 sec):** "Anagrams have the same letters, so sorting each word gives the same key. I use a map from that key to a list of words and return the map's values. That's O(n·k log k). If words are long, I'd build the key from 26 letter counts instead, which makes it O(n·k)."

Run it: `npm run test:m1-dsa-basic`

## Q15. Compress a string like "aabcccccaaa" into "a2b1c5a3"
`★★☆ Should-know` · `Asked ~45/100 (est.)` · `India: Service · GCC` · `Also: —`

**Problem:** `"aabcccccaaa"` → `"a2b1c5a3"`. If the compressed string is not shorter, return the original: `"abc"` → `"abc"`. This is also called run-length encoding.

**What is tested:** counting **runs** (groups of the same character next to each other), the "last group" off-by-one bug, and reading the extra rule about length.

**Pattern:** single pass with a run counter (a simple form of two pointers, C4).

**Visual idea:** walk from i = 1 to i = n. While `s[i]` equals `s[i − 1]`, add 1 to `count`. When it changes (or the string ends), write `s[i − 1] + count` and reset `count` to 1.

```mermaid
flowchart LR
  A["i from 1 to n"] --> B{"s i equals s i minus 1?"}
  B -->|"yes"| C["count plus 1"]
  B -->|"no or end"| D["append char and count, count = 1"]
  C --> A
  D --> A
```

**Brute force first:** for each position, look ahead with an inner loop to count the run, then jump. Done carefully that is still O(n), so there is no slow version; the test is about getting the last run right.

**Optimised approach in plain English:** keep a `count` starting at 1. Compare each character with the one before it. Same → increase count. Different → write the previous character and its count, then reset to 1. Let the loop run one step past the end (`i <= s.length`), so the last run is written too. Finally, return whichever is shorter.

**Solution:**

```js
function compressString(s) {
  let out = '';
  let count = 1;
  for (let i = 1; i <= s.length; i++) {
    if (s[i] === s[i - 1]) {
      count++;
    } else {
      out += s[i - 1] + count;
      count = 1;
    }
  }
  return out.length < s.length ? out : s;
}
```

**What this code does, line by line:**

1. `out` builds the result; `count` is the length of the current run.
2. The loop goes to `i <= s.length`. At `i === s.length`, `s[i]` is `undefined`, which never equals a real character, so the last run is flushed. This removes the classic "forgot the last group" bug.
3. Same character → longer run.
4. Different → write the previous character and its count, then start a new run.
5. Return the shorter one, as the problem asks.

**Dry run** on `"aabcccccaaa"`: runs found in order: a×2, b×1, c×5, a×3 → `"a2b1c5a3"` (8 chars) is shorter than 11, so return it.

**Edge cases:** empty string → `1 <= 0` is false, so the loop never runs; `out` is `""`, which is not shorter than `""`, so we return the original `""`. Single char `"a"` → `"a1"` is longer, so return `"a"`. Runs of 10 or more → `"a12"`; decoding then needs to read multi-digit numbers.

**Time and space:** time O(n). In modern V8, `+=` on strings is efficient; in an interview you can say "or push parts to an array and `join` once". Space O(n) for the output.

**Follow-ups the interviewer asks next:**

1. *"Write the decoder."* Walk the string: read a letter, then read all following digits as a number, then repeat that letter that many times. Watch out for multi-digit counts like `a12`.
2. *"Compress in place in a char array (LeetCode 443)."* Use a read pointer for runs and a write pointer for output; write the digits of the count one by one. Return the new length.
3. *"Where is this used?"* Run-length encoding is used in simple image formats and fax, and the same idea compresses repeated log lines like "message repeated 50 times".

> **Say it in the interview (30 sec):** "I walk once with a run counter. If the current character matches the previous one, I increase the count; otherwise I append the previous character and its count and reset. I loop one step past the end so the last run is flushed. Finally I return the compressed string only if it's shorter. O(n) time and space."

## Q16. Print FizzBuzz from 1 to n
`★★☆ Should-know` · `Asked ~35/100 (est.)` · `India: Service` · `Also: —`

**Problem:** for 1 to n, print `"Fizz"` for multiples of 3, `"Buzz"` for multiples of 5, `"FizzBuzz"` for multiples of both, else the number. For n = 15, the last item is `"FizzBuzz"`.

**What is tested:** order of conditions, the `%` (remainder) operator, and clean code. It still shows up in some service-company online tests as a warm-up. Do not over-think it — finish it in 3 minutes and move on.

**Pattern:** simple loop with conditions.

**Visual idea:** check the **most specific** rule first.

```mermaid
flowchart LR
  A["i"] --> B{"i divisible by 15?"}
  B -->|"yes"| C["FizzBuzz"]
  B -->|"no"| D{"i divisible by 3?"}
  D -->|"yes"| E["Fizz"]
  D -->|"no"| F{"i divisible by 5?"}
  F -->|"yes"| G["Buzz"]
  F -->|"no"| H["the number"]
```

**Brute force first:** the direct loop is already optimal. The common bug is checking `% 3` first, so 15 prints `"Fizz"` and never `"FizzBuzz"`.

**Optimised approach in plain English:** loop from 1 to n. Check 15 first (divisible by both 3 and 5), then 3, then 5, else the number as a string.

**Solution:**

```js
function fizzBuzz(n) {
  const out = [];
  for (let i = 1; i <= n; i++) {
    if (i % 15 === 0) out.push('FizzBuzz');
    else if (i % 3 === 0) out.push('Fizz');
    else if (i % 5 === 0) out.push('Buzz');
    else out.push(String(i));
  }
  return out;
}
```

**What this code does, line by line:**

1. `out` collects results, which is easier to test than `console.log`.
2. The loop runs from 1 to n inclusive (`<=`), a common off-by-one spot.
3. `% 15` first, because 15 is divisible by both 3 and 5.
4. Then `% 3`, then `% 5`.
5. `String(i)` keeps the array type consistent (all strings).

**Dry run:** i = 9 → `"Fizz"`; i = 10 → `"Buzz"`; i = 13 → `"13"`; i = 15 → `"FizzBuzz"`.

**Edge cases:** n = 0 → `[]`. n = 1 → `["1"]`. Negative n → `[]`.

**Time and space:** O(n) time and O(n) space for the output.

**Follow-ups the interviewer asks next:**

1. *"Add 'Jazz' for multiples of 7 without more if-else."* Use a rules array `[[3, 'Fizz'], [5, 'Buzz'], [7, 'Jazz']]`, build the word by concatenating every matching rule, and fall back to the number if the word is empty. This is open for extension (the "O" in SOLID).
2. *"Without using `%`?"* Keep two counters that count up to 3 and 5 and reset; print when they hit their limit.
3. *"Why is this still asked?"* It filters out candidates who cannot write a loop under pressure — finishing it cleanly and quickly is the signal.

> **Say it in the interview (30 sec):** "I loop from 1 to n and check divisibility by 15 first, then 3, then 5, otherwise the number. Checking 15 first avoids the classic bug where 15 prints Fizz. If you want more rules, I'd switch to a rules array and concatenate matching words, so adding a rule doesn't change the loop."

## Round 1 JavaScript checklist (taught in the JS core chapter)

Round 1 at service companies and digital-engineering firms often mixes one DSA question with one or two **JavaScript** questions. Those are taught in depth, with tested code, in [JavaScript Core](../../JS/01-js-core-closures-this-prototypes-qna.md). Use this list to check you have practised each one. Do not skip it: at many Indian service companies, the JS part of Round 1 decides the result more than the DSA part.

| JS Round-1 question | What they check | Where it is taught |
|---|---|---|
| Output order: `setTimeout` vs Promise vs `await` | event loop, microtasks | [JavaScript Core](../../JS/01-js-core-closures-this-prototypes-qna.md) — event loop |
| Closures: counter, loop with `var` vs `let` | scope, closures | [JavaScript Core](../../JS/01-js-core-closures-this-prototypes-qna.md) — closures |
| Write `debounce` and `throttle` | timers, closures, `this` | [JavaScript Core](../../JS/01-js-core-closures-this-prototypes-qna.md) — debounce |
| Polyfills: `map`, `filter`, `reduce`, `bind` | prototypes, `this` | [JavaScript Core](../../JS/01-js-core-closures-this-prototypes-qna.md) — `this` and prototypes |
| Polyfill `Promise.all` / `allSettled` | promises, ordering | [JavaScript Core](../../JS/01-js-core-closures-this-prototypes-qna.md) — promises |
| `promisePool(tasks, limit)` | async concurrency | [JavaScript Core](../../JS/01-js-core-closures-this-prototypes-qna.md) — promise pool |
| Deep clone vs shallow copy | references, `structuredClone` | [JavaScript Core](../../JS/01-js-core-closures-this-prototypes-qna.md) — copying |
| Currying `sum(1)(2)(3)` | closures, functions | [JavaScript Core](../../JS/01-js-core-closures-this-prototypes-qna.md) — currying |
| `==` vs `===` output puzzles | coercion | [JavaScript Core](../../JS/01-js-core-closures-this-prototypes-qna.md) — equality |

**How to read this table:** each row is one question that appears often in Round 1. The middle column is the idea the interviewer is really testing, so if you understand it, small changes to the question will not surprise you. **Key takeaway:** practise these with `npm run test:js-core` and `npm run test:m1-js`, which run the tested versions (`debounce`, `throttle`, `myPromiseAll`, `myPromiseAllSettled`, `promisePool`, `deepClone`, `currySum`, `flattenArray`).

> **Real interview moment:** candidates at mid-size digital-engineering firms often report a pattern: one string question (anagram or first unique character), then "write debounce", then "what will this print?" with a `setTimeout` inside a `for` loop. All three fit in 45 minutes only if each one is practised.

---

# Part C — Round 2 questions (medium: 45–60 minutes)

Round 2 checks that you can pick the right pattern, write it cleanly, and handle follow-ups. The questions below are grouped roughly by how often they are asked in your market. Before each one, try to name the pattern from the problem text alone — that is the real skill being tested.

## Q17. Design and implement an LRU cache with O(1) get and put
`★★★ Must-know` · `Asked ~70/100 (est.)` · `India: GCC · Mid-product · Service` · `Also: EU · US`

**Problem:** build `LRUCache(capacity)` with `get(key)` (return the value, or -1) and `put(key, value)`. When the cache is full, remove the **least recently used** key. Both operations must be O(1). Example with capacity 2: `put(1, 'A')`, `put(2, 'B')`, `get(1)` → `'A'`, `put(3, 'C')` removes key 2, `get(2)` → `-1`.

**What is tested:** choosing data structures for O(1) time, and explaining real caching (Redis `allkeys-lru`, CDN caches). It sits between DSA and machine coding, which is why GCCs and product companies love it.

**Pattern:** hash map + ordering. Classic answer: hash map + doubly linked list (C3, C9). JS shortcut: a `Map` already keeps insertion order.

**Visual idea:**

```mermaid
flowchart LR
  O["Oldest: evict from here"] --> A["key 2"]
  A --> B["key 1"]
  B --> N["Newest: get and put move keys here"]
```

*What to notice:* "recently used" means "moved to the newest end". Eviction always takes the oldest end.

**Brute force first:** store items in an array with a "last used" timestamp. `get` is O(n) to find the key, and eviction is O(n) to find the oldest timestamp. It works, but fails the O(1) requirement.

**Optimised approach in plain English:** a JS `Map` remembers the order in which keys were inserted. On `get`, delete the key and insert it again — now it is the newest. On `put`, if the key exists, delete it first; if the cache is full, delete the **first** key in the map (the oldest). Then insert the new key at the end. Every step is O(1).

**Solution** (from `03-js-async-machine-coding.js`):

```js
class LRUCache {
  constructor(capacity) {
    if (capacity <= 0) throw new Error('Capacity must be > 0');
    this.capacity = capacity;
    this.cache = new Map();
  }

  get(key) {
    if (!this.cache.has(key)) return -1;
    const val = this.cache.get(key);
    this.cache.delete(key);
    this.cache.set(key, val);
    return val;
  }

  put(key, value) {
    if (this.cache.has(key)) {
      this.cache.delete(key);
    } else if (this.cache.size >= this.capacity) {
      const oldestKey = this.cache.keys().next().value;
      this.cache.delete(oldestKey);
    }
    this.cache.set(key, value);
  }
}
```

**What this code does, line by line:**

1. The constructor rejects a capacity of 0 or less, because such a cache could never store anything.
2. `this.cache` is a `Map`; its iteration order is the insertion order, oldest first.
3. `get` returns -1 for a missing key.
4. For a hit, `delete` then `set` moves the key to the newest end. That is the "mark as recently used" step.
5. In `put`, an existing key is deleted first so the new `set` places it at the newest end with the new value.
6. If the key is new and the cache is full, `keys().next().value` is the oldest key — the first one in order. We delete it.
7. Finally `set` inserts the key as the newest.

**Dry run** (capacity 2):

| Operation | Map order after (oldest → newest) | Returns |
|---|---|---|
| put(1, A) | 1 | — |
| put(2, B) | 1, 2 | — |
| get(1) | 2, 1 | A |
| put(3, C) | 1, 3 (2 evicted) | — |
| get(2) | 1, 3 | -1 |

**Edge cases:** capacity 1 → every new key evicts the previous one. `put` on an existing key updates the value and refreshes its position, without evicting anything. Value `undefined` → `get` returns `undefined` (fine, because we check `has`, not the value).

**Time and space:** `get` and `put` are O(1) on average — `Map` `has`, `get`, `set`, `delete` and taking the first key are all constant time. Space O(capacity).

**Follow-ups the interviewer asks next:**

1. *"Do it without relying on Map order."* Use a `Map` from key to node, plus a doubly linked list with dummy `head` and `tail` nodes. On access, unlink the node (fix its `prev` and `next`) and insert it after `head`. Evict `tail.prev`. All pointer changes are O(1). Interviewers at some GCCs insist on this version, so practise it once.
2. *"Add a TTL (time to live) per key."* Store `{ value, expiresAt }`. On `get`, if `Date.now() > expiresAt`, delete and return -1. The repo has `TTLCache` in the same file.
3. *"How is this used in production?"* Redis can evict with `allkeys-lru` (it uses an approximate LRU by sampling keys). In Node services, an in-memory LRU caches hot config or tenant settings per pod, while Redis is the shared cache across pods.

> **Say it in the interview (30 sec):** "I need O(1) lookup and O(1) ordering. In JS, a Map gives both, because it keeps insertion order. On get I delete and re-insert the key to make it newest. On put, if full, I evict the first key in the map, which is the oldest. Everything is O(1). Without Map ordering, I'd use a hash map plus a doubly linked list with dummy head and tail."

Run it: `npm run test:m1-js`

## Q18. Reverse a singly linked list
`★★★ Must-know` · `Asked ~55/100 (est.)` · `India: GCC · Mid-product · Service` · `Also: US`

**Problem:** `1 → 2 → 3 → null` becomes `3 → 2 → 1 → null`. Return the new head.

**What is tested:** careful pointer re-wiring without losing nodes. It is short, but most bugs come from changing `curr.next` before saving it. Interviewers use it to see if you can dry run your own code.

**Pattern:** linked list, three pointers `prev`, `curr`, `next` (C9).

**Visual idea:**

```mermaid
flowchart LR
  P["prev: null"] --- C["curr: 1"]
  C --> T["next: 2"]
  T --> U["3"]
```

At each step: save `next`, point `curr` back to `prev`, then move `prev` and `curr` one step forward.

**Brute force first:** copy values into an array, then walk the list again writing values back in reverse. O(n) time but O(n) extra space, and it swaps values, not nodes — the interviewer will ask for the pointer version.

**Optimised approach in plain English:** walk the list once. For each node: first remember the rest of the list (`next`). Then turn the node's arrow backwards to `prev`. Then step forward: `prev` becomes this node, `curr` becomes the saved `next`. When `curr` is null, `prev` is the new head.

**Solution:**

```js
function reverseList(head) {
  let prev = null;
  let curr = head;
  while (curr) {
    const next = curr.next;
    curr.next = prev;
    prev = curr;
    curr = next;
  }
  return prev;
}
```

**What this code does, line by line:**

1. `prev = null` — the old head will become the tail, which points to `null`.
2. `curr` starts at the head.
3. `const next = curr.next` saves the rest of the list. Without this line, the next step would lose it.
4. `curr.next = prev` reverses this one arrow.
5. `prev = curr` and `curr = next` move both pointers one step forward.
6. When `curr` is `null`, every arrow is reversed, and `prev` is the new head.

**Dry run** on `1 → 2 → 3`:

| Step | curr | next saved | Arrow changed | prev after |
|---|---|---|---|---|
| 1 | 1 | 2 | 1 → null | 1 |
| 2 | 2 | 3 | 2 → 1 | 2 |
| 3 | 3 | null | 3 → 2 | 3 |
| end | null | — | — | return 3 |

**Edge cases:** empty list (`head = null`) → loop never runs, returns `null`. One node → returns the same node, now pointing to `null`. Two nodes → works the same way.

**Time and space:** time O(n), each node visited once. Space O(1), just three pointers.

**Follow-ups the interviewer asks next:**

1. *"Do it recursively."* Reverse the rest of the list first: `const newHead = reverseList(head.next)`. Then `head.next.next = head` and `head.next = null`. Base case: empty or one node returns `head`. It uses O(n) stack space, so the loop version is better for long lists.
2. *"Reverse only positions m to n."* Walk to the node before position m, reverse the next `n - m + 1` nodes with the same loop, then reconnect both ends. A dummy node before the head avoids special cases when m is 1.
3. *"Check if a linked list is a palindrome in O(1) space."* Find the middle with fast/slow pointers (Q22), reverse the second half, compare both halves node by node, then reverse it back to restore the list.

> **Say it in the interview (30 sec):** "I use three pointers. For each node I first save next, then point the node back to prev, then move prev and curr forward. When curr becomes null, prev is the new head. One pass, O(n) time, O(1) space. The key is saving next before changing the arrow, otherwise I lose the rest of the list."

Run it: `npm run test:m1-dsa-basic`

## Q19. Find the contiguous subarray with the largest sum (Kadane's algorithm)
`★★★ Must-know` · `Asked ~55/100 (est.)` · `India: GCC · Mid-product · Service` · `Also: US`

**Problem:** `[-2, 1, -3, 4, -1, 2, 1, -5, 4]` → `6`, from the subarray `[4, -1, 2, 1]`. Contiguous means the items are next to each other.

**What is tested:** the DP idea "best sum ending here" (C14) and the decision "extend the old subarray or start fresh". Also the all-negative trap.

**Pattern:** DP with O(1) state (Kadane's algorithm).

**Visual idea:** at each number, ask one question: "Is the running sum helping me or hurting me?" If the running sum is negative, drop it and start fresh at this number.

```mermaid
flowchart LR
  A["Next number x"] --> B{"curr + x bigger than x?"}
  B -->|"yes"| C["Extend: curr = curr + x"]
  B -->|"no"| D["Restart: curr = x"]
  C --> E["best = max of best and curr"]
  D --> E
```

**Brute force first:** try every start `i` and every end `j`, keeping a running sum. That is O(n²) — about 5 billion steps for 1 lakh items.

**Optimised approach in plain English:** keep `curr`, the best sum of a subarray that **ends at the current index**. For each new number `x`, the best subarray ending here either extends the previous one (`curr + x`) or starts fresh at `x`. Pick the bigger. Track the best `curr` ever seen in `best`.

**Solution:**

```js
function maxSubArray(nums) {
  let curr = nums[0];
  let best = nums[0];
  for (let i = 1; i < nums.length; i++) {
    curr = Math.max(nums[i], curr + nums[i]);
    best = Math.max(best, curr);
  }
  return best;
}
```

**What this code does, line by line:**

1. `curr` and `best` start at the first item, not 0. Starting at 0 would return 0 for `[-3, -1]`, which is wrong — the answer is -1.
2. The loop starts at index 1, because index 0 is already counted.
3. `Math.max(nums[i], curr + nums[i])` — extend or restart. If `curr` was negative, restarting wins.
4. `best` keeps the highest `curr` seen anywhere.
5. Return `best`.

**Dry run:**

| i | x | curr after | best after |
|---|---|---|---|
| 0 | −2 | −2 | −2 |
| 1 | 1 | 1 (restart) | 1 |
| 2 | −3 | −2 | 1 |
| 3 | 4 | 4 (restart) | 4 |
| 4 | −1 | 3 | 4 |
| 5 | 2 | 5 | 5 |
| 6 | 1 | 6 | 6 |
| 7 | −5 | 1 | 6 |
| 8 | 4 | 5 | 6 |

**How to read this table:** the "restart" rows are where the running sum was negative. **Key takeaway:** the best value 6 appears at i = 6, for the subarray from index 3 to 6.

**Edge cases:** all negative `[-3, -1, -2]` → `-1` (the single largest item). One item → that item. Empty array → ask; this code would return `undefined`, so add a guard if needed.

**Time and space:** time O(n), one pass. Space O(1).

**Follow-ups the interviewer asks next:**

1. *"Return the subarray, not just the sum."* Track `start` when you restart (`start = i`), and save `bestStart = start`, `bestEnd = i` whenever `best` improves. Return `nums.slice(bestStart, bestEnd + 1)`.
2. *"Maximum product subarray."* Track both the max and the min product ending here, because a negative times a negative can become the new max. Swap them when `x` is negative.
3. *"Real use?"* "Best period to have been invested" on daily profit/loss data, or the stock problem "buy once, sell once" — which is Kadane on the daily price differences.

> **Say it in the interview (30 sec):** "I keep the best sum of a subarray ending at the current index. For each number, either I extend the previous subarray or restart at this number — whichever is bigger. A negative running sum only hurts, so restarting drops it. I track the overall best separately. I start from the first element, not zero, so all-negative arrays work. O(n) time, O(1) space."

Run it: `npm run test:m1-dsa-basic`

## Q20. Find the length of the longest substring without repeating characters
`★★★ Must-know` · `Asked ~50/100 (est.)` · `India: Mid-product · GCC · Service` · `Also: US`

**Problem:** `"abcabcbb"` → `3` (`"abc"`). `"bbbbb"` → `1`. `"pwwkew"` → `3` (`"wke"`).

**What is tested:** the variable sliding window (C5), and the trick of jumping `left` forward using the last-seen index instead of shrinking one by one.

**Pattern:** sliding window + hash map of last-seen positions.

**Visual idea:**

```mermaid
flowchart LR
  A["right reads ch"] --> B{"ch seen inside window?"}
  B -->|"yes"| C["left jumps to last seen + 1"]
  B -->|"no"| D["window just grows"]
  C --> E["save last seen of ch = right"]
  D --> E
  E --> F["best = max of best and window length"]
```

**Brute force first:** check every substring and test it for repeats with a set. There are about n²/2 substrings, and each check is O(n), so O(n³). Even with early stopping it is O(n²).

**Optimised approach in plain English:** keep a window `[left, right]` with no repeats. Move `right` one step at a time. If the new character was already seen **inside** the current window, move `left` to just after its last position. Save the character's newest position. The window length `right - left + 1` is a candidate answer.

**Solution:**

```js
function lengthOfLongestSubstring(s) {
  const lastSeen = new Map();
  let left = 0;
  let maxLen = 0;
  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    if (lastSeen.has(ch) && lastSeen.get(ch) >= left) {
      left = lastSeen.get(ch) + 1;
    }
    lastSeen.set(ch, right);
    maxLen = Math.max(maxLen, right - left + 1);
  }
  return maxLen;
}
```

**What this code does, line by line:**

1. `lastSeen` maps each character to the last index where it appeared.
2. `left` is the start of the current window with no repeats.
3. `right` moves one step each turn.
4. The check `lastSeen.get(ch) >= left` matters: a character seen **before** the window started is not a repeat inside the window. Without it, `left` could jump backwards, as in `"abba"`.
5. Jump `left` to one past the repeat.
6. Save the newest index of `ch`.
7. Update the best window length.

**Dry run** on `"abcabcbb"`:

| right | ch | left after | Window | maxLen |
|---|---|---|---|---|
| 0 | a | 0 | a | 1 |
| 1 | b | 0 | ab | 2 |
| 2 | c | 0 | abc | 3 |
| 3 | a | 1 | bca | 3 |
| 4 | b | 2 | cab | 3 |
| 5 | c | 3 | abc | 3 |
| 6 | b | 5 | cb | 3 |
| 7 | b | 7 | b | 3 |

**Edge cases:** empty string → 0. All same → 1. All unique → n. `"abba"`: at the last `a`, its last index 0 is before `left` (2), so `left` must not move back — the `>= left` check handles it, and the answer is 2.

**Time and space:** time O(n), each character is read once and `left` only moves forward. Space O(k) for k distinct characters.

**Follow-ups the interviewer asks next:**

1. *"Return the substring itself."* Save `bestStart = left` whenever `maxLen` improves, then return `s.slice(bestStart, bestStart + maxLen)`.
2. *"Longest substring with at most K distinct characters."* Keep a count map of the window. When the map has more than K keys, move `left` forward, decreasing counts and deleting keys that reach 0.
3. *"Why is it O(n) when `left` jumps?"* `left` never moves backwards, and `right` moves n times, so together they move at most 2n steps.

> **Say it in the interview (30 sec):** "It's a variable sliding window. I keep a map of each character's last index. As right moves, if the character was seen inside the current window, I jump left to one past that index. Then I update its last index and the best length. The `>= left` check stops left moving backwards on cases like abba. O(n) time, O(k) space."

Run it: `npm run test:m1-dsa-basic`

## Q21. Merge all overlapping intervals
`★★★ Must-know` · `Asked ~50/100 (est.)` · `India: GCC · Mid-product · Service` · `Also: EU · US`

**Problem:** `[[1, 3], [2, 6], [8, 10], [15, 18]]` → `[[1, 6], [8, 10], [15, 18]]`.

**What is tested:** "sort first", the overlap condition, and `Math.max` for nested intervals (C13). Very common at GCCs because calendar and booking systems need it.

**Pattern:** intervals — sort by start, then one pass.

**Visual idea:** see the merge diagram and the step table in C13. One more case to remember — an interval fully inside another:

| Interval | Last merged | Overlap? | New last |
|---|---|---|---|
| [1, 10] | — | first | [1, 10] |
| [2, 3] | [1, 10] | 2 ≤ 10, yes | [1, max(10, 3)] = [1, 10] |

**Brute force first:** compare every pair; when two overlap, merge them and start again. That can be O(n³) in the worst case. Even a careful pairwise version is O(n²).

**Optimised approach in plain English:** sort by start time. Put the first interval in the result. For each next interval, if its start is at or before the end of the last merged interval, they overlap — stretch the last end to the bigger of the two ends. Otherwise, add it as a new interval.

**Solution** (from `03-js-async-machine-coding.js`):

```js
function mergeIntervals(intervals) {
  if (intervals.length <= 1) return intervals.map((i) => [...i]);
  const sorted = [...intervals].sort((a, b) => a[0] - b[0]);
  const merged = [[...sorted[0]]];

  for (let i = 1; i < sorted.length; i++) {
    const [start, end] = sorted[i];
    const last = merged[merged.length - 1];
    if (start <= last[1]) {
      last[1] = Math.max(last[1], end);
    } else {
      merged.push([start, end]);
    }
  }
  return merged;
}
```

**What this code does, line by line:**

1. For 0 or 1 interval, return copies — nothing to merge, and copying avoids changing the caller's arrays.
2. `[...intervals].sort(...)` sorts a **copy** by start. Sorting in place would change the input, which callers may not expect.
3. `merged` starts with a copy of the first interval.
4. For each next interval, `last` is the most recent merged interval.
5. `start <= last[1]` means overlap (touching intervals like `[1, 2]` and `[2, 3]` merge too).
6. `Math.max` handles nested intervals.
7. No overlap → push a new interval.

**Dry run:** see the table in C13 for `[[1,3],[2,6],[8,10],[15,18]]` → `[[1,6],[8,10],[15,18]]`.

**Edge cases:** empty → `[]`. Unsorted input like `[[8, 10], [1, 3]]` → sorted first, so it works. Touching ends → merged with `<=`; use `<` if the business rule says back-to-back meetings do not overlap.

**Time and space:** time O(n log n) for the sort, plus O(n) for the pass. Space O(n) for the sorted copy and the output.

**Follow-ups the interviewer asks next:**

1. *"Insert a new interval into a sorted, non-overlapping list."* Copy all intervals that end before the new one starts, merge every interval that overlaps it (stretching start and end), then copy the rest. O(n), no sort needed.
2. *"Find free time slots for a meeting."* Merge everyone's busy intervals, then the gaps between consecutive merged intervals are the free slots.
3. *"What if the list is too big for memory?"* Sort externally (or let the database `ORDER BY start`), then stream through and merge in one pass, keeping only the current interval in memory.

> **Say it in the interview (30 sec):** "I sort by start, so any overlap can only be with the last merged interval. For each interval, if its start is at or before the last end, I extend the last end using max — max matters for nested intervals. Otherwise I push a new interval. O(n log n) for the sort, then one O(n) pass."

Run it: `npm run test:m1-js`

## Q22. Detect a cycle in a linked list, and find the middle node
`★★★ Must-know` · `Asked ~45/100 (est.)` · `India: GCC · Mid-product · Service` · `Also: US`

**Problem:** (a) Does the list loop back on itself? `1 → 2 → 3 → (back to 1)` → `true`. (b) Return the middle node of `1 → 2 → 3 → 4 → 5` → node `3`. For an even list `1 → 2 → 3 → 4`, return the **second** middle, node `3`.

**What is tested:** the fast/slow pointer idea (Floyd's algorithm) and the null checks that stop crashes (C9). These two questions are asked together because they use the same loop.

**Pattern:** linked list, fast and slow pointers.

**Visual idea:**

```mermaid
flowchart LR
  A["1"] --> B["2"]
  B --> C["3"]
  C --> D["4"]
  D --> B
```

*What to notice:* in a cycle, fast moves 2 and slow moves 1, so the gap between them shrinks by 1 each step. Fast must land on slow — it cannot jump over it.

**Brute force first:** keep a `Set` of visited nodes; if you see a node twice, there is a cycle. That is O(n) time but O(n) memory. For the middle: count all nodes, then walk `count / 2` steps — two passes.

**Optimised approach in plain English:** start both pointers at the head. Each step, slow moves one node and fast moves two. If fast reaches the end (`null`), there is no cycle, and slow is in the middle. If fast and slow ever point to the same node, there is a cycle.

**Solution:**

```js
function hasCycle(head) {
  let slow = head;
  let fast = head;
  while (fast && fast.next) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow === fast) return true;
  }
  return false;
}

function middleNode(head) {
  let slow = head;
  let fast = head;
  while (fast && fast.next) {
    slow = slow.next;
    fast = fast.next.next;
  }
  return slow;
}
```

**What this code does, line by line:**

1. Both pointers start at the head.
2. `fast && fast.next` — check both before jumping two steps, or `fast.next.next` throws on `null`.
3. Slow moves one, fast moves two.
4. `slow === fast` compares **node identity** (the same object), not values. Two different nodes can share a value.
5. If the loop exits, fast hit the end, so there is no cycle.
6. `middleNode` is the same loop without the meeting check; when fast stops, slow is at the middle.

**Dry run** of `middleNode` on `1 → 2 → 3 → 4` (even length):

| Step | slow | fast | Continue? |
|---|---|---|---|
| start | 1 | 1 | fast.next = 2, yes |
| 1 | 2 | 3 | fast.next = 4, yes |
| 2 | 3 | null | fast is null, stop |

**Result:** node 3, the second middle.

**Edge cases:** empty list → `hasCycle` false, `middleNode` returns `null`. One node → no cycle, middle is that node. A node pointing to itself → `hasCycle` true after one step.

**Time and space:** time O(n) for both — in a cycle, fast catches slow within one loop round. Space O(1).

**Follow-ups the interviewer asks next:**

1. *"Find the node where the cycle starts."* After they meet, move one pointer back to the head. Move both one step at a time; they meet at the cycle start. This follows from the distances: head-to-start equals meeting-point-to-start (going around the loop).
2. *"Return the first middle for even length."* Change the condition to `while (fast.next && fast.next.next)` — fast stops one step earlier, so slow stops at the first middle.
3. *"Remove the Nth node from the end in one pass."* Move a fast pointer N steps ahead, then move both until fast reaches the end; slow is just before the node to remove. Use a dummy head to handle removing the first node.

> **Say it in the interview (30 sec):** "Both use fast and slow pointers. Slow moves one step, fast moves two. If fast reaches null, there's no cycle, and slow is at the middle. If they ever point to the same node, there's a cycle — in a loop the gap shrinks by one each step, so fast can't jump over slow. O(n) time, O(1) space, versus O(n) space with a visited set."

Run it: `npm run test:m1-dsa-basic` (tests `hasCycle`)

## Q23. Count the subarrays whose sum equals K
`★★★ Must-know` · `Asked ~45/100 (est.)` · `India: GCC · Mid-product` · `Also: US`

**Problem:** `nums = [3, 4, 7, 2, -3, 1, 4, 2]`, `k = 7` → `4`. The subarrays are `[3, 4]`, `[7]`, `[7, 2, -3, 1]` and `[1, 4, 2]`. Another short example: `[1, 1, 1]`, `k = 2` → `2`.

**What is tested:** prefix sum + hash map (C6), and knowing **why sliding window fails** here (negative numbers).

**Pattern:** prefix sum + counting map.

**Visual idea:** if the running sum now is `sum`, and earlier it was `sum - k`, then the items in between add up to `k`.

```mermaid
flowchart LR
  A["sum at an earlier point = sum - k"] --> B["items in between add to k"]
  B --> C["sum now"]
```

**Brute force first:** for every start `i`, add items one by one up to every end `j`, and count when the sum is `k`. O(n²) — too slow for 1 lakh items.

**Optimised approach in plain English:** walk once and keep a running sum. Keep a map: "how many times have I seen each running sum so far?". Start the map with `{0: 1}` for the empty prefix. At each step, the number of subarrays ending here with sum `k` equals how many times `sum - k` appeared before. Add that to the answer, then record the current sum.

**Solution:**

```js
function subarraySum(nums, k) {
  const prefixCounts = new Map([[0, 1]]);
  let sum = 0;
  let count = 0;
  for (const n of nums) {
    sum += n;
    count += prefixCounts.get(sum - k) || 0;
    prefixCounts.set(sum, (prefixCounts.get(sum) || 0) + 1);
  }
  return count;
}
```

**What this code does, line by line:**

1. `prefixCounts` starts with sum 0 seen once — the "nothing taken yet" prefix. Without it, subarrays starting at index 0 are missed.
2. `sum` is the running total; `count` is the answer.
3. Add the current number to the running sum.
4. Look up how many earlier prefixes equal `sum - k`; each one marks the start of a valid subarray ending here.
5. Record the current sum **after** the lookup, so a subarray is never empty.

**Dry run** on `[3, 4, 7, 2, -3, 1, 4, 2]`, k = 7:

| n | sum | sum − k | Times seen before | count |
|---|---|---|---|---|
| 3 | 3 | −4 | 0 | 0 |
| 4 | 7 | 0 | 1 | 1 |
| 7 | 14 | 7 | 1 | 2 |
| 2 | 16 | 9 | 0 | 2 |
| −3 | 13 | 6 | 0 | 2 |
| 1 | 14 | 7 | 1 | 3 |
| 4 | 18 | 11 | 0 | 3 |
| 2 | 20 | 13 | 1 | 4 |

**How to read this table:** whenever "times seen before" is above 0, we found subarrays ending at that item. **Key takeaway:** the answer is 4, found in one pass, even though the array has a negative number.

**Edge cases:** k = 0 → counts subarrays that sum to 0 (works the same way). All negatives → still works. Empty array → 0.

**Time and space:** time O(n), one pass with O(1) map operations. Space O(n) for the map.

**Follow-ups the interviewer asks next:**

1. *"Why not a sliding window?"* A window shrinks when the sum is too big, which assumes adding items only grows the sum. With negative numbers, that is false, so the window can miss answers. Prefix sums do not need that assumption.
2. *"Return the longest subarray with sum K."* Store the **first** index of each prefix sum (not the count). At each step, if `sum - k` was seen at index `j`, the length is `i - j`.
3. *"Count subarrays whose sum is divisible by K."* Use `((sum % k) + k) % k` as the map key — two prefixes with the same remainder give a subarray divisible by K. The `+ k` fixes negative remainders in JS.

> **Say it in the interview (30 sec):** "I keep a running sum and a map counting how often each running sum has appeared, starting with zero seen once. At each element, any earlier prefix equal to sum minus k starts a subarray that sums to k, so I add that count. Then I record the current sum. One pass, O(n) time and space. Sliding window fails here because negative numbers break the 'grow or shrink' rule."

Run it: `npm run test:m1-dsa-basic`

## Q24. Return an array where each element is the product of all other elements, without division
`★★★ Must-know` · `Asked ~45/100 (est.)` · `India: GCC · Mid-product` · `Also: US`

**Problem:** `[1, 2, 3, 4]` → `[24, 12, 8, 6]`. Each output is the product of every number except the one at that index. You may not use division, and it should be O(n).

**What is tested:** the prefix/suffix idea (C6 with products), and doing it with O(1) extra space besides the output.

**Pattern:** prefix and suffix products.

**Visual idea:** answer at i = (product of everything **left** of i) × (product of everything **right** of i).

| i | nums[i] | Left product | Right product | Answer |
|---|---|---|---|---|
| 0 | 1 | 1 | 2×3×4 = 24 | 24 |
| 1 | 2 | 1 | 3×4 = 12 | 12 |
| 2 | 3 | 1×2 = 2 | 4 | 8 |
| 3 | 4 | 1×2×3 = 6 | 1 | 6 |

**Brute force first:** for each index, multiply all other numbers. O(n²). The "total product divided by `nums[i]`" trick is O(n) but is banned, and it breaks when an item is 0.

**Optimised approach in plain English:** make two passes over the output array. Left-to-right pass: store in `out[i]` the product of everything to the left. Right-to-left pass: keep a running `suffix` product and multiply it into `out[i]`. After both passes, each `out[i]` holds left × right.

**Solution:**

```js
function productExceptSelf(nums) {
  const out = new Array(nums.length).fill(1);
  let prefix = 1;
  for (let i = 0; i < nums.length; i++) {
    out[i] = prefix;
    prefix *= nums[i];
  }
  let suffix = 1;
  for (let i = nums.length - 1; i >= 0; i--) {
    out[i] *= suffix;
    suffix *= nums[i];
  }
  return out;
}
```

**What this code does, line by line:**

1. `out` starts as all 1s.
2. `prefix` is the product of items **before** index i. We store it, then multiply in `nums[i]` for the next index.
3. After the first loop, `out = [1, 1, 2, 6]` — the left products.
4. `suffix` is the product of items **after** index i, built from the right.
5. `out[i] *= suffix` combines left and right. Then we multiply `nums[i]` into `suffix` for the next index to the left.

**Dry run** of the second loop (out starts as `[1, 1, 2, 6]`):

| i | suffix used | out after | suffix after |
|---|---|---|---|
| 3 | 1 | [1, 1, 2, 6] | 4 |
| 2 | 4 | [1, 1, 8, 6] | 12 |
| 1 | 12 | [1, 12, 8, 6] | 24 |
| 0 | 24 | [24, 12, 8, 6] | 24 |

**Edge cases:** one zero `[1, 0, 3]` → `[0, 3, 0]`; it just works, no special case. Two zeros → all zeros. Two items `[a, b]` → `[b, a]`. Negative numbers → fine.

**Time and space:** time O(n), two passes. Space O(1) extra (the output array does not count, by the usual rule).

**Follow-ups the interviewer asks next:**

1. *"Why not divide the total product?"* It is banned, and it breaks with zeros (division by zero). With exactly one zero, only that index gets a non-zero answer, which needs special handling.
2. *"What about overflow?"* JS numbers lose precision above 2⁵³. For very large products, use `BigInt`, or work with logarithms if an approximate answer is fine.
3. *"Where does this 'left pass, right pass' idea come up again?"* Trapping rain water (Q33) uses "max to the left" and "max to the right", and the candy distribution question uses the same two-pass idea.

> **Say it in the interview (30 sec):** "Each answer is the product of everything to the left times everything to the right. In one forward pass I store the left products in the output. In one backward pass I keep a running right product and multiply it in. Two passes, O(n) time, O(1) extra space, no division — so zeros need no special case."

Run it: `npm run test:m1-dsa-basic`

## Q25. Return the K most frequent elements
`★★★ Must-know` · `Asked ~45/100 (est.)` · `India: GCC · Mid-product · AI-consult` · `Also: US`

**Problem:** `nums = [1, 1, 1, 2, 2, 3]`, `k = 2` → `[1, 2]`.

**What is tested:** counting (C3) plus choosing the best way to pick the top K — sort, heap (C12), or bucket sort. Interviewers want to hear all three with their Big-O.

**Pattern:** frequency map + bucket sort (or heap).

**Visual idea:** a bucket's index is a frequency; each bucket holds the numbers with that frequency.

| Bucket (frequency) | Numbers |
|---|---|
| 1 | [3] |
| 2 | [2] |
| 3 | [1] |
| 4–6 | [] |

Read buckets from the highest frequency down, until you have K numbers: 1, then 2.

**Brute force first:** count with a map, then sort the entries by count: `[...freq].sort((a, b) => b[1] - a[1])`. That is O(n log n) — fine for an interview start. A min-heap of size K is O(n log K).

**Optimised approach in plain English:** count each number. A frequency can be at most n, so make n + 1 buckets, where bucket `c` holds all numbers that appear `c` times. Then walk the buckets from the highest frequency down, collecting numbers until you have K. No sorting needed, so it is O(n).

**Solution:**

```js
function topKFrequent(nums, k) {
  const freq = new Map();
  for (const n of nums) freq.set(n, (freq.get(n) || 0) + 1);
  const buckets = Array.from({ length: nums.length + 1 }, () => []);
  for (const [num, count] of freq.entries()) buckets[count].push(num);
  const res = [];
  for (let i = buckets.length - 1; i >= 0 && res.length < k; i--) {
    for (const num of buckets[i]) {
      res.push(num);
      if (res.length === k) break;
    }
  }
  return res;
}
```

**What this code does, line by line:**

1. Build the frequency map: `{1: 3, 2: 2, 3: 1}`.
2. Make `n + 1` empty buckets. `Array.from` with a function creates a **separate** array for each bucket; `new Array(n).fill([])` would share one array — a classic bug.
3. Put each number into the bucket for its count.
4. Walk from the highest bucket down while we still need numbers.
5. Collect numbers and stop as soon as we have K.

**Dry run:** freq `{1: 3, 2: 2, 3: 1}` → buckets[3] = [1], buckets[2] = [2], buckets[1] = [3]. Walk i = 6, 5, 4 (empty), i = 3 → take 1, i = 2 → take 2, now we have 2 → return `[1, 2]`.

**Edge cases:** k equals the number of distinct values → return all. Ties at the cut-off → any of them is valid unless the interviewer gives a tie rule. Negative numbers → fine, because they are map keys, not indexes.

**Time and space:** time O(n) — counting, bucketing and the walk are each O(n). Space O(n) for the map and buckets.

**Follow-ups the interviewer asks next:**

1. *"Use a heap instead."* Push `[count, num]` pairs into a min-heap ordered by count and pop when the size exceeds K. O(n log K); better than bucket sort when you have a stream and cannot know n in advance.
2. *"Top K frequent words, ties broken alphabetically."* Sort entries by count descending, then by word ascending: `(a, b) => b[1] - a[1] || a[0].localeCompare(b[0])`.
3. *"Top 10 search terms over a live stream of millions."* Exact counts may not fit in memory, so use a Count-Min Sketch (a small fixed-size table that gives approximate counts) plus a heap of size 10, or a Redis sorted set with `ZINCRBY` and `ZREVRANGE`.

> **Say it in the interview (30 sec):** "First I count frequencies in a map. Sorting the counts is O(n log n); a size-K min-heap is O(n log K). But a frequency is at most n, so I can bucket numbers by frequency and read buckets from high to low until I have K — that's O(n). In production for a stream I'd use a heap, or a Redis sorted set."

Run it: `npm run test:m1-dsa-adv`

## Q26. Merge two sorted linked lists
`★★☆ Should-know` · `Asked ~45/100 (est.)` · `India: GCC · Mid-product · Service` · `Also: US`

**Problem:** `1 → 3 → 5` and `2 → 4` → `1 → 2 → 3 → 4 → 5`. Re-use the existing nodes; do not create new ones for each value.

**What is tested:** the **dummy node** trick, which removes the special case for the first node, and pointer handling (C9). It is the linked-list version of Q11.

**Pattern:** linked list + two pointers, with a dummy head.

**Visual idea:**

```mermaid
flowchart LR
  D["dummy"] --> A["1 from l1"]
  A --> B["2 from l2"]
  B --> C["3 from l1"]
  C --> E["4 from l2"]
  E --> F["5: rest of l1"]
```

*What to notice:* `tail` always points to the last node of the merged list, and we return `dummy.next`.

**Brute force first:** copy all values into an array, sort it, and build a new list. O((n + m) log(n + m)) time and O(n + m) extra space, and it ignores that both lists are sorted.

**Optimised approach in plain English:** create a dummy node, and a `tail` pointer at it. While both lists have nodes, attach the smaller head to `tail`, move that list forward, and move `tail` forward. When one list ends, attach the rest of the other in one step. Return `dummy.next`.

**Solution:**

```js
function mergeTwoLists(l1, l2) {
  const dummy = new ListNode(0);
  let tail = dummy;
  while (l1 && l2) {
    if (l1.val <= l2.val) {
      tail.next = l1;
      l1 = l1.next;
    } else {
      tail.next = l2;
      l2 = l2.next;
    }
    tail = tail.next;
  }
  tail.next = l1 || l2;
  return dummy.next;
}
```

**What this code does, line by line:**

1. `dummy` is a fake first node, so we never need "if the result is empty" checks.
2. `tail` is where the next node gets attached.
3. While both lists have nodes, attach the smaller one; `<=` keeps it stable.
4. Move the list we took from, then move `tail` to the node we just attached.
5. `tail.next = l1 || l2` attaches the whole leftover list at once — no loop needed, unlike arrays.
6. `dummy.next` is the real head.

**Dry run:**

| l1 head | l2 head | Attach | Merged so far |
|---|---|---|---|
| 1 | 2 | 1 | 1 |
| 3 | 2 | 2 | 1 → 2 |
| 3 | 4 | 3 | 1 → 2 → 3 |
| 5 | 4 | 4 | 1 → 2 → 3 → 4 |
| 5 | null | rest of l1 | 1 → 2 → 3 → 4 → 5 |

**Edge cases:** one list empty → returns the other. Both empty → `null`. Equal values → taken from `l1` first.

**Time and space:** time O(n + m). Space O(1), because we re-use the nodes.

**Follow-ups the interviewer asks next:**

1. *"Do it recursively."* If `l1.val <= l2.val`, set `l1.next = mergeTwoLists(l1.next, l2)` and return `l1`; otherwise the mirror. It is elegant but uses O(n + m) stack space.
2. *"Merge K sorted lists."* Put each list's head in a min-heap by value (C12), pop the smallest, attach it, and push its `next`. O(N log K) for N total nodes. Merging lists in pairs also gives O(N log K).
3. *"Sort a linked list in O(n log n)."* Merge sort: find the middle with fast/slow pointers (Q22), split, sort both halves recursively, and merge them with this function.

> **Say it in the interview (30 sec):** "I use a dummy node so the first attachment isn't a special case, and a tail pointer. While both lists have nodes, I attach the smaller head and advance. When one runs out, I attach the rest of the other in one step. I return dummy.next. O(n + m) time and O(1) space, because I re-use the existing nodes."

## Q27. Return the level order traversal of a binary tree
`★★★ Must-know` · `Asked ~45/100 (est.)` · `India: GCC · Mid-product · Service` · `Also: US`

**Problem:** for the tree with root 3, children 5 and 10, and 5's children 1 and 8, return `[[3], [5, 10], [1, 8]]` — one inner array per level.

**What is tested:** BFS with a queue (C10), and the "level size" trick that separates one level from the next. Many tree questions (right side view, zigzag, average of levels) are small changes to this one.

**Pattern:** tree BFS.

**Visual idea:**

```mermaid
flowchart TD
  A["Level 0: 3"] --> B["Level 1: 5"]
  A --> C["Level 1: 10"]
  B --> D["Level 2: 1"]
  B --> E["Level 2: 8"]
```

**Brute force first:** compute each node's depth with DFS, store `[depth, value]` pairs, then group by depth. It works in O(n), but it is longer and harder to explain than BFS, which visits levels in order naturally.

**Optimised approach in plain English:** put the root in a queue. While the queue is not empty, note how many nodes it has right now — that is exactly one level. Remove that many nodes, record their values in one list, and add their children to the back of the queue. The children form the next level.

**Solution:**

```js
function levelOrder(root) {
  if (!root) return [];
  const res = [];
  const queue = [root];
  while (queue.length) {
    const size = queue.length;
    const level = [];
    for (let i = 0; i < size; i++) {
      const node = queue.shift();
      level.push(node.val);
      if (node.left) queue.push(node.left);
      if (node.right) queue.push(node.right);
    }
    res.push(level);
  }
  return res;
}
```

**What this code does, line by line:**

1. An empty tree has no levels.
2. The queue starts with the root.
3. `size = queue.length` is taken **before** the inner loop, so children added during the loop belong to the next level.
4. `shift()` removes the oldest node (first in, first out).
5. Record the value, then queue the left and right children if they exist.
6. After `size` nodes, one level is complete; push it to `res`.

**Dry run:**

| Round | Queue at start | size | level | Queue at end |
|---|---|---|---|---|
| 1 | [3] | 1 | [3] | [5, 10] |
| 2 | [5, 10] | 2 | [5, 10] | [1, 8] |
| 3 | [1, 8] | 2 | [1, 8] | [] |

**Edge cases:** empty tree → `[]`. Only a root → `[[root.val]]`. A tree shaped like a line → one node per level.

**Time and space:** time O(n) in theory. `shift()` is O(n) on big arrays, so for huge trees use a head index (`queue[head++]`) instead. Space O(w), where w is the widest level (up to n/2 for a full tree).

**Follow-ups the interviewer asks next:**

1. *"Right side view."* Same BFS; from each level, take only the last value. Or DFS visiting right before left and recording the first node seen at each depth.
2. *"Zigzag order."* Same BFS; reverse `level` on every second round (or insert at the front for odd levels).
3. *"Why is `shift()` a concern?"* It moves every remaining item one place left, so it is O(n) per call. For interview-sized trees it is fine; for big inputs, keep a `head` index into the array and never remove items.

> **Say it in the interview (30 sec):** "Level order is BFS with a queue. At the start of each round I note the queue size — that's exactly one level. I pop that many nodes, collect their values, and push their children, which form the next level. O(n) time, O(width) space. For big trees I'd use a head index instead of shift."

Run it: `npm run test:m1-dsa-adv`

## Q28. Find the maximum depth and the diameter of a binary tree
`★★☆ Should-know` · `Asked ~40/100 (est.)` · `India: GCC · Mid-product · Service` · `Also: US`

**Problem:** for root 1, children 2 and 3, and 2's children 4 and 5: max depth is `3`. Diameter (the longest path between any two nodes, counted in edges) is `3`: 4 → 2 → 1 → 3.

**What is tested:** basic recursion (C10), and the trick of returning one thing (height) while updating another (the best diameter) in an outer variable.

**Pattern:** tree DFS with a "global best".

**Visual idea:**

```mermaid
flowchart TD
  A["1"] --> B["2"]
  A --> C["3"]
  B --> D["4"]
  B --> E["5"]
```

*What to notice:* the longest path passes through node 1: two edges down the left (to 4) plus one edge down the right (to 3).

**Brute force first:** for diameter, compute the height of left and right at **every** node separately. Each height call is O(n), so the total is O(n²) for a tree shaped like a line.

**Optimised approach in plain English:** depth: a node's depth is 1 + the bigger depth of its children. Diameter: at each node, the longest path **through** that node is `left height + right height`. Compute heights bottom-up once, and at each node update a global `best` with that sum.

**Solution:**

```js
function maxDepth(root) {
  if (!root) return 0;
  return 1 + Math.max(maxDepth(root.left), maxDepth(root.right));
}

function diameterOfBinaryTree(root) {
  let best = 0;
  function height(node) {
    if (!node) return 0;
    const l = height(node.left);
    const r = height(node.right);
    best = Math.max(best, l + r);
    return 1 + Math.max(l, r);
  }
  height(root);
  return best;
}
```

**What this code does, line by line:**

1. `maxDepth`: an empty tree has depth 0; otherwise 1 for this node plus the deeper child.
2. `diameterOfBinaryTree` keeps `best` outside the helper, so every call can update it.
3. `height` returns the number of nodes on the longest downward path from `node`.
4. `l + r` is the number of **edges** on the longest path that bends at this node (each child height counts its edges up to this node).
5. Update `best`, then return the height to the parent.

**Dry run** of `height`:

| Node | l | r | l + r (best) | Returns |
|---|---|---|---|---|
| 4 | 0 | 0 | 0 | 1 |
| 5 | 0 | 0 | 0 | 1 |
| 2 | 1 | 1 | 2 | 2 |
| 3 | 0 | 0 | 2 | 1 |
| 1 | 2 | 1 | 3 | 3 |

**Edge cases:** empty tree → depth 0, diameter 0. One node → depth 1, diameter 0. The longest path may **not** pass through the root (for example a huge left subtree) — the global `best` handles that.

**Time and space:** time O(n), each node visited once. Space O(h) for recursion.

**Follow-ups the interviewer asks next:**

1. *"Is the tree balanced?"* Same height function, but return -1 when the two child heights differ by more than 1, and pass -1 upward. O(n), single pass.
2. *"Maximum path sum (values can be negative)."* Same shape: at each node, `node.val + max(0, left) + max(0, right)` updates the best, and you return `node.val + max(0, left, right)`. The repo has `maxPathSum` in `02-advanced-dsa-trees-graphs-dp.js`.
3. *"Minimum depth."* Careful: a node with only one child is not a leaf. Use BFS and return the level of the first leaf found — it stops early on wide trees.

> **Say it in the interview (30 sec):** "Max depth is one plus the deeper child, with zero for null. For diameter, the longest path through a node is left height plus right height, so I compute heights bottom-up once and update a global best at every node. That avoids recomputing heights and keeps it O(n) time, O(h) space."

## Q29. Check whether a binary tree is a valid binary search tree
`★★☆ Should-know` · `Asked ~40/100 (est.)` · `India: GCC · Mid-product` · `Also: US`

**Problem:** root 2 with children 1 and 3 → `true`. Root 5 with left 1 and right 4 (which has children 3 and 6) → `false`, because 4 is on the right of 5 but smaller than 5.

**What is tested:** whether you know the BST rule applies to the **whole subtree**, not just parent and child. Checking only `left < node < right` is the classic wrong answer.

**Pattern:** tree DFS passing down a valid range (min, max).

**Visual idea:**

```mermaid
flowchart TD
  A["5, range -inf to inf"] --> B["1, range -inf to 5"]
  A --> C["4, range 5 to inf: FAIL"]
  C --> D["3"]
  C --> E["6"]
```

*What to notice:* every node on the right of 5 must be bigger than 5. Node 4 breaks that, even though 3 < 4 < 6 looks fine locally.

**Brute force first:** do an in-order traversal (left, node, right) into an array, then check that the array is strictly increasing. That is correct and O(n), but uses O(n) extra memory. It is a good fallback answer.

**Optimised approach in plain English:** each node must sit inside a range. The root's range is (−∞, +∞). Going left, the upper limit becomes the parent's value. Going right, the lower limit becomes the parent's value. If any node falls outside its range, the tree is not a BST.

**Solution:**

```js
function isValidBST(root, min = -Infinity, max = Infinity) {
  if (!root) return true;
  if (root.val <= min || root.val >= max) return false;
  return isValidBST(root.left, min, root.val) &&
    isValidBST(root.right, root.val, max);
}
```

**What this code does, line by line:**

1. Default limits are −∞ and +∞ for the root.
2. An empty subtree is valid.
3. The node must be strictly inside `(min, max)`; `<=` and `>=` reject duplicates. Ask if duplicates are allowed.
4. The left child gets the same `min` but a new `max` (this node's value).
5. The right child gets a new `min` (this node's value) and the same `max`.
6. `&&` stops early as soon as one side fails.

**Dry run** on the failing tree:

| Node | min | max | Inside? |
|---|---|---|---|
| 5 | −∞ | +∞ | yes |
| 1 | −∞ | 5 | yes |
| 4 | 5 | +∞ | no → return false |

**Edge cases:** empty tree → true. One node → true. Duplicates → this code rejects them; change one side to `<` if the rule allows duplicates on one side. Values at `Number.MAX_SAFE_INTEGER` → fine with `Infinity` limits (in Java, people use `Long` or `null` for this reason).

**Time and space:** time O(n), each node checked once. Space O(h) for recursion.

**Follow-ups the interviewer asks next:**

1. *"Do it with in-order traversal and O(1) extra memory besides recursion."* Do an in-order walk and keep only the previous value; if any value is not bigger than the previous one, return false.
2. *"Find the Kth smallest value in a BST."* In-order traversal visits values in sorted order, so count nodes during the walk and stop at the Kth.
3. *"Why do databases use B-trees, not BSTs?"* A B-tree node holds many keys, so the tree is very short (3–4 levels for millions of rows), which means fewer disk reads. A BST can become tall and unbalanced.

> **Say it in the interview (30 sec):** "Checking only parent and child is not enough — the rule covers whole subtrees. So I pass a valid range down: going left the upper bound becomes the parent's value, going right the lower bound does. Any node outside its range fails. O(n) time, O(h) space. An in-order walk that must be strictly increasing is the alternative."

Run it: `npm run test:m1-dsa-adv`

## Q30. Count the number of islands in a grid of '1' (land) and '0' (water)
`★★☆ Should-know` · `Asked ~40/100 (est.)` · `India: GCC · Mid-product` · `Also: US`

**Problem:** grid below → `2`. An island is a group of `'1'` cells connected up, down, left or right (not diagonally).

```text
1 1 0 0
1 0 0 1
0 0 1 1
```

**What is tested:** seeing a grid as a graph (C11), DFS/BFS with a "visited" mark, and boundary checks.

**Pattern:** graph DFS on a grid ("flood fill").

**Visual idea:** scan cells left to right. When you hit unvisited land, count one island and "sink" the whole island so you never count it again.

```mermaid
flowchart LR
  A["Scan each cell"] --> B{"Cell is 1?"}
  B -->|"no"| A
  B -->|"yes"| C["count plus 1"]
  C --> D["DFS: turn this cell and all connected 1s into 0"]
  D --> A
```

**Brute force first:** for every land cell, BFS to find its island and store all its cells in a list; for later cells, check whether they are already in some list. Checking lists is slow (O(cells²)). Marking cells directly is the fix.

**Optimised approach in plain English:** walk every cell. When you find a `'1'`, that is a new island, so add 1 to the count. Then run DFS from it: change the cell to `'0'` and visit its four neighbours, sinking every connected land cell. Later scans will see only water there.

**Solution:**

```js
function numIslands(grid) {
  const rows = grid.length;
  const cols = grid[0]?.length || 0;
  let count = 0;

  function dfs(r, c) {
    if (r < 0 || r >= rows || c < 0 || c >= cols || grid[r][c] !== '1') return;
    grid[r][c] = '0';
    dfs(r + 1, c);
    dfs(r - 1, c);
    dfs(r, c + 1);
    dfs(r, c - 1);
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] === '1') {
        count++;
        dfs(r, c);
      }
    }
  }
  return count;
}
```

**What this code does, line by line:**

1. `grid[0]?.length || 0` handles an empty grid safely (optional chaining).
2. `dfs` stops at the edges or at water — this single line is the base case.
3. `grid[r][c] = '0'` marks the cell visited by sinking it, so no separate visited set is needed.
4. The four calls spread to up, down, left and right.
5. The double loop finds each island's first cell; each one adds 1 and sinks the island.

**Dry run** on the grid above:

| Cell found | Action | Cells sunk | count |
|---|---|---|---|
| (0, 0) | new island | (0,0), (1,0), (0,1) | 1 |
| (1, 3) | new island | (1,3), (2,3), (2,2) | 2 |
| others | all water now | — | 2 |

**Edge cases:** empty grid → 0. All water → 0. All land → 1. The input is changed in place — if the caller needs it, copy first or use a `visited` set.

**Time and space:** time O(R × C), each cell is visited a constant number of times. Space O(R × C) in the worst case for the recursion stack (a grid full of land).

**Follow-ups the interviewer asks next:**

1. *"Do not modify the input."* Keep a `Set` of visited `"r,c"` strings, or a boolean grid of the same size.
2. *"Size of the largest island."* Make `dfs` return 1 + the sum of the four calls (0 for water), and keep the maximum.
3. *"The grid is 5000 × 5000 — any risk?"* Deep recursion can overflow the call stack. Use BFS with a queue or DFS with your own stack array.

> **Say it in the interview (30 sec):** "I treat the grid as a graph where each land cell connects to its four neighbours. I scan every cell; when I find land, I count a new island and flood-fill it with DFS, turning every connected land cell to water so it's never counted again. O(rows × cols) time. For huge grids I'd use BFS with an explicit queue to avoid stack overflow."

Run it: `npm run test:m1-dsa-adv`

## Q31. Count the ways to climb n stairs; then solve House Robber
`★★☆ Should-know` · `Asked ~40/100 (est.)` · `India: GCC · Mid-product · Service` · `Also: US`

**Problem:** (a) you can climb 1 or 2 steps at a time; how many ways to reach stair n? n = 5 → `8`. (b) House Robber: you cannot rob two houses next to each other; maximise money. `[2, 7, 9, 3, 1]` → `12` (2 + 9 + 1).

**What is tested:** the DP method from C14 — state, choice, recurrence, base case — on the two most common "first DP" questions.

**Pattern:** 1-D dynamic programming with two variables.

**Visual idea:** see the climbing-stairs table and the repeated-work tree in C14. For House Robber, at each house the choice is:

```mermaid
flowchart LR
  A["House i with money m"] --> B["Rob it: best without previous + m"]
  A --> C["Skip it: best so far"]
  B --> D["Keep the bigger"]
  C --> D
```

**Brute force first:** recursion that tries both choices at every step: `ways(n) = ways(n - 1) + ways(n - 2)`. It is O(2ⁿ), because the same sub-answers are recomputed (C14 picture). n = 45 already takes seconds.

**Optimised approach in plain English:** stairs: `dp[i] = dp[i - 1] + dp[i - 2]`, and we only need the last two values. House Robber: keep two numbers — `take` (best total if we robbed the current house) and `skip` (best total if we did not). For each house: new `take` = old `skip` + money; new `skip` = max(old `skip`, old `take`).

**Solution:**

```js
function climbStairs(n) {
  if (n <= 2) return n;
  let prev2 = 1;
  let prev1 = 2;
  for (let i = 3; i <= n; i++) {
    const curr = prev1 + prev2;
    prev2 = prev1;
    prev1 = curr;
  }
  return prev1;
}

function rob(houses) {
  let skip = 0;
  let take = 0;
  for (const money of houses) {
    const newTake = skip + money;
    skip = Math.max(skip, take);
    take = newTake;
  }
  return Math.max(skip, take);
}
```

**What this code does, line by line:**

1. `climbStairs` is explained line by line in C14.
2. In `rob`, `skip` = best total where the **previous** house was not robbed; `take` = best total where it was.
3. `newTake = skip + money` — we can rob this house only if we skipped the previous one.
4. `skip = Math.max(skip, take)` — if we skip this house, we keep the better of the two earlier states.
5. We compute `newTake` first, because the next line overwrites `skip`.
6. The answer is the better of the two final states.

**Dry run** of `rob([2, 7, 9, 3, 1])`:

| money | skip after | take after |
|---|---|---|
| 2 | 0 | 2 |
| 7 | 2 | 7 |
| 9 | 7 | 11 |
| 3 | 11 | 10 |
| 1 | 11 | 12 |

**How to read this table:** `take` at 9 is 11 (2 + 9). At 1, `take` = 11 + 1 = 12. **Key takeaway:** max(11, 12) = 12.

**Edge cases:** stairs n = 0 → ask (usually 1 way or invalid); n = 1 → 1. Robber: empty list → 0; one house → its money; all zero → 0.

**Time and space:** both are O(n) time and O(1) space.

**Follow-ups the interviewer asks next:**

1. *"Steps of 1, 2 or 3."* `dp[i] = dp[i-1] + dp[i-2] + dp[i-3]`, keeping three variables.
2. *"Houses are in a circle (first and last are neighbours)."* Run `rob` twice — once without the last house, once without the first — and take the bigger answer.
3. *"Top-down version?"* Write a recursive `f(i)` with a `memo` Map. If `memo` has `i`, return it; otherwise compute `f(i - 1) + f(i - 2)`, save it in `memo`, and return it. It is the same O(n) time, but it also uses O(n) recursion stack space.

> **Say it in the interview (30 sec):** "Both are 1-D DP. For stairs, the last step was one or two, so ways(n) = ways(n−1) + ways(n−2), and I keep only two variables. For House Robber, at each house I either rob it — best-when-skipped-previous plus this money — or skip it and keep the better earlier total. O(n) time, O(1) space, versus exponential plain recursion."

## Q32. Find all unique triplets that sum to zero (3Sum)
`★★☆ Should-know` · `Asked ~40/100 (est.)` · `India: GCC · Mid-product` · `Also: US`

**Problem:** `[-1, 0, 1, 2, -1, -4]` → `[[-1, -1, 2], [-1, 0, 1]]`. No duplicate triplets in the output.

**What is tested:** reducing 3Sum to "fix one + two pointers" (C4), and the duplicate-skipping logic, which is where most candidates fail.

**Pattern:** sort + fix one number + two pointers.

**Visual idea:** sorted `[-4, -1, -1, 0, 1, 2]`. Fix `i`; then `l` and `r` search the rest for a pair summing to `-sorted[i]`.

| i (value) | l (value) | r (value) | Sum | Action |
|---|---|---|---|---|
| 1 (−1) | 2 (−1) | 5 (2) | 0 | save [−1, −1, 2], l++, r-- |
| 1 (−1) | 3 (0) | 4 (1) | 0 | save [−1, 0, 1], l++, r-- |
| 2 (−1) | — | — | — | same as i = 1, skip |
| 3 (0) | 4 (1) | 5 (2) | 3 | too big, r--, stop |

**Brute force first:** three nested loops over all triplets, and a `Set` of sorted triplet strings to remove duplicates. O(n³).

**Optimised approach in plain English:** sort the array. For each index `i`, skip it if it equals the previous value (to avoid duplicate triplets). Then use two pointers on the part after `i`: if the sum is 0, save it and move both pointers past equal values; if too small, move `l` right; if too big, move `r` left.

**Solution:**

```js
function threeSum(nums) {
  const sorted = [...nums].sort((a, b) => a - b);
  const res = [];
  for (let i = 0; i < sorted.length - 2; i++) {
    if (i > 0 && sorted[i] === sorted[i - 1]) continue;
    let l = i + 1;
    let r = sorted.length - 1;
    while (l < r) {
      const sum = sorted[i] + sorted[l] + sorted[r];
      if (sum === 0) {
        res.push([sorted[i], sorted[l], sorted[r]]);
        while (l < r && sorted[l] === sorted[l + 1]) l++;
        while (l < r && sorted[r] === sorted[r - 1]) r--;
        l++;
        r--;
      } else if (sum < 0) {
        l++;
      } else {
        r--;
      }
    }
  }
  return res;
}
```

**What this code does, line by line:**

1. Sort a copy numerically (never the default string sort).
2. `i` stops 2 before the end, so `l` and `r` always have room.
3. Skip an `i` with the same value as the previous one — its triplets were already found.
4. `l` and `r` start just after `i` and at the end.
5. On a match, save it, then skip equal neighbours on both sides so the same triplet is not saved again.
6. Then move both pointers inward to look for the next pair.
7. Too small → bigger `l`; too big → smaller `r` (the sorted order makes this correct).

**Dry run:** see the visual table. With i = 0 (−4), every sum stays negative, so `l` walks to the end without a match.

**Edge cases:** fewer than 3 items → `[]`. All zeros `[0, 0, 0, 0]` → `[[0, 0, 0]]` once, thanks to the skips. No answer → `[]`.

**Time and space:** time O(n²) — sorting is O(n log n), and each `i` runs an O(n) two-pointer pass. Space O(n) for the sorted copy (O(1) extra if sorting in place is allowed).

**Follow-ups the interviewer asks next:**

1. *"3Sum closest to a target."* Same loop, but track the sum with the smallest `Math.abs(sum - target)` instead of only exact matches.
2. *"4Sum."* Add one more outer loop with the same duplicate skip; O(n³). In general, kSum = (k − 2) loops + two pointers.
3. *"Can you beat O(n²)?"* Not in general for 3Sum; O(n²) is the accepted answer. Say so confidently instead of searching for a trick.

> **Say it in the interview (30 sec):** "I sort, then fix one number and solve two-sum on the rest with two pointers, since the array is sorted. To avoid duplicate triplets, I skip an index equal to the previous one, and after a match I skip equal neighbours on both pointers. O(n²) time, which is the expected bound for 3Sum."

Run it: `npm run test:m1-dsa-basic`

## Q33. Compute how much rain water is trapped between bars (Trapping Rain Water)
`★★☆ Should-know` · `Asked ~35/100 (est.)` · `India: GCC · Mid-product` · `Also: US`

**Problem:** heights `[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]` → `6` units of water.

**What is tested:** the insight "water above a bar = min(max on left, max on right) − bar height", then making it O(1) space with two pointers.

**Pattern:** two pointers with running maximums (C4).

**Visual idea:** water at a bar depends on the **shorter** of the tallest walls on its two sides. With two pointers, the side with the smaller wall is the one we can safely settle.

```mermaid
flowchart LR
  A["Compare h at l and h at r"] --> B{"left bar shorter?"}
  B -->|"yes"| C["Left side settled: water = leftMax - h at l, l++"]
  B -->|"no"| D["Right side settled: water = rightMax - h at r, r--"]
```

**Brute force first:** for each bar, scan left for the max and right for the max, then add `min(leftMax, rightMax) - height`. O(n²). A better middle step: precompute `leftMax[]` and `rightMax[]` arrays — O(n) time, O(n) space.

**Optimised approach in plain English:** keep `l` and `r` at both ends with `leftMax` and `rightMax`. If `height[l] < height[r]`, there is a wall on the right at least as tall as `height[l]`, so the water at `l` depends only on `leftMax`. Update `leftMax`, add `leftMax - height[l]`, move `l`. Otherwise do the mirror on the right.

**Solution:**

```js
function trap(height) {
  let l = 0;
  let r = height.length - 1;
  let leftMax = 0;
  let rightMax = 0;
  let water = 0;
  while (l < r) {
    if (height[l] < height[r]) {
      leftMax = Math.max(leftMax, height[l]);
      water += leftMax - height[l];
      l++;
    } else {
      rightMax = Math.max(rightMax, height[r]);
      water += rightMax - height[r];
      r--;
    }
  }
  return water;
}
```

**What this code does, line by line:**

1. Two pointers at both ends; two running maximums; the total `water`.
2. If the left bar is shorter, the right side has a wall at least that tall, so only `leftMax` limits the water at `l`.
3. Update `leftMax` first. If this bar is the new max, it holds 0 water (`leftMax - height[l]` = 0).
4. Add the water above this bar and move inward.
5. Otherwise, do the same on the right side.

**Dry run** (key rows only; l/r are indexes):

| l | r | Side | Max used | water after |
|---|---|---|---|---|
| 2 | 10 | left, h = 0 | leftMax 1 | 1 |
| 3 | 9 | right, h = 1 | rightMax 2 | 2 |
| 4 | 7 | left, h = 1 | leftMax 2 | 3 |
| 5 | 7 | left, h = 0 | leftMax 2 | 5 |
| 6 | 7 | left, h = 1 | leftMax 2 | 6 |

**How to read this table:** the other steps add 0 water (they are walls). **Key takeaway:** the total is 6, matching the expected answer.

**Edge cases:** fewer than 3 bars → 0. Strictly increasing or decreasing → 0 (no valley). All equal → 0.

**Time and space:** time O(n), each pointer moves inward only. Space O(1).

**Follow-ups the interviewer asks next:**

1. *"Explain why moving the smaller side is safe."* If `height[l] < height[r]`, then `rightMax >= height[r] > height[l]`, so the right wall is never the limit for `l`. The water at `l` is fully decided by `leftMax`.
2. *"Container with most water (two lines, max area)."* Also two pointers from both ends: area = `min(h[l], h[r]) × (r − l)`; always move the shorter line inward.
3. *"Solve it with a stack."* Keep a decreasing stack of indexes; when a taller bar comes, pop the bottom of a valley and add water bounded by the new bar and the new top. Also O(n).

> **Say it in the interview (30 sec):** "Water above a bar is the smaller of the tallest walls on each side, minus the bar's height. With two pointers, whichever side is shorter is already limited by its own running max, because the other side has a taller wall. So I settle that side, add its water, and move inward. O(n) time, O(1) space."

Run it: `npm run test:m1-dsa-basic`

## Q34. For each day, how many days until a warmer temperature? (Daily Temperatures)
`★★☆ Should-know` · `Asked ~35/100 (est.)` · `India: GCC · Mid-product` · `Also: US`

**Problem:** `[73, 74, 75, 71, 69, 72, 76, 73]` → `[1, 1, 4, 2, 1, 1, 0, 0]`. Use 0 when no warmer day comes.

**What is tested:** recognising "next greater element" and using a monotonic stack (C7) instead of O(n²).

**Pattern:** monotonic decreasing stack of indexes.

**Visual idea:** days wait on the stack until a warmer day arrives and "answers" them.

| i | Temp | Popped (answered) | Stack temps after |
|---|---|---|---|
| 0 | 73 | — | 73 |
| 1 | 74 | day 0 (wait 1) | 74 |
| 2 | 75 | day 1 (wait 1) | 75 |
| 3 | 71 | — | 75, 71 |
| 4 | 69 | — | 75, 71, 69 |
| 5 | 72 | day 4 (1), day 3 (2) | 75, 72 |
| 6 | 76 | day 5 (1), day 2 (4) | 76 |
| 7 | 73 | — | 76, 73 |

**Brute force first:** for each day, scan forward until a warmer day. O(n²) for a long decreasing run.

**Optimised approach in plain English:** keep a stack of days that are still waiting for a warmer day; their temperatures are decreasing from bottom to top. For each new day, pop every waiting day that is colder, and write the distance. Then push the new day. Days left on the stack never get a warmer day, so they stay 0.

**Solution:**

```js
function dailyTemperatures(temps) {
  const res = new Array(temps.length).fill(0);
  const stack = []; // indices
  for (let i = 0; i < temps.length; i++) {
    while (stack.length && temps[i] > temps[stack[stack.length - 1]]) {
      const idx = stack.pop();
      res[idx] = i - idx;
    }
    stack.push(i);
  }
  return res;
}
```

**What this code does, line by line:**

1. `res` starts with zeros — the default for "no warmer day".
2. The stack holds **indexes**, so we can compute the wait `i - idx`.
3. While today is warmer than the day on top, that day's answer is found.
4. Pop it and store the distance.
5. Push today; it now waits for its own warmer day.

**Dry run:** see the visual table. Day 2 (75) waits until day 6 (76), so its answer is 6 − 2 = 4.

**Edge cases:** one day → `[0]`. Strictly decreasing → all zeros. Equal temperatures → not warmer (strict `>`), so they keep waiting.

**Time and space:** time O(n) — each index is pushed once and popped at most once. Space O(n) for the stack.

**Follow-ups the interviewer asks next:**

1. *"Next greater element in a circular array."* Loop `i` from 0 to `2n − 1` and use `i % n`; push only in the first round.
2. *"Stock span: how many consecutive previous days had a price at or below today's?"* Same monotonic stack, but look **backwards**: pop smaller-or-equal prices and the span is `i - (index on top after popping)`.
3. *"Largest rectangle in a histogram."* An increasing stack; when a shorter bar arrives, pop and compute the area of the popped bar using the new top as its left border. O(n).

> **Say it in the interview (30 sec):** "This is next-greater-element, so I use a monotonic stack of indexes with decreasing temperatures. For each day, I pop every colder day on the stack — today is their answer, so the wait is today's index minus theirs. Then I push today. Each index is pushed and popped once, so it's O(n) time, O(n) space."

Run it: `npm run test:m1-dsa-basic`

## Q35. Find the Kth largest element in an array
`★★☆ Should-know` · `Asked ~40/100 (est.)` · `India: GCC · Mid-product · Service` · `Also: US`

**Problem:** `[3, 2, 1, 5, 6, 4]`, k = 2 → `5`. `[3, 2, 3, 1, 2, 4, 5, 5, 6]`, k = 4 → `4`. Duplicates count separately.

**What is tested:** the size-K min-heap idea (C12) and knowing three answers: sort, heap, and quickselect.

**Pattern:** heap / top-K.

**Visual idea:** the step table in C12 traces k = 2 on the first example. For the second example, the heap's contents (shown sorted) after each item:

| Item | Heap (size ≤ 4) after |
|---|---|
| 3, 2, 3, 1 | {1, 2, 3, 3} |
| 2 | {2, 2, 3, 3} (1 removed) |
| 4 | {2, 3, 3, 4} |
| 5 | {3, 3, 4, 5} |
| 5 | {3, 4, 5, 5} |
| 6 | {4, 5, 5, 6} → top is 4 |

**Brute force first:** `[...nums].sort((a, b) => b - a)[k - 1]`. O(n log n). Perfectly fine to say first — many service-company interviewers accept it.

**Optimised approach in plain English:** keep a min-heap of at most K items. Push each number; if the heap has more than K items, remove the smallest. At the end, the heap holds the K largest numbers, and its top (the smallest of them) is the Kth largest.

**Solution** (uses the `MinHeap` class from `02-advanced-dsa-trees-graphs-dp.js`):

```js
function findKthLargest(nums, k) {
  const heap = new MinHeap();
  for (const n of nums) {
    heap.push(n);
    if (heap.size > k) heap.pop();
  }
  return heap.pop();
}
```

**What this code does, line by line:**

1. A default `MinHeap` keeps the smallest number on top.
2. Push every number: O(log K).
3. If the heap grows past K, drop its smallest — it cannot be among the K largest.
4. After the loop, the top is the Kth largest; `pop()` returns it.

**Dry run:** see the table — the final heap `{4, 5, 5, 6}` has top 4.

**Edge cases:** k = 1 → the maximum. k = n → the minimum. k > n → invalid; return `undefined` or throw, and say which. Duplicates → counted separately, as the example shows.

**Time and space:** time O(n log K). Space O(K).

**Follow-ups the interviewer asks next:**

1. *"Can you do better on average?"* Quickselect: partition like quicksort around a pivot, then recurse only into the side that holds index `n − k`. Average O(n), worst case O(n²); a random pivot makes the worst case very unlikely.
2. *"The data is a stream and K is small."* The heap is the right choice: it holds only K items and handles each new number in O(log K), while sorting needs all data at once.
3. *"JS has no heap — what do you do in a live round?"* Say so, then either write a short heap (about 30 lines) or, if n is small, sort and explain that in production you would use a heap from a library.

> **Say it in the interview (30 sec):** "Sorting is O(n log n) and fine for small n. Better: a min-heap capped at K. I push each number and pop when the size exceeds K, so the heap keeps the K largest and its top is the Kth largest — O(n log K) time, O(K) space, and it works on streams. Quickselect gives O(n) on average if needed."

## Q36. Search for a target in a rotated sorted array
`★★☆ Should-know` · `Asked ~40/100 (est.)` · `India: GCC · Mid-product` · `Also: US`

**Problem:** `[4, 5, 6, 7, 0, 1, 2]`, target `0` → `4`. Target `3` → `-1`. The array was sorted, then rotated at an unknown point. Must be O(log n).

**What is tested:** binary search (C8) when the array is not fully sorted — the insight that **one half is always sorted**.

**Pattern:** modified binary search.

**Visual idea:**

```mermaid
flowchart TD
  A["Look at mid"] --> B{"Left half sorted? nums l at most nums mid"}
  B -->|"yes"| C{"target inside left range?"}
  C -->|"yes"| D["r = mid - 1"]
  C -->|"no"| E["l = mid + 1"]
  B -->|"no, right half sorted"| F{"target inside right range?"}
  F -->|"yes"| G["l = mid + 1"]
  F -->|"no"| H["r = mid - 1"]
```

**Brute force first:** a linear scan with `indexOf` — O(n). Or find the rotation point with one binary search, then binary search the correct half — O(log n) but two searches and more code.

**Optimised approach in plain English:** at each step, look at `mid`. Either the left half (`l..mid`) or the right half (`mid..r`) is sorted. Find which one. If the target lies inside the sorted half's range, search there; otherwise search the other half.

**Solution:**

```js
function searchRotated(nums, target) {
  let l = 0;
  let r = nums.length - 1;
  while (l <= r) {
    const mid = Math.floor((l + r) / 2);
    if (nums[mid] === target) return mid;
    if (nums[l] <= nums[mid]) {
      if (nums[l] <= target && target < nums[mid]) r = mid - 1;
      else l = mid + 1;
    } else {
      if (nums[mid] < target && target <= nums[r]) l = mid + 1;
      else r = mid - 1;
    }
  }
  return -1;
}
```

**What this code does, line by line:**

1. Standard binary search bounds and loop.
2. Return `mid` if it is the target.
3. `nums[l] <= nums[mid]` means the left half is sorted (`<=` handles `l === mid`).
4. If the target is in `[nums[l], nums[mid])`, go left; otherwise go right.
5. Otherwise the right half is sorted. If the target is in `(nums[mid], nums[r]]`, go right; otherwise go left.
6. Return -1 if the range becomes empty.

**Dry run** for target 0:

| l | r | mid (value) | Sorted half | Decision |
|---|---|---|---|---|
| 0 | 6 | 3 (7) | left [4..7] | 0 not in it → l = 4 |
| 4 | 6 | 5 (1) | left [0..1] | 0 in [0, 1) → r = 4 |
| 4 | 4 | 4 (0) | — | found, return 4 |

**Edge cases:** not rotated → works as a normal binary search. One item → match or -1. Duplicates (`[1, 0, 1, 1, 1]`) → you cannot always tell which half is sorted; shrink with `l++` when `nums[l] === nums[mid]`, and the worst case becomes O(n).

**Time and space:** time O(log n), space O(1).

**Follow-ups the interviewer asks next:**

1. *"Find the minimum in a rotated sorted array."* Binary search: if `nums[mid] > nums[r]`, the minimum is to the right (`l = mid + 1`); else it is at `mid` or left (`r = mid`). Return `nums[l]`.
2. *"How many times was it rotated?"* The index of the minimum is the rotation count.
3. *"What changes with duplicates?"* When `nums[l] === nums[mid] === nums[r]`, you cannot decide, so you shrink both ends by one. This makes the worst case O(n); say it clearly.

> **Say it in the interview (30 sec):** "After rotation, at any mid at least one half is still sorted. I check which half by comparing nums[l] with nums[mid]. If the target is inside that sorted half's range, I search there; otherwise I search the other half. Each step still halves the range, so it's O(log n) time and O(1) space."

Run it: `npm run test:m1-dsa-basic`

## Q37. Given courses and prerequisites, return a valid order to finish all courses (Course Schedule)
`★★☆ Should-know` · `Asked ~35/100 (est.)` · `India: GCC · Mid-product` · `Also: US`

**Problem:** `numCourses = 4`, `prerequisites = [[1, 0], [2, 0], [3, 1], [3, 2]]` (pair `[a, b]` means "take b before a") → `[0, 1, 2, 3]` (or `[0, 2, 1, 3]`). If there is a cycle like `[[1, 0], [0, 1]]`, return `[]`.

**What is tested:** modelling a problem as a directed graph, topological sort with in-degrees (Kahn's algorithm), and cycle detection (C11). It maps directly to real work: build order, workflow steps, service start-up order.

**Pattern:** graph — topological sort (BFS with in-degree).

**Visual idea:**

```mermaid
flowchart LR
  C0["Course 0"] --> C1["Course 1"]
  C0 --> C2["Course 2"]
  C1 --> C3["Course 3"]
  C2 --> C3
```

*What to notice:* course 3 has in-degree 2 — it must wait for both 1 and 2.

**Brute force first:** repeatedly scan all courses for one whose prerequisites are all done, take it, and repeat. Each scan is O(V + E), and you repeat V times — O(V × (V + E)).

**Optimised approach in plain English:** build an adjacency list (`pre → list of courses that need it`) and count each course's in-degree. Put all courses with in-degree 0 in a queue — they can be taken now. Take one, add it to the order, and reduce the in-degree of every course that depended on it. Any course that reaches 0 joins the queue. If the final order has every course, it is valid; if not, a cycle blocked some courses.

**Solution:**

```js
function findOrder(numCourses, prerequisites) {
  const adj = Array.from({ length: numCourses }, () => []);
  const inDeg = new Array(numCourses).fill(0);
  for (const [course, pre] of prerequisites) {
    adj[pre].push(course);
    inDeg[course]++;
  }
  const q = [];
  for (let i = 0; i < numCourses; i++) if (inDeg[i] === 0) q.push(i);
  const order = [];
  while (q.length) {
    const curr = q.shift();
    order.push(curr);
    for (const next of adj[curr]) {
      inDeg[next]--;
      if (inDeg[next] === 0) q.push(next);
    }
  }
  return order.length === numCourses ? order : [];
}
```

**What this code does, line by line:**

1. `adj[pre]` lists the courses unlocked by `pre`. Note the direction: the edge goes from `pre` to `course`.
2. `inDeg[course]` counts how many prerequisites `course` still waits for.
3. Every course with no prerequisites goes into the queue first.
4. Taking a course means pushing it to `order` and "completing" one prerequisite for each course that needs it.
5. When a course's in-degree reaches 0, it is ready, so it joins the queue.
6. If some courses never reached 0, they are in a cycle, so return `[]`.

**Dry run:**

| Pop | order | In-degree changes | Queue after |
|---|---|---|---|
| start | [] | 1: 1, 2: 1, 3: 2 | [0] |
| 0 | [0] | 1 → 0, 2 → 0 | [1, 2] |
| 1 | [0, 1] | 3 → 1 | [2] |
| 2 | [0, 1, 2] | 3 → 0 | [3] |
| 3 | [0, 1, 2, 3] | — | [] |

**Edge cases:** no prerequisites → any order, for example `[0, 1, 2, 3]`. A self-loop `[[0, 0]]` → in-degree never reaches 0 → `[]`. Disconnected courses → all start in the queue.

**Time and space:** time O(V + E), each course and each prerequisite pair is handled once. Space O(V + E) for the adjacency list.

**Follow-ups the interviewer asks next:**

1. *"Only return true or false — can all courses be finished?"* Same algorithm; return `order.length === numCourses`. Or use DFS with three colours (unvisited, visiting, done) — finding a "visiting" node again means a cycle.
2. *"Where have you used this?"* Build pipelines (a monorepo builds packages in dependency order), database migrations, and workflow engines like Airflow, which run a DAG of tasks.
3. *"Minimum number of semesters if you can take any number per semester?"* Process the queue level by level, like BFS levels in Q27; the number of levels is the answer.

> **Say it in the interview (30 sec):** "It's a directed graph from prerequisite to course, so I do a topological sort with Kahn's algorithm. I count in-degrees, queue every course with zero, and each time I take one I decrement its dependants, queuing those that hit zero. If the order contains every course it's valid; otherwise there's a cycle. O(V + E) time and space."

Run it: `npm run test:m1-dsa-adv`

## Q38. Find the fewest coins needed to make an amount (Coin Change)
`★★☆ Should-know` · `Asked ~35/100 (est.)` · `India: GCC · Mid-product · Service` · `Also: US`

**Problem:** `coins = [1, 2, 5]`, `amount = 11` → `3` (5 + 5 + 1). `coins = [2]`, `amount = 3` → `-1` (impossible). You have unlimited coins of each type.

**What is tested:** recognising DP (C14) and **why greedy fails**. It is also a natural fintech question: dispensing cash or splitting payments.

**Pattern:** 1-D DP, "minimum" shape.

**Visual idea:** `dp[a]` = fewest coins for amount `a`. For each coin `c`, you could reach `a` from `a - c` with one more coin.

```mermaid
flowchart LR
  A["dp of 10 = 2"] --> D["dp of 11"]
  B["dp of 9 = 3"] --> D
  C["dp of 6 = 2"] --> D
  D --> E["min of 2, 3, 2, plus 1 = 3"]
```

*What to notice:* using coin 1 means coming from amount 10; coin 2 from 9; coin 5 from 6.

**Brute force first:** try every coin at every step recursively: `f(a) = 1 + min(f(a - c))`. It recomputes the same amounts again and again, which is exponential.

**Optimised approach in plain English:** make an array `dp` from 0 to `amount`, filled with Infinity (meaning "not possible yet"). `dp[0] = 0`. For each amount from 1 up, try each coin: if the coin fits, `dp[a - c] + 1` is a candidate. Keep the minimum. The answer is `dp[amount]`, or -1 if it is still Infinity.

**Solution:**

```js
function coinChange(coins, amount) {
  const dp = new Array(amount + 1).fill(Infinity);
  dp[0] = 0;
  for (let a = 1; a <= amount; a++) {
    for (const c of coins) {
      if (a - c >= 0) dp[a] = Math.min(dp[a], dp[a - c] + 1);
    }
  }
  return dp[amount] === Infinity ? -1 : dp[amount];
}
```

**What this code does, line by line:**

1. `dp` has one slot per amount from 0 to `amount`. Infinity means "cannot make this yet".
2. `dp[0] = 0` — zero coins make amount 0. This is the base case.
3. Fill amounts from small to big, so `dp[a - c]` is always ready when we need it.
4. If coin `c` fits, using it costs one coin plus the best way to make the rest.
5. `Infinity + 1` is still Infinity, so impossible amounts stay impossible.
6. Convert Infinity to -1 at the end.

**Dry run** (amounts 0 to 11):

| Amounts | dp values | Example |
|---|---|---|
| 0 to 4 | 0, 1, 1, 2, 2 | dp[4] = dp[2] + 1 = 2 (2 + 2) |
| 5 to 9 | 1, 2, 2, 3, 3 | dp[5] = dp[0] + 1 = 1 (one 5) |
| 10 to 11 | 2, 3 | dp[11] = dp[10] + 1 = 3 (5 + 5 + 1) |

**How to read this table:** each value is 1 + the smallest of the values 1, 2 and 5 places to its left. **Key takeaway:** `dp[11] = 3`.

**Edge cases:** amount 0 → 0. No coin fits → -1. Coins larger than the amount are skipped by `a - c >= 0`.

**Time and space:** time O(amount × number of coins). Space O(amount).

**Follow-ups the interviewer asks next:**

1. *"Why not greedy (take the biggest coin first)?"* For Indian notes (1, 2, 5, 10…) greedy works, but not for every coin set. With coins `[1, 3, 4]` and amount 6, greedy gives 4 + 1 + 1 (3 coins) while DP finds 3 + 3 (2 coins).
2. *"Count the number of ways to make the amount."* `ways[0] = 1`; loop **coins in the outer loop** and amounts inside: `ways[a] += ways[a - c]`. Coins outside stops counting 1+2 and 2+1 as different ways.
3. *"Return which coins were used."* Keep a `from[a]` array storing the coin that gave the best `dp[a]`, then walk back from `amount` subtracting those coins.

> **Say it in the interview (30 sec):** "Greedy fails for some coin sets, so I use DP. dp[a] is the fewest coins for amount a, dp[0] is zero, everything else starts at infinity. For each amount and each coin that fits, dp[a] is the minimum of itself and dp[a − coin] + 1. The answer is dp[amount], or −1 if it's still infinity. O(amount × coins) time, O(amount) space."

Run it: `npm run test:m1-dsa-adv`

## Q39. Find the minimum number of meeting rooms required (Meeting Rooms II)
`★★☆ Should-know` · `Asked ~35/100 (est.)` · `India: GCC · Mid-product` · `Also: US`

**Problem:** `[[0, 30], [5, 10], [15, 20]]` → `2`. The 0–30 meeting overlaps both others, but 5–10 and 15–20 can share a room.

**What is tested:** turning "how many overlap at the peak?" into a sweep over sorted start and end times (C13). The same idea sizes servers, worker pools and parking lots.

**Pattern:** intervals — sweep line with two sorted arrays.

**Visual idea:** walk through time. A start needs a room. If the earliest ending meeting has already ended by this start, re-use its room instead.

| Start | Earliest end not yet used | Free room? | rooms |
|---|---|---|---|
| 0 | 10 | no, 0 < 10 | 1 |
| 5 | 10 | no, 5 < 10 | 2 |
| 15 | 10 | yes, 15 ≥ 10, re-use | 2 |

**Brute force first:** for each time point, count how many meetings cover it, and take the maximum. If times are large numbers, that is too many time points; comparing every pair is O(n²).

**Optimised approach in plain English:** sort all start times and, separately, all end times. Walk through the starts in order. For each start, if it is before the earliest end we have not used yet, every room is busy, so add a room. Otherwise a meeting has ended — re-use its room and move the end pointer forward.

**Solution:**

```js
function minMeetingRooms(intervals) {
  const starts = intervals.map((i) => i[0]).sort((a, b) => a - b);
  const ends = intervals.map((i) => i[1]).sort((a, b) => a - b);
  let rooms = 0;
  let endPtr = 0;
  for (let i = 0; i < starts.length; i++) {
    if (starts[i] < ends[endPtr]) rooms++;
    else endPtr++;
  }
  return rooms;
}
```

**What this code does, line by line:**

1. `starts` and `ends` are sorted separately — we do not need to know which end belongs to which start, only how many meetings are running.
2. `endPtr` points to the earliest end time not yet "used" to free a room.
3. If a meeting starts before that end, no room is free, so we need one more.
4. Otherwise one meeting has finished; its room is re-used, so `rooms` stays the same and `endPtr` moves on.
5. `rooms` only grows when needed, so its final value is the peak.

**Dry run:** see the visual table — `rooms` reaches 2 and stays there.

**Edge cases:** empty → 0. Back-to-back `[[1, 5], [5, 10]]` → `5 < 5` is false, so 1 room (a meeting ending at 5 frees the room for one starting at 5). Change to `<=` if the business rule says they conflict.

**Time and space:** time O(n log n) for the two sorts. Space O(n) for the arrays.

**Follow-ups the interviewer asks next:**

1. *"Solve it with a heap."* Sort meetings by start and keep a min-heap of end times of meetings in progress. For each meeting, pop the smallest end if it is at or before the new start, then push the new end. The heap size at the end is the answer. O(n log n).
2. *"Can one person attend all meetings (Meeting Rooms I)?"* Sort by start and check whether any meeting starts before the previous one ends. O(n log n).
3. *"Which room does each meeting get?"* Use the heap version and store `[endTime, roomId]`; a new meeting takes the room id of the popped entry, or a new id if none is free.

> **Say it in the interview (30 sec):** "I sort start times and end times separately. Walking through starts, if a meeting starts before the earliest unfinished end, every room is busy, so I add one. Otherwise a meeting has finished and I re-use its room by moving the end pointer. The count only grows at peaks, so it's the minimum rooms. O(n log n) time."

Run it: `npm run test:m1-dsa-adv`

## Q40. Find the lowest common ancestor of two nodes in a binary tree
`★★☆ Should-know` · `Asked ~35/100 (est.)` · `India: GCC · Mid-product` · `Also: US`

**Problem:** in the tree root 3 → (5 → (1, 8), 10), the LCA (lowest common ancestor — the deepest node that has both as descendants) of 1 and 8 is `5`. The LCA of 1 and 10 is `3`. A node can be its own ancestor: LCA of 5 and 8 is `5`.

**What is tested:** post-order recursion (children first, then decide at the node), returning "found" signals up the tree (C10).

**Pattern:** tree DFS that returns a found node or null.

**Visual idea:**

```mermaid
flowchart TD
  A["3: left gives 5, right gives null, return 5"] --> B["5: left found 1, right found 8, return 5"]
  A --> C["10: nothing found, return null"]
  B --> D["1: is p, return 1"]
  B --> E["8: is q, return 8"]
```

**Brute force first:** find the path from root to p and the path from root to q (two DFS walks), store both, and return the last node where the paths match. O(n) time but two walks and O(h) extra lists.

**Optimised approach in plain English:** ask each subtree "did you find p or q?". If a node **is** p or q, return it. Otherwise ask both children. If both sides return something, this node is where the paths split — it is the LCA. If only one side returns something, pass that up.

**Solution:**

```js
function lowestCommonAncestor(root, p, q) {
  if (!root || root === p || root === q) return root;
  const left = lowestCommonAncestor(root.left, p, q);
  const right = lowestCommonAncestor(root.right, p, q);
  if (left && right) return root;
  return left || right;
}
```

**What this code does, line by line:**

1. Base case: empty subtree returns null; if this node is p or q, return it — no need to look deeper.
2. Search the left subtree.
3. Search the right subtree.
4. Found one on each side → this node is the lowest common ancestor.
5. Otherwise return whichever side found something (or null if neither did).

**Dry run** for p = 1, q = 8:

| Call | left | right | Returns |
|---|---|---|---|
| node 1 | — | — | 1 (is p) |
| node 8 | — | — | 8 (is q) |
| node 5 | 1 | 8 | 5 (both sides) |
| node 10 | null | null | null |
| node 3 | 5 | null | 5 |

**Edge cases:** p is an ancestor of q → returns p at once (correct, a node is its own ancestor). Empty tree → null. This code assumes both nodes exist in the tree; if one may be missing, you need an extra check.

**Time and space:** time O(n), each node visited at most once. Space O(h) for recursion.

**Follow-ups the interviewer asks next:**

1. *"It is a BST — can you do better?"* Yes. Walk from the root: if both values are smaller, go left; if both are bigger, go right; otherwise this node is the LCA. O(h) time and O(1) space with a loop.
2. *"Nodes have a parent pointer."* Walk up from p and put its ancestors in a set, then walk up from q until you hit a node in the set. Or use two pointers that switch to the other start when they reach the top (like the linked-list intersection trick).
3. *"What if p or q may not be in the tree?"* Count how many of p and q you actually found during the walk; return the LCA only if the count is 2.

> **Say it in the interview (30 sec):** "I recurse and each call reports whether it found p or q. If the current node is p or q, I return it. Otherwise I ask both children; if both report a node, the paths split here, so this is the LCA. If only one does, I pass it up. One post-order pass, O(n) time, O(h) space. For a BST I'd just walk down by comparing values."

Run it: `npm run test:m1-dsa-adv`

## Q41. Find the minimum eating speed to finish all banana piles in h hours (Koko Eating Bananas)
`★★☆ Should-know` · `Asked ~30/100 (est.)` · `India: GCC · Mid-product` · `Also: US`

**Problem:** `piles = [3, 6, 7, 11]`, `h = 8` → `4`. At speed k, a pile of p bananas takes `ceil(p / k)` hours. Find the smallest k that finishes within h hours.

**What is tested:** binary search on the answer (C8) — the most useful "advanced" binary search, because many real capacity questions look like this.

**Pattern:** binary search over possible speeds with a yes/no check.

**Visual idea:** as speed grows, hours needed only go down. So "can finish in h?" looks like `no, no, no, yes, yes, …`, and we search for the first yes.

| Speed k | Hours = ceil(3/k) + ceil(6/k) + ceil(7/k) + ceil(11/k) | ≤ 8? |
|---|---|---|
| 3 | 1 + 2 + 3 + 4 = 10 | no |
| 4 | 1 + 2 + 2 + 3 = 8 | yes |
| 6 | 1 + 1 + 2 + 2 = 6 | yes |

**Brute force first:** try k = 1, 2, 3, … until the hours fit. In the worst case that is up to `max(piles)` tries, each O(n) — O(n × max). With piles up to 10⁹, that is far too slow.

**Optimised approach in plain English:** the answer lies between 1 and the biggest pile (at that speed every pile takes 1 hour). Binary search that range. For a middle speed, compute the total hours. If it fits, the answer is this speed or smaller, so move `r` down to `mid`. If it does not fit, we need faster, so move `l` to `mid + 1`. When `l` meets `r`, that is the smallest speed that works.

**Solution:**

```js
function minEatingSpeed(piles, h) {
  let l = 1;
  let r = Math.max(...piles);
  while (l < r) {
    const mid = Math.floor((l + r) / 2);
    const hours = piles.reduce((acc, p) => acc + Math.ceil(p / mid), 0);
    if (hours <= h) r = mid;
    else l = mid + 1;
  }
  return l;
}
```

**What this code does, line by line:**

1. The slowest possible speed is 1; the fastest we ever need is the largest pile.
2. `while (l < r)` with `r = mid` finds the **first** speed that works (the "lower bound" form).
3. `hours` adds up `ceil(p / mid)` for every pile — the yes/no check.
4. Fits → keep `mid` as a candidate (`r = mid`, not `mid - 1`).
5. Does not fit → the answer is strictly bigger (`l = mid + 1`).
6. When the range is one value, return it.

**Dry run:**

| l | r | mid | hours | Decision |
|---|---|---|---|---|
| 1 | 11 | 6 | 6 | fits → r = 6 |
| 1 | 6 | 3 | 10 | too slow → l = 4 |
| 4 | 6 | 5 | 8 | fits → r = 5 |
| 4 | 5 | 4 | 8 | fits → r = 4 |
| 4 | 4 | — | — | return 4 |

**Edge cases:** `h` equal to the number of piles → answer is the biggest pile. One pile → `ceil(pile / h)`. Very large piles: `Math.max(...piles)` with millions of items can overflow the argument list — use a loop or `reduce` for the max.

**Time and space:** time O(n log M), where M is the biggest pile — log M checks, each O(n). Space O(1).

**Follow-ups the interviewer asks next:**

1. *"Ship packages within D days — minimum ship capacity."* Same shape: search capacities from `max(weights)` to `sum(weights)`; the check simulates loading in order and counts days.
2. *"Why `r = mid` and not `r = mid - 1`?"* Because `mid` itself may be the answer. With `while (l < r)` and `r = mid`, the range always shrinks and ends on the smallest valid value.
3. *"A real-world version?"* "Minimum number of workers so a batch of 50,000 documents is embedded within 1 hour" — binary search on the worker count with a simulation as the check.

> **Say it in the interview (30 sec):** "Hours needed only go down as speed goes up, so the yes/no 'can she finish in h hours' flips once. I binary search speeds from 1 to the biggest pile. If the middle speed fits, I keep it and search lower; otherwise I search higher. That finds the smallest valid speed in O(n log max) time and O(1) space."

Run it: `npm run test:m1-dsa-basic`

## Q42. Make a deep copy of a connected undirected graph (Clone Graph)
`★★☆ Should-know` · `Asked ~30/100 (est.)` · `India: GCC · Mid-product` · `Also: US`

**Problem:** each node is `{ val, neighbors: [] }`. Given one node of a connected graph, return a full copy — new node objects with the same structure. Example: node 1 ↔ node 2 → a new 1 ↔ new 2, with no shared objects.

**What is tested:** graph DFS with a map from original to copy (C11), which also handles **cycles**. It is the same idea as a `deepClone` that supports circular references in JS.

**Pattern:** graph DFS + hash map (original → clone).

**Visual idea:**

```mermaid
flowchart LR
  A["Original 1"] --> M["Map: original to clone"]
  B["Original 2"] --> M
  M --> C["Clone 1"]
  M --> D["Clone 2"]
  C --> D
  D --> C
```

*What to notice:* the map is checked **before** creating a copy, so a cycle (1 → 2 → 1) re-uses the clone of 1 instead of copying forever.

**Brute force first:** copy each node and recursively copy its neighbours without a map. On any cycle this recurses forever (stack overflow), and shared neighbours get copied twice.

**Optimised approach in plain English:** DFS from the given node. For each node: if it already has a clone in the map, return that clone. Otherwise create the clone, save it in the map **first**, then clone each neighbour (recursively) and add it to the clone's neighbour list.

**Solution:**

```js
function cloneGraph(node) {
  if (!node) return null;
  const visited = new Map();
  function dfs(curr) {
    if (visited.has(curr)) return visited.get(curr);
    const copy = { val: curr.val, neighbors: [] };
    visited.set(curr, copy);
    for (const n of curr.neighbors) copy.neighbors.push(dfs(n));
    return copy;
  }
  return dfs(node);
}
```

**What this code does, line by line:**

1. No node → nothing to clone.
2. `visited` maps an original node object to its clone. A `Map` can use objects as keys, which a plain object cannot.
3. Already cloned → return the existing clone. This stops cycles.
4. Create a new node with the same value and an empty neighbour list.
5. Save it in the map **before** visiting neighbours — otherwise a neighbour pointing back would create a second copy.
6. Clone each neighbour and attach it.

**Dry run** on 1 ↔ 2:

| Call | In map? | Action | Map after |
|---|---|---|---|
| dfs(1) | no | create 1', visit neighbours | {1: 1'} |
| dfs(2) | no | create 2', visit neighbours | {1: 1', 2: 2'} |
| dfs(1) from 2 | yes | return 1', so 2'.neighbors = [1'] | same |
| back in 1 | — | 1'.neighbors = [2'] | same |

**Edge cases:** `null` input → `null`. A single node with no neighbours → a single new node. A self-loop (node is its own neighbour) → the map returns the clone itself, which is correct.

**Time and space:** time O(V + E), each node cloned once and each edge followed once. Space O(V) for the map and the recursion stack.

**Follow-ups the interviewer asks next:**

1. *"Do it with BFS."* Clone the start node and put the original in a queue. For each popped node, for each neighbour: if not cloned, clone it and queue it; then add the neighbour's clone to the current clone's list.
2. *"How is this like deep-cloning a JS object?"* Objects can reference each other in cycles. A `deepClone` keeps a `WeakMap` from original to copy for the same reason — the repo's `deepClone(value, seen = new WeakMap())` does exactly this. `structuredClone` also handles cycles.
3. *"Copy a linked list with random pointers."* Same idea: a map from original node to copy; first create all copies, then set `next` and `random` using the map.

> **Say it in the interview (30 sec):** "I do a DFS with a map from each original node to its clone. If a node is already in the map, I return its clone, which handles cycles and shared neighbours. Otherwise I create the clone, store it in the map before visiting neighbours, and then attach cloned neighbours. O(V + E) time, O(V) space."

Run it: `npm run test:m1-dsa-adv`

## Q43. Find the length of the longest increasing subsequence (LIS)
`★★☆ Should-know` · `Asked ~30/100 (est.)` · `India: GCC · Mid-product` · `Also: US`

**Problem:** `[10, 9, 2, 5, 3, 7, 101, 18]` → `4` (for example `2, 3, 7, 18`). A subsequence keeps order but may skip items; "increasing" means strictly bigger each step.

**What is tested:** the O(n²) DP first (C14), then the O(n log n) "tails + binary search" improvement (C8). Most interviewers in your market are happy with a clear O(n²).

**Pattern:** DP; optimised with binary search.

**Visual idea:** `tails[len - 1]` = the smallest possible last number of an increasing subsequence of length `len`. A smaller tail is better, because it leaves more room to grow.

| x | Action | tails after |
|---|---|---|
| 10 | append | [10] |
| 9 | replace 10 | [9] |
| 2 | replace 9 | [2] |
| 5 | append | [2, 5] |
| 3 | replace 5 | [2, 3] |
| 7 | append | [2, 3, 7] |
| 101 | append | [2, 3, 7, 101] |
| 18 | replace 101 | [2, 3, 7, 18] |

**Brute force first:** DP where `dp[i]` = length of the LIS ending at index i = 1 + max `dp[j]` for every `j < i` with `nums[j] < nums[i]`. Answer = max of `dp`. That is O(n²) — fine for n up to about 5,000. Say this version first; it shows you know DP.

**Optimised approach in plain English:** keep the `tails` array, which is always sorted. For each number, binary search for the first tail that is **not smaller** than it. If there is none, the number extends the longest subsequence — append it. Otherwise replace that tail with the number, because a smaller tail is better. The length of `tails` is the answer.

**Solution:**

```js
function lengthOfLIS(nums) {
  const tails = [];
  for (const x of nums) {
    let l = 0;
    let r = tails.length;
    while (l < r) {
      const mid = Math.floor((l + r) / 2);
      if (tails[mid] < x) l = mid + 1;
      else r = mid;
    }
    tails[l] = x;
  }
  return tails.length;
}
```

**What this code does, line by line:**

1. `tails` starts empty.
2. For each number, binary search over `tails` (which stays sorted).
3. `l` ends at the first position where `tails[l] >= x` — the "lower bound".
4. `tails[l] = x` either replaces that tail with a smaller one or, when `l === tails.length`, appends.
5. `tails.length` is the LIS length. Note: `tails` itself is **not** always a real subsequence — only its length is guaranteed.

**Dry run:** see the visual table — the final length is 4.

**Edge cases:** empty → 0. All equal `[7, 7, 7]` → 1 (strictly increasing). Already sorted → n. Strictly decreasing → 1.

**Time and space:** O(n log n) time — n numbers, each with an O(log n) binary search. Space O(n). The DP version is O(n²) time, O(n) space.

**Follow-ups the interviewer asks next:**

1. *"Return the actual subsequence."* Use the O(n²) DP with a `prev[i]` array storing which `j` gave the best `dp[i]`, then walk back from the best index. With the tails method, you also store indexes and parent links.
2. *"Non-decreasing instead of strictly increasing?"* Search for the first tail **greater** than x (change `<` to `<=` in the comparison), so equal values can extend.
3. *"Where does this show up for real?"* Russian-doll envelopes (sort by width, then LIS on height), and finding the longest stable part of a version history or a price trend.

> **Say it in the interview (30 sec):** "The straightforward DP is dp[i] = 1 + the best dp[j] before i with a smaller value — O(n²). To improve it, I keep a sorted tails array where tails[k] is the smallest possible end of an increasing subsequence of length k + 1. For each number I binary search its spot and replace or append. The tails length is the answer, in O(n log n)."

Run it: `npm run test:m1-dsa-adv`

## Q44. Find the shortest path from a source in a weighted graph (Dijkstra)
`★★☆ Should-know` · `Asked ~25/100 (est.)` · `India: GCC · Mid-product` · `Also: US`

**Problem:** 4 nodes, directed edges `[u, v, weight]`: `[[0, 1, 1], [0, 2, 4], [1, 2, 2], [2, 3, 1]]`, source 0 → distances `[0, 1, 3, 4]`. Node 2 is cheaper through node 1 (1 + 2 = 3) than directly (4).

**What is tested:** whether you know BFS is not enough when edges have weights, and how a min-heap (C12) picks the next closest node. At service companies it is rarer — know the idea and the Big-O; at GCCs with routing or logistics work it shows up more.

**Pattern:** graph + min-heap (greedy shortest path). Works only with **non-negative** weights.

**Visual idea:**

```mermaid
flowchart LR
  N0["0"] -->|"1"| N1["1"]
  N0 -->|"4"| N2["2"]
  N1 -->|"2"| N2
  N2 -->|"1"| N3["3"]
```

**Brute force first:** try every path from the source to each node and keep the cheapest. The number of paths can grow exponentially. Bellman-Ford (relax every edge V − 1 times) is O(V × E) and also handles negative weights, but it is slower.

**Optimised approach in plain English:** keep `dist`, the best known distance to each node — 0 for the source, Infinity for the rest. Keep a min-heap of `[distance, node]`. Repeatedly pop the closest node. If the popped distance is older (bigger) than `dist[node]`, skip it. Otherwise, for each edge, if going through this node is cheaper, update the neighbour's distance and push it.

**Solution** (uses `MinHeap` from the same repo file):

```js
function dijkstra(n, edges, src) {
  const adj = Array.from({ length: n }, () => []);
  for (const [u, v, w] of edges) adj[u].push([v, w]);
  const dist = new Array(n).fill(Infinity);
  dist[src] = 0;
  const pq = new MinHeap((a, b) => a[0] - b[0]);
  pq.push([0, src]);

  while (pq.size) {
    const [d, u] = pq.pop();
    if (d > dist[u]) continue;
    for (const [v, w] of adj[u]) {
      if (d + w < dist[v]) {
        dist[v] = d + w;
        pq.push([dist[v], v]);
      }
    }
  }
  return dist;
}
```

**What this code does, line by line:**

1. Build an adjacency list of `[neighbour, weight]` pairs (directed edges).
2. `dist` starts at Infinity everywhere except the source.
3. The heap orders pairs by distance (`a[0] - b[0]`), so the closest node comes out first.
4. `if (d > dist[u]) continue` skips **stale** entries — a node can be pushed more than once when its distance improves; only the latest one matters.
5. "Relax" each edge: if `d + w` beats the known distance, save it and push the neighbour.
6. When the heap is empty, `dist` holds the shortest distances.

**Dry run:**

| Pop [d, node] | Relax | dist after |
|---|---|---|
| [0, 0] | 1 → 1, 2 → 4 | [0, 1, 4, ∞] |
| [1, 1] | 2 → 1 + 2 = 3 (better than 4) | [0, 1, 3, ∞] |
| [3, 2] | 3 → 3 + 1 = 4 | [0, 1, 3, 4] |
| [4, 2] | stale (4 > 3), skip | same |
| [4, 3] | no edges | [0, 1, 3, 4] |

**How to read this table:** node 2 was pushed twice, first with 4 and then with 3. The heap gives 3 first, and the old entry is skipped later. (The two entries with distance 4 can pop in either order.) **Key takeaway:** the result is `[0, 1, 3, 4]`.

**Edge cases:** unreachable nodes stay Infinity — say whether to return -1 instead. Source with no edges → `[0, ∞, …]`. Negative weights → Dijkstra can give wrong answers; use Bellman-Ford.

**Time and space:** time O((V + E) log V) with a binary heap. Space O(V + E).

**Follow-ups the interviewer asks next:**

1. *"Why does it fail with negative weights?"* Dijkstra assumes that once a node is popped, no later path can make it cheaper. A negative edge found later can break that, so the "final" distance was wrong. Bellman-Ford handles negatives in O(V × E).
2. *"All edges have weight 1."* Then plain BFS gives shortest paths in O(V + E) — no heap needed.
3. *"Where is it used?"* Map routing, network routing protocols like OSPF, and choosing the cheapest chain of services or the fastest delivery route in logistics.

> **Fun fact:** Edsger Dijkstra said he designed this algorithm in about twenty minutes in 1956, sitting at a café in Amsterdam, without pencil and paper.

> **Say it in the interview (30 sec):** "With weighted edges BFS isn't enough, so I use Dijkstra. I keep a distance array and a min-heap of distance-node pairs. I pop the closest node, skip stale entries, and relax its edges — if going through it is cheaper, I update the neighbour and push it. O((V + E) log V). It needs non-negative weights; otherwise I'd use Bellman-Ford."

Run it: `npm run test:m1-dsa-adv`

---

# Grill drills

### Grill 1: From Two Sum to production
1. **Q:** "Solve Two Sum." **A:** I walk the array once and keep a map from value to index. For each number I check whether its partner (target minus number) is already in the map. That is O(n) time and O(n) space, instead of O(n²) for checking every pair.
2. **Q:** "The array has 1 crore numbers and does not fit comfortably in one Node process. What now?" **A:** A map of 1 crore entries can need around a gigabyte, so memory becomes the limit. I would sort the data outside memory (or let the database sort it) and use two pointers, which needs O(1) extra memory. Or I would split numbers into buckets by `value % k` and process each bucket separately.
3. **Q:** "The data is a live stream of payments, and you must flag any two that sum to a target within 10 minutes." **A:** That is a sliding time window plus a map. I keep a map of the values seen in the last 10 minutes, and remove entries as they leave the window. In production, the window state would live in Redis with a TTL, so several pods can share it.

### Grill 2: From LRU cache to a real cache
1. **Q:** "Build an LRU cache with O(1) get and put." **A:** I use a JS `Map`, because it keeps insertion order. `get` deletes and re-inserts the key to mark it as newest. `put` evicts the first key when the cache is full. Every operation is O(1).
2. **Q:** "Now make it safe for many Node pods." **A:** An in-memory Map is per pod, so each pod has a different cache and different hit rates. For a shared cache I would use Redis with `maxmemory-policy allkeys-lru`. I would keep a small in-process LRU only for very hot, rarely changing data like tenant config.
3. **Q:** "How do you stop 1,000 requests all missing the cache at the same moment and hitting the database?" **A:** That is a cache stampede. I would use singleflight — one in-flight promise per key that all callers share, like the repo's `memoizeSingleflight`. I would also add small random jitter to TTLs, so keys do not all expire at the same second.

### Grill 3: From level order to a real hierarchy
1. **Q:** "Return a tree's level order traversal." **A:** BFS with a queue. At the start of each round I note the queue size, which is exactly one level. That is O(n) time and O(width) space.
2. **Q:** "The tree is your company's org chart in Postgres, 2 lakh employees. Fetch everyone under a manager, level by level." **A:** I would not load the whole table into Node. A recursive CTE (`WITH RECURSIVE`) in Postgres walks the hierarchy inside the database. It can return the depth for each row, so the client can group by level.
3. **Q:** "It is slow. What do you check?" **A:** First, an index on `manager_id`, because each recursive step looks up children by that column. Then the query plan with `EXPLAIN ANALYZE`. If the chart rarely changes, I would store a materialised path (like `/1/7/42/`) or a closure table, so "all descendants" becomes a single indexed query.

---

## Cheat sheet — pattern picker

```mermaid
flowchart TD
  A["Read the question"] --> B{"Key words?"}
  B -->|"pair, count, seen, group"| C["Hash map or set: C3"]
  B -->|"sorted, palindrome, in place"| D["Two pointers: C4"]
  B -->|"subarray, substring, longest"| E["Sliding window C5 or prefix sum C6"]
  B -->|"brackets, next greater"| F["Stack: C7"]
  B -->|"sorted search, minimum speed"| G["Binary search: C8"]
  B -->|"tree, graph, grid, order"| H["DFS or BFS: C10 and C11"]
  B -->|"top K, closest K"| I["Heap: C12"]
  B -->|"count ways, min cost"| J["DP: C14"]
```

| Pattern | Trigger words | Template idea | Example questions |
|---|---|---|---|
| Hash map / set (C3) | pair sum, count, duplicate, group, first unique | `map.set(x, (map.get(x) \|\| 0) + 1)` | Q1, Q5, Q6, Q9, Q14 |
| Two pointers (C4) | sorted, palindrome, reverse, in place, merge | `l = 0, r = n − 1`, move one per step | Q2, Q3, Q7, Q11, Q13, Q32, Q33 |
| Sliding window (C5) | substring, subarray, longest, at most K | grow `right`, shrink `left` while broken | Q20 |
| Prefix sum (C6) | range sum, subarray sum = K, product except self | `prefix[r + 1] − prefix[l]`; map of sums | Q23, Q24 |
| Stack (C7) | brackets, next greater, warmer day | push opens; pop while top is smaller | Q4, Q34 |
| Binary search (C8) | sorted, rotated, minimum speed/capacity | `mid`; keep the half with the answer | Q36, Q41, Q43 |
| Linked list (C9) | reverse, middle, cycle, merge lists | `prev/curr/next`; slow 1, fast 2; dummy head | Q18, Q22, Q26 |
| Trees (C10) | depth, level, valid BST, ancestor | null base case + combine children; BFS queue | Q27, Q28, Q29, Q40 |
| Graphs (C11) | islands, prerequisites, clone, network | adjacency list + visited; Kahn's in-degree | Q30, Q37, Q42, Q44 |
| Heap (C12) | top K, Kth largest, K closest | min-heap of size K | Q25, Q35, Q44 |
| Intervals (C13) | meetings, overlap, merge, rooms | sort by start; compare with last end | Q21, Q39 |
| DP (C14) | number of ways, min coins, max money | define dp[i], last choice, base case | Q19, Q31, Q38, Q43 |
| Design + map (C3, C9) | O(1) get/put, evict oldest | `Map` order or map + doubly linked list | Q17 |

**How to read this table:** read the trigger-words column first when you see a new question, then go to the concept number to recall the picture, and practise with the example questions. **Key takeaway:** most questions in Rounds 1 and 2 use one of these 12 patterns, and the words in the question usually tell you which one.

**10 facts to remember:**

1. About 10⁸ simple steps take roughly 1 second in Node; n = 10⁵ rules out O(n²) (C2).
2. `includes`, `indexOf`, `slice` and `shift` inside a loop make a hidden O(n²) (C2).
3. Use `Map`/`Set`, not plain objects, for counting and lookups (C3, Q1).
4. Opposite-end two pointers need sorted input (C4, Q32).
5. Sliding window breaks with negative numbers — switch to prefix sum + map (C5, Q23).
6. Always sort numbers with `(a, b) => a - b`; the default sort compares strings (C12, Q8).
7. In linked lists, save `next` before re-wiring (C9, Q18).
8. BST validity needs min/max limits passed down, not just parent-child checks (Q29).
9. JS has no built-in heap — say so, then write one or sort for small n (C12, Q35).
10. DP: say the state in one sentence, then the last choice, then the base case (C14, Q31, Q38).

**Top 5 questions to practise first:** Q1 (Two Sum), Q4 (valid brackets), Q17 (LRU cache), Q20 (longest substring), Q21 (merge intervals).

**Run all tested solutions:** `npm run test:m1-dsa-basic`, `npm run test:m1-dsa-adv`, `npm run test:m1-js`, `npm run test:js-core`.

## Revision ladder

| Day | Concepts | Questions | Task |
|---|---|---|---|
| Day 1 | C1, C2, C3, C4, C5 | Q1–Q9, Q17, Q20 | Write each from blank in 15 min, then run the npm script |
| Day 3 | C6, C7, C8, C9, C13 | Q10–Q16, Q18, Q19, Q21–Q24, Q26, Q32–Q36, Q39, Q41 | Dry run each solution aloud with a new example |
| Day 7 | C10, C11, C12, C14 | Q25, Q27–Q31, Q37, Q38, Q40, Q42–Q44 + redo Q1, Q17, Q20 | Mock round: 2 questions in 45 min, speaking every step from C1 |

**How to read this table:** each day adds a new layer of patterns, and Day 7 repeats the most-asked questions under time pressure. **Key takeaway:** do not just re-read — write the code from a blank file and say the 30-second script aloud, because that is exactly what the round tests.
