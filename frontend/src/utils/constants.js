// Section 17 Standard Test Dataset and Benchmark Constants
export const SECTION_17_DATASET = {
  title: "Section 17 Semester Examination Mastery Plan",
  startDate: "2026-12-01",
  endDate: "2026-12-14",
  subjects: [
    { id: "s1", name: "Data Structures & Algorithms", examDate: "2026-12-05", isWeak: true, topics: "Dynamic Programming, Graph Traversals (Dijkstra, Bellman-Ford), AVL Trees" },
    { id: "s2", name: "Database Management Systems", examDate: "2026-12-08", isWeak: false, topics: "Normalization (BCNF, 3NF), SQL Queries, Concurrency Control (2PL)" },
    { id: "s3", name: "Operating Systems", examDate: "2026-12-11", isWeak: true, topics: "Virtual Memory, Page Replacement, Banker's Algorithm for Deadlocks" },
    { id: "s4", name: "Natural Language Processing", examDate: "2026-12-14", isWeak: false, topics: "Transformers Architecture, Self-Attention, Text Preprocessing, Word2Vec" }
  ],
  defaultDailyMinutes: 180,
  dailyOverrides: {
    "2026-12-04": 240, // Day before DSA exam: intensive revision
    "2026-12-06": 0,   // Day after DSA exam: scheduled rest day
    "2026-12-07": 240, // Day before DBMS exam
    "2026-12-10": 210  // Day before OS exam
  },
  weakSubjects: ["Data Structures & Algorithms", "Operating Systems"],
  weakTopics: "DSA: Dynamic Programming, Graphs.\nOS: Virtual Memory, Banker's Algorithm.",
  preferences: "45-minute focus blocks with 15-minute breaks. Emphasize past paper problem-solving for weak areas and quick formula recall on exam mornings."
};

export const SUBJECT_COLORS = {
  "Data Structures & Algorithms": {
    badge: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800",
    bg: "#3B82F6",
    glow: "rgba(59, 130, 246, 0.4)"
  },
  "Database Management Systems": {
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800",
    bg: "#10B981",
    glow: "rgba(16, 185, 129, 0.4)"
  },
  "Operating Systems": {
    badge: "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/50 dark:text-purple-300 dark:border-purple-800",
    bg: "#8B5CF6",
    glow: "rgba(139, 92, 246, 0.4)"
  },
  "Natural Language Processing": {
    badge: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800",
    bg: "#F59E0B",
    glow: "rgba(245, 158, 11, 0.4)"
  }
};

export const ACTIVITY_COLORS = {
  "Theory": "bg-sky-100 text-sky-800 dark:bg-sky-900/60 dark:text-sky-200",
  "Practice": "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/60 dark:text-indigo-200",
  "Revision": "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-200",
  "Mock Test": "bg-rose-100 text-rose-800 dark:bg-rose-900/60 dark:text-rose-200",
  "Problem Solving": "bg-violet-100 text-violet-800 dark:bg-violet-900/60 dark:text-violet-200",
  "Note Review": "bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-200",
};

export const BENCHMARK_SCHEDULE = [
  {
    date: "2026-12-01",
    available_minutes: 180,
    used_minutes: 180,
    sessions: [
      { subject: "Data Structures & Algorithms", activity: "Practice", task: "Solve Dynamic Programming 0/1 Knapsack problems", duration_minutes: 90 },
      { subject: "Operating Systems", activity: "Theory", task: "Review Virtual Memory and Paging architectures", duration_minutes: 90 }
    ]
  },
  {
    date: "2026-12-02",
    available_minutes: 180,
    used_minutes: 180,
    sessions: [
      { subject: "Data Structures & Algorithms", activity: "Practice", task: "Graph Algorithms: Implement Dijkstra and Bellman-Ford", duration_minutes: 90 },
      { subject: "Database Management Systems", activity: "Practice", task: "SQL Complex Joins, Subqueries and Group By clauses", duration_minutes: 90 }
    ]
  },
  {
    date: "2026-12-03",
    available_minutes: 180,
    used_minutes: 180,
    sessions: [
      { subject: "Data Structures & Algorithms", activity: "Revision", task: "AVL Trees insertion, deletion and rotation rules", duration_minutes: 90 },
      { subject: "Operating Systems", activity: "Problem Solving", task: "Page Replacement Algorithms: FIFO, LRU, Optimal simulation", duration_minutes: 90 }
    ]
  },
  {
    date: "2026-12-04",
    available_minutes: 240,
    used_minutes: 240,
    sessions: [
      { subject: "Data Structures & Algorithms", activity: "Revision", task: "Comprehensive Pre-Exam Formula & Algorithm Speed Run", duration_minutes: 120 },
      { subject: "Data Structures & Algorithms", activity: "Mock Test", task: "Simulated 2-Hour DSA Mock Exam under timed conditions", duration_minutes: 120 }
    ]
  },
  {
    date: "2026-12-05",
    available_minutes: 180,
    used_minutes: 180,
    sessions: [
      { subject: "Data Structures & Algorithms", activity: "Revision", task: "Early morning quick formula recall & graph cheat-sheet check", duration_minutes: 60 },
      { subject: "Database Management Systems", activity: "Theory", task: "Relational Algebra operators and BCNF normalization", duration_minutes: 120 }
    ]
  },
  {
    date: "2026-12-06",
    available_minutes: 0,
    used_minutes: 0,
    sessions: [] // Rest Day
  },
  {
    date: "2026-12-07",
    available_minutes: 240,
    used_minutes: 240,
    sessions: [
      { subject: "Database Management Systems", activity: "Revision", task: "Concurrency Control, Strict 2PL and Serializability", duration_minutes: 120 },
      { subject: "Database Management Systems", activity: "Mock Test", task: "DBMS Past Semester Solved Question Papers", duration_minutes: 120 }
    ]
  },
  {
    date: "2026-12-08",
    available_minutes: 180,
    used_minutes: 180,
    sessions: [
      { subject: "Database Management Systems", activity: "Revision", task: "Pre-exam SQL syntax & normal form checklist review", duration_minutes: 60 },
      { subject: "Operating Systems", activity: "Theory", task: "Deadlock Detection and Banker's Algorithm state vectors", duration_minutes: 120 }
    ]
  },
  {
    date: "2026-12-09",
    available_minutes: 180,
    used_minutes: 180,
    sessions: [
      { subject: "Operating Systems", activity: "Practice", task: "Process Synchronization: Semaphores, Mutex, Dining Philosophers", duration_minutes: 90 },
      { subject: "Natural Language Processing", activity: "Theory", task: "Word Embeddings: Word2Vec Skip-Gram vs CBOW", duration_minutes: 90 }
    ]
  },
  {
    date: "2026-12-10",
    available_minutes: 210,
    used_minutes: 210,
    sessions: [
      { subject: "Operating Systems", activity: "Revision", task: "Intensive OS Summary: Kernel, File Systems, Disk Scheduling", duration_minutes: 120 },
      { subject: "Operating Systems", activity: "Mock Test", task: "Full OS Practice Examination & Numerical Problems", duration_minutes: 90 }
    ]
  },
  {
    date: "2026-12-11",
    available_minutes: 180,
    used_minutes: 180,
    sessions: [
      { subject: "Operating Systems", activity: "Revision", task: "Pre-Exam Formula Review: Disk Arm, Page Fault calculations", duration_minutes: 60 },
      { subject: "Natural Language Processing", activity: "Theory", task: "Recurrent Neural Networks, LSTM and GRU gates", duration_minutes: 120 }
    ]
  },
  {
    date: "2026-12-12",
    available_minutes: 180,
    used_minutes: 180,
    sessions: [
      { subject: "Natural Language Processing", activity: "Theory", task: "Transformer Architecture: Scaled Dot-Product Self-Attention", duration_minutes: 90 },
      { subject: "Natural Language Processing", activity: "Practice", task: "BERT and GPT Fine-Tuning pipelines and Tokenization", duration_minutes: 90 }
    ]
  },
  {
    date: "2026-12-13",
    available_minutes: 180,
    used_minutes: 180,
    sessions: [
      { subject: "Natural Language Processing", activity: "Revision", task: "Encoder-Decoder Attention, BLEU Score and Perplexity metrics", duration_minutes: 90 },
      { subject: "Natural Language Processing", activity: "Mock Test", task: "Comprehensive NLP Past Exam Papers", duration_minutes: 90 }
    ]
  },
  {
    date: "2026-12-14",
    available_minutes: 180,
    used_minutes: 90,
    sessions: [
      { subject: "Natural Language Processing", activity: "Revision", task: "Final Pre-Exam Rapid Recall & Attention Formulas", duration_minutes: 90 }
    ]
  }
];
