/**
 * Realistic Day-by-Day Apna College Alpha (Java DSA) Study Plan.
 * Starts with a 4-day notes-only Revision Warmup (no videos needed) covering everything before OOPs,
 * then follows the full course from OOPs through Segment Trees.
 * Every day maps dynamically to a real calendar date (IST YYYY-MM-DD) from the chosen startDate.
 */
export const APNA_COLLEGE_DAILY_PLAN = [
  // ===== Phase 0: Pre-OOPs Notes Revision Warmup (No Videos) =====
  {
    day: 1,
    phase: 'Warmup Revision',
    title: 'Revise: Java Basics, Flow Control & Functions',
    videos: [],
    notesOnly: true,
    questions: [
      { key: 'lc-9', title: 'Palindrome Number', difficulty: 'Easy', url: 'https://leetcode.com/problems/palindrome-number/' },
      { key: 'lc-258', title: 'Add Digits', difficulty: 'Easy', url: 'https://leetcode.com/problems/add-digits/' },
    ],
    revise: 'Skim your notes (no videos): primitives & casting, operators, switch/if-else, loops, nested pattern logic, call-by-value & scope.',
  },
  {
    day: 2,
    phase: 'Warmup Revision',
    title: 'Revise: 1D Arrays, Binary Search & Kadane’s',
    videos: [],
    notesOnly: true,
    questions: [
      { key: 'lc-53', title: 'Maximum Subarray', difficulty: 'Medium', url: 'https://leetcode.com/problems/maximum-subarray/' },
      { key: 'lc-121', title: 'Best Time to Buy and Sell Stock', difficulty: 'Easy', url: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock/' },
    ],
    revise: 'Skim notes: Linear vs Binary Search template, prefix sums, subarray sums, Kadane’s algorithm, and Trapping Rainwater logic.',
  },
  {
    day: 3,
    phase: 'Warmup Revision',
    title: 'Revise: 2D Matrices & Basic Sorting',
    videos: [],
    notesOnly: true,
    questions: [
      { key: 'lc-54', title: 'Spiral Matrix', difficulty: 'Medium', url: 'https://leetcode.com/problems/spiral-matrix/' },
      { key: 'lc-74', title: 'Search a 2D Matrix', difficulty: 'Medium', url: 'https://leetcode.com/problems/search-a-2d-matrix/' },
    ],
    revise: 'Skim notes: Bubble, Selection, Insertion, Counting sort + `Arrays.sort()`, Diagonal Sum, Spiral Matrix boundary loops, Staircase Search.',
  },
  {
    day: 4,
    phase: 'Warmup Revision',
    title: 'Revise: Strings, StringBuilder & Bit Manipulation',
    videos: [],
    notesOnly: true,
    questions: [
      { key: 'lc-125', title: 'Valid Palindrome', difficulty: 'Easy', url: 'https://leetcode.com/problems/valid-palindrome/' },
      { key: 'lc-136', title: 'Single Number', difficulty: 'Easy', url: 'https://leetcode.com/problems/single-number/' },
    ],
    revise: 'Skim notes: String immutability vs `StringBuilder`, string compression, bitwise ops (`get/set/clear/update` bit), XOR trick, fast exponentiation.',
  },

  // ===== Phase 1: OOPs, Complexity, Recursion & Backtracking =====
  {
    day: 5,
    phase: 'OOPs & Recursion',
    title: 'OOPs Foundations & Encapsulation',
    videos: [
      'Classes & Objects, Access Modifiers (public/private/protected/default)',
      'Getters & Setters, Encapsulation',
      'Constructors (Non-parameterized, Parameterized, Copy) & Destructors note',
    ],
    questions: [
      { key: 'lc-1603', title: 'Design Parking System', difficulty: 'Easy', url: 'https://leetcode.com/problems/design-parking-system/' },
      { key: 'lc-303', title: 'Range Sum Query - Immutable', difficulty: 'Easy', url: 'https://leetcode.com/problems/range-sum-query-immutable/' },
    ],
    revise: 'Day 4: Shallow vs deep copy arrays & `StringBuilder` mutability.',
  },
  {
    day: 6,
    phase: 'OOPs & Recursion',
    title: 'Inheritance, Polymorphism & Abstraction',
    videos: [
      'Inheritance (Single, Multi-level, Hierarchical, Hybrid)',
      'Polymorphism (Method Overloading vs Overriding)',
      'Abstract Classes, Interfaces, Multiple Inheritance via Interfaces',
      'static, super, and this keywords',
    ],
    questions: [
      { key: 'lc-2043', title: 'Simple Bank System', difficulty: 'Medium', url: 'https://leetcode.com/problems/simple-bank-system/' },
      { key: 'lc-1396', title: 'Design Underground System', difficulty: 'Medium', url: 'https://leetcode.com/problems/design-underground-system/' },
    ],
    revise: 'Draw the 4 pillars of OOPs from memory (maps directly to 26CS3PCOOP).',
  },
  {
    day: 7,
    phase: 'OOPs & Recursion',
    title: 'Time & Space Complexity',
    videos: [
      'Big-O, Big-Omega & Big-Theta notations',
      'Analyzing loops (nested, half-step, log n) & Recursion Space Complexity',
      'Common complexity orders (O(1), O(log n), O(n), O(n log n), O(2ⁿ))',
    ],
    questions: [
      { key: 'lc-217', title: 'Contains Duplicate', difficulty: 'Easy', url: 'https://leetcode.com/problems/contains-duplicate/' },
      { key: 'lc-704', title: 'Binary Search', difficulty: 'Easy', url: 'https://leetcode.com/problems/binary-search/' },
    ],
    revise: 'Overloading vs Overriding & Interface vs Abstract Class.',
  },
  {
    day: 8,
    phase: 'OOPs & Recursion',
    title: 'Recursion Basics (Part 1)',
    videos: [
      'Call Stack & Base Case visualization',
      'Print n→1 & 1→n, Factorial, Sum of first N natural numbers',
      'Nth Fibonacci number, Check if array is sorted',
    ],
    questions: [
      { key: 'lc-509', title: 'Fibonacci Number', difficulty: 'Easy', url: 'https://leetcode.com/problems/fibonacci-number/' },
      { key: 'lc-326', title: 'Power of Three', difficulty: 'Easy', url: 'https://leetcode.com/problems/power-of-three/' },
    ],
    revise: 'Write time & space complexity of Binary Search from memory.',
  },
  {
    day: 9,
    phase: 'OOPs & Recursion',
    title: 'Recursion Basics (Part 2)',
    videos: [
      'First & Last occurrence of element in array',
      'Print xⁿ (normal O(n) vs optimized O(log n))',
      'Tiling Problem, Remove duplicates in string, Friends Pairing, Binary Strings',
    ],
    questions: [
      { key: 'lc-50', title: 'Pow(x, n)', difficulty: 'Medium', url: 'https://leetcode.com/problems/powx-n/' },
      { key: 'lc-238', title: 'Product of Array Except Self', difficulty: 'Medium', url: 'https://leetcode.com/problems/product-of-array-except-self/' },
    ],
    revise: 'Trace the call stack of Fibonacci(5) on paper.',
  },
  {
    day: 10,
    phase: 'OOPs & Recursion',
    title: 'Divide & Conquer',
    videos: [
      'Merge Sort (theory + code + O(n log n) analysis)',
      'Quick Sort (pivot & partition + worst-case note)',
      'Search in Rotated Sorted Array',
    ],
    questions: [
      { key: 'lc-912', title: 'Sort an Array', difficulty: 'Medium', url: 'https://leetcode.com/problems/sort-an-array/' },
      { key: 'lc-33', title: 'Search in Rotated Sorted Array', difficulty: 'Medium', url: 'https://leetcode.com/problems/search-in-rotated-sorted-array/' },
    ],
    revise: 'Optimized xⁿ recursion & Tiling Problem recurrence.',
  },
  {
    day: 11,
    phase: 'OOPs & Recursion',
    title: 'Backtracking Basics',
    videos: [
      'Backtracking on Arrays (undo step after recursive call)',
      'Find Subsets of a string',
      'Find Permutations of a string',
    ],
    questions: [
      { key: 'lc-78', title: 'Subsets', difficulty: 'Medium', url: 'https://leetcode.com/problems/subsets/' },
      { key: 'lc-46', title: 'Permutations', difficulty: 'Medium', url: 'https://leetcode.com/problems/permutations/' },
    ],
    revise: 'Merge Sort vs Quick Sort (time, space, stability).',
  },
  {
    day: 12,
    phase: 'OOPs & Recursion',
    title: 'Backtracking Classics (N-Queens & Sudoku)',
    videos: [
      'N-Queens (all ways, count ways, print 1 solution)',
      'Grid Ways & mathematical shortcut',
      'Sudoku Solver',
    ],
    questions: [
      { key: 'lc-39', title: 'Combination Sum', difficulty: 'Medium', url: 'https://leetcode.com/problems/combination-sum/' },
      { key: 'lc-51', title: 'N-Queens', difficulty: 'Hard', url: 'https://leetcode.com/problems/n-queens/' },
    ],
    revise: 'Re-code Subsets without looking at notes.',
  },

  // ===== Phase 2: Linear Data Structures =====
  {
    day: 13,
    phase: 'Linear DS',
    title: 'ArrayLists & Two Pointers',
    videos: [
      'ArrayList operations, Sorting, Multi-dimensional ArrayLists',
      'Container With Most Water (Brute O(n²) → 2-Pointer O(n))',
      'Pair Sum 1 (sorted) & Pair Sum 2 (rotated sorted)',
    ],
    questions: [
      { key: 'lc-11', title: 'Container With Most Water', difficulty: 'Medium', url: 'https://leetcode.com/problems/container-with-most-water/' },
      { key: 'lc-118', title: 'Pascal’s Triangle', difficulty: 'Easy', url: 'https://leetcode.com/problems/pascals-triangle/' },
    ],
    revise: 'N-Queens `isSafe` checks (vertical, left-diag, right-diag).',
  },
  {
    day: 14,
    phase: 'Linear DS',
    title: 'Linked Lists (Part 1 — Build & Reverse)',
    videos: [
      'Node class, Head/Tail, Add First/Last/Middle, Remove First/Last',
      'Iterative & Recursive Search',
      'Reverse a Linked List & Remove Nth Node from End',
    ],
    questions: [
      { key: 'lc-206', title: 'Reverse Linked List', difficulty: 'Easy', url: 'https://leetcode.com/problems/reverse-linked-list/' },
      { key: 'lc-19', title: 'Remove Nth Node From End of List', difficulty: 'Medium', url: 'https://leetcode.com/problems/remove-nth-node-from-end-of-list/' },
    ],
    revise: 'Container With Most Water — why move the shorter pointer?',
  },
  {
    day: 15,
    phase: 'Linear DS',
    title: 'Linked Lists (Part 2 — Cycles & Merge)',
    videos: [
      'Floyd’s Cycle Detection (slow/fast pointers) & Remove Cycle',
      'Java JCF LinkedList, Merge Sort on Linked List',
      'Zig-Zag Linked List & Doubly Linked List basics',
    ],
    questions: [
      { key: 'lc-141', title: 'Linked List Cycle', difficulty: 'Easy', url: 'https://leetcode.com/problems/linked-list-cycle/' },
      { key: 'lc-21', title: 'Merge Two Sorted Lists', difficulty: 'Easy', url: 'https://leetcode.com/problems/merge-two-sorted-lists/' },
    ],
    revise: 'Reverse Linked List (3-pointer pattern: prev, curr, next).',
  },
  {
    day: 16,
    phase: 'Linear DS',
    title: 'Linked List Boss Fight: LRU Cache',
    videos: [
      'Review Doubly Linked List add/remove in O(1)',
      'Trace LRU Cache (HashMap + Doubly Linked List)',
    ],
    questions: [
      { key: 'lc-146', title: 'LRU Cache', difficulty: 'Medium', url: 'https://leetcode.com/problems/lru-cache/' },
      { key: 'lc-234', title: 'Palindrome Linked List', difficulty: 'Easy', url: 'https://leetcode.com/problems/palindrome-linked-list/' },
    ],
    revise: 'Floyd’s cycle removal edge case (cycle starts at head).',
  },
  {
    day: 17,
    phase: 'Linear DS',
    title: 'Stacks (Part 1 — Implementation & Classics)',
    videos: [
      'Stack using ArrayList, LinkedList & JCF Stack',
      'Push at Bottom, Reverse a String & Reverse a Stack',
      'Stock Span Problem',
    ],
    questions: [
      { key: 'lc-20', title: 'Valid Parentheses', difficulty: 'Easy', url: 'https://leetcode.com/problems/valid-parentheses/' },
      { key: 'lc-155', title: 'Min Stack', difficulty: 'Medium', url: 'https://leetcode.com/problems/min-stack/' },
    ],
    revise: 'Sketch LRU Cache `get()` and `put()` steps.',
  },
  {
    day: 18,
    phase: 'Linear DS',
    title: 'Stacks (Part 2 — Monotonic Stack)',
    videos: [
      'Next Greater Element (right/left, smaller/greater)',
      'Valid Parentheses & Duplicate Parentheses',
      'Max Area in Histogram (Hard — core monotonic stack)',
    ],
    questions: [
      { key: 'lc-739', title: 'Daily Temperatures', difficulty: 'Medium', url: 'https://leetcode.com/problems/daily-temperatures/' },
      { key: 'lc-84', title: 'Largest Rectangle in Histogram', difficulty: 'Hard', url: 'https://leetcode.com/problems/largest-rectangle-in-histogram/' },
    ],
    revise: 'Re-solve Valid Parentheses & Stock Span idea.',
  },
  {
    day: 19,
    phase: 'Linear DS',
    title: 'Queues & Deques',
    videos: [
      'Queue using Array, Circular Queue, LinkedList & JCF',
      'Queue using 2 Stacks, Stack using 2 Queues',
      'First Non-Repeating Letter, Interleave 2 Halves, Queue Reversal & Deque',
    ],
    questions: [
      { key: 'lc-232', title: 'Implement Queue using Stacks', difficulty: 'Easy', url: 'https://leetcode.com/problems/implement-queue-using-stacks/' },
      { key: 'lc-225', title: 'Implement Stack using Queues', difficulty: 'Easy', url: 'https://leetcode.com/problems/implement-stack-using-queues/' },
    ],
    revise: 'Next Greater Element template using Stack of indices.',
  },
  {
    day: 20,
    phase: 'Linear DS',
    title: 'Greedy Algorithms',
    videos: [
      'Activity Selection & Comparator sorting',
      'Fractional Knapsack & Min Absolute Difference Pairs',
      'Max Length Chain of Pairs, Indian Coins & Job Sequencing',
    ],
    questions: [
      { key: 'lc-455', title: 'Assign Cookies', difficulty: 'Easy', url: 'https://leetcode.com/problems/assign-cookies/' },
      { key: 'lc-435', title: 'Non-overlapping Intervals', difficulty: 'Medium', url: 'https://leetcode.com/problems/non-overlapping-intervals/' },
      { key: 'lc-55', title: 'Jump Game', difficulty: 'Medium', url: 'https://leetcode.com/problems/jump-game/' },
    ],
    revise: 'Circular Queue `(rear + 1) % size` formula.',
  },

  // ===== Phase 3: Trees, BST, Heaps, Hashing & Tries =====
  {
    day: 21,
    phase: 'Trees & Heaps',
    title: 'Binary Trees (Part 1 — Traversals)',
    videos: [
      'Build Tree from Preorder',
      'Preorder, Inorder, Postorder & Level Order (BFS) Traversals',
      'Height, Count of Nodes & Sum of Nodes',
    ],
    questions: [
      { key: 'lc-94', title: 'Binary Tree Inorder Traversal', difficulty: 'Easy', url: 'https://leetcode.com/problems/binary-tree-inorder-traversal/' },
      { key: 'lc-104', title: 'Maximum Depth of Binary Tree', difficulty: 'Easy', url: 'https://leetcode.com/problems/maximum-depth-of-binary-tree/' },
      { key: 'lc-102', title: 'Binary Tree Level Order Traversal', difficulty: 'Medium', url: 'https://leetcode.com/problems/binary-tree-level-order-traversal/' },
    ],
    revise: 'Activity Selection — why sort by end time?',
  },
  {
    day: 22,
    phase: 'Trees & Heaps',
    title: 'Binary Trees (Part 2 — Diameter & Views)',
    videos: [
      'Diameter of a Tree (O(n²) vs O(n) Info class)',
      'Subtree of Another Tree',
      'Top View of a Binary Tree (Queue + Horizontal Distance)',
    ],
    questions: [
      { key: 'lc-543', title: 'Diameter of Binary Tree', difficulty: 'Easy', url: 'https://leetcode.com/problems/diameter-of-binary-tree/' },
      { key: 'lc-572', title: 'Subtree of Another Tree', difficulty: 'Easy', url: 'https://leetcode.com/problems/subtree-of-another-tree/' },
    ],
    revise: 'Level Order BFS using `null` marker vs `queue.size()` loop.',
  },
  {
    day: 23,
    phase: 'Trees & Heaps',
    title: 'Binary Trees (Part 3 — LCA & Paths)',
    videos: [
      'Kth Level of a Tree',
      'Lowest Common Ancestor (Approach 1 & O(1)-path Approach 2)',
      'Min Distance between Nodes, Kth Ancestor & Transform to Sum Tree',
    ],
    questions: [
      { key: 'lc-236', title: 'Lowest Common Ancestor of a Binary Tree', difficulty: 'Medium', url: 'https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-tree/' },
      { key: 'lc-100', title: 'Same Tree', difficulty: 'Easy', url: 'https://leetcode.com/problems/same-tree/' },
    ],
    revise: 'Diameter O(n) single-pass recursion.',
  },
  {
    day: 24,
    phase: 'Trees & Heaps',
    title: 'BST (Part 1 — Core Operations)',
    videos: [
      'Build BST, Search in BST, Delete a Node (3 cases)',
      'Print in Range & Root-to-Leaf Paths',
      'Validate BST & Mirror a BST',
    ],
    questions: [
      { key: 'lc-700', title: 'Search in a Binary Search Tree', difficulty: 'Easy', url: 'https://leetcode.com/problems/search-in-a-binary-search-tree/' },
      { key: 'lc-98', title: 'Validate Binary Search Tree', difficulty: 'Medium', url: 'https://leetcode.com/problems/validate-binary-search-tree/' },
    ],
    revise: 'LCA recursion base cases & return logic.',
  },
  {
    day: 25,
    phase: 'Trees & Heaps',
    title: 'BST (Part 2 — Balanced & AVL Intro)',
    videos: [
      'Sorted Array to Balanced BST',
      'Convert BST to Balanced BST',
      'Size of Largest BST in Binary Tree & Merge 2 BSTs',
      'AVL Trees concept (LL/RR/LR/RL rotations)',
    ],
    questions: [
      { key: 'lc-108', title: 'Convert Sorted Array to BST', difficulty: 'Easy', url: 'https://leetcode.com/problems/convert-sorted-array-to-binary-search-tree/' },
      { key: 'lc-235', title: 'Lowest Common Ancestor of a BST', difficulty: 'Medium', url: 'https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-search-tree/' },
    ],
    revise: 'Delete node in BST (2-children inorder successor case).',
  },
  {
    day: 26,
    phase: 'Trees & Heaps',
    title: 'Heaps & Priority Queues',
    videos: [
      'PriorityQueue in Java, Comparable objects',
      'Insert, Peek, Remove & Heapify in Heap',
      'Heap Sort, Nearby Cars, Connect N Ropes, Weakest Soldier & Sliding Window Max',
    ],
    questions: [
      { key: 'lc-215', title: 'Kth Largest Element in an Array', difficulty: 'Medium', url: 'https://leetcode.com/problems/kth-largest-element-in-an-array/' },
      { key: 'lc-347', title: 'Top K Frequent Elements', difficulty: 'Medium', url: 'https://leetcode.com/problems/top-k-frequent-elements/' },
    ],
    revise: 'Why inorder traversal of a BST is always sorted.',
  },
  {
    day: 27,
    phase: 'Trees & Heaps',
    title: 'HashMaps & HashSets',
    videos: [
      'Internal HashMap implementation (buckets, hashCode, rehash)',
      'LinkedHashMap, TreeMap, HashSet, LinkedHashSet, TreeSet',
      'Majority Element, Valid Anagram, Itinerary Tickets & Subarray Sum = K',
    ],
    questions: [
      { key: 'lc-1', title: 'Two Sum', difficulty: 'Easy', url: 'https://leetcode.com/problems/two-sum/' },
      { key: 'lc-706', title: 'Design HashMap', difficulty: 'Easy', url: 'https://leetcode.com/problems/design-hashmap/' },
      { key: 'lc-560', title: 'Subarray Sum Equals K', difficulty: 'Medium', url: 'https://leetcode.com/problems/subarray-sum-equals-k/' },
    ],
    revise: 'Heap `parent = (i-1)/2`, `left = 2i+1`, `right = 2i+2`.',
  },
  {
    day: 28,
    phase: 'Trees & Heaps',
    title: 'Tries (Prefix Trees)',
    videos: [
      'Trie Node, Insert & Search',
      'Word Break Problem & Prefix Problem',
      'StartsWith, Count Unique Substrings & Longest Word with All Prefixes',
    ],
    questions: [
      { key: 'lc-208', title: 'Implement Trie (Prefix Tree)', difficulty: 'Medium', url: 'https://leetcode.com/problems/implement-trie-prefix-tree/' },
      { key: 'lc-139', title: 'Word Break', difficulty: 'Medium', url: 'https://leetcode.com/problems/word-break/' },
    ],
    revise: 'Prefix-sum + HashMap trick for Subarray Sum Equals K.',
  },

  // ===== Phase 4: Graphs, DP & Segment Trees =====
  {
    day: 29,
    phase: 'Graphs & DP',
    title: 'Graphs (Part 1 — Representation, BFS & DFS)',
    videos: [
      'Adjacency List creation (ArrayList<Edge>[])',
      'BFS, DFS & Has Path',
      'Connected Components',
    ],
    questions: [
      { key: 'lc-200', title: 'Number of Islands', difficulty: 'Medium', url: 'https://leetcode.com/problems/number-of-islands/' },
      { key: 'lc-733', title: 'Flood Fill', difficulty: 'Easy', url: 'https://leetcode.com/problems/flood-fill/' },
    ],
    revise: 'Trie node structure (`children[26]` + `eow` boolean).',
  },
  {
    day: 30,
    phase: 'Graphs & DP',
    title: 'Graphs (Part 2 — Cycles & Topological Sort)',
    videos: [
      'Cycle Detection in Undirected & Directed Graphs',
      'Bipartite Graph check',
      'Topological Sort (DFS & Kahn’s BFS Algorithm)',
    ],
    questions: [
      { key: 'lc-207', title: 'Course Schedule', difficulty: 'Medium', url: 'https://leetcode.com/problems/course-schedule/' },
      { key: 'lc-785', title: 'Is Graph Bipartite?', difficulty: 'Medium', url: 'https://leetcode.com/problems/is-graph-bipartite/' },
    ],
    revise: 'BFS Queue vs DFS Recursion template.',
  },
  {
    day: 31,
    phase: 'Graphs & DP',
    title: 'Graphs (Part 3 — Shortest Paths)',
    videos: [
      'All Paths from Source to Target',
      'Dijkstra’s Algorithm (PriorityQueue)',
      'Bellman-Ford Algorithm (negative edges)',
    ],
    questions: [
      { key: 'lc-743', title: 'Network Delay Time', difficulty: 'Medium', url: 'https://leetcode.com/problems/network-delay-time/' },
      { key: 'lc-787', title: 'Cheapest Flights Within K Stops', difficulty: 'Medium', url: 'https://leetcode.com/problems/cheapest-flights-within-k-stops/' },
    ],
    revise: 'Kahn’s in-degree array + queue algorithm.',
  },
  {
    day: 32,
    phase: 'Graphs & DP',
    title: 'Graphs (Part 4 & 5 — MST, DSU & Bridges)',
    videos: [
      'Prim’s Algorithm (MST)',
      'Disjoint Set Union (Union by Rank + Path Compression) & Kruskal’s MST',
      'Kosaraju’s SCC & Tarjan’s Bridge / Articulation Point (overview)',
    ],
    questions: [
      { key: 'lc-1584', title: 'Min Cost to Connect All Points', difficulty: 'Medium', url: 'https://leetcode.com/problems/min-cost-to-connect-all-points/' },
      { key: 'lc-684', title: 'Redundant Connection', difficulty: 'Medium', url: 'https://leetcode.com/problems/redundant-connection/' },
    ],
    revise: 'When does Dijkstra fail where Bellman-Ford works?',
  },
  {
    day: 33,
    phase: 'Graphs & DP',
    title: 'DP (Part 1 — Memoization vs Tabulation)',
    videos: [
      'Introduction to DP (overlapping subproblems & optimal substructure)',
      'Fibonacci (Recursion → Memoization → Tabulation)',
      'Climbing Stairs (all 3 approaches)',
    ],
    questions: [
      { key: 'lc-70', title: 'Climbing Stairs', difficulty: 'Easy', url: 'https://leetcode.com/problems/climbing-stairs/' },
      { key: 'lc-198', title: 'House Robber', difficulty: 'Medium', url: 'https://leetcode.com/problems/house-robber/' },
    ],
    revise: 'DSU `find(x)` path compression & `union(a, b)`.',
  },
  {
    day: 34,
    phase: 'Graphs & DP',
    title: 'DP (Part 2 — 0/1 Knapsack & Subsets)',
    videos: [
      '0/1 Knapsack (Recursion → Memoization → Tabulation)',
      'Target Sum Subset',
      'Unbounded Knapsack',
    ],
    questions: [
      { key: 'lc-416', title: 'Partition Equal Subset Sum', difficulty: 'Medium', url: 'https://leetcode.com/problems/partition-equal-subset-sum/' },
      { key: 'lc-494', title: 'Target Sum', difficulty: 'Medium', url: 'https://leetcode.com/problems/target-sum/' },
    ],
    revise: 'Re-write Climbing Stairs tabulation in 6 lines.',
  },
  {
    day: 35,
    phase: 'Graphs & DP',
    title: 'DP (Part 3 — Coin Change & LCS)',
    videos: [
      'Coin Change (ways) & Rod Cutting',
      'Longest Common Subsequence (Memo + Tab)',
      'Longest Common Substring',
    ],
    questions: [
      { key: 'lc-322', title: 'Coin Change', difficulty: 'Medium', url: 'https://leetcode.com/problems/coin-change/' },
      { key: 'lc-1143', title: 'Longest Common Subsequence', difficulty: 'Medium', url: 'https://leetcode.com/problems/longest-common-subsequence/' },
    ],
    revise: 'Difference between 0/1 and Unbounded Knapsack transition.',
  },
  {
    day: 36,
    phase: 'Graphs & DP',
    title: 'DP (Part 4–6 — Edit Distance, LIS & MCM)',
    videos: [
      'Longest Increasing Subsequence (LIS) & Edit Distance',
      'Wildcard Matching & Catalan Numbers',
      'Matrix Chain Multiplication (MCM) intro',
    ],
    questions: [
      { key: 'lc-72', title: 'Edit Distance', difficulty: 'Medium', url: 'https://leetcode.com/problems/edit-distance/' },
      { key: 'lc-300', title: 'Longest Increasing Subsequence', difficulty: 'Medium', url: 'https://leetcode.com/problems/longest-increasing-subsequence/' },
    ],
    revise: 'Draw the 2D DP table for LCS("abc", "ac").',
  },
  {
    day: 37,
    phase: 'Graphs & DP',
    title: 'Segment Trees & Final Wrap-Up',
    videos: [
      'Creation / Construction of Segment Tree (O(n))',
      'Range Sum / Max Query (O(log n))',
      'Point Update on Segment Tree (O(log n))',
    ],
    questions: [
      { key: 'lc-307', title: 'Range Sum Query - Mutable', difficulty: 'Medium', url: 'https://leetcode.com/problems/range-sum-query-mutable/' },
      { key: 'lc-56', title: 'Merge Intervals', difficulty: 'Medium', url: 'https://leetcode.com/problems/merge-intervals/' },
    ],
    revise: 'Pick any 2 overdue problems from your Revision Queue and solve cleanly!',
  },
];

export const DAILY_PLAN_PHASES = [
  'All',
  'Warmup Revision',
  'OOPs & Recursion',
  'Linear DS',
  'Trees & Heaps',
  'Graphs & DP',
];

/**
 * January 2027 exam dates. Each exam blocks the exam day AND the 2 days prior.
 */
export const EXAM_DATES_JAN_2027 = [
  '2027-01-04',
  '2027-01-05',
  '2027-01-06',
  '2027-01-11',
  '2027-01-13',
  '2027-01-19',
  '2027-01-21',
  '2027-01-27',
];

function buildBlockedDatesSet(examDates, addDaysFn) {
  const blocked = new Set();
  for (const exam of examDates) {
    blocked.add(addDaysFn(exam, -2));
    blocked.add(addDaysFn(exam, -1));
    blocked.add(exam);
  }
  return blocked;
}

/**
 * Maps each roadmap day to a real calendar date:
 * 1) Skips every January 2027 exam day AND the 2 days prior.
 * 2) After exams (Jan 28+), skips Wednesdays & Sundays as built-in rest/buffer days
 *    so the 37-day plan spreads sustainably to ~mid-March with zero burnout.
 * 3) Adds `gapDays` & `gapRecapTitle` whenever there was a >= 3 day break before a session.
 */
export function computeExamAwareSchedule(plan, startDate, addDaysFn, diffDaysFn) {
  const blocked = buildBlockedDatesSet(EXAM_DATES_JAN_2027, addDaysFn);
  const scheduleByDay = new Map();
  let cursor = startDate;
  let prevDate = null;
  let prevTitle = null;

  const isRestDayAfterExams = (dateStr) => {
    if (dateStr < '2027-01-28') return false;
    const [y, m, d] = dateStr.split('-').map(Number);
    const dow = new Date(Date.UTC(y, m - 1, d, 6, 0, 0)).getUTCDay(); // 0=Sun, 3=Wed
    return dow === 0 || dow === 3;
  };

  for (const item of plan) {
    while (blocked.has(cursor) || isRestDayAfterExams(cursor)) {
      cursor = addDaysFn(cursor, 1);
    }
    const gapDays = prevDate ? diffDaysFn(prevDate, cursor) - 1 : 0;
    scheduleByDay.set(item.day, {
      date: cursor,
      gapDays,
      gapRecapTitle: gapDays >= 3 ? prevTitle : null,
    });
    prevDate = cursor;
    prevTitle = item.title;
    cursor = addDaysFn(cursor, 1);
  }

  return scheduleByDay;
}
