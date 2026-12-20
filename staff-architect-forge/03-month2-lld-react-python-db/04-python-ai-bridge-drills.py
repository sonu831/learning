# Version: v2027.1.1 | Year: 2027 (#Year-2027) | Last-Read: Unread | Status: [ ] Unread
# Tags: #2027-Plan #M2-Feb2027 #R1-Screen #Python #AppliedAI #RAG #EPAM
"""
Staff Full Stack & AI Engineer — Python Bridge Drills
Run: python3 interview-prep/coding/03-python-ai-bridge-drills.py

Purpose: Rapidly translate your TypeScript/Node.js concurrency & DSA fluency
into idiomatic Python 3 for Lead AI / Solutions Architect rounds.
"""

from __future__ import annotations

import asyncio
from collections import OrderedDict, defaultdict, deque
import math
import random
from typing import Awaitable, Callable, TypeVar

T = TypeVar("T")


# ---------------------------------------------------------------------------
# 1. O(1) LRU Cache (OrderedDict)
# ---------------------------------------------------------------------------
class LRUCache:
    def __init__(self, capacity: int) -> None:
        if capacity <= 0:
            raise ValueError("capacity must be > 0")
        self.capacity = capacity
        self._cache: OrderedDict[str, int] = OrderedDict()

    def get(self, key: str) -> int:
        if key not in self._cache:
            return -1
        self._cache.move_to_end(key)
        return self._cache[key]

    def put(self, key: str, value: int) -> None:
        if key in self._cache:
            self._cache.move_to_end(key)
        elif len(self._cache) >= self.capacity:
            self._cache.popitem(last=False)
        self._cache[key] = value


# ---------------------------------------------------------------------------
# 2. Async Concurrency Pool (asyncio.Semaphore) — LLM Batching / Reranking
# ---------------------------------------------------------------------------
async def async_pool(
    tasks: list[Callable[[], Awaitable[T]]], concurrency: int
) -> list[T]:
    if concurrency <= 0:
        raise ValueError("concurrency must be > 0")
    sem = asyncio.Semaphore(concurrency)

    async def run_one(fn: Callable[[], Awaitable[T]]) -> T:
        async with sem:
            return await fn()

    return await asyncio.gather(*(run_one(fn) for fn in tasks))


# ---------------------------------------------------------------------------
# 3. Async Retry with Exponential Backoff + Full Jitter
# ---------------------------------------------------------------------------
async def retry_with_backoff(
    fn: Callable[[], Awaitable[T]],
    *,
    retries: int = 3,
    base_delay: float = 0.01,
    max_delay: float = 0.2,
) -> T:
    attempt = 0
    while True:
        try:
            return await fn()
        except Exception:
            if attempt >= retries:
                raise
            cap = min(max_delay, base_delay * (2**attempt))
            await asyncio.sleep(random.uniform(0, cap))
            attempt += 1


# ---------------------------------------------------------------------------
# 4. Hybrid Search Reciprocal Rank Fusion (BM25 + Dense Vector Fusion)
# Score(d) = sum(1 / (k + rank_i(d)))
# ---------------------------------------------------------------------------
def reciprocal_rank_fusion(
    ranked_lists: list[list[str]], *, k: int = 60, top_n: int = 10
) -> list[tuple[str, float]]:
    scores: dict[str, float] = defaultdict(float)
    for ranking in ranked_lists:
        for idx, doc_id in enumerate(ranking, start=1):
            scores[doc_id] += 1.0 / (k + idx)
    return sorted(scores.items(), key=lambda x: x[1], reverse=True)[:top_n]


# ---------------------------------------------------------------------------
# 5. Sliding Window Rate Limiter (deque per tenant)
# ---------------------------------------------------------------------------
class SlidingWindowRateLimiter:
    def __init__(self, max_requests: int, window_sec: float) -> None:
        self.max_requests = max_requests
        self.window_sec = window_sec
        self._hits: dict[str, deque[float]] = defaultdict(deque)

    def allow(self, key: str, now: float) -> bool:
        q = self._hits[key]
        cutoff = now - self.window_sec
        while q and q[0] <= cutoff:
            q.popleft()
        if len(q) >= self.max_requests:
            return False
        q.append(now)
        return True


# ---------------------------------------------------------------------------
# 6. Topological Sort (Agent Workflow / Task DAG with Cycle Detection)
# ---------------------------------------------------------------------------
def topo_sort(nodes: list[str], edges: list[tuple[str, str]]) -> list[str]:
    adj: dict[str, list[str]] = {n: [] for n in nodes}
    in_deg: dict[str, int] = {n: 0 for n in nodes}
    for src, dst in edges:
        adj[src].append(dst)
        in_deg[dst] += 1

    queue = deque(n for n, d in in_deg.items() if d == 0)
    order: list[str] = []
    while queue:
        curr = queue.popleft()
        order.append(curr)
        for nxt in adj[curr]:
            in_deg[nxt] -= 1
            if in_deg[nxt] == 0:
                queue.append(nxt)

    if len(order) != len(nodes):
        raise ValueError("Cycle detected in workflow DAG")
    return order


# ---------------------------------------------------------------------------
# 7. Cosine Similarity & Token/Word Overlap Chunker (RAG Ingestion Core)
# ---------------------------------------------------------------------------
def cosine_similarity(a: list[float], b: list[float]) -> float:
    if len(a) != len(b) or not a:
        raise ValueError("Vectors must have equal non-zero length")
    dot = sum(x * y for x, y in zip(a, b))
    norm_a = math.sqrt(sum(x * x for x in a))
    norm_b = math.sqrt(sum(y * y for y in b))
    if norm_a == 0 or norm_b == 0:
        return 0.0
    return dot / (norm_a * norm_b)


def chunk_with_overlap(text: str, *, chunk_size: int = 50, overlap: int = 10) -> list[str]:
    if overlap >= chunk_size:
        raise ValueError("overlap must be < chunk_size")
    words = text.split()
    if not words:
        return []
    chunks: list[str] = []
    step = chunk_size - overlap
    for start in range(0, len(words), step):
        chunk = " ".join(words[start : start + chunk_size])
        chunks.append(chunk)
        if start + chunk_size >= len(words):
            break
    return chunks


# ---------------------------------------------------------------------------
# Self-Tests
# ---------------------------------------------------------------------------
async def main() -> None:
    # 1. LRUCache
    lru = LRUCache(2)
    lru.put("a", 1)
    lru.put("b", 2)
    assert lru.get("a") == 1
    lru.put("c", 3)
    assert lru.get("b") == -1
    assert lru.get("c") == 3

    # 2. async_pool
    active = 0
    max_active = 0

    async def make_job(n: int) -> int:
        nonlocal active, max_active
        active += 1
        max_active = max(max_active, active)
        await asyncio.sleep(0.01)
        active -= 1
        return n * 10

    res = await async_pool([lambda n=i: make_job(n) for i in range(1, 6)], concurrency=2)
    assert res == [10, 20, 30, 40, 50]
    assert max_active == 2

    # 3. retry_with_backoff
    calls = 0

    async def flaky() -> str:
        nonlocal calls
        calls += 1
        if calls < 3:
            raise RuntimeError("429")
        return "ok"

    assert await retry_with_backoff(flaky, retries=3) == "ok"
    assert calls == 3

    # 4. reciprocal_rank_fusion
    bm25 = ["doc3", "doc1", "doc2"]
    dense = ["doc1", "doc4", "doc3"]
    fused = reciprocal_rank_fusion([bm25, dense], k=60, top_n=2)
    assert [doc for doc, _ in fused] == ["doc1", "doc3"]

    # 5. SlidingWindowRateLimiter
    lim = SlidingWindowRateLimiter(2, 1.0)
    assert lim.allow("t1", 0.1) is True
    assert lim.allow("t1", 0.2) is True
    assert lim.allow("t1", 0.3) is False
    assert lim.allow("t1", 1.11) is True

    # 6. topo_sort
    assert topo_sort(["a", "b", "c"], [("a", "b"), ("b", "c")]) == ["a", "b", "c"]

    # 7. cosine_similarity & chunk_with_overlap
    assert math.isclose(cosine_similarity([1.0, 0.0], [1.0, 0.0]), 1.0)
    assert math.isclose(cosine_similarity([1.0, 0.0], [0.0, 1.0]), 0.0)
    chunks = chunk_with_overlap("a b c d e f g", chunk_size=4, overlap=1)
    assert chunks == ["a b c d", "d e f g"]

    print("All 7 Python AI bridge test suites passed.")


if __name__ == "__main__":
    asyncio.run(main())
