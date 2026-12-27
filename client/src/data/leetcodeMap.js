/**
 * Curated offline Topic -> LeetCode mapping aligned to Apna College Alpha Java DSA.
 * NOTE: LRU Cache is under Linked Lists; Design HashMap is under HashMaps.
 */
export const LEETCODE_MAP = {
  foundations: [
    { key: 'lc-53', title: 'Maximum Subarray', difficulty: 'Medium', pattern: 'Kadane’s Algorithm', url: 'https://leetcode.com/problems/maximum-subarray/' },
    { key: 'lc-121', title: 'Best Time to Buy and Sell Stock', difficulty: 'Easy', pattern: 'Running Min / Array', url: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock/' },
    { key: 'lc-125', title: 'Valid Palindrome', difficulty: 'Easy', pattern: 'Two Pointers / Strings', url: 'https://leetcode.com/problems/valid-palindrome/' },
    { key: 'lc-136', title: 'Single Number', difficulty: 'Easy', pattern: 'Bit Manipulation (XOR)', url: 'https://leetcode.com/problems/single-number/' },
  ],
  oops: [
    { key: 'lc-1603', title: 'Design Parking System', difficulty: 'Easy', pattern: 'Class Design', url: 'https://leetcode.com/problems/design-parking-system/' },
    { key: 'lc-2043', title: 'Simple Bank System', difficulty: 'Medium', pattern: 'Encapsulation & State', url: 'https://leetcode.com/problems/simple-bank-system/' },
    { key: 'lc-1396', title: 'Design Underground System', difficulty: 'Medium', pattern: 'Object Modeling', url: 'https://leetcode.com/problems/design-underground-system/' },
    { key: 'lc-303', title: 'Range Sum Query - Immutable', difficulty: 'Easy', pattern: 'Constructor Precompute', url: 'https://leetcode.com/problems/range-sum-query-immutable/' },
  ],
  complexity: [
    { key: 'lc-217', title: 'Contains Duplicate', difficulty: 'Easy', pattern: 'O(n²) vs O(n log n) vs O(n)', url: 'https://leetcode.com/problems/contains-duplicate/' },
    { key: 'lc-238', title: 'Product of Array Except Self', difficulty: 'Medium', pattern: 'O(n) Time, O(1) Space', url: 'https://leetcode.com/problems/product-of-array-except-self/' },
    { key: 'lc-704', title: 'Binary Search', difficulty: 'Easy', pattern: 'O(log n)', url: 'https://leetcode.com/problems/binary-search/' },
  ],
  recursion: [
    { key: 'lc-509', title: 'Fibonacci Number', difficulty: 'Easy', pattern: 'Base Case / Recurrence', url: 'https://leetcode.com/problems/fibonacci-number/' },
    { key: 'lc-50', title: 'Pow(x, n)', difficulty: 'Medium', pattern: 'Binary Exponentiation', url: 'https://leetcode.com/problems/powx-n/' },
    { key: 'lc-326', title: 'Power of Three', difficulty: 'Easy', pattern: 'Recursive Reduction', url: 'https://leetcode.com/problems/power-of-three/' },
  ],
  'divide-conquer': [
    { key: 'lc-912', title: 'Sort an Array', difficulty: 'Medium', pattern: 'Merge Sort', url: 'https://leetcode.com/problems/sort-an-array/' },
    { key: 'lc-33', title: 'Search in Rotated Sorted Array', difficulty: 'Medium', pattern: 'Modified Binary Search', url: 'https://leetcode.com/problems/search-in-rotated-sorted-array/' },
    { key: 'lc-169', title: 'Majority Element', difficulty: 'Easy', pattern: 'D&C / Boyer-Moore', url: 'https://leetcode.com/problems/majority-element/' },
  ],
  backtracking: [
    { key: 'lc-78', title: 'Subsets', difficulty: 'Medium', pattern: 'Include / Exclude', url: 'https://leetcode.com/problems/subsets/' },
    { key: 'lc-46', title: 'Permutations', difficulty: 'Medium', pattern: 'Swap / Used Array', url: 'https://leetcode.com/problems/permutations/' },
    { key: 'lc-39', title: 'Combination Sum', difficulty: 'Medium', pattern: 'Target Backtracking', url: 'https://leetcode.com/problems/combination-sum/' },
    { key: 'lc-51', title: 'N-Queens', difficulty: 'Hard', pattern: 'Board Backtracking', url: 'https://leetcode.com/problems/n-queens/' },
  ],
  arraylists: [
    { key: 'lc-11', title: 'Container With Most Water', difficulty: 'Medium', pattern: 'Two Pointers', url: 'https://leetcode.com/problems/container-with-most-water/' },
    { key: 'lc-15', title: '3Sum', difficulty: 'Medium', pattern: 'Sort + Two Pointers', url: 'https://leetcode.com/problems/3sum/' },
    { key: 'lc-118', title: 'Pascal’s Triangle', difficulty: 'Easy', pattern: 'Nested ArrayList', url: 'https://leetcode.com/problems/pascals-triangle/' },
  ],
  'linked-lists': [
    { key: 'lc-206', title: 'Reverse Linked List', difficulty: 'Easy', pattern: 'Pointer Reversal', url: 'https://leetcode.com/problems/reverse-linked-list/' },
    { key: 'lc-141', title: 'Linked List Cycle', difficulty: 'Easy', pattern: 'Fast & Slow Pointers', url: 'https://leetcode.com/problems/linked-list-cycle/' },
    { key: 'lc-21', title: 'Merge Two Sorted Lists', difficulty: 'Easy', pattern: 'Dummy Node', url: 'https://leetcode.com/problems/merge-two-sorted-lists/' },
    { key: 'lc-146', title: 'LRU Cache', difficulty: 'Medium', pattern: 'Doubly Linked List + HashMap', url: 'https://leetcode.com/problems/lru-cache/' },
  ],
  'stacks-queues': [
    { key: 'lc-20', title: 'Valid Parentheses', difficulty: 'Easy', pattern: 'Stack Matching', url: 'https://leetcode.com/problems/valid-parentheses/' },
    { key: 'lc-232', title: 'Implement Queue using Stacks', difficulty: 'Easy', pattern: 'Amortized Stack', url: 'https://leetcode.com/problems/implement-queue-using-stacks/' },
    { key: 'lc-739', title: 'Daily Temperatures', difficulty: 'Medium', pattern: 'Monotonic Stack', url: 'https://leetcode.com/problems/daily-temperatures/' },
    { key: 'lc-84', title: 'Largest Rectangle in Histogram', difficulty: 'Hard', pattern: 'Monotonic Stack', url: 'https://leetcode.com/problems/largest-rectangle-in-histogram/' },
  ],
  greedy: [
    { key: 'lc-455', title: 'Assign Cookies', difficulty: 'Easy', pattern: 'Sort + Greedy Match', url: 'https://leetcode.com/problems/assign-cookies/' },
    { key: 'lc-435', title: 'Non-overlapping Intervals', difficulty: 'Medium', pattern: 'Activity Selection', url: 'https://leetcode.com/problems/non-overlapping-intervals/' },
    { key: 'lc-55', title: 'Jump Game', difficulty: 'Medium', pattern: 'Farthest Reach', url: 'https://leetcode.com/problems/jump-game/' },
  ],
  'binary-trees': [
    { key: 'lc-94', title: 'Binary Tree Inorder Traversal', difficulty: 'Easy', pattern: 'DFS Traversal', url: 'https://leetcode.com/problems/binary-tree-inorder-traversal/' },
    { key: 'lc-104', title: 'Maximum Depth of Binary Tree', difficulty: 'Easy', pattern: 'Tree Height', url: 'https://leetcode.com/problems/maximum-depth-of-binary-tree/' },
    { key: 'lc-543', title: 'Diameter of Binary Tree', difficulty: 'Easy', pattern: 'Post-order Height', url: 'https://leetcode.com/problems/diameter-of-binary-tree/' },
    { key: 'lc-102', title: 'Binary Tree Level Order Traversal', difficulty: 'Medium', pattern: 'BFS Queue', url: 'https://leetcode.com/problems/binary-tree-level-order-traversal/' },
  ],
  bst: [
    { key: 'lc-700', title: 'Search in a Binary Search Tree', difficulty: 'Easy', pattern: 'BST Property', url: 'https://leetcode.com/problems/search-in-a-binary-search-tree/' },
    { key: 'lc-98', title: 'Validate Binary Search Tree', difficulty: 'Medium', pattern: 'Range Bounds DFS', url: 'https://leetcode.com/problems/validate-binary-search-tree/' },
    { key: 'lc-108', title: 'Convert Sorted Array to BST', difficulty: 'Easy', pattern: 'Balanced Build', url: 'https://leetcode.com/problems/convert-sorted-array-to-binary-search-tree/' },
  ],
  heaps: [
    { key: 'lc-215', title: 'Kth Largest Element in an Array', difficulty: 'Medium', pattern: 'Min-Heap of Size K', url: 'https://leetcode.com/problems/kth-largest-element-in-an-array/' },
    { key: 'lc-347', title: 'Top K Frequent Elements', difficulty: 'Medium', pattern: 'HashMap + Heap', url: 'https://leetcode.com/problems/top-k-frequent-elements/' },
    { key: 'lc-239', title: 'Sliding Window Maximum', difficulty: 'Hard', pattern: 'Deque / Heap', url: 'https://leetcode.com/problems/sliding-window-maximum/' },
  ],
  hashmaps: [
    { key: 'lc-1', title: 'Two Sum', difficulty: 'Easy', pattern: 'Frequency / Lookup Map', url: 'https://leetcode.com/problems/two-sum/' },
    { key: 'lc-706', title: 'Design HashMap', difficulty: 'Easy', pattern: 'Hashing / Buckets', url: 'https://leetcode.com/problems/design-hashmap/' },
    { key: 'lc-560', title: 'Subarray Sum Equals K', difficulty: 'Medium', pattern: 'Prefix Sum + HashMap', url: 'https://leetcode.com/problems/subarray-sum-equals-k/' },
    { key: 'lc-49', title: 'Group Anagrams', difficulty: 'Medium', pattern: 'Canonical Key Map', url: 'https://leetcode.com/problems/group-anagrams/' },
  ],
  tries: [
    { key: 'lc-208', title: 'Implement Trie (Prefix Tree)', difficulty: 'Medium', pattern: 'Trie Node Array', url: 'https://leetcode.com/problems/implement-trie-prefix-tree/' },
    { key: 'lc-139', title: 'Word Break', difficulty: 'Medium', pattern: 'Trie / DP Prefix', url: 'https://leetcode.com/problems/word-break/' },
    { key: 'lc-720', title: 'Longest Word in Dictionary', difficulty: 'Medium', pattern: 'All-Prefix Check', url: 'https://leetcode.com/problems/longest-word-in-dictionary/' },
  ],
  graphs: [
    { key: 'lc-200', title: 'Number of Islands', difficulty: 'Medium', pattern: 'Grid DFS / BFS', url: 'https://leetcode.com/problems/number-of-islands/' },
    { key: 'lc-207', title: 'Course Schedule', difficulty: 'Medium', pattern: 'Topological Sort / Cycle', url: 'https://leetcode.com/problems/course-schedule/' },
    { key: 'lc-743', title: 'Network Delay Time', difficulty: 'Medium', pattern: 'Dijkstra', url: 'https://leetcode.com/problems/network-delay-time/' },
    { key: 'lc-1584', title: 'Min Cost to Connect All Points', difficulty: 'Medium', pattern: 'MST (Prim’s / Kruskal’s)', url: 'https://leetcode.com/problems/min-cost-to-connect-all-points/' },
  ],
  dp: [
    { key: 'lc-70', title: 'Climbing Stairs', difficulty: 'Easy', pattern: '1D DP', url: 'https://leetcode.com/problems/climbing-stairs/' },
    { key: 'lc-198', title: 'House Robber', difficulty: 'Medium', pattern: 'Take / Skip DP', url: 'https://leetcode.com/problems/house-robber/' },
    { key: 'lc-322', title: 'Coin Change', difficulty: 'Medium', pattern: 'Unbounded Knapsack', url: 'https://leetcode.com/problems/coin-change/' },
    { key: 'lc-1143', title: 'Longest Common Subsequence', difficulty: 'Medium', pattern: '2D Grid DP', url: 'https://leetcode.com/problems/longest-common-subsequence/' },
  ],
  'segment-trees': [
    { key: 'lc-307', title: 'Range Sum Query - Mutable', difficulty: 'Medium', pattern: 'Segment Tree / BIT', url: 'https://leetcode.com/problems/range-sum-query-mutable/' },
    { key: 'lc-315', title: 'Count of Smaller Numbers After Self', difficulty: 'Hard', pattern: 'Segment Tree / Merge Sort', url: 'https://leetcode.com/problems/count-of-smaller-numbers-after-self/' },
  ],
  jcf: [
    { key: 'lc-179', title: 'Largest Number', difficulty: 'Medium', pattern: 'Custom Comparator', url: 'https://leetcode.com/problems/largest-number/' },
    { key: 'lc-56', title: 'Merge Intervals', difficulty: 'Medium', pattern: 'Arrays.sort Comparator', url: 'https://leetcode.com/problems/merge-intervals/' },
    { key: 'lc-349', title: 'Intersection of Two Arrays', difficulty: 'Easy', pattern: 'HashSet', url: 'https://leetcode.com/problems/intersection-of-two-arrays/' },
  ],
};
