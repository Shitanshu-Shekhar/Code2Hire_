export const COMPANIES_SEED = [
  {
    name: 'Wissen Technology',
    slug: 'wissen-technology',
    order: 1,
    overview:
      'Wissen Technology is a specialized technology consulting and engineering firm focused on enterprise software, banking/capital markets systems, cloud engineering, and full-stack platforms.',
    roleFocus: 'Software Engineer / Full-Stack & Java Backend Roles',
    officialCareersUrl: 'https://www.wissen.com/careers/',
    verificationNote:
      'Company overview and domain focus reflect publicly documented Wissen Technology service areas (verified). Specific round formats, technical focus areas, and question examples reflect community-contributed campus interview experiences and may vary by drive.',
    interviewTopics: [
      'Core Java & Collections Framework',
      'Multithreading & Concurrency',
      'SQL Queries, Joins & Indexing',
      'Arrays, Strings & Hashing DSA',
      'REST APIs & Spring / MERN Fundamentals',
      'OOP Design Principles',
    ],
    technicalConcepts: [
      {
        title: 'Java HashMap Internals & equals/hashCode Contract',
        description:
          'Understand bucket collision handling, treeification in Java 8+, load factor, and why overriding both equals and hashCode is required.',
        sourceType: 'community',
      },
      {
        title: 'SQL Joins, Group By & Query Optimization',
        description:
          'Practice writing INNER/LEFT joins, finding Nth highest salary, and explaining B-Tree indexes.',
        sourceType: 'community',
      },
      {
        title: 'Enterprise Software Engineering & Capital Markets Domain',
        description:
          'Wissen builds high-reliability backend, cloud, and data platforms for financial and enterprise clients.',
        sourceType: 'verified',
      },
    ],
    dsaQuestions: [
      {
        title: 'Two Sum',
        topic: 'Arrays',
        difficulty: 'Easy',
        url: 'https://leetcode.com/problems/two-sum/',
        sourceType: 'community',
      },
      {
        title: 'LRU Cache',
        topic: 'Hashing',
        difficulty: 'Medium',
        url: 'https://leetcode.com/problems/lru-cache/',
        sourceType: 'community',
      },
      {
        title: 'Merge Intervals',
        topic: 'Arrays',
        difficulty: 'Medium',
        url: 'https://leetcode.com/problems/merge-intervals/',
        sourceType: 'community',
      },
      {
        title: 'Valid Parentheses',
        topic: 'Stack',
        difficulty: 'Easy',
        url: 'https://leetcode.com/problems/valid-parentheses/',
        sourceType: 'community',
      },
    ],
    checklistItems: [
      { id: 'wissen-1', label: 'Revise Core Java OOP, Collections & Exception Handling', category: 'Core Language' },
      { id: 'wissen-2', label: 'Practice SQL joins, subqueries, and normalization (1NF–BCNF)', category: 'Database' },
      { id: 'wissen-3', label: 'Solve medium array, string, and hashing problems', category: 'DSA' },
      { id: 'wissen-4', label: 'Prepare architecture walkthrough of your flagship full-stack project', category: 'Projects' },
      { id: 'wissen-5', label: 'Review Java multithreading basics (Runnable, ExecutorService, synchronized)', category: 'Concurrency' },
    ],
  },
  {
    name: 'Amazon',
    slug: 'amazon',
    order: 2,
    overview:
      'Amazon hires Software Development Engineers (SDE Intern / SDE-1) to build scalable distributed services, e-commerce infrastructure, and AWS cloud systems.',
    roleFocus: 'SDE-1 / SDE Intern (Distributed Systems & Problem Solving)',
    officialCareersUrl: 'https://www.amazon.jobs/',
    verificationNote:
      'Amazon Leadership Principles and official hiring philosophy are verified from Amazon Jobs documentation. Specific DSA frequency and round breakdowns are community-contributed experiences.',
    interviewTopics: [
      'Amazon Leadership Principles (Behavioral)',
      'Trees, Graphs & Dynamic Programming',
      'Sliding Window, Heaps & Hash Maps',
      'Time & Space Complexity Analysis',
      'Clean Modular Coding & Edge Cases',
    ],
    technicalConcepts: [
      {
        title: 'Amazon Leadership Principles (STAR Method)',
        description:
          'Prepare concrete STAR stories for Customer Obsession, Ownership, Dive Deep, Bias for Action, and Deliver Results.',
        sourceType: 'verified',
      },
      {
        title: 'BFS/DFS on Grids & Trees',
        description:
          'Tree traversals, LCA, level-order traversal, and connected components appear frequently in community reports.',
        sourceType: 'community',
      },
      {
        title: 'Priority Queues & Top-K Patterns',
        description:
          'Practice heap-based scheduling, merging k sorted structures, and streaming top-k elements.',
        sourceType: 'community',
      },
    ],
    dsaQuestions: [
      {
        title: 'Number of Islands',
        topic: 'Graphs',
        difficulty: 'Medium',
        url: 'https://leetcode.com/problems/number-of-islands/',
        sourceType: 'community',
      },
      {
        title: 'LRU Cache',
        topic: 'Hashing',
        difficulty: 'Medium',
        url: 'https://leetcode.com/problems/lru-cache/',
        sourceType: 'community',
      },
      {
        title: 'Merge k Sorted Lists',
        topic: 'Heap',
        difficulty: 'Hard',
        url: 'https://leetcode.com/problems/merge-k-sorted-lists/',
        sourceType: 'community',
      },
    ],
    checklistItems: [
      { id: 'amz-1', label: 'Draft 6 STAR-format stories mapped to Amazon Leadership Principles', category: 'Behavioral' },
      { id: 'amz-2', label: 'Complete Binary Trees, Graphs, and Heap core problems', category: 'DSA' },
      { id: 'amz-3', label: 'Practice writing bug-free code on blank editors with dry runs', category: 'Coding' },
      { id: 'amz-4', label: 'Review OS processes, threads, and basic caching concepts', category: 'CS Fundamentals' },
    ],
  },
  {
    name: 'Microsoft',
    slug: 'microsoft',
    order: 3,
    overview:
      'Microsoft recruits Software Engineers across cloud infrastructure (Azure), developer tooling, productivity platforms, and AI engineering teams.',
    roleFocus: 'Software Engineer (SWE Intern / SWE-1)',
    officialCareersUrl: 'https://careers.microsoft.com/',
    verificationNote:
      'Engineering culture and general role expectations reflect Microsoft Careers documentation (verified). Question sets and round structures come from community-contributed reports.',
    interviewTopics: [
      'Linked Lists, Trees & BSTs',
      'String Manipulation & Backtracking',
      'Object-Oriented Design & Clean Code',
      'OS & Concurrency Fundamentals',
      'Project Deep-Dive & Collaboration',
    ],
    technicalConcepts: [
      {
        title: 'Growth Mindset & Engineering Collaboration',
        description:
          'Microsoft evaluates clarity of thought, willingness to incorporate hints, and collaborative debugging.',
        sourceType: 'verified',
      },
      {
        title: 'Binary Trees & BST Invariants',
        description:
          'Validate BST, LCA, level order traversal, and tree serialization are common community interview prompts.',
        sourceType: 'community',
      },
      {
        title: 'Low-Level Object-Oriented Design',
        description:
          'Practice designing clean class hierarchies for Parking Lot, Cache, or Rate Limiter.',
        sourceType: 'community',
      },
    ],
    dsaQuestions: [
      {
        title: 'Longest Palindromic Substring',
        topic: 'Strings',
        difficulty: 'Medium',
        url: 'https://leetcode.com/problems/longest-palindromic-substring/',
        sourceType: 'community',
      },
      {
        title: 'Validate Binary Search Tree',
        topic: 'BST',
        difficulty: 'Medium',
        url: 'https://leetcode.com/problems/validate-binary-search-tree/',
        sourceType: 'community',
      },
      {
        title: 'Course Schedule',
        topic: 'Graphs',
        difficulty: 'Medium',
        url: 'https://leetcode.com/problems/course-schedule/',
        sourceType: 'community',
      },
    ],
    checklistItems: [
      { id: 'msft-1', label: 'Practice Linked List & Tree pointer manipulation without bugs', category: 'DSA' },
      { id: 'msft-2', label: 'Review OOP principles, SOLID, and basic design patterns', category: 'Design' },
      { id: 'msft-3', label: 'Practice explaining trade-offs aloud while coding', category: 'Communication' },
      { id: 'msft-4', label: 'Prepare 2 deep-dive technical decisions from past projects', category: 'Projects' },
    ],
  },
  {
    name: 'Google',
    slug: 'google',
    order: 4,
    overview:
      'Google evaluates Software Engineering candidates heavily on algorithmic problem solving, asymptotic efficiency, code cleanliness, and Googleyness.',
    roleFocus: 'Software Engineer (University Graduate / Intern)',
    officialCareersUrl: 'https://www.google.com/about/careers/applications/',
    verificationNote:
      'Evaluation pillars (General Cognitive Ability, Role-Related Knowledge, Leadership, Googleyness) are verified from Google Careers. Problem topics reflect community interview experiences.',
    interviewTopics: [
      'Graphs, Topological Sort & Shortest Paths',
      'Dynamic Programming & State Transitions',
      'Sliding Window, Monotonic Stack & Trie',
      'Algorithmic Complexity & Edge-Case Rigor',
      'Googleyness & Ambiguity Handling',
    ],
    technicalConcepts: [
      {
        title: 'Google Hiring Rubric Pillars',
        description:
          'Google assesses problem solving, coding quality, CS fundamentals, and collaborative leadership.',
        sourceType: 'verified',
      },
      {
        title: 'Graph Algorithms & DP Optimization',
        description:
          'Expect follow-up constraints that scale input sizes or require reducing O(n^2) to O(n log n) / O(n).',
        sourceType: 'community',
      },
    ],
    dsaQuestions: [
      {
        title: 'Minimum Window Substring',
        topic: 'Sliding Window',
        difficulty: 'Hard',
        url: 'https://leetcode.com/problems/minimum-window-substring/',
        sourceType: 'community',
      },
      {
        title: 'Longest Increasing Subsequence',
        topic: 'Dynamic Programming',
        difficulty: 'Medium',
        url: 'https://leetcode.com/problems/longest-increasing-subsequence/',
        sourceType: 'community',
      },
      {
        title: 'Trapping Rain Water',
        topic: 'Two Pointers',
        difficulty: 'Hard',
        url: 'https://leetcode.com/problems/trapping-rain-water/',
        sourceType: 'community',
      },
    ],
    checklistItems: [
      { id: 'goog-1', label: 'Master Graph BFS/DFS, Dijkstra, and Topological Sort', category: 'DSA' },
      { id: 'goog-2', label: 'Solve Medium/Hard DP and Sliding Window problems under 35 mins', category: 'DSA' },
      { id: 'goog-3', label: 'Practice clarifying ambiguous problem statements before coding', category: 'Communication' },
    ],
  },
  {
    name: 'Accenture',
    slug: 'accenture',
    order: 5,
    overview:
      'Accenture hires Associate Software Engineers (ASE) and Advanced Associate Software Engineers (AASE) across cloud, enterprise applications, and consulting delivery.',
    roleFocus: 'ASE / Advanced ASE (Campus Hiring)',
    officialCareersUrl: 'https://www.accenture.com/in-en/careers',
    verificationNote:
      'Role designations and general business lines are verified public information. Assessment stages and common coding topics reflect community-contributed campus placement reports.',
    interviewTopics: [
      'Cognitive & Technical Fundamentals',
      'Pseudocode & Debugging Logic',
      'Arrays, Strings & Basic Loops Coding',
      'DBMS, Cloud Basics & Networking',
      'HR & Communication Clarity',
    ],
    technicalConcepts: [
      {
        title: 'Pseudocode Tracing & Control Flow',
        description:
          'Practice tracing bitwise operators, recursion outputs, and nested loop complexity quickly.',
        sourceType: 'community',
      },
      {
        title: 'Core DBMS & SDLC Concepts',
        description:
          'Be ready to explain normalization, primary/foreign keys, Agile workflows, and REST basics.',
        sourceType: 'community',
      },
    ],
    dsaQuestions: [
      {
        title: 'Valid Anagram',
        topic: 'Strings',
        difficulty: 'Easy',
        url: 'https://leetcode.com/problems/valid-anagram/',
        sourceType: 'community',
      },
      {
        title: 'Reverse Linked List',
        topic: 'Linked Lists',
        difficulty: 'Easy',
        url: 'https://leetcode.com/problems/reverse-linked-list/',
        sourceType: 'community',
      },
    ],
    checklistItems: [
      { id: 'acc-1', label: 'Practice Easy-level Array & String coding problems', category: 'Coding' },
      { id: 'acc-2', label: 'Revise DBMS, OOP, and basic Cloud Computing terminology', category: 'CS Fundamentals' },
      { id: 'acc-3', label: 'Prepare concise 2-minute project explanation and HR answers', category: 'HR' },
    ],
  },
  {
    name: 'Infosys',
    slug: 'infosys',
    order: 6,
    overview:
      'Infosys recruits engineering graduates into System Engineer (SE), Digital Specialist Engineer (DSE), and Specialist Programmer (SP) tracks.',
    roleFocus: 'System Engineer / DSE / Specialist Programmer',
    officialCareersUrl: 'https://www.infosys.com/careers/',
    verificationNote:
      'SE, DSE, and SP hiring tracks are verified Infosys campus programs. Coding difficulty tiers and interview focus areas are based on community experiences.',
    interviewTopics: [
      'Greedy & Dynamic Programming (DSE / SP)',
      'SQL Queries & Database Design',
      'OOP in Java / Python / C++',
      'Academic Project Defense',
    ],
    technicalConcepts: [
      {
        title: 'SP / DSE Algorithmic Rounds',
        description:
          'Higher compensation tracks typically test greedy scheduling, DP, and graph traversal.',
        sourceType: 'community',
      },
      {
        title: 'Core OOP & DBMS Interview Questions',
        description:
          'Expect questions on polymorphism, inheritance vs composition, ACID properties, and joins.',
        sourceType: 'community',
      },
    ],
    dsaQuestions: [
      {
        title: 'Maximum Subarray (Kadane Algorithm)',
        topic: 'Arrays',
        difficulty: 'Medium',
        url: 'https://leetcode.com/problems/maximum-subarray/',
        sourceType: 'community',
      },
      {
        title: 'N Meetings in One Room',
        topic: 'Greedy',
        difficulty: 'Easy',
        url: 'https://www.geeksforgeeks.org/problems/n-meetings-in-one-room-1587115620/1',
        sourceType: 'community',
      },
    ],
    checklistItems: [
      { id: 'infy-1', label: 'Practice Greedy and 1D/2D DP problems for DSE/SP rounds', category: 'DSA' },
      { id: 'infy-2', label: 'Review ACID properties, transactions, and SQL aggregations', category: 'DBMS' },
      { id: 'infy-3', label: 'Prepare clear explanations of your resume projects', category: 'Projects' },
    ],
  },
  {
    name: 'TCS',
    slug: 'tcs',
    order: 7,
    overview:
      'Tata Consultancy Services conducts campus hiring primarily through NQT into Ninja, Digital, and Prime engineering cadres.',
    roleFocus: 'TCS Ninja / Digital / Prime Software Engineer',
    officialCareersUrl: 'https://www.tcs.com/careers',
    verificationNote:
      'Ninja, Digital, and Prime hiring cadres are verified TCS campus tracks. Question difficulty and interview topics reflect community-contributed NQT experiences.',
    interviewTopics: [
      'Aptitude, Reasoning & Core Programming',
      'Arrays, Strings & Number Theory',
      'Java / Python / C Fundamentals',
      'DBMS, OS & Networking Basics',
      'TR + MR + HR Panel Questions',
    ],
    technicalConcepts: [
      {
        title: 'NQT Hands-on Coding Section',
        description:
          'Focus on clean input/output handling, edge cases, arrays, string parsing, and basic DP.',
        sourceType: 'community',
      },
      {
        title: 'Core CS Subject Fluency',
        description:
          'Technical panels often ask OSI layers, TCP vs UDP, deadlock conditions, and SQL queries.',
        sourceType: 'community',
      },
    ],
    dsaQuestions: [
      {
        title: 'Climbing Stairs',
        topic: 'Dynamic Programming',
        difficulty: 'Easy',
        url: 'https://leetcode.com/problems/climbing-stairs/',
        sourceType: 'community',
      },
      {
        title: 'Best Time to Buy and Sell Stock',
        topic: 'Greedy',
        difficulty: 'Easy',
        url: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock/',
        sourceType: 'community',
      },
    ],
    checklistItems: [
      { id: 'tcs-1', label: 'Practice standard I/O array & string problems without IDE hints', category: 'Coding' },
      { id: 'tcs-2', label: 'Revise OS deadlocks, scheduling, and Computer Networks OSI/TCP', category: 'CS Fundamentals' },
      { id: 'tcs-3', label: 'Prepare resume walk-through and relocation/teamwork HR questions', category: 'HR' },
    ],
  },
  {
    name: 'Cognizant',
    slug: 'cognizant',
    order: 8,
    overview:
      'Cognizant recruits engineering graduates through GenC, GenC Elevate, and GenC Next programs across full-stack, cloud, and enterprise modernization practices.',
    roleFocus: 'GenC / GenC Elevate / GenC Next Engineer',
    officialCareersUrl: 'https://careers.cognizant.com/',
    verificationNote:
      'GenC program tiers are verified Cognizant campus tracks. Specific SQL/coding question patterns reflect community-contributed placement experiences.',
    interviewTopics: [
      'SQL Queries & Relational Schemas',
      'Java / Web Development Fundamentals',
      'Basic Data Structures (Stack, Queue, Linked List)',
      'Project Explanation & Problem Solving',
    ],
    technicalConcepts: [
      {
        title: 'SQL & Java/Web Practicals (GenC Elevate / Next)',
        description:
          'Higher tiers often evaluate practical SQL query writing alongside Java or web stack fundamentals.',
        sourceType: 'community',
      },
    ],
    dsaQuestions: [
      {
        title: 'Linked List Cycle',
        topic: 'Linked Lists',
        difficulty: 'Easy',
        url: 'https://leetcode.com/problems/linked-list-cycle/',
        sourceType: 'community',
      },
      {
        title: 'Implement Queue using Stacks',
        topic: 'Queue',
        difficulty: 'Easy',
        url: 'https://leetcode.com/problems/implement-queue-using-stacks/',
        sourceType: 'community',
      },
    ],
    checklistItems: [
      { id: 'cts-1', label: 'Practice writing SQL GROUP BY, HAVING, and JOIN queries', category: 'SQL' },
      { id: 'cts-2', label: 'Review Java OOP, Collections, and basic data structures', category: 'Core Language' },
      { id: 'cts-3', label: 'Be ready to demo or explain every technology listed on your resume', category: 'Projects' },
    ],
  },
];
