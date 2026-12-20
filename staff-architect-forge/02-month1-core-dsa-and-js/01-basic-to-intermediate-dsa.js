/**
 * Version: v2027.1.6 | Year: 2027 (#Year-2027) | Last-Read: Unread | Status: [ ] Unread
 * Tags: #2027-Plan #M1-Jan2027 #R1-Screen #DSA-Basic #EPAM #Flipkart #Swiggy
 * 01 — Basic to Intermediate DSA Problems (India & Global Round 1 Screening)
 * Run: node staff-architect-forge/coding/01-basic-to-intermediate-dsa.js
 */

const assert = require('assert');

// 1. Two Sum | Time: O(n), Space: O(n)
function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const comp = target - nums[i];
    if (seen.has(comp)) return [seen.get(comp), i];
    seen.set(nums[i], i);
  }
  return [];
}

// 2. Valid Anagram | Time: O(n), Space: O(1) for fixed alphabet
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

// 3. First Unique Character Index (EPAM / Nagarro favorite) | Time: O(n), Space: O(k)
function firstUniqueChar(s) {
  const freq = new Map();
  for (const ch of s) freq.set(ch, (freq.get(ch) || 0) + 1);
  for (let i = 0; i < s.length; i++) {
    if (freq.get(s[i]) === 1) return i;
  }
  return -1;
}

// 4. Group Anagrams | Time: O(n * k log k), Space: O(n * k)
function groupAnagrams(strs) {
  const groups = new Map();
  for (const s of strs) {
    const key = s.split('').sort().join('');
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(s);
  }
  return Array.from(groups.values());
}

// 5. Longest Substring Without Repeating Characters (Sliding Window) | Time: O(n), Space: O(min(n, charset))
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

// 6. Maximum Subarray (Kadane's Algorithm) | Time: O(n), Space: O(1)
function maxSubArray(nums) {
  let curr = nums[0];
  let best = nums[0];
  for (let i = 1; i < nums.length; i++) {
    curr = Math.max(nums[i], curr + nums[i]);
    best = Math.max(best, curr);
  }
  return best;
}

// 7. Product of Array Except Self (No division) | Time: O(n), Space: O(1) extra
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

// 8. Subarray Sum Equals K (Prefix Sum + HashMap) | Time: O(n), Space: O(n)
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

// 9. Valid Parentheses | Time: O(n), Space: O(n)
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

// 10. Daily Temperatures (Monotonic Decreasing Stack) | Time: O(n), Space: O(n)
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

// 11. 3Sum (Sorted Two Pointers) | Time: O(n^2), Space: O(1) extra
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

// 12. Trapping Rain Water (Two Pointers) | Time: O(n), Space: O(1)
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

// 13. Reverse Linked List & Cycle Detection (MongoDB / Product favorite)
class ListNode {
  constructor(val, next = null) {
    this.val = val;
    this.next = next;
  }
}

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

// 14. Search in Rotated Sorted Array | Time: O(log n), Space: O(1)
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

// 15. Koko Eating Bananas (Binary Search on Answer) | Time: O(n log(max)), Space: O(1)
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

// ---------------------------------------------------------------------------
// Self-Tests
// ---------------------------------------------------------------------------
assert.deepStrictEqual(twoSum([2, 7, 11, 15], 9), [0, 1]);
assert.strictEqual(isAnagram('anagram', 'nagaram'), true);
assert.strictEqual(isAnagram('rat', 'car'), false);
assert.strictEqual(firstUniqueChar('leetcode'), 0);
assert.strictEqual(firstUniqueChar('aabb'), -1);
assert.strictEqual(groupAnagrams(['eat', 'tea', 'tan', 'ate', 'nat', 'bat']).length, 3);
assert.strictEqual(lengthOfLongestSubstring('abcabcbb'), 3);
assert.strictEqual(maxSubArray([-2, 1, -3, 4, -1, 2, 1, -5, 4]), 6);
assert.deepStrictEqual(productExceptSelf([1, 2, 3, 4]), [24, 12, 8, 6]);
assert.strictEqual(subarraySum([1, 1, 1], 2), 2);
assert.strictEqual(isValidParentheses('({[]})'), true);
assert.strictEqual(isValidParentheses('(]'), false);
assert.deepStrictEqual(dailyTemperatures([73, 74, 75, 71, 69, 72, 76, 73]), [1, 1, 4, 2, 1, 1, 0, 0]);
assert.deepStrictEqual(threeSum([-1, 0, 1, 2, -1, -4]), [[-1, -1, 2], [-1, 0, 1]]);
assert.strictEqual(trap([0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]), 6);

const n1 = new ListNode(1, new ListNode(2, new ListNode(3)));
const rev = reverseList(n1);
assert.strictEqual(rev.val, 3);
assert.strictEqual(hasCycle(rev), false);
rev.next.next.next = rev;
assert.strictEqual(hasCycle(rev), true);

assert.strictEqual(searchRotated([4, 5, 6, 7, 0, 1, 2], 0), 4);
assert.strictEqual(minEatingSpeed([3, 6, 7, 11], 8), 4);

console.log('All 15 Basic-to-Intermediate DSA test suites passed.');
