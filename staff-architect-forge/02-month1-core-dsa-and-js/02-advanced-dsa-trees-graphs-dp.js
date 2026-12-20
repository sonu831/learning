/**
 * Version: v2027.1.3 | Year: 2027 (#Year-2027) | Last-Read: Unread | Status: [ ] Unread
 * Tags: #2027-Plan #M1-Jan2027 #R1-Screen #DSA-Advanced #Trees #Graphs #DP
 * 02 — Advanced DSA (Trees, Graphs, Heaps/Intervals & DP)
 * Run: node staff-architect-forge/coding/02-advanced-dsa-trees-graphs-dp.js
 */

const assert = require('assert');

class TreeNode {
  constructor(val, left = null, right = null) {
    this.val = val;
    this.left = left;
    this.right = right;
  }
}

// 1. Binary Tree Level Order Traversal | Time: O(n), Space: O(n)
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

// 2. Lowest Common Ancestor of a Binary Tree | Time: O(n), Space: O(h)
function lowestCommonAncestor(root, p, q) {
  if (!root || root === p || root === q) return root;
  const left = lowestCommonAncestor(root.left, p, q);
  const right = lowestCommonAncestor(root.right, p, q);
  if (left && right) return root;
  return left || right;
}

// 3. Validate Binary Search Tree | Time: O(n), Space: O(h)
function isValidBST(root, min = -Infinity, max = Infinity) {
  if (!root) return true;
  if (root.val <= min || root.val >= max) return false;
  return isValidBST(root.left, min, root.val) && isValidBST(root.right, root.val, max);
}

// 4. Binary Tree Maximum Path Sum | Time: O(n), Space: O(h)
function maxPathSum(root) {
  let globalMax = -Infinity;
  function gain(node) {
    if (!node) return 0;
    const leftGain = Math.max(gain(node.left), 0);
    const rightGain = Math.max(gain(node.right), 0);
    globalMax = Math.max(globalMax, node.val + leftGain + rightGain);
    return node.val + Math.max(leftGain, rightGain);
  }
  gain(root);
  return globalMax;
}

// 5. Number of Islands (DFS Grid) | Time: O(R*C), Space: O(R*C)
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

// 6. Course Schedule / DAG Topological Order (Kahn's) | Time: O(V+E)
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

// 7. Clone Graph (DFS + Map) | Time: O(V+E), Space: O(V)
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

// 8. Min-Heap + Dijkstra Shortest Path (Weighted Routing / Latency) | Time: O((V+E) log V)
class MinHeap {
  constructor(compare = (a, b) => a - b) {
    this.data = [];
    this.compare = compare;
  }
  get size() { return this.data.length; }
  push(val) {
    this.data.push(val);
    let i = this.data.length - 1;
    while (i > 0) {
      const p = Math.floor((i - 1) / 2);
      if (this.compare(this.data[i], this.data[p]) >= 0) break;
      [this.data[i], this.data[p]] = [this.data[p], this.data[i]];
      i = p;
    }
  }
  pop() {
    if (!this.data.length) return undefined;
    const top = this.data[0];
    const last = this.data.pop();
    if (this.data.length) {
      this.data[0] = last;
      let i = 0;
      while (true) {
        let best = i;
        const l = 2 * i + 1;
        const r = 2 * i + 2;
        if (l < this.data.length && this.compare(this.data[l], this.data[best]) < 0) best = l;
        if (r < this.data.length && this.compare(this.data[r], this.data[best]) < 0) best = r;
        if (best === i) break;
        [this.data[i], this.data[best]] = [this.data[best], this.data[i]];
        i = best;
      }
    }
    return top;
  }
}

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

// 9. Meeting Rooms II (Sweep-line / Min Concurrent Workers) | Time: O(n log n)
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

// 10. Top K Frequent Elements (Bucket Sort) | Time: O(n), Space: O(n)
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

// 11. Coin Change (Bottom-Up DP) | Time: O(amount * coins), Space: O(amount)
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

// 12. Longest Increasing Subsequence (Patience Sorting) | Time: O(n log n)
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

// ---------------------------------------------------------------------------
// Self-Tests
// ---------------------------------------------------------------------------
const p = new TreeNode(5, new TreeNode(1), new TreeNode(8));
const root = new TreeNode(3, p, new TreeNode(10));
assert.deepStrictEqual(levelOrder(root), [[3], [5, 10], [1, 8]]);
assert.strictEqual(lowestCommonAncestor(root, p.left, p.right), p);
assert.strictEqual(isValidBST(new TreeNode(2, new TreeNode(1), new TreeNode(3))), true);
assert.strictEqual(isValidBST(new TreeNode(5, new TreeNode(1), new TreeNode(4, new TreeNode(3), new TreeNode(6)))), false);
assert.strictEqual(maxPathSum(new TreeNode(-10, new TreeNode(9), new TreeNode(20, new TreeNode(15), new TreeNode(7)))), 42);

assert.strictEqual(numIslands([
  ['1', '1', '0', '0'],
  ['1', '0', '0', '1'],
  ['0', '0', '1', '1'],
]), 2);
assert.deepStrictEqual(findOrder(4, [[1, 0], [2, 0], [3, 1], [3, 2]]).length, 4);
assert.deepStrictEqual(findOrder(2, [[1, 0], [0, 1]]), []);

const g1 = { val: 1, neighbors: [] };
const g2 = { val: 2, neighbors: [] };
g1.neighbors.push(g2);
g2.neighbors.push(g1);
const gClone = cloneGraph(g1);
assert.notStrictEqual(gClone, g1);
assert.strictEqual(gClone.neighbors[0].val, 2);

assert.deepStrictEqual(dijkstra(4, [[0, 1, 1], [0, 2, 4], [1, 2, 2], [2, 3, 1]], 0), [0, 1, 3, 4]);
assert.strictEqual(minMeetingRooms([[0, 30], [5, 10], [15, 20]]), 2);
assert.deepStrictEqual(topKFrequent([1, 1, 1, 2, 2, 3], 2), [1, 2]);
assert.strictEqual(coinChange([1, 2, 5], 11), 3);
assert.strictEqual(lengthOfLIS([10, 9, 2, 5, 3, 7, 101, 18]), 4);

console.log('All 12 Advanced DSA (Trees/Graphs/Heaps/DP) test suites passed.');
