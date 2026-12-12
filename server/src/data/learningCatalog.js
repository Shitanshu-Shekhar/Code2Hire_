export const COMPANY_EXTERNAL_REPOS = [
  {
    id: 'repo-nishant-company-dsa',
    category: 'company-sheets',
    title: 'Company-wise DSA GitHub Repository',
    attribution: 'GitHub · nishant-Tiwari24',
    url: 'https://github.com/nishant-Tiwari24/company-wise-dsa',
    format: 'GitHub Repository',
    description:
      'External open-source repository organizing interview coding questions by hiring company.',
    modules: ['Explore Repository Index', 'Select Target Company Sheet', 'Track Daily Solves'],
  },
  {
    id: 'sheet-hynts-company-dsa',
    category: 'company-sheets',
    title: 'Company-wise DSA Practice & Tracking',
    attribution: 'hynts.in',
    url: 'https://hynts.in/preparation/company-wise-dsa-sheet/',
    format: 'External Practice Sheet',
    description:
      'External interactive company-wise DSA sheet for structured technical interview preparation.',
    modules: ['Review Company Roadmap', 'Practice Core Patterns', 'Log Weak Topics'],
  },
  {
    id: 'repo-liquidslr-leetcode',
    category: 'company-sheets',
    title: 'LeetCode Company-wise Problems',
    attribution: 'GitHub · liquidslr',
    url: 'https://github.com/liquidslr/leetcode-company-wise-problems',
    format: 'GitHub Repository',
    description:
      'Public GitHub problem index categorizing LeetCode interview problems by company and recency.',
    modules: ['Pick Company Directory', 'Filter by 6-Month Frequency', 'Solve & Bookmark Links'],
  },
];

export const LEARNING_COURSES = [
  // Java DSA
  {
    id: 'java-dsa-raghav',
    category: 'dsa-video',
    language: 'Java',
    subject: 'Java DSA',
    title: 'DSA by Raghav Sir',
    attribution: 'YouTube Playlist',
    url: 'https://youtube.com/playlist?list=PLqM7alHXFySGwOTADxwHrgH8m_XpgrB-k',
    format: 'Video Playlist',
    description:
      'Structured Java Data Structures and Algorithms series covering problem intuition and dry-run walkthroughs.',
    modules: [
      'Time Complexity & Java Foundations',
      'Arrays, Prefix Sums & Two Pointers',
      'Strings, Hashing & Sliding Window',
      'Recursion & Backtracking',
      'Linked Lists, Stacks & Queues',
      'Trees, Graphs & Dynamic Programming',
    ],
  },
  {
    id: 'java-dsa-love-babbar',
    category: 'dsa-video',
    language: 'Java',
    subject: 'Java DSA',
    title: 'Love Babbar Java DSA (Ongoing Course)',
    attribution: 'CodeHelp · YouTube Playlist',
    url: 'https://youtube.com/playlist?list=PLDzeHZWIZsTqNW1gvXXAicBgku9uPZeOC',
    format: 'Ongoing Playlist',
    description:
      'Ongoing Java-focused DSA playlist building fundamentals step by step for campus placements.',
    modules: [
      'Java Syntax, Loops & Flow Control',
      'Functions, Arrays & Searching',
      'Strings, Recursion & OOP in Java',
      'Collections Framework & Hashing',
      'Linear Data Structures Practice',
    ],
  },

  // C++ DSA
  {
    id: 'cpp-dsa-love-babbar',
    category: 'dsa-video',
    language: 'C++',
    subject: 'C++ DSA',
    title: 'Love Babbar C++ DSA',
    attribution: 'CodeHelp · YouTube Playlist',
    url: 'https://youtube.com/playlist?list=PLDzeHZWIZsTryvtXdMr6rPh4IDexB5NIA',
    format: 'Video Playlist',
    description:
      'Complete C++ DSA placement series from patterns and STL through Graphs and Dynamic Programming.',
    modules: [
      'C++ Foundations & Bit Manipulation',
      'Arrays, Binary Search & Sorting',
      'C++ STL, Strings & Recursion',
      'Linked Lists, Stacks & Queues',
      'Trees, BST & Heaps',
      'Graphs, Tries & Dynamic Programming',
    ],
  },
  {
    id: 'cpp-dsa-striver-a2z',
    category: 'dsa-video',
    language: 'C++',
    subject: 'C++ DSA',
    title: 'Striver A2Z DSA',
    attribution: 'take U forward · YouTube Playlist',
    url: 'https://youtube.com/playlist?list=PLgUwDviBIf0oF6QL8m22w1hIDC1vJ_BHz',
    format: 'Video Playlist',
    description:
      'End-to-end A2Z DSA curriculum covering step-by-step patterns from basics to hard interview problems.',
    modules: [
      'Complexity, Sorting & Array Patterns',
      'Binary Search & String Manipulation',
      'Linked Lists, Recursion & Bitmasking',
      'Sliding Window, Stack, Queue & Greedy',
      'Binary Trees, BST & Graph Algorithms',
      'Dynamic Programming & Tries',
    ],
  },

  // System Design
  {
    id: 'sysdesign-lld',
    category: 'system-design',
    language: null,
    subject: 'Low Level Design (LLD)',
    title: 'Low Level Design (LLD)',
    attribution: 'YouTube Playlist',
    url: 'https://youtube.com/playlist?list=PLQEaRBV9gAFvzp6XhcNFpk1WdOcyVo9qT',
    format: 'Video Playlist',
    description:
      'Object-oriented design, SOLID principles, design patterns, and machine-coding interview case studies.',
    modules: [
      'OOP Modeling & SOLID Principles',
      'Creational Design Patterns',
      'Structural Design Patterns',
      'Behavioral Design Patterns',
      'Parking Lot & Vending Machine LLD',
      'BookMyShow & Rate Limiter Case Studies',
    ],
  },
  {
    id: 'sysdesign-hld',
    category: 'system-design',
    language: null,
    subject: 'System Design',
    title: 'System Design',
    attribution: 'YouTube Playlist',
    url: 'https://youtube.com/playlist?list=PLinedj3B30sBlBWRox2V2tg9QJ2zr4M3o',
    format: 'Video Playlist',
    description:
      'High-level architecture, horizontal scaling, caching, partitioning, message brokers, and real-world architectures.',
    modules: [
      'Scaling, Load Balancing & Proxies',
      'Caching Strategies & CDNs',
      'Database Sharding & Replication',
      'Consistent Hashing & Message Queues',
      'URL Shortener & News Feed Design',
      'Notification & Chat System Architecture',
    ],
  },

  // Core CS Subjects
  {
    id: 'cs-operating-systems',
    category: 'core-cs',
    language: null,
    subject: 'Operating System',
    title: 'Operating System',
    attribution: 'YouTube One-Shot',
    url: 'https://youtu.be/3obEP8eLsCw',
    format: 'One-Shot Video',
    description:
      'Comprehensive OS revision covering processes, threads, CPU scheduling, deadlocks, and virtual memory.',
    modules: [
      'OS Architecture, Processes & Threads',
      'CPU Scheduling Algorithms',
      'Synchronization, Semaphores & Deadlocks',
      'Paging, Segmentation & Virtual Memory',
      'Disk Scheduling & File Systems',
    ],
  },
  {
    id: 'cs-computer-networks',
    category: 'core-cs',
    language: null,
    subject: 'Computer Networks',
    title: 'Computer Networks Interview One Shot',
    attribution: 'YouTube One-Shot',
    url: 'https://youtu.be/skvCwFPZ7zM',
    format: 'One-Shot Video',
    description:
      'Focused interview walkthrough of OSI/TCP-IP layers, HTTP/HTTPS, DNS, routing protocols, and TCP mechanics.',
    modules: [
      'OSI vs TCP/IP Reference Models',
      'DNS, HTTP/HTTPS & Application Protocols',
      'TCP 3-Way Handshake & Congestion Control',
      'IP Addressing, Subnetting & Routing',
    ],
  },
  {
    id: 'cs-web-development',
    category: 'core-cs',
    language: null,
    subject: 'Web Development',
    title: 'Web Development Full Playlist',
    attribution: 'YouTube Playlist',
    url: 'https://youtube.com/playlist?list=PLbtI3_MArDOk_A-GnYHPOiHSxlK2Vd3Zn',
    format: 'Video Playlist',
    description:
      'Complete modern web engineering series from frontend layout and JavaScript fundamentals to backend APIs.',
    modules: [
      'HTML5 & Responsive CSS Architecture',
      'JavaScript ES6+, DOM & Async Flows',
      'REST APIs, Node.js & Express',
      'Authentication & Database Integration',
      'Full-Stack Project Practices',
    ],
  },
  {
    id: 'cs-dbms',
    category: 'core-cs',
    language: null,
    subject: 'DBMS',
    title: 'DBMS Full Playlist',
    attribution: 'CodeHelp · YouTube Playlist',
    url: 'https://youtube.com/playlist?list=PLDzeHZWIZsTpukecmA2p5rhHM14bl2dHU',
    format: 'Video Playlist',
    description:
      'Complete relational database series covering ER modeling, SQL queries, normalization, ACID, and indexing.',
    modules: [
      'ER Diagrams & Relational Schema',
      'SQL Joins, Subqueries & Aggregations',
      'Functional Dependencies & Normalization',
      'ACID Transactions & Concurrency Control',
      'B+ Trees & Indexing Strategies',
    ],
  },
];

export const ALL_LEARNING_RESOURCES = [...COMPANY_EXTERNAL_REPOS, ...LEARNING_COURSES];
export const LEARNING_RESOURCE_MAP = new Map(ALL_LEARNING_RESOURCES.map((r) => [r.id, r]));
